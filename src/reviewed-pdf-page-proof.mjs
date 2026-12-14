import {decodePDFRawStream,PDFArray,PDFDict,PDFDocument,PDFName,PDFRawStream,PDFRef,PDFBool,PDFNumber,PDFNull,PDFString,PDFHexString} from 'pdf-lib';
const N=PDFName.of;
const hash=async (bytes)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
const encode=value=>new TextEncoder().encode(JSON.stringify(value));
// Use exactly the decoded drawing commands and referenced resources, not
// device-dependent canvas pixels. If a resource cannot be proved, do not reuse.
export async function reviewedPdfPageProof(file){
 if(!globalThis.crypto?.subtle||file.size>60*1024*1024)return null;
 try{
  const pdf=await PDFDocument.load(await file.arrayBuffer(),{updateMetadata:false,throwOnInvalidObject:true});
  const pages=pdf.getPages();
  if(!pages.length||pages.length>120)return null;
  const form=pdf.catalog.lookup(N('AcroForm'));
  const fields=form instanceof PDFDict?form.lookup(N('Fields')):null;
  if(form&&(!(fields instanceof PDFArray)||fields.size()!==0||form.has(N('XFA'))))return null;
  const active=new Set(),memo=new Map();
  let seen=0;
  async function node(v,depth){
   if(depth>50||++seen>1200000)throw Error('resource proof limit');
   if(v instanceof PDFRef){
    const key=v.toString();
    if(active.has(key))throw Error('resource cycle');
    if(memo.has(key))return memo.get(key);
    active.add(key);
    try{
     const out=await node(pdf.context.lookup(v),depth+1);
     memo.set(key,out);return out;
    }finally{active.delete(key);}
   }
   if(v instanceof PDFRawStream){
    let decoded;
    try{decoded=decodePDFRawStream(v).decode();}catch{}
    const entries=await dict(v.dict,depth,decoded?['Length','Filter','DecodeParms']:['Length']);
    // Do not ignore predictor parameters: pdf-lib removes Flate encoding, but
    // doesn't semantically reverse every predictor used by images.
    const parms=v.dict.get(N('DecodeParms'));
    if(decoded&&parms)entries.push(['/DecodeParms',await node(parms,depth+1)]);
    return ['stream',await hash(encode([entries,await hash(decoded??v.getContents())]))];
   }
   if(v instanceof PDFDict)return ['dict',await hash(encode(await dict(v,depth)))];
   if(v instanceof PDFArray){
    const out=[];
    for(const c of v.asArray())out.push(await node(c,depth+1));
    return ['array',await hash(encode(out))];
   }
   if(v instanceof PDFName)return ['name',v.toString()];
   if(v instanceof PDFString||v instanceof PDFHexString)return ['string',Array.from(v.asBytes(), x=>x.toString(16).padStart(2,'0')).join('')];
   if(v instanceof PDFBool||v instanceof PDFNumber||v===PDFNull)return ['atom',v.toString()];
   if(v===undefined)return ['none'];
   throw Error('unrecognized drawing resource');
  }
  async function dict(v,depth,omit=[]){
   const ignored=new Set(omit.map(x=>'/'+x)),out=[];
   for(const k of v.keys().sort((a,b)=>a.toString()<b.toString()?-1:a.toString()>b.toString()?1:0))if(!ignored.has(k.toString()))out.push([k.toString(),await node(v.get(k),depth+1)]);
   return out;
  }
  // Only unambiguous passive links. Preserve their original location and
  // destination in the fingerprint; never call the destination here.
  function passiveLink(a){
   if(!(a instanceof PDFDict)||a.lookup(N('Subtype'))?.toString()!=='/Link')return false;
   const allowed=new Set(['/A','/BS','/Border','/H','/Rect','/Subtype','/Type','/F']);
   if(!a.keys().every(k=>allowed.has(k.toString())))return false;
   const r=a.lookup(N('Rect'));
   if(!(r instanceof PDFArray)||r.size()!==4||!r.asArray().every(v=>v instanceof PDFNumber&&Number.isFinite(v.asNumber())))return false;
   const act=a.lookup(N('A'));
   if(!(act instanceof PDFDict)||act.keys().length!==2||act.lookup(N('S'))?.toString()!=='/URI'||!act.has(N('URI')))return false;
   const raw=act.lookup(N('URI'));
   if(!(raw instanceof PDFString||raw instanceof PDFHexString))return false;
   const value=raw.decodeText();
   if(value.length>1024||/[^\x21-\x7e]/u.test(value))return false;
   if(/^mailto:[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,20}$/iu.test(value))return true;
   if(!/^https?:\/\//iu.test(value))return false;
   try{
    const url=new URL(value);
    return Boolean(url.hostname&&!url.username&&!url.password);
   }catch{return false;}
  }
  const layers=await hash(encode(await node(pdf.catalog.get(N('OCProperties')),0)));
  const keys=[];
  for(const page of pages){
   const annotations=page.node.lookup(N('Annots'));
   if(annotations&&(!(annotations instanceof PDFArray)||annotations.size()>32)||page.node.has(N('AA')))return null;
   if(annotations?.size()>0&&!annotations.asArray().every(v=>passiveLink(pdf.context.lookup(v))))return null;
   const values=[page.getMediaBox(),page.getCropBox(),page.getRotation().angle];
   for(const n of ['Contents','Group','UserUnit','BleedBox','TrimBox','ArtBox'])values.push(await node(page.node.get(N(n)),0));
   values.push(await node(page.node.Resources(),0));
   // Keep unchanged proof values for every existing annotation-free pack.
   if(annotations?.size()>0)values.push(['passive-links-v1',await node(annotations,0)]);
   keys.push(await hash(encode(['reviewed-decoded-page-v1',layers,values])));
  }
  return keys;
 }catch{return null;}
}

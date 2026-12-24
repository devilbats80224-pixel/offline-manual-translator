// Exact Fo17 p1 structural candidate only. This module is deliberately
// separate from generic whole-slot admission. Its returned bytes are not
// authorized for display or Save until independent pixel and target proof.
import {PDFDocument,PDFName,PDFArray,PDFRef,PDFRawStream,PDFDict,decodePDFRawStream} from 'pdf-lib';
import {tokenize,quotedShowOps} from './pdf-native-row-span-pilot.mjs';
import {nativeOmissionUsesIdentityMatrix} from './pdf-native-scoped-omission.mjs';
const H=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',typeof x==='string'?new TextEncoder().encode(x):x)),b=>b.toString(16).padStart(2,'0')).join(''),N=PDFName.of;
const resourceSHA='4e2375c6384a26a7938f5889bf47a9bf37b9a8c66e74a8a620a9a8524fa12513',contentSHA='7d474bc5318829c93286a5f2694f397f236c651ba63837f9a4142cfc010bccb3';
const edition='da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680',decodedSHA='2b881ef88cb9fc0ab57df089b4d4caa851f46c6a70101632f728627996fe63c4';
const contracts=Object.freeze([
 Object.freeze({show:578,ordinal:106,offset:7279,length:36,kind:'Tj',keep:14,itemSHA:'749f5b47760663f65bc52b4d89c5c355a02af8e9884a7d950b8374f3516aded1',operandSHA:'ab3b0b1e2d7d0fd047492762dd6907ff20afaee766907dd052773c99b99bcb6f',prefixSHA:'1fa071b456564b5a2d548ab00c4257d8954ac6606f559a26cd74878e514a4a1b',tailSHA:'a31251fc4474fc76de5396ea838cadfdbe4f54a3edd502756f645b2c4a439577',char:-.0004,word:.0019}),
 Object.freeze({show:607,ordinal:111,offset:7645,length:38,kind:'TJ',keep:5,itemSHA:'5698f4c336af4e3817bc7f133c3befdcfef3b5209997fcc0ee03cea4ac7bbf0a',operandSHA:'f614f72c12d281c60f9de38c211b3b2427863eccd1ecf7469464b8c75d6be053',prefixSHA:'a952d7e4c48623c93d57d6b98377d9cd228683f710d349d6b0c5bb27b87eab84',tailSHA:'a670b9ead709e41dca24300bff99491735deb8e6c260cb9f6c10ac5b9a4afac3',char:.0003,word:.0022})
]);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const latin=b=>Array.from(b,c=>String.fromCharCode(c)).join(''),bytes=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const glyphText=g=>g.filter(v=>typeof v!=='number').map(v=>v.unicode).join('');
const glyphFacts=g=>g.map(v=>typeof v==='number'?v:[v.unicode,v.fontChar,v.width,v.isSpace,v.isInFont,v.isRotated,v.accent??null,v.vmetric??null]);
const advance=(g,c,w)=>g.reduce((a,v)=>a+(typeof v==='number'?-v:v.width+(c+(v.isSpace?w:0))*1000),0);
function rawGlyphs(text,token){
 const parts=token.kind==='array'?token.items:[token],g=[];
 for(const part of parts){
  if(part.kind==='number'){const n=Number(part.word);if(!Number.isFinite(n))return null;g.push(n);continue;}
  if(part.kind!=='literal')return null;
  const s=text.slice(part.from+1,part.to-1);
  if(!/^[ -~]+$/u.test(s)||/[()\\]/u.test(s))return null;
  g.push(...s);
 }
 return g;
}
async function readNative(source,open,OPS){
 const task=open(new Uint8Array(source));
 try{
  const doc=await task.promise,page=await doc.getPage(1),ops=await page.getOperatorList();
  const shows=ops.fnArray.flatMap((x,i)=>x===OPS.showText?[i]:[]);
  const modes=ops.fnArray.flatMap((x,i)=>x===OPS.setTextRenderingMode?[[i,ops.argsArray[i][0]]]:[]);
  const states=shows.map(i=>{
   const at=k=>ops.fnArray.slice(0,i).lastIndexOf(OPS[k]),arg=k=>at(k)<0?null:ops.argsArray[at(k)];
   const [fontId,size]=arg('setFont')??[],font=page.commonObjs.get(fontId);
   return {size,identity:nativeOmissionUsesIdentityMatrix(font,fontId),fontName:font?.name??null,char:arg('setCharSpacing')?.[0]??0,word:arg('setWordSpacing')?.[0]??0,scale:arg('setHScale')?.[0]??100,rise:arg('setTextRise')?.[0]??0,matrix:Array.from(arg('setTextMatrix')?.[0]??[]),mode:arg('setTextRenderingMode')?.[0]??0};
  });
  const glyphs=shows.map(i=>ops.argsArray[i][0]);
  const items=(await page.getTextContent()).items.filter(x=>typeof x.str==='string').map(x=>[x.str,x.transform,x.width,x.height]);
  return {pages:doc.numPages,view:page.view,rotation:page.rotate,shows,modes,states,glyphs,items,operators:ops.fnArray};
 }finally{await task.destroy();}
}
async function glyphPlan(text,tokens,slot,c,glyphs,state,widths,first){
 if(!slot||slot.from!==c.offset||slot.to-slot.from!==c.length||slot.k!==c.kind||await H(bytes(text.slice(slot.from,slot.to)))!==c.operandSHA||!state?.identity||state.size!==1||state.char!==c.char||state.word!==c.word||state.scale!==100||state.rise!==0||state.mode!==0||state.matrix[1]!==0||state.matrix[2]!==0||state.matrix[0]!==12||state.matrix[3]!==12)return null;
 const ti=tokens.findIndex(x=>x.from===slot.from);if(ti<0)return null;
 const tf=tokens.slice(0,ti).findLastIndex(x=>x.word==='Tf');
 if(tf<2||tokens[tf-2].word!=='/TT4'||tokens[tf-1].word!=='1')return null;
 const pieces=rawGlyphs(text,tokens[ti]);
 if(!pieces||pieces.length!==glyphs.length)return null;
 for(const [i,x] of pieces.entries()){
  const g=glyphs[i];if(typeof x==='number'){if(g!==x)return null;continue;}
  if(!g||g.unicode!==x||g.fontChar!==x||g.isSpace!==(x===' ')||g.isInFont!==true||g.isRotated||g.accent||g.vmetric||g.width!==Number(widths.get(x.charCodeAt(0)-first)?.toString()))return null;
 }
 // Split only the first unescaped literal's independently mapped glyphs.
 // The protected prefix is copied from exact original raw byte positions.
 const initial=tokens[ti].items?.[0]??tokens[ti];
 if(initial.kind!=='literal'||c.keep>=initial.to-initial.from-2||pieces.slice(0,c.keep).some(x=>typeof x!=='string'))return null;
 const prefix=text.slice(initial.from+1,initial.from+1+c.keep),tail=glyphText(glyphs.slice(c.keep));
 if(await H(bytes(prefix))!==c.prefixSHA||await H(bytes(tail))!==c.tailSHA)return null;
 const retained=glyphs.slice(0,c.keep),omitted=glyphs.slice(c.keep),skip=advance(omitted,c.char,c.word),total=advance(glyphs,c.char,c.word);
 if(!Number.isFinite(skip)||skip<=0||Math.abs(advance(retained,c.char,c.word)+skip-total)>1e-9)return null;
 return {c,prefix,tail,skip,total,retained,value:'[('+prefix+') '+(-skip).toFixed(9)+'] TJ'};
}
// Whole exact resource closure, including immutable non-target CFFs. The
// graph is evidence only, never a declaration that these fonts may be edited.
export async function sameFo17ResourceClosure(document,pageNumber){
 try{
  if(pageNumber!==1||document.getPageCount()!==4)return false;
  const root=document.getPage(0).node.Resources(),seen=new Map(),active=new Set();let total=0,nodes=0;
  if(!(root instanceof PDFDict))return false;
  async function visit(v,depth=0){
   if(++nodes>23000||depth>16||active.has(v))throw Error('bounded graph');
   if(v instanceof PDFRef){
    const key=String(v);if(seen.has(key))return;
    if(seen.size>=68)throw Error('bounded refs');
    const o=document.context.lookup(v);if(!o)throw Error('missing resource');
    seen.set(key,null);
    if(o instanceof PDFRawStream){const b=o.getContents();total+=b.length;if(total>128594)throw Error('bounded bytes');seen.set(key,[await H(String(o.dict)),await H(b),b.length]);await visit(o.dict,depth+1);}
    else {seen.set(key,[await H(String(o))]);await visit(o,depth+1);}
    return;
   }
   if(v instanceof PDFDict||v instanceof PDFArray){
    active.add(v);try{if(v instanceof PDFDict)for(const k of v.keys())await visit(v.get(k),depth+1);else for(let i=0;i<v.size();i++)await visit(v.get(i),depth+1);}finally{active.delete(v);}
   }
  }
  await visit(root);
  return seen.size===68&&total===128594&&nodes===22644&&
   seen.get('661 0 R')?.[0]==='ada6d7d6a505cf06fb2e3c8fb9f7fb16ec6e7c7c157816a1185e1d36e8c3c3d8'&&
   seen.get('717 0 R')?.[0]==='e94347c98a51fcc9da11d40e665ca993b2a5ac7b1da3e57bd4cb63be2158e275'&&
   await H(JSON.stringify([await H(String(root)),[...seen.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0)]))===resourceSHA;
 }catch{return false;}
}
async function untouchedPageContents(document){
 const rows=[];
 for(const page of document.getPages().slice(1)){
  const raw=page.node.get(N('Contents')),refs=raw instanceof PDFArray?raw.asArray():[raw];
  if(!refs.length||refs.length>8||refs.some(ref=>!(ref instanceof PDFRef)))return null;
  const streams=[];
  for(const ref of refs){const o=document.context.lookup(ref);if(!(o instanceof PDFRawStream)||o.getContents().length>512*1024)return null;streams.push([String(ref),await H(String(o.dict)),await H(o.getContents())]);}
  rows.push([await H(String(page.node)),streams]);
 }
 return rows.length===3?rows:null;
}
async function stage(source,expectedText){
 const d=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),p=d.getPage(0),ref=p.node.get(N('Contents'));
 if(!(ref instanceof PDFRef)||String(ref)!=='700 0 R'||!await sameFo17ResourceClosure(d,1))return null;
 const original=d.context.lookup(ref),untouched=await untouchedPageContents(d);
 if(!untouched||!(original instanceof PDFRawStream)||await H(decodePDFRawStream(original).decode())!==decodedSHA)return null;
 p.node.set(N('Contents'),d.context.register(d.context.flateStream(bytes(expectedText))));
 const out=await d.save({useObjectStreams:false});
 const reopened=await PDFDocument.load(out,{updateMetadata:false,throwOnInvalidObject:true}),newStream=reopened.context.lookup(reopened.getPage(0).node.get(N('Contents')));
 return await sameFo17ResourceClosure(reopened,1)&&eq(untouched,await untouchedPageContents(reopened))&&newStream instanceof PDFRawStream&&eq([...decodePDFRawStream(newStream).decode()],[...bytes(expectedText)])?out:null;
}
function splice(text,plans,probe=false){
 let s=text;
 for(const p of [...plans].reverse()){
  const {offset,length}=p.c;
  s=probe?s.slice(0,offset)+' 3 Tr 0 Tr '+s.slice(offset):s.slice(0,offset)+p.value+s.slice(offset+length);
 }
 return s;
}
const spanKeys=Object.freeze(['show','ordinal','offset','length','keep']);
const ownData=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d:null;};
function snapshotSpans(spans){
 try{
  if(!Array.isArray(spans)||Object.getPrototypeOf(spans)!==Array.prototype)return null;
  const len=ownData(spans,'length'),keys=Reflect.ownKeys(spans);
  if(len?.value!==contracts.length||keys.length!==contracts.length+1||keys.some(k=>k!=='length'&&!contracts.some((_,i)=>k===String(i))))return null;
  const refs=[],rows=[];
  for(const [i,c] of contracts.entries()){
   const row=ownData(spans,String(i))?.value;
   if(!row||Object.getPrototypeOf(row)!==Object.prototype)return null;
   const fields=Reflect.ownKeys(row);
   if(fields.length!==spanKeys.length||fields.some(k=>!spanKeys.includes(k)))return null;
   const copy={};
   for(const key of spanKeys){const d=ownData(row,key);if(!d||d.value!==c[key])return null;copy[key]=d.value;}
   refs.push(row);rows.push(Object.freeze(copy));
  }
  return {refs:Object.freeze(refs),rows:Object.freeze(rows)};
 }catch{return null;}
}
function spansCurrent(spans,original){
 const now=snapshotSpans(spans);
 return !!now&&now.refs.every((v,i)=>v===original.refs[i]&&spanKeys.every(k=>now.rows[i][k]===original.rows[i][k]));
}
function notAborted(signal){
 if(signal===undefined||signal===null)return true;
 try{
  const native=Object.getOwnPropertyDescriptor(AbortSignal.prototype,'aborted')?.get;
  if(signal instanceof AbortSignal)return native.call(signal)===false;
  return Object.getPrototypeOf(signal)===Object.prototype&&ownData(signal,'aborted')?.value===false;
 }catch{return false;}
}
export async function prepareFo17PartialNativeOmission({source,sourceSha,pageNumber=1,open,OPS,signal,spans=contracts.map(c=>({show:c.show,ordinal:c.ordinal,offset:c.offset,length:c.length,keep:c.keep}))}={}){
 try{
  const admitted=snapshotSpans(spans);
  if(!admitted||!(source instanceof Uint8Array)||Object.getPrototypeOf(source)!==Uint8Array.prototype||!source.length||source.length>8*1024*1024||sourceSha!==edition||pageNumber!==1||typeof open!=='function'||!OPS||!notAborted(signal))return null;
  const sealed=source.slice();
  const current=()=>{if(!spansCurrent(spans,admitted)||!notAborted(signal)||source.length!==sealed.length)return false;for(let i=0;i<sealed.length;i++)if(source[i]!==sealed[i])return false;return true;};
  const checked=async thunk=>{if(!current())throw Error('source fence');const v=await thunk();if(!current())throw Error('source fence');return v;};
  if(await checked(()=>H(sealed))!==edition)return null;
  const d=await checked(()=>PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true})),p=d.getPage(0),ref=p.node.get(N('Contents'));
  if(d.getPageCount()!==4||!(ref instanceof PDFRef)||String(ref)!=='700 0 R'||d.getPages().slice(1).some(q=>{const r=q.node.get(N('Contents'));return (r instanceof PDFArray?r.asArray():[r]).some(v=>String(v)===String(ref));}))return null;
  const stream=d.context.lookup(ref);if(!(stream instanceof PDFRawStream)||String(stream.dict.get(N('Filter')))!=='/FlateDecode'||[...stream.dict.keys()].some(k=>!['/Filter','/Length'].includes(String(k))))return null;
  if(!await checked(()=>sameFo17ResourceClosure(d,1))||await checked(async()=>H(JSON.stringify([[String(ref),await H(String(stream.dict)),await H(stream.getContents())]])))!==contentSHA)return null;
  const decoded=decodePDFRawStream(stream).decode();if(decoded.length!==11841||await checked(()=>H(decoded))!==decodedSHA)return null;
  const text=latin(decoded),tokens=tokenize(text),rawSlots=tokens&&quotedShowOps(tokens);if(rawSlots?.length!==149||tokens.some(t=>['Tr',"'","\""].includes(t.word)))return null;
  const fontMap=p.node.Resources().lookup(N('Font')),font=fontMap.lookup(N('TT4')),descriptor=font.lookup(N('FontDescriptor')),widths=font.lookup(N('Widths')),first=Number(font.get(N('FirstChar')).toString());
  if(String(fontMap.get(N('TT4')))!=='556 0 R'||String(font.get(N('Encoding')))!=='/WinAnsiEncoding'||String(font.get(N('Subtype')))!=='/TrueType'||String(font.get(N('FontDescriptor')))!=='558 0 R'||await checked(()=>H(font.toString()))!=='a73f5b37128cfba64292585f4b84c2e46e59d354c23854cfd94ce925539dc207'||await checked(()=>H(descriptor.toString()))!=='7e7d126f007a87b969a475d025cbdeba7c31824e25e131e9ef5f6043122640ae'||await checked(()=>H(widths.toString()))!=='17180cfdd3a1aa0238533f58832ada1791b7b1226235432e698a7632d328c429'||first!==32)return null;
  const before=await checked(()=>readNative(sealed,open,OPS));if(before.pages!==4||before.rotation!==0||before.shows.length!==149||before.modes.length||contracts.some(c=>before.shows[c.ordinal]!==c.show))return null;
  const plans=await checked(()=>Promise.all(contracts.map(c=>glyphPlan(text,tokens,rawSlots[c.ordinal],c,before.glyphs[c.ordinal],before.states[c.ordinal],widths,first))));
  if(plans.some(x=>!x)||!current())return null;
  const probe=await checked(()=>stage(sealed,splice(text,plans,true))),attested=probe&&await checked(()=>readNative(probe,open,OPS));
  if(!attested||!eq(attested.items,before.items)||!eq(attested.states,before.states)||!eq(attested.glyphs.map(glyphFacts),before.glyphs.map(glyphFacts))||!eq(attested.operators.filter(x=>x!==OPS.setTextRenderingMode),before.operators)||!eq(attested.modes,contracts.flatMap(c=>[[attested.shows[c.ordinal]-2,3],[attested.shows[c.ordinal]-1,0]])))return null;
  if(!current())return null;
  const omitted=await checked(()=>stage(sealed,splice(text,plans))),after=omitted&&await checked(()=>readNative(omitted,open,OPS));if(!after||!eq(after.operators,before.operators)||!eq(after.states,before.states)||!eq(after.shows,before.shows)||!eq(after.view,before.view)||after.pages!==before.pages||after.rotation!==before.rotation)return null;
  for(const [i,g] of after.glyphs.entries()){
   const plan=plans.find(p=>p.c.ordinal===i);
   if(!plan){if(!eq(glyphFacts(g),glyphFacts(before.glyphs[i])))return null;continue;}
   if(!eq(glyphFacts(g.slice(0,-1)),glyphFacts(plan.retained))||typeof g.at(-1)!=='number'||Math.abs(g.at(-1)+plan.skip)>1e-7||Math.abs(advance(g,plan.c.char,plan.c.word)-plan.total)>1e-7)return null;
  }
  // Full searchable text must retain every protected character in its
  // original reading order. Exact raw stream edits preserve every other op.
  const expected=normal(before.glyphs.map((g,i)=>plans.find(p=>p.c.ordinal===i)?.prefix??glyphText(g)).join(''));
  if(expected!==normal(after.items.map(v=>v[0]).join(''))||normal(before.glyphs.map(glyphText).join(''))!==normal(before.items.map(v=>v[0]).join(''))||!current())return null;
  // Independent native extraction also retains every nonblank unedited
  // item and its position. Tiny decimal floating arithmetic differences
  // (not a pixel tolerance) are allowed only in numerical native metrics.
  const bi=before.items.filter(x=>x[0].trim()),ai=after.items.filter(x=>x[0].trim()),near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-9;
  if(bi.length!==ai.length)return null;
  let protectedItems=0,unchangedItems=0;
  for(const [i,x] of bi.entries()){
   const y=ai[i],itemSHA=await checked(()=>H(x[0])),plan=plans.find(p=>itemSHA===p.c.itemSHA);
   if(!y||x[1].length!==y[1].length||!x[1].every((v,j)=>near(v,y[1][j]))||!near(x[3],y[3]))return null;
   if(plan){if(x[0].trim()!== (plan.prefix+plan.tail).trim()||y[0]!==plan.prefix.trimEnd())return null;protectedItems++;}
   else {if(x[0]!==y[0]||!near(x[2],y[2]))return null;unchangedItems++;}
  }
  if(protectedItems!==2||!current())return null;
  const sourceOmissionSHA=await checked(()=>H(omitted));
  if(!current())return null;
  return {bytes:omitted,binding:Object.freeze({sourceSHA:edition,page:1,decodedSHA,rawShows:149,untouchedShows:147,changedShows:2,protectedItems,unchangedItems,protectedGlyphs:plans.map(p=>p.c.keep),omittedAdvances:plans.map(p=>p.skip),retainedPrefixSHA:plans.map(p=>p.c.prefixSHA),status:'structural-omission-only',sourceOmissionSHA,paintAuthority:false,ownerApproved:false,automaticStore:false,resourceSHA})};
 }catch{return null;}
}

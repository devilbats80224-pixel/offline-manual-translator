import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {produceNativeRowProvenance} from '../src/pdf-native-row-provenance.mjs';
const sha=x=>createHash('sha256').update(x,'latin1').digest('hex');
const raw='BT /Courier 12 Tf 1 0 0 1 20 80 Tm (Wipe ) Tj [(panel) -12 (!)] TJ 1 0 0 1 20 63 Tm (Then inspect) Tj (OTHER) Tj ET\n';
const source=Buffer.from('%PDF-1.7\nfabricated producer source'),sourceSha=sha(source);
const state={font:'/Courier',fontSize:12,charSpacing:0,wordSpacing:0,hScale:100,horizontal:true,fontMatrix:.001};
function trace(t,b){return {text:t,bounds:b,state,glyphs:[...t].map(v=>({width:600,isSpace:v===' '}))};}
const rows=[trace('Wipe ',[20,80,56,90]),trace('panel!',[56,80,99,90]),trace('Then inspect',[20,63,99,73]),trace('OTHER',[100,63,138,73])];
const unit={text:'Wipe panel! Then inspect',boxes:[{text:'Wipe panel!',x:20,y:80,w:79,h:10},{text:'Then inspect',x:20,y:63,w:79,h:10}]};
function fixture(){
 const identity={sourceSha,pageNumber:2,streamRef:'5 0 R',decodedSha:sha(raw)};
 const read=async()=>({...identity,decoded:Buffer.from(raw),runs:rows,units:[unit],graphics:null});
 const probe=async ({probeText,...same})=>({...same,probeSha:sha(probeText),runs:rows.map((x,i)=>({...x,probeMarker:i}))});
 return {source,pageNumber:2,unit,region:[18,60,100,92],adapters:{read,probe}};
}
test('producer derives only full original raw runs by independently reopened marker and native text correspondence',async()=>{
 const r=await produceNativeRowProvenance(fixture());assert.ok(r);
 assert.equal(r.streamRef,'5 0 R');assert.equal(r.receipt.spans.length,3);
 assert.deepEqual(r.receipt.spans.map(x=>raw.slice(x.offset,x.offset+x.length)),['(Wipe ) Tj','[(panel) -12 (!)] TJ','(Then inspect) Tj']);
 assert.equal(r.nearby.length,1);
});
test('same-geometry altered glyph, duplicate native unit, and inconsistent probe marker are held',async()=>{
 const many=fixture(),inspect=many.adapters.read;many.adapters.read=async()=>({...await inspect(),units:[unit,structuredClone(unit)]});
 assert.equal(await produceNativeRowProvenance(many),null);
 const bad=fixture(),probe=bad.adapters.probe;bad.adapters.probe=async args=>{const p=await probe(args);p.runs[2].text='Then ignore';return p;};
 assert.equal(await produceNativeRowProvenance(bad),null);
 const conflict=fixture(),test=conflict.adapters.probe;conflict.adapters.probe=async args=>{const r=await test(args);r.runs[1].probeMarker=0;return r;};
 assert.equal(await produceNativeRowProvenance(conflict),null);
});
test('unowned overlapping runnable glyph, partial native source, and mutated raw stream cannot be claimed',async()=>{
 const overlap=fixture(),inspect=overlap.adapters.read,probe=overlap.adapters.probe;
 const conflicting=rows.map((r,i)=>i===3?{...r,bounds:[98,63,138,73]}:r);
 overlap.adapters.read=async()=>({...await inspect(),runs:conflicting});overlap.adapters.probe=async args=>({...await probe(args),runs:conflicting.map((r,i)=>({...r,probeMarker:i}))});
 assert.equal(await produceNativeRowProvenance(overlap),null);
 const partial=fixture();partial.unit={...unit,text:'Wipe panel! Then'};
 assert.equal(await produceNativeRowProvenance(partial),null);
 const tampered=fixture(),verify=tampered.adapters.read;tampered.adapters.read=async()=>({...await verify(),decoded:Buffer.from(raw.replace('OTHER','ACME'))});
 assert.equal(await produceNativeRowProvenance(tampered),null);
 const unknown=fixture(),load=unknown.adapters.read;
 unknown.adapters.read=async()=>({...await load(),decoded:Buffer.from(raw+'unsafeOperator'),decodedSha:sha(raw+'unsafeOperator')});
 assert.equal(await produceNativeRowProvenance(unknown),null);
});

test('reopened synthetic PDF binds a physical marker to each complete raw show, not operator text lookalikes',async()=>{
 const {PDFDocument,PDFName,StandardFonts}=await import('pdf-lib');
 const {getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {fileURLToPath}=await import('node:url');
 const book=await PDFDocument.create(),p=book.addPage([240,140]),font=await book.embedFont(StandardFonts.Courier);
 p.node.setFontDictionary(PDFName.of('Courier'),font.ref);
 const decoded='BT /Courier 12 Tf 1 0 0 1 20 80 Tm (Wipe panel) Tj 1 0 0 1 20 63 Tm (Inspect fitting) Tj 1 0 0 1 150 50 Tm (KEEP) Tj ET\n';
 const ref=book.context.register(book.context.flateStream(decoded));p.node.addContentStream(ref);
 const original=await book.save({useObjectStreams:false}),sourceSha=sha(original),streamRef=String(ref),decodedSha=sha(decoded);
 const row={text:'Wipe panel Inspect fitting',boxes:[{x:20,y:80,w:72,h:12,text:'Wipe panel'},{x:20,y:63,w:108,h:12,text:'Inspect fitting'}]};
 const opts={standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))};
 async function inspect(data,marker){
  const job=getDocument({...opts,data:data.slice()});
  try{
   const p=await(await job.promise).getPage(1),{fnArray,argsArray}=await p.getOperatorList();
   const facts={font:'/Courier',fontSize:12,charSpacing:0,wordSpacing:0,hScale:100,horizontal:true,fontMatrix:.001};
   const runs=[];let xt=0,yt=0,pending=0,ordinal=0;
   for(const [i,o] of fnArray.entries()){
    const a=argsArray[i];
    if(o===OPS.setTextMatrix){[xt,yt]=[a[0][4],a[0][5]];}
    if(o===OPS.setTextRenderingMode){
     if(a[0]===3&&pending===0)pending=1;else if(a[0]===0&&pending===1)pending=2;else assert.fail('bad probe mode state');
    }
    if(o!==OPS.showText)continue;
    const text=a[0].map(x=>x.unicode??'').join('');
    const glyphs=a[0].map(x=>typeof x==='number'?x:{width:x.width,isSpace:x.isSpace===true});
    const width=glyphs.reduce((n,x)=>n+(typeof x==='number'?-x:x.width),0)*.012;
    if(marker)assert.equal(pending,2);
    runs.push({text,bounds:[xt,yt,xt+width,yt+12],state:facts,glyphs,...(marker?{probeMarker:ordinal++}:{})});
    pending=0;
   }
   return {runs,content:await p.getTextContent()};
  }finally{await job.destroy();}
 }
 const read=await inspect(original,false);
 const out=await produceNativeRowProvenance({source:original,pageNumber:1,unit:row,region:[16,60,133,100],adapters:{
  read:async()=>({sourceSha,streamRef,decodedSha,pageNumber:1,decoded:Buffer.from(decoded),runs:read.runs,units:[row]}),
  probe:async({pdfBytes,probeText})=>{
   const stage=await PDFDocument.load(pdfBytes);stage.context.assign(ref,stage.context.flateStream(probeText));
   const opened=await inspect(await stage.save({useObjectStreams:false}),true);
   const comparable=z=>z.items.map(v=>[v.str,v.transform,v.width,v.height]);assert.deepEqual(comparable(opened.content),comparable(read.content));
   return {sourceSha,streamRef,decodedSha,pageNumber:1,probeSha:sha(probeText),runs:opened.runs};
  },
 }});
 assert.deepEqual(out?.receipt.spans.map(x=>decoded.slice(x.offset,x.offset+x.length)),['(Wipe panel) Tj','(Inspect fitting) Tj']);
 assert.equal(out.nearby.length,1);
});

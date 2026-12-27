// Actual original layered equipment title. OCR input is the exact prior
// pinned engine observation replay, not a fabricated provider or OCR claim.
// The original PDF source graph and clean native omission are fresh.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {createCanvas,GlobalFonts} from '@napi-rs/canvas';
import {layeredEquipmentTitleSource} from '../src/native-layered-equipment-title.mjs';
import {hasNativeLayeredTitleSource,reviewedNativeLayeredTitleLiteral,currentNativeLayeredTitleLiteral} from '../src/native-ocr-line-duplicate.mjs';
import {captureImageCoverageContext,captureDocumentSourceContext,recordImageCoverage,imageCoverage,screenReading} from '../src/upload-coverage.mjs';
import {pdfjs} from '../src/read.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),edition='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c',source='AMAT Centura®* Chamber';
const pages=[1,2,3,4,5,6,8,9,10,11],counts=[5,7,7,7,7,7,9,9,9,9],box=[338,199,1675,282];
const canvas=(w=1,h=1)=>{const c=createCanvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;};
export async function verifyNativeLayeredTitleLiteralFixture(root,{appSource=null}={}){
 assert.equal(H(source),'214cd7d43bb4b64dd36b0724a28a2113d16e49e422305edaf1c4aa7888e5fe15');
 assert.equal(H(await readFile(root+'/manifest.json')),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const hooks=registerHooks({load(url,context,next){if(url.endsWith('.wasm')&&url.includes('/pdfjs-dist/wasm/'))return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+',"base64"));'};return next(url,context);}});
 const {openLayout,pipePDF}=await import('../src/layout.mjs');hooks.deregister();
 const keys=['document','window','FontFace'],saved=keys.map(k=>[k,globalThis[k]]);
 globalThis.document={fonts:{add(){},delete(){}},createElement:()=>canvas()};globalThis.window={document,requestAnimationFrame:f=>setTimeout(f,0),cancelAnimationFrame:clearTimeout};
 globalThis.FontFace=class{constructor(family,bytes){this.family=family;this.loaded=Promise.resolve(this);if(typeof bytes!=='string')assert.ok(GlobalFonts.register(Buffer.from(bytes),family));}load(){return this.loaded;}};
 const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('          if(!publicImageRecovery&&!bulkRecovery&&!graphicSourceUnknownAt(coverageDoc.fileDigest,index)&&!reviewedNativeOcrPage(j,index)&&hasNativeLayeredTitleSource'),end=app.indexOf('          if(!publicImageRecovery&&!bulkRecovery&&!graphicSourceUnknownAt(coverageDoc.fileDigest,index)&&!reviewedNativeOcrPage(j,index)&&readNativeOcrLineDuplicate',start);
 assert.ok(start>0&&end>start);
 let owned=0,appPreserved=0,negatives=0,doc,task;
 try{
  const bytes=await readFile(root+'/fixtures/foamtec-04.pdf');assert.equal(H(bytes),edition);
  doc=await openLayout({name:'foamtec-04.pdf',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)},undefined,{identify:true,allowOcr:true});task=pdfjs.getDocument({...pipePDF(),data:Uint8Array.from(bytes)});const original=await task.promise;
  for(const [i,page] of pages.entries()){
   const p=await original.getPage(page),view=p.getViewport({scale:2.5}),items=(await p.getTextContent()).items,proof=layeredEquipmentTitleSource({source,items,view,rect:box});
   assert.equal(proof?.indices.length,counts[i]);owned++;
   if(page===1||page===9){
    const one=items[proof.indices[0]],foreign={...one,str:'Foreign' };
    for(const [input,raw] of [[source+' repair',items],[source.replace('Centura','Other'),items],[source.replace('®*',''),items],[source,[...items,foreign]],[source,items.map((x,j)=>j===proof.indices[0]?{...x,transform:x.transform.map((v,k)=>k===4?v+1:v)}:x)],[source,items.filter((_x,j)=>!proof.indices.includes(j))]]){
     assert.equal(layeredEquipmentTitleSource({source:input,items:raw,view,rect:box}),null);negatives++;
    }
    // Actual original scan, exact previously observed label/crop/confidence.
    let calls=0,data;await doc.scanIllustrations(async()=>++calls===1?[{text:source,confidence:page===1?93:92,bbox:{x0:box[0],y0:box[1],x1:box[2],y1:box[3]}}]:[],page,page,(_n,v)=>{data=v;},()=>false,{signal:new AbortController().signal,graphicReadingRevision:[0]});
    const labels=data.labels.filter(x=>x.text===source);assert.equal(labels.length,1);assert.equal(data.sourceCoverageHeld,1);assert.ok(hasNativeLayeredTitleSource(labels[0],doc,page));assert.equal(hasNativeLayeredTitleSource({...labels[0]},doc,page),false);negatives++;
    const terms=new Map([['chamber','Chamber']]);Object.defineProperty(terms,'userKeys',{value:new Set(['chamber'])});
    const bindings={publicImageRecovery:null,bulkRecovery:null,graphicSourceUnknownAt:()=>0,coverageDoc:doc,index:page,reviewedNativeOcrPage:()=>false,hasNativeLayeredTitleSource,reviewedNativeLayeredTitleLiteral,currentNativeLayeredTitleLiteral,j:{doc},memoryScopeFor:()=>'',fileCorrectionScope:()=>'',scopeFor:()=>'',alternateSourceCurrent:()=>true,activeGlossary:()=> 'exact',stamp:'exact',sourceConflictFor:()=>null,corrections:[],reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],findScopedCorrection:()=>null,terms};
    const run=new Function(...Object.keys(bindings),'labels','const running=j,nativeTitleGuards=[],observations=[],lines=[],result=[],unresolved=[];let ordinary=0;for(const x of labels){'+app.slice(start,end)+'ordinary++;}return {ordinary,guards:nativeTitleGuards,observations,lines,result,unresolved};');
    const selected=run(...Object.values(bindings),labels);assert.equal(selected.ordinary,0);assert.equal(selected.guards.length,1);assert.deepEqual(selected.lines,[source]);assert.deepEqual(selected.result,[source]);assert.deepEqual(selected.unresolved,[false]);assert.ok(selected.guards[0]());appPreserved++;
    const revision=[0],whole=captureDocumentSourceContext(doc),context=captureImageCoverageContext(doc,page,revision,whole),sec={label:'actual title',lines:[source,'圖像或向量來源範圍尚未完整核對。'],result:[source,'仍待核對來源範圍；不能視為全部翻譯完成。'],unresolved:[false,false],imageReview:{images:data.imageCount,labels:1,uncertain:1,untranslated:0}};
    const diagnostics={empty:null,uncertainRows:0,sourceHeld:1,untranslated:0},options={context,revision,diagnostics};assert.ok(recordImageCoverage(doc,page,sec,selected.observations,options));
    const cov=imageCoverage(doc,page,sec,revision);assert.equal(cov[0].state,'exact-printed-literal');assert.equal(cov[0].placement,'printed-literal-preserved');assert.equal(screenReading(source,source).state,'unchanged-needs-role-review');
    assert.equal(recordImageCoverage(doc,page,sec,selected.observations.map(r=>({...r,retainedNativeTitle:{}})),options),false);assert.equal(currentNativeLayeredTitleLiteral(selected.observations[0].retainedNativeTitle,doc,page,source,source+' changed'),false);negatives+=2;
    bindings.findScopedCorrection=(_e,_s,x)=>x===source?'使用者修正':null;assert.equal(run(...Object.values(bindings),labels).ordinary,1);bindings.findScopedCorrection=()=>null;negatives++;
    terms.set('chamber','腔室');assert.equal(run(...Object.values(bindings),labels).ordinary,1);assert.equal(selected.guards[0](),false);terms.set('chamber','Chamber');assert.equal(selected.guards[0](),false);assert.equal(imageCoverage(doc,page,sec,revision)[0].state,'source-unknown');negatives+=4;
   }
   p.cleanup();
  }
  assert.equal(owned,10);assert.equal(appPreserved,2);return {rawOccurrences:owned,actualPreserved:appPreserved,negatives,sourceCoverageStillHeld:true,translated:0,paintAuthority:false,automaticStore:false};
 }finally{await task?.destroy();await doc?.closeComparison();for(const [k,v] of saved)if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
}

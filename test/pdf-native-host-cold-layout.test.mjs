import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCanvas,GlobalFonts,loadImage} from '@napi-rs/canvas';
import {makeNativeWorkerBrowserFixture} from './native-worker-browser-fixture.mjs';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {pdfjs} from '../src/read.mjs';
import {produceLocalNativeReplacement} from '../src/pdf-native-local-provider.mjs';
import {wireFractionalNativeRegion} from '../src/pdf-native-fractional-region.mjs';
import {createNativePdfWorkerClient,nativePreviewWorkerStartFailed} from '../src/pdf-native-worker-boundary.mjs';
import {readWorkerNativeReplacement} from '../src/pdf-native-final-review.mjs';
import {createSameHostNativeReproof} from '../src/pdf-native-host-reproof.mjs';
import {getPdfDirectPreview} from '../src/pdf-preview-scope.mjs';
import {readVerifiedCleaningClause} from '../src/verified-maintenance-phrases.mjs';

// Exercise layout's same bundled PDF.js helper with native Node canvas.
registerHooks({load(url,context,next){
 if(url.endsWith('.wasm')&&url.includes('/pdfjs-dist/wasm/')){
  const bytes=readFileSync(new URL(url)).toString('base64');
  return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(bytes)+',"base64"));'};
 }
 return next(url,context);
}});
const {openLayout,pipePDF}=await import('../src/layout.mjs');
const hash=b=>createHash('sha256').update(b).digest('hex');
const canvas=(w=1,h=1)=>{
 const c=createCanvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;
};
async function setup(run){
 const keys=['document','window','FontFace','OffscreenCanvas'],saved=keys.map(k=>[k,globalThis[k]]);
 const stats={allocated:0,dirtyStages:0,cleared:0};
 globalThis.document={fonts:{add(){},delete(){}},createElement:()=>canvas()};
 globalThis.window={document,requestAnimationFrame:f=>setTimeout(f,0),cancelAnimationFrame:clearTimeout};
 globalThis.FontFace=class{
  constructor(family,bytes){this.family=family;assert.ok(GlobalFonts.register(Buffer.from(bytes),family));this.loaded=Promise.resolve(this);}
 };
 globalThis.OffscreenCanvas=class{
  #real;#ctx;
  constructor(w,h){this.#real=canvas(w,h);stats.allocated++;}
  get width(){return this.#real.width;}set width(v){this.#real.width=v;if(v===1&&this.height===1)stats.cleared++;}
  get height(){return this.#real.height;}set height(v){this.#real.height=v;}
  getContext(kind,opts){
   if(this.#ctx)return this.#ctx;
   this.#ctx=new Proxy(this.#real.getContext(kind,opts),{get:(target,k)=>{
    if(k==='canvas')return this;
    if(k==='putImageData')return (...args)=>{if(args.length===7)stats.dirtyStages++;return target.putImageData(...args);};
    const value=target[k];return typeof value==='function'?value.bind(target):value;
   }});return this.#ctx;
  }
  async convertToBlob(){return new Blob([await this.#real.encode('png')],{type:'image/png'});}
 };
 try{return await run(stats);}
 finally{for(const [k,v] of saved)if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
}
async function fixture({equivalent=false,pageNumber=3,dropFirst=false,unsupported=false}={}){
 const source=await makeNativeWorkerBrowserFixture('A',{pageNumber,scopeOnly:true}),sourceSha=hash(source);
 const standard=(data,extra)=>pdfjs.getDocument({...pipePDF(),...extra,data,disableFontFace:equivalent,ownerDocument:document});
 const outline=(data,extra)=>pdfjs.getDocument({...pipePDF(),data,disableFontFace:true,...extra});
 const version='f'.repeat(64),stats={worker:0,staged:0,host:0,mode:null,outSha:null};
 const client=createNativePdfWorkerClient({version,start(){
  stats.worker++;if(dropFirst&&stats.worker===1)return nativePreviewWorkerStartFailed;const stop=new AbortController();
  return {terminate(){stop.abort();},postMessage(job){
   void (async()=>{
    let edge;
    const proof=await produceLocalNativeReplacement({...job,signal:stop.signal,open:outline,createCanvas:canvas,OPS:pdfjs.OPS,
     opaquePaperReview:true,onFractional:e=>edge=e});
    if(stop.signal.aborted||!proof)return;
    stats.staged++;stats.mode=job.fractionalPreview;stats.outSha=proof.binding.finalSha;
    const bytes=proof.read('export'),fractional=edge?wireFractionalNativeRegion(edge.receipt,edge.view):null;
    job.replyPort.postMessage({kind:'reviewed',version,nonce:job.nonce,sourceSha,pageNumber,renderMode:'opaque',finalSha:proof.binding.finalSha,
     bytes,proofs:proof.proofs,...(fractional?{fractional}:{})},[bytes.buffer,...(fractional?[fractional.host.buffer,fractional.rgba.buffer]:[])]);
   })();
  }};
 }});
 function makeDoc(allow,{onHost}={}){
  const review=createSameHostNativeReproof({open:standard,createCanvas:canvas,OPS:pdfjs.OPS,onPhase:phase=>(stats.hostPhases??=[]).push(phase)});
  return openLayout(new File([source],'generated-local.pdf'),undefined,{identify:true,allowOcr:true,
   nativeReplacementProducer:async input=>{
    if(unsupported)return null;
    const receipt=await client({...input,renderMode:'opaque',fractionalPreview:input.directPreview});
    return receipt===nativePreviewWorkerStartFailed?receipt:readWorkerNativeReplacement({...input,receipt,version,open:standard});
   },
   nativeHostPreview:{open:standard,review:allow?async input=>{stats.host++;onHost?.();return review(input);}:null},
  });
 }
 return {source,stats,makeDoc};
}
function setRow(doc,pageNumber=3){
 const unit=doc.sections[pageNumber-1].units.find(u=>readVerifiedCleaningClause(u.orig));
 assert.ok(unit,'use a supported invented native maintenance row');unit.put(readVerifiedCleaningClause(unit.orig));
}
function scan(original,after,scope){
 const w=original.width,h=original.height;
 const a=original.getContext('2d'),b=after.getContext('2d');
 let inside=0,outside=0,neighbor=0;
 for(let y=0;y<h;y+=32){
  const rows=Math.min(32,h-y),aa=a.getImageData(0,y,w,rows).data,bb=b.getImageData(0,y,w,rows).data;
  for(let i=0;i<aa.length;i+=4){
   const xx=(i/4)%w,yy=y+Math.floor(i/(4*w));
   if(xx>=83&&xx<174&&yy>=286&&yy<311&&aa[i]<100)neighbor++;
   if([0,1,2,3].every(c=>aa[i+c]===bb[i+c]))continue;
   if(xx>=scope[0]&&xx<scope[2]&&yy>=scope[1]&&yy<scope[3])inside++;else outside++;
  }
 }
 return {inside,outside,neighbor};
}

test('ordinary package cold route retains the known cross-render guard; local opt-in swaps a sealed exact surface',()=>setup(async allocated=>{
 for(const mode of ['normal-only','local','local-fast']){
  const equal=mode==='local-fast';
  const f=await fixture({equivalent:equal}),enabled=mode!=='normal-only',doc=await f.makeDoc(enabled);setRow(doc);
  const job={doc,sections:[null,null,{}],imageSections:[],repairs:[]};
  let frames;
  try{
   frames=await getPdfDirectPreview(job,3,()=>[canvas(),enabled?null:canvas()],
    {shouldStop:()=>false,allocateTarget:enabled?()=>canvas():null});
   assert.ok(frames?.pdf?.direct);
   const verified=frames.pdf.layout.find(x=>x.kind==='native-searchable-review');
   if(!enabled){
    assert.equal(verified,undefined);assert.equal(f.stats.host,0);assert.equal(allocated.allocated,0);
   }else if(equal){
    assert.ok(verified);assert.equal(f.stats.host,0);assert.ok(!(frames.canvases[1] instanceof OffscreenCanvas));
   }else{
    assert.ok(verified,JSON.stringify({hostAttempts:f.stats.host,staged:allocated.allocated,dirty:allocated.dirtyStages,hostPhases:f.stats.hostPhases}));assert.equal(f.stats.host,1);assert.equal(allocated.allocated,1);
    assert.ok(frames.canvases[1] instanceof OffscreenCanvas&&allocated.dirtyStages>0);
    const result=scan(...frames.canvases,[86,193,805,243]);
    assert.ok(result.inside>0&&result.neighbor>0);assert.equal(result.outside,0);
    const png=await frames.canvases[1].convertToBlob();
    assert.equal(png.type,'image/png');
    const image=await loadImage(Buffer.from(await png.arrayBuffer())),surface=frames.canvases[1];
    assert.deepEqual([image.width,image.height],[surface.width,surface.height]);
    const decoded=canvas(image.width,image.height);decoded.getContext('2d').drawImage(image,0,0);
    assert.equal(hash(decoded.getContext('2d').getImageData(0,0,image.width,image.height).data),hash(surface.getContext('2d').getImageData(0,0,image.width,image.height).data));
   }
   assert.equal(f.stats.worker,1);assert.equal(f.stats.staged,1);
  }finally{await doc.closeComparison();for(const c of frames?.canvases??[])if(c)c.width=c.height=1;}
 }
}));

test('stopped cold view never takes a staged surface; ordinary standalone Save is still Worker-reviewed',()=>setup(async allocated=>{
 const f=await fixture();let stopped=false;
 const cold=await f.makeDoc(true,{onHost(){stopped=true;}});
 setRow(cold);
 const frames=await getPdfDirectPreview({doc:cold,sections:[null,null,{}],imageSections:[],repairs:[]},3,()=>[canvas(),null],
  {shouldStop:()=>stopped,allocateTarget:()=>canvas()});
 assert.equal(f.stats.host,1);assert.equal(allocated.allocated,0);assert.equal(allocated.dirtyStages,0);
 assert.ok(!frames?.pdf.layout.some(x=>x.kind==='native-searchable-review'));
 await cold.closeComparison();for(const c of frames?.canvases??[])if(c)c.width=c.height=1;
 let baseline;
 for(const configured of [false,true]){
 const ordinary=await f.makeDoc(configured);setRow(ordinary);
 try{
  const saved=await ordinary.export();
  assert.ok(saved.blob&&saved.layout.some(x=>x.kind==='native-searchable-review'));
  assert.equal(f.stats.mode,false);assert.equal(f.stats.host,1);
  const data=new Uint8Array(await saved.blob.arrayBuffer());if(!configured)baseline=hash(data);else assert.equal(hash(data),baseline);
  const task=pdfjs.getDocument({...pipePDF(),data});
  try{
   const reopened=await task.promise;assert.equal(reopened.numPages,3);
   const text=(await (await reopened.getPage(3)).getTextContent()).items.map(x=>x.str).join('').replace(/\s/gu,'');
   assert.ok(text.includes('無塵清潔海綿')&&text.includes('HT2345')&&text.includes('607nm'));
   assert.ok(!text.toLowerCase().includes('wipedowntheaffectedchamberarea'));
  }finally{await task.destroy();}
 }finally{await ordinary.closeComparison();}
 }
}));

test('explicit native Save recovers a constructor-failed preview without redoing successful Save',()=>setup(async()=>{
 const f=await fixture({pageNumber:1,dropFirst:true}),first=await f.makeDoc(false);setRow(first,1);
 try{
  const view=await first.export([],[],1,[canvas(),canvas()]);
  assert.equal(f.stats.worker,1);assert.ok(view.direct);
  let firstHash;
  for(let i=0;i<2;i++){
   const save=await first.export([],[],null,null,{nativeExplicitSave:true});assert.ok(save.blob);
   assert.equal(save.layout.some(x=>x.kind==='native-searchable-review'),true);
   const savedHash=hash(Buffer.from(await save.blob.arrayBuffer()));if(i===0)firstHash=savedHash;else assert.equal(savedHash,firstHash);
  }
  assert.equal(f.stats.worker,2);
 }finally{await first.closeComparison();}
 const fresh=await f.makeDoc(false);setRow(fresh,1);
 try{
  const save=await fresh.export();assert.equal(f.stats.worker,3);assert.equal(f.stats.staged,2);
  assert.ok(save.layout.some(x=>x.kind==='native-searchable-review'));
  const task=pdfjs.getDocument({...pipePDF(),data:new Uint8Array(await save.blob.arrayBuffer())});
  try{
   const text=(await (await (await task.promise).getPage(1)).getTextContent()).items.map(x=>x.str).join('').replace(/\s/gu,'');
   assert.ok(text.includes('無塵清潔海綿')&&text.includes('HT2345'));
   assert.ok(!text.toLowerCase().includes('wipedowntheaffectedchamberarea'));
  }finally{await task.destroy();}
 }finally{await fresh.closeComparison();}
}));

test('stable unsupported remains no worker even after explicit Save',()=>setup(async()=>{
 const f=await fixture({pageNumber:1,unsupported:true}),doc=await f.makeDoc(false);setRow(doc,1);
 try{
  assert.ok((await doc.export([],[],1,[canvas(),canvas()])).direct);
  const result=await doc.export([],[],null,null,{nativeExplicitSave:true});
  assert.ok(result.blob);assert.equal(f.stats.worker,0);
  assert.equal(result.layout.some(x=>x.kind==='native-searchable-review'),false);
 }finally{await doc.closeComparison();}
}));

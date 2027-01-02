import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas as nodeCanvas} from '@napi-rs/canvas';
import {createNativePdfWorkerClient} from '../src/pdf-native-worker-boundary.mjs';
import {bindScopedSavePage} from '../src/pdf-native-scoped-layout.mjs';
import {prepareScopedNativePageReplacement} from '../src/pdf-native-scoped-replacement.mjs';
import {scopedNativeApprovedReading} from '../src/pdf-native-scoped-literals.mjs';

const hooks=registerHooks({load(url,context,next){
 if(!url.endsWith('.wasm'))return next(url,context);
 return {format:'module',source:'export default Uint8Array.from(atob('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+'),c=>c.charCodeAt(0))',shortCircuit:true};
}});
const {openLayout}=await import('../src/layout.mjs');
hooks.deregister();
const N=PDFName.of,version='a'.repeat(64),open=data=>getDocument({data,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:0,isEvalSupported:false,disableFontFace:true,useSystemFonts:false});
const createCanvas=(w,h)=>{const c=nodeCanvas(w,h);c.toBlob=fn=>c.encode('png').then(x=>fn(new Blob([x],{type:'image/png'})),()=>fn(null));return c;};
const fixtureRows=['Fig 6: Dampened 280 grit diamond ScrubPAD','Fig 8: Dampened 360 grit diamond ScrubPAD'];
async function fixture(){
 const doc=await PDFDocument.create(),page=doc.addPage([420,240]),font=await doc.embedFont(StandardFonts.Courier);
 page.node.setFontDictionary(N('Courier'),font.ref);
 const bytes=fixtureRows.map((text,i)=>'BT /Courier 10 Tf 1 0 0 1 20 '+(160-i*70)+' Tm ('+text+') Tj ET\n');
 page.node.set(N('Contents'),doc.context.obj(bytes.map(text=>doc.context.register(doc.context.flateStream(text)))));
 return await doc.save({useObjectStreams:false});
}

test('direct preview and normal Save reuse one verified two-target worker result',async()=>{
 const witnessed=[];
 const client=createNativePdfWorkerClient({version,start(){
  return {terminate(){},async postMessage(message){
   witnessed.push(message.kind);
   const q=open(message.source.slice());
   try{
    const page=await (await q.promise).getPage(message.scopedPage.pageNumber);
    const targets=bindScopedSavePage(message.scopedPage,(await page.getTextContent()).items);
    const result=targets&&await prepareScopedNativePageReplacement({source:message.source,sourceSha:message.sourceSha,
     pageNumber:message.scopedPage.pageNumber,targets,open,OPS,createCanvas});
    if(!result){message.replyPort.postMessage({kind:'no-op'});return;}
    const {sourceSha,pageNumber,scopes,changes:proofs,sha:finalSha}=result.binding;
    message.replyPort.postMessage({kind:'scoped-reviewed',nonce:message.nonce,version,sourceSha,pageNumber,scopes,proofs,finalSha,bytes:result.bytes});
   }finally{await q.destroy();}
  }};
 }});
 const oldWindow=globalThis.window,oldDocument=globalThis.document;
 globalThis.window={requestAnimationFrame:f=>setTimeout(f,0),cancelAnimationFrame:id=>clearTimeout(id),
  document:{createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1);}}};
 globalThis.document=globalThis.window.document;
 const input=await fixture();
 const d=await openLayout(new File([input],'generated-two-captions.pdf'),undefined,{nativeReplacementProducer:client,
  nativeHostPreview:{open,review:()=>{throw Error('legacy fractional review should not run for the scoped caption');}}});
 try{
  for(const u of d.sections[0].units)u.tr=scopedNativeApprovedReading(u.orig)?.target??null;
  const frame=await d.export([],[],1,[createCanvas(1,1),createCanvas(1,1)],{nativeScopedPreview:true});
  assert.equal(frame.direct,true);
  assert.equal(frame.layout.filter(r=>r.kind==='native-searchable-scoped-review').length,2);
  assert.equal(frame.nativeRegion.placements.length,2);
  assert.ok(frame.nativeRegion.placements.every(r=>r.boxes.length===1));
  const sopCanvases=[createCanvas(1,1),null];
  const sop=await d.export([],[],1,sopCanvases,{nativeScopedPreview:true,shouldStop:()=>false,allocateTarget:()=>createCanvas(1,1)});
  assert.equal(sop.direct,true);
  assert.equal(sop.layout.filter(r=>r.kind==='native-searchable-scoped-review').length,2);
  assert.ok(sopCanvases[1]);
  const output=await d.export([],[],null,null,{nativeExplicitSave:true});
  assert.deepEqual(witnessed,['scoped-review']);
  const layout=output.layout.filter(r=>r.kind==='native-searchable-scoped-review');
  assert.equal(layout.length,2);
  const q=open(new Uint8Array(await output.blob.arrayBuffer()));
  try{
   const items=(await(await(await q.promise).getPage(1)).getTextContent()).items;
   const text=items.map(i=>i.str).join('').replace(/\s/gu,'');
   for(const row of layout){
    assert.ok(text.includes(row.translation.replace(/\s/gu,'')));
    assert.equal(text.includes(row.source.replace(/\s/gu,'')),false);
   }
  }finally{await q.destroy();}
 }finally{
  await d.closeComparison();
  globalThis.document=oldDocument;globalThis.window=oldWindow;
 }
});

test('neighbor font fitting protects native halo using descent, never clipping a translated foreground',async()=>{
 const {fitScopedNeighborInk}=await import('../src/pdf-native-scoped-layout.mjs');
 const input={scale:2.5,width:774,height:34,tileBottom:163.260176,protectedTop:165.0376,inkBaseline:26.86,
  runs:[{type:'30px sans-serif',v:'Synthetic gyp label',ink:'#222'}]};
 const measure=(text,font)=>({width:200,actualBoundingBoxAscent:16,actualBoundingBoxDescent:7,actualBoundingBoxLeft:0,actualBoundingBoxRight:200});
 const result=fitScopedNeighborInk({...input,measure});
 assert.ok(result);
 // Current one-size shift would allow descenders into the sensitive band.
 const legacyBottom=input.inkBaseline-input.scale*1.2+7;
 assert.ok(legacyBottom>result.fence);
 assert.ok(result.baseline+7<=result.fence);
 assert.ok(result.baseline>=17);
 assert.equal(result.runs[0].v,input.runs[0].v);
 assert.equal(result.runs[0].ink,input.runs[0].ink);
 const unfittable=fitScopedNeighborInk({...input,measure:()=>({width:250,actualBoundingBoxAscent:24,actualBoundingBoxDescent:11,actualBoundingBoxLeft:0,actualBoundingBoxRight:250})});
 assert.equal(unfittable,null);
});

test('only one measured foreground-or-backdrop stamp can own a failed host halo pixel',async()=>{
 const {scopedNeighborStampWitness,selectScopedNeighborRetry}=await import('../src/pdf-native-scoped-layout.mjs');
 const c=createCanvas(30,20),g=c.getContext('2d'),bounds=[240,160,255,170];
 g.fillStyle='#222';g.fillRect(13,11,3,3);
 const owner={rowId:25,tile:0};
 const stamp=scopedNeighborStampWitness(c,bounds,owner);
 assert.deepEqual(selectScopedNeighborRetry([stamp],[247.5,164],1),owner);
 assert.equal(selectScopedNeighborRetry([stamp],[243,163],1),null,'empty borrowed crop is not an owner');
 assert.equal(selectScopedNeighborRetry([{bounds}],[247.5,164],1),null,'vector or unknown paint is never attributed');
 assert.equal(selectScopedNeighborRetry([stamp,{bounds}],[247.5,164],1),null,'an unknown co-owner prevents retry');
 const second=scopedNeighborStampWitness(c,bounds,{rowId:24,tile:0});
 assert.equal(selectScopedNeighborRetry([stamp,second],[247.5,164],1),null,'two actual co-owners prevent retry');
 assert.deepEqual(selectScopedNeighborRetry([{bounds:[100,120,150,140]},stamp],[247.5,164],1),owner);
});

test('an exact-shaped tall 12pt neighboring run can fit above the halo below the old 91% floor',async()=>{
 const {fitScopedNeighborInk}=await import('../src/pdf-native-scoped-layout.mjs');
 const fixture={scale:2.5,width:774,height:34,tileBottom:163.260176,protectedTop:165.0376,inkBaseline:26.86,
  runs:[{type:'bold 30px sans-serif',v:'完整的鄰列文字包含降部字形 gyp',ink:'#222'}]};
 const measure=(text,font)=>{
  const px=Number(font.match(/(\d+(?:\.\d+)?)px/u)[1]);
  return {width:px*24,actualBoundingBoxAscent:px*.77,actualBoundingBoxDescent:px*.24,
   actualBoundingBoxLeft:.5,actualBoundingBoxRight:px*24+.5};
 };
 const fit=fitScopedNeighborInk({...fixture,measure});
 assert.ok(fit&&fit.ratio<.91,'the actual row geometry requires going below the previous candidate floor');
 assert.ok(fit.ratio>0,'actual complete glyph metrics retained');
 assert.ok(fit.baseline>=fit.runs[0].ascent);
 assert.ok(fit.baseline+fit.runs[0].descent<=fit.fence);
 assert.ok(fit.baseline-fit.runs[0].ascent>=0);
 assert.equal(fit.runs[0].v,fixture.runs[0].v);
 const smaller=fitScopedNeighborInk({...fixture,width:400,measure});
 assert.ok(smaller&&smaller.ratio*12<8&&smaller.runs[0].v===fixture.runs[0].v,'no fixed 8pt rule, exact measured extent remains inside');
 assert.ok(smaller.advance<=400&&smaller.baseline+smaller.runs[0].descent<=smaller.fence);
});

test('explicit Save reports the first bounded native admission reason even at zero approved rows',async()=>{
 const {planScopedSavePages}=await import('../src/pdf-native-scoped-layout.mjs');
 const d={approved:0,matched:0};
 assert.deepEqual(planScopedSavePages([],d),[]);
 assert.deepEqual(d,{approved:0,matched:0,planFailure:'section-count'});
 const rejected={approved:0,matched:0};
 assert.deepEqual(planScopedSavePages([{p:1,view:{rotation:90,viewBox:[0,0,200,200]},units:[]}],rejected),[]);
 assert.deepEqual(rejected,{approved:0,matched:0,planFailure:'section-domain'});
 const layoutSource=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(layoutSource,/legacy\?'legacy-selected':'layout-admission'/u);
 assert.match(layoutSource,/typeof nativeReplacementProducer!=='function'\?'no-producer':null/u);
 const oldWindow=globalThis.window,oldDocument=globalThis.document;
 globalThis.window={requestAnimationFrame:f=>setTimeout(f,0),cancelAnimationFrame:id=>clearTimeout(id),
  document:{createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1);}}};
 globalThis.document=globalThis.window.document;
 let documentLayout;
 try{
  documentLayout=await openLayout(new File([await fixture()],'synthetic-no-producer.pdf'));
  const ordinary=await documentLayout.export([],[],null,null,{nativeExplicitSave:true});
  assert.ok(ordinary.blob instanceof Blob);
  assert.deepEqual(ordinary.layout.filter(r=>r.kind==='native-scoped-boundary').map(({stage,approved,matched})=>({stage,approved,matched})),[
   {stage:'no-producer',approved:0,matched:0},
  ]);
 }finally{
  await documentLayout?.closeComparison();
  globalThis.document=oldDocument;globalThis.window=oldWindow;
 }
});

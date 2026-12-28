import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createIsolatedNativeReplacement} from '../src/pdf-native-final-review.mjs';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const width=6,height=5,group=[1,1,4,4];
const open=(xx,yy)=>(x,y,w,h)=>{
 const bytes=new Uint8Array(w*h*4).fill(255);
 if(xx>=x&&xx<x+w&&yy>=y&&yy<y+h)bytes.set([7,28,40,255],((yy-y)*w+xx-x)*4);
 return bytes;
};
function sample(){
 const source=Buffer.from('%PDF-1.7\nunique synthetic original'),omitted=Buffer.from('%PDF-1.7\nunique synthetic omission intermediate'),
   painted=Buffer.from('%PDF-1.7\nunique synthetic independent visual gold'), final=Buffer.from('%PDF-1.7\nunique synthetic Chinese native draft');
 const sourceSha=sha(source),intermediateSha=sha(omitted),visualSha=sha(painted),localized='清潔指定區域';
 const omission={status:'isolated-review-only',bytes:omitted,binding:{sourceSha,draftSha:intermediateSha,pageNumber:2,groupSha:'a'.repeat(64),streamRef:'8 0 R'},
  proofs:[1,1.8,2.7,4,5].map(scale=>({scale,changed:19,retained:73}))};
 const profile={sourceSha,intermediateSha,visualSha,pageNumber:2,groupSha:'a'.repeat(64),box:[23,30,110,44],localized};
 const adapters={
  compose:async()=>final,
  inspect:async ({pdfBytes})=>({sourceSha,intermediateSha,visualSha,finalSha:sha(pdfBytes),pageNumber:2,groupSha:'a'.repeat(64),nativeText:localized,nativeBounds:[24,31,96,40],oldOriginalAbsent:true,foreignTextGeometryExact:true,otherPagesExact:true}),
  planes:async function*({binding}){for(const scale of [1,1.8,2.7,4,5])yield {binding,scale,width,height,group,original:open(2,2),visual:open(3,2),final:open(3,2)};},
 };
 return {source,omission,painted,profile,adapters};
}
test('one sealed independently proven native replacement supplies review preview/export bytes',async()=>{
 const r=await createIsolatedNativeReplacement(sample());assert.equal(r?.status,'isolated-replacement-review-only');
 assert.equal(r.proofs.length,5);assert.equal(sha(r.read('preview')),sha(r.read('export')));
 const f=r.read('preview');f.fill(0);assert.equal(sha(r.read('export')),r.binding.finalSha);
 assert.throws(()=>r.read('live'));
});
test('rejects bad scoped Chinese, earlier old English, neighbors, or visual identity mismatch',async()=>{
 for(const change of [
  {nativeText:'別的語句'},{oldOriginalAbsent:false},{foreignTextGeometryExact:false},
  {nativeBounds:[22,31,96,40]},{visualSha:'0'.repeat(64)},{pageNumber:3},
 ]){
  const a=sample(),check=a.adapters.inspect;
  a.adapters.inspect=async p=>({...await check(p),...change});
  assert.equal(await createIsolatedNativeReplacement(a),null);
 }
 const b=sample();b.painted[13]^=1;assert.equal(await createIsolatedNativeReplacement(b),null);
});
test('rejects a changed genuinely unaffected pixel even where visual oracle also changes it',async()=>{
 const r=sample(),create=r.adapters.planes;
 r.adapters.planes=async function* (x){for await(const p of create(x))yield {...p,visual:open(5,4),final:open(5,4)};};
 assert.equal(await createIsolatedNativeReplacement(r),null);
});

test('shared ordinary PDF routing accepts only branded review bound to exact source, target and unshared geometry',async()=>{
 const {nativePageReviewFor,overlapsNativeReview,placeNativeReviewRaster}=await import('../src/pdf-native-final-review.mjs');
 const x=sample();
 const unit={orig:'Original maintained text',tr:x.profile.localized,boxes:[{x:24,y:32.4,w:50,h:10},{x:24,y:31,w:47,h:3}]};
 x.profile.originalText=unit.orig;x.profile.pageCount=3;
 const r=await createIsolatedNativeReplacement(x);assert.ok(r);
 assert.equal(nativePageReviewFor(r,{sourceSha:x.profile.sourceSha,sections:[{p:1,units:[]},{p:2,units:[unit]},{p:3,units:[]}]}).unit,unit);
 assert.equal(nativePageReviewFor({...r},{sourceSha:x.profile.sourceSha,sections:[]}),null);
 assert.equal(nativePageReviewFor(r,{sourceSha:'0'.repeat(64),sections:[]}),null);
 assert.ok(overlapsNativeReview([19,22,28,32],[25,31,100,46]));
 assert.equal(overlapsNativeReview([19,22,24,32],[25,31,100,46]),false);
 const g=placeNativeReviewRaster({width:6,height:5,box:[1,1,4,4],original:open(2,2),replacement:open(3,2)});
 assert.deepEqual(g,[2,2,4,3]);
 assert.equal(placeNativeReviewRaster({width:6,height:5,box:[1,1,4,4],original:open(2,2),replacement:open(5,4)}),null);
});

test('last canvas direct stripes preserve all five final alpha and ROI checks; each scale releases on close or abort',async()=>{
 const {captureNativeRasterScale}=await import('../src/pdf-native-raster-stripes.mjs');
 for(const mode of ['inside','wrong-alpha','wrong-inside','outside','aborted']){
  const s=sample(),ctrl=new AbortController();let live=0,peak=0,captures=0,last;
  const plane=(source)=>({viewport:{width,height},page:{render({canvas}){
   canvas.source=source;return {promise:Promise.resolve()};
  }}});
  function canvas(w,h){
   live++;peak=Math.max(live,peak);
   return {width:w,get height(){return h;},set height(v){if(h!==1&&v===1)live--;h=v;},
    getContext(){return {getImageData:(x,y,w,h)=>({data:Uint8ClampedArray.from(this.source(x,y,w,h))})};}};
  }
  s.adapters.planes=async function*({binding}){
   for(const scale of [1,1.8,2.7,4,5]){
    const z=scale===5,original=open(2,2),visual=open(z&&mode==='outside'?5:3,2);
    const final=z&&mode==='wrong-inside'?open(2,2):(...args)=>{
     const bytes=visual(...args);
     if(z&&mode==='wrong-alpha')bytes[3]=254;
     return bytes;
    };
    const cap=await captureNativeRasterScale({planes:[original,visual,final].map(plane),width,height,createCanvas:canvas,signal:ctrl.signal,keepLastCanvas:true});
    assert.ok(cap);assert.equal(cap.stats().liveAppCanvases,1);assert.equal(cap.stats().peakAppCanvases,1);
    const [o,v,f]=cap.readers;last=f;captures++;
    try{
     if(z&&mode==='aborted'){ctrl.abort();assert.equal(cap.stats().liveAppCanvases,0);assert.equal(cap.stats().bytes,0);}
     yield {binding,scale,width,height,group,original:o,visual:v,final:f};
    }finally{cap.close();assert.equal(live,0);assert.equal(cap.stats().bytes,0);}
   }
  };
  const accepted=await createIsolatedNativeReplacement(s);
  assert.equal(Boolean(accepted),mode==='inside',mode);
  assert.equal(captures,5);assert.equal(peak,1);assert.equal(live,0);assert.equal(last(0,0,width,height),null);
 }
});

test('direct preview compares distinctly rendered layers using the same fresh opaque canvas state',async()=>{
 const {renderVerifiedNativeViewport,placeNativeReviewRaster}=await import('../src/pdf-native-final-review.mjs');
 function canvas(){
  let context;
  return {width,height,getContext(_kind,opts){
   if(context)return context;
   const alpha=opts?.alpha!==false;
   return context={alpha,borrowed:false,reader:null,getContextAttributes(){return {alpha};},
    drawImage(){this.borrowed=true;},
    getImageData(...crop){return {data:this.reader(...crop)};}};
  }};
 }
 function page(pixel,{damage=false}={}){
  return {render({canvas}){
   const ctx=canvas.getContext('2d',{alpha:false});
   ctx.reader=(x,y,w,h)=>{
    const pixels=open(pixel,2)(x,y,w,h);
    if(x===0&&y===0&&(ctx.alpha&&ctx.borrowed||damage))pixels[0]=254;
    return pixels;
   };
   return {promise:Promise.resolve()};
  }};
 }
 // The old path pre-created the replacement's alpha context and primed its
 // backing while the original was created directly by the renderer.
 const viewport={width,height},prior=canvas(),bad=canvas(),oldPage=page(2),newPage=page(3);
 await oldPage.render({canvas:prior,viewport}).promise;
 bad.getContext('2d').drawImage(prior,0,0);
 await newPage.render({canvas:bad,viewport}).promise;
 const read=c=>(...r)=>c.getContext('2d').getImageData(...r).data;
 assert.equal(placeNativeReviewRaster({width,height,box:group,original:read(prior),replacement:read(bad)}),null);
 const geometry={viewport,nextViewport:viewport,originalPage:oldPage,scope:group};
 const good=await renderVerifiedNativeViewport({...geometry,before:canvas(),after:canvas(),replacementPage:newPage});
 assert.deepEqual(good?.placement,[2,2,4,3]);
 assert.equal(await renderVerifiedNativeViewport({...geometry,before:canvas(),after:canvas(),replacementPage:page(3,{damage:true})}),null);
 assert.equal(await renderVerifiedNativeViewport({...geometry,before:canvas(),after:bad,replacementPage:newPage}),null);
});

test('progress milestones are emitted only after actual final independent readback and each exact verified pixel scale',async()=>{
 for(const mode of ['valid','foreign-text','outside-pixels-at-4']){
  const x=sample(),seen=[],inspect=x.adapters.inspect,planes=x.adapters.planes;
  x.adapters.onVerifiedReadback=()=>seen.push('readback');
  x.adapters.onVerifiedScale=scale=>seen.push(scale);
  if(mode==='foreign-text')x.adapters.inspect=async p=>({...await inspect(p),foreignTextGeometryExact:false});
  if(mode==='outside-pixels-at-4')x.adapters.planes=async function*(p){for await(const row of planes(p))yield row.scale===4?{...row,visual:open(5,4),final:open(5,4)}:row;};
  const result=await createIsolatedNativeReplacement(x);
  if(mode==='valid'){assert.ok(result);assert.deepEqual(seen,['readback',1,1.8,2.7,4,5]);}
  else {assert.equal(result,null);assert.deepEqual(seen,mode==='foreign-text'?[]:['readback',1,1.8,2.7]);}
 }
});

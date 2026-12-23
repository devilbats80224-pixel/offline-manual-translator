import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {PDFArray,PDFDocument,PDFName,drawObject,pushGraphicsState,popGraphicsState,translate,scale} from 'pdf-lib';
import {makeNativeWorkerBrowserFixture,nativeWorkerFixturePlan} from './native-worker-browser-fixture.mjs';
import {openNativePageSource} from '../src/pdf-native-reopen-bridge.mjs';
import {stageNativeCjkCarrier} from '../src/pdf-native-chinese-carrier.mjs';
import {canRetainNativeFinalComparison} from '../src/pdf-native-final-lifecycle.mjs';
import {reopenFinalPagePlanes} from '../src/pdf-native-browser-readback.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex'),N=PDFName.of;
async function make({transparent=false}={}){
 const sourcePdf=new Uint8Array(await makeNativeWorkerBrowserFixture()),s=await openNativePageSource(sourcePdf,1),{plan}=nativeWorkerFixturePlan();
 const doc=await PDFDocument.load(sourcePdf,{updateMetadata:false}),page=doc.getPage(0);
 const line=s.rawText.match(/([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) re f/);assert.ok(line);
 const mark= line.slice(1).map(Number),underline=[mark[0],mark[1],mark[0]+mark[2],mark[1]+mark[3]],next=s.rawText.replace(line[0],line[0].replace(/ f$/,' n'));
 page.node.set(N('Contents'),doc.context.register(doc.context.flateStream(new TextEncoder().encode(next))));
 if(transparent){
  const image=await doc.embedPng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aR1sAAAAASUVORK5CYII=','base64'));
  page.drawImage(image,{x:60,y:638,width:10,height:10});
 }else{
  const image=doc.context.register(doc.context.flateStream(new Uint8Array(30*10*3).fill(222),{Type:'XObject',Subtype:'Image',ColorSpace:'DeviceRGB',BitsPerComponent:8,Width:30,Height:10}));
  const key=page.node.newXObject('ReviewedOpaquePaperInk',image);page.pushOperators(pushGraphicsState(),translate(60,640),scale(10,3),drawObject(key),popGraphicsState());
 }
 const visualPdf=await doc.save({useObjectStreams:false}),finalPdf=await stageNativeCjkCarrier({visiblePdf:visualPdf,visibleSha:sha(visualPdf),omissionDecodedSha:sha(new TextEncoder().encode(next)),pageNumber:1,underline,box:plan.scope,localized:plan.localized,placement:plan.placement,measure:()=>.4});
 assert.ok(finalPdf);const binding=Object.freeze({sourceSha:sha(sourcePdf),visualSha:sha(visualPdf),finalSha:sha(finalPdf),pageNumber:1});return {sourcePdf,visualPdf,finalPdf,binding,target:plan.scope};
}
test('actual bound generated visible/final native carrier pair retains parsed state only for bounded exact image resources',async()=>{
 for(const transparent of [false,true]){const input=await make({transparent});assert.equal(await canRetainNativeFinalComparison(input),true,transparent?'transparent':'opaque');
  assert.equal(await canRetainNativeFinalComparison({...input,binding:{...input.binding,finalSha:'f'.repeat(64)}}),false);
  const wrong=await PDFDocument.load(input.finalPdf,{updateMetadata:false});wrong.getPage(0).setCropBox(1,0,611,792);const moved=await wrong.save({useObjectStreams:false});assert.equal(await canRetainNativeFinalComparison({...input,finalPdf:moved,binding:{...input.binding,finalSha:sha(moved)}}),false);
  const altered=await PDFDocument.load(input.finalPdf),p=altered.getPage(0);p.node.set(N('Annots'),altered.context.obj([altered.context.obj({Type:'Annot',Subtype:'Text',Rect:[0,0,1,1]})]));const finalPdf=await altered.save({useObjectStreams:false});assert.equal(await canRetainNativeFinalComparison({...input,finalPdf,binding:{...input.binding,finalSha:sha(finalPdf)}}),false);
 }
});
test('five independent final-plane full paints remain, exact parsed handles disposed on finish and cancellation; no pixel reuse substituted',async()=>{
 const input=await make(),scales=[1,1.8,2.7,4,5];
 for(const [abort,forceFallback] of [[false,false],[true,false],[false,true]]){
  const counts=Array.from({length:3},()=>({render:0,cleanup:0,destroy:0})),buffers=[input.sourcePdf,input.visualPdf,input.finalPdf],active=new AbortController();let allocated=0,disposed=0;
  const open=bytes=>{const i=buffers.findIndex(b=>sha(b)===sha(bytes)),c=counts[i];assert.ok(c);return {promise:Promise.resolve({numPages:1,getPage:async()=>({rotate:0,view:[0,0,612,792],getViewport:({scale})=>({width:20,height:20,transform:[1,0,0,-1,0,20],convertToViewportPoint:(x,y)=>[x===input.target[0]?2:10,y===input.target[3]?2:10]}),render({canvas}){c.render++;canvas.kind=i;return{promise:Promise.resolve()};},cleanup(){c.cleanup++;}})}),async destroy(){c.destroy++;}};};
  const createCanvas=(w,h)=>{allocated++;return {width:w,get height(){return h},set height(v){if(h!==1&&v===1)disposed++;h=v},getContext(){return{getImageData:(x,y,ww,hh)=>{const a=new Uint8ClampedArray(ww*hh*4).fill(255);if(this.kind&&y<=4&&4<y+hh)a.set([0,0,0,255],((4-y)*ww+4-x)*4);return{data:a};}}}};};
  let seen=0;for await(const row of reopenFinalPagePlanes({...input,binding:forceFallback?Object.freeze({...input.binding,visualSha:'f'.repeat(64)}):input.binding,scales,open,createCanvas,signal:active.signal})){assert.equal(row.scale,scales[seen++]);if(abort)active.abort();}
  assert.equal(seen,abort?1:5);assert.equal(allocated,seen*3);assert.equal(disposed,allocated);assert.deepEqual(counts,Array.from({length:3},()=>({render:seen,cleanup:forceFallback?seen+1:1,destroy:1})));
 }
});

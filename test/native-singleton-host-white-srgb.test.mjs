import test from 'node:test';
import assert from 'node:assert/strict';
import {readReviewedSingletonPageAtScale,readReviewedSingletonHostPageAtScale,prepareReviewedSingletonHostRasterContext} from '../src/pdf-native-display-replacement.mjs';
import {proveReviewedSingletonRenderScale} from '../src/native-paragraph-physical-runtime.mjs';

// Small deterministic canvas adapter models an opaque browser's LCD fringe
// versus white-backed alpha sRGB. It exercises the actual reader/context
// initialization and exact pixel oracle; it cannot prove a real browser PDF.
function adapter({refuseAlpha=false,foreignColor=false,nonOpaque=false}={}){
 const w=40,h=24,events=[];
 const make=(width,height)=>{
  let attributes,canvas,ctx,pixels=new Uint8ClampedArray(width*height*4).fill(255);
  ctx={getContextAttributes:()=>attributes,fillRect(){events.push('white-backing');pixels.fill(255);},getImageData:()=>({data:pixels.slice()})};
  canvas={width,height,getContext(kind,options={}){assert.equal(kind,'2d');if(!attributes){attributes={alpha:refuseAlpha?false:options.alpha!==false,colorSpace:options.colorSpace??'srgb'};events.push(attributes.alpha?'alpha':'opaque');}return ctx;},paint(role){
   const ink=(x,y,r,g,b)=>{const k=(y*w+x)*4;pixels.set([r,g,b,255],k);};
   // Selected original glyph differs by LCD fringe only in ordinary
   // opaque context. Independent alpha context is not recolored afterwards.
   if(role===1)for(let y=3;y<8;y++)for(let x=4;x<9;x++)ink(x,y,0,0,0);
   if(role===1&&(!attributes.alpha||foreignColor))ink(4,3,32,5,0);
   if(role===3||role===4)for(let y=3;y<8;y++)for(let x=10;x<15;x++)ink(x,y,0,0,0);
   if(nonOpaque)pixels[3]=254;
  }};return canvas;
 };
 const open=data=>({promise:Promise.resolve({numPages:1,getPage:async()=>({rotate:0,view:[0,0,w,h],getTextContent:async()=>({items:[]}),getViewport:()=>({width:w,height:h,convertToViewportPoint:(x,y)=>[x,y]}),render({canvas,background}){
  // PDF.js asks for an opaque context if the destination has not yet
  // been initialized by the application. Render is called independently
  // for every source/clean/expected/final frame.
  canvas.getContext('2d',{alpha:false});events.push('render');assert.equal(background,'white');canvas.paint(data[0]);return {promise:Promise.resolve()};
 }})}),destroy:async()=>{events.push('destroy');}});
 return {events,open,make};
}
async function readFrames(read,a,scale){
 const frames=[];
 for(const role of [1,2,3,4]){const r=await read(a.open,Uint8Array.of(role),1,a.make,undefined,scale);assert.ok(r);frames.push(r.renders[0]);}
 return {original:frames[0],clean:frames[1],expected:frames[2],candidate:frames[3],scopes:[[2,2,30,12]],protectedSource:[[24,2,29,12]],used:[true]};
}
test('real host reader initializes white-backed alpha sRGB before every independent default-font render; existing ink gate unchanged',async()=>{
 const before=adapter(),old=await readFrames(readReviewedSingletonPageAtScale,before,1),reasons=[];
 assert.equal(proveReviewedSingletonRenderScale(old,1,r=>reasons.push(r)),null);assert.equal(reasons.at(-1),'source-ink-mixture');
 assert.deepEqual(before.events.slice(0,3),['opaque','render','destroy']);
 for(const scale of [1,1.8,2.7,4,5]){
  const host=adapter(),actual=await readFrames(readReviewedSingletonHostPageAtScale,host,scale),proof=proveReviewedSingletonRenderScale(actual,scale);
  assert.deepEqual(proof?.removed,[25]);assert.deepEqual(proof?.added,[25]);assert.equal(proof?.exteriorChanged,0);assert.equal(proof?.protectedChanged,0);
  assert.deepEqual(host.events,Array.from({length:4},()=>['alpha','white-backing','render','destroy']).flat());
 }
 const visible=adapter(),canvas=visible.make(40,24);assert.ok(prepareReviewedSingletonHostRasterContext(canvas));assert.deepEqual(visible.events,['alpha','white-backing']);
});
test('incompatible canvas, transparent pixels, genuine foreign RGB ink and unsupported scales stay held',async()=>{
 for(const opts of [{refuseAlpha:true},{nonOpaque:true}]){
  const a=adapter(opts);assert.equal(await readReviewedSingletonHostPageAtScale(a.open,Uint8Array.of(1),1,a.make,undefined,1),null);
  if(opts.refuseAlpha)assert.ok(!a.events.includes('render'));
 }
 const a=adapter({foreignColor:true}),frames=await readFrames(readReviewedSingletonHostPageAtScale,a,1);
 assert.equal(proveReviewedSingletonRenderScale(frames,1),null);
 assert.equal(await readReviewedSingletonHostPageAtScale(a.open,Uint8Array.of(1),1,a.make,undefined,1.5),null);
});

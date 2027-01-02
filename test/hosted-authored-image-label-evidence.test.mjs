import test from 'node:test';
import assert from 'node:assert/strict';
import {hostedAuthoredImageLabelEvidence} from './hosted-authored-image-label-evidence.mjs';
function fixture(scale){
 const width=500*scale,height=360*scale,source=new Uint8ClampedArray(width*height*4).fill(255),target=source.slice();
 function mark(p,x,y,w,h){for(let yy=y*scale;yy<(y+h)*scale;yy++)for(let xx=x*scale;xx<(x+w)*scale;xx++){const i=(yy*width+xx)*4;p.fill(0,i,i+3);}}
 mark(source,80,206,8,9);mark(target,94,210,6,7);
 const canvas=p=>({width,height,getContext:()=>({getImageData:()=>({data:p})})}),map={source:canvas(source),target:canvas(target)};
 return {source,target,mark,doc:{getElementById:id=>map[id]}};
}
test('actual authored image ownership permits shorter or shifted readable ink independent of raster dimensions, but not detached captions or unchanged originals',()=>{
 const original=globalThis.document;
 try{for(const scale of [1,2,3]){
  const f=fixture(scale);globalThis.document=f.doc;
  const read=()=>hostedAuthoredImageLabelEvidence(['source','target']);
  const a=read();assert.ok(a.sourceInk>0&&a.targetInk>0&&a.removedSourceInk>0&&a.newTargetInk>0);assert.equal(a.exterior,0);
  f.mark(f.target,90,270,5,5);assert.ok(read().exterior>0,'detached neighboring caption cannot satisfy original image placement');
  f.target.set(f.source);assert.equal(read().changed,0);assert.equal(read().newTargetInk,0);
 }}finally{if(original===undefined)delete globalThis.document;else globalThis.document=original;}
});

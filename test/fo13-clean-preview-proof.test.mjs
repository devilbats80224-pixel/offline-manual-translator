import test from 'node:test';
import assert from 'node:assert/strict';
import {ownedOmissionRasterProof,scopedOwnedOmissionCanvasWitness,scopedDirectCanvasWitness} from '../src/pdf-native-scoped-layout.mjs';
import {independentlyCompareFo13Frames} from './fo13-clean-preview-proof.mjs';
test('source-owned removal over exact protected image is accepted only against independent clean frame, never arbitrary protected delta',()=>{
 const width=30,height=30,scopes=[[1,1,12,10],[1,12,12,23]],rasters=Array.from({length:7},(_,i)=>i===5?[1,13,3,16]:[20,i*3,22,i*3+2]);
 const make=()=>new Uint8ClampedArray(width*height*4).fill(255),original=make(),clean=make(),final=make();
 const put=(a,x,y,v=0)=>a[(y*width+x)*4]=v;
 for(const y of [2,13])for(let k=0;k<5;k++)for(let j=0;j<5;j++)put(original,1+j,y+k);
 for(const y of [2,13])for(let k=0;k<5;k++)for(let j=0;j<5;j++)put(final,7+j,y+k);
 const args={original,clean,final,width,height,scopes,rasters};
 const reproof=()=>({runtime:ownedOmissionRasterProof(args),independent:independentlyCompareFo13Frames({...args,actual:args.final})});
 assert.deepEqual(reproof(),{runtime:{omitted:[25,25],written:[25,25],protectedRemoval:[0,0,0,0,0,6,0]},independent:{removed:[25,25],written:[25,25],protectedChanges:[0,0,0,0,0,6,0]}});
 const view={scale:1,convertToViewportPoint:(x,y)=>[x,height-y]},toPdf=q=>[q[0],height-q[3],q[2],height-q[1]],canvas=pixels=>({width,height,getContext:()=>({getImageData:()=>({data:pixels.slice()})})});
 const before=canvas(original),after=canvas(final),omission=canvas(clean);
 // Old exact gate rejects even legitimate source overlay removal.
 assert.equal(scopedDirectCanvasWitness(before,after,scopes.map(toPdf),view,undefined,rasters.map(toPdf)),null);
 const accepted=scopedOwnedOmissionCanvasWitness(before,omission,after,scopes.map(toPdf),view,rasters.map(toPdf));assert.ok(accepted?.check());
 for(const [frame,x,y] of [[final,1,13],[clean,15,20],[final,20,1],[original,20,1]]){
  const at=(y*width+x)*4,old=frame[at];frame[at]=old===0?1:0;
  assert.deepEqual(reproof(),{runtime:null,independent:null});frame[at]=old;
 }
 put(final,1,13);assert.equal(accepted.check(),false);put(final,1,13,255);
 put(original,20,1);assert.equal(accepted.check(),false);
});

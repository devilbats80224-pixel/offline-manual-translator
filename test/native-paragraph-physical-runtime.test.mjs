import test from 'node:test';import assert from 'node:assert/strict';
import {proveNativeParagraphRenderScale,independentNativeParagraphFrames,proveReviewedSingletonRenderScale} from '../src/native-paragraph-physical-runtime.mjs';
function fixture(){
 const w=80,h=40,frame=()=>({w,h,pixels:new Uint8ClampedArray(w*h*4).fill(255),point:(x,y)=>[x,y]});
 const original=frame(),clean=frame(),expected=frame(),candidate=frame(),scopes=[[2,2,30,12],[2,15,30,25]],protectedSource=[[24,2,29,12]],used=[true,false];
 const ink=(f,x,y,n=0)=>{const k=(y*w+x)*4;f.pixels[k]=f.pixels[k+1]=f.pixels[k+2]=n;};
 for(let y=3;y<8;y++)for(let x=4;x<9;x++)ink(original,x,y);
 for(let y=16;y<21;y++)for(let x=4;x<9;x++)ink(original,x,y);
 for(let y=3;y<8;y++)for(let x=10;x<15;x++){ink(expected,x,y);ink(candidate,x,y);}
 return {original,clean,expected,candidate,scopes,protectedSource,used,ink};
}
test('whole target slot may remain genuinely empty only after exact original source ink removal and no new ink',()=>{
 const x=fixture(),p=proveNativeParagraphRenderScale(x);assert.deepEqual(p.removed,[25,25]);assert.deepEqual(p.added,[25,0]);assert.equal(p.unused,1);assert.equal(p.exteriorChanged,0);assert.equal(p.protectedChanged,0);
 for(const mutate of [
  x=>{x.ink(x.expected,5,20);x.ink(x.candidate,5,20);},
  x=>{x.ink(x.clean,4,17);x.ink(x.expected,4,17);x.ink(x.candidate,4,17);x.used=[true,true];},
  x=>{x.ink(x.original,27,3);},
  x=>{x.ink(x.expected,27,3);x.ink(x.candidate,27,3);},
  x=>{x.ink(x.original,40,8);},
  x=>{x.ink(x.candidate,10,3,255);},
  x=>{x.clean.pixels[3]=254;},
  x=>{x.used=[true,true];},
  x=>{x.used=[false,false];},
  x=>{x.expected.point=(a,b)=>[a+1,b];},
  x=>{x.scopes[1]=[2,8,30,25];}
 ]){const y=fixture();mutate(y);assert.equal(proveNativeParagraphRenderScale(y),null);}
 // Complete source slot omitted, but independent physical source ink
 // evidence missing -> never a valid empty target.
 const noRemoval=fixture();for(let y=16;y<21;y++)for(let x=4;x<9;x++)noRemoval.ink(noRemoval.original,x,y,255);
 assert.equal(proveNativeParagraphRenderScale(noRemoval),null);
});

test('frame identity is independent across all roles, scales and rendering modes; aliased views refuse',()=>{
 const x=fixture();x.candidate=x.expected;assert.equal(proveNativeParagraphRenderScale(x),null);
 const y=fixture();y.candidate.pixels=y.expected.pixels;assert.equal(proveNativeParagraphRenderScale(y),null);
 const z=fixture(),storage=new ArrayBuffer(z.expected.pixels.byteLength*2),a=new Uint8ClampedArray(storage,0,z.expected.pixels.length),b=new Uint8ClampedArray(storage,z.expected.pixels.length,z.expected.pixels.length);
 a.set(z.expected.pixels);b.set(z.candidate.pixels);z.expected.pixels=a;z.candidate.pixels=b;assert.equal(proveNativeParagraphRenderScale(z),null);
 const groups=Array.from({length:4},()=>fixture()),frames=groups.flatMap(g=>[g.original,g.clean,g.expected,g.candidate]);assert.equal(independentNativeParagraphFrames(frames),true);
 const alias=frames.slice();alias[13]=frames[0];assert.equal(independentNativeParagraphFrames(alias),false);
 const backing=frames.map(f=>({...f}));backing[15].pixels=new Uint8ClampedArray(backing[0].pixels.buffer);assert.equal(independentNativeParagraphFrames(backing),false);
});

test('separate five-scale singleton proof retains exact ink, alpha and all protected/exterior gates',()=>{
 for(const scale of [1,1.8,2.7,4,5]){
  const x=fixture(),r=proveReviewedSingletonRenderScale(x,scale);assert.deepEqual(r.removed,[25,25]);assert.deepEqual(r.added,[25,0]);
  for(const mutate of [
   y=>y.original.pixels[3]=254,
   y=>y.ink(y.original,40,8),
   y=>{y.ink(y.expected,27,3);y.ink(y.candidate,27,3);},
   y=>y.ink(y.candidate,10,3,255),
   y=>{y.ink(y.clean,4,3,244);},
   y=>{const k=(3*y.original.w+4)*4;y.original.pixels[k]=40;y.original.pixels[k+1]=20;},
   y=>{y.ink(y.expected,5,20);y.ink(y.candidate,5,20);},
   y=>y.expected.pixels=y.candidate.pixels,
  ]){const y=fixture();mutate(y);assert.equal(proveReviewedSingletonRenderScale(y,scale),null);}
 }
 assert.equal(proveReviewedSingletonRenderScale(fixture(),1.5),null);
 const x=fixture();x.scopes=x.scopes.slice(0,1);x.used=[true];
 for(let y=16;y<21;y++)for(let c=4;c<9;c++)x.ink(x.original,c,y,255);
 assert.equal(proveNativeParagraphRenderScale(x),null);assert.ok(proveReviewedSingletonRenderScale(x,5));
});
test('unbranded singleton candidate has no renderer or provider call',async()=>{
 const {prepareReviewedSingletonNativeCarrier}=await import('../src/native-reviewed-singleton-carrier.mjs');let calls=0;const adapter=()=>{calls++;throw Error('must not run');};
 assert.equal(await prepareReviewedSingletonNativeCarrier({input:{plan:{},style:{},target:'中文'},source:new Uint8Array(10),open:adapter,createCanvas:adapter,prepareDefaultFonts:adapter}),null);
 assert.equal(calls,0);
});

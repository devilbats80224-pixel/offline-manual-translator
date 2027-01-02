import test from 'node:test';
import assert from 'node:assert/strict';
import {allNativeWordsEqual,createNativeStripeBudget,createNativeStripeArchive} from '../src/pdf-native-raster-stripes.mjs';

test('archive is lossless down to the smallest per-channel or alpha difference, and consumes actual backing',()=>{
 const budget=createNativeStripeBudget(),a=createNativeStripeArchive({width:1200,height:48,budget});
 const first=new Uint8ClampedArray(a.geometry(0).bytes).fill(255);
 first[51]=254;first[54]=254;first[100]=0;
 const expected=Uint8Array.from(first);
 assert.ok(a.add(0,first));assert.equal(a.add(0,first),false);
 assert.ok(budget.stats().bytes<first.byteLength);
 first.fill(0);
 assert.deepEqual(a.read(0,{consume:true}),expected);
 assert.equal(a.read(0),null);assert.equal(budget.stats().bytes,0);
 a.close();assert.equal(a.add(0,first),false);
});
test('shared cap, exact geometry and clean abort release across multiple archives',()=>{
 const budget=createNativeStripeBudget(1024),a=createNativeStripeArchive({width:23,height:33,budget}),b=createNativeStripeArchive({width:23,height:33,budget});
 assert.equal(a.add(0,new Uint8Array(a.geometry(0).bytes-1)),false);
 const unsupported=new Uint8Array(a.geometry(0).bytes),words=new Uint32Array(unsupported.buffer);
 let s=172936;
 for(let i=0;i<words.length;i++){s^=s<<13;s^=s>>>17;s^=s<<5;words[i]=s;}
 assert.equal(a.add(0,unsupported),false);
 assert.equal(budget.stats().bytes,0);
 assert.equal(a.add(1,new Uint8ClampedArray(a.geometry(1).bytes).fill(255)),true);
 assert.equal(b.add(0,new Uint8ClampedArray(b.geometry(0).bytes).fill(255)),true);
 assert.ok(budget.stats().bytes>0);
 a.close();b.close();assert.equal(budget.stats().bytes,0);assert.ok(budget.stats().peak<=1024);
});

test('scale captures one unmodified viewport at a time and aborts/releases an in-flight render',async()=>{
 const {captureNativeRasterScale}=await import('../src/pdf-native-raster-stripes.mjs');
 let live=0,max=0,cancelled=0;
 function createCanvas(w,h){
  live++;max=Math.max(max,live);let width=w,height=h;
  return {get width(){return width;},set width(x){width=x;},get height(){return height;},
   set height(y){if(y===1&&height!==1)live--;height=y;},
   getContext(){return {getImageData(x,y,iw,ih){const data=new Uint8ClampedArray(iw*ih*4).fill(255);if(x===0&&y===0)data[5]=254;return {data};}};}};
 }
 const viewport={width:64,height:64},done={viewport,page:{render(){return {promise:Promise.resolve()};}}};
 const cap=await captureNativeRasterScale({planes:[done,done,done,done],width:64,height:64,createCanvas});
 assert.ok(cap);assert.equal(max,1);assert.equal(live,0);assert.equal(cap.stats().peakAppCanvases,1);
 assert.equal(cap.readers[0](0,0,64,32)[5],254);
 assert.equal(cap.readers[3](1,31,7,2).byteLength,56); // Pixel rectangle can cross stripes.
 assert.ok(cap.stats().peak<=8*1024*1024);cap.close();assert.equal(cap.stats().bytes,0);
 const control=new AbortController();let entered,finish;
 const enteredTask=new Promise(r=>entered=r),deferred=new Promise(r=>finish=r);
 const hung={viewport,page:{render(){entered();return {promise:deferred,cancel(){cancelled++;finish();}};}}};
 const pending=captureNativeRasterScale({planes:[done,hung,done],width:64,height:64,createCanvas,signal:control.signal});
 await enteredTask;control.abort();
 assert.equal(await pending,null);assert.equal(cancelled,1);assert.equal(live,0);assert.equal(max,1);
});

test('uniform stripes keep exact four-channel word for four bytes, not interpreted as white or opaque',()=>{
 const budget=createNativeStripeBudget(80), a=createNativeStripeArchive({width:80,height:64,budget});
 const uniform=new Uint8Array(a.geometry(0).bytes),words=new Uint32Array(uniform.buffer);
 words.fill(0x7f123456);
 assert.equal(a.add(0,uniform),true);
 assert.equal(budget.stats().bytes,4);
 assert.deepEqual(a.read(0),uniform);
 uniform[97]^=1;
 const b=createNativeStripeArchive({width:80,height:64,budget:createNativeStripeBudget()});
 assert.equal(b.add(0,uniform),true);
 assert.deepEqual(b.read(0),uniform);
 assert.notDeepEqual(b.read(0),a.read(0));
});

test('platform stripe codec keeps exact bytes and aborts cleanly under the same shared cap',async()=>{
 const {compressNativeStripe,captureNativeRasterScale}=await import('../src/pdf-native-raster-stripes.mjs');
 const {unzlibSync}=await import('fflate');
 const raw=new Uint8Array(4096).fill(128);raw[3]=129;
 const budget=createNativeStripeBudget(12288);
 const packed=await compressNativeStripe(raw,budget);
 assert.ok(packed?.length<raw.length);
 assert.deepEqual(unzlibSync(packed),raw);assert.equal(budget.stats().bytes,0);
 assert.ok(budget.stats().peak<=12288);
 assert.equal(await compressNativeStripe(raw,createNativeStripeBudget(4095)),null);
 const stop=new AbortController();stop.abort();
 assert.equal(await compressNativeStripe(raw,budget,stop.signal),null);
 const during=new AbortController();
 const pending=compressNativeStripe(raw,budget,during.signal);
 during.abort();
 assert.equal(await pending,null);assert.equal(budget.stats().bytes,0);
 const canvas=(w,h)=>({width:w,height:h,getContext:()=>({getImageData:()=>({data:raw})})});
 for(const [usePlatformCodec,expectAdmission] of [[false,true],[true,true]]){
  const viewport={width:32,height:32};
  const plane={viewport,page:{render:()=>({promise:Promise.resolve()})}};
  const cap=await captureNativeRasterScale({planes:[plane,plane],width:32,height:32,createCanvas:canvas,usePlatformCodec});
  assert.equal(Boolean(cap),expectAdmission);
  assert.deepEqual(cap.readers[1](0,0,32,32),raw);
  assert.ok(cap.stats().peakAppCanvases===1);cap.close();assert.equal(cap.stats().bytes,0);
 }
});

test('unrolled exact RGBA words examine every lane and trailing pixel, including signed/alpha differences',()=>{
 for(const n of Array.from({length:40},(_,i)=>i))for(const word of [0,0xffffffff,0xff0317a5,0x80345612]){
  const a=new Uint32Array(n).fill(word);assert.equal(allNativeWordsEqual(a,word),true);
  for(let j=0;j<n;j++){for(const bit of [0,8,16,24,31]){a[j]=(word^(1<<bit))>>>0;assert.equal(allNativeWordsEqual(a,word),false);a[j]=word;}}
 }
 assert.equal(allNativeWordsEqual(new Uint8Array(8),0),false);
 assert.equal(allNativeWordsEqual(new Uint32Array(8),-1),false);
});

test('fixed caller scratch reuses one exact buffer for compressed, raw and partial stripes',()=>{
 const budget=createNativeStripeBudget(),a=createNativeStripeArchive({width:97,height:65,budget});
 const expected=[];
 for(let i=0;i<a.total;i++){
  const raw=new Uint8Array(a.geometry(i).bytes);
  if(i===0){raw.fill(255);raw[13]=254;}
  else if(i===1){let s=13281;for(let j=0;j<raw.length;j++){s^=s<<13;s^=s>>>17;s^=s<<5;raw[j]=s;}}
  else{raw.fill(51);}
  assert.ok(a.add(i,raw));expected.push(raw);
 }
 const scratch=new Uint8Array(a.geometry(0).bytes);
 for(let trial=0;trial<3;trial++)for(let i=0;i<a.total;i++){
  scratch.fill(17);const out=scratch.subarray(0,a.geometry(i).bytes);
  assert.equal(a.readInto(i,out),true);assert.equal(out.buffer,scratch.buffer);assert.deepEqual(out,expected[i]);assert.deepEqual(a.read(i),expected[i]);
  out[0]^=1;assert.deepEqual(a.read(i),expected[i],'caller scratch never aliases archive');
 }
 assert.equal(a.readInto(0,scratch.subarray(0,-4)),false);a.close();assert.equal(a.readInto(0,scratch),false);assert.equal(budget.stats().bytes,0);
});

test('exact pair range checks all words and opacity, returns exact retained ink without sampling',async()=>{
 const {compareNativeWordRange}=await import('../src/pdf-native-raster-stripes.mjs');
 const alpha=new Uint32Array(Uint8Array.of(0,0,0,255).buffer)[0];
 const a=new Uint32Array(37).fill(0xffffffff);for(const i of [3,8,16,23,35])a[i]=alpha;
 const b=a.slice();assert.equal(compareNativeWordRange(a,b,2,36,alpha,true),5);
 assert.equal(compareNativeWordRange(a,b,2,36,alpha,false),0);
 for(let i=2;i<36;i++){const changed=b.slice();changed[i]^=1;assert.equal(compareNativeWordRange(a,changed,2,36,alpha,true),null,i);}
 const transparent=a.slice();transparent[19]=0;assert.equal(compareNativeWordRange(transparent,transparent,2,36,alpha,true),null);
 assert.equal(compareNativeWordRange(transparent,transparent,2,36,0,false),0);
 assert.equal(compareNativeWordRange(a,b,-1,36,alpha,true),null);
 assert.equal(compareNativeWordRange(a,b,36,38,alpha,true),null);
 assert.equal(compareNativeWordRange(a,b.subarray(1),2,36,alpha,true),null);
});

test('sparse exact RGBA words preserve every index/channel and caller scratch; old dense path and byte cap remain',async()=>{
 const budget=createNativeStripeBudget(),archive=createNativeStripeArchive({width:3060,height:64,budget});
 const raw=new Uint8Array(archive.geometry(0).bytes).fill(255),words=new Uint32Array(raw.buffer);
 const indices=[1,33,3060,words.length-1];
 for(const [i,j] of indices.entries())words[j]=(0xffffffff^(1<<(i*8)))>>>0;
 const exact=raw.slice();assert.ok(archive.add(0,raw));assert.equal(budget.stats().bytes,4+indices.length*8);assert.equal(archive.uniformWord(0),undefined);
 raw.fill(0);assert.deepEqual(archive.read(0),exact);const scratch=new Uint8Array(exact.length);assert.ok(archive.readInto(0,scratch));assert.deepEqual(scratch,exact);
 scratch[indices[2]*4]^=1;assert.deepEqual(archive.read(0),exact);assert.equal(archive.readInto(0,new Uint8Array(exact.length-1)),false);
 const dense=new Uint8Array(archive.geometry(1).bytes);for(let i=0;i<dense.length;i++)dense[i]=i%251;
 assert.ok(await archive.addPlatform(1,dense,new AbortController().signal));assert.deepEqual(archive.read(1),dense);
 archive.close();assert.equal(budget.stats().bytes,0);
 const small=createNativeStripeBudget(512),fallback=createNativeStripeArchive({width:1200,height:32,budget:small}),sparse=new Uint8Array(fallback.geometry(0).bytes).fill(255),sw=new Uint32Array(sparse.buffer);
 for(let i=2;i<80;i++)sw[i*13]=0xff000000;
 assert.ok(fallback.add(0,sparse),'optional sparse backing does not evict; prior codec can fit smaller output');
 assert.ok(small.stats().bytes<=512);assert.deepEqual(fallback.read(0),sparse);fallback.close();assert.equal(small.stats().bytes,0);
});

test('sparse snapshot has no callback gap before private bytes are captured',()=>{
 const raw=new Uint8Array(3060*32*4).fill(255);raw[99]=17;const expected=raw.slice();
 const native=createNativeStripeBudget();let statsCalls=0;
 const budget={stats(){statsCalls++;raw[99]^=0xff;return native.stats();},reserve(n){raw.fill(0);return native.reserve(n);}};
 const a=createNativeStripeArchive({width:3060,height:32,budget});assert.ok(a.add(0,raw));assert.equal(statsCalls,0,'foreign callback must not read/mutate source before snapshot');assert.deepEqual(a.read(0),expected);a.close();assert.equal(native.stats().bytes,0);
});

test('real lossless sequential capture accepts dense backing larger than the historic 8 MiB quota',async()=>{
 const {captureNativeRasterScale}=await import('../src/pdf-native-raster-stripes.mjs');
 const width=1800,height=1800,viewport={width,height},plane={viewport,page:{render(){return {promise:Promise.resolve()};}}};
 const bytes=(x,y,w,h)=>{const data=new Uint8ClampedArray(w*h*4);let s=(y+1)*5879;for(let i=0;i<data.length;i++){s^=s<<13;s^=s>>>17;s^=s<<5;data[i]=s&255;}return data;};
 const createCanvas=(w,h)=>({width:w,height:h,getContext(){return {getImageData:(...args)=>({data:bytes(...args)})};}});
 const cap=await captureNativeRasterScale({planes:[plane,plane],width,height,createCanvas,keepLastCanvas:true});
 assert.ok(cap);assert.ok(cap.stats().peak>8*1024*1024);assert.equal(cap.stats().peakAppCanvases,1);
 for(let y=0;y<height;y+=32){const h=Math.min(32,height-y);assert.deepEqual(new Uint8Array(cap.readers[0](0,y,width,h)),new Uint8Array(bytes(0,y,width,h)));assert.deepEqual(new Uint8Array(cap.readers[1](0,y,width,h)),new Uint8Array(bytes(0,y,width,h)));}
 cap.close();assert.equal(cap.stats().bytes,0);
});

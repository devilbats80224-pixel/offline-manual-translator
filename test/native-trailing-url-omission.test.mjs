import test from 'node:test';
import assert from 'node:assert/strict';
import {trailingUrlNativeReadback,prepareTrailingUrlNativeOmission,readTrailingUrlNativeSourcePlan} from '../src/native-trailing-url-omission.mjs';
const url='https://example.com/demo',original='View demo: '+url;
function sample(){
 const plan={sourceOnly:true,paintAuthority:false,original,url,box:[20,98,70,109],urlX:75,urlEnd:195,baseline:100};
 const item=(str,x,y,w)=>({str,dir:'ltr',transform:[10,0,0,10,x,y],width:w,height:10});
 const a=item('Previous',20,115,40),b=item('Next',20,85,20);
 return {plan,before:[a,item(original,20,100,175),b],after:[structuredClone(a),item(url,75,100,120),structuredClone(b)]};
}
test('native prefix omitted; exact URL and all other extracted rows unchanged',()=>{
 const x=sample();assert.equal(trailingUrlNativeReadback(x.plan,x.before,x.after),true);
 for(const change of [
  x=>x.plan.paintAuthority=true,x=>x.after[1].str+='x',x=>x.after[1].dir='rtl',
  x=>x.after[1].transform[4]+=.1,x=>x.after[1].transform[5]+=.1,x=>x.after[1].width+=1,
  x=>x.after[1].height+=1,x=>x.after.push({...x.after[1]}),x=>x.after[0].str+='x',
  x=>x.after[2].transform[4]+=1,x=>x.after.reverse(),x=>x.after.pop(),
  x=>x.before.push({...x.before[1]}),x=>x.after[1].str=original
 ]){const y=sample();change(y);assert.equal(trailingUrlNativeReadback(y.plan,y.before,y.after),false);}
});

test('both URL source entry points reject oversized, aborted and invalid metadata before any byte copy or open',async()=>{
 for(const fn of [prepareTrailingUrlNativeOmission,readTrailingUrlNativeSourcePlan]){
  const base={sourceSha:'a'.repeat(64),pageNumber:2,original,target:'觀看示範：'+url,OPS:{}};
  for(const change of [{size:8*1024*1024+1},{signal:{aborted:true}},{sourceSha:'bad'},{sourceSha:{toString(){throw Error('no coercion');}}},{pageNumber:0},{pageNumber:25},{original:null},{target:null},{OPS:null},{open:null}]){
   let slices=0,opens=0;const source=new Uint8Array(change.size??32);source.slice=()=>{slices++;return new Uint8Array(32);};
   const args={...base,source,open:()=>{opens++;throw Error('unexpected open');},...change};
   assert.equal(await fn(args),null);assert.equal(slices,0);assert.equal(opens,0);
  }
  let slices=0,opens=0;const source=new Uint8Array(32),controller=new AbortController();
  source.slice=()=>{slices++;return source;};
  const pending=fn({...base,source,signal:controller.signal,open:()=>{opens++;throw Error('unexpected open');}});
  controller.abort();assert.equal(await pending,null);
  assert.equal(slices,0);assert.equal(opens,0);
  // An own length property cannot understate the actual native allocation.
  const spoofed=new Uint8Array(8*1024*1024+1);Object.defineProperty(spoofed,'length',{value:32});
  spoofed.slice=()=>{slices++;return spoofed;};
  assert.equal(await fn({...base,source:spoofed,open:()=>{opens++;throw Error('unexpected open');}}),null);
  assert.equal(slices,0);assert.equal(opens,0);
 }
});

test('intrinsic copy bypasses caller slice, iterator and species and denies real open mutation',async()=>{
 const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
 for(const fn of [prepareTrailingUrlNativeOmission,readTrailingUrlNativeSourcePlan]){
  let slices=0,iterators=0,species=0,opens=0;
  class CallerArray extends Uint8Array{static get [Symbol.species](){species++;return CallerArray;}}
  const source=new CallerArray(32).fill(19),sourceSha=await hash(source);
  source.slice=()=>{slices++;return source;};source[Symbol.iterator]=()=>{iterators++;throw Error('caller iterator');};
  const open=data=>{opens++;assert.notEqual(data.buffer,source.buffer);source[0]^=1;assert.equal(data[0],19);return {promise:Promise.resolve({numPages:25}),destroy:async()=>{}};};
  assert.equal(await fn({source,sourceSha,pageNumber:2,original,target:'觀看示範：'+url,open,OPS:{}}),null);
  assert.equal(opens,1);assert.equal(slices,0);assert.equal(iterators,0);assert.equal(species,0);
 }
});

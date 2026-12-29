import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fastExactPhysicalSourceBytesEqual} from '../src/native-paragraph-physical-source.mjs';
test('actual generic currentness byte gates use exact word comparator without bypassing guards or unaligned fallback',async()=>{
 for(const [module,guard,name] of [
  ['native-generic-commit-collector','plainBytes','sameBytes'],
  ['native-generic-stamped-page-verification','bytes','equalBytes'],
  ['native-generic-target-tile','bytes','equal'],
  ['native-generic-page-paint','plainBytes','exact']
 ]){
  const source=await readFile(new URL('../src/'+module+'.mjs',import.meta.url),'utf8');
  const line=k=>{const v=source.split('\n').find(l=>l.startsWith('const '+k+'='));assert.ok(v,k);return v;};
  let calls=0,fallbacks=0;
  const fast=(a,b)=>{calls++;const v=fastExactPhysicalSourceBytesEqual(a,b);if(v===null)fallbacks++;return v;};
  const actual=new Function('fastExactPhysicalSourceBytesEqual',line(guard)+'\n'+line(name)+'\nreturn '+name+';')(fast);
  const a=Uint8Array.from({length:137},(_,i)=>(i*79+11)&255),b=a.slice();
  assert.equal(actual(a,b),true,module);assert.equal(calls,1);assert.equal(fallbacks,0);
  for(const i of [0,31,32,127,136]){b[i]^=1;assert.equal(actual(a,b),false,module);b[i]^=1;}
  const ua=new Uint8Array(139).subarray(1,138),ub=new Uint8Array(139).subarray(1,138);ua.set(a);ub.set(a);
  assert.equal(actual(ua,ub),true);ub[136]^=1;assert.equal(actual(ua,ub),false);assert.equal(fallbacks,2);
  const at=calls;assert.equal(actual(a,b.subarray(0,136)),false);assert.equal(calls,at);
  Object.defineProperty(a,'byteOffset',{value:0});assert.equal(actual(a,b),false);assert.equal(calls,at);
 }
});

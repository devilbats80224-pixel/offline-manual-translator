import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readBundledNativeSkeleton} from '../src/reviewed-results-pack.mjs';
const p=packs.find(x=>x.id==='foamtec-21');
test('installed proof hashes once, independent reading instances and private actual frame byte checks',async()=>{
 const args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe};
 const stringify=JSON.stringify,digest=crypto.subtle.digest.bind(crypto.subtle),skeletonBytes=new TextEncoder().encode(stringify(p.nativeSkeleton));let nativeProofs=0,pageProofs=0,actualProofBytes=0;
 JSON.stringify=function(value,...rest){if(value?.oldBodySHA&&value?.oldImageSHA&&value?.groups&&[1,2].includes(value.page))pageProofs++;return stringify.call(this,value,...rest);};
 crypto.subtle.digest=async function(alg,bytes){if(bytes.byteLength===skeletonBytes.byteLength&&Buffer.from(bytes).equals(Buffer.from(skeletonBytes)))nativeProofs++;else if(bytes.byteLength>50000)actualProofBytes++;return digest(alg,bytes);};
 try{
  const a=readEarlyBundledDraft(args),b=readEarlyBundledDraft(args);assert.ok(a&&b);assert.notEqual(a.body[0],b.body[0]);assert.notEqual(a.body[0].lines,b.body[0].lines);assert.notEqual(a.images[0].result,b.images[0].result);
  const [f1,f2]=await Promise.all([readBundledCompletedVisualFrame(a,1,{current:()=>true}),readBundledCompletedVisualFrame(b,2,{current:()=>true})]);assert.ok(f1?.current()&&f2?.current());const skeleton=await readBundledNativeSkeleton(a.lazySource,args);assert.ok(skeleton);skeleton.sections[0].units[0].orig='foreign';const secondSkeleton=await readBundledNativeSkeleton(b.lazySource,args);assert.equal(secondSkeleton.sections[0].units[0].orig,p.nativeSkeleton[0].units[0].orig);
  const f3=await readBundledCompletedVisualFrame(b,1,{current:()=>true});assert.ok(f3?.current());assert.equal(nativeProofs,1,'whole immutable skeleton proof must execute once');assert.ok(pageProofs<=5,'source proof must not be repeatedly recomputed: '+pageProofs);assert.equal(actualProofBytes,4,'each of two distinct installed pages checks both actual PNGs once; repeated current page reuses the verified private snapshot');console.log({nativeProofs,pageProofs,actualProofBytes});
  const previous=b.body[0].result[0];a.body[0].result[0]+='變更';assert.equal(b.body[0].result[0],previous);assert.equal(f1.current(),false);assert.equal(await readBundledCompletedVisualFrame(a,1,{current:()=>true}),null);assert.ok(f3.current());f3.after[0]^=1;assert.equal(f3.current(),false);f3.after[0]^=1;assert.equal(f3.current(),false);
  const untrusted=readEarlyBundledDraft({...args,packs:[structuredClone(p)]});assert.ok(untrusted);assert.equal(await readBundledCompletedVisualFrame(untrusted,1,{current:()=>true}),null);
 }finally{JSON.stringify=stringify;crypto.subtle.digest=digest;}
});

import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const p=packs.find(x=>x.id==='foamtec-21'),options={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe};
const exactFrame=page=>frames.find(f=>f.edition===p.rawSHA&&f.page===page&&f.schema==='public-draft-page-frame-v1');
const png=b=>b.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v);
test('actual installed same-edition frame snapshots verify canonical PNGs once per unique page and never expose mutable cache bytes',async()=>{
 const subtle=crypto.subtle,oldDigest=subtle.digest,oldAtob=globalThis.atob,hashes=[],decodes=[];let delaySHA,entered,release,gate;
 Object.defineProperty(subtle,'digest',{configurable:true,value:function(alg,data){const bytes=new Uint8Array(data.buffer??data,data.byteOffset??0,data.byteLength??data.length);const sha=H(bytes);hashes.push({png:png(bytes),sha});if(delaySHA===sha){delaySHA=undefined;entered();return gate.then(()=>oldDigest.call(this,alg,data));}return oldDigest.call(this,alg,data);}});
 globalThis.atob=s=>{decodes.push(H(s));return oldAtob(s);};
 try{
  const prior=readEarlyBundledDraft(options),prior2=readEarlyBundledDraft(options);assert.ok(prior&&prior2&&prior!==prior2);
  assert.equal(await readBundledCompletedVisualFrame({...prior},1,{current:()=>true}),null);
  assert.equal(await readBundledCompletedVisualFrame(prior,99,{current:()=>true}),null);
  const initialHashes=hashes.length,initialDecodes=decodes.length;
  // Parallel requests use the exact same canonical f/pack but independent
  // receipt lifetimes and byte copies.
  const [r,peer]=await Promise.all([readBundledCompletedVisualFrame(prior,1,{current:()=>true}),readBundledCompletedVisualFrame(prior2,1,{current:()=>true})]);
  assert.ok(r?.current()&&peer?.current());assert.notEqual(r,peer);assert.notEqual(r.before,peer.before);assert.notEqual(r.after,peer.after);
  const f=exactFrame(1),g=exactFrame(2);assert.equal(H(r.before),f.beforeSHA);assert.equal(H(r.after),f.afterSHA);
  const seen=hashes.filter(x=>x.png).map(x=>x.sha);assert.deepEqual(seen,[f.beforeSHA,f.afterSHA],'parallel same page hashes only two private canonical PNGs');
  assert.equal(decodes.length-initialDecodes,2,'same page runs complete PNG decoding only once');
  const afterFirst=hashes.length;
  assert.ok(readVerifiedInstalledVisualArchive(r,{page:1,body:prior.body[0],image:prior.images[0]}));
  const old=r.after[12];r.after[12]^=1;assert.equal(r.current(),false);r.after[12]=old;assert.equal(r.current(),false,'byte ABA cannot revive rejected receipt');assert.ok(peer.current());assert.equal(H(peer.after),f.afterSHA);
  const fresh=await readBundledCompletedVisualFrame(prior,1,{current:()=>true});assert.ok(fresh?.current());assert.equal(H(fresh.after),f.afterSHA);assert.notEqual(fresh.after,peer.after);
  assert.equal(hashes.length,afterFirst);assert.equal(decodes.length-initialDecodes,2);
  const wrong=structuredClone(prior.body[0]);wrong.result[0]+='改';assert.equal(await readBundledCompletedVisualFrame(prior,1,{current:()=>true,body:wrong}),null);
  const wrongImage=structuredClone(prior.images[0]);wrongImage.result[0]+='改';assert.equal(await readBundledCompletedVisualFrame(prior,1,{current:()=>true,image:wrongImage}),null);
  assert.equal(await readBundledCompletedVisualFrame(prior,1,{current:()=>true,geometry:{...p.nativeSkeleton[0].view,rotation:90}}),null);
  let active=true;const geom=structuredClone(p.nativeSkeleton[0].view),lease=await readBundledCompletedVisualFrame(prior,1,{current:()=>active,geometry:geom});assert.ok(lease?.current());geom.viewBox[2]++;assert.equal(lease.current(),false);geom.viewBox[2]--;assert.equal(lease.current(),false);
  active=false;assert.equal(await readBundledCompletedVisualFrame(prior,1,{current:()=>active}),null);
  const oldRevision=prior.revision;prior.revision='0'.repeat(64);assert.equal(await readBundledCompletedVisualFrame(prior,1,{current:()=>true}),null);prior.revision=oldRevision;
  assert.equal(hashes.length,afterFirst);assert.equal(decodes.length-initialDecodes,2);
  // First real p2 proof is independent of the requesting UI lifetime.
  // A stale request during the actual PNG digest never gets a receipt;
  // the second live request reuses only the verified canonical result.
  delaySHA=g.beforeSHA;const hit=new Promise(r=>{entered=r;});gate=new Promise(r=>{release=r;});let p2Current=true;const stale=readBundledCompletedVisualFrame(prior,2,{current:()=>p2Current});await hit;p2Current=false;release();assert.equal(await stale,null);
  const second=await readBundledCompletedVisualFrame(prior,2,{current:()=>true});assert.ok(second?.current());assert.equal(H(second.before),g.beforeSHA);assert.equal(H(second.after),g.afterSHA);
  assert.deepEqual(hashes.filter(x=>x.png).map(x=>x.sha),[f.beforeSHA,f.afterSHA,g.beforeSHA,g.afterSHA]);
  assert.equal(decodes.length-initialDecodes,4);assert.equal(hashes.length-afterFirst,4,'second unique source body/image/PNG digests run once');
  const later=await readBundledCompletedVisualFrame(prior2,2,{current:()=>true});assert.ok(later?.current());assert.equal(hashes.length-afterFirst,4);assert.equal(decodes.length-initialDecodes,4);
  assert.ok(later.bodyRows.length&&later.rows.length&&later.geometry.viewBox.length===4);assert.equal(later.paintAuthority,false);assert.equal(later.saveAuthority,false);assert.equal(later.saveVerified,false);assert.equal(later.automaticStore,false);
  assert.ok(hashes.length>=initialHashes+8);
 }finally{delete subtle.digest;globalThis.atob=oldAtob;}
});

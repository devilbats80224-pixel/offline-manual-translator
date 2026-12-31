import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import manuals from '../src/public-draft-result-pack.json' with {type:'json'};
import {readAcceptedPageAssociation,acceptedReviewedContextualSeedsForPage} from '../src/reviewed-accepted-page-associations.mjs';
import {verifyReviewedContextualSeedPageBindings} from '../src/private-contextual-reviewed-batch.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
test('accepted pairs are globally deduplicated, origins unique, exact native current sources rebind in batch',async()=>{
 const pairs=new Set(),pages=new Map();let origins=0;
 for(const p of pack.pairs){
  const k=p.sourceSHA+':'+p.targetSHA;assert(!pairs.has(k));pairs.add(k);assert.equal(H(p.translation),p.targetSHA);
  const os=new Set();for(const o of p.origins){const k=o.edition+':'+o.page+':'+o.kind;assert(!os.has(k));os.add(k);origins++;}
 }
 for(const s of pack.seeds){const k=s.edition+':'+s.page;pages.set(k,s);}
 let bound=0;
 for(const {edition,page} of pages.values()){
  const sections=manuals.find(p=>p.rawSHA===edition).nativeSkeleton,section=sections[page-1],rows=acceptedReviewedContextualSeedsForPage(edition,page);
  const bindings=await verifyReviewedContextualSeedPageBindings(rows,{doc:{fileDigest:edition,sections},section});
  assert.equal(bindings.size,rows.length);bound+=bindings.size;
  for(const [u,r] of bindings){const q=readAcceptedPageAssociation({edition,page,kind:'body',source:u.orig});assert.equal(q?.translation,r.translation);assert.equal(q.paintAuthority,false);assert.equal(readAcceptedPageAssociation({edition,page,kind:'body',source:u.orig+' changed'}),null);}
 }
 assert.equal(bound,pack.seeds.length);assert(origins>pairs.size);assert.equal(readAcceptedPageAssociation({edition:'a'.repeat(64),page:1,kind:'body',source:'OBJECTIVE:'}),null);
 console.log({pairs:pairs.size,origins,bound});
});
test('accepted image texts resolve only the exact source edition, page and role; user text is not automatically approved',()=>{
 let bound=0;
 for(const {rawSHA,images} of manuals)for(let i=0;i<images.length;i++)for(const source of images[i].lines){
  const r=readAcceptedPageAssociation({edition:rawSHA,page:i+1,kind:'image',source});
  if(!r)continue;
  assert.equal(H(source),r.sourceSHA);assert.equal(H(r.translation),r.targetSHA);assert.equal(r.automaticStore,false);assert.equal(r.saveAuthority,false);
  assert.equal(readAcceptedPageAssociation({edition:rawSHA,page:i+1,kind:'image',source:source+' other'}),null);bound++;
 }
 assert(bound>0);console.log({actualImageSourceMatches:bound});
});

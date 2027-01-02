import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import source from './fixtures/scoped-publisher-source-owner.json' with {type:'json'};
import {projectRetainedDraftAlignment} from '../src/retained-reading-alignment.mjs';
import {recordNativeItemOwnership,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {captureScopedSaveSourceIntent,planScopedSavePages} from '../src/pdf-native-scoped-layout.mjs';
import {scopedNativeApprovedReading} from '../src/pdf-native-scoped-literals.mjs';
function fixture(f,{strictReviewedFixture=false}={}){
 const p=pack.find(q=>q.rawSHA===f.edition),body=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).body;
 const sections=structuredClone(p.nativeSkeleton);
 for(const [i,s] of sections.entries())for(const [k,u] of s.units.entries())u.tr=body[i].result[k]===u.orig||body[i].unresolved?.[k]?null:body[i].result[k];
 const section=sections[f.page-1];
 // Current archive Fo01 has a different, reviewed complete brand-bearing
 // target; do not claim it has the old native writer's exact closed role.
 // To test that writer's original contract explicitly supply its own exact
 // approved target on the independent original source-owner fixture.
 if(strictReviewedFixture)for(const row of f.rows){const u=section.units[row.index],approved=scopedNativeApprovedReading(u.orig,{compact:true});assert.ok(approved);u.tr=approved.target;}
 const items=f.selectedOriginalRawItems.map(x=>structuredClone(x.raw)),raw={items},mapping=new Map(f.selectedOriginalRawItems.map((x,i)=>[x.originalIndex,i])),lines=new Map();
 for(const row of f.rows)for(const [i,indices] of row.lines.entries())lines.set(section.units[row.index].boxes[i],indices.map(k=>mapping.get(k)));
 recordNativeItemOwnership(raw,section,lines);
 const doc={fileDigest:p.rawSHA,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,p.rawSHA)};
 return {doc,section,raw,mapping,lines,body,p};
}
test('all seven old native publisher fixtures have an exact current closed source plan and unchanged native sibling, not paint authority',()=>{
 for(const f of source.rows){const {doc,section}=fixture(f,{strictReviewedFixture:f.id==='foamtec-01'}),q=captureScopedSaveSourceIntent(doc,()=>true);assert.ok(q,f.id);assert.equal(q.section,section);assert.equal(q.paintAuthority,false);assert.deepEqual(q.rows.map(r=>r.rowIndex),f.rows.map(r=>r.index));assert.equal(q.current(),true);}
});
test('source, target, original numeric sibling and missing full closed caption cannot forge or retain current native intent',()=>{
 const f=source.rows[0];assert.equal(f.id,'foamtec-01');const archive=fixture(f);assert.equal(captureScopedSaveSourceIntent(archive.doc,()=>true),null,'current reviewed brand-bearing archive is not the previous strict native target');assert.ok(f.rows.every(r=>archive.section.units[r.index].tr!==scopedNativeApprovedReading(archive.section.units[r.index].orig,{compact:true}).target));let x=fixture(f,{strictReviewedFixture:true}),q=captureScopedSaveSourceIntent(x.doc,()=>true);assert.ok(q);x.section.units[f.rows[0].index].tr='錯誤料號';assert.equal(q.current(),false);assert.equal(captureScopedSaveSourceIntent(x.doc,()=>true),null); // a changed approved sibling cannot manufacture a complete protected source plan
 x=fixture(f,{strictReviewedFixture:true});const first=x.mapping.get(f.rows[0].lines[0][0]);x.raw.items[first].transform[4]+=1;assert.equal(captureScopedSaveSourceIntent(x.doc,()=>true),null);
 x=fixture(f,{strictReviewedFixture:true});x.raw.items[x.mapping.get(f.footer)].str='not a printed page number';assert.equal(captureScopedSaveSourceIntent(x.doc,()=>true),null);
 x=fixture(f,{strictReviewedFixture:true});x.doc.fileDigest='0'.repeat(64);assert.equal(captureScopedSaveSourceIntent(x.doc,()=>true),null);
 for(const id of ['foamtec-19','amat-wxp-wxz-correct']){
  const f=source.rows.find(q=>q.id===id),x=fixture(f),index=id==='foamtec-19'?17:11,u=x.section.units[index],canonical=scopedNativeApprovedReading(u.orig);
  assert.equal(u.tr,canonical.target);assert.equal(x.body[1].unresolved[index],false);
  u.tr=null;const plan=planScopedSavePages(x.doc.sections);assert.ok(!plan.some(p=>p.rows.some(r=>r.rowIndex===index)));assert.equal(captureScopedSaveSourceIntent(x.doc,()=>true),null);
 }
});

test('actual Fo33 full current approved material targets are sent to the native worker, never the old compact strings',()=>{
 const f=source.rows.find(q=>q.id==='foamtec-33'),x=fixture(f),{doc,section}=x,ids=f.rows.map(r=>r.index),current=ids.map(i=>section.units[i].tr);
 assert.deepEqual(ids,[26,27]);assert.ok(current.every(t=>t.includes('UltraSOLV®')));
 const p=planScopedSavePages(doc.sections).find(p=>p.pageNumber===1);
 assert.deepEqual(p.rows.map(r=>r.current),current);
 assert.deepEqual(p.rows.map(r=>r.localized),current);
 const token=captureScopedSaveSourceIntent(doc,()=>true);assert.ok(token?.current());assert.equal(token.paintAuthority,false);
 const u=section.units[ids[0]];u.tr=current[1];assert.equal(captureScopedSaveSourceIntent(doc,()=>true),null);assert.equal(token.current(),false);
 u.tr=current[0];assert.equal(token.current(),false,'observed changed approved target cannot revive the stale native intent');
 const again=captureScopedSaveSourceIntent(doc,()=>true);assert.ok(again?.current());u.tr=scopedNativeApprovedReading(u.orig,{compact:true}).target;
 assert.notEqual(u.tr,current[0]);assert.equal(again.current(),false,'switching to an old different approved compact form is a new target, not authority to reuse the previous full result');
});

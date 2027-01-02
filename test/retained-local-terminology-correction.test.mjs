import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import corrections from '../src/retained-local-terminology-corrections.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {readRetainedSearchablePage,readRetainedSearchableFrameProof} from '../src/retained-searchable-archive.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
import {readOrdinaryArchiveProjectedGroups,cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits} from '../src/ordinary-archive-body.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('12 exact existing archive pages reuse actual locally corrected Grit/IPA target instead of old image, with immutable old source and no product/native authority',async()=>{
 const original=corrections.filter(c=>!c.rows.some(r=>r.source.startsWith('7.2.5 An average measurement')||r.source.startsWith('This reduced the final mask cost')||r.source.startsWith('exposure systems for mask making'))&&!((c.edition===packs.find(x=>x.id==='foamtec-21').rawSHA&&c.page===6)||(c.edition===packs.find(x=>x.id==='foamtec-14').rawSHA&&c.page===8)));
 let rows=0,retiredRows=0;for(const c of original){const p=packs.find(x=>x.rawSHA===c.edition),saved=JSON.stringify(p.body),q=readRetainedSearchablePage(p,c.page);assert.ok(q,p.id+':'+c.page);assert.equal(q.record.priorArchiveProofSHA,c.priorArchiveProofSHA);assert.equal(q.record.afterSHA,c.afterSHA);assert.equal(q.record.localTerminologyCorrection.productMountedAfterCorrection,false);assert.equal(q.record.localTerminologyCorrection.exteriorChanged,0);assert.equal(q.record.localTerminologyCorrection.foreignChanged,0);
 const f=frames.find(x=>x.edition===c.edition&&x.page===c.page&&x.complete);assert.ok(validateCompletedVisualFrameRecord(f,p));assert.ok(readRetainedSearchableFrameProof(f,p));assert.equal(f.beforeSHA,c.priorBeforeSHA);assert.notEqual(f.afterSHA,c.priorAfterSHA);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});if(p.id==='foamtec-07'&&c.page===16){const {currentFo07Step27Revision:r,retiredFo07Step27VisualFrame}=await import('../src/current-fo07-step27-semantic-revision.mjs');assert.ok(retiredFo07Step27VisualFrame(f,p));assert.equal(await readBundledCompletedVisualFrame(prior,c.page,{current:()=>true}),null);assert.equal(prior.body[c.page-1].result[r.ordinal],r.translation);retiredRows+=c.rows.length;continue;}let current=true;const v=await readBundledCompletedVisualFrame(prior,c.page,{current:()=>current});assert.ok(v?.current());assert.equal(H(v.after),c.afterSHA);assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);assert.equal(v.automaticStore,false);
 for(const r of c.rows){const a=v.bodyRows.find(x=>x.rowId===r.ordinal);assert.equal(a.source,r.source);assert.equal(a.translation,r.target);assert.deepEqual(a.boxes,r.boxes);assert.notEqual(a.translation,r.oldTarget);rows++;}
 const stale=structuredClone(p);stale.body[c.page-1].lines[c.rows[0].ordinal]+=' changed';assert.equal(readRetainedSearchablePage(stale,c.page),null);assert.equal(validateCompletedVisualFrameRecord({...f,afterSHA:c.priorAfterSHA},p),null);assert.equal(validateCompletedVisualFrameRecord({...f,retainedSearchableProofSHA:c.priorArchiveProofSHA},p),null);
 current=false;assert.equal(v.current(),false);assert.equal(JSON.stringify(p.body),saved);
 }
 assert.equal(original.length,12);assert.equal(rows,15);assert.equal(retiredRows,1);assert.equal(rows+retiredRows,16);
});

test('Fo21 historical p6 exact disjoint grade singleton correction preserves the existing private Important Note group',async()=>{
 const p=packs.find(x=>x.id==='foamtec-21'),c=corrections.find(x=>x.edition===p.rawSHA&&x.page===6),raw=JSON.stringify(p.body),q=readRetainedSearchablePage(p,6);assert.ok(c&&q);assert.equal(q.record.priorArchiveProofSHA,c.priorArchiveProofSHA);assert.equal(q.record.afterSHA,'e66be8deef0bc6588d32936d70f086be5b5fe9745324327be79b1f4e71b7c281');assert.deepEqual(c.rows.map(r=>r.ordinal),[13]);assert.equal(c.productMountedAfterCorrection,false);
 const groups=readOrdinaryArchiveProjectedGroups(q.body);assert.equal(groups.length,1);assert.deepEqual(groups[0].ordinals,[10,11]);assert.equal(groups[0].target,q.body.result[10]);assert.equal(q.body.result[11],'');assert.ok(q.body.result[13].includes('HT179018D-1 180 Grit ScrubTIP® 鑽石研磨尖端'));assert.ok(q.body.result[13].includes('800 Grit'));assert.equal(q.rows.find(r=>r.rowId===10).translation,groups[0].target);
 const fake=structuredClone(q.body);assert.equal(cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits(fake,[{ordinal:13,source:fake.lines[13],oldTarget:fake.result[13],target:'替換'}]),null);
 assert.equal(cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits(q.body,[{ordinal:10,source:q.body.lines[10],oldTarget:q.body.result[10],target:'替換'}]),null);
 assert.equal(cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits(q.body,[{ordinal:13,source:'wrong',oldTarget:q.body.result[13],target:'替換'}]),null);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});let live=true;const f=await readBundledCompletedVisualFrame(prior,6,{current:()=>live});assert.ok(f?.current());assert.equal(H(f.before),c.priorBeforeSHA);assert.equal(H(f.after),c.afterSHA);assert.deepEqual(f.bodyRows.find(r=>r.rowId===10).memberOrdinals,[10,11]);assert.equal(f.bodyRows.find(r=>r.rowId===13).translation,c.rows[0].target);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
 const stale=structuredClone(p);stale.body[5].lines[13]+=' changed';assert.equal(readRetainedSearchablePage(stale,6),null);live=false;assert.equal(f.current(),false);assert.equal(JSON.stringify(p.body),raw);
});
test('actual TxZ ESC Before caption keeps full grouped procedure and preserved original photos in cold archive reuse',async()=>{
 const p=packs.find(x=>x.id==='foamtec-14'),page=8,c=corrections.find(x=>x.edition===p.rawSHA&&x.page===page),q=readRetainedSearchablePage(p,page),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 assert.equal(q.body.result[17],'清潔前');assert.equal(q.body.result[18],'清潔後');assert.equal(q.record.afterSHA,c.afterSHA);assert.equal(c.totalChanged,487);assert.deepEqual(readOrdinaryArchiveProjectedGroups(q.body)[0].ordinals,[7,8]);assert.equal(q.record.graphics.length,2);assert.equal(q.record.photos.length,4);
 const f=await readBundledCompletedVisualFrame(prior,page,{current:()=>true});assert.ok(f?.current());assert.equal(H(f.after),c.afterSHA);assert.equal(f.bodyRows.find(x=>x.rowId===17).translation,'清潔前');
 const stale=structuredClone(p);stale.body[7].lines[17]='Befor';assert.equal(readRetainedSearchablePage(stale,page),null);
});

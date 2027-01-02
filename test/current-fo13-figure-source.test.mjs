import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {currentFo13FigureWholeSource,isAuditOnlyIncompleteFo13FigureFrame,fo13FigureEdition} from '../src/current-fo13-figure-source.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {hasCurrentClosedNativeWholeRecipe} from '../src/public-reconstructed-body-reading.mjs';
test('exact native archived Fig6 continuation and distinct Fig4 labels, old false-complete frame is audit only',()=>{
 const d=new URL('../src/',import.meta.url),name=readdirSync(d).find(n=>n.startsWith('public-draft-first-preview-plbdpk'));
 const f=JSON.parse(readFileSync(new URL(name,d))).find(r=>r.page===3),hash=createHash('sha256').update(JSON.stringify(f)).digest('hex'),r=f.rows.filter(q=>[11,12,14].includes(q.rowId)),scope={edition:fo13FigureEdition,page:3,kind:'body'};
 assert.ok(isAuditOnlyIncompleteFo13FigureFrame(f,hash));assert.equal(isAuditOnlyIncompleteFo13FigureFrame({...f,page:4},hash),false);assert.equal(isAuditOnlyIncompleteFo13FigureFrame(f,'a'.repeat(64)),false);
 for(const x of r.slice(0,2)){assert.equal(readAcceptedPageAssociation({...scope,source:x.source}),null);assert.notEqual(readPositiveApprovedSense(x.source,scope)?.status,'approved-sense');}
 const whole=r.slice(0,2).map(x=>x.source).join(' ');assert.equal(currentFo13FigureWholeSource(whole,fo13FigureEdition,3),r[0].translation);assert.equal(currentFo13FigureWholeSource(whole,fo13FigureEdition,4),null);assert.equal(currentFo13FigureWholeSource(r[0].source,fo13FigureEdition,3),null);
 const section={p:3,units:r.slice(0,2).map(x=>({orig:x.source,text:x.source}))};assert.ok(hasCurrentClosedNativeWholeRecipe(section,fo13FigureEdition));assert.equal(hasCurrentClosedNativeWholeRecipe(section,'a'.repeat(64)),false);
 const label=readAcceptedPageAssociation({...scope,source:r[2].source});assert.equal(label.translation,'電源線\n訊號線\n歧管');assert.equal(label.paintAuthority,false);assert.equal(readPositiveApprovedSense(r[2].source,scope)?.status,'approved-scope-required','corrected source-only label remains held from native option until physical qualification');assert.equal(readAcceptedPageAssociation({...scope,page:4,source:r[2].source}),null);
});
test('restored historical body repairs the exact original adjacent caption and three labels before ordinary paint', async()=>{
 const {ordinaryRequiredBodyRepairPlan}=await import('../src/ordinary-visual-completion.mjs'),d=new URL('../src/',import.meta.url),name=readdirSync(d).find(n=>n.startsWith('public-draft-first-preview-plbdpk'));
 const f=JSON.parse(readFileSync(new URL(name,d))).find(r=>r.page===3),rows=f.rows.filter(r=>[11,12,14].includes(r.rowId)),body={lines:rows.map(r=>r.source),result:rows.map(r=>r.translation),unresolved:rows.map(()=>false)},terms=new Map(),args={body,terms,edition:fo13FigureEdition,page:3};
 const changes=ordinaryRequiredBodyRepairPlan(args);
 assert.deepEqual(changes.map(r=>r.ordinal),[0,1,2]);assert.deepEqual(changes[0].atomicGroup,[0,1]);assert.deepEqual(changes[1].atomicGroup,[0,1]);assert.equal(changes[0].target+changes[1].target,rows[0].translation);assert.equal(changes[2].target,'電源線\n訊號線\n歧管');
 assert.ok(!ordinaryRequiredBodyRepairPlan({...args,page:4}).some(r=>r.atomicGroup));assert.ok(!ordinaryRequiredBodyRepairPlan({...args,blocked:(_s,n)=>n===1}).some(r=>r.atomicGroup));const custom=new Map();Object.defineProperty(custom,'userKeys',{value:new Set(['swab'])});assert.ok(!ordinaryRequiredBodyRepairPlan({...args,terms:custom}).some(r=>r.atomicGroup));
});

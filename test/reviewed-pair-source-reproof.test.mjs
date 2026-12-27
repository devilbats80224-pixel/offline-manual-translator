import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {exactSourceAnchor,reprovePriorityRelation} from '../scripts/reviewed-pair-source-reproof.mjs';
import {bundledBulkSourcePins,bundledBulkSourceReproofSHA} from '../src/reviewed-pair-bulk-source-pins.mjs';
import {bundledReviewedPairIndex,bundledReviewedPairSourcePins} from '../src/reviewed-pair-bundled.mjs';
import {parseGlossary,renderText} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),J=x=>H(JSON.stringify(x));
test('exact source span rejects repeated owners, non-upright and discontinuous source',()=>{
 const item=(text,x,y=12,upright=true)=>({text,x,y,w:10,h:9,pixelBox:[x,y,x+10,y+9],upright});
 const a=[item('Invented',0),item('text',12)],expected=J({start:0,end:1,itemsSha:J(a),boxes:[[0,12,10,9],[12,12,10,9]]});
 assert.equal(exactSourceAnchor(a,'Invented text'),expected);
 assert.equal(exactSourceAnchor([...a,...a],'Invented text'),null);
 assert.equal(exactSourceAnchor([a[0],item('text',100)],'Invented text'),null);
 assert.equal(exactSourceAnchor([a[0],item('text',12,12,false)],'Invented text'),null);
});
test('deterministic full target hash required, undeclared provider attempt never produces approved relation',async()=>{
 const source='Once the etch is complete, transfer the wafers back into the cassette.',terms=parseGlossary(defaultTerms('fab'));
 const context={documentScope:'fab:amat-p5000-pe-cvd',nativePageLines:[source],maintenanceContext:true};
 let provider=0;const draft=await renderText(source,terms,()=>{provider++;throw Error('no model');},context);assert.equal(provider,0);
 const exact=await reprovePriorityRelation(source,H(draft.text),terms,context,()=>provider++);assert.equal(exact?.text,draft.text);assert.equal(provider,0);
 assert.equal(await reprovePriorityRelation(source,H('錯誤'),terms,context,()=>provider++),null);
 assert.equal(await reprovePriorityRelation('Invented unknown technical phrase with a device.',H('錯誤'),terms,context,()=>provider++),null);
 assert.ok(provider>0);
});
test('new hash-only records additive to exact old1160, no authority or conflicts; source-only remains held',async()=>{
 const all=bundledReviewedPairSourcePins(),ix=await bundledReviewedPairIndex();
 assert.equal(all.length,1967);assert.equal(J(all.slice(0,1160)),'96d12f732f4f55daaf60459fb786307428edacf725d2d63cf51adab6750a6053');
 assert.equal(J(bundledBulkSourcePins),'db0c01ffb67c13dcba76d4fd28d372a3aea9e0ed8e6e29cbfd7982df915fb03d');
 assert.equal(bundledBulkSourceReproofSHA,'d9c8ee197ca6153079aaac3383dd4885d709f17e50eb3014d1e62a4b2df6c71c');
 assert.equal(bundledBulkSourcePins.length,302);assert.equal(bundledBulkSourcePins.filter(r=>r.state==='verified-relation').length,2);
 assert.equal(bundledBulkSourcePins.filter(r=>r.state==='context-verified-relation').length,300);
 assert.ok(bundledBulkSourcePins.every(r=>r.target===null&&r.role==='complete-native-prose'&&Object.isFrozen(r)&&r.reviewEvidenceSHA==='97af6af316b30c31ff53055e3d025e53f9d047461ba4dc618a43b13b0585f4c2'));
 assert.equal(new Set(all.map(r=>r.edition+':'+r.page+':'+r.ordinal)).size,1967);
 assert.deepEqual(ix,{records:1967,held:0,sourceKeys:705,contextKeys:1329,conflicts:0,automaticStore:false,paintAuthority:false});
 assert.equal(all.filter(r=>r.state==='source-only').length,7);
});

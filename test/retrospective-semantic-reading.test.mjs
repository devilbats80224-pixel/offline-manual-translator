import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {createHash} from 'node:crypto';
import {currentExactRetainedOperationalSource,projectCurrentExactRetainedOperationalCorrection} from '../src/current-exact-retained-operational-correction.mjs';
import {readEarlyBundledDraft,validateInstalledBodyReadingAmendments} from '../src/reviewed-results-pack.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
test('four exactly observed mistranslations retain immutable old receipt and current correct procedural meaning',()=>{
 const targets=[['foamtec-25',7,13,'是關鍵步驟，可減少缺陷並'],['foamtec-25',7,14,'改善機台復機。'],['foamtec-33',10,5,'啟動擺動式閥門步進馬達，將導引銷縮回（見圖 27）。'],['foamtec-33',10,8,'圖 27：擺動式閥門導引銷已縮回。']];
 for(const [id,page,i,target] of targets){const p=packs.find(x=>x.id===id),b=p.body[page-1],s=b.lines[i],r=p.draftAmendmentProvenance.rows.find(r=>r.page===page&&r.ordinal===i);assert.ok(r);assert.equal(H(s),r.sourceSHA);assert.equal(H(r.oldTarget),r.oldTargetSHA);assert.equal(H(target),r.targetSHA);assert.equal(b.result[i],target);assert.equal(p.nativeSkeleton[page-1].units[i].orig,s);assert.equal(currentExactRetainedOperationalSource(s),true);assert.equal(projectCurrentExactRetainedOperationalCorrection(s,r.oldTarget),target);assert.equal(projectCurrentExactRetainedOperationalCorrection(s+' different',r.oldTarget),r.oldTarget);assert.equal(projectCurrentExactRetainedOperationalCorrection(s,r.oldTarget+'。different'),r.oldTarget+'。different');assert.ok(validateInstalledBodyReadingAmendments(p));assert.equal(readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).body[page-1].result[i],target);for(const k of ['semanticApproved','automaticStore','paintAuthority','saveAuthority'])assert.equal(p.draftAmendmentProvenance[k],false);}
 // Do not override actual explicit user terminology.
 const p=packs.find(x=>x.id==='foamtec-33'),b=p.body[9],r=p.draftAmendmentProvenance.rows.find(r=>r.page===10&&r.ordinal===5);assert.equal(projectCurrentExactRetainedOperationalCorrection(b.lines[5],r.oldTarget,{userKeys:new Set(['retract'])}),r.oldTarget);
});

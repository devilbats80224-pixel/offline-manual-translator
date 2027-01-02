import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import frames from '../src/public-draft-first-preview.mjs';
import {isAuditOnlyIncompleteFo13FigureFrame} from '../src/current-fo13-figure-source.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {compareCurrentFo13ColdGraphicRows,currentFo13ColdGraphicTotal} from './fo13-current-cold-search-census.mjs';
test('Fo13 cold exact approved source graphic census includes the newly recovered six diagram search rows and no guessed original labels',async()=>{
 const p=packs.find(r=>r.id==='foamtec-13'),q=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});let seen=0,body=0,literals=0;
 for(const page of [1,2,3,4,5,6]){const f=await readBundledCompletedVisualFrame(q,page,{current:()=>true});if(page===4){const old=frames.find(r=>r.edition===p.rawSHA&&r.page===page&&isAuditOnlyIncompleteFo13FigureFrame(r));assert.ok(old);assert.equal(f,null);assert.ok(!q.completedFramePages.includes(page));assert.equal(q.body[3].result[11],'清潔出口時，重複步驟 5 與步驟 6 的相同操作。');const graphics=old.rows.filter(r=>r.kind==='image');assert.ok(compareCurrentFo13ColdGraphicRows(page,graphics).ok);seen+=graphics.length;const bodies=old.rows.filter(r=>r.kind!=='image');body+=bodies.length;literals+=bodies.filter(r=>r.source===r.translation).length;continue;}if(page===3){const old=frames.find(r=>r.edition===p.rawSHA&&r.page===page&&isAuditOnlyIncompleteFo13FigureFrame(r)),q3=readRetainedSearchablePage(p,page);assert.ok(old&&q3);assert.equal(f,null);assert.ok(!q.completedFramePages.includes(page));assert.equal(q3.record.afterSHA,old.afterSHA);const graphics=q3.rows.filter(r=>r.kind==='image');assert.ok(compareCurrentFo13ColdGraphicRows(page,graphics).ok);seen+=graphics.length;const bodies=q3.rows.filter(r=>r.kind!=='image');body+=bodies.length;literals+=bodies.filter(r=>r.source===r.translation).length;continue;}assert.ok(f);assert.ok(compareCurrentFo13ColdGraphicRows(page,f.graphicRows).ok);seen+=f.graphicRows.length;body+=f.bodyRows.length;literals+=f.bodyRows.filter(r=>r.source===r.translation).length;
  if(page===2){assert.notEqual(f.graphicRows.length,0,'historical cold test expectation is now false');const changed=structuredClone(f.graphicRows);changed[0].translation='錯誤';assert.equal(compareCurrentFo13ColdGraphicRows(page,changed).ok,false);assert.equal(compareCurrentFo13ColdGraphicRows(page,[]).ok,false);}
 }
 assert.equal(seen,currentFo13ColdGraphicTotal);assert.equal(body+seen,121);assert.equal(literals,9);
});

import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import {compareCurrentFo13ColdGraphicRows,currentFo13ColdGraphicTotal} from './fo13-current-cold-search-census.mjs';
test('Fo13 cold exact approved source graphic census includes the newly recovered six diagram search rows and no guessed original labels',async()=>{
 const p=packs.find(r=>r.id==='foamtec-13'),q=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});let seen=0,body=0,literals=0;
 for(const page of [1,2,3,4,5,6]){const f=await readBundledCompletedVisualFrame(q,page,{current:()=>true});assert.ok(f);assert.ok(compareCurrentFo13ColdGraphicRows(page,f.graphicRows).ok);seen+=f.graphicRows.length;body+=f.bodyRows.length;literals+=f.bodyRows.filter(r=>r.source===r.translation).length;
  if(page===2){assert.notEqual(f.graphicRows.length,0,'historical cold test expectation is now false');const changed=structuredClone(f.graphicRows);changed[0].translation='錯誤';assert.equal(compareCurrentFo13ColdGraphicRows(page,changed).ok,false);assert.equal(compareCurrentFo13ColdGraphicRows(page,[]).ok,false);}
 }
 assert.equal(seen,currentFo13ColdGraphicTotal);assert.equal(body+seen,121);assert.equal(literals,9);
});

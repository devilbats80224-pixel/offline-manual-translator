import test from 'node:test';
import assert from 'node:assert/strict';
import {reconstructExactSingleBaselineRetainedSource as reconstruct} from '../src/ordinary-retained-reconstructed-source.mjs';
const s=(index,text,bounds,rawSHA='a'.repeat(64),font='same')=>({index,text,bounds,rawSHA,font,ink:'#0070c0',bold:true,italic:false});
const make=()=>[s(1,'Ol',[1,2,3,4]),s(2,'d',[3,2,4,4],'b'.repeat(64)),s(3,'d',[3,2,4,4],'b'.repeat(64)),s(4,' Procedu',[4.5,2,10,4]),s(5,'re:',[9.9,2,12,4])];
test('duplicate SHOW semantic reconstruction selects all physical SHOWs and accepts only exact canonical source',()=>{
 const rows=make(),proof=reconstruct(rows,'Old Procedure:');
 assert.deepEqual(proof,{canonical:'Old Procedure:',selectedShows:[1,2,3,4,5],semanticShows:[1,2,4,5],duplicateShows:[[2,3]]});
 assert.equal(reconstruct(rows,'New Procedure:'),null);assert.equal(reconstruct(rows,'Old Procedu:'),null);
});
test('different operands, geometry, font, style, baseline, duplicate index and missing source are not deduplicated',()=>{
 for(const mutate of [
  r=>r[2].rawSHA='c'.repeat(64),r=>r[2].bounds=[3.001,2,4.001,4],r=>r[2].font='other',r=>r[2].ink='#000000',
  r=>r[2].text='x',r=>r[2].bounds=[3,2.001,4,4.001],r=>r[2].index=2,r=>r[2].rawSHA=null,r=>r.splice(0,1),
 ]){const rows=make();mutate(rows);assert.equal(reconstruct(rows,'Old Procedure:'),null);}
});

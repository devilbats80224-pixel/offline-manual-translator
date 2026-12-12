import test from 'node:test';
import assert from 'node:assert/strict';
import {boxFromPoints,repairNotes} from '../src/region-repair.mjs';
test('selection is normalized, handles reverse and off-page drags, rejects taps',()=>{
 const r={left:20,top:100,width:400,height:500};
 assert.deepEqual(boxFromPoints(r,[500,600],[120,200]),{x:.25,y:.2,w:.75,h:.8});
 assert.equal(boxFromPoints(r,[20,100],[21,101]),null);
});
test('fixed snippets retain their page position and reject an out-of-page crop',()=>{
 const a={page:3,box:{x:.1,y:.2,w:.3,h:.4},source:'HEATER',translation:'加熱器'};
 assert.deepEqual(repairNotes([a]),[a]);
 assert.throws(()=>repairNotes([{...a,box:{x:.1,y:.2,w:.3,h:1}}]),/範圍/u);
 assert.throws(()=>repairNotes([{...a,page:0}]),/頁碼/u);
});

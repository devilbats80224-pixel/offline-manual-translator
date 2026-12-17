import test from 'node:test';
import assert from 'node:assert/strict';
import {boxFromPoints,repairNotes} from '../src/region-repair.mjs';
test('selection is normalized, handles reverse and off-page drags, rejects taps',()=>{
 const r={left:20,top:100,width:400,height:500};
 assert.deepEqual(boxFromPoints(r,[500,600],[120,200]),{x:.25,y:.2,w:.75,h:.8});
 assert.equal(boxFromPoints(r,[20,100],[21,101]),null);
});
test('exactly seven delivered CSS pixels is valid before normalized arithmetic',()=>{
 const rect={left:45,top:597.171875,width:300,height:387.927};
 const a=[62,606],b=[126,613];
 assert.ok(boxFromPoints(rect,a,b));
 assert.deepEqual(boxFromPoints(rect,a,b),boxFromPoints(rect,b,a));
 assert.equal(boxFromPoints(rect,a,[126,612.999]),null);
 assert.equal(boxFromPoints(rect,[62,592],[126,604]),null,'clipped CSS size, not unbounded pointer travel, controls the minimum');
});

test('fixed snippets retain their page position and reject an out-of-page crop',()=>{
 const a={page:3,box:{x:.1,y:.2,w:.3,h:.4},source:'HEATER',translation:'加熱器'};
 assert.deepEqual(repairNotes([a]),[a]);
 assert.throws(()=>repairNotes([{...a,box:{x:.1,y:.2,w:.3,h:1}}]),/範圍/u);
 assert.throws(()=>repairNotes([{...a,page:0}]),/頁碼/u);
});

test('an edit replaces only the same highly overlapping crop on the same page',async()=>{
 const {rememberRepair}=await import('../src/region-repair.mjs');
 const a={page:2,box:{x:.1,y:.2,w:.15,h:.08},source:'HEATER',translation:'加熱器'};
 const b={...a,box:{...a.box,x:.52},source:'LOAD',translation:'裝載'};
 const c={...a,box:{...a.box,x:.106},translation:'除氣加熱器'};
 assert.deepEqual(rememberRepair([a,b],c,3),[c,b]);
 assert.deepEqual(rememberRepair([a,b],{...c,page:3},3),[a,b,{...c,page:3}]);
});

test('a crop binds through the viewport transform to a unique original raster and supersedes only its OCR label',async()=>{
 const {pdfRepairRegion,matchingOcrRepair}=await import('../src/region-repair.mjs');
 const view={width:1000,height:800,convertToPdfPoint:(x,y)=>[20+x/2,430-y/2]};
 const note={box:{x:.2,y:.3,w:.1,h:.05}};
 const a=[100,285,200,330],b=[300,285,400,330];
 const valid=pdfRepairRegion(note,view,[a,b]);
 assert.deepEqual(valid.sourceBox.map(x=>Math.round(x*1e6)/1e6),[120,290,170,310]);
 assert.deepEqual(valid.figure,a);
 assert.equal(matchingOcrRepair(valid,[130,294,168,308],a),true);
 assert.equal(matchingOcrRepair(valid,[131,295,166,305],b),false);
 assert.equal(matchingOcrRepair(valid,[130,312,169,325],a),false);
 assert.equal(pdfRepairRegion(note,view,[a,[110,280,190,320]]).figure,null);
});

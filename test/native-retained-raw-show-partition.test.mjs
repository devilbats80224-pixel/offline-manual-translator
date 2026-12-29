import test from 'node:test';
import assert from 'node:assert/strict';
import {exactRetainedRawShowPartition} from '../src/native-logical-role-page-omission.mjs';
const t=x=>[12,0,0,12,x,100],items=[{str:'or ZX4402',transform:t(20),width:60,height:12}];
const runs=[{i:1,text:'or ',eligible:true,bounds:[20,97.36,39,110.56]},{i:2,text:'ZX4402',eligible:true,bounds:[39,97.36,80,110.56]}];
test('coalesced raw item binds complete unique ordered source shows without cardinality assumption',()=>{
 assert.equal(exactRetainedRawShowPartition(runs,{indices:[0]},items),true);
 for(const bad of [runs.slice(1),runs.slice().reverse(),runs.map((r,i)=>i===1?{...r,bounds:[90,97,130,110]}:r),runs.map((r,i)=>i===1?{...r,text:'ZX4403'}:r)])assert.equal(exactRetainedRawShowPartition(bad,{indices:[0]},items),false);
 assert.equal(exactRetainedRawShowPartition(runs,{indices:[0,0]},items),false);
 assert.equal(exactRetainedRawShowPartition([runs[0],{...runs[1],bounds:[100,97.36,140,110.56]}],{indices:[0]},[...items,{str:' ',transform:t(150),width:4,height:12}]),false);
 assert.equal(exactRetainedRawShowPartition([{...runs[0],bounds:[60,97.36,79,110.56]},{...runs[1],bounds:[20,97.36,59,110.56]}],{indices:[0]},items),false);
});

test('adjacent whitespace is bounded by actual font advance; foreign text overlapping it refuses extension',()=>{
 const edge=[runs[0],{...runs[1],bounds:[39,97.36,84,110.56]}];
 assert.equal(exactRetainedRawShowPartition(edge,{indices:[0]},[...items,{str:' ',transform:t(80),width:4,height:12}]),true);
 assert.equal(exactRetainedRawShowPartition(edge,{indices:[0]},[...items,{str:' ',transform:t(80),width:80,height:12}]),false);
 assert.equal(exactRetainedRawShowPartition(edge,{indices:[0]},[...items,{str:' ',transform:t(80),width:4,height:12},{str:'foreign',transform:t(81),width:20,height:12}]),false);
});

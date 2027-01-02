import test from 'node:test';
import assert from 'node:assert/strict';
import {sameProtectedNeighborOwnData as same,sealProtectedNeighborOwnData as seal} from '../src/native-protected-neighbor-optical.mjs';

test('full current native own-data graph traverses large and deep legitimate metadata, retaining sticky source and cycle checks',()=>{
 const raw=Array.from({length:100025},(_,i)=>({str:'label',transform:[1,0,0,1,i,0],width:1,height:1}));
 const copy=structuredClone(raw);assert.equal(same(raw,copy),true);
 const bound=seal(raw);assert.ok(bound());raw[100024].width=2;assert.equal(bound(),false);raw[100024].width=1;assert.equal(bound(),false);
 let root={value:1},other={value:1};
 for(let i=0;i<6000;i++){root={child:root};other={child:other};}
 assert.equal(same(root,other),true);assert.ok(seal(root)());
 const cycle={};cycle.ref=cycle;assert.equal(same(cycle,cycle),false);assert.equal(seal(cycle),null);
 let calls=0;const getter={get x(){calls++;return 1;}};assert.equal(same(getter,getter),false);assert.equal(seal(getter),null);assert.equal(calls,0);
});

import test from 'node:test';import assert from 'node:assert/strict';import {fenceDisplayScope,fenceJointDisplayScopes} from '../src/display-neighbor-fence.mjs';
test('clip only expanded halo in actual Fo04 native rectangle gap, preserve complete source bounds and neighbor',()=>{
 // Viewport-to-PDF transform of actual public source p5 rotated text.
 const scope=[311.5,46.5,336,145],src=[314.88,47.994,334.68,143.9826],neighbor=[293.28,46.5,313.08,145.4064];
 const out=fenceDisplayScope(scope,src,[neighbor]);assert.ok(out);assert.equal(out[0],313.98);assert.deepEqual(out.slice(1),scope.slice(1));assert.ok(out[0]>neighbor[2]&&out[0]<src[0]);
});
test('positive geometric separation only; reject real overlap, touching, malformed and any source trim',()=>{
 const src=[10,10,20,20],scope=[8,8,22,22];assert.deepEqual(fenceDisplayScope(scope,src,[[5,10,9,20]]),[9.5,8,22,22]);
 assert.deepEqual(fenceDisplayScope(scope,src,[[5,10,9,20],[10,21,20,23]]),[9.5,8,22,20.5]);
 for(const b of [[5,10,10,20],[5,10,11,20],[NaN,10,11,20],null])assert.equal(fenceDisplayScope(scope,src,[b]),null);
 assert.equal(fenceDisplayScope([11,8,22,22],src,[]),null);assert.deepEqual(fenceDisplayScope(scope,src,[[0,0,1,1]]),scope);
});

test('two actual Fo04 adjacent source rows share gap midpoint, true overlap does not qualify',()=>{
 const a={scope:[292.38,45.5,314.5,146.5],source:[293.28,46.5,313.08,145.4064]},b={scope:[313.98,46.5,336,145],source:[314.88,47.994,334.68,143.9826]};
 assert.deepEqual(fenceJointDisplayScopes([a,b]),[[292.38,45.5,313.98,146.5],b.scope]);
 assert.deepEqual(fenceJointDisplayScopes([b,a]),[b.scope,[292.38,45.5,313.98,146.5]]);
 assert.equal(fenceJointDisplayScopes([a,{...b,source:[313,47.994,334.68,143.9826],scope:[312,46.5,336,145]}]),null);
 assert.equal(fenceJointDisplayScopes([a,{...b,source:[313.08,47.994,334.68,143.9826],scope:[312,46.5,336,145]}]),null);
});

import test from 'node:test';import assert from 'node:assert/strict';import * as r from '../src/pdf-image-bounds.mjs';
const ops={save:1,restore:2,transform:3,paintImageXObject:4};
const op=(name,matrix)=>({fnArray:[1,3,4,2],argsArray:[[],matrix,[name,400,200],[]]});
test('rotated embedded source tile maps its four corners without using an operation index as proof',()=>{
 const [a]=r.namedOrthogonalRasterPlacements(op('one',[0,100,-20,0,50,40]),ops);
 const tile=r.normalizedEmbeddedRasterTile(a,[32,50,40,100]);
 assert.deepEqual(tile.map(x=>Math.round(x*100)),[10,10,60,50]);
 const [shifted]=r.namedOrthogonalRasterPlacements(op('other',[0,100,-20,0,62,40]),ops);
 assert.ok(r.sameEmbeddedImagePlacement(a,{...a,name:'renumbered',operatorIndex:99}));
 assert.equal(r.sameEmbeddedImagePlacement(a,shifted),false);
});
test('skew or reflection, crossing outside the stored source tile, raw operator coincidence fail closed',()=>{
 assert.equal(r.namedOrthogonalRasterPlacements(op('x',[1,100,-20,0,50,40]),ops).length,0);
 assert.equal(r.namedOrthogonalRasterPlacements(op('x',[0,100,20,0,30,40]),ops).length,0);
 const [a]=r.namedOrthogonalRasterPlacements(op('x',[0,100,-20,0,50,40]),ops);
 assert.equal(r.normalizedEmbeddedRasterTile(a,[27,50,40,100]),null);
 const [b]=r.namedOrthogonalRasterPlacements(op('x',[0,101,-20,0,50,40]),ops);
 assert.equal(r.sameEmbeddedImagePlacement(a,b),false);
});
test('live same-dimension tile is rebound by matrix, not the parsed index',()=>{
 const parsed=op('parsed',[0,100,-20,0,50,40]),[claim]=r.namedOrthogonalRasterPlacements(parsed,ops);
 const live={fnArray:[99,...parsed.fnArray],argsArray:[[],...parsed.argsArray]};
 live.argsArray[3]=['rendering-object',400,200];
 const active=r.embeddedRasterOmission(claim,ops);
 assert.equal(active.filter(2,live),true);assert.equal(active.filter(3,live),false);
 assert.deepEqual(active.selected()?.name,'rendering-object');
 assert.equal(active.filter(3,live),true,'each render may omit exactly once');
 assert.equal(active.selected(),null,'duplicate actual omission must invalidate proof');
 const twin={fnArray:[...parsed.fnArray,...parsed.fnArray],argsArray:[...parsed.argsArray,...parsed.argsArray]};
 const ambiguous=r.embeddedRasterOmission(claim,ops);
 assert.equal(ambiguous.filter(2,twin),true);assert.equal(ambiguous.filter(6,twin),true);
 assert.equal(ambiguous.selected(),null);
});
test('carried tile follows all four exact asset corners even when renderer geometry shifts and rescales',()=>{
 const [a]=r.namedOrthogonalRasterPlacements(op('a',[0,100,-20,0,50,40]),ops);
 const [b]=r.namedOrthogonalRasterPlacements(op('b',[0,105,-22,0,75,68]),ops);
 const from={...a,digest:'a'.repeat(64)},to={...b,digest:from.digest},box=[32,50,40,100];
 assert.deepEqual(r.carryEmbeddedPaintWindow(from,to,box)?.map(v=>Math.round(v*10)),[552,785,640,1310]);
 assert.equal(r.carryEmbeddedPaintWindow(from,{...to,digest:'b'.repeat(64)},box),null);
 assert.equal(r.carryEmbeddedPaintWindow(from,to,[25,50,40,100]),null);
});

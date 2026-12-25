// Actual public source-only geometry, not evidence of runtime paint or Save.
// The existing fixed corpus proof invokes this after verifying the exact PDF.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {rotatedNativeFrame,rotatedNativeAdjacentGlyphCandidate,sameRotatedAdjacentGlyph} from '../src/rotated-native-frame.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const rows=[
 [2,3,'0e1637f032b1ffc7b9a4fd33fcbb1d5134c1fd4eaef74fe896a1ed9217c48a8f',87,89,11],
 [3,9,'07e13c07e11187a614f65cbb7366b24ef1610e0c21ea73c78112f0cc2bcf2c02',216,219,14],
 [4,7,'db709dbd299db08f60a8a5dfb06e4be2f01903776d391b25e97b26ec933b0ebd',143,146,12],
 [5,4,'0e1637f032b1ffc7b9a4fd33fcbb1d5134c1fd4eaef74fe896a1ed9217c48a8f',115,118,null],
 [6,5,'e60b32b5473c71bc6ada4a18f98b8b80305d5b678ff33bc8de3e7ee487a2f559',126,128,10],
 [8,6,'2ddad457bb1cdfb35498b119d031ac9c54c9a6704137b6570269cdd6cc684e5d',136,139,10],
 [10,5,'d2133c58b46ec6e0606449bc118f133d800e15e42fcfc5ee1d6d3c1ff691bfb6',125,129,13],
 [11,13,'28ff2a1ad19e04856853d691b3ed465137ef4cee8275b48432f3f4744d2e9870',250,254,17],
];
export async function verifyRotatedAdjacentGlyphSource(d,OPS){
 let positive=0,negative=0;
 for(const [p,ordinal,sourceSHA,previous,selected,unbound] of [...rows,[7,null,null,null,null,6]]){
  const pg=await d.getPage(p),raw=await pg.getTextContent(),viewport=pg.getViewport({scale:2.7}),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:viewport,p,OPS});
  assert.equal(pg.rotate,90);assert.deepEqual(pg.view,[0,0,612,792]);
  if(unbound!==null){
   const u=section.units[unbound-1];
   assert.equal(H(u.orig),'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb');
   assert.equal(rotatedNativeAdjacentGlyphCandidate(u.orig,raw.items,list,OPS,viewport,90),null);negative++;
  }
  if(ordinal===null)continue;
  const u=section.units[ordinal-1];assert.equal(H(u.orig),sourceSHA);assert.equal(u.orig,u.text);assert.equal(u.boxes.length,1);
  assert.equal(rotatedNativeFrame(u.orig,raw.items,list,OPS,viewport,90),null,'old exact geometry guard holds');
  const f=rotatedNativeAdjacentGlyphCandidate(u.orig,raw.items,list,OPS,viewport,90);
  assert.equal(f?.adjacentGlyph,previous);assert.equal(f?.only,selected);assert.equal(f?.stateBound,true);assert.equal(f?.group,undefined);positive++;
  assert.equal(sameRotatedAdjacentGlyph(f,list,list,OPS),true);
  assert.equal(sameRotatedAdjacentGlyph(f,list,structuredClone(list),OPS),true);
  // Shift the predecessor along its line and compensate in the selected
  // Td. The selected geometry stays identical but predecessor custody fails.
  const shifted=list.argsArray.slice(),reset=previous-1;
  if(list.fnArray[reset]===OPS.setTextMatrix){
   const matrix=Array.from(shifted[reset][0]);matrix[4]+=matrix[0];matrix[5]+=matrix[1];shifted[reset]=[matrix];
  }else{
   assert.equal(list.fnArray[reset],OPS.moveText);shifted[reset]=[shifted[reset][0]+1,shifted[reset][1]];
  }
  shifted[selected-1]=[shifted[selected-1][0]-1,shifted[selected-1][1]];
  const drift={...list,argsArray:shifted},same=rotatedNativeAdjacentGlyphCandidate(u.orig,raw.items,drift,OPS,viewport,90);
  assert.deepEqual(same,f);assert.equal(sameRotatedAdjacentGlyph(f,list,drift,OPS),false);negative++;

  const owner=raw.items.find(i=>i.str?.trim()===u.orig),mutated=list.argsArray.slice();
  mutated[previous]=[[{...mutated[previous][0][0],isSpace:true}]];
  for(const [items,ops] of [[raw.items,{...list,argsArray:mutated}],[[...raw.items,owner],list]]){
   assert.equal(rotatedNativeAdjacentGlyphCandidate(u.orig,items,ops,OPS,viewport,90),null);negative++;
  }
 }
 assert.equal(positive,8);assert.equal(negative,32);
 return {positive,negative,physicalWitness:false,placementAuthority:false};
}

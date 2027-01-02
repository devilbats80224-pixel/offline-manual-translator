import test from 'node:test';
import assert from 'node:assert/strict';
import {exactOrdinaryReadingLineTokens as split,expandOrdinaryReadingSpace,nearestOrdinaryVacantBox} from '../src/ordinary-exact-recovered-visual.mjs';
test('ordinary natural fit does not fracture printed product/model identifiers',()=>{
 const source='b. 打開產品包裝，將 HT4754 UltraSOLV 無塵清潔海綿、HT4536D-10-1 及 HT4580D-10-1 放進裝有去離子水的桶中。',tokens=split(source);
 assert.equal(tokens.join(''),source);
 for(const identifier of ['HT4754','UltraSOLV','HT4536D-10-1','HT4580D-10-1'])assert.ok(tokens.includes(identifier));
 const other='晶圓 AMAT PVD TxZ 3-4 inches 65°C MiraWIPE®';
 assert.equal(split(other).join(''),other);
 for(const identifier of ['AMAT','PVD','TxZ','3-4','MiraWIPE®'])assert.ok(split(other).includes(identifier));
});

test('ordinary target can expand beyond original width and height into nearest actual free space, not across another owner',()=>{
 const initial=[5,4,8,6],foreign=(x,y)=>x===9||y===7;
 const q=expandOrdinaryReadingSpace({initial,width:20,height:14,wantedWidth:10,wantedHeight:w=>Math.ceil(20/w),writable:(x,y)=>!foreign(x,y)});
 assert.deepEqual(q,[0,4,9,7]); // full left and one right vacancy, not the foreign column
 const down=expandOrdinaryReadingSpace({initial,width:20,height:14,wantedWidth:3,wantedHeight:7,writable:(x,y)=>!foreign(x,y)});
 assert.deepEqual(down,[5,0,8,7]); // up instead of crossing the lower foreign row
 assert.deepEqual(expandOrdinaryReadingSpace({initial,width:20,height:14,wantedWidth:30,wantedHeight:30,writable:()=>false}),initial);
});

test('photo caption uses nearest real vacancy at its measured dimensions, not a fixed offset',()=>{
 const source=[3,3,6,5],width=10,height=8,writable=(x,y)=>x>=6&&y>=2&&y<7;
 assert.deepEqual(nearestOrdinaryVacantBox({source,width,height,boxWidth:3,boxHeight:2,writable}),[6,3,9,5]);
 assert.equal(nearestOrdinaryVacantBox({source,width,height,boxWidth:5,boxHeight:2,writable}),null);
});

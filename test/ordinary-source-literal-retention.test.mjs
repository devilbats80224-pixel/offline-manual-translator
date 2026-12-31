import test from 'node:test';
import assert from 'node:assert/strict';
import {preserveUntranslatedSourceTiles} from '../src/ordinary-source-literal-retention.mjs';
const units=[
 {orig:'RIT',tr:'RIT',boxes:[{x:10,y:90,h:10,w:15}]},
 {orig:'Chamber A pump down',tr:'腔室 A 抽真空',boxes:[{x:30,y:60,h:10,w:70}]},
 {orig:'RIT SMFL',tr:'RIT SMFL',boxes:[{x:10,y:20,h:8,w:28}]},
 {orig:'English pending',tr:'',boxes:[{x:30,y:40,h:9,w:45}]}
];
const toBox=([x,y,r,t])=>[x,100-t,r,100-y];
const rows=units.map((u,rowId)=>({rowId,source:u.orig,boxes:u.boxes.map(b=>toBox([b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h]))}));
const rawItems=[
 {str:'RIT',transform:[10,0,0,10,10,90],width:15,height:10},
 {str:'6.8',transform:[10,0,0,10,10,60],width:14,height:10},
 {str:'Chamber A pump down',transform:[10,0,0,10,30,60],width:70,height:10},
 {str:'RIT SMFL',transform:[8,0,0,8,10,20],width:28,height:8},
 {str:'6.7',transform:[10,0,0,10,10,30],width:14,height:10},
];
const owners={rows:[{indices:[0]},{indices:[2]},{indices:[3]},{indices:[]}]};
test('retain independently unchanged source literals and a separated unowned heading number without repainting the translated body',()=>{
 const calls=[],before={width:130,height:100},target={canvas:{width:130,height:100},drawImage:(...a)=>calls.push(a)};
 const result=preserveUntranslatedSourceTiles({units,rows,rawItems,owners,physical:toBox,before,target,protectedBoxes:[[30,30,99,42]],current:()=>true});
 assert.equal(result.restored,3);
 assert.equal(calls.length,3);
 assert.ok(calls.every(c=>c[0]===before&&c[2]===c[6]));
 const held=preserveUntranslatedSourceTiles({units,rows,rawItems,owners,physical:toBox,before,target,protectedBoxes:[[0,0,130,100]],current:()=>true});
 assert.equal(held.restored,0);
 assert.equal(preserveUntranslatedSourceTiles({units,rows,rawItems,owners,physical:toBox,before,target,protectedBoxes:[],current:()=>false}).restored,0);
});

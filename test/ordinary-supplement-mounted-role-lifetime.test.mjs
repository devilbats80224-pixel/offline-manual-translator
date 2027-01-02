import test from 'node:test';
import assert from 'node:assert/strict';
import {sealMountedOrdinaryGroupCurrent} from '../src/ordinary-recovered-group-preview.mjs';
test('accepted atomic supplemental owner remains current after normal temporary role parser close',()=>{
 let live=true,source=true,pixels=true,logical=true,current=true;
 const input={supplement:true,current:()=>current,logicalCurrent:()=>logical,roleCurrent:()=>live,roleVerified:true,sourceCurrent:()=>source,pixelsCurrent:()=>pixels};
 const held=sealMountedOrdinaryGroupCurrent(input);
 assert.ok(held());live=false;
 // Old mounted guard depended directly on the parser-only role capability.
 assert.equal(input.roleCurrent(),false);assert.ok(held());
 for(const field of ['sourceCurrent','pixelsCurrent','logicalCurrent','current']){
  const bad=sealMountedOrdinaryGroupCurrent({...input,[field]:()=>false});assert.equal(bad(),false);
 }
 const legacy=sealMountedOrdinaryGroupCurrent({...input,supplement:false});assert.equal(legacy(),false);
 assert.equal(sealMountedOrdinaryGroupCurrent({...input,roleVerified:false}),null);
 source=false;assert.equal(held(),false);source=true;assert.equal(held(),false);
});

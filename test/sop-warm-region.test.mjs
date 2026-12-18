import test from 'node:test';
import assert from 'node:assert/strict';
import {createSopWarmRegion} from '../src/sop-warm-region.mjs';
const digest='1'.repeat(64),id='3'.repeat(32),revision='direct-v1';
const packet={digest,id,revision,type:'sop:canonical-region:v1',request:'a'.repeat(32),page:2,rect:{x:.1,y:.1,w:.4,h:.4}};
function fixture(){
 const row={rowId:1,source:'Cotton swab',boxes:[[20,20,35,30]]};
 return {digest,revision,native:{page:2,width:100,height:100,rows:[row],placements:[{...row,translation:'棉花棒'}]},approves:u=>u.rowId===1&&u.source==='Cotton swab'};
}
test('approved exact placement only, deny replay',async()=>{
 const frame=fixture();let called=0;
 const receive=createSopWarmRegion({digest,revision,id,current:()=>frame,clip:async(f,r,boxes)=>{
  called++;assert.equal(f,frame);assert.deepEqual(r,packet.rect);assert.deepEqual(boxes,[[20,20,35,30]]);
  return new Blob(['shape seam'],{type:'image/png'});
 }});
 assert.equal((await receive(packet)).state,'verified-region-render');
 assert.equal(await receive(packet),null);assert.equal(called,1);
});
test('wrong digest/session/revision, forged proof, page, geometry, unverified guard',async()=>{
 let frame=fixture();
 const receive=createSopWarmRegion({digest,revision,id,current:()=>frame,clip:async()=>assert.fail('unsafe crop')});
 for(const patch of [{digest:'4'.repeat(64)},{id:'2'.repeat(32)},{revision:'bad'},{rect:{...packet.rect,x:2}},{proof:'forged'}])assert.equal(await receive({...packet,...patch}),null);
 assert.equal((await receive({...packet,page:1})).state,'canonical-unavailable');
 assert.equal((await receive({...packet,request:'b'.repeat(32),rect:{x:.22,y:.22,w:.07,h:.06}})).state,'canonical-unavailable');
 frame.approves=()=>false;
 assert.equal((await receive({...packet,request:'c'.repeat(32)})).state,'canonical-unavailable');
 frame=null;
 assert.equal((await receive({...packet,request:'d'.repeat(32)})).state,'canonical-unavailable');
});
test('in-flight invalidation refuses result',async()=>{
 let frame=fixture();
 const receive=createSopWarmRegion({digest,revision,id,current:()=>frame,clip:async()=>{frame=null;return new Blob(['stub'],{type:'image/png'});}});
 assert.equal((await receive(packet)).state,'canonical-unavailable');
});

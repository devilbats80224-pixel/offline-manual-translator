import test from 'node:test';
import assert from 'node:assert/strict';

test('unified scoped planner keeps every upright page when a rotated page is also present',async()=>{
 const {planScopedSavePages}=await import('../src/pdf-native-scoped-layout.mjs');
 const original='Fig 6: Dampened 280 grit diamond ScrubPAD',tr='圖 6：已沾濕的 280 grit 鑽石研磨墊（diamond ScrubPAD）。';
 const sections=Array.from({length:6},(_,i)=>({p:i+1,view:{rotation:i===2?90:0,viewBox:[0,0,440,720]},units:[{orig:original,tr,boxes:[{x:20,y:80,w:250,h:10}]}]}));
 assert.deepEqual(planScopedSavePages(sections),[]);
 assert.deepEqual(planScopedSavePages(sections,undefined,{allPages:true}).map(p=>p.pageNumber),[1,2,4,5,6]);
 const many=[{...sections[0],units:Array.from({length:5},(_,i)=>({...sections[0].units[0],boxes:[{x:20,y:80+i*15,w:250,h:10}]}))}];
 assert.deepEqual(planScopedSavePages(many),[]);assert.equal(planScopedSavePages(many,undefined,{allPages:true})[0].rows.length,5);
});

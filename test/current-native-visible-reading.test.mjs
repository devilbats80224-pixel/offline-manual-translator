import test from 'node:test';import assert from 'node:assert/strict';import {nativeVisibleReading,exactCurrentNativeMemberReplacement} from './current-native-visible-reading.mjs';
test('current native exact target can move/wrap and has no arbitrary point/box/zoom gate',()=>{
 const view=[0,0,612,792],item=(str,x,y,h=5,w=20)=>({str,transform:[h,0,0,h,x,y],width:w,height:h});
 assert.equal(nativeVisibleReading([item('晶圓',400,300),item('匣',420,289,4)],'晶圓匣',view),1);
 assert.equal(nativeVisibleReading([item('晶圓匣',70,100,13)],'晶圓匣',view),1);
 assert.equal(nativeVisibleReading([item('晶圓',400,300),item('錯字',420,289,4)],'晶圓匣',view),0);
 assert.equal(nativeVisibleReading([item('晶圓匣',700,100)],'晶圓匣',view),0);
 assert.equal(nativeVisibleReading([item('晶圓匣',70,100,0)],'晶圓匣',view),0);
 assert.equal(nativeVisibleReading([item('晶圓匣',70,100),item('晶圓匣',100,100)],'晶圓匣',view),2);
});

test('exact member replacement follows complete visible target, not prior line or anchor',()=>{
 const view=[0,0,612,792],item=(str,x,y,h=5,w=20)=>({str,transform:[h,0,0,h,x,y],width:w,height:h}),rows=[{original:'Unload reticle',localized:'卸下光罩'},{original:'Close panel',localized:'關閉面板'}];
 const actual=[item('卸下',400,300),item('光罩',400,285,4),item('關閉面板',70,100,8)];
 assert.equal(exactCurrentNativeMemberReplacement(actual,rows,view),true);
 assert.equal(exactCurrentNativeMemberReplacement([...actual,item('Unload reticle',70,100)],rows,view),false);
 assert.equal(exactCurrentNativeMemberReplacement(actual.slice(0,2),rows,view),false);
 assert.equal(exactCurrentNativeMemberReplacement([...actual,item('卸下光罩',70,100)],rows,view),false);
});

import test from 'node:test';import assert from 'node:assert/strict';import {nativeVisibleReading} from './current-native-visible-reading.mjs';
test('current native exact target can move/wrap and has no arbitrary point/box/zoom gate',()=>{
 const view=[0,0,612,792],item=(str,x,y,h=5,w=20)=>({str,transform:[h,0,0,h,x,y],width:w,height:h});
 assert.equal(nativeVisibleReading([item('晶圓',400,300),item('匣',420,289,4)],'晶圓匣',view),1);
 assert.equal(nativeVisibleReading([item('晶圓匣',70,100,13)],'晶圓匣',view),1);
 assert.equal(nativeVisibleReading([item('晶圓',400,300),item('錯字',420,289,4)],'晶圓匣',view),0);
 assert.equal(nativeVisibleReading([item('晶圓匣',700,100)],'晶圓匣',view),0);
 assert.equal(nativeVisibleReading([item('晶圓匣',70,100,0)],'晶圓匣',view),0);
 assert.equal(nativeVisibleReading([item('晶圓匣',70,100),item('晶圓匣',100,100)],'晶圓匣',view),2);
});

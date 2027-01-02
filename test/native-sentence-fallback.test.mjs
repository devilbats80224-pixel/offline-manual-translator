import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createNativeSentenceFallback} from '../src/native-sentence-fallback.mjs';
const query='The layer is 30 nm thick on part AB-995.';
const success='零件 AB-995 上的薄膜厚度為 30 nm。';
const deps=(extra={})=>({isDesktopChrome:()=>true,isActivated:()=>true,capability:()=>({
 availability:async()=> 'downloadable',create:async()=>({translate:async()=>success,destroy(){}}),
}),...extra});
const failed={untranslated:true};
test('a separately activated Chrome-native pack can locally recover private failed text',async()=>{
 let prepares=0,calls=0;
 const native=createNativeSentenceFallback(deps({capability:()=>({availability:async()=> 'downloadable',create:async()=>{
  prepares++;return {translate:async text=>{calls++;assert.equal(text,query);return success;},destroy(){}};
 }})}));
 assert.equal(await native.translate(query,failed),null);assert.equal(prepares,0);
 assert.equal(await native.enable(),true);assert.equal(prepares,1);
 assert.equal(await native.translate(query,failed),success);assert.equal(calls,1);
 assert.equal(await native.translate(query,{untranslated:false}),null);
 assert.equal(await native.translate('Do not raise the actuator.',failed),null);
 native.disable();assert.equal(await native.translate(query,failed),null);
});
test('iPhone/unsupported, no user activation, pack error and missing/altered units fail closed',async()=>{
 for(const extra of [
  {isDesktopChrome:()=>false,capability:()=>assert.fail('iPhone must not query or download')},
  {isActivated:()=>false,capability:()=>assert.fail('no activation must not query or download')},
  {capability:()=>({availability:async()=> 'unavailable',create:async()=>assert.fail('unsupported must not download')})},
  {capability:()=>({availability:async()=> 'downloadable',create:async()=>{throw Error('download denied');}})},
 ])assert.equal(await createNativeSentenceFallback(deps(extra)).enable(),false);
 for(const translate of [async()=>success.replace('nm','mm'),async()=>'',async()=>{throw Error('device unavailable');}]){
  const n=createNativeSentenceFallback(deps({capability:()=>({availability:async()=> 'available',create:async()=>({translate})})}));
  assert.equal(await n.enable(),true);assert.equal(await n.translate(query,failed),null);
 }
});

test('independent local translator does not stop at an unrelated count of completed source rows',async()=>{
 let calls=0;
 const native=createNativeSentenceFallback(deps({capability:()=>({availability:async()=> 'available',create:async()=>({translate:async source=>{
  calls++;const id=source.match(/AB-\d+/u)[0];return '零件 '+id+' 上的薄膜厚度為 30 nm。';
 }})})}));
 assert.equal(await native.enable(),true);
 for(let n=100;n<115;n++){
  const source='The layer is 30 nm thick on part AB-'+n+'.';
  assert.equal(await native.translate(source,failed),'零件 AB-'+n+' 上的薄膜厚度為 30 nm。');
 }
 assert.equal(calls,15);
});

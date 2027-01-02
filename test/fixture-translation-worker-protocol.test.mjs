import test from 'node:test';import assert from 'node:assert/strict';
import {fixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import {resolveTrainedMozillaResult} from '../src/trained-mozilla-product-authority.mjs';
test('synthetic provider emits the real distinct legacy and native result envelopes, including vectors',()=>{
 const source='A small blue marker sits beside a blank card.',target='unverified word sequence',read=s=>{assert.equal(s,source);return target;};
 const native={type:'translate',text:source,nativeScope:null};
 assert.throws(()=>resolveTrainedMozillaResult(source,target,null),/unavailable/,'old bare string is not accepted by native model authority');
 assert.equal(resolveTrainedMozillaResult(source,fixtureTranslationReply(native,read).value,null),target);
 assert.deepEqual(fixtureTranslationReply({type:'translate',text:source},read),{handled:true,value:target});
 const batch={type:'translate-batch',sources:[source,source],nativeScopes:[null,null]};assert.deepEqual(fixtureTranslationReply(batch,read).value.map(r=>resolveTrainedMozillaResult(source,r,null)),[target,target]);
 assert.deepEqual(fixtureTranslationReply({type:'translate-batch',sources:[source]},read).value,[{ok:true,target}]);
 assert.deepEqual(fixtureTranslationReply({type:'prepare'},read),{handled:true,value:true});assert.deepEqual(fixtureTranslationReply({type:'asset'},read),{handled:false});
});

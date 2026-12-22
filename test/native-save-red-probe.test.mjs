import {test} from 'node:test';
import assert from 'node:assert/strict';
import {shouldProbeNativeSave,preserveNativeSaveFailure} from './native-save-red-probe.mjs';

const exact={platform:'darwin',arch:'x64',hosted:true,isProbe:false,gate:'translated-text',supported:true,
 stats:{requests:1,matchedSource:1,reviewed:0,opaque:0},matchingPortSeen:true,reply:null,
 reopened:{translated:false,sourceRetained:true},requestToCloseMs:8967};
test('only the hosted x64 matched-request native timeout red starts a disposable probe',()=>{
 assert.equal(shouldProbeNativeSave(exact),true);
 for(const diff of [{platform:'linux'},{arch:'arm64'},{hosted:false},{isProbe:true},{gate:'reopen'},{supported:false},
  {matchingPortSeen:false},{reply:'other'},{requestToCloseMs:40},{stats:{...exact.stats,reviewed:1}},
  {stats:{...exact.stats,matchedSource:0}},{reopened:{translated:false,sourceRetained:false}}]){
  assert.equal(shouldProbeNativeSave({...exact,...diff}),false);
 }
});
test('successful, rejected and skipped probe always preserve the same baseline error',async()=>{
 const original=new Error('original synthetic baseline');
 let starts=0;
 for(const [eligible,broken] of [[true,false],[true,true],[false,false]]){
  await assert.rejects(preserveNativeSaveFailure(original,eligible,async()=>{
   starts++;
   if(broken)throw new Error('probe');
  }),error=>error===original);
 }
 assert.equal(starts,2);
});

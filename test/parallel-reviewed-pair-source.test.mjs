import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {pairSourceCgroupAncestors,pairSourceRealRootMount,pairSourceParallelAdmission,startReviewedPairSourceChild} from './parallel-reviewed-pair-source.mjs';

const env={CI:'true',GITHUB_ACTIONS:'true',NATIVE_LOGICAL_ROLE_HOSTED_PHYSICAL:'1'};
const adequate={os:'linux',cores:4,free:8*1024**3,cpuMax:'max 100000',memoryMax:'max',memoryHigh:'max',memoryCurrent:'0'};
test('parallel source is hosted-only and requires conservative known capacity',()=>{
 assert.equal(pairSourceParallelAdmission(env,adequate),true);
 assert.deepEqual(pairSourceCgroupAncestors('0::/system.slice/runner.service\n'),['/sys/fs/cgroup','/sys/fs/cgroup/system.slice','/sys/fs/cgroup/system.slice/runner.service']);
 assert.deepEqual(pairSourceCgroupAncestors('0::/\n'),['/sys/fs/cgroup']);
 const mount='41 32 0:34 / /sys/fs/cgroup rw,nosuid,nodev - cgroup2 cgroup rw';
 assert.equal(pairSourceRealRootMount(mount,'cpu memory io'),true);
 assert.equal(pairSourceRealRootMount(mount.replace('0:34 / ','0:34 /delegated '),'cpu memory io'),false);
 assert.equal(pairSourceRealRootMount(mount,'memory io'),false);assert.equal(pairSourceRealRootMount(mount+'\n'+mount,'cpu memory'),false);
 for(const text of ['0::/../foreign\n','0::/system.slice/../../other\n','1:cpu:/\n','0::/x\n1:cpu:/\n','0:://x\n'])assert.equal(pairSourceCgroupAncestors(text),null);
 for(const changed of [{CI:'false'},{GITHUB_ACTIONS:'false'},{NATIVE_LOGICAL_ROLE_HOSTED_PHYSICAL:'0'}])assert.equal(pairSourceParallelAdmission({...env,...changed},adequate),false);
 for(const changed of [{cores:3},{free:5*1024**3},{cpuMax:'200000 100000'},{cpuMax:''},{memoryMax:'6442450944',memoryCurrent:'1024'},{memoryCurrent:'unknown'},{memoryHigh:'6442450944',memoryCurrent:'1'},{os:'darwin'}])assert.equal(pairSourceParallelAdmission(env,{...adequate,...changed}),false);
});
const partialReceipt={sourcePages:373,hashOnlyRecords:1941,approvedCompleteHits:26,actualLookups:1960,held:7,negatives:14,novel:1,reviewedWholeParagraphs:{groups:10},automaticStore:false,paintAuthority:false};
// Synthetic complete child contract, not a claimed actual corpus split.
const receipt={...partialReceipt,historicalContextualBackfill:1,actualLookups:1950,exactSourceOnlyHits:10,exactSourceOnlyBulk:3,exactSourceOnlyResidual:2,exactSourceOnlyRevised:1,approvedCompleteHits:24,approvedSourceOnlyHits:2,approvedCompleteModeHits:{ordinary:26,sop:26},committedContextRows:2,oldPlacementHeld:1,commitNegatives:6,fallbackCommitObserved:1,reloadedLookup:2,
 fallbackHits:147,fallbackModes:{ordinary:147,sop:147},fallbackNegative:4,reviewedConflictContextHits:0,resolvedRpsContext:{owners:3,provider:0,wrongScopeNegatives:9,contextNegatives:6,genuineConflict:1},
 reviewedWholeParagraphs:{groups:10,members:13,legacyMembers:22,archivePages:7,retainedNativeGroups:1,provider:0,negatives:8,route:'current-source-reviewed-archive',sourceOnly:true,paintAuthority:false,automaticStore:false},
 modeHits:{ordinary:3,sop:3},bulkHits:299,bulkModeHits:{ordinary:2,sop:2},residualHits:242,residualModeHits:{ordinary:4,sop:4},
 occurrenceHits:62,occurrenceModeHits:{ordinary:4,sop:4},closedHits:83,closedModeHits:{ordinary:5,sop:5},recoveryHits:2,recoveryModeHits:{ordinary:1,sop:1},
 equipmentHits:27,equipmentModeHits:{ordinary:2,sop:2},navigationHits:41,navigationModeHits:{ordinary:5,sop:5},finalFiniteHits:6,finalFiniteModeHits:{ordinary:3,sop:3},
 contextualLabelHits:14,contextualLabelModeHits:{ordinary:8,sop:8}};
function realChild(code){
 let child,started;
 const start=new Promise(resolve=>{started=resolve;});
 return {start,get child(){return child;},spawnImpl(executable,args,opts){
  assert.equal(executable,process.execPath);assert.equal(args.length,2);assert.match(args[0],/reviewed-pair-app-public-fixture\.mjs$/u);assert.equal(args[1],'invented-source-root');assert.equal(opts.shell,false);
  child=spawn(executable,['-e',code],opts);child.stdout.once('data',()=>started());return child;
 }};
}
test('real child and independent parent work overlap, exact receipt awaited once',async()=>{
 const c=realChild('console.log("started");setTimeout(()=>console.log('+JSON.stringify(JSON.stringify(receipt))+'),120);'),logs=[];
 const job=startReviewedPairSourceChild('invented-source-root',{spawnImpl:c.spawnImpl,installSignals:false,writeLog:s=>logs.push(s)});
 try{
  await c.start;assert.equal(c.child.exitCode,null);let parentWork=0;for(let i=0;i<20;i++)parentWork++;assert.equal(parentWork,20);
  assert.deepEqual(await job.finish(),receipt);assert.deepEqual(logs,['started\n']);assert.equal(c.child.exitCode,0);await assert.rejects(job.finish(),/already consumed/u);
 }finally{await job.close();}
});
test('nonzero, missing or incomplete child receipt can never qualify',async()=>{
 for(const code of ['console.log('+JSON.stringify(JSON.stringify(receipt))+');process.exitCode=2','console.log("not a receipt")','console.log("{}")']){
  const c=realChild(code),job=startReviewedPairSourceChild('invented-source-root',{spawnImpl:c.spawnImpl,installSignals:false,writeLog:()=>{}});
  try{await assert.rejects(job.finish(),/required reviewed-pair source/u);}finally{await job.close();}
  assert.notEqual(c.child.exitCode,null);
 }
});
test('successful child exit cannot qualify a partial or altered full witness receipt',async()=>{
 const {commitNegatives,...missing}=receipt;
 const invalid=[partialReceipt,missing,{...receipt,unverified:true},{...receipt,bulkHits:301},{...receipt,exactSourceOnlyHits:9},{...receipt,approvedSourceOnlyHits:1},{...receipt,exactSourceOnlyRevised:11},{...receipt,reviewedConflictContextHits:3},{...receipt,resolvedRpsContext:{...receipt.resolvedRpsContext,provider:1}},{...receipt,approvedCompleteModeHits:{ordinary:26}},{...receipt,fallbackModes:{ordinary:147,sop:'147'}},{...receipt,reviewedWholeParagraphs:{...receipt.reviewedWholeParagraphs,provider:1}},{...receipt,reviewedWholeParagraphs:{...receipt.reviewedWholeParagraphs,automaticStore:true}},{...receipt,reviewedWholeParagraphs:{...receipt.reviewedWholeParagraphs,route:'old-fragmented-route'}}];
 for(const value of invalid){
  const c=realChild('console.log('+JSON.stringify(JSON.stringify(value))+')'),job=startReviewedPairSourceChild('invented-source-root',{spawnImpl:c.spawnImpl,installSignals:false,writeLog:()=>{}});
  try{await assert.rejects(job.finish(),/receipt incomplete/u);assert.equal(c.child.exitCode,0);}finally{await job.close();}
 }
});
test('parent failure closes only its running child and waits for exit',async()=>{
 const c=realChild('console.log("started");setInterval(()=>{},1000);'),job=startReviewedPairSourceChild('invented-source-root',{spawnImpl:c.spawnImpl,installSignals:false});
 try{await c.start;assert.equal(c.child.exitCode,null);throw Error('independent parent failure');}
 catch(e){assert.equal(e.message,'independent parent failure');}
 finally{await job.close();}
 assert.equal(c.child.signalCode,'SIGTERM');await assert.rejects(job.finish(),/failed/u);await job.close();
});


test('actual parent launches before independent work, preserves serial call, and awaits both before success',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('./public-technical-phrase-fixtures.mjs',import.meta.url),'utf8');
 const start=source.indexOf('const pairSourceChild=hostedPairSourceParallelReady()?startReviewedPairSourceChild(root):null;');
 const first=source.indexOf('console.log(JSON.stringify({deterministicProtectedSource:');
 const serial=source.indexOf('if(!pairSourceChild)console.log(JSON.stringify({reviewedPairAppSource:await verifyReviewedPairAppPublicFixture(root)}));');
 const last=source.indexOf('assert.equal(sharedPmRecommendations,2);');
 const joined=source.indexOf('if(pairSourceChild)console.log(JSON.stringify({reviewedPairAppSource:await pairSourceChild.finish()}));');
 const success=source.indexOf("console.log(JSON.stringify({scope:'actual fixed public native originals",joined);
 const cleanup=source.indexOf('}finally{await pairSourceChild?.close();}',success);
 assert.ok(start>=0&&first>start&&serial>first&&last>serial&&joined>last&&success>joined&&cleanup>success);
 assert.match(source.slice(start,first),/;\s*try\{/u);
});

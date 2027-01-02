// Exact exhaustive partition of the same direct test/*.test.mjs scope as
// npm test. No name pattern, exclusions, history-dependent weights or skips.
import {readdirSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {availableParallelism} from 'node:os';
import assert from 'node:assert/strict';
const regularShardIds=Object.freeze([0,1,2,3,4,5,6,7]);
// R23/R24 independently terminated the same hosted runner immediately after
// case 186 inside this real package-recipe fixture. Isolate that actual
// workload on its own VM; do not omit it or change any other assignment.
const isolatedRecipeFile='test/maintenance-history-recipe.test.mjs';
// R25 shard0 still shut down after 55 of 133 assigned files were reported.
// Its exact TAP durations attributed 44.294 of the observed 75.241 test
// seconds to the single core catalogue decode. Isolate that measured source
// workload, and balance only its former shard's other files across two VMs.
const isolatedCatalogueFile='test/core-catalogue-decode.test.mjs';
export const shardIds=Object.freeze([...regularShardIds,8,9,10]);
export function unitShardPlan(root){
 const paths=readdirSync(join(root,'test'),{withFileTypes:true})
  .filter(x=>!x.name.startsWith('.')&&x.name.endsWith('.test.mjs'))
  .map(x=>'test/'+x.name).sort();
 assert.ok(paths.length>=shardIds.length,'Every shard must have actual unit files');
 assert.ok(paths.includes(isolatedRecipeFile),'The measured package-recipe unit must be included');
 const shards=regularShardIds.map(id=>paths.filter((p,i)=>p!==isolatedRecipeFile&&i%regularShardIds.length===id));
 assert.ok(paths.includes(isolatedCatalogueFile),'The measured core catalogue unit must be included');
 for(let i=0;i<shards.length;i++)shards[i]=shards[i].filter(p=>p!==isolatedCatalogueFile);
 const remaining=shards[0];
 shards[0]=remaining.filter((_,i)=>i%2===0);
 shards.push([isolatedRecipeFile],[isolatedCatalogueFile],remaining.filter((_,i)=>i%2===1));
 assert.ok(shards.every(files=>files.length),'Every shard must have actual unit files');
 assert.deepEqual(shards.flat().sort(),paths);
 assert.equal(new Set(shards.flat()).size,paths.length);
 return shards;
}
const sha=x=>createHash('sha256').update(x).digest('hex');
// An existing native typography regression was observed reaching 6 GiB
// RSS in a real isolated local process. This is a measured conservative
// per-worker headroom estimate, not a file/test limit or claimed peak.
// Node's availableMemory observes process/container availability; all
// files still run even if only one worker fits. No fixed worker ceiling.
const observedHeavyWorkerBytes=6*1024**3;
export function unitWorkerConcurrency({cpu=availableParallelism(),availableBytes=process.availableMemory(),files}={}){
 assert.ok(Number.isSafeInteger(files)&&files>0,'No unit files to execute');
 const cores=Number.isSafeInteger(cpu)&&cpu>0?cpu:1;
 const memory=Number.isFinite(availableBytes)&&availableBytes>0?Math.max(1,Math.floor(availableBytes/observedHeavyWorkerBytes)):1;
 return Math.min(files,cores,memory);
}

const receipt=(plan,id,identity)=>({schema:'ubuntu-unit-shard-v1',...identity,id,manifestSHA:sha(JSON.stringify(plan.flat().sort())),files:plan[id],status:'success'});
export function executeUnitShard(root,id,identity,output){
 assert.ok(shardIds.includes(id),'Unknown unit shard');
 const plan=unitShardPlan(root),files=plan[id],cpu=availableParallelism(),availableBytes=process.availableMemory(),workers=unitWorkerConcurrency({cpu,availableBytes,files:files.length});
 console.log('Unit shard '+id+': '+files.length+' exact test files; available CPU='+cpu+', memory bytes='+availableBytes+', workers='+workers);
 // Native runner retains all assigned files, with resource-derived workers.
 const env={...process.env};delete env.NODE_TEST_CONTEXT;
 const observer=fileURLToPath(new URL('./unit-worker-observation.mjs',import.meta.url));
 const result=spawnSync(process.execPath,['--test','--test-concurrency='+workers,'--test-reporter=tap','--test-reporter-destination=stdout','--test-reporter='+observer,'--test-reporter-destination=stderr',...files],{cwd:root,stdio:'inherit',env});
 if(result.error)throw result.error;
 assert.equal(result.signal,null,'Unit shard interrupted by '+result.signal);
 assert.equal(result.status,0,'Unit shard failed; inspect first failing TAP case above');
 writeFileSync(output,JSON.stringify(receipt(plan,id,identity))+'\n',{flag:'wx'});
}
export function verifyUnitShardReceipts(root,artifactRoot,identity){
 const plan=unitShardPlan(root);
 const expected=shardIds.map(id=>'ubuntu-unit-shard-'+identity.attempt+'-'+id).sort();
 assert.deepEqual(readdirSync(artifactRoot).sort(),expected,'Missing or unexpected unit shard receipt');
 for(const id of shardIds){
  const dir=join(artifactRoot,'ubuntu-unit-shard-'+identity.attempt+'-'+id);
  assert.deepEqual(readdirSync(dir),['receipt.json'],'Missing or unexpected unit shard receipt file');
  assert.deepEqual(JSON.parse(readFileSync(join(dir,'receipt.json'),'utf8')),receipt(plan,id,identity),'Unit shard '+id+' exact source/run/coverage mismatch');
 }
 return {shards:shardIds.length,files:plan.flat().length,manifestSHA:sha(JSON.stringify(plan.flat().sort()))};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=process.cwd(),[command,a,b]=process.argv.slice(2);
 if(command==='plan'){assert.equal(a,undefined);console.log(JSON.stringify(unitShardPlan(root)));}
 else{
  const identity={checkout:process.env.GITHUB_SHA,run:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT};
  assert.match(identity.checkout??'',/^[a-f0-9]{40}$/);for(const k of ['run','attempt'])assert.match(identity[k]??'',/^[1-9][0-9]*$/);
  const git=spawnSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'});assert.equal(git.status,0);assert.equal(git.stdout.trim(),identity.checkout,'Exact current workflow checkout required');
  if(command==='run'){
   assert.match(a??'',/^(?:[0-9]|10)$/);assert.ok(b);mkdirSync(resolve(b,'..'),{recursive:true});executeUnitShard(root,Number(a),identity,b);
  }else if(command==='verify'){
   assert.ok(a);assert.equal(b,undefined);console.log(JSON.stringify(verifyUnitShardReceipts(root,a,identity)));
  }else throw Error('Unknown unit shard command');
 }
}

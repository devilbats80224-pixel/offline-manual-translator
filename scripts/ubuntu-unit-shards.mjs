// Exact exhaustive partition of the same direct test/*.test.mjs scope as
// npm test. No name pattern, exclusions, history-dependent weights or skips.
import {readdirSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
export const shardIds=Object.freeze([0,1,2,3,4,5,6,7]);
export function unitShardPlan(root){
 const paths=readdirSync(join(root,'test'),{withFileTypes:true})
  .filter(x=>!x.name.startsWith('.')&&x.name.endsWith('.test.mjs'))
  .map(x=>'test/'+x.name).sort();
 assert.ok(paths.length>=shardIds.length,'Every shard must have actual unit files');
 const shards=shardIds.map(id=>paths.filter((_,i)=>i%shardIds.length===id));
 assert.deepEqual(shards.flat().sort(),paths);
 assert.equal(new Set(shards.flat()).size,paths.length);
 return shards;
}
const sha=x=>createHash('sha256').update(x).digest('hex');
const receipt=(plan,id,identity)=>({schema:'ubuntu-unit-shard-v1',...identity,id,manifestSHA:sha(JSON.stringify(plan.flat().sort())),files:plan[id],status:'success'});
export function executeUnitShard(root,id,identity,output){
 assert.ok(shardIds.includes(id),'Unknown unit shard');
 const plan=unitShardPlan(root),files=plan[id];
 console.log('Unit shard '+id+': '+files.length+' exact test files');
 // Native runner retains existing test discovery/execution, with bounded
 // local workers; the independent hosted jobs provide coarse parallelism.
 const env={...process.env};delete env.NODE_TEST_CONTEXT;
 const result=spawnSync(process.execPath,['--test','--test-concurrency=2','--test-reporter=tap',...files],{cwd:root,stdio:'inherit',env});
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
   assert.match(a??'',/^[0-7]$/);assert.ok(b);mkdirSync(resolve(b,'..'),{recursive:true});executeUnitShard(root,Number(a),identity,b);
  }else if(command==='verify'){
   assert.ok(a);assert.equal(b,undefined);console.log(JSON.stringify(verifyUnitShardReceipts(root,a,identity)));
  }else throw Error('Unknown unit shard command');
 }
}

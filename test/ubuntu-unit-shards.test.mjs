import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {globSync,mkdtempSync,mkdirSync,writeFileSync,readFileSync,existsSync,renameSync,rmSync} from 'node:fs';
import {shardIds,unitShardPlan,executeUnitShard,verifyUnitShardReceipts,unitWorkerConcurrency} from '../scripts/ubuntu-unit-shards.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
test('all actual npm test files are assigned exactly once across every nonempty shard',()=>{
 const expected=globSync('test/*.test.mjs',{cwd:root}).sort();
 const plan=unitShardPlan(root);assert.deepEqual(plan[8],['test/maintenance-history-recipe.test.mjs']);assert.deepEqual(plan[9],['test/core-catalogue-decode.test.mjs']);assert.equal(plan.length,11);assert.ok(Math.abs(plan[0].length-plan[10].length)<=1);assert.ok(plan.every(x=>x.length));
 assert.deepEqual(plan.flat().sort(),expected);assert.equal(new Set(plan.flat()).size,expected.length);
 assert.deepEqual(unitShardPlan(root),plan);
 const former=Array.from({length:8},(_,id)=>expected.filter((p,i)=>p!=='test/maintenance-history-recipe.test.mjs'&&i%8===id));
 for(let id=1;id<8;id++)assert.deepEqual(plan[id],former[id].filter(p=>p!=='test/core-catalogue-decode.test.mjs'));
 assert.deepEqual([...plan[0],...plan[10]].sort(),former[0].filter(p=>p!=='test/core-catalogue-decode.test.mjs').sort());
});
test('actually executed tiny shards issue receipts only on native success; aggregate rejects missing, foreign, duplicate or failed proof',()=>{
 const tmp=mkdtempSync(join(root,'.unit-shard-test-'));
 try{
  const dir=join(tmp,'test'),artifacts=join(tmp,'artifacts');mkdirSync(dir);mkdirSync(artifacts);
  const identity={checkout:'a'.repeat(40),run:'123',attempt:'1'};
  const content='import test from "node:test";import assert from "node:assert/strict";test("actual unit",()=>assert.equal(1,1));\n';
  for(let i=0;i<16;i++)writeFileSync(join(dir,'case-'+i+'.test.mjs'),content);
  writeFileSync(join(dir,'maintenance-history-recipe.test.mjs'),content);
  writeFileSync(join(dir,'core-catalogue-decode.test.mjs'),content);
  writeFileSync(join(dir,'not-unit.mjs'),'throw Error("not a unit");');
  const paths=shardIds.map(i=>{const d=join(artifacts,'ubuntu-unit-shard-1-'+i);mkdirSync(d);return join(d,'receipt.json');});
  for(const i of shardIds)executeUnitShard(tmp,i,identity,paths[i]);
  assert.equal(verifyUnitShardReceipts(tmp,artifacts,identity).files,18);
  const original=readFileSync(paths[0],'utf8'),change=JSON.parse(original);
  for(const patch of [{id:1},{files:['test/case-1.test.mjs']},{checkout:'b'.repeat(40)},{run:'456'},{attempt:'2'},{status:'skipped'}]){
   writeFileSync(paths[0],JSON.stringify({...change,...patch}));assert.throws(()=>verifyUnitShardReceipts(tmp,artifacts,identity),/mismatch/);
  }
  writeFileSync(paths[0],original);renameSync(paths[0],paths[0]+'.missing');assert.throws(()=>verifyUnitShardReceipts(tmp,artifacts,identity));renameSync(paths[0]+'.missing',paths[0]);
  mkdirSync(join(artifacts,'extra'));assert.throws(()=>verifyUnitShardReceipts(tmp,artifacts,identity),/unexpected/);rmSync(join(artifacts,'extra'),{recursive:true});
  writeFileSync(join(dir,'case-0.test.mjs'),content.replace('equal(1,1)','equal(1,2)'));
  const bad=join(tmp,'bad.json');assert.throws(()=>executeUnitShard(tmp,0,identity,bad),/Unit shard failed/);assert.equal(existsSync(bad),false);
 }finally{rmSync(tmp,{recursive:true});}
});

test('unit workers follow actual CPU and available memory, never a fixed worker count',()=>{
 const GiB=1024**3;
 assert.equal(unitWorkerConcurrency({cpu:4,availableBytes:16*GiB,files:100}),2);
 assert.equal(unitWorkerConcurrency({cpu:8,availableBytes:48*GiB,files:100}),8);
 assert.equal(unitWorkerConcurrency({cpu:2,availableBytes:8*GiB,files:100}),1);
 assert.equal(unitWorkerConcurrency({cpu:4,availableBytes:5*GiB,files:100}),1);
 assert.equal(unitWorkerConcurrency({cpu:12,availableBytes:96*GiB,files:3}),3);
 assert.equal(unitWorkerConcurrency({cpu:2,availableBytes:0,files:5}),1);
});

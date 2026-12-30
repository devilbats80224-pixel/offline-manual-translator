import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSourcePreviewShards,readSourcePreviewShards,writeSourcePreviewShards,manifestName,providerName,shardName} from '../scripts/source-preview-shards.mjs';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {mkdtemp,stat,utimes,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
const a='a'.repeat(64),b='b'.repeat(64),rows=[{edition:a,page:1,text:'一'},{edition:b,page:4,text:'二'},{edition:a,page:2,text:'三'}];
const hash=x=>createHash('sha256').update(x).digest('hex');
function fixture(mutator=()=>{}){
 const {manifest,files,provider}=makeSourcePreviewShards(rows);
 files.set(manifestName,Buffer.from(JSON.stringify(manifest)));files.set(providerName,Buffer.from(provider));mutator({manifest,files});
 const read=async (file,encoding)=>{const r=files.get(path.basename(file));if(!r)throw Error('missing exact file');return encoding?r.toString(encoding):r;};
 return readSourcePreviewShards('synthetic',{read});
}
test('interleaved source edition shards reconstruct exact canonical global order with safe source asset names',async()=>{
 assert.deepEqual(await fixture(),rows);const {manifest,files,provider}=makeSourcePreviewShards(rows);assert.equal(manifest.count,3);assert.equal(manifest.shards.length,2);assert.equal(manifest.orderedSHA,hash(JSON.stringify(rows)));assert.equal(files.size,2);assert.match(shardName(a),/^[a-z-]+\.json$/u);assert.ok(provider.includes(shardName(a)));assert.throws(()=>shardName('../x'));
});
test('modified raw bytes, changed member edition, missing and forged source order/provider fail closed',async()=>{
 await assert.rejects(fixture(({files})=>files.set(shardName(a),Buffer.from('[]'))),/exact raw shard bytes/);
 await assert.rejects(fixture(({files})=>files.delete(shardName(a))),/missing exact file/);
 await assert.rejects(fixture(({files})=>files.set(providerName,Buffer.from('export default []'))),/generated provider binding/);
 await assert.rejects(fixture(({manifest,files})=>{manifest.order[1]=[a,1];files.set(manifestName,Buffer.from(JSON.stringify(manifest)));}),/ordered occurrence/);
 await assert.rejects(fixture(({manifest,files})=>{manifest.order.reverse();files.set(manifestName,Buffer.from(JSON.stringify(manifest)));}),/ordered occurrence/);
 await assert.rejects(fixture(({manifest,files})=>{manifest.orderedSHA='0'.repeat(64);files.set(manifestName,Buffer.from(JSON.stringify(manifest)));}),/exact original global order/);
 await assert.rejects(fixture(({manifest,files})=>{const x=Buffer.from(JSON.stringify([{edition:b,page:1},{edition:a,page:2}]));manifest.shards[0].bytes=x.length;manifest.shards[0].sha256=hash(x);files.set(shardName(a),x);files.set(manifestName,Buffer.from(JSON.stringify(manifest)));}),/edition\/count/);
});
test('actual generated provider matches exact raw sharded source source order',async()=>{
 const actual=await readSourcePreviewShards(new URL('../src/',import.meta.url).pathname),{default:installed}=await import('../src/public-draft-first-preview.mjs');
 assert.deepEqual(installed,actual);assert.equal(new Set(actual.map(x=>x.edition+':'+(x.page??'first'))).size,actual.length);
});

test('adding one exact edition frame does not rewrite the independently verified other source shard',async()=>{
 const dir=await mkdtemp(path.join(tmpdir(),'exact-edition-shards-'));
 try{
  await writeSourcePreviewShards({sourceRows:rows,sourceDir:dir});
  const unchanged=path.join(dir,shardName(b)),changed=path.join(dir,shardName(a));
  const old=await readFile(unchanged);await utimes(unchanged,1000,1000);await utimes(changed,1000,1000);
  const time=(await stat(unchanged)).mtimeMs,next=[...rows,{edition:a,page:3,text:'四'}];
  await writeSourcePreviewShards({sourceRows:next,sourceDir:dir});
  assert.equal((await stat(unchanged)).mtimeMs,time);assert.deepEqual(await readFile(unchanged),old);
  assert.notEqual((await stat(changed)).mtimeMs,time);assert.deepEqual(await readSourcePreviewShards(dir),next);
 }finally{await rm(dir,{recursive:true,force:true});}
});

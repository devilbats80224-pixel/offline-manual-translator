import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {stagePages} from '../scripts/stage-pages.mjs';

test('Pages publishes only the exact tested full bundle and its release identity',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'paperflow-pages-'));
 try{
  const bundle=join(dir,'維修手冊_離線翻譯.html');
  const sha='1'.repeat(40),out=join(dir,'site'),bytes=Buffer.from('<!doctype html>test-only');
  await writeFile(bundle,bytes);
  await writeFile(join(dir,'unrelated-private-fixture.pdf'),'do not publish');
  await stagePages(bundle,out,sha);
  assert.deepEqual((await readdir(out)).sort(),['build.json','index.html']);
  assert.deepEqual(await readFile(join(out,'index.html')),bytes);
  assert.deepEqual(JSON.parse(await readFile(join(out,'build.json'),'utf8')),{commit:sha,index_sha256:createHash('sha256').update(bytes).digest('hex')});
  await assert.rejects(stagePages(bundle,out,'abc'),/commit/u);
 }finally{await rm(dir,{recursive:true,force:true});}
});

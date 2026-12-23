import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdir, mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import test from 'node:test';

test('hosted smoke removes its scratch even when staging fails after copying', async (t) => {
 const cwd=await mkdtemp(join(tmpdir(),'translator-hosted-cleanup-'));
 t.after(()=>rm(cwd,{recursive:true,force:true}));
 const dist=join(cwd,'dist');
 const neighbor=join(dist,'.hosted-other-run');
 const primary=join(dist,'維修手冊_離線翻譯.html');
 const shared=join(dist,'sop-contextual-session-v1.mjs');
 await mkdir(neighbor,{recursive:true});
 await writeFile(join(neighbor,'keep'),'active peer');
 const invalid='<html lang="en"><title>missing CSP</title></html>';
 await writeFile(primary,invalid);
 const sharedBytes='export const sopContextualProtocol="synthetic-cleanup-fixture";';
 await writeFile(shared,sharedBytes);
 for(let repeat=0;repeat<2;repeat++){
  const child=spawnSync(process.execPath,[fileURLToPath(new URL('./hosted-smoke.mjs',import.meta.url))],{
   cwd,env:{...process.env,GITHUB_SHA:'0'.repeat(40)},encoding:'utf8',timeout:20000
  });
  assert.ifError(child.error);
  assert.equal(child.status,1);
  assert.match(child.stderr,/Local-only SOP policy not applied/);
  const names=(await readdir(dist)).sort();
  assert.deepEqual(names,['.hosted-other-run','sop-contextual-session-v1.mjs','維修手冊_離線翻譯.html'],
   'failed stage should leave no run-owned directory');
  assert.equal(await readFile(join(neighbor,'keep'),'utf8'),'active peer');
  assert.equal(await readFile(primary,'utf8'),invalid);
  assert.equal(await readFile(shared,'utf8'),sharedBytes);
 }
});

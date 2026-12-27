import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {readFile,readdir} from 'node:fs/promises';
const args=process.argv.slice(2);
assert.ok(args.length===0||(args.length===1&&args[0]==='--full-only'),'Expected default CI bundle or explicit --full-only distribution');
const fullOnly=args.length===1;
const expected=['維修手冊_離線翻譯.html','sop-contextual-session-v1.mjs',...(!fullOnly?['ci-no-model-test-fixture.html']:[])];
if(fullOnly){
 const entries=await readdir('dist',{withFileTypes:true});
 assert.ok(entries.every(e=>e.isFile()),'Full-only distribution must contain regular files only');
 assert.deepEqual(entries.map(e=>e.name).sort(),[...expected,'SHA256SUMS'].sort(),'Full-only distribution contains an unexpected artifact');
}
const manifest=(await readFile('dist/SHA256SUMS','utf8')).trim().split(/\r?\n/u).map(x=>x.match(/^([a-f0-9]{64})  ([^/\\]+\.(?:html|mjs))$/u));
assert.equal(manifest.length,expected.length,fullOnly?'Expected exactly full HTML and shared contextual protocol module':'Expected exactly full HTML, transient CI fixture and shared contextual protocol module');
assert.ok(manifest.every(Boolean),'SHA256 manifest format differs from the generated artifact');
assert.deepEqual(manifest.map(x=>x[2]).sort(),expected.sort());
for(const [,sha,file] of manifest){
 const h=createHash('sha256');
 for await(const chunk of createReadStream('dist/'+file))h.update(chunk);
 assert.equal(h.digest('hex'),sha,file+': downloaded HTML differs from the Linux build');
}

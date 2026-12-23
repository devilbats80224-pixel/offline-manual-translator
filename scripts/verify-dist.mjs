import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
const expected=['維修手冊_離線翻譯.html','維修手冊_輕量翻譯.html','sop-contextual-session-v1.mjs'];
const manifest=(await readFile('dist/SHA256SUMS','utf8')).trim().split(/\r?\n/u).map(x=>x.match(/^([a-f0-9]{64})  ([^/\\]+\.(?:html|mjs))$/u));
assert.equal(manifest.length,3,'Expected exactly the two built HTML files and one shared contextual protocol module');
assert.ok(manifest.every(Boolean),'SHA256 manifest format differs from the generated artifact');
assert.deepEqual(manifest.map(x=>x[2]).sort(),expected.sort());
for(const [,sha,file] of manifest){
 const h=createHash('sha256');
 for await(const chunk of createReadStream('dist/'+file))h.update(chunk);
 assert.equal(h.digest('hex'),sha,file+': downloaded HTML differs from the Linux build');
}

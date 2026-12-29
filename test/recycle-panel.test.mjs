import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
test('a single recycle list is in existing data management, with no new navigation or developer controls',async()=>{
 const shell=await readFile(new URL('../src/shell.html',import.meta.url),'utf8'),module=await readFile(new URL('../src/recycle-panel.mjs',import.meta.url),'utf8');
 assert.equal([...shell.matchAll(/id="recycle-panel"/gu)].length,1);
 const storage=shell.split('id="storage-management"')[1].split('data-utility="relations"')[0];assert.match(storage,/id="recycle-panel"[\s\S]*id="recycle-list"/u);
 assert.doesNotMatch(shell,/data-open-utility="recycle"/u);
 assert.match(module,/\['還原',restore\],\['永久刪除',purge\]/u);assert.match(module,/operation===purge&&!confirmAction/u);assert.match(module,/const limit=12/u);
});

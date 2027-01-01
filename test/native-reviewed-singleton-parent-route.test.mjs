import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fullSopParent} from '../src/sop-full-handoff.mjs';

// Both the passive packed split probe and actual UI must open the same
// canonical authenticated parent route, not a convenient unrelated '/'
// which the actual app rejects even when served by the same loopback.
test('singleton hosted lanes use the production SOP parent pathname',async()=>{
 const source=await readFile(new URL('./native-reviewed-singleton-packaged-split.mjs',import.meta.url),'utf8');
 const origin='http://127.0.0.1:8642';
 const route=source.match(/const parentPath=mode==='sop'\?'([^']+)':'([^']+)';/u);
 const old=source.match(/page\.goto\(base\+'([^']+)'/u)?.[1];
 const sopPath=route?.[1]??old,ordinaryPath=route?.[2]??old;
 assert.equal(fullSopParent({location:{origin,pathname:sopPath}},origin),true);
 assert.equal(ordinaryPath,'/');
 assert.equal(fullSopParent({location:{origin,pathname:ordinaryPath}},origin),false);
 assert.equal(fullSopParent({location:{origin:'http://127.0.0.1:8643',pathname:sopPath}},origin),false);
 assert.equal(fullSopParent({location:{origin,pathname:sopPath+'extra'}},origin),false);
 assert.match(source,/q\.url===parentPath\?\(mode==='ordinary'\?html:parent\)/u);
 assert.equal((source.match(/\[parentPath,'\/offline-manual-translator\/sop-full\.html'\]\.includes\(u\.pathname\)/gu)??[]).length,2);
 assert.doesNotMatch(source,/addInitScript\(\{content:compiled\}/u);
 assert.doesNotMatch(source,/bypassCSP|probePath|addScriptTag\(/u);
 assert.match(source,/bindLocalReviewedProbe\(context,script,expectedView\)/u);
 assert.match(source,/bindLocalReviewedProbe\(ui,script,expectedView\)/u);
 assert.match(source,/await install\(view\)/u);
 assert.match(source,/typeof globalThis\.__reviewedSingletonSplitProbe==='function'/u);
 assert.equal((source.match(/\.goto\(base\+parentPath,\{waitUntil:'commit',timeout:120000\}\)/gu)??[]).length,2);
});

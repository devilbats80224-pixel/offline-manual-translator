import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
test('protected correction import cannot be enabled before the app and durable memory bootstrap are ready',async()=>{
 const html=await readFile(new URL('../src/shell.html',import.meta.url),'utf8'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const input=html.match(/<input id="memory-import"[^>]*>/u)?.[0];
 assert.ok(input);assert.match(input,/\bdisabled\b/u);
 assert.match(app,/\$\('memory-import'\)\.disabled=memoryPending\|\|loading\|\|!!running\|\|!!activeBatch/u);
 assert.match(app,/\$\('memory-import'\)\.onchange=async e=>\{/u);
 assert.match(app,/memoryPending=false;localCache\.clear\(\);refreshReviewedCrossPageCards\(\);setButtons\(\)/u);
});

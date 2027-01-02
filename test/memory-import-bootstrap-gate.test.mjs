import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
test('protected correction import cannot be enabled before the app and durable memory bootstrap are ready',async()=>{
 const html=await readFile(new URL('../src/shell.html',import.meta.url),'utf8'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const input=html.match(/<input id="memory-import"[^>]*>/u)?.[0];
 assert.ok(input);assert.match(input,/\bdisabled\b/u);
 assert.match(app,/\$\('memory-import'\)\.disabled=memoryPending\|\|loading\|\|!!running\|\|!!activeBatch/u);
 assert.match(app,/\$\('memory-import'\)\.onchange=async e=>\{/u);
 assert.match(app,/memoryPending=false;localCache\.clear\(\);refreshReviewedCrossPageCards\(\);setButtons\(\)/u);
});
test('every isolated protected-pack context admits the actual same-origin app script, not arbitrary network requests',async()=>{
 const {reviewedFixtureLocalRequest}=await import('./reviewed-fixture-local-request.mjs');
 const base='http://127.0.0.1:4000/',request=(url,nav,method='GET')=>({url:()=>url,isNavigationRequest:()=>nav,method:()=>method});
 assert.equal(reviewedFixtureLocalRequest(request(base,true),base),true);
 assert.equal(reviewedFixtureLocalRequest(request(base+'fixture-app.js',false),base),true);
 for(const other of [request(base+'fixture-app.js',true),request(base+'fixture-app.js',false,'POST'),request(base+'anything',false),request('https://example.com/fixture-app.js',false)])assert.equal(reviewedFixtureLocalRequest(other,base),false);
 const fixture=await readFile(new URL('./reviewed-pack-browser.mjs',import.meta.url),'utf8');
 assert.match(fixture,/local\.route\([^\n]+reviewedFixtureLocalRequest\(r\.request\(\),url\)/u);
 assert.match(fixture,/cx\.route\([^\n]+reviewedFixtureLocalRequest\(r\.request\(\),url\)/u);
});

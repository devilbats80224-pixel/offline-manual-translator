import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {navigateToFixtureReady} from './fixture-ready-navigation.mjs';
test('fixture navigation waits for the real callable UI, not unrelated window load',async()=>{
 const calls=[],page={goto:async(url,opts)=>{calls.push(['goto',url,opts.waitUntil]);assert.equal(opts.waitUntil,'commit');},waitForFunction:async(p)=>{calls.push(['ready']);assert.equal(typeof p,'function');}};
 const phases=[];await navigateToFixtureReady(page,'http://127.0.0.1/probe',()=>Boolean(globalThis.inspectFixture),phase=>phases.push(phase));
 assert.deepEqual(phases,['response-committed','callable-ready']);
 assert.deepEqual(calls,[['goto','http://127.0.0.1/probe','commit'],['ready']]);
 const bad={...page,waitForFunction:async()=>{throw Error('actual probe never mounted');}};
 await assert.rejects(navigateToFixtureReady(bad,'http://127.0.0.1/probe',()=>false),/actual probe never mounted/u);
 for(const name of ['reviewed-pack-browser.mjs','public-synthetic-semantic-paired-browser.mjs']){
  assert.match(await readFile(new URL(name,import.meta.url),'utf8'),/navigateToFixtureReady\(/u);
 }
});

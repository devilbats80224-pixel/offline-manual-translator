import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createCoreWorkflowState} from '../src/automatic-workflow.mjs';
import {assertTestWorkflowState} from './open-advanced.mjs';

test('ordinary public source lanes keep online defaults, authenticated SOP receiver uses actual immutable offline policy',async()=>{
 const code=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),a=code.indexOf('async function disableLookup('),b=code.indexOf('async function pagePairs(',a);assert.ok(a>=0&&b>a);
 const check=new Function('assertTestWorkflowState',code.slice(a,b)+'return disableLookup;')(assertTestWorkflowState);
 const fixture=offlineOnly=>{const workflow=createCoreWorkflowState({offlineOnly}),defaults=JSON.stringify(Object.fromEntries(Object.entries(workflow).map(([id,state])=>[id,state.checked])));return {locator:id=>{assert.equal(id,'#workflow-state');return {evaluate:async(fn,key)=>fn({dataset:{defaults}},key)};}};};
 await check(fixture(false));
 await check(fixture(true),{offlineOnly:true});
 await assert.rejects(check(fixture(true)),/Unexpected immutable workflow state public-auto/);
 await assert.rejects(check(fixture(false),{offlineOnly:true}),/Unexpected immutable workflow state public-auto/);
 assert.match(code,/await disableLookup\(view,\{offlineOnly:true\}\)/);
 assert.match(code,/await disableLookup\(p\)/);
});

test('exact accepted source reader VM fixture supplies its actual whole-group dependency even on conflicting-source negative',async()=>{
 const fixture=await readFile(new URL('./ordinary-current-footer-roles.test.mjs',import.meta.url),'utf8'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),begin=app.indexOf('          const acceptedBody=acceptedBodyReadings.get(u);'),end=app.indexOf('          const recoveredHistorical=',begin);assert.ok(begin>=0&&end>begin);
 // Use actual VM parameter/argument shape from the Unity source-only
 // fixture, which independently validates real source custody in CI.
 const match=fixture.match(/const select=new Function\(([^\n]+?),app\.slice\(begin,end\)\),actual=select\(/);assert.ok(match);
 const names=match[1].split(',').map(v=>JSON.parse(v.replaceAll("'",'"')));
 const u={text:'Synthetic source'},approved={text:'核對來源',current:()=>true},args={acceptedBodyReadings:new Map([[u,approved]]),u,conflict:false,preserveInstruction:()=>false,fullRawDrafts:new Map()};
 const select=new Function(...names,app.slice(begin,end));
 assert.equal(select(...names.map(n=>args[n])).a.text,approved.text);
 assert.equal(select(...names.map(n=>n==='conflict'?true:args[n])),undefined);
});

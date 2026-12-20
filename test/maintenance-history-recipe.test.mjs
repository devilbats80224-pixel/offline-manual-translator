import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {repeatKeyCandidates} from '../src/repeat-cache.mjs';

const pinnedFile='src/maintenance-headings.mjs';
const files=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
async function buildIdentity(lite,overrides={}){
 const build=await files('build.mjs');
 const first=build.indexOf('const semanticFiles='),last=build.indexOf('const auditedLegacyRecipe=');
 assert.ok(first>=0&&last>first,'exercise the exact semantic identity code in the real packager');
 const recipe=runInNewContext('(async()=>{'+build.slice(first,last)+'return recipe;})()',{
  readFile:path=>Object.hasOwn(overrides,path)?Promise.resolve(overrides[path]):files(path),
  createHash,lite,codec:{length:7},lock:{},ocrAssets:{}
 });
 return await recipe;
}
test('a maintenance heading wording-only edit changes the full and lite packaged semantic recipe and history key',async()=>{
 const current=await files(pinnedFile), prior=current.replace('不再使用雙氧水','不再使用過氧化氫');
 assert.notEqual(prior,current,'exercise the approved terminology change without changing source text or any cache data');
 for(const lite of [false,true]){
  const before=await buildIdentity(lite,{[pinnedFile]:prior}),after=await buildIdentity(lite);
  assert.notEqual(before,after,'changing only a verified maintenance rule must prevent old automatic history/cache reuse');
  const input={fileDigest:'1'.repeat(64),scope:'fab',glossary:'same',catalog:'same',corrections:'same',reviewed:'same',sourceLayout:'same',liteAgent:''};
  assert.notDeepEqual(await repeatKeyCandidates({...input,recipe:before}),await repeatKeyCandidates({...input,recipe:after}));
 }
});

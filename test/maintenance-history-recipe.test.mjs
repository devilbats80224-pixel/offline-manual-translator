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

test('heading, grit wording and PDF grouping wire edits invalidate automatic reuse independently',async()=>{
 const variants=[
  ['src/maintenance-headings.mjs','清潔保養流程','清潔保養流程（舊版）'],
  ['src/supply-labels.mjs',"grit[1]+' 號鑽石'","grit[1]+' 舊鑽石標籤'"],
  ['src/pdf-grouping.mjs','dy>=a.h*.8&&dy<=a.h*1.5','dy>=a.h*.9&&dy<=a.h*1.5'],
  ['src/pdf-interleaved-bom.mjs','same(g.width,-gap,.18)','same(g.width,-gap,.17)'],
  ['src/layout.mjs','(last.boxes.length===1&&isPdfStackedDiamondGritLabel(old,line))','false'],
  ['src/pdf-style.mjs','unique:()=>matches.size===1','unique:()=>matches.size<=1'],
 ];
 // The original audited exception stays pinned and applies to neither build.
 const packageSource=await files('build.mjs');
 const legacy=packageSource.match(/const auditedLegacyRecipe='([a-f0-9]{64})';/u)?.[1];
 assert.equal(legacy,'65de91de3839b62286b6d6a82ed22a72fbd465e458588b619cfc15ed3914d4f5');
 const input={fileDigest:'1'.repeat(64),scope:'fab',glossary:'same',catalog:'same',corrections:'same',reviewed:'same',sourceLayout:'pages',liteAgent:''};
 for(const lite of [false,true]){
  const after=await buildIdentity(lite);
  const afterKeys=await repeatKeyCandidates({...input,recipe:after},{legacyRecipe:legacy});
  assert.equal(afterKeys.length,1);
  for(const [path,changed,fallback] of variants){
   const current=await files(path),prior=current.replace(changed,fallback);
   assert.notEqual(prior,current,'test must actually alter '+path);
   const before=await buildIdentity(lite,{[path]:prior});
   assert.notEqual(before,after,path+' must influence the real packager recipe');
   const beforeKeys=await repeatKeyCandidates({...input,recipe:before},{legacyRecipe:legacy});
   assert.equal(beforeKeys.length,1);
   assert.notDeepEqual(beforeKeys,afterKeys);
  }
 }
});

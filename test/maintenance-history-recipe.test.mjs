import legacyOfficePins from '../src/legacy-office-pins.json' with {type:'json'};
import legacyXlsCfbPins from '../src/legacy-xls-cfb-pins.json' with {type:'json'};
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {build} from 'esbuild';
import {repeatKeyCandidates} from '../src/repeat-cache.mjs';
import {packagerFixtureRead,verifiedPackagerSerifIdentity} from './packager-serif-identity-fixture.mjs';

const pinnedFile='src/maintenance-headings.mjs';
const files=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const defaultOfficePins=Object.freeze({legacyOfficePins,legacyXlsCfbPins});
// This test file runs in one isolated worker with a read-only checkout.
// Every hypothetical change below is an in-memory override; the unchanged
// baseline is the very same source/package recipe for the same mode. Never
// reuse a mutated variant or a different Office source pin.
const baselineIdentities=new Map();
function buildIdentity(lite,overrides={},syntheticPublic=false,officePins=defaultOfficePins){
 if(Object.keys(overrides).length||officePins!==defaultOfficePins)return computeIdentity(lite,overrides,syntheticPublic,officePins);
 const key=JSON.stringify([lite,syntheticPublic]);
 if(!baselineIdentities.has(key))baselineIdentities.set(key,computeIdentity(lite,overrides,syntheticPublic,officePins));
 return baselineIdentities.get(key);
}
async function computeIdentity(lite,overrides,syntheticPublic,officePins){
 const packager=await files('build.mjs');
 const first=packager.indexOf('const semanticFiles='),last=packager.indexOf('const auditedLegacyRecipe=');
 assert.ok(first>=0&&last>first,'exercise the exact semantic identity code in the real packager');
 const read=packagerFixtureRead(overrides),nativeSerif=await verifiedPackagerSerifIdentity(packager,read);
 const recipe=runInNewContext('(async()=>{'+packager.slice(first,last)+'return recipe;})()',{
  readFile:read,
  createHash,build,RegExp,lite,syntheticPublic,trainedNative:false,trainedPublic:false,mozilla:false,codec:{length:7},lock:{},ocrAssets:{},nativeSerif,...officePins
 });
 return await recipe;
}
test('identical immutable package-mode baseline shares one real computation while changed source never reuses it',async()=>{
 const full=buildIdentity(false);assert.strictEqual(buildIdentity(false),full);
 const lite=buildIdentity(true);assert.notStrictEqual(lite,full);
 assert.notEqual(await full,await lite);
 const file='src/maintenance-headings.mjs',source=await files(file);
 const variant=buildIdentity(false,{[file]:source+'\n// independently changed rule'});
 assert.notStrictEqual(variant,full);assert.notEqual(await variant,await full);
});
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
  ['src/supply-labels.mjs',"grit[1]+' Grit 鑽石磨粒'","grit[1]+' 舊鑽石標籤'"],
  ['src/pdf-grouping.mjs','dy>=a.h*.8&&dy<=a.h*1.5','dy>=a.h*.9&&dy<=a.h*1.5'],
  ['src/pdf-interleaved-bom.mjs','same(g.width,-gap,.18)','same(g.width,-gap,.17)'],
  ['src/native-page-text.mjs','(last.boxes.length===1&&isPdfStackedDiamondGritLabel(old,line))','false'],
  ['src/layout.mjs','extractNativePdfPageText({pg,raw,view,p,OPS:pdfjs.OPS})','extractNativePdfPageText({pg,raw,view,p:p+1,OPS:pdfjs.OPS})'],
  ['src/pdf-style.mjs','unique:()=>matches.size===1','unique:()=>matches.size<=1'],
 ];
 // The original audited exception stays pinned and applies to neither build.
 const packageSource=await files('build.mjs');
 const legacy=packageSource.match(/const auditedLegacyRecipe=mozilla\?createHash\('sha256'\)\.update\('mozilla-candidate-no-legacy-migration'\)\.digest\('hex'\):'([a-f0-9]{64})';/u)?.[1];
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

test('approved-domain source rules and transitive material and publisher modules invalidate old history, preview observation does not',async()=>{
 const variants=['approved-domain-relations','protected-operational-relations','publisher-vat-maintenance-relations','publisher-extended-cleaning-relations','printed-abrasive-role','repeated-maintenance-relations','reviewed-pair-bulk-source-pins','reviewed-pair-bulk-residual-pins','reviewed-pair-occurrence-source-pins','native-split-clip-runtime','native-split-clip-source','native-damaged-ligature-source','native-repeated-glyph-logical-source','logical-contextual-source'];
 for(const lite of [false,true]){
  const current=await buildIdentity(lite);
  for(const path of variants.map(n=>'src/'+n+'.mjs')){
   const source=await files(path);
   assert.notEqual(await buildIdentity(lite,{[path]:source+'\n// source semantic regression\n'}),current,path);
  }
  const diagnostics='src/pdf-native-host-observation.mjs';
  assert.equal(await buildIdentity(lite,{[diagnostics]:(await files(diagnostics))+'\n// only preview diagnostic\n'}),current);
 }
});

test('new approved-domain child is discovered without updating a manual list and unknown imports fail closed',async()=>{
 const entry='src/approved-domain-relations.mjs',child='src/test-recipe-child.mjs',src=await files(entry);
 const importChild="import {relation} from './test-recipe-child.mjs';\n"+src;
 const original=await buildIdentity(false,{[entry]:importChild,[child]:'export const relation="old";'});
 const corrected=await buildIdentity(false,{[entry]:importChild,[child]:'export const relation="new";'});
 assert.notEqual(original,corrected);
 await assert.rejects(buildIdentity(false,{[entry]:"import {relation} from '../unsealed.mjs';\n"+src}),/匯入格式未封存/u);
 await assert.rejects(buildIdentity(false,{[entry]:"const x=import('./unsealed.mjs');\n"+src}),/動態匯入/u);
 await assert.rejects(buildIdentity(false,{[entry]:"export const x=(path)=>import /* computed */ (path);\n"+src}),/動態匯入/u);
 await assert.rejects(buildIdentity(false,{[entry]:"export const x=(path)=>require(path);\n"+src}),/動態匯入/u);
});

test('every same-line import and indented re-export participates in recipe identity',async()=>{
 const entry='src/approved-domain-relations.mjs',original=await files(entry);
 const first='src/recipe-first.mjs',second='src/recipe-second.mjs',third='src/recipe-third.mjs';
 const imported="import {a} from './recipe-first.mjs'; import {b} from './recipe-second.mjs';\n  export {c} from './recipe-third.mjs';\n"+original;
 const override={[entry]:imported,[first]:'export const a=1;',[second]:'export const b=2;',[third]:'export const c=3;'};
 const before=await buildIdentity(false,override);
 for(const [path,body]of [[second,'export const b=20;'],[third,'export const c=30;']])assert.notEqual(await buildIdentity(false,{...override,[path]:body}),before,path);
});

// The exact candidate-only package has a distinct cache recipe. Normal full
// and lite builds stay independent of these inert synthetic modules.
test('invented semantic pair recipe is isolated and invalidated by each synthetic source dependency',async()=>{
 const normal=await buildIdentity(false),lite=await buildIdentity(true),synthetic=await buildIdentity(false,{},true);
 assert.notEqual(normal,synthetic);
 for(const path of ['src/semantic-contextual-review-contract.mjs','src/domain-candidate-admission.mjs','src/private-semantic-reading.mjs','src/public-synthetic-semantic-session.mjs','src/public-synthetic-semantic-config.mjs']){
  const changed={[path]:(await files(path))+'\n// synthetic test-only rewrite\n'};
  if(path==='src/domain-candidate-admission.mjs'){
   assert.notEqual(await buildIdentity(false,changed),normal,path+' ordinary full');
   assert.notEqual(await buildIdentity(true,changed),lite,path+' ordinary lite');
  }else{
   assert.equal(await buildIdentity(false,changed),normal,path+' ordinary full');
   assert.equal(await buildIdentity(true,changed),lite,path+' ordinary lite');
  }
  assert.notEqual(await buildIdentity(false,changed,true),synthetic,path+' synthetic full');
 }
});

test('only a public technical target wording change invalidates actual full and lite cache/history recipe',async()=>{
 const file='src/public-technical-phrase-pack.json',current=await files(file),old=current.replace('MiraWIPE 高纖無塵布','MiraWIPE 舊擦拭布');
 assert.notEqual(current,old);
 for(const lite of [false,true])assert.notEqual(await buildIdentity(lite,{[file]:old}),await buildIdentity(lite));
});

test('active source-sense policy and exact NAER allowlist invalidate both full and lite old reuse',async()=>{
 const data='src/naer-approved-maintenance-evidence.json',rule='src/domain-source-sense.mjs';
 for(const lite of [false,true]){
  const current=await buildIdentity(lite);
  const rows=await files(data),previous=rows.replace('缺陷分析','舊義');
  assert.notEqual(previous,rows);
  assert.notEqual(await buildIdentity(lite,{[data]:previous}),current);
  assert.notEqual(await buildIdentity(lite,{[rule]:(await files(rule))+'\n// old domain policy'}),current);
 }
});

test('source-only group target or recovery rule changes invalidate actual full and lite cache/history recipe',async()=>{
 const catalog='src/public-reconstructed-body-catalog.json',rule='src/public-reconstructed-body-reading.mjs';
 const text=await files(catalog),changed=text.replace('真空腔室','真空腔體');assert.notEqual(text,changed);
 for(const lite of [false,true]){
  const current=await buildIdentity(lite);
  assert.notEqual(await buildIdentity(lite,{[catalog]:changed}),current);
  assert.notEqual(await buildIdentity(lite,{[rule]:(await files(rule))+'\n// old source-only rule'}),current);
 }
});

test('compact descriptor rule invalidates actual full and lite semantic recipe',async()=>{
 const rule='src/public-dual-bom-descriptor.mjs',previous=(await files(rule))+'\n// compact visual rule revision';
 for(const lite of [false,true])assert.notEqual(await buildIdentity(lite,{[rule]:previous}),await buildIdentity(lite));
});


test('local quality and source egress gates are part of each actual semantic recipe',async()=>{
 for(const file of ['src/native-sentence-fallback.mjs','src/public-sentence-fallback.mjs','src/document-egress-scope.mjs']){
  const changed=(await files(file))+'\n// alternate reading guard revision';
  for(const lite of [false,true])assert.notEqual(await buildIdentity(lite,{[file]:changed}),await buildIdentity(lite));
 }
});

test('exact-edition automatic reading and native ownership change both full and lite semantic identities',async()=>{
 for(const lite of [false,true]){
  const current=await buildIdentity(lite);
  for(const file of ['src/core.mjs','src/automatic-translation-memory.mjs','src/native-item-ownership.mjs']){
   assert.notEqual(await buildIdentity(lite,{[file]:(await files(file))+'\n// exact-edition ownership change'}),current,file);
  }
 }
});


test('exact authenticated compact Serif manifest and binary assets participate in both packaged recipe identities',async()=>{
 const manifestPath='src/native-reviewed-serif-fonts.json',manifest=JSON.parse(await files(manifestPath));
 for(const style of ['Regular','Bold']){
  const path='assets/native-reviewed-serif-'+style.toLowerCase()+'.otf',bytes=await readFile(new URL('../'+path,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest.faces[style].sha);assert.equal(bytes.length,manifest.faces[style].bytes);
  const changed=Buffer.from(bytes);changed[changed.length-1]^=1;
  const changedManifest=structuredClone(manifest);changedManifest.faces[style].sha=createHash('sha256').update(changed).digest('hex');
  for(const lite of [false,true]){
   const identity=await buildIdentity(lite);
   await assert.rejects(buildIdentity(lite,{[path]:changed}),/Native reviewed Serif asset mismatch/u);
   assert.notEqual(await buildIdentity(lite,{[path]:changed,[manifestPath]:JSON.stringify(changedManifest)}),identity);
  }
 }
 const wrongScope=structuredClone(manifest);wrongScope.scopeSHA='0'.repeat(64);
 await assert.rejects(buildIdentity(false,{[manifestPath]:JSON.stringify(wrongScope)}),/Native reviewed Serif scope mismatch/u);
});

test('each authenticated legacy Office adapter manifest independently changes the full and lite semantic recipe',async()=>{
 for(const lite of [false,true]){
  const pins={legacyOfficePins,legacyXlsCfbPins},baseline=await buildIdentity(lite);
  for(const key of Object.keys(pins)){
   const changed=structuredClone(pins[key]),name=Object.keys(changed.files)[0];changed.files[name].sha256='0'.repeat(64);
   assert.notEqual(await buildIdentity(lite,{},false,{...pins,[key]:changed}),baseline,key);
  }
 }
});

test('exact retained original visual literal catalogue and source validator both participate in full and lite recipe',async()=>{
 const paths=['src/current-reviewed-archive-source-literals.json','src/visual-draft-source-literals.mjs'];
 for(const lite of [false,true]){
  const before=await buildIdentity(lite);
  for(const path of paths)assert.notEqual(await buildIdentity(lite,{[path]:(await files(path))+'\n '}),before,path);
 }
});

test('native BMP decode semantics invalidate full and lite release identity',async()=>{
 const file='src/local-bmp-image.mjs',source=await files(file);
 for(const lite of [false,true])assert.notEqual(await buildIdentity(lite),await buildIdentity(lite,{[file]:source+'\n// independently changed decoder semantics'}));
});

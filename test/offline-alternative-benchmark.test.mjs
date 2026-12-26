import test from 'node:test';import assert from 'node:assert/strict';
import {readFile,mkdtemp,writeFile,symlink,rm} from 'node:fs/promises';import {resolve} from 'node:path';import {createHash} from 'node:crypto';
import {examples,score} from '../research/offline-translation-benchmark/quality.mjs';import {models,verifyAssets,pins} from '../research/offline-translation-benchmark/pins.mjs';
test('independent exact model lineage and dedicated quantized assets, baseline same existing manifest',async()=>{
 assert.equal(pins.upstream.repo,'facebook/m2m100_418M');assert.equal(pins.upstream.license,'MIT');assert.notEqual(models.baseline.repo,models.alternative.repo);assert.equal(models.alternative.baseModel,pins.upstream.repo);assert.equal(Object.keys(models.alternative.files).length,7);assert.equal(Object.keys(models.baseline.files).length,7);
 for(const m of Object.values(models))assert.match(m.revision,/^[a-f0-9]{40}$/u);
});
test('fictional reference readings clear screens; no automatic semantic approval, unchanged/number/prohibition/order/ID errors denied',()=>{
 assert.equal(examples.length,8);for(const e of examples){assert.equal(score(e,e.reference).screenPassed,true,e.id+': '+JSON.stringify(score(e,e.reference)));assert.equal(score(e,e.reference).semanticApproval,false);assert.equal(score(e,e.source).screenPassed,false);}
 const by=id=>examples.find(x=>x.id===id);
 for(const [id,bad] of [['numbers','等待 7 分鐘，然後確認間隙為 0.53 mm，而不是 0.35 mm。'],['negation','指示燈變綠之前，旋轉橘色校準旋鈕。'],['sequence','刷洗有污漬的區域，擦拭藍色板件，然後再次擦拭板件。'],['identifier','電源指示燈熄滅後，才可將 ZX-105 纜線接到 Q-17 連接埠。'],['control-state','檢查後，將測試控制器設為 BYPASS。']])assert.equal(score(by(id),bad).screenPassed,false,id);
});
test('artifact gate rejects wrong size/hash, symlink, no inference needed',async()=>{
 // Use the user's external test scratch only; hosted workflow uses its runner temp.
 const base=process.env.GITHUB_ACTIONS==='true'?process.env.RUNNER_TEMP:resolve('research/offline-translation-benchmark');const p=await mkdtemp(resolve(base,'pin-test-'));try{const content=Buffer.from('fixture');const hash=createHash('sha256').update(content).digest('hex');const model={files:{'a.json':[content.length,hash]}};const f=resolve(p,'a.json');await writeFile(f,content);await verifyAssets(p,model);await assert.rejects(verifyAssets(p,{files:{'a.json':[1,hash]}}),/artifact-shape/u);await assert.rejects(verifyAssets(p,{files:{'a.json':[content.length,'0'.repeat(64)]}}),/artifact-hash/u);await symlink(f,resolve(p,'b.json'));await assert.rejects(verifyAssets(p,{files:{'b.json':[content.length,hash]}}),/artifact-shape/u);}finally{await rm(p,{recursive:true,force:false});}
});
test('hosted benchmark is isolated, no product gate or model promotion',async()=>{
 const workflow=await readFile(new URL('../.github/workflows/offline-engine-research.yml',import.meta.url),'utf8');const run=await readFile(new URL('../research/offline-translation-benchmark/run.mjs',import.meta.url),'utf8');assert.match(workflow,/branches: \[research\/offline-m2m-benchmark-a14bcf7\]/u);assert.match(workflow,/npm ci --ignore-scripts/u);assert.match(workflow,/node research\/offline-translation-benchmark\/run\.mjs/u);assert.match(run,/allowRemoteModels=false/u);assert.match(run,/local_files_only:true/u);assert.match(run,/semanticApproval:false,productionFallback:false/u);assert.doesNotMatch(workflow,/id-token:|deploy|continue-on-error|restore-keys/u);
});

import test from "node:test";import assert from "node:assert/strict";import {printedNumericInvariant} from "../src/printed-literal-policy.mjs";


test('PAS 5500 reference title model /300 is not a physical compound unit',()=>{
 const a='Batch Control PAS 5500 Training Module Reticle Design Manual PAS 5500 User Guide PAS 5500 Job Definition PAS Global Alignment Strategies PAS 5500 Steppers up to and including /300 Stepper Introduction',b='PAS 5500 批次控制訓練模組；光罩設計手冊；PAS 5500 使用者指南；PAS 5500 作業定義；PAS 全域對準策略；PAS 5500 步進式曝光機入門（涵蓋至 /300 型，含該型）。';
 assert.equal(printedNumericInvariant(a,b).exact,true);
 const historical='批次控制、PAS 5500 訓練模組、光罩設計手冊、PAS 5500 使用者指南、PAS 5500 作業定義、PAS 全域對準策略、PAS 5500 步進曝光機（含至 /300）、步進曝光機介紹。';assert.equal(printedNumericInvariant(a,historical).exact,true);assert.equal(printedNumericInvariant(a,historical.replace('/300','/301')).exact,false);
 for(const v of [b.replace('/300','/301'),b.replace('/300','300'),b.replace('/300 型','/300 mm')])assert.equal(printedNumericInvariant(a,v).exact,false);
});
import packs from '../src/public-draft-result-pack.json' with{type:'json'};
import{readRecoveredReviewedPreviewPage}from '../src/recovered-reviewed-preview.mjs';import{readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}from '../src/reviewed-results-pack.mjs';
test('actual RIT model references complete page can reuse the exact native vector frame',async()=>{
 const p=packs.find(x=>x.id==='rit-asml'),page=1,q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);assert.equal(q.rows.length,19);assert.equal(q.record.graphics.kind,'native-vector-text');assert.ok(q.body.result[13].includes('/300 型'));assert.ok(printedNumericInvariant(q.body.lines[13],q.body.result[13]).exact);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[0],image=prior.images[0],f=await readBundledCompletedVisualFrame(prior,1,{body,image,geometry:p.nativeSkeleton[0].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'1cd25ad5fa33e645f0b2a05d9fdf31a7cb7fafbdd5e5bc6c28359b5d72f8124c');assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));
 const bad=structuredClone(p);bad.nativeSkeleton[0].units[13].orig='Other model';assert.equal(readRecoveredReviewedPreviewPage(bad,page),null);
});
import {printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
test('standalone structured source identifier is complete when preserved verbatim without claiming identity or translating',()=>{
 for(const s of ['AB-12345','CD-67890','XX-54321-A']){const p=printedLiteralPolicy(s);assert.equal(p.role,'standalone-structured-identifier');assert.equal(p.preserve,true);assert.equal(p.approved,true);assert.equal(printedNumericInvariant(s,s).exact,true);}
 for(const s of ['DANGER','AB-12','AB-12345 open cover','AB-12345 mm','A'])assert.notEqual(printedLiteralPolicy(s).role,'standalone-structured-identifier');
 assert.equal(printedNumericInvariant('AB-12345','AB-12346').exact,false);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveScopedLexicalTerms,scopedLexicalConflict,scopedLexicalRevision} from '../src/scoped-lexical-resolution.mjs';
import {renderText,tokens} from '../src/core.mjs';
const defaults=new Map([['head','頭'],['transfer head','搬送頭'],['wafer cassette','晶圓盒'],['target','靶材'],['mirawipe','高纖無塵布']]);
test('independently verified scoped phrase outranks a starter default and keeps longest first',async()=>{
 const r=resolveScopedLexicalTerms({catalogueValidated:true,reviewedValidated:true,defaults,current:defaults,reviewed:new Map([['transfer head','搬送器頭部']])});
 assert.deepEqual(tokens('transfer head',r.terms).map(x=>[x.old,x.value]),[['transfer head','搬送器頭部（transfer head）']]);
 const rendered=await renderText('transfer head',r.terms,()=>assert.fail('known narrow label uses no model'));
 assert.equal(rendered.text,'搬送器頭部（transfer head）');
});
test('preserve approved fixed terminology, explicit user overrides, and both same-sense cassette variants',()=>{
 const current=new Map(defaults);
 current.set('target','使用者的標靶');
 const r=resolveScopedLexicalTerms({catalogueValidated:true,reviewedValidated:true,defaults,current,approvedCurrent:new Map([['target','使用者的標靶']]),catalogue:new Map([['wafer cassette','晶圓匣'],['mirawipe','舊詞'],['target','物件']]),reviewed:new Map([['wafer cassette','晶圓盒']])});
 assert.equal(r.terms.get('wafer cassette'),'晶圓盒');
 assert.equal(r.terms.get('mirawipe'),'高纖無塵布');
 assert.equal(r.terms.get('target'),'使用者的標靶');
 assert.equal(r.conflicts.size,0);
});
test('conflicting independently scoped evidence is held; cache revision changes; similar longer spelling is not hit',()=>{
 const r=resolveScopedLexicalTerms({catalogueValidated:true,reviewedValidated:true,defaults,current:defaults,catalogue:new Map([['transfer head','搬送器']]),reviewed:new Map([['transfer head','磁頭']])});
 assert.equal(scopedLexicalConflict('The transfer head is marked.',r),'transfer head');
 assert.equal(scopedLexicalConflict('The transfer headband is marked.',r),null);
 assert.equal(r.terms.has('transfer head'),false);
 assert.match(scopedLexicalRevision,/^scoped-lexical-precedence-v\d+$/u);
});
import {readFile} from 'node:fs/promises';
test('standalone, native, and OCR paths use scoped resolution before stale cache or inference',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/const termsFor=\(j,stamp=activeGlossary\(j\)\)=>[\s\S]*?resolveScopedLexicalTerms\(/u);
 const native=app.slice(app.indexOf('async function preparePageDraft'), app.indexOf('function scanImageRange'));
 const ocr=app.slice(app.indexOf('async function translateImages'));
 for(const src of [native,ocr]){
  assert.match(src,/scopedLexicalConflict\(/u);
  assert.match(src,/exactVerifiedEquipmentLabel\(/u);
 }
 assert.match(native,/const cacheStamp=JSON.stringify\(\[scopedLexicalRevision,/u);
 assert.match(native,/remembered!==null\?.*?lexicalLabel\?.*?builtinText!==null\?/u);
});

test('reviewed terms without authenticated source identity cannot overturn an existing default',()=>{
 const reviewed=new Map([['transfer head','未核實磁頭'],['paper cassette','紙匣']]);
 const r=resolveScopedLexicalTerms({catalogueValidated:true,reviewedValidated:true,defaults,current:defaults,reviewed,reviewedAuthoritative:false});
 assert.equal(r.terms.get('transfer head'),'搬送頭');
 assert.equal(r.conflicts.size,0);
});

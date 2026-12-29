import test from 'node:test';import assert from 'node:assert/strict';
import {tokens,renderText,parseGlossary} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
const terms=parseGlossary(defaultTerms('fab'));
const expected=[['Endura PVD','物理氣相沉積平台'],['CELLESTA™-i MD','單片式晶圓清洗設備'],['Episode 1','單片式薄膜沉積設備'],['NT333','半批次原子層沉積設備'],['Precio™ XL','全自動晶圓探針測試設備'],['Planarcore PVA brush','CMP 後清洗用聚乙烯醇刷'],['LITHIUS Pro™ Z','塗布顯影設備']];
test('exact manufacturer catalogue product labels retain the complete printed model in ordinary and mixed reading',async()=>{
 for(const [source,zh] of expected){const target=zh+'（'+source+'）';assert.equal(tokens('Model: '+source,terms).find(t=>t.old===source)?.value,target);const got=await renderText(source,terms,()=>assert.fail('catalogue needs no model'));assert.equal(got.text,target);assert.equal(got.review,false);}
 assert.equal(tokens('PVD chamber',terms)[0].value,'物理氣相沉積腔室');
 assert.equal(tokens('carrier robot arm',terms)[0].value,'晶圓匣搬送機械手臂');
});
test('actual ordinary prose must preserve exact model characters, marks, occurrence count and order',()=>{
 const source='Inspect Endura PVD and Precio™ XL.';
 const correct='檢查物理氣相沉積平台（Endura PVD）及全自動晶圓探針測試設備（Precio™ XL）。';
 assert.notEqual(guardDomainSenseDraft(source,{text:correct,review:false}).issue,'printed-equipment-model-identity');
 for(const wrong of ['檢查物理氣相沉積平台和全自動晶圓探針測試設備。',correct.replace('Precio™ XL','Precio XL'),correct.replace('Endura PVD','Endura PVD Endura PVD'),'檢查Precio™ XL及Endura PVD。'])assert.equal(guardDomainSenseDraft(source,{text:wrong,review:false}).issue,'printed-equipment-model-identity');
});

test('exact glossary SKU retains the printed identity without promoting chemistry or ordinary words',async()=>{
 const {tokens}=await import('../src/core.mjs');const terms=new Map([['ht1732','拭子'],['ab-123','料件'],['h2o2','雙氧水'],['scan data','掃描資料']]);
 const v=s=>tokens(s,terms).map(t=>t.value);
 assert.deepEqual(v('HT1732-50 HT1732 ht1732 AB-123'),['HT1732-50','拭子（HT1732）','拭子（ht1732）','料件（AB-123）']);
 assert.deepEqual(v('H2O2 scan data'),['雙氧水','掃描資料']);
});

test('exact raw approved catalog descriptors survive dictionary indexing but cannot be mistaken for rendered model names',async()=>{
 const {exactCatalogModelDescription,exactCatalogModelLabel}=await import('../src/domain-source-sense.mjs');const {domainCandidateIndex,admittedDomainCandidate,admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs');
 const {parseGlossary}=await import('../src/core.mjs');const {defaultTerms}=await import('../src/glossary.mjs');
 for(const profile of ['fab','litho']){const terms=parseGlossary(defaultTerms(profile)),index=domainCandidateIndex(terms);assert.equal(index,terms);const modelPairs=[...terms].filter(([k,v])=>exactCatalogModelDescription(k)===v);assert.ok(modelPairs.length>=176);for(const [name,raw] of modelPairs){assert.equal(index.get(name),raw);assert.equal(admittedDomainCandidate(name,raw+'錯'),null);assert.ok(admitsDomainSentence(name,exactCatalogModelLabel(name)));assert.equal(admitsDomainSentence(name,raw),false);}}
 assert.equal(exactCatalogModelDescription('AP3000-UNKNOWN'),null);assert.equal(exactCatalogModelLabel('AP3000-UNKNOWN'),null);
});

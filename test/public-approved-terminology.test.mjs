import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {defaultTerms} from '../src/glossary.mjs';
import {parseGlossary,protect,restore} from '../src/core.mjs';
import {approvedEtchEquipmentTerm,acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {approvedBrandTerm} from '../src/approved-consumable-brands.mjs';
import {approvedDomainTerm,cassetteRelation} from '../src/approved-domain-relations.mjs';
import {translationIssues} from '../src/translation-quality.mjs';

const raw=readFileSync(new URL('../docs/approved-terminology.json',import.meta.url),'utf8');
const snapshot=JSON.parse(raw);
const explicit=snapshot.explicitlyApproved;
const operational=snapshot.existingReviewedOperational;

test('public portable terminology schema excludes private references, source material and unapproved transport',()=>{
  assert.deepEqual(Object.keys(snapshot).sort(),['domain','existingReviewedOperational','explicitlyApproved','language','schema']);
  assert.equal(snapshot.schema,'semiconductor-terminology-v1');
  assert.equal(snapshot.language,'zh-TW');
  assert.equal(explicit.terms.length,8);
  assert.equal(explicit.rules.length,4);
  assert.equal(operational.terms.length,77);
  assert.match(operational.status,/not independently user-approved or vendor-certified/u);
  for(const row of [...explicit.terms,...operational.terms]){
    assert.deepEqual(Object.keys(row).sort(),['scope','target','term']);
    assert.equal(typeof row.term,'string');
    assert.equal(typeof row.scope,'string');
    assert.ok(row.term.length<100&&row.scope.length<140);
    assert.ok((Array.isArray(row.target)?row.target:[row.target]).every(t=>typeof t==='string'&&t.length<100));
  }
  for(const rule of explicit.rules){
    assert.deepEqual(Object.keys(rule),['rule']);
    assert.equal(typeof rule.rule,'string');
    assert.ok(rule.rule.length<240);
  }
  assert.doesNotMatch(raw,/Sentinel_|\/Volumes\/|\/Users\/|https?:\/\/|[a-f0-9]{64}|userMessages|productSource|gitCommit|sourcePath|ownerImported/u);
});

test('explicit glossary rows bind existing loader and separate equipment-label, chemical and carrier scopes',()=>{
  const fab=parseGlossary(defaultTerms('fab')),litho=parseGlossary(defaultTerms('litho'));
  const values=(term)=>explicit.terms.filter(row=>row.term===term).map(row=>row.target);
  assert.deepEqual(values('Wafer'),['晶圓']);
  assert.deepEqual(values('Chamber'),['腔室','Chamber']);
  assert.deepEqual(values('MiraWIPE'),['高纖無塵布']);
  assert.deepEqual(values('wafer cassette'),[['晶圓盒','晶圓匣']]);
  assert.deepEqual(values('photoresist / photo resist'),['光阻']);
  assert.deepEqual(values('etch tool'),['蝕刻設備']);
  assert.deepEqual(values('H2O2'),['雙氧水']);
  for(const terms of [fab,litho]){
    assert.equal(terms.get('wafer'),values('Wafer')[0]);
    assert.equal(terms.get('chamber'),values('Chamber')[0]); // manual, not equipment UI label
    assert.equal(terms.get('photoresist'),values('photoresist / photo resist')[0]);
    assert.equal(terms.get('photo resist'),values('photoresist / photo resist')[0]);
    assert.ok(values('wafer cassette')[0].includes(terms.get('wafer cassette')));
    assert.equal(terms.get('mirawipe'),values('MiraWIPE')[0]);
    assert.equal(approvedDomainTerm('MiraWIPE',terms),'MiraWIPE '+values('MiraWIPE')[0]);
    assert.equal(cassetteRelation('wafer cassette',['wafer cassette']),values('wafer cassette')[0][0]);
    assert.equal(cassetteRelation('reticle cassette',['reticle cassette']),'光罩匣');
    assert.equal(cassetteRelation('audio cassette',['audio cassette']),null);
  }
  assert.equal(approvedEtchEquipmentTerm('etch tool'),values('etch tool')[0]);
  // A printed formula may remain literal. Export wording is conditional, not an
  // assertion that every chemical identity is forced through the generic glossary.
  const chemical=explicit.terms.find(r=>r.term==='H2O2');
  assert.match(chemical.scope,/if translated/u);
  const source='Wafer AB-042 5 nm';
  const protectedText=protect(source,fab);
  const restored=restore(protectedText.text,protectedText.seq);
  assert.match(restored,/AB-042/);assert.match(restored,/5 nm/);
  assert.ok(translationIssues('5 nm','5 mm').length>0);
});

test('all 77 already-public reviewed operational rows match deployed deterministic code, not generic replacements',()=>{
  for(const row of operational.terms){
    if(row.scope==='complete equipment phrase only'){
      assert.equal(approvedEtchEquipmentTerm(row.term),row.target,row.term);
      assert.ok(acceptsApprovedEtchText(row.term,row.target));
      assert.equal(acceptsApprovedEtchText(row.term,'牽引工具'),false);
      continue;
    }
    for(const term of row.term.split(' / ')){
      let target;
      if(row.scope.startsWith('preserve printed'))target=approvedBrandTerm(term);
      else if(row.scope==='explicit reticle context only')target=cassetteRelation(term,[term]);
      else target=approvedDomainTerm(term,new Map());
      assert.equal(target,row.target,term);
    }
  }
  assert.equal(approvedEtchEquipmentTerm('tool'),undefined);
  assert.equal(approvedBrandTerm('ScotchBrite®'),'Scotch-Brite®');
  assert.equal(approvedDomainTerm('VAT',new Map()),null);
  assert.equal(cassetteRelation('cassette',['cassette']),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {capturePriorSeedReviewedChemicalGlossary,capturePriorSeedReviewedScopedGlossary} from '../src/prior-seed-reviewed-chemical.mjs';
const row=text=>({orig:text,text});
function fixture(id,page,head,source,profile='fab'){
 const r=manifest.rows.find(r=>r.id===id),sections=Array.from({length:r.pages},(_,i)=>({p:i+1,units:[row('Unrelated heading')]}));
 for(const [p,lines]of head)sections[p-1].units=lines.map(row);
 sections[page-1].units.push(row(source));
 const doc={fileDigest:r.sha256,sections},defaults=parseGlossary(defaultTerms(profile)),terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:new Map(),reviewed:reviewedCorpusTerms(sections,r.sha256)}).terms;
 return {doc,terms,source,page,profile,unit:sections[page-1].units.at(-1)};
}
test('exact reviewed non-SKU glossary roles require current edition/page/source, target term order and user policy',()=>{
 const cases=[
  [fixture('asml-cornell-job-programming',3,[[1,['ASML Job Cheat Sheet','Job Definition']],[3,['Wafer Layout','Cell Structure']],[4,['Alignment Definition','Optical and Global Alignment']],[12,['Strategy Selection','Reticle Alignment Method']]],'Verify Edge Exclusion before choosing the area.','litho'),'選取區域之前檢查晶圓邊緣排除區。'],
  [fixture('foamtec-02',1,[[1,['AMAT HDP']]],'Final Wipe with IPA is documented.','fab'),'已記錄最後一道擦拭使用異丙醇（IPA）。'],
  [fixture('foamtec-02',2,[[1,['AMAT HDP']]],'Keep the HazMat bag ready.','fab'),'備妥有害物質專用袋。'],
  [fixture('foamtec-28',1,[[1,['LAM 4520']]],'IPA and Tool recovery are listed.','fab'),'已列出異丙醇（IPA）和機台恢復運轉。'],
 ];
 const capture=(f,t)=>capturePriorSeedReviewedScopedGlossary(f.source,t,f.terms,f.profile,f.doc,f.page);
 for(const [f,t]of cases){const live=capture(f,t);assert.ok(live&&live());assert.equal(capture(f,t.replace(/晶圓邊緣排除區|最後一道擦拭|有害物質專用袋|機台恢復運轉/u,'一般用語')),null);const old=f.unit.text;f.unit.text+='!';assert.equal(live(),false);f.unit.text=old;assert.equal(live(),false);}
 const [f,t]=cases[1];
 assert.equal(capture(f,'異丙醇（IPA）和最後一道擦拭。'),null);
 assert.equal(capture(f,t.replace('異丙醇（IPA）','IPA')),null);
 assert.equal(capture(f,t+'最後一道擦拭。'),null);
 assert.equal(capturePriorSeedReviewedScopedGlossary(f.source,t,f.terms,f.profile,f.doc,2),null);
 const other={...f.doc,fileDigest:'0'.repeat(64)};assert.equal(capturePriorSeedReviewedScopedGlossary(f.source,t,f.terms,f.profile,other,f.page),null);
 f.terms.userKeys.add('final wipe');assert.equal(capture(f,t),null);f.terms.userKeys.delete('final wipe');
 const live=capture(f,t);assert.ok(live);f.terms.set('final wipe','其他詞');assert.equal(live(),false);f.terms.set('final wipe','最後一道擦拭');assert.equal(live(),false);
 const ipaOnly=fixture('foamtec-02',1,[[1,['AMAT HDP']]],'Use IPA for inspection.','fab');
 assert.equal(capture(ipaOnly,'使用異丙醇（IPA）檢查。'),null);
 assert.ok(capturePriorSeedReviewedChemicalGlossary(ipaOnly.source,'使用異丙醇（IPA）檢查。',ipaOnly.terms,ipaOnly.profile,ipaOnly.doc));
});

test('exact reviewed repeated TEL baffle source role keeps every authored occurrence without imposing a universal one-term limit',()=>{
 const f=fixture('tel-unity-drm',3,[[1,['TEL UNITY 2 DRM CHAMBER']]],'The baffle and the edge of the baffle are labeled.','fab');
 const capture=t=>capturePriorSeedReviewedScopedGlossary(f.source,t,f.terms,f.profile,f.doc,f.page);
 const target='擋板和擋板邊緣均已標註。',live=capture(target);assert.ok(live&&live());
 assert.equal(capture('擋板和邊緣均已標註。'),null);assert.equal(capture(target+'擋板'),null);assert.equal(capture('基座和基座邊緣均已標註。'),null);
 assert.equal(capturePriorSeedReviewedScopedGlossary(f.source,target,f.terms,f.profile,f.doc,2),null);
 const foreign=fixture('foamtec-02',2,[[1,['AMAT HDP']]],f.source,'fab');assert.equal(capturePriorSeedReviewedScopedGlossary(foreign.source,target,foreign.terms,foreign.profile,foreign.doc,foreign.page),null);
 f.terms.userKeys.add('baffle');assert.equal(capture(target),null);f.terms.userKeys.delete('baffle');
 f.terms.set('baffle','其他詞');assert.equal(live(),false);f.terms.set('baffle','擋板');assert.equal(live(),false);
});

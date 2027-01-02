import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {revalidateReviewedPdfPage} from '../src/reviewed-memory-revalidation.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import {lookupReviewedPdfPage} from '../src/reviewed-pdf-reuse.mjs';
import {boundedSourceSHA256} from '../src/bounded-source-sha.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url)));
const data=JSON.parse(await readFile(new URL('../src/reviewed-legacy-product-role-supersessions.json',import.meta.url)));
const byPage=new Map();
for(const row of data.rows){const k=row.edition+':'+row.page;const rows=byPage.get(k)??[];rows.push(row);byPage.set(k,rows);}
const unitsFor=(edition,page)=>structuredClone(pack.find(p=>p.rawSHA===edition).nativeSkeleton[page-1].units);
const input=(edition,page,units,extra={})=>({edition,page,units,terms:parseGlossary(defaultTerms('fab')),profile:'fab',context:{documentDigest:edition,sourcePage:page,nativePageLines:units.map(u=>u.text),maintenanceContext:true,documentMaintenanceContext:true},current:()=>true,sourceCurrent:()=>true,...extra});
test('actual old Fo01 p4/p7 legacy product terms yield to independently reviewed exact current owners',async()=>{
 const edition=pack.find(p=>p.id==='foamtec-01').rawSHA;
 for(const [page,indices] of [[4,[10,12]],[7,[13]]]){
  const units=unitsFor(edition,page),result=await revalidateReviewedPdfPage(input(edition,page,units));
  for(const i of indices){const source=units[i].text,accepted=readAcceptedPageAssociation({edition,page,kind:'body',source});assert.ok(accepted);
   assert.equal(result.readings.get(units[i]),accepted.translation,source);
   assert.equal(result.actions.get(units[i])?.draft.verifiedProcedure,false);
   assert.equal(result.actions.get(units[i])?.draft.sourceOnlyCandidate,true);
  }
 }
});
test('all exact approved product-role supersessions are bound to same edition/page/owner, with unchanged unrelated legacy targets',async()=>{
 assert.equal(data.rows.length,24);
 for(const rows of byPage.values()){
  const {edition,page}=rows[0], units=unitsFor(edition,page),old=await lookupReviewedPdfPage(edition,page,units),result=await revalidateReviewedPdfPage(input(edition,page,units));
  for(const row of rows){const u=units[row.ordinal],accepted=readAcceptedPageAssociation({edition,page,kind:'body',source:u.text});
   assert.equal(boundedSourceSHA256(u.text),row.sourceSHA);assert.equal(boundedSourceSHA256(old.get(u)),row.priorSHA);
   assert.equal(accepted.targetSHA,row.targetSHA);assert.equal(accepted.evidenceSHA,row.evidenceSHA);
   assert.equal(result.readings.get(u),accepted.translation);assert.equal(result.actions.get(u)?.draft.sourceOnlyCandidate,true);
  }
  for(const [u,prior] of old)if(!rows.some(x=>units[x.ordinal]===u)&&!result.actions.has(u))assert.equal(result.readings.get(u),prior);
 }
});
test('same terms in a changed or foreign source, user correction, and current source drift do not authorize the supersession',async()=>{
 const row=data.rows.find(x=>x.page===4&&x.ordinal===10),{edition,page}=row,units=unitsFor(edition,page),u=units[row.ordinal];
 const result=await revalidateReviewedPdfPage(input(edition,page,units,{overridden:x=>x===u}));assert.equal(result.actions.get(u)?.draft.untranslated,true);assert.equal(result.readings.has(u),false);
 const changed=unitsFor(edition,page);changed[row.ordinal].text=changed[row.ordinal].orig='Never run the illustrated ScrubPAD over UltraSOLV® Sponge.';
 const missed=await revalidateReviewedPdfPage(input(edition,page,changed));assert.equal(missed.actions.has(changed[row.ordinal]),false);assert.equal(missed.readings.has(changed[row.ordinal]),false);
 const foreign=await revalidateReviewedPdfPage(input('f'.repeat(64),page,units));assert.equal(foreign.readings.size,0);assert.equal(foreign.actions.size,0);
 const terms=parseGlossary(defaultTerms('fab'));terms.userKeys=new Set(['UltraSOLV']);const override=await revalidateReviewedPdfPage(input(edition,page,units,{terms}));assert.equal(override.actions.get(u)?.draft.untranslated,true);
 const exact=await revalidateReviewedPdfPage(input(edition,page,units));units[row.ordinal].text+=' changed';assert.equal(exact.current(),false);
});

test('exact product role supersession data is part of the retained semantic recipe',async()=>{const build=await readFile(new URL('../build.mjs',import.meta.url),'utf8');assert.match(build,/const reviewedLegacyProductRolePack=await readFile\('src\/reviewed-legacy-product-role-supersessions\.json'/u);assert.match(build,/const recipe=createHash[\s\S]*?contextualBackfillPack,currentContextualSeedSHA,retiredContextualBundleSHA,nativeFilenameFooterPack,reviewedLegacyProductRolePack,/u);});

test('historical authored warning pair stays held until active whole proof; no single fragment or peer override can promote it',async()=>{
 const g=data.groups[0],{edition,page}=g,units=unitsFor(edition,page),r=await revalidateReviewedPdfPage(input(edition,page,units));
 const {readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs');
 for(const m of g.members){const u=units[m.ordinal],a=readAcceptedPageAssociation({edition,page,kind:'body',source:u.text});assert.equal(a,null,'exact source fragments still lack independently agreed active native meaning');assert.equal(readPositiveApprovedSense(u.text,{edition,page,kind:'body'})?.status,'approved-scope-required');assert.equal(r.readings.has(u),false);assert.equal(r.actions.get(u)?.draft.untranslated,true);assert.equal(r.actions.get(u)?.draft.issue,'stale-reviewed-product-role');}
 const changed=unitsFor(edition,page);changed[8].orig=changed[8].text='DPS® COMPONENT';const no=await revalidateReviewedPdfPage(input(edition,page,changed));assert.equal(no.actions.has(changed[7]),false);assert.equal(no.readings.has(changed[7]),false);
 const held=await revalidateReviewedPdfPage(input(edition,page,units,{overridden:x=>x===units[8]}));for(const m of g.members){assert.equal(held.actions.get(units[m.ordinal])?.draft.untranslated,true);assert.equal(held.readings.has(units[m.ordinal]),false);}
});
test('natural Chinese equipment-material order is admitted only for exact accepted scoped source pair, not generic brand reorder',async()=>{
 const x=data.rows.find(r=>!!r.brandRoleReorderProof),{edition,page}=x,u=unitsFor(edition,page),r=await revalidateReviewedPdfPage(input(edition,page,u)),a=readAcceptedPageAssociation({edition,page,kind:'body',source:u[x.ordinal].text});assert.equal(r.readings.get(u[x.ordinal]),a.translation);assert.equal(r.actions.get(u[x.ordinal])?.draft.sourceOnlyCandidate,true);
 const changed=unitsFor(edition,page);changed[x.ordinal].orig=changed[x.ordinal].text='Continue wiping the UltraSOLV® Sponge with the dampened DPS® chamber.';const no=await revalidateReviewedPdfPage(input(edition,page,changed));assert.equal(no.actions.has(changed[x.ordinal]),false);assert.equal(no.readings.has(changed[x.ordinal]),false);
});

test('two scoped exceptions are pinned to actual independently accepted retained source rows, not an invented text or a global gate relaxation',()=>{
 const r=data.rows.find(x=>x.brandRoleReorderProof),g=data.groups[0],p=pack.find(x=>x.rawSHA===r.edition),q=readRetainedSearchablePage(p,r.page),whole=readRetainedSearchablePage(p,g.page);
 assert.equal(q.proofSHA,r.brandRoleReorderProof.archiveProofSHA);
 assert.equal(whole.proofSHA,g.archiveProofSHA);
 const one=q.rows.find(x=>x.memberOrdinals.length===1&&x.memberOrdinals[0]===r.ordinal);
 assert.equal(boundedSourceSHA256(one.source),r.sourceSHA);assert.equal(boundedSourceSHA256(one.translation),r.targetSHA);
 const members=g.members.map(m=>{const x=whole.rows.find(x=>x.memberOrdinals.length===1&&x.memberOrdinals[0]===m.ordinal);assert.equal(boundedSourceSHA256(x.source),m.sourceSHA);assert.equal(boundedSourceSHA256(x.translation),m.targetSHA);return x;});
 assert.equal(boundedSourceSHA256(members.map(x=>x.source).join(' ')),g.wholeSourceSHA);assert.equal(boundedSourceSHA256(members.map(x=>x.translation.trim()).join(' ')),g.wholeTargetSHA);
});

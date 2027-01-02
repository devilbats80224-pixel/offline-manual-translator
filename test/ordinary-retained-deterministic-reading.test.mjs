import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import {renderText,parseGlossary,glossarySeed} from '../src/core.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {exactBrandOrder,conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
const fixture=(id,page,ordinal)=>{const d=pack.find(p=>p.id===id),body=d.body[page-1],source=body.lines[ordinal],context={documentDigest:d.rawSHA,sourcePage:page,sourceOrdinal:ordinal,nativePageLines:body.lines,maintenanceContext:true};return {d,body,source,context,ordinal,page};};
test('actual Fo09 and Fo19 source-template recovery retains source printed range separator and brand mark rather than invalid old target equivalence rejection',async()=>{
 for(const a of [fixture('foamtec-09',3,14),fixture('foamtec-19',2,13)]){
  let provider=0;const terms=parseGlossary(glossarySeed),r=await renderText(a.source,terms,()=>{provider++;throw Error('No inference intended');},a.context),target=projectRequiredTerminology(a.source,r.text,terms,{retainHeldReading:true});
  assert.equal(provider,0);const approved=readAcceptedPageAssociation({edition:a.d.rawSHA,page:a.page,kind:'body',source:a.source});assert.equal(r.text,approved?.translation);assert.equal(r.verifiedProcedure,false);assert.equal(r.sourceOnlyCandidate,true);assert.ok(printedNumericInvariant(a.source,target).exact);assert.ok(exactBrandOrder(a.source,target));assert.ok(conditionScreen(a.source,target));assert.deepEqual(translationIssues(a.source,target,true),[]);assert.ok(/腔室|緩衝區上蓋/u.test(target));
 }
});
test('actual Fo22 adjacent printed particle defects continuation is one closed note, including exact malformed Etch Chamer source',()=>{
 const a=fixture('foamtec-22',6,6),i=a.ordinal,lines=a.body.lines,first=readApprovedDomainRelation(a.source,lines,a.context),second=readApprovedDomainRelation(lines[i+1],lines,{...a.context,sourceOrdinal:i+1});
 assert.ok(first?.includes('HT5790S MiraWIPES®')&&first.includes('HT1511FC MiraSWABS®'));assert.match(second,/蝕刻腔室內(?:微粒|粒子)缺陷的關鍵步驟/u);const approved=readAcceptedPageAssociation({edition:a.d.rawSHA,page:a.page,kind:'body',source:lines[i+1]});assert.equal(approved?.translation,second);assert.equal(readApprovedDomainRelation(lines[i+1],[lines[i+1]],a.context),second,'exact approved current source is not an unowned generic fragment');assert.equal(readApprovedDomainRelation(lines[i+1],[lines[i+1]],{maintenanceContext:true}),null);
 const changed=lines.slice();changed[i-1]='Other note';assert.notEqual(readApprovedDomainRelation(changed[i+1],changed,{maintenanceContext:true}),second);
});
test('ordinary restore dispatches source-owned deterministic revalidation for previously held or subsequently rejected rows, without provider use for known prior',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');const body=app.slice(app.indexOf('async function restoreBundledDraftReading'),app.indexOf('async function prepareLazyDraftPage'));assert.ok(body.includes('resolveRetainedKnownBodyReading'));assert.ok(body.includes('deterministicExcluded'));
});

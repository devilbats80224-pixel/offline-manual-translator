import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {expandedDamagedGlyphRows} from './native-damaged-ligature-expanded-pins.mjs';
import catalogue from '../src/known-recovered-retained-reading-catalog.json' with {type:'json'};
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),terms=parseGlossary(defaultTerms('fab'));
// Reconstruct only against the already independently established original
// native glyph fingerprint. A missing or changed logical source never
// matches by resemblance; runtime additionally needs a live owner token.
function exactLogicalSource(text,sha){if(!text.includes('\ufffd'))return H(text)===sha?text:null;for(const v of ['ti','ft','fi','fl','tt','ff','ffi','ffl']){const resolved=exactLogicalSource(text.replace('\ufffd',v),sha);if(resolved)return resolved;}return null;}
test('45 exact current reused ordinary readings correspond to already verified damaged logical original pins and pass current semantics',()=>{
 assert.equal(catalogue.records.length,45);assert.equal(catalogue.paintAuthority,false);assert.equal(catalogue.automaticStore,false);const seen=new Set();
 for(const [edition,page,ordinal,originalSHA,logicalSHA,targetSHA,priorTargetSHA]of catalogue.records){
  const k=JSON.stringify([edition,page,ordinal]);assert.ok(!seen.has(k));seen.add(k);
  const old=expandedDamagedGlyphRows.find(x=>x[1]===edition);assert.ok(old?.[2]?.some(r=>JSON.stringify(r)===JSON.stringify([page,ordinal+1,originalSHA,logicalSHA,priorTargetSHA])));
  const line=pack.find(p=>p.rawSHA===edition).body[page-1].lines[ordinal],target=catalogue.targets[targetSHA],logical=exactLogicalSource(line,logicalSHA);
  assert.equal(H(line),originalSHA);assert.ok(logical);assert.equal(exactLogicalSource(line+'x',logicalSHA),null);assert.equal(H(target),targetSHA);assert.ok(!target.includes('\ufffd'));assert.equal(projectRequiredTerminology(logical,target,terms),target);assert.ok(printedNumericInvariant(logical,target).exact&&admitsDomainSentence(logical,target)&&conditionScreen(logical,target)&&exactBrandOrder(logical,target));
 }
});
test('six exactly known adjacent members preserve complete current reading and safety without independent fragment grants',()=>{
 const edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7';assert.equal(catalogue.groups.length,6);
 for(const [sha,page,first,sourceSHA,targetSHA,priorSHA,members]of catalogue.groups){assert.equal(sha,edition);assert.equal(members[0][0],first);const p=pack.find(p=>p.rawSHA===sha);
  const logical=members.map(([ordinal,rawSHA,logicalSHA])=>{const raw=p.body[page-1].lines[ordinal];assert.equal(H(raw),rawSHA);return exactLogicalSource(raw,logicalSHA);}).join(' '),text=catalogue.targets[targetSHA];
  assert.equal(H(logical),sourceSHA);assert.equal(H(text),targetSHA);assert.equal(projectRequiredTerminology(logical,text,terms),text);assert.ok(printedNumericInvariant(logical,text).exact&&admitsDomainSentence(logical,text)&&conditionScreen(logical,text)&&exactBrandOrder(logical,text));if(page===5&&first===8)assert.match(text,/僅可用於非真空密封表面/);if(page===7)assert.match(text,/氣體盒/);
 }
});
test('eight newly witnessed exact owner sources repair the remaining damaged singleton readings',()=>{
 assert.equal(catalogue.witnessedRecords.length,8);
 for(const [edition,page,ordinal,ownerSHA,rawSHA,logicalSHA,targetSHA,priorSHA] of catalogue.witnessedRecords){
  assert.match(ownerSHA,/^[a-f0-9]{64}$/u);const old=pack.find(p=>p.rawSHA===edition).body[page-1],raw=old.lines[ordinal],logical=exactLogicalSource(raw,logicalSHA),target=catalogue.targets[targetSHA];
  assert.equal(H(raw),rawSHA);assert.ok(logical);assert.equal(H(old.result[ordinal]),priorSHA);assert.equal(H(target),targetSHA);assert.ok(printedNumericInvariant(logical,target).exact&&admitsDomainSentence(logical,target)&&conditionScreen(logical,target)&&exactBrandOrder(logical,target));assert.equal(projectRequiredTerminology(logical,target,terms),target);
  assert.equal(exactLogicalSource(raw+'x',logicalSHA),null);
  if(page===3&&ordinal===12)assert.match(target,/沉積物/);
  if(page===6)assert.match(target,/氣體盒.*800 Grit/);
 }
});
test('exact OXS final wipe corrects load-lock and preserves source conditions and printed identifiers',async()=>{
 const {projectCurrentExactRetainedOperationalCorrection:correct}=await import('../src/current-exact-retained-operational-correction.mjs');
 const row=pack.find(p=>p.rawSHA.startsWith('74e510104')).body[6],source=row.lines[4],old=row.result[4],target=correct(source,old);
 assert.notEqual(target,old);assert.match(target,/裝卸載鎖腔/);assert.match(target,/HT5291K.*GO\/NOGO.*MiraSAT®/);assert.equal(correct(source+'x',old),old);assert.equal(correct(source,old,{userKeys:new Set(['load lock'])}),old);
 assert.ok(printedNumericInvariant(source,target).exact&&admitsDomainSentence(source,target)&&conditionScreen(source,target)&&exactBrandOrder(source,target));
});
test('OXS exact historical correction projects complete current reading while native unresolved remains',async()=>{
 const {projectRetainedDraftAlignmentPage:project}=await import('../src/retained-reading-alignment.mjs');const d=pack.find(x=>x.rawSHA.startsWith('74e510104')),row=d.body[6],out=project({edition:d.rawSHA,page:7,row}),g=out.retainedReadingAlignment?.groups.find(x=>x.indices.includes(4));assert.equal(g?.needsReview,false);assert.equal(out.unresolved[4],true);assert.equal(H(out.result[4]),'b53c2ce3718a4895fd3d0b0ad6a9171ee6a6a5dbaab88a287c7edd05af2c7477');assert.equal(project({edition:d.rawSHA,page:7,row,blocked:(_p,i)=>i===4}).result[4],row.result[4]);
});

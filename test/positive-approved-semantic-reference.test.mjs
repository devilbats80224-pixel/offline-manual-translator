import {currentFo20BrandWholeRevision as currentFo20} from '../src/current-fo20-brand-whole-semantic-revision.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash}from'node:crypto';
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import {readPositiveApprovedSense}from'../src/reviewed-accepted-page-associations.mjs';import {renderText,parseGlossary}from'../src/core.mjs';import {defaultTerms}from'../src/glossary.mjs';
const terms=()=>parseGlossary(defaultTerms('fab')),src='Using proper procedures and safety guidelines remove AMAT DPS® Chamber from ETCH tool and stage for proper wet clean',target='依正確程序及安全規範，從蝕刻機台拆下 AMAT DPS® 腔室，妥善備置以進行濕式清潔。';
test('exact positive reference index binds current accepted pair order; no duplicated translation or negative candidates',async()=>{
 const raw=await readFile(new URL('../src/reviewed-accepted-page-associations.json',import.meta.url));
 assert.equal(positive.associationFileSHA,createHash('sha256').update(raw).digest('hex'));assert.equal(positive.associationLedgerSHA,pack.ledgerSHA);
 const bit=Buffer.from(positive.eligibleBits,'base64');assert.equal(Array.from(bit).reduce((n,v)=>n+v.toString(2).replace(/0/gu,'').length,0),3802);
 assert.equal(Object.keys(positive.canonicalRefs).length,3533);assert.equal(positive.scopeRequired.length,171);assert.equal(positive.pairCount,3850);assert.equal(positive.canonicalCountAudit,4570);assert.ok(Object.values(positive.canonicalRefs).every(i=>Number.isSafeInteger(i)&&i<pack.pairs.length&&(bit[i>>3]&(1<<(i%8)))));
 for(const i of [434,435,437]){assert.equal(bit[i>>3]&(1<<(i%8)),0);assert.equal(pack.pairs[i].origins.length,1);assert.equal(pack.pairs[i].origins[0].edition,'fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899');assert.equal(pack.pairs[i].origins[0].page,3);}
 assert.equal(positive.paintAuthority,false);assert.equal(positive.saveAuthority,false);assert.equal(positive.automaticStore,false);assert.ok(!JSON.stringify(positive).includes(target));
});
test('known positive semantic source goes directly to correct reading before model; unapproved context does not fabricate',async()=>{
 const p=readPositiveApprovedSense(src);assert.equal(p.translation,target);assert.equal(p.candidateCount,1);assert.equal(p.saveAuthority,false);
 let calls=0;const noModel=()=>{calls++;throw Error('must not infer');};
 const result=await renderText(src,terms(),noModel,{maintenanceContext:true});assert.equal(result.text,target);assert.equal(result.positiveApprovedSense,'unique-approved-technical-sense');assert.equal(result.verifiedProcedure,false);assert.equal(calls,0);
 for(const s of ['PLASMA','Plasma','plasma','Wafer']){const p=readPositiveApprovedSense(s);assert.equal(p.translation,s.toLowerCase()==='wafer'?'晶圓':'電漿');assert.equal(p.candidateCount,1);const d=await renderText(s,terms(),noModel,{maintenanceContext:true});assert.equal(d.text,p.translation);}
 assert.equal(calls,0);assert.equal(readPositiveApprovedSense('invented unknown source xqzvc'),null);assert.equal(readPositiveApprovedSense('Target').status,'approved-scope-required');
});
test('local edited terminology is not silently overwritten by installed positive source; existing exact profile meaning stays available',async()=>{
 const t=terms();t.set('wet clean','濕洗');Object.defineProperty(t,'userKeys',{value:new Set(['wet clean'])});let calls=0;
 let current;try{current=await renderText(src,t,()=>{calls++;throw Error('model unavailable');},{maintenanceContext:true});}catch{}
 assert.ok(calls>0||current?.text.includes('濕洗'));assert.notEqual(current?.positiveApprovedSense,'unique-approved-technical-sense');
 assert.equal((await renderText('Target',terms(),()=>{throw Error('no inference');},{maintenanceContext:true})).text,'靶材');
 assert.equal((await renderText('Target',parseGlossary(defaultTerms('litho')),()=>{throw Error('no inference');},{maintenanceContext:true})).text,'標靶');
});
import {build} from 'esbuild';import {runInNewContext} from 'node:vm';import {coreDraftCataloguePlugin} from '../scripts/core-draft-catalog-pack.mjs';
test('actual packaged approved data is lossless and inflates only on first access',async()=>{
 const output=await build({stdin:{contents:"import a from './reviewed-accepted-page-associations.json';import b from './positive-approved-semantic-reference-index.json';globalThis.approved={a,b};",resolveDir:process.cwd()+'/src'},bundle:true,write:false,platform:'browser',format:'iife',plugins:[coreDraftCataloguePlugin()]});
 const decoded=[];const vm={atob:s=>{decoded.push(s.length);return atob(s);},TextDecoder,TextEncoder};
 runInNewContext('Object.defineProperty(Uint8Array,"fromBase64",{value:undefined,configurable:true});\n'+output.outputFiles[0].text,vm);
 assert.equal(decoded.length,0,'no approved data decoded on module startup');const {a,b}=vm.approved;
 assert.equal(a.ledgerSHA,pack.ledgerSHA);assert.equal(decoded.length,1);assert.equal(a.pairs.length,pack.pairs.length);assert.equal(decoded.length,1);assert.equal(JSON.stringify(a.pairs),JSON.stringify(pack.pairs));
 assert.equal(b.associationFileSHA,positive.associationFileSHA);assert.equal(decoded.length,2);assert.equal(JSON.stringify(b.canonicalRefs),JSON.stringify(positive.canonicalRefs));assert.equal(decoded.length,2);
});
import manuals from '../src/public-draft-result-pack.json' with {type:'json'};import klaHistory from '../src/current-kla-cursor-725-semantic-revision.json' with {type:'json'};import cornellHistory from '../src/current-cornell-mask-history-semantic-revision.json' with {type:'json'};
test('final corrected full phrases are the only positive source candidates, old fragments are audit-only',async()=>{
 const noModel=()=>{throw Error('known corrected full phrase must not infer');};const utah=manuals.find(x=>x.id==='kla-tencor-utah'),az=manuals.find(x=>x.id==='kla-arizona-p15'),corp=manuals.find(x=>x.id==='asml-cornell-stepper-training');const st=utah.body[3].lines.slice(17,19).join(' '),target='7.2.5 進行平均量測時，可將每條游標線拆分為兩條，分別量測每組兩條游標線之間的平均高度。';
 assert.equal(readPositiveApprovedSense(st).translation,target);for(const [d,page] of [[utah,4],[az,5]]){assert.equal(readPositiveApprovedSense(st,{edition:d.rawSHA,page,kind:'body-group'}).translation,target);for(const source of d.body[page-1].lines.slice(17,19))assert.equal(readPositiveApprovedSense(source),null);}
 assert.equal((await renderText(st,parseGlossary(defaultTerms('litho')),noModel,{maintenanceContext:true})).text,target);
 const source=corp.body[0].lines[7]+' '+corp.body[1].lines[0],p=readPositiveApprovedSense(source);assert.equal(p.candidateCount,1);assert.match(p.translation,/由雷射干涉儀控制的可程式化光罩製作曝光系統，起初使用主光罩/u);assert.doesNotMatch(p.translation,/控制系統用於製作光罩的曝光系統/u);assert.equal(readPositiveApprovedSense(source,{edition:corp.rawSHA,page:1,kind:'body-group'}).translation,p.translation);assert.equal(readPositiveApprovedSense(corp.body[1].lines[0]),null);
 for(const h of [klaHistory,cornellHistory])for(const r of h.retiredPairs)assert.ok(!pack.pairs.some(p=>p.sourceSHA===r.sourceSHA&&p.targetSHA===r.targetSHA));
 assert.equal(readPositiveApprovedSense('Man Load').status,'approved-scope-required');assert.equal(readPositiveApprovedSense('Man Load',{edition:utah.rawSHA,page:5,kind:'body'}).translation,'手動裝卸');assert.equal(readPositiveApprovedSense('Man Load',{edition:az.rawSHA,page:6,kind:'body'}).translation,'手動裝載');
});

import fresh from '../src/fresh-qualified-native-source-association-proof.json' with {type:'json'};
import {verifyFreshSourceAssociationProof,installFreshSourceAssociationCustody} from '../scripts/install-fresh-source-association-custody.mjs';
import {readAcceptedPageAssociation,acceptedReviewedContextualSeedsForPage} from '../src/reviewed-accepted-page-associations.mjs';
test('actual fresh source-owner custody installs complete approved meanings without granting old frame authority or ambiguous source scopes',()=>{
 const H=x=>createHash('sha256').update(x).digest('hex');
 assert.equal(fresh.proofs.length,5);
 let superseded=0,added=0;
 for(const row of fresh.proofs){const {evidenceSHA,...q}=row;assert.ok(verifyFreshSourceAssociationProof(q));assert.equal(H(JSON.stringify(q)),evidenceSHA);
  const corrected=q.sourceSHA===currentFo20.sourceSHA&&q.targetSHA===currentFo20.priorTargetSHA&&evidenceSHA===currentFo20.priorEvidenceSHA&&q.edition===currentFo20.edition&&q.page===currentFo20.page&&q.kind===currentFo20.kind;const effective=corrected?currentFo20.translation:q.target,effectiveEvidence=corrected?currentFo20.evidenceSHA:evidenceSHA;if(corrected)assert.equal(H(q.target),currentFo20.priorTargetSHA);const hit=readAcceptedPageAssociation(q);assert.equal(hit?.translation,effective);assert.equal(hit?.evidenceSHA,effectiveEvidence);assert.equal(hit?.paintAuthority,false);assert.equal(hit?.saveAuthority,false);assert.equal(hit?.automaticStore,false);
  const sense=readPositiveApprovedSense(q.source,q);assert.equal(sense?.translation,effective);assert.equal(sense?.scope,'exact-source-origin');assert.equal(sense?.candidateCount,1);
  assert.equal(readAcceptedPageAssociation({...q,source:q.source+' extra'}),null);
  if(q.kind==='body-group')assert.notEqual(readAcceptedPageAssociation({...q,source:q.members[0].source})?.translation,q.target);
  if(q.superseded){superseded++;assert.ok(!acceptedReviewedContextualSeedsForPage(q.edition,q.page).some(s=>s.unitSha===q.sourceSHA&&s.targetSha===q.superseded.targetSHA));assert.ok(!pack.pairs.find(p=>p.sourceSHA===q.sourceSHA&&p.targetSHA===q.superseded.targetSHA).origins.some(o=>o.edition===q.edition&&o.page===q.page&&o.kind===q.kind));}
  else{added++;assert.equal(readPositiveApprovedSense(q.source)?.translation,effective);}
  for(const bad of [{...q,sourceRosterSHA:'0'.repeat(64)},{...q,target:q.target+'錯'},{...q,members:q.members.map((m,i)=>i===0?{...m,membershipCurrent:false}:m)},{...q,paintAuthority:true}])assert.equal(verifyFreshSourceAssociationProof(bad),false);
 }
 assert.equal(added,4);assert.equal(superseded,1);
 const [row]=fresh.proofs;assert.throws(()=>installFreshSourceAssociationCustody({pack,index:positive,proofs:[row],packSHA:positive.associationFileSHA}),/scope collision/);
});

import rotated from '../src/current-rotated-canonical-association-custody.json' with {type:'json'};
import {verifyRotatedCanonicalAssociation} from '../scripts/install-rotated-canonical-association-custody.mjs';
test('actual current rotated canonical source replaces malformed aliases without learning held origins or changing archive',()=>{
 const canonical=new Set(),scopes=new Set();for(const q of rotated.proofs){
  assert.ok(verifyRotatedCanonicalAssociation(q));assert.equal(verifyRotatedCanonicalAssociation({...q,source:q.source+' extra'}),false);assert.equal(verifyRotatedCanonicalAssociation({...q,page:6}),false);
  const a=readAcceptedPageAssociation(q),b=readPositiveApprovedSense(q.source,q),c=readPositiveApprovedSense(q.source);assert.equal(a?.translation,q.target);assert.equal(a?.evidenceSHA,q.evidenceSHA);assert.equal(b?.translation,q.target);assert.equal(c?.translation,q.target);assert.equal(a?.paintAuthority,false);assert.equal(a?.saveAuthority,false);
  assert.equal(readAcceptedPageAssociation({...q,source:q.priorMalformedSource}),null);assert.equal(readPositiveApprovedSense(q.priorMalformedSource),null);canonical.add(q.sourceSHA+':'+q.targetSHA);scopes.add(q.edition+':'+q.page+':'+q.sourceSHA);
 }
 assert.equal(canonical.size,9);assert.equal(scopes.size,15);assert.equal(rotated.retiredPairs.length,10);assert.equal(rotated.retiredPairs.flatMap(r=>r.heldOrigins).length,3);for(const r of rotated.retiredPairs){assert.ok(!pack.pairs.some(p=>p.sourceSHA===r.sourceSHA&&p.targetSHA===r.targetSHA));for(const o of r.heldOrigins)assert.equal(readAcceptedPageAssociation({...o,source:r.oldSource}),null);}
});

import currentRevision from '../src/current-qualified-semantic-revision-custody.json' with {type:'json'};
import {verifyQualifiedSemanticRevision,installQualifiedSemanticRevision} from '../scripts/install-current-qualified-semantic-revision.mjs';
test('four independently qualified current complete source members replace sole old contexts, without repaint authority or duplicate known header',()=>{
 const H=x=>createHash('sha256').update(x).digest('hex');assert.equal(currentRevision.proofs.length,4);
 for(const q of currentRevision.proofs){
  assert.ok(verifyQualifiedSemanticRevision(q));assert.ok(!pack.pairs.some(p=>p.sourceSHA===q.sourceSHA&&p.targetSHA===q.retired.targetSHA));const a=readAcceptedPageAssociation(q),b=readPositiveApprovedSense(q.source,q),c=readPositiveApprovedSense(q.source);
  assert.equal(a?.translation,q.target);assert.equal(a?.evidenceSHA,q.evidenceSHA);assert.equal(b?.translation,q.target);assert.equal(c?.translation,q.target);assert.equal(a?.paintAuthority,false);assert.equal(a?.saveAuthority,false);
  for(const delta of [{source:q.source+' extra'},{target:q.target+'錯'},{ordinal:q.ordinal+1},{page:q.page+1},{saveAuthority:true},{placement:{...q.placement,translation:q.retired.translation}}]){
   const {evidenceSHA,...candidate}={...q,...delta};assert.equal(verifyQualifiedSemanticRevision({...candidate,evidenceSHA:H(JSON.stringify(candidate))}),false);
  }
 }
 const header="PM PROCEDURE USING FOAMTEC'S PM KIT (CONT’D):",first=currentRevision.proofs[0],historical=pack.pairs.find(p=>p.sourceSHA===H(header)&&p.translation==='使用豐美國際保養套件的保養程序（續）：');assert.ok(historical?.origins.some(o=>o.edition===first.edition&&o.page===first.page));const bits=Buffer.from(positive.eligibleBits,'base64'),historicalOrdinal=pack.pairs.indexOf(historical);assert.ok(bits[historicalOrdinal>>3]&(1<<(historicalOrdinal%8)));assert.equal(historical.origins.length,7);assert.equal(readAcceptedPageAssociation({edition:first.edition,page:first.page,kind:'body',source:header})?.translation,historical.translation);assert.equal(readPositiveApprovedSense(header).status,'approved-scope-required');assert.equal(bits[117>>3]&(1<<(117%8)),0);
});
test('Fo01 actual video-link source moves only its exact approved origin; other known scopes remain and step 1 was already correct',()=>{
 const [q]=currentRevision.scopeTransfers;assert.equal(currentRevision.scopeTransfers.length,1);assert.ok(verifyQualifiedSemanticRevision(q));
 const a=readAcceptedPageAssociation(q);assert.equal(a?.translation,q.target);assert.equal(a?.evidenceSHA,q.evidenceSHA);assert.equal(readPositiveApprovedSense(q.source,q)?.translation,q.target);assert.equal(readPositiveApprovedSense(q.source)?.status,'approved-scope-required');
 const old=pack.pairs.find(p=>p.sourceSHA===q.sourceSHA&&p.targetSHA===q.retired.targetSHA);assert.deepEqual(old.origins,q.retired.origins.filter(o=>o.edition!==q.edition));for(const origin of old.origins){assert.equal(readAcceptedPageAssociation({...origin,source:q.source})?.translation,old.translation);}
 const step1=readAcceptedPageAssociation({source:src,edition:q.edition,page:q.page,kind:'body'});assert.equal(step1?.translation,target);
});

test('actual mixed document source binds positive Wafer Reticle PLASMA and printed values before unknown remainder inference',async()=>{
 const source='Inspect Wafer and Reticle after PLASMA conditioning at 25 nm with AB-12345.';
 assert.equal(readPositiveApprovedSense(source),null,'new whole sentence has no invented approved meaning');
 const calls=[],markers=['QZXMNAB0000CDXZQ','QZXMNAB0001CDXZQ','QZXMNAB0002CDXZQ','QZXMNAB0003CDXZQ','QZXMNAB0004CDXZQ'];
 const prompt=`Inspect ${markers[0]} and ${markers[1]} after ${markers[2]} conditioning at ${markers[3]} with ${markers[4]}.`;
 const r=await renderText(source,terms(),async(input,reason)=>{calls.push({input,reason});assert.equal(input,prompt,'the model never receives the already approved senses as undecided English');return `檢查${markers[0]}與${markers[1]}，在${markers[2]}調理後於${markers[3]}使用${markers[4]}。`;},{maintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
 assert.equal(calls.length,1);assert.equal(r.text,'檢查晶圓與光罩，在電漿調理後於25 nm使用AB-12345。');assert.notEqual(r.untranslated,true);
 let knownCalls=0;const whole=await renderText(src,terms(),()=>{knownCalls++;throw Error('approved whole source must not infer');},{maintenanceContext:true});assert.equal(whole.text,target);assert.equal(knownCalls,0);
 const novel='The new inspection report is available.';let novelCalls=0;const fresh=await renderText(novel,terms(),async(input)=>{novelCalls++;assert.ok(input.includes('available'));return '新的檢查報告已經可以取得。';},{maintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});assert.ok(novelCalls>0);assert.equal(fresh.text,'新的檢查報告已經可以取得。');assert.notEqual(fresh.untranslated,true);
});

test('authored whole-source routing never sends current approved senses to unconstrained generation',async()=>{
 const source='Inspect Wafer and Reticle after PLASMA conditioning at 25 nm with AB-12345.';
 const calls=[],markers=['QZXMNAB0000CDXZQ','QZXMNAB0001CDXZQ','QZXMNAB0002CDXZQ','QZXMNAB0003CDXZQ','QZXMNAB0004CDXZQ'];
 const prompt=`Inspect ${markers[0]} and ${markers[1]} after ${markers[2]} conditioning at ${markers[3]} with ${markers[4]}.`;
 const opts={authoredWholeSource:true,maintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false};
 const result=await renderText(source,terms(),async input=>{calls.push(input);assert.equal(input,prompt);return `檢查${markers[0]}與${markers[1]}，在${markers[2]}調理後於${markers[3]}使用${markers[4]}。`;},opts);
 assert.deepEqual(calls,[prompt]);assert.equal(result.text,'檢查晶圓與光罩，在電漿調理後於25 nm使用AB-12345。');assert.notEqual(result.untranslated,true);
 const rejected=[];const invalid=await renderText(source,terms(),async input=>{rejected.push(input);assert.ok(!/\b(?:Wafer|Reticle|PLASMA)\b/u.test(input));return '檢查薄餅與網格，使用血漿。';},opts);
 assert.ok(rejected.length>0);assert.equal(invalid.untranslated,true);assert.equal(invalid.text,'Inspect 晶圓 and 光罩 after 電漿 conditioning at 25 nm with AB-12345.');
});

test('qualified Fo14 bucket lid owner keeps complete stable-base and spill-proof meaning in one exact current scope',()=>{
 const row=fresh.proofs.find(q=>q.evidenceSHA==='2b2d86b97cdcf6ed2fd7d84fd627772fa8a3f260974f5f3186dcd0b0d1f14428');
 assert.ok(row);const d=manuals.find(x=>x.id==='foamtec-14');assert.equal(row.edition,d.rawSHA);assert.equal(row.page,2);assert.equal(row.members[0].ordinal,18);assert.deepEqual(row.members[0].rawNativeIndices,[64,66,67]);assert.equal(row.source,d.body[1].lines[18]);assert.equal(row.target,d.body[1].result[18]);assert.match(row.target,/底部更加穩固.*防止液體溢漏/u);
 assert.equal(pack.pairs.filter(p=>p.sourceSHA===row.sourceSHA).length,1);
 assert.equal(readAcceptedPageAssociation(row).translation,row.target);assert.equal(readAcceptedPageAssociation({...row,page:3}),null);
 assert.equal(readAcceptedPageAssociation({...row,source:row.source.slice(0,-1)}),null);
 assert.equal(readPositiveApprovedSense(row.source).translation,row.target);
});

test('actual independently reopened Fo11 compound SKU is admitted in its exact approved source scope only',()=>{
 const source='HT1700 and HT1701',target='HT1700 及 HT1701',edition='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39',origin={edition,page:1,kind:'body',evidenceSHA:'f0865ac82d71cc78b8a1a0eee2331c11e8a0bcbf92c9bb35dbb6bd95ae45dc98'},p=pack.pairs[3807];
 assert.equal(p.sourceSHA,createHash('sha256').update(source).digest('hex'));assert.equal(p.targetSHA,createHash('sha256').update(target).digest('hex'));assert.deepEqual(p.origins,[origin]);assert.equal(p.translation,target);
 const known=readPositiveApprovedSense(source,origin);assert.equal(known.scope,'exact-source-origin');assert.equal(known.translation,target);assert.equal(known.candidateCount,1);assert.equal(known.paintAuthority,false);assert.equal(known.saveAuthority,false);
 for(const scope of [{},{...origin,page:2},{...origin,edition:'f'.repeat(64)},{...origin,kind:'image'}])assert.deepEqual(readPositiveApprovedSense(source,scope),{status:'approved-scope-required',candidateCount:0});
 assert.notEqual(readPositiveApprovedSense('HT1700 and HT1702',origin)?.translation,target);
});

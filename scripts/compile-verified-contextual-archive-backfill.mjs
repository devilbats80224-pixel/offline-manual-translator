// Rebind owner-retained grouped source text against the exact prior typed
// 51-manual receipts. No original PDF, model, network or durable-store write.
// Only previously trusted current exact complete records may produce a
// Chinese/hash candidate pack. A separate peer authorizes the final pack.
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {bundledReviewedPairSourcePins} from '../src/reviewed-pair-bundled.mjs';
import {reproveContextBatchRelation} from '../src/reviewed-pair-app-bridge.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext,translationIssues} from '../src/translation-quality.mjs';
import {detectDocumentChamber} from '../src/chamber-context.mjs';
import {cassetteFeedProcedureContext} from '../src/procedure-zh.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScope} from '../src/automatic-translation-memory.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),J=x=>H(JSON.stringify(x)),norm=s=>s.trim().replace(/\s+/gu,' '),domain=v=>typeof v==='string'&&!/^(?:fab|litho):(?:edition-local-|document-)[a-f0-9]{64}$/u.test(v)?v:null;
const exactTarget=(s,t)=>typeof t==='string'&&t.length>0&&t.length<=760&&/[\p{Script=Han}]/u.test(t)&&admitsDomainSentence(s,t)&&printedNumericInvariant(s,t).exact&&!translationIssues(s,t,true).length;
const proofKey=r=>JSON.stringify([r.edition,r.page,r.ordinal,r.sourceSHA,r.targetSHA,r.sourceNativeSHA,r.sourceGeometrySHA,r.nativeAnchorSHA]);
export async function compileVerifiedContextualArchiveBackfill({receiptDirectory,archiveDirectory,archiveCustodyPath,priorPackPath,base}){
 if(!/^[a-f0-9]{40}$/u.test(base))throw Error('base-identity');
 const indexBytes=await readFile(join(receiptDirectory,'owner-index.json')),summaryBytes=await readFile(join(receiptDirectory,'current-product-qa-summary.json')),custodyBytes=await readFile(archiveCustodyPath),priorBytes=await readFile(priorPackPath);
 if(H(indexBytes)!=='6370f11b374ecbccb2bf861218bb7660fe663dc557fc51c161abbc0b349847b7'||H(summaryBytes)!=='c685fb81762da60ba34bc241efe6869aa3ff96e1bd409ad160c4f12f16ce0d31'||H(custodyBytes)!=='9f2cdd769e3ba39e75e49a4a6e4f30c12ef0a0b98b67c7154dbab0af714f40be'||H(priorBytes)!=='6f640cb3270230a36ce08abc5fb3463a9993aca40ed8e945fca33914a69ca373')throw Error('receipt-identity');
 const index=JSON.parse(indexBytes),summary=JSON.parse(summaryBytes),ledger=summary.defectLedger.tmProvenance,priorAudit=JSON.parse(custodyBytes),prior=JSON.parse(priorBytes),byDoc=new Map(),ledgerKeys=new Set(ledger.entries.map(proofKey));
 if(ledger.summary.observations!==9893||ledger.entries.length!==1404||index.shards.length!==12||prior.rows.length!==143)throw Error('cohort-identity');
 for(const pin of index.shards){const bytes=await readFile(join(receiptDirectory,'current-product-qa-'+pin.shard+'.json'));if(bytes.length!==pin.receiptBytes||H(bytes)!==pin.receiptSHA)throw Error('shard-identity');const shard=JSON.parse(bytes);
  if(shard.packageSha!==summary.packageSha||shard.run!==summary.run||shard.publicCommit!==summary.publicCommit)throw Error('package-identity');
  for(const d of shard.receipts){if(byDoc.has(d.id)||!/^[a-z0-9-]+$/u.test(d.id)||!d.successful||d.pagesObserved.length!==d.pages)throw Error('document-identity');byDoc.set(d.id,d);}
 }
 const oldKeys=new Map(prior.rows.map(r=>[r.key,r])),registry=bundledReviewedPairSourcePins().filter(r=>r.role==='complete-native-prose'&&['verified-relation','context-verified-relation','approved-complete','page-local-context-verified'].includes(r.state)),byEdition=new Map();
 for(const r of registry){const v=byEdition.get(r.edition)??[];v.push(r);byEdition.set(r.edition,v);}
 const stats={registry:registry.length,typedExact:0,ledgerExact:0,archiveMissing:0,archiveHashDrift:0,completeDocuments:0,incompleteContext:0,scopeMismatch:0,contextMismatch:0,strictQAHeld:0,deterministicHeld:0,termConflict:0,providerHeld:0,oldKey:0,newKey:0,ambiguous:0},newRows=[],verifiedDocs=new Set();let attemptedProvider=0;
 for(const [id,d] of byDoc){
  const rr=byEdition.get(d.sourceSha)??[];if(!rr.length)continue;
  let ab;try{ab=await readFile(join(archiveDirectory,id,'units.jsonl'));}catch{stats.archiveMissing+=rr.length;continue;}
  const priorDoc=priorAudit.documents.find(q=>q.document===id&&q.editionSHA===d.sourceSha);
  if(!priorDoc||H(ab)!==priorDoc.archiveSHA){stats.archiveHashDrift+=rr.length;continue;}
  const archive=new Map();for(const z of ab.toString('utf8').trim().split('\n').map(JSON.parse)){const p=Number(z.uid.split(':')[0]),a=archive.get(p)??[];a.push(z);archive.set(p,a);}
  const contexts=new Map();
  for(const p of d.pagesObserved){const a=archive.get(p.page)??[],body=p.rows.filter(r=>r.kind==='body');if(a.length===body.length&&a.length===p.bodySourceNonemptyCount&&p.bodyPaired&&p.omittedRows===0&&body.every((r,i)=>r.ordinal===i+1&&H(a[i].source)===r.sourceSHA))contexts.set(p.page,a.map(q=>q.source));}
  const complete=contexts.size===d.pages&&Array.from({length:d.pages},(_,i)=>contexts.has(i+1)).every(Boolean);if(complete)stats.completeDocuments++;
  const sections=complete?Array.from({length:d.pages},(_,i)=>({p:i+1,units:contexts.get(i+1).map(t=>({text:t,orig:t}))})):null;
  let profile,scope,defaults,terms,catalog,lexical,chamber,feed,front;
  if(complete){profile=detectDocumentProfile(sections);scope=detectAutomaticMemoryScope(sections);defaults=parseGlossary(defaultTerms(profile));catalog=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]);lexical=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:catalog,reviewed:reviewedCorpusTerms(sections,d.sourceSha),reviewedAuthoritative:!!verifiedPublicSource(d.sourceSha)});terms=lexical.terms;chamber=profile==='fab'?detectDocumentChamber(sections,profile)?.scope??null:null;feed=cassetteFeedProcedureContext(sections,verifiedPublicSource(d.sourceSha));front=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.orig));}
  for(const r of rr){
   const p=d.pagesObserved[r.page-1],obs=p?.rows.find(v=>v.kind==='body'&&v.ordinal===r.ordinal);
   if(!obs||obs.sourceSHA!==r.sourceSHA||obs.targetSHA!==r.targetSHA||p.sourceNativeSHA!==r.sourceNativeSHA||p.sourceGeometrySHA!==r.sourceGeometrySHA||obs.sourceAnchorSHA!==r.nativeAnchorSHA)continue;
   stats.typedExact++;if(ledgerKeys.has(proofKey(r)))stats.ledgerExact++;
   if(!complete){stats.incompleteContext++;continue;}
   const lines=contexts.get(r.page),i=r.ordinal-1,s=lines[i],prev=lines[i-1]??contexts.get(r.page-1)?.at(-1)??null,nxt=lines[i+1]??contexts.get(r.page+1)?.[0]??null;
   if(H(s)!==r.sourceSHA||profile!==r.profile||scope!==r.scope){stats.scopeMismatch++;continue;}
   const ph=prev===null?'document-start':H(prev),nh=nxt===null?'document-end':H(nxt);
   const contextSHA=r.state==='page-local-context-verified'?J(['reviewed-page-local-context-v1',r.role,r.sourceSHA,J(lines),ph,nh,r.profile,r.scope]):J(['reviewed-native-context-v1',r.profile,r.scope,r.role,ph,r.sourceSHA,nh]);
   if(contextSHA!==r.contextSHA){stats.contextMismatch++;continue;}
   if(catalogConflict(s,catalog)||scopedLexicalConflict(s,lexical)){stats.termConflict++;continue;}
   const near=n=>contexts.has(r.page+n)?{page:r.page+n,lines:contexts.get(r.page+n)}:null,ctx={profile,nativePageLines:lines,nativeDocumentLines:front,nativeAdjacentPageLines:{prev:near(-1),next:near(1)},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(front),documentScope:scope,automaticMemoryScope:scope,documentDigest:r.edition,sourcePage:r.page,sourceOrdinal:i,chamberScope:chamber,cassetteFeedContext:feed};
   let t=r.target;if(r.state!=='approved-complete')t=await reproveContextBatchRelation(s,r.targetSHA,terms,ctx,r);
   if(!exactTarget(s,t)||H(t)!==r.targetSHA){stats.strictQAHeld++;continue;}
   const before=attemptedProvider,deny=()=>{attemptedProvider++;throw Error('provider disabled');};let pass=true;
   for(const map of [terms,defaults]){try{const out=await renderText(s,map,deny,{...ctx,allowSentenceRetry:false,allowInstructionRetry:false});if(out.text!==t||out.verifiedProcedure!==true||out.review||out.issue||out.untranslated||out.pageBoundRecovery||out.sourceOnlyCandidate)pass=false;}catch{pass=false;}}
   if(attemptedProvider!==before){stats.providerHeld++;continue;}if(!pass){stats.deterministicHeld++;continue;}
   const termStamp=JSON.stringify([...Map.prototype.entries.call(terms)].filter(([k])=>s.toLowerCase().includes(k.toLowerCase())).sort((a,b)=>a[0].localeCompare(b[0])));
   const key=J(['verified-contextual-complete-v2','en','zh-Hant-TW','complete-procedure',norm(s),prev===null?['document-start']:['previous',norm(prev)],nxt===null?['document-end']:['next',norm(nxt)],[profile,domain(scope),domain(scope),chamber,feed,ctx.maintenanceContext,ctx.documentMaintenanceContext],termStamp]);
   const old=oldKeys.get(key);if(old){if(old.targetSHA!==r.targetSHA)stats.ambiguous++;else stats.oldKey++;continue;}
   newRows.push({key,translation:t,edition:r.edition,page:r.page,ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,contextSHA:r.contextSHA,reviewEvidenceSHA:r.reviewEvidenceSHA});verifiedDocs.add(id);
  }
 }
 const seen=new Map(),conflicts=new Set();for(const r of newRows){const old=seen.get(r.key);if(old&&old.targetSHA!==r.targetSHA)conflicts.add(r.key);else if(!old)seen.set(r.key,r);}
 const added=[...seen.values()].filter(r=>!conflicts.has(r.key));stats.newKey=added.length;stats.ambiguous+=conflicts.size;
 return {pack:{schema:prior.schema,base,rows:[...prior.rows,...added]},summary:{...stats,prior:prior.rows.length,added:added.length,combined:prior.rows.length+added.length,documents:verifiedDocs.size,providerAttemptsHeld:attemptedProvider,authority:'independent-current-source-required'}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{const [receiptDirectory,archiveDirectory,archiveCustodyPath,priorPackPath,base,output]=process.argv.slice(2);if(!output)throw Error('usage');
 const {pack,summary}=await compileVerifiedContextualArchiveBackfill({receiptDirectory,archiveDirectory,archiveCustodyPath,priorPackPath,base}),payload=JSON.stringify(pack)+'\n';await writeFile(output,payload,{flag:'wx',mode:0o600});console.log(JSON.stringify({...summary,packSHA:H(payload)}));
 }catch{console.error(JSON.stringify({stage:'verified-contextual-archive-backfill-held'}));process.exitCode=1;}
}

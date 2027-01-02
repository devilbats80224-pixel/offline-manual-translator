import {restoreCurrentFo13TopSourceAuthority} from './restore-current-fo13-top-source-authority.mjs';
import {verifyCurrentMitGasOwnerSource} from './verify-current-mit-gas-owner-source.mjs';
import {recoverCurrentUtahPositiveTitle} from './recover-current-utah-positive-title.mjs';
// Explicit local audited corpus input; never auto-approve new associations.
// Source text remains in existing authorized evidence, target text remains
// in the single installed accepted association pack.
import {readFile,writeFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {resolve,join} from 'node:path';
import {verifyFreshSourceAssociationProof} from './install-fresh-source-association-custody.mjs';
import {verifyQualifiedSemanticRevision} from './install-current-qualified-semantic-revision.mjs';
import {verifyRotatedCanonicalAssociation} from './install-rotated-canonical-association-custody.mjs';
import {verifyCurrentQualifiedGraphicOriginMembership} from './verify-current-qualified-graphic-origin.mjs';
const [auditDir,outFile='src/positive-approved-semantic-reference-index.json',deltaEvidence]=process.argv.slice(2);
if(!auditDir)throw Error('Expected the existing independently audited source catalogue directory');
const H=x=>createHash('sha256').update(x).digest('hex'),N=x=>x.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim(),T=x=>x.normalize('NFKC').replace(/\s+/gu,' ').trim();
const read=async n=>JSON.parse(await readFile(join(auditDir,n),'utf8')),readLines=async n=>(await readFile(join(auditDir,n),'utf8')).trim().split('\n').filter(Boolean).map(JSON.parse);
const packBytes=await readFile('src/reviewed-accepted-page-associations.json'),pack=JSON.parse(packBytes);
const census=await read('all-approved-semantic-default-audit-receipt.json'),independent=await read('balanced-known-v8-independent-audit.json');
if(independent.eligibleRelationshipsCovered!==census.trainEligibleCurrentPairs||independent.reservedHeldoutOverlap!==0||independent.newPublicCandidatesIncluded!==0)throw Error('Exact current source independent audit required');
const baseline=await readLines('all-current-association-audit.jsonl'),canon=await readLines('raw-model-canonical-known-probe-plan.jsonl'),clusters=await read('all-approved-ambiguity-clusters.json');
if(baseline.length!==census.currentAssociationPairs||baseline.filter(x=>x.status==='verified-train-eligible').length!==independent.eligibleRelationshipsCovered||canon.length!==independent.canonicalInputs)throw Error('Original exact audit count mismatch');
let latestMitScopeKey=null;
const current=[],newKeys=new Set(),retiredCanonicalKeys=new Set(),scopeOnlyKeys=new Set(),pairKey=x=>x.sourceSHA+':'+x.targetSHA,originKey=o=>[o.edition,o.page,o.kind,o.evidenceSHA].join(':'),oldByPair=new Map(baseline.map(x=>[pairKey(x),x])),currentByPair=new Map(pack.pairs.map(x=>[pairKey(x),x]));
if(oldByPair.size!==baseline.length||currentByPair.size!==pack.pairs.length)throw Error('Duplicate audited relationship');
const finalSHA=H(packBytes);
if(census.associationSHA!==finalSHA){
 if(!deltaEvidence)throw Error('Current source delta requires exact existing archive census');
 const archive=JSON.parse(await readFile(deltaEvidence,'utf8')),proofPack=JSON.parse(await readFile('src/current-source-context-association-proof.json','utf8')),corrections=JSON.parse(await readFile('src/retained-local-terminology-corrections.json','utf8'));
 const custody=await Promise.all(['current-kla-cursor-725-semantic-revision.json','current-cornell-mask-history-semantic-revision.json','current-rotated-canonical-association-custody.json','current-qualified-semantic-revision-custody.json'].map(n=>readFile('src/'+n,'utf8').then(JSON.parse)));
 if(archive.summary.associationSHA!==census.associationSHA||archive.summary.docs!==51||archive.summary.pages!==384||proofPack.schema!=='current-source-context-association-proof-pack-v1'||custody.some(v=>v.sourceOnly!==true||v.semanticApproved!==false))throw Error('Current delta source custody mismatch');
 const roleKey=(edition,page,kind,ordinal)=>[edition,page,kind,ordinal].join(':'),sourceRows=new Map(archive.rows.map(r=>[roleKey(r.edition,r.page,r.kind,r.ordinal),r])),correctedRows=new Map(corrections.flatMap(c=>c.rows.map(r=>[roleKey(c.edition,c.page,'body',r.ordinal),{...r,afterSHA:c.afterSHA}]))),retired=new Map(custody.flatMap(x=>x.retiredPairs).map(x=>[pairKey(x),x])),proofsByOrigin=new Map(),proofByPair=new Map();
 for(const q of proofPack.proofs){const {evidenceSHA,...w}=q;if(H(JSON.stringify(w))!==evidenceSHA)throw Error('Current delta proof digest');const p=currentByPair.get(pairKey(q));if(!p||!p.origins.some(o=>o.edition===q.edition&&o.page===q.page&&o.kind===q.kind&&o.evidenceSHA===evidenceSHA))throw Error('Unbound current delta proof');const sources=[],targets=[];
  if(q.scopeOnly===true){const parent=proofPack.proofs.find(x=>x.evidenceSHA===q.parentGroupEvidenceSHA);if(q.kind!=='body'||q.members?.length!==1||!parent||parent.scopeOnly===true||parent.kind!=='body-group'||parent.edition!==q.edition||!parent.members.some(m=>m.page!==parent.page)||!parent.members.some(m=>JSON.stringify(m)===JSON.stringify(q.members[0]))||q.members[0].page!==q.page||!/^([a-f0-9]{64})$/u.test(q.qualifiedCaptureSHA??'')||!/^([a-f0-9]{64})$/u.test(q.qualifiedReviewSHA??''))throw Error('Scoped complete source group member not bound');}

  for(const m of q.members){const key=roleKey(q.edition,m.page,m.kind,m.ordinal),r=sourceRows.get(key);if(!r||H(r.source)!==m.sourceSHA)throw Error('Current source member mismatch');sources.push(r.source);if(H(r.target)===m.targetSHA)targets.push(r.target);else{const corrected=correctedRows.get(key);if(!corrected||corrected.source!==r.source||corrected.oldTarget!==r.target||H(corrected.target)!==m.targetSHA||corrected.afterSHA!==m.frame.afterSHA)throw Error('Current corrected target member mismatch');targets.push(corrected.target);}}
  const source=sources.join(' '),readTarget=targets.join('');if(H(source)!==q.sourceSHA||H(readTarget)!==q.currentReadingTargetSHA||H(p.translation)!==q.targetSHA||p.translation.replace(/\s+/gu,'')!==readTarget.replace(/\s+/gu,''))throw Error('Complete current delta source/target mismatch');
  const origin={edition:q.edition,page:q.page,kind:q.kind,evidenceSHA};proofsByOrigin.set(pairKey(q)+':'+originKey(origin),q);proofByPair.set(pairKey(q),source);if(q.scopeOnly===true)scopeOnlyKeys.add(N(source));
 }
 // A current qualified adjacent graphic may be a complete source where
 // the old archived OCR held only a fragment. This separately authenticated
 // source origin cannot create a new canonical pair or copy a visual frame.
 for(const q of proofPack.graphicOrigins??[]){
  if(!verifyCurrentQualifiedGraphicOriginMembership(q,pack,baseline))throw Error('Current qualified graphic origin proof');
  const key=pairKey(q)+':'+originKey({edition:q.edition,page:q.page,kind:q.kind,evidenceSHA:q.evidenceSHA});
  if(proofsByOrigin.has(key))throw Error('Duplicate current graphic origin proof');
  proofsByOrigin.set(key,q);
 }
 // Independently retained fresh source/capture receipts can admit exact
 // semantic text without superseding historical visual archive bytes.
 const fresh=JSON.parse(await readFile('src/fresh-qualified-native-source-association-proof.json','utf8'));
 if(fresh.schema!=='fresh-qualified-native-source-association-proof-pack-v1')throw Error('Fresh source proof schema');
 for(const row of fresh.proofs){const {evidenceSHA,...q}=row;if(!verifyFreshSourceAssociationProof(q)||H(JSON.stringify(q))!==evidenceSHA)throw Error('Fresh source owner proof digest');
  const p=currentByPair.get(pairKey(q)),origin={edition:q.edition,page:q.page,kind:q.kind,evidenceSHA};
  if(!p||p.translation!==q.target||!p.origins.some(o=>originKey(o)===originKey(origin)))throw Error('Fresh source association origin unbound');
  if(q.superseded){const old=currentByPair.get(q.sourceSHA+':'+q.superseded.targetSHA);if(!old||old.translation!==q.superseded.translation||old.origins.some(o=>originKey(o)===originKey(q.superseded.origin))||pack.seeds.some(s=>s.edition===q.edition&&s.page===q.page&&s.unitSha===q.sourceSHA&&s.targetSha===q.superseded.targetSHA))throw Error('Fresh superseded origin still active');}
  proofsByOrigin.set(pairKey(q)+':'+originKey(origin),q);proofByPair.set(pairKey(q),q.source);
 }
 const rotated=custody[2];
 for(const row of rotated.proofs){if(!verifyRotatedCanonicalAssociation(row))throw Error('Rotated canonical source owner proof');
  const {evidenceSHA,...q}=row,p=currentByPair.get(pairKey(q)),origin={edition:q.edition,page:q.page,kind:q.kind,evidenceSHA};
  if(!p||p.translation!==q.target||!p.origins.some(o=>originKey(o)===originKey(origin))||currentByPair.has(q.priorMalformedSourceSHA+':'+q.targetSHA))throw Error('Rotated canonical source supersession unbound');
  proofsByOrigin.set(pairKey(q)+':'+originKey(origin),q);proofByPair.set(pairKey(q),q.source);
 }
 for(const q of [...custody[3].proofs,...(custody[3].scopeTransfers??[])]){if(!verifyQualifiedSemanticRevision(q))throw Error('Current qualified semantic revision proof');const p=currentByPair.get(pairKey(q)),origin={edition:q.edition,page:q.page,kind:q.kind,evidenceSHA:q.evidenceSHA};if(!p||p.translation!==q.target||!p.origins.some(o=>originKey(o)===originKey(origin))||(q.scopeOnly===true?!currentByPair.has(pairKey(q.retired))||currentByPair.get(pairKey(q.retired)).origins.some(o=>o.edition===q.edition&&o.page===q.page&&o.kind===q.kind):currentByPair.has(pairKey(q.retired)))||pack.seeds.some(s=>s.edition===q.edition&&s.page===q.page&&s.unitSha===q.sourceSHA&&s.targetSha===q.retired.targetSHA))throw Error('Current qualified semantic revision supersession unbound');proofsByOrigin.set(pairKey(q)+':'+originKey(origin),q);proofByPair.set(pairKey(q),q.source);}
 const mit=JSON.parse(await readFile('src/current-mit-gas-owner-source-approval.json','utf8')),mitDocs=JSON.parse(await readFile('src/public-draft-result-pack.json','utf8')),mitProof=await verifyCurrentMitGasOwnerSource(mit,pack,mitDocs);
 if(!mitProof)throw Error('MIT exact current independently qualified gas-list owner');
 const mitKey=pairKey(mit),mitOrigin={edition:mit.edition,page:mit.page,kind:mit.kind,evidenceSHA:mit.evidenceSHA};proofsByOrigin.set(mitKey+':'+originKey(mitOrigin),mit);proofByPair.set(mitKey,mitProof.source);scopeOnlyKeys.add(N(mitProof.source));latestMitScopeKey=mit.canonicalSourceKey;
 for(const x of baseline){if(!currentByPair.has(pairKey(x))){const r=retired.get(pairKey(x));if(!r||r.translation!==x.target)throw Error('Prior approved relationship disappeared without exact correction custody');retiredCanonicalKeys.add(N(x.source));}}
 for(const p of pack.pairs){const k=pairKey(p),old=oldByPair.get(k);const oldOrigins=new Set((old?.origins??[]).map(originKey));for(const o of p.origins)if(!oldOrigins.has(originKey(o))&&!proofsByOrigin.has(k+':'+originKey(o)))throw Error('Current new origin not independently source-bound');
  if(old){current.push(old);continue;}
  const source=proofByPair.get(k);if(!source||H(source)!==p.sourceSHA)throw Error('Current added relationship not independently source-bound');newKeys.add(k);current.push({source,target:p.translation,sourceSHA:p.sourceSHA,targetSHA:p.targetSHA,status:'verified-train-eligible',origins:p.origins});
 }
}else current.push(...baseline);
const ordinal=new Map(pack.pairs.map((p,i)=>[p.sourceSHA+':'+p.targetSHA,i])),eligible=new Set(),by=new Map();
for(const x of current){
 const index=ordinal.get(x.sourceSHA+':'+x.targetSHA);
 if(index===undefined||typeof x.source!=='string'||H(x.source)!==x.sourceSHA||H(x.target)!==x.targetSHA||pack.pairs[index].translation!==x.target)throw Error('Current source and target mismatch');
 if(x.status!=='verified-train-eligible')continue;eligible.add(index);const k=N(x.source),rows=by.get(k)??[];rows.push(x);by.set(k,rows);
}
const retainedEligible=baseline.filter(x=>x.status==='verified-train-eligible'&&currentByPair.has(pairKey(x))).length;if(eligible.size!==retainedEligible+newKeys.size)throw Error('Final eligible count mismatch');
const refs={},scope=new Set([...clusters.map(c=>H(c.sourceKey)),...Array.from(scopeOnlyKeys,H)]),originalCanon=new Map(canon.map(x=>[N(x.input),x]));
for(const x of canon){const k=N(x.input),match=by.get(k)?.find(p=>T(p.target)===T(x.expected));if(match&&!scope.has(H(k)))refs[H(k)]=ordinal.get(match.sourceSHA+':'+match.targetSHA);}
for(const k of new Set(current.filter(x=>newKeys.has(pairKey(x))).map(x=>N(x.source)))){
 const key=H(k);if(scope.has(key))continue;const rows=by.get(k)??[],targets=new Set(rows.map(x=>T(x.target)));
 if(targets.size!==1){delete refs[key];scope.add(key);continue;}
 // A corrected exact known source explicitly supersedes its old approved
 // meaning; no unrelated candidate or negative filter is introduced.
 const x=rows[0],old=originalCanon.get(k);if(old&&T(old.expected)!==T(x.target)&&!retiredCanonicalKeys.has(k)){scope.add(key);delete refs[key];continue;}
 refs[key]=ordinal.get(pairKey(x));
}
const originalCanonHashes=new Set([...originalCanon.keys()].map(H));const actualCanonicalCount=canon.length-[...retiredCanonicalKeys].filter(k=>originalCanon.has(k)&&!by.has(k)).length+Object.keys(refs).filter(k=>!originalCanonHashes.has(k)).length;
const bits=Buffer.alloc(Math.ceil(pack.pairs.length/8));for(const i of eligible)bits[i>>3]|=1<<(i%8);
const baseResult={schema:'exact-current-positive-reference-index-v1',associationFileSHA:finalSHA,associationLedgerSHA:pack.ledgerSHA,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false,pairCount:pack.pairs.length,eligibleBits:bits.toString('base64'),canonicalRefs:refs,scopeRequired:[...scope],canonicalCountAudit:actualCanonicalCount,knownReferenceCount:Object.keys(refs).length};
const recovered=recoverCurrentUtahPositiveTitle(pack,baseResult),mitKey=latestMitScopeKey,sourceResult={...recovered,scopeRequired:[...recovered.scopeRequired.filter(k=>k!==mitKey),...(recovered.scopeRequired.includes(mitKey)?[mitKey]:[])]};
const result=restoreCurrentFo13TopSourceAuthority(pack,sourceResult),approvedCount=[...Buffer.from(result.eligibleBits,'base64')].reduce((n,v)=>n+v.toString(2).replace(/0/g,'').length,0);
await writeFile(resolve(outFile),JSON.stringify(result)+'\n');console.log({references:Object.keys(refs).length,eligible:approvedCount,held:pack.pairs.length-approvedCount,scopeRequired:result.scopeRequired.length,newRelationships:newKeys.size,retiredRelationships:baseline.length-(current.length-newKeys.size),indexSHA:H(JSON.stringify(result)+'\n')});

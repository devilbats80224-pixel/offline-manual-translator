// Source-only association custody, independent of the historical visual
// archive. Never grants paint/save permission or writes an unverified page.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const H=v=>createHash('sha256').update(v).digest('hex'),J=x=>H(JSON.stringify(x)),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function verifyFreshSourceAssociationProof(q){
 if(!q||q.schema!=='fresh-qualified-native-source-association-v1'||q.sourceOnly!==true||q.paintAuthority!==false||q.saveAuthority!==false||q.automaticStore!==false||q.sourceRosterSHA!==q.captureSourceRosterSHA||![q.edition,q.sourceSHA,q.targetSHA,q.sourceRosterSHA,q.captureSHA,q.beforeSHA,q.afterSHA,q.packageSHA,q.reviewSHA,q.ownerReproofSHA].every(hex)||!Array.isArray(q.members)||!q.members.length||!Number.isSafeInteger(q.page)||q.page<1||!['body','body-group'].includes(q.kind)||q.kind==='body'&&q.members.length!==1)return false;
 const raw=new Set(),ord=new Set();for(const m of q.members){if(!Number.isSafeInteger(m.ordinal)||m.ordinal<0||ord.has(m.ordinal)||!hex(m.sourceSHA)||H(m.source)!==m.sourceSHA||!Array.isArray(m.rawNativeIndices)||!m.rawNativeIndices.length||m.membershipCurrent!==true||!m.rawNativeIndices.every(i=>Number.isSafeInteger(i)&&i>=0&&!raw.has(i)&&(raw.add(i),true)))return false;ord.add(m.ordinal);}
 if(H(q.members.map(m=>m.source).join(' '))!==q.sourceSHA||H(q.source)!==q.sourceSHA||H(q.target)!==q.targetSHA)return false;
 if(q.kind==='body-group'&&!q.members.every((m,i)=>i===0||m.ordinal===q.members[i-1].ordinal+1))return false;
 if(q.journal){if(q.journal.journaled!==true||q.journal.ownerBound!==true||q.journal.unresolved!==false||q.journal.productionState!=='verified-current-relation'||q.journal.sourceSHA!==q.sourceSHA||q.journal.targetSHA!==q.targetSHA||!same(q.journal.members,q.members.map(m=>({page:q.page,ordinal:m.ordinal}))))return false;}
 else if(!Array.isArray(q.originalScaleProofSHA)||!q.originalScaleProofSHA.length||!q.originalScaleProofSHA.every(hex))return false;
 if(q.superseded&&(!hex(q.superseded.targetSHA)||H(q.superseded.translation)!==q.superseded.targetSHA||q.superseded.targetSHA===q.targetSHA||q.superseded.origin.edition!==q.edition||q.superseded.origin.page!==q.page||q.superseded.origin.kind!==q.kind||!hex(q.superseded.origin.evidenceSHA)))return false;
 return true;
}
export function installFreshSourceAssociationCustody({pack,index,proofs,packSHA}){
 assert.equal(index.associationFileSHA,packSHA);assert.equal(index.pairCount,pack.pairs.length);assert.equal(index.associationLedgerSHA,pack.ledgerSHA);
 assert.ok(Array.isArray(proofs)&&proofs.length>0);
 const next=structuredClone(pack),ref=structuredClone(index),bits=Buffer.alloc(Math.ceil((pack.pairs.length+proofs.length)/8));Buffer.from(index.eligibleBits,'base64').copy(bits);let added=0,superseded=0;
 const scopes=new Set();
 for(const row of proofs){const {evidenceSHA,...q}=row;assert.ok(verifyFreshSourceAssociationProof(q)&&J(q)===evidenceSHA,'fresh source owner proof');const sk=[q.edition,q.page,q.kind,q.sourceSHA].join(':');assert.ok(!scopes.has(sk),'duplicate source proof');scopes.add(sk);
  const matching=next.pairs.flatMap((p,i)=>p.sourceSHA===q.sourceSHA?[{p,i}]:[]),samePair=matching.find(({p})=>p.targetSHA===q.targetSHA),old=matching.flatMap(({p})=>p.origins.filter(o=>o.edition===q.edition&&o.page===q.page&&o.kind===q.kind).map(o=>({p,o})));
  if(q.superseded){assert.equal(old.length,1);assert.equal(old[0].p.targetSHA,q.superseded.targetSHA);assert.equal(old[0].p.translation,q.superseded.translation);assert.deepEqual(old[0].o,q.superseded.origin);assert.ok(samePair);assert.ok(old[0].p.origins.length>1,'do not discard sole historical pair by this route');old[0].p.origins=old[0].p.origins.filter(o=>o!==old[0].o);next.seeds=next.seeds.filter(s=>!(s.edition===q.edition&&s.page===q.page&&s.unitSha===q.sourceSHA&&s.targetSha===q.superseded.targetSHA));superseded++;
  }else assert.equal(old.length,0,'source scope collision');
  const origin={edition:q.edition,page:q.page,kind:q.kind,evidenceSHA};
  if(samePair){assert.equal(samePair.p.translation,q.target);assert.ok(bits[samePair.i>>3]&(1<<(samePair.i%8)));samePair.p.origins.push(origin);continue;}
  // This source must have no other approved sense. If the canonical source is
  // already known in another normalized spelling, leave the proposal held.
  assert.equal(matching.length,0);const key=H(norm(q.source));assert.ok(!Object.hasOwn(ref.canonicalRefs,key)&&!ref.scopeRequired.includes(key),'normalized source already classified');
  const i=next.pairs.length;next.pairs.push({sourceSHA:q.sourceSHA,targetSHA:q.targetSHA,translation:q.target,origins:[origin]});bits[i>>3]|=1<<(i%8);ref.canonicalRefs[key]=i;added++;
 }
 const bytes=JSON.stringify(next)+'\n';ref.associationFileSHA=H(bytes);ref.pairCount=next.pairs.length;ref.eligibleBits=bits.subarray(0,Math.ceil(next.pairs.length/8)).toString('base64');ref.knownReferenceCount=Object.keys(ref.canonicalRefs).length;ref.canonicalCountAudit+=added;
 return {pack:next,index:ref,bytes,added,superseded};
}

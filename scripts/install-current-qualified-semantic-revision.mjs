import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import manuals from '../src/public-draft-result-pack.json' with {type:'json'};
const H=v=>createHash('sha256').update(v).digest('hex'),J=v=>H(JSON.stringify(v)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x),norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim();
export function verifyQualifiedSemanticRevision(row){
 try{
  const {evidenceSHA,...q}=row;
  if(q.schema!=='current-qualified-native-semantic-revision-v1'||q.sourceOnly!==true||q.paintAuthority!==false||q.saveAuthority!==false||q.automaticStore!==false||q.kind!=='body'||q.verdict!=='independently-qualified-current-ordinary'||J(q)!==evidenceSHA||H(q.source)!==q.sourceSHA||H(q.target)!==q.targetSHA||H(q.retired.translation)!==q.retired.targetSHA||q.sourceSHA!==q.retired.sourceSHA||q.targetSHA===q.retired.targetSHA||![q.captureSHA,q.beforeSHA,q.afterSHA,q.reviewSHA,q.visualProofSHA,q.packageSHA,q.sourceRosterSHA,q.nativeUnitSHA,q.placementSHA].every(hex))return false;
  const m=manuals.find(x=>x.rawSHA===q.edition),units=m?.nativeSkeleton[q.page-1]?.units;
  if(!units||m.rawBytes!==q.sourceRawBytes||J(units.map(u=>u.orig))!==q.sourceRosterSHA||units[q.ordinal]?.orig!==q.source||J(units[q.ordinal])!==q.nativeUnitSHA||!q.placement?.kind||q.placement.source!==q.source||q.placement.translation!==q.target||J(q.placement)!==q.placementSHA||q.placement.previewOnly!==true||q.placement.saveVerified!==false||!Array.isArray(q.actualRowBoxes)||!q.actualRowBoxes.length||!q.actualRowBoxes.every(b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>b[0]&&b[3]>b[1]))return false;
  return (q.scopeOnly===true?q.retired.origins.length>1:q.retired.origins.length===1)&&q.retired.origins.filter(o=>eq(o,q.priorOrigin)).length===1&&q.priorOrigin.edition===q.edition&&q.priorOrigin.page===q.page&&q.priorOrigin.kind===q.kind&&hex(q.priorOrigin.evidenceSHA);
 }catch{return false;}
}
export function installQualifiedSemanticRevision({pack,index,custody,packSHA,indexSHA}){
 assert.equal(custody.schema,'current-qualified-semantic-revision-custody-v1');assert.equal(custody.sourceOnly,true);assert.equal(custody.semanticApproved,false);assert.equal(custody.priorPackSHA,packSHA);assert.equal(custody.priorIndexSHA,indexSHA);assert.equal(index.associationFileSHA,packSHA);assert.equal(index.pairCount,pack.pairs.length);
 const next=structuredClone(pack),ref=structuredClone(index),bits=Buffer.from(index.eligibleBits,'base64'),seen=new Set();
 for(const row of [...custody.proofs,...(custody.scopeTransfers??[])]){
  assert.ok(verifyQualifiedSemanticRevision(row),'exact source/capture/placement proof');const q=row;assert.ok(!seen.has(q.sourceSHA));seen.add(q.sourceSHA);
  const hits=next.pairs.flatMap((p,i)=>p.sourceSHA===q.sourceSHA?[{p,i}]:[]);if(q.scopeOnly===true){
   const old=hits.find(({p})=>p.targetSHA===q.retired.targetSHA),hit=hits.find(({p})=>p.targetSHA===q.targetSHA);
   assert.ok(old&&hit&&eq(old.p,q.retired)&&hit.p.translation===q.target&&bits[hit.i>>3]&(1<<(hit.i%8))&&bits[old.i>>3]&(1<<(old.i%8)));
   assert.equal(hits.flatMap(({p})=>p.origins.filter(o=>o.edition===q.edition&&o.page===q.page&&o.kind===q.kind)).length,1);
   old.p.origins=old.p.origins.filter(o=>!eq(o,q.priorOrigin));hit.p.origins.push({edition:q.edition,page:q.page,kind:q.kind,evidenceSHA:q.evidenceSHA});
   next.seeds=next.seeds.filter(s=>!(s.edition===q.edition&&s.page===q.page&&s.unitSha===q.sourceSHA&&s.targetSha===q.retired.targetSHA));
   continue;
  }
  assert.equal(hits.length,1,'distinct approved meanings must not be replaced by sole-source revision');
  const {p,i}=hits[0];assert.ok(eq(p,q.retired));assert.ok(bits[i>>3]&(1<<(i%8)));assert.equal(ref.canonicalRefs[H(norm(q.source))],i);
  next.pairs[i]={sourceSHA:q.sourceSHA,targetSHA:q.targetSHA,translation:q.target,origins:[{edition:q.edition,page:q.page,kind:q.kind,evidenceSHA:q.evidenceSHA}]};
  next.seeds=next.seeds.filter(s=>!(s.edition===q.edition&&s.page===q.page&&s.unitSha===q.sourceSHA&&s.targetSha===q.retired.targetSHA));
 }
 assert.ok(eq(custody.retiredPairs,custody.proofs.map(q=>q.retired)));const bytes=JSON.stringify(next)+'\n';ref.associationFileSHA=H(bytes);return {pack:next,index:ref,bytes};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pf='src/reviewed-accepted-page-associations.json',ix='src/positive-approved-semantic-reference-index.json',cf='src/current-qualified-semantic-revision-custody.json',a=await readFile(pf),b=await readFile(ix),c=JSON.parse(await readFile(cf));const result=installQualifiedSemanticRevision({pack:JSON.parse(a),index:JSON.parse(b),custody:c,packSHA:H(a),indexSHA:H(b)});
 if(process.argv.includes('--install')){await writeFile(pf,result.bytes);await writeFile(ix,JSON.stringify(result.index)+'\n');}console.log({updated:c.proofs.length,pairCount:result.pack.pairs.length,packSHA:result.index.associationFileSHA,indexSHA:H(JSON.stringify(result.index)+'\n')});
}

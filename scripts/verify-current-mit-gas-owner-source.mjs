import {createHash} from 'node:crypto';
import {contextualPageDigest,verifyReviewedContextualSeedPageBindings} from '../src/private-contextual-reviewed-batch.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyCurrentMitGasOwnerSource(record,pack,documents){
 try{
  const {evidenceSHA,...w}=record;
  if(record.schema!=='current-independent-mit-gas-owner-source-approval-v1'||H(JSON.stringify(w))!==evidenceSHA||record.independentQualifiedSHA!=='aabf6b06b2177bdf39bb90c35bfe9c4956016d3511bd139c8d013ea8a4fabe57'||record.actualSaveReceiptSHA!=='67b57a296d625fa20b5b405c6d033759f5633a7ae0761ea39f0656457b089b71'||record.sourceSHA!=='e05993064adc5028dd852cb959d0de806e526f5d9831ba8fb84b902b21fe20d2'||record.targetSHA!=='f7dd735324009cc9ec9a50f9e53299f38a4e7492ac4c52b5a91a9b2cb628a5ec'||record.sourceOnly!==true||record.paintAuthority!==false||record.saveAuthority!==false||record.automaticStore!==false||record.actualSearchable!==true||record.ordinal!==20||record.page!==1||record.kind!=='body')return null;
  const p=pack.pairs[record.canonicalPairOrdinal],d=documents.find(x=>x.rawSHA===record.edition),section=d?.nativeSkeleton?.[0],u=section?.units?.[20],source=u?.orig,target=p?.translation;
  if(u?.text!==source||H(source)!==record.sourceSHA||H(target)!==record.targetSHA||H(JSON.stringify(u))!==record.rawNativeUnitSHA||H(JSON.stringify(section.units.map(u=>u.orig)))!==record.nativeSourceRosterSHA||d.body[0].result[20]!==target||p.origins.length!==1||p.origins[0].edition!==record.edition||p.origins[0].page!==1||p.origins[0].kind!=='body'||p.origins[0].evidenceSHA!==evidenceSHA||await contextualPageDigest(section)!==record.currentPageSHA)return null;
  const seed=pack.seeds.find(s=>s.edition===record.edition&&s.page===1&&s.unitSha===record.sourceSHA&&s.targetSha===record.targetSHA&&s.pageSha===record.currentPageSHA&&s.reviewSha===record.currentReviewSHA);if(!seed)return null;
  const live=await verifyReviewedContextualSeedPageBindings([{...seed,translation:target}],{doc:{fileDigest:record.edition,sections:d.nativeSkeleton},section});if(live.size!==1)return null;
  return {source,target,origin:p.origins[0]};
 }catch{return null;}
}

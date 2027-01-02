// Independently qualified exact original source custody; no raw page/frame
// artifact and no Store/paint/Save grant. R9 extends R8 once, without changing
// native model weights or offering any retired heading alternative.
import {createHash} from 'node:crypto';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const keys=['edition','page','kind','ordinal','sourceSHA','targetSHA','nativeSourceUnitSHA','nativeSourceRosterSHA','captureSHA','independentReviewSHA','rowProofSHA','beforeSHA','afterSHA'];
export function verifyCurrentR9SourceOwners(proof,pack,documents){
 try{
  if(proof.schema!=='current-r9-independent-source-owner-approval-v1'||proof.sourceOnly!==true||proof.automaticStore!==false||proof.paintAuthority!==false||proof.saveAuthority!==false||proof.ledgerSHA!=='9e8574259e658ed5fa87681628d770c8460f72ad972f41508cce01ccca44b066'||proof.rows.length!==26||proof.canonicalHeadingPairOrdinal!==99||proof.inactiveHeadingPairOrdinal!==117)return null;
  const seen=new Set(),out=[],heading=[];
  for(const r of proof.rows){
   const p=pack.pairs[r.pairOrdinal],d=documents.find(x=>x.rawSHA===r.edition),s=d?.nativeSkeleton?.[r.page-1],u=s?.units?.[r.ordinal],source=u?.orig,target=p?.translation;
   if(r.kind!=='body'||!u||u.text!==source||H(source)!==r.sourceSHA||p.sourceSHA!==r.sourceSHA||H(target)!==r.targetSHA||p.targetSHA!==r.targetSHA||J(u)!==r.nativeSourceUnitSHA||J(s.units.map(u=>u.orig))!==r.nativeSourceRosterSHA||r.scope!==d.id+':'+r.page+':'+r.ordinal||seen.has(r.scope))return null;
   seen.add(r.scope);
   const matching=p.origins.filter(o=>o.edition===r.edition&&o.page===r.page&&o.kind===r.kind&&o.evidenceSHA===r.evidenceSHA);if(matching.length!==1)return null;
   const headingRow=r.pairOrdinal===99;
   if(headingRow){if(d.id!=='foamtec-03'||r.ordinal!==2||!/^PM PROCEDURE USING FOAMTEC'S PM KIT \(CONT’D\):$/u.test(source)||target!=='使用豐美國際保養套件的保養程序（續）：')return null;heading.push(r.page);}
   else if(d.body?.[r.page-1]?.result?.[r.ordinal]!==target||r.semanticOnly===true)return null;
   if(r.semanticOnly===true){
    if(!headingRow||r.page!==8||r.priorPairOrdinal!==117||r.actualSourceSearchCovered!==true||r.actualCurrentTargetIndependentlyQualified!==false||r.wholePageIndependentlyQualified!==false||JSON.stringify(r.otherPhysicalHeldOrdinals)!=='[10]'||!hex(r.actualSourceReceiptSHA)||!hex(r.sameSourceSemanticReferenceSHA))return null;
    const prev=pack.pairs[117];if(prev.sourceSHA!==r.sourceSHA||!prev.origins.some(o=>o.edition===r.edition&&o.page===8&&o.kind==='body'&&o.evidenceSHA===r.priorEvidenceSHA))return null;
    const v={edition:r.edition,page:r.page,kind:r.kind,ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,nativeSourceUnitSHA:r.nativeSourceUnitSHA,nativeSourceRosterSHA:r.nativeSourceRosterSHA,priorEvidenceSHA:r.priorEvidenceSHA,priorPairOrdinal:r.priorPairOrdinal,actualSourceReceiptSHA:r.actualSourceReceiptSHA,beforeSHA:r.beforeSHA,afterSHA:r.afterSHA,actualSourceSearchCovered:r.actualSourceSearchCovered,actualCurrentTargetIndependentlyQualified:r.actualCurrentTargetIndependentlyQualified,wholePageIndependentlyQualified:r.wholePageIndependentlyQualified,otherPhysicalHeldOrdinals:r.otherPhysicalHeldOrdinals,sameSourceSemanticReferenceSHA:r.sameSourceSemanticReferenceSHA};
    if(J({schema:'current-r9-same-source-semantic-only-v1',...v})!==r.evidenceSHA)return null;
   }else{
    if(!['captureSHA','independentReviewSHA','rowProofSHA','beforeSHA','afterSHA'].every(k=>hex(r[k])))return null;
    if(headingRow&&r.priorPairOrdinal===99){if(r.priorEvidenceSHA!==r.evidenceSHA)return null;}
    else {const w=Object.fromEntries(keys.map(k=>[k,r[k]]));if(J({schema:'current-r9-independent-source-owner-v1',...w})!==r.evidenceSHA)return null;}
   }
   out.push({r,source,target,origin:matching[0]});
  }
  if(JSON.stringify(heading.sort((a,b)=>a-b))!=='[3,4,5,6,7,8,9]'||pack.pairs[99].origins.length!==7||out.filter(x=>x.r.semanticOnly).length!==1||out.filter(x=>x.r.pairOrdinal===147).length!==1)return null;
  return out;
 }catch{return null;}
}

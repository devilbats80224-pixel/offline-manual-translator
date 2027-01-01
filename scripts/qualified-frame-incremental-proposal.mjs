// Local source-only custody proposal. This never grants installed publication,
// paint, Save, or automatic learning; it binds actual existing capture bytes.
import {createHash} from 'node:crypto';
export const sha=x=>createHash('sha256').update(x).digest('hex');
const h=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x);
const exactBytes=(b,w,height,expected)=>Buffer.isBuffer(b)&&b.length>=24&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&b.readUInt32BE(16)===w&&b.readUInt32BE(20)===height&&sha(b)===expected;
export function verifyQualifiedFrameEvidence({capture:c,receipt:r,reviewFileSHA,captureSHA,before,after,pack,active,approvedPairs,priorFrame,packageSHA}={}){
 try{
  const e=c?.evidence,b=c?.body,i=c?.image,n=active?.effectiveSourceVariant??pack?.nativeSkeleton?.[c.page-1],originalStored=pack?.body?.[c?.page-1];
  if(!c||!r||!e||!b||!i||!n||!originalStored||!active||!priorFrame||![reviewFileSHA,captureSHA,packageSHA].every(hex)||r.status!=='verified'&&r.independentlyQualified!==true||
   c.schema!=='canonical-local-visual-page-capture-v1'||c.captureKind!=='current-ordinary-visual'||c.sourceOnly!==true||c.localCapture!==true||c.automaticStore!==false||c.paintAuthority!==false||c.saveAuthority!==false||
   c.edition!==pack.rawSHA||c.rawBytes!==pack.rawBytes||c.documentPages!==pack.pages||c.packageSHA!==packageSHA||c.page!==e.page||c.beforeSHA!==r.beforeSHA||c.afterSHA!==r.afterSHA||
   e.pngSHA!==c.afterSHA||e.originalPNGSHA!==c.beforeSHA||e.rendered!==true||e.partial!==false||e.width!==c.width||e.height!==c.height||
   !exactBytes(before,c.width,c.height,c.beforeSHA)||!exactBytes(after,c.width,c.height,c.afterSHA)||
   priorFrame.edition!==c.edition||priorFrame.page!==c.page||priorFrame.retainedSearchableProofSHA!==undefined&&priorFrame.retainedSearchableProofSHA!==active.proofSHA||
   !hex(priorFrame.beforeSHA)||!hex(priorFrame.afterSHA))return null;
  const expected=Array.from({length:b.lines.length},(_,j)=>j);
  if(!same(e.bodySourceSearchCovered,expected)||!same(e.bodySearchCovered,expected)||!Array.isArray(c.overflow)||c.overflow.length||e.imageReviewHeld!==false||
     ['bodyTranslationMissing','bodyUnresolved','imageUnresolved','bodyPlacementMissing','bodyReadingHeld','bodyRequiredReadingCorrections','imageReadingHeld','imageRequiredReadingCorrections','imagePlacementMissing'].some(k=>!Array.isArray(e[k])||e[k].length))return null;
  if(!Array.isArray(c.sourceUnits)||!same(c.sourceUnits.map(u=>u.orig),b.lines)||!same(c.sourceUnits.map(u=>u.text),b.lines)||!Array.isArray(b.result)||b.result.length!==b.lines.length||b.unresolved?.some(Boolean)||i.unresolved?.some(Boolean))return null;
  const sourceExact=same(n.units?.map(u=>u.orig),b.lines)&&same(n.units?.map(u=>u.text),b.lines)&&same(n.view?.viewBox,c.geometry.viewBox)&&n.view?.rotation===c.geometry.rotation&&n.view?.userUnit===c.geometry.userUnit;
  const oldRows=new Map(active.rows?.map(x=>[h(x.memberOrdinals),x])??[]),seen=new Set(),rows=[],newScopedPairs=[];
  for(const row of c.rows){
   const ids=row.memberOrdinals??(row.source===row.translation&&row.source===b.lines[row.rowId]?[row.rowId]:null);
   if(!Array.isArray(ids)||!ids.length||ids[0]!==row.rowId||ids.some((j,k)=>!Number.isSafeInteger(j)||j<0||j>=b.lines.length||seen.has(j)||k>0&&j!==ids[k-1]+1)||row.source!==ids.map(j=>b.lines[j]).join(' ')||typeof row.translation!=='string'||!row.translation.trim()||
     !Array.isArray(row.boxes)||!row.boxes.length||row.boxes.some(q=>!Array.isArray(q)||q.length!==4||!q.every(Number.isFinite)||q[0]<0||q[1]<0||q[2]>c.width||q[3]>c.height||q[2]<=q[0]||q[3]<=q[1]))return null;
   ids.forEach(j=>seen.add(j));const sourceSHA=sha(row.source),targetSHA=sha(row.translation),kind=ids.length===1?'body':'body-group',p=approvedPairs.get(sourceSHA+':'+targetSHA),scope=p?.origins?.some(o=>o.edition===c.edition&&o.page===c.page&&o.kind===kind),old=oldRows.get(h(ids)),literal=row.source===row.translation;
   const disposition=literal?'preserved-source-literal':scope?'exact-approved-origin':old?.source===row.source&&old?.translation===row.translation?'identical-active-archive-reading':p?'approved-pair-new-exact-origin-proposal':'independently-qualified-new-reading-proposal';
   if(!literal&&!scope&&disposition!=='identical-active-archive-reading')newScopedPairs.push({sourceSHA,targetSHA,kind,ordinals:ids,disposition,source:row.source,target:row.translation});
   rows.push({rowId:row.rowId,memberOrdinals:ids,sourceSHA,targetSHA,disposition,boxesSHA:h(row.boxes)});
  }
  if(seen.size!==b.lines.length)return null;
  const graphics=i.imageReview,photoOnly=graphics?.labels===0&&graphics?.untranslated===0&&graphics?.uncertain===0&&graphics?.unplaced===0&&graphics?.graphicSourceUnknown===0;
  return {schema:'independently-qualified-current-frame-increment-proposal-v1',sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false,installedArchiveAuthority:false,sourceExact,sourceRosterClaim:c.currentInstalledSourceMatches===true,edition:c.edition,page:c.page,rawBytes:c.rawBytes,documentPages:c.documentPages,packageSHA,captureSHA,reviewFileSHA,reviewRowSHA:h(r),geometrySHA:h(c.geometry),sourceRosterSHA:h(c.sourceUnits),bodySHA:h(b),imageSHA:h(i),rowsSHA:h(c.rows),layoutSHA:h(c.layout),beforeSHA:c.beforeSHA,afterSHA:c.afterSHA,priorFrameBeforeSHA:priorFrame.beforeSHA,priorFrameAfterSHA:priorFrame.afterSHA,priorFrameProofSHA:active.proofSHA,identicalFrame:c.beforeSHA===priorFrame.beforeSHA&&c.afterSHA===priorFrame.afterSHA,photoOnly,graphicLabels:graphics?.labels??null,graphicUnplaced:graphics?.unplaced??null,rows,newScopedPairs};
 }catch{return null;}
}

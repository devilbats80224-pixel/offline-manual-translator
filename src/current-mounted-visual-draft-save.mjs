// A current visual snapshot is not a native Save receipt. Only already
// positioned, approved current readings may become an explicitly partial
// visual draft; a separate caller checks the real private mounted frame brand.
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {captureCompactBodyUnresolved} from './ordinary-reviewed-retained-group.mjs';
const hex=/^[a-f0-9]{64}$/u,han=x=>typeof x==='string'&&/\p{Script=Han}/u.test(x),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const boxes=(rows,w,h)=>Array.isArray(rows)&&rows.length>0&&rows.every(b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]>=0&&b[1]>=0&&b[0]<b[2]&&b[1]<b[3]&&b[2]<=w&&b[3]<=h);
const visualBox=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
const incomplete=['bodyTranslationMissing','retainedReadingNeedsReview','bodyReadingHeld','bodyRequiredReadingCorrections','bodyPlacementMissing','imageUnresolved','imageReadingHeld','imageRequiredReadingCorrections','imagePlacementMissing','holds'];
export function eligibleCurrentMountedVisualDraftReading({frame,evidence,body,image,section,edition,page}={}){
 try{
  const status=captureCompactBodyUnresolved(body);
  if(!status||!frame?.current?.()||frame.page!==page||section?.p!==page||frame.sourceSHA!==edition||!hex.test(edition)||frame.sourceOnly!==true||frame.saveVerified!==false||frame.partial===true||evidence?.page!==page||evidence.rendered!==true||evidence.partial===true||evidence.pngSHA!==frame.pngSHA||evidence.originalPNGSHA!==frame.originalPNGSHA||!hex.test(frame.pngSHA)||!hex.test(frame.originalPNGSHA)||!Number.isSafeInteger(frame.canvasWidth*frame.canvasHeight*4)||frame.canvasWidth<=0||frame.canvasHeight<=0||evidence.imageReviewHeld!==false||incomplete.some(k=>!Array.isArray(evidence[k])||evidence[k].length)||!Array.isArray(frame.rows)||!Array.isArray(frame.layout)||!Array.isArray(frame.overflow)||frame.overflow.length||!Array.isArray(body.result)||body.result.length!==body.lines.length||section.units?.length!==body.lines.length||!section.units.every((u,i)=>u.orig===body.lines[i]&&u.text===body.lines[i]))return false;
  if(!Array.isArray(evidence.retainedReadingComplete))return false;
  const known=new Set(evidence.retainedReadingComplete),literals=new Set(evidence.retainedPrintedLiteral??[]),seen=new Set(),imageRows=new Set();
  for(const row of frame.rows){
   let ids=row.memberOrdinals;
   if(ids===undefined){
    if(!Number.isSafeInteger(row.rowId)){
     const matches=image?.lines?.flatMap((s,i)=>s===row.source&&image.result?.[i]===row.translation&&image.unresolved?.[i]!==true?[i]:[])??[];
     if(matches.length!==1||imageRows.has(matches[0])||!boxes(row.boxes,frame.canvasWidth,frame.canvasHeight))return false;
     imageRows.add(matches[0]);continue;
    }
    ids=[row.rowId];
   }
   if(!Array.isArray(ids)||!ids.length||ids.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=body.lines.length||seen.has(n)||i&&n!==ids[i-1]+1)||row.source!==ids.map(n=>body.lines[n]).join(' ')||typeof row.translation!=='string'||!row.translation.trim()||!boxes(row.boxes,frame.canvasWidth,frame.canvasHeight))return false;
   const unresolved=ids.filter(i=>status.at(i)),target=row.translation,rawTarget=ids.map(n=>body.result[n]).join(' ');
   if(unresolved.length){
    const scope={edition,page,kind:ids.length>1?'body-group':'body'},approved=readAcceptedPageAssociation({...scope,source:row.source}),positive=readPositiveApprovedSense(row.source,scope);
    // A raw native unresolved role can be visually complete only with the
    // exact current approved source-qualified target and its positioned ink.
    const exactLiteral=ids.every(i=>literals.has(i))&&target===row.source&&rawTarget===target;
    if(!exactLiteral&&(unresolved.some(i=>!known.has(i))||!han(target)||rawTarget!==target&&(!approved||positive?.scope!=='exact-source-origin'||approved.targetSHA!==positive.targetSHA||approved.translation!==target||positive.translation!==target)))return false;
   }else if(!same(rawTarget,target)&&rawTarget.trim()!==target.trim()){
    const scope={edition,page,kind:ids.length>1?'body-group':'body'},a=readAcceptedPageAssociation({...scope,source:row.source}),p=readPositiveApprovedSense(row.source,scope);
    if(!a||p?.scope!=='exact-source-origin'||a.translation!==target||p.translation!==target||a.targetSHA!==p.targetSHA)return false;
   }
   ids.forEach(i=>seen.add(i));
  }
  if(seen.size!==body.lines.length||!Array.isArray(image?.lines)||!Array.isArray(image?.result)||image.lines.length!==image.result.length||image.unresolved?.some(Boolean))return false;
  // Image labels use actual current original artwork placement. Their
  // physical frame is preserved even when no separate search box was issued.
  for(const [i,s] of image.lines.entries()){
   const t=image.result[i];if(!han(t)||s===t||image.imageReview?.labels===0)continue;
   if(!frame.layout.some(row=>row.page===page&&row.source===s&&row.translation===t&&row.state==='image-caption'&&row.previewOnly===true&&row.saveVerified===false&&visualBox(row.box)))return false;
  }
  return frame.current()===true;
 }catch{return false;}
}

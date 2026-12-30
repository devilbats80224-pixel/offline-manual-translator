import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {projectCurrentExactRetainedOperationalCorrection} from './current-exact-retained-operational-correction.mjs';
import {readPublisherShortLabelRelation} from './publisher-short-labels-relations.mjs';
// Independently reviewed actual retained callback pages. Current reading
// and search custody only; never grant native painting or semantic approval.
import proofs from './public-accepted-callback-batch-proof.json' with {type:'json'};
import photos1 from './current-photo-source-reading-a1.json' with {type:'json'};
import photos2 from './current-photo-source-reading-a1-second.json' with {type:'json'};
import photos3 from './current-photo-source-reading-a1-third.json' with {type:'json'};
import {publicImageReadingCatalog} from './public-technical-image-reading-catalog.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {matchesRetainedArchiveRecipe} from './retained-archive-recipe.mjs';
const pins=new Map([["7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451","fbf45997e5ab87eea7948f0596350b4ffee1daf5080480480520be5c49abce2b"],["4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61","3f71fcaae8780986d106ce92aa78ded5be4715e771190bb4110faf44d0f44720"],["165a2166ea9a43845734524ad03aeea8474becbdb2cded4d0d540d30cae1e48b","acd18cd0ecd79cd16143ad7bcac6d6dddbaa9044f8421d85a233431c51b206dc"],["80a9dbd7c3b4c7e74c3508572c1fb9231078e355896fdf477b501792a64c307e","fd18129166194ab8fd1ab5cdad720ed117947ba80bdd9c6a796544ab79ab66cb"],["da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680","0c14bf32ae4098b448e1721b95719187960c07c50e9e825b57dc17c70e2ca884"],["5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931","be52ccd155cf2fc6ef989350106285157e3cafc5c253b3e3820d65b26ce0287e"],["8fa2fec27191a146a9feb853a75358577f2d98c53d8b8761e81326b3e7785869","40cebd65072dd289f8db2f837de53259830fa1e951caeb29bd019d43bb5b84cd"],["d91b449cd105527989b10349ce1ebc5486de0777a5581ad6c44d63d6eb163286","d913759d60f35e67f9ba535dd14ce3a8157e0f3b584af432d5b26546e4337cc8"],["f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04","78df92cf87fe766562e011190115e122fa21502a68565cb7087ca34f5c2e66ec"],["e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3","3876a95f8b0fd2bfe2c912af62d17bff1e3c7f69c16578a62708f57650a8b95e"],["9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784","5ed5d753ecac38e67fc80dabdadc00cd85877b2b6116e54a25e37fffd8551947"],["f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677","eb4705f1a189fa3290d997d96c802437aae894c265cc3d14445cec67b793dcc6"],["d206f100d3cb7a3fb0a4dcc83fff9445fd30f68af1dc46c418e5686e5506d3fb","ddeecf25e85b3f714c3652ed210e3ca87d641c2bdce15a518661413ca6df70e0"]]);
const h=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const authority=x=>x?.sourceOnly===true&&x.automaticStore===false&&x.paintAuthority===false&&x.saveAuthority===false;
const photoReview=[...photos1.entries,...photos2.entries,...photos3.entries];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const intersects=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const area=b=>(b[2]-b[0])*(b[3]-b[1]);
const validated=proofs.filter(p=>p.schema==='exact-reviewed-accepted-callback-batch-v2'&&authority(p)&&p.pages?.length&&p.pages.every(q=>hex(h(q)))&&pins.get(p.edition)===h({...p,pages:p.pages.map(h)}));
export function readReviewedAcceptedCallbackBatchPage(pack,page){
 try{
  const p=validated.find(p=>p.edition===pack?.rawSHA),q=p?.pages.find(q=>q.page===page),old=pack?.body?.[page-1],oldImage=pack?.images?.[page-1],native=pack?.nativeSkeleton?.[page-1];
  if(!q||!authority(q)||!matchesRetainedArchiveRecipe(pack,p)||pack.rawBytes!==p.rawBytes||pack.captureSHA!==p.sourceCaptureSHA||pack.nativeSkeletonSHA!==p.nativeSkeletonSHA||pack.pages!==p.documentPageCount||pack.paintAuthority!==false||pack.automaticStore!==false||h(old)!==q.oldBodySHA||h(oldImage)!==q.oldImageSHA||!native||!same(native.view.viewBox,q.geometry.viewBox)||native.view.rotation!==q.geometry.rotation||native.view.userUnit!==q.geometry.userUnit||q.sourceMemberCount!==old.lines.length||native.units.length!==old.lines.length||native.units.some((u,i)=>u.orig!==old.lines[i]||u.text!==old.lines[i])||!same(q.body.lines,old.lines)||q.body.result.length!==old.result.length||q.body.unresolved?.length!==old.lines.length||q.body.unresolved.some(Boolean)||q.protectedDelta!==0||q.exteriorDelta!==0||!Number.isSafeInteger(q.actualChangedPixels)||q.actualChangedPixels<=0||![q.beforeSHA,q.afterSHA,q.actualCaptureSHA,q.actualCaptureRecipe,q.receiptSHA,q.basePackageSHA].every(hex)||!Number.isSafeInteger(q.width)||!Number.isSafeInteger(q.height)||q.width*q.height>12e6)return null;
  const differences=old.result.flatMap((target,i)=>target===q.body.result[i]?[]:[i]);
  if(!same(differences,q.bodyAmendments.map(a=>a.ordinal))||q.bodyAmendments.some(a=>a.disposition!==((q.localCorrection?.kind==='local-corrected-retained-caption'||q.localCorrection?.changedRows?.some(r=>r.ordinal===a.ordinal))?'locally-corrected-current-draft-reading':'independently-reviewed-current-draft-equivalent-reading')||a.sourceSHA!==sha(old.lines[a.ordinal])||a.oldTargetSHA!==sha(old.result[a.ordinal])||a.actualTargetSHA!==sha(q.body.result[a.ordinal])))return null;
  if(q.localCorrection?.kind==='local-corrected-retained-caption'){
   const c=q.localCorrection,l=c.proof,i=l?.ordinal,donor=p.pages.find(v=>v.page===l?.actualDonorPage),d=l?.donorOrdinal;
   const span=q.sourceSearchSupport.find(s=>s.rowId===i),donorSpan=donor?.sourceSearchSupport.find(s=>s.rowId===d),body=old.lines;
   if(c.kind!=='local-corrected-retained-caption'||c.productMountedAfterCorrection!==false||!hex(c.proofSHA)||l?.schema!=='retained-local-caption-correction-v1'||!authority(l)||l.localCapture!==true||l.edition!==p.edition||l.page!==page||l.oldCaptureSHA!==q.actualCaptureSHA||l.priorBeforeSHA!==q.beforeSHA||!hex(l.priorAfterSHA)||l.priorAfterSHA===q.afterSHA||l.afterSHA!==q.afterSHA||!same(differences,[i])||!Number.isSafeInteger(i)||i<3||i>=body.length||l.source!==body[i]||l.sourceSHA!==sha(body[i])||l.oldTarget!==old.result[i]||l.oldTargetSHA!==sha(old.result[i])||l.target!==q.body.result[i]||l.targetSHA!==sha(q.body.result[i])||readPublisherShortLabelRelation(body[i],{prev:body[i-1],prev2:body[i-2],prev3:body[i-3]})!==l.target||!donor||donor.localCorrection||l.donorCaptureSHA!==donor.actualCaptureSHA||l.donorBeforeSHA!==donor.beforeSHA||l.donorAfterSHA!==donor.afterSHA||donor.body.lines[d]!==l.source||donor.body.result[d]!==l.target||!same(span?.boxes,l.boxes)||!same(donorSpan?.boxes,l.donorBoxes)||span?.witnesses.length!==1||donorSpan?.witnesses.length!==1||!hex(c.donorCropRGBASHA)||c.donorCropRGBASHA!==c.afterCropRGBASHA||span.witnesses[0].afterCropRGBASHA!==c.afterCropRGBASHA||!Number.isSafeInteger(l.changed)||l.changed<=0||l.exteriorChanged!==0)return null;
  }
  if(q.localCorrection?.kind==='local-corrected-retained-body'){
   const c=q.localCorrection,l=c.proof,seen=new Set(),all=c.changedRows;
   if(c.productMountedAfterCorrection!==false||!hex(c.proofSHA)||l?.schema!=='retained-local-body-correction-v1'||!authority(l)||l.localCapture!==true||l.edition!==p.edition||l.page!==page||l.oldCaptureSHA!==q.actualCaptureSHA||l.priorBeforeSHA!==q.beforeSHA||!hex(l.priorAfterSHA)||l.priorAfterSHA===q.afterSHA||l.afterSHA!==q.afterSHA||l.exteriorChanged!==0||!Number.isSafeInteger(l.totalChanged)||l.totalChanged<=0||!Array.isArray(l.rows)||!l.rows.length||!Array.isArray(all)||!all.length)return null;
   for(const g of l.rows){
    const ids=g.ordinals;if(!Array.isArray(ids)||!ids.length||ids.some((i,k)=>!Number.isSafeInteger(i)||i<0||i>=old.lines.length||seen.has(i)||k>0&&i!==ids[k-1]+1)||g.foreign!==0||!Number.isSafeInteger(g.changed)||g.changed<1||!Array.isArray(g.newBoxes)||g.newBoxes.length<1||g.targetInk<8||!same(ids.map(i=>old.lines[i]),g.sources)||!same(g.sources.map(sha),g.sourceSHAs)||!same(g.oldTargets.map(sha),g.oldTargetSHAs)||!(g.logicalTargets?same(ids.map(i=>q.body.result[i]),g.logicalTargets):ids.length===1&&Array.isArray(g.newTargetLines)&&g.newTargetLines.join('')===q.body.result[ids[0]]&&sha(g.newTargetLines.join(''))===g.targetsSHA)||ids.length>1&&g.newBoxes.length!==ids.length)return null;
    for(const [k,i] of ids.entries()){
     const m=all.find(r=>r.ordinal===i),s=q.sourceSearchSupport.find(r=>r.rowId===i),boxes=ids.length===1?g.newBoxes:[g.newBoxes[k]];
     if(!m||!s||m.source!==old.lines[i]||m.sourceSHA!==sha(m.source)||m.oldTarget!==g.oldTargets[k]||m.oldTargetSHA!==sha(m.oldTarget)||m.target!==q.body.result[i]||m.targetSHA!==sha(m.target)||!same(m.ownerGroup,ids)||!same(m.boxes,boxes)||!same(s.boxes,boxes)||m.oldTarget===m.target||!(projectCurrentExactRetainedOperationalCorrection(m.source,m.oldTarget)===m.target||readApprovedDomainRelation(m.source,old.lines)===m.target))return null;
     seen.add(i);
    }
   }
   if(seen.size!==all.length||l.rows.reduce((n,g)=>n+g.changed,0)!==l.totalChanged)return null;
  }else if(q.localCorrection&&q.localCorrection.kind!=='local-corrected-retained-caption')return null;
  const im=q.image,review=im?.imageReview,bounded=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[0]>=0&&b[1]>=0&&b[2]<=q.width&&b[3]<=q.height&&b[2]>b[0]&&b[3]>b[1];
  if(!review||review.uncertain!==0||review.untranslated!==0||(review.unplaced??0)!==0||review.graphicSourceUnknown!==0||im.unresolved?.some(Boolean)||im.lines.length!==im.result.length||q.graphics.length>1)return null;
  let source;
  if(q.sourcePhotoKind==='current-photo-source-review'){
   source=photoReview.find(x=>x.edition===p.edition&&x.page===page);
   if(!source||!authority(source)||source.semanticApproved!==false||source.sourceBytes!==p.rawBytes||source.pageCount!==p.documentPageCount||q.photoOnly!==true||!same(im.lines,oldImage.lines)||q.graphics.length!==0)return null;
   const literals=source.printedLiteralRows;
   if(literals){if(!same(im.lines,literals)||!same(im.result,literals)||review.labels!==literals.length||!same(oldImage.result,literals))return null;}
   else if(im.lines.length!==1||review.labels!==0||im.result[0]!=='已核對原照片可辨內容，保留原圖。')return null;
  }else if(q.sourcePhotoKind==='zero-raster-source-review'){
   source=q.sourceReview;const inv=source?.inventory;
   if(!source||source.edition!==p.edition||source.rawBytes!==p.rawBytes||source.page!==page||source.pageCount!==p.documentPageCount||inv?.rasterCount!==0||inv.annotation!==false||inv.annotationCount!==0||inv.annotationUnknown!==false||inv.unboundRaster!==false||source.objects.length!==0||review.images!==0||review.labels!==0||q.photoOnly!==true||q.graphics.length!==0||im.lines.length!==1||im.lines[0]!=='本頁無可確認的圖中文字。'||!['本頁無可辨識的點陣圖片。','本頁只有原生文字及水平裝飾分隔線，沒有獨立圖中文字。','本頁只有原生文字及表格／裝飾線條，沒有獨立圖中文字。'].includes(im.result[0]))return null;
   if(inv.vector===true){if(!hex(source.zeroRasterFingerprint?.pathSHA)||!hex(source.zeroRasterFingerprint?.rawSourceSHA)||source.zeroRasterFingerprint?.pathCount!==source.directVectorShapeCount||source.directVectorDisposition!=='native-rectilinear-decoration-only')return null;}
   else if(inv.vector!==false||source.zeroRasterFingerprint!==null||source.directVectorShapeCount!==0||source.directVectorDisposition!=='no-vector-source')return null;
  }else if(q.sourcePhotoKind==='current-adjacent-graphic-source-review'){
   source=q.sourceReview;const g=q.graphics[0],m=im.publicImageSourceReadings?.[0],claim=publicImageReadingCatalog.filter(x=>x.edition===p.edition&&x.page===page&&x.photoAdjacentReading===true&&x.source===g?.source&&x.target===g?.target&&x.rgbaSHA===g?.sourceOwner&&same(x.sourceReadingBox,g?.sourceBox));
   if(!source||source.edition!==p.edition||source.rawBytes!==p.rawBytes||source.page!==page||source.pageCount!==p.documentPageCount||source.inventory?.rasterCount!==source.objects.length||source.inventory.annotation!==false||source.inventory.unboundRaster!==false||q.photoOnly!==false||q.graphics.length!==1||claim.length!==1||im.lines.length!==1||review.labels!==1||m?.i!==0||m.owner!==g.sourceOwner||!same(m.box,g.sourceBox)||!same(im.lines,[g.source])||!same(im.result,[g.target])||!source.objects.some(o=>o.rgbaSHA===g.sourceOwner&&o.operatorIndex===claim[0].operatorIndex&&same(o.box,claim[0].anchor))||g.priorWhite!==true||!bounded(g.region)||g.boxes.length!==1||g.changedInkPixels.length!==1||g.afterCropRGBASHA.length!==1||!hex(g.beforeCropRGBASHA)||!hex(g.afterCropRGBASHA[0])||!bounded(g.boxes[0])||!contains(g.region,g.boxes[0])||!Number.isSafeInteger(g.changedInkPixels[0])||g.changedInkPixels[0]<20||g.changedInkPixels[0]>area(g.boxes[0]))return null;
  }else return null;
  if(h(source)!==q.sourcePhotoReviewSHA||q.photos.length!==source.objects.length||q.photos.length!==review.images||q.photos.length!==oldImage.imageReview.images)return null;
  for(const [i,o] of source.objects.entries()){const a=q.photos[i];if(a.xref!==o.xref||a.assetSHA!==o.rgbaSHA||!same(a.sourceBox,o.box)||!bounded(a.interiorPixelBox)||a.changedPixels!==0||!hex(a.sourceCropRGBASHA)||a.sourceCropRGBASHA!==a.afterCropRGBASHA||q.graphics.some(g=>g.boxes.some(b=>intersects(b,a.interiorPixelBox))))return null;}
  const seen=new Set();
  for(const row of q.rows){const i=row.rowId,span=q.sourceSearchSupport.find(s=>s.rowId===i);
   if(!Number.isSafeInteger(i)||i<0||i>=old.lines.length||seen.has(i)||!same(row.memberOrdinals,[i])||row.source!==old.lines[i]||row.translation!==q.body.result[i]||!span||span.boxes.length!==span.witnesses.length||!row.boxes.length||q.graphics.some(g=>g.boxes.some(b=>row.boxes.some(a=>intersects(a,b)))))return null;
   for(const [j,w] of span.witnesses.entries()){const b=span.boxes[j];if(!bounded(b)||!same(w.box,b)||![w.originalCropRGBASHA,w.afterCropRGBASHA].every(hex)||!Number.isSafeInteger(w.changedPixels)||!Number.isSafeInteger(w.inkPixels)||w.inkPixels<0||w.changedPixels<0||Math.max(w.inkPixels,w.changedPixels)>area(b)||(w.changedPixels===0)!==(w.originalCropRGBASHA===w.afterCropRGBASHA)||row.source===row.translation&&w.changedPixels!==0)return null;}
   if(!same(row.boxes,span.witnesses.filter(w=>w.inkPixels>=8).map(w=>w.box))||row.source!==row.translation&&!span.witnesses.some(w=>w.inkPixels>=8&&w.changedPixels>0))return null;
   seen.add(i);
  }
  if(seen.size!==old.lines.length||q.sourceSearchSupport.length!==q.rows.length)return null;
  return {body:structuredClone(q.body),images:structuredClone(q.image),rows:q.rows,proofSHA:h(q),record:q,basePackageSHA:q.basePackageSHA,concealedOrdinals:[],unreadableImageOrdinals:[]};
 }catch{return null;}
}

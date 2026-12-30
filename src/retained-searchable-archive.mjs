import {applyInheritedLocalTerminologyCorrection} from './retained-local-terminology-correction.mjs';
import exactNativeContamination from './current-photo-native-contamination-corrections.json' with {type:'json'};
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import reviewedLocalPhotoSource from './current-photo-source-reading-sole.json' with {type:'json'};
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {translationIssues} from './translation-quality.mjs';
import {readExactAuthoredTailVariant,hasExactAuthoredTailVariant} from './exact-authored-tail-variant.mjs';
import {projectCurrentExactRetainedOperationalCorrection} from './current-exact-retained-operational-correction.mjs';
import currentPhotoSource from './current-photo-source-reading-a1-third.json' with {type:'json'};
import {readRetainedAcceptedCallbackPage} from './retained-accepted-callback-archive.mjs';
import {readExactRetainedCameraLiterals} from './retained-camera-literals.mjs';
import {readExactRetainedSourceDispositions,readReviewedUnreadableRetainedPhotoOwners} from './retained-source-dispositions.mjs';
import {matchesRetainedArchiveRecipe} from './retained-archive-recipe.mjs';
// Exact proven historical frame transport. Current retained semantic groups
// are re-read from their source catalog, never reconstructed from OCR words.
// Raw PDF source fragments and canonical reading are distinct; the search
// carrier uses the real retained target boxes, not invented native geometry.
import proofs from './public-retained-searchable-frame-proof.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {projectRetainedDraftAlignment,readCurrentRetainedOrdinaryGroups} from './retained-reading-alignment.mjs';
import {projectExactRetainedArchiveBody,projectExactRetainedSourceDerivedBody} from './ordinary-archive-body.mjs';
const pins=new Map([["c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3","c09d04b36be0fb43f27177388a9bb81ee1d25c18daa1de53cecaa997b0f55efe"],["fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f","61752a26691902bcae8ea1d4c2e179e5e7a573b4370ae4558a885b1f6d85677d"],["0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a","ae4801a0fee2f5a13296f9b6354bbd839cc90047294eda21b16ba92387528ce4"],["27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b","5ae8baf2957853742fff21bc3f5b37fbefe673d9ec64541dc278f386b6c3badf"],["47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef","4b7c35fc2c79574551788122a110ad89f971a93fdaf60fac29d65cfd279a99b2"],["5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931","77127d1427c8938e1737db51d7afbc73c6f733f7faeb642ea4486397ed04e8bf"],["f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677","cb233f77975cc1cd794c9ad42ce8bae8f3303dd8cebe8b8863b90efd5edf3fb2"],["9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac","4d11015cf45408b2a0cf18264cf37920dbfb91a972d8272e68edd8e369a74786"],["1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122","227437aa3dfd5277cc5f8507f8bad4bc76ca0aee64d2bf205e516ebb288dfa34"],["b77de5a6d48c50b209f2e2e325d121d181bf1f6c906e74eb5fbce2162891e7a3","1c4dcb227d281151e730c1e7a9e0a3bbc32d8314a1340117a783442fd28ae30f"],["d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c","9712764fc3cb749ffcabcadb5e51ddfb736565b95b9136ebe7a66a7215372399"],["6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7","4b2ae4ae44f0ac113baa3cacbc95e95bf2f1846827247c0647f5a37577bd815c"],["91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4","63210f09b38821da2fa686ee07d7ec8e2ff2aa7853b0c77e0249497ae5396192"],["288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3","23fe4a04b529198796021d1c42252b17506cd45af36541c36857625e0e9bbf1f"],["59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a","aac7b75820f4c2a5d33b708d2d10ae1b869b0c4b5d80fc351a55e1c0c1381d6b"],["009de74c2d94476e98ae357461c258600b53cdc404b2430caf2502e713240f73","7d87f2058bcf9d70fed4e9f1886145eb69a50df8a94ed535afa57d7e67341049"],["dc6fb99874c296f7c1da9aec8709c98fc355fa925f63466d8fbe76a14b5aac7b","6da390bf13a4b25659b76b36a21ac29514aef353df062ef6c953b7041f90be8e"],["e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3","fb9375847bed3dcb6b783a13c29060a6eecca5cdb060f184a5d2b637ddad0b49"],["cdbbb2b056c4b96c6743f881d3f8bfde0c1ede949a8d6f70f1948b507b293178","08bd83c873e2fd1d42542fb1b8ababc7023ec55e6e7d07ff321569fdadae83a3"]]);
const h=v=>sha(JSON.stringify(v)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const box=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]>=0&&b[1]>=0&&b[2]>b[0]&&b[3]>b[1];
const documentProofSHA=p=>{if(p?.schema!=='exact-retained-source-derived-searchable-archive-v1')return h(p);if(!Array.isArray(p.pages)||!p.pages.length||p.pages.length>1000)return null;const pages=p.pages.map(h);return pages.every(hex)?h({...p,pages}):null;};
const receipt=proofs.filter(p=>['exact-retained-searchable-visual-archive-v1','exact-retained-source-derived-searchable-archive-v1'].includes(p.schema)&&pins.get(p.edition)===documentProofSHA(p)&&p.sourceOnly===true&&p.automaticStore===false&&p.paintAuthority===false&&p.saveAuthority===false);
// Generic partial exact retained source-derived archive. A physical group
// can supersede previously translated but unplaced source members. The
// immutable installed proof pins every old member, actual measured target
// box and original/final frame; absent pages take the ordinary pipeline.
function readSourceDerivedPage(pack,p,q){
 try{
  if(pack.rawBytes!==p.rawBytes||!matchesRetainedArchiveRecipe(pack,p)||pack.captureSHA!==p.sourceCaptureSHA||pack.nativeSkeletonSHA!==p.nativeSkeletonSHA||pack.pages!==p.documentPageCount||pack.paintAuthority!==false||pack.automaticStore!==false||!Array.isArray(p.pages)||!p.pages.length||p.pages.some((r,i)=>!Number.isSafeInteger(r.page)||r.page<1||r.page>pack.pages||i&&r.page<=p.pages[i-1].page))return null;
  const page=q.page,historical=pack.body[page-1],oldImage=pack.images[page-1],historicalNative=pack.nativeSkeleton[page-1],W=q.width,H=q.height;
  if(!historical||!historicalNative||historicalNative.units.length!==historical.lines.length||historicalNative.units.some((u,i)=>u.orig!==historical.lines[i]||u.text!==historical.lines[i])||h(historical)!==q.oldBodySHA)return null;
  const tail=q.effectiveTailArchive,variant=tail?readExactAuthoredTailVariant(pack,page):null;
  if(hasExactAuthoredTailVariant(pack.rawSHA,page)!==!!tail||tail&&(!variant||variant.page!==page||variant.paintAuthority!==false||variant.saveAuthority!==false||variant.automaticStore!==false||tail.effectiveBodySHA!==h(variant.body)||tail.effectiveNativeSHA!==h(variant.section)||tail.historicalNativeSHA!==h(historicalNative)))return null;
  const raw=variant?.body??historical,native=variant?.section??historicalNative;
  if(!raw||!oldImage||!native||h(oldImage)!==q.oldImageSHA||native.units.length!==raw.lines.length||native.units.some((u,i)=>u.orig!==raw.lines[i]||u.text!==raw.lines[i])||q.sourceMemberCount!==raw.lines.length||q.protectedDelta!==0||q.exteriorDelta!==0||!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||W*H>12e6||![q.beforeSHA,q.afterSHA,q.basePackageSHA].every(hex)||!Array.isArray(q.receiptChainSHA)||!q.receiptChainSHA.length||!q.receiptChainSHA.every(hex))return null;
  const bounded=b=>box(b)&&b.every(Number.isSafeInteger)&&b[2]<=W&&b[3]<=H,intersects=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3],area=b=>(b[2]-b[0])*(b[3]-b[1]);
  const localRole='preserved-photo-tile-with-reviewed-local-graphic';
  const validPhoto=r=>{
   if(!hex(r.assetSHA)||!bounded(r.rect)||!bounded(r.interiorPixelBox)||!contains(r.rect,r.interiorPixelBox)||![r.sourceCropRGBASHA,r.afterCropRGBASHA].every(hex))return false;
   if(r.role==='preserved-photo-tile')return r.sourceCropRGBASHA===r.afterCropRGBASHA&&r.changedPixels===0&&r.localGraphicRects===undefined;
   if(r.role!==localRole||r.sourceCropRGBASHA===r.afterCropRGBASHA||!Number.isSafeInteger(r.changedPixels)||r.changedPixels<=0||r.protectedChangedPixels!==0||!Array.isArray(r.localGraphicRects)||!r.localGraphicRects.length||r.localGraphicRects.length>64)return false;
   let n=0;for(const [i,g]of r.localGraphicRects.entries()){if(!bounded(g.rect)||!contains(r.interiorPixelBox,g.rect)||r.localGraphicRects.slice(0,i).some(x=>intersects(x.rect,g.rect))||!Number.isSafeInteger(g.changedPixels)||g.changedPixels<=0||g.changedPixels>area(g.rect)||![g.sourceCropRGBASHA,g.afterCropRGBASHA,g.positionEvidenceSHA].every(hex)||g.sourceCropRGBASHA===g.afterCropRGBASHA)return false;n+=g.changedPixels;}return n===r.changedPixels;
  };
  if(!Array.isArray(q.photos)||q.photos.length!==oldImage.imageReview.images||q.photos.some(r=>!validPhoto(r)))return null;
  const protectedPhoto=(b,evidence)=>q.photos.some(f=>intersects(f.interiorPixelBox,b)&&!(f.role===localRole&&f.localGraphicRects.some(g=>g.positionEvidenceSHA===evidence&&contains(g.rect,b))));

  if(!Array.isArray(q.groups)||!q.groups.length||!Array.isArray(q.graphics))return null;
  // Source-derived completion from an actual incomplete provisional frame:
  // preserve prior status and independently witnessed missing-owner placement,
  // not an accepted callback, and bind each additional semantic patch.
  if(q.localCompletion){
   const c=q.localCompletion,photo=currentPhotoSource.entries.find(x=>x.edition===pack.rawSHA&&x.page===page);
   if(c.priorAccepted!==false||c.priorComplete!==false||c.productMountedAfterCorrection!==false||c.sourceOnly!==true||c.automaticStore!==false||c.paintAuthority!==false||c.saveAuthority!==false||!hex(c.captureSHA)||!hex(c.priorAfterSHA)||c.priorAfterSHA===q.afterSHA||!hex(c.priorCaptionProofSHA)||!hex(c.localSemanticProofSHA)||!q.receiptChainSHA.includes(c.captureSHA)||!q.receiptChainSHA.includes(c.priorCaptionProofSHA)||!q.receiptChainSHA.includes(c.localSemanticProofSHA)||!photo||h(photo)!==c.photoSourceSHA||q.photos.length!==photo.objects.length||q.photos.some((o,i)=>o.xref!==photo.objects[i].xref||o.assetSHA!==photo.objects[i].rgbaSHA)||!Array.isArray(c.priorMissingOwner)||!c.priorMissingOwner.length||!Array.isArray(c.semanticOrdinals)||!c.semanticOrdinals.length||new Set([...c.priorMissingOwner,...c.semanticOrdinals]).size!==c.priorMissingOwner.length+c.semanticOrdinals.length)return null;
   for(const i of c.priorMissingOwner){const g=q.groups.find(x=>same(x.ordinals,[i]));if(!Number.isSafeInteger(i)||!g||g.source!==raw.lines[i]||g.target!==raw.result[i]||g.positionProof!=='actual-prior-visible-local-target-ink'||g.positionEvidenceSHA!==c.priorCaptionProofSHA)return null;}
   for(const i of c.semanticOrdinals){const g=q.groups.find(x=>same(x.ordinals,[i]));if(!Number.isSafeInteger(i)||!g||g.source!==raw.lines[i]||g.target===raw.result[i]||g.target!==projectCurrentExactRetainedOperationalCorrection(g.source,raw.result[i])||g.positionProof!=='actual-prior-visible-local-target-ink'||g.positionEvidenceSHA!==c.localSemanticProofSHA)return null;}
  }

  const acceptedTail=tail?.kind==='exact-current-authored-tail-accepted-local-archive-v1';
  let contamination=null;
  if(acceptedTail){
   const l=tail.proof,prior=tail.priorLocalIpaProof,sourcePhoto=currentPhotoSource.entries.find(x=>x.edition===p.edition&&x.page===page);
   const c=exactNativeContamination.entries.find(x=>x.sourceRecord.edition===p.edition&&x.sourceRecord.page===page);
   const photo=sourcePhoto??c?.sourceRecord;
   const noAuthority=x=>x?.sourceOnly===true&&x.automaticStore===false&&x.paintAuthority===false&&x.saveAuthority===false;
   if(!tail.priorAccepted||tail.priorComplete!==true||tail.productMountedAfterCorrection!==false||!noAuthority(tail)||!hex(tail.oldCaptureSHA)||!hex(tail.oldAfterSHA)||!hex(tail.proofSHA)||!q.receiptChainSHA.includes(tail.oldCaptureSHA)||!q.receiptChainSHA.includes(tail.proofSHA)||!photo||!same(photo,q.photoSource)||h(photo)!==q.retrospectiveProofSHA||photo.sourceBytes!==p.rawBytes||photo.pageCount!==p.documentPageCount||photo.semanticApproved!==false||!noAuthority(photo)||q.photos.length!==photo.objects.length||q.photos.some((o,i)=>o.xref!==photo.objects[i].xref||o.assetSHA!==photo.objects[i].rgbaSHA))return null;
   if(c){
    if(!same(q.nativeContaminationCorrection,c)||q.nativeContaminationCorrectionSHA!==h(c)||!noAuthority(c)||c.semanticApproved!==false||c.oldImageSHA!==h(oldImage)||!same(c.oldSection,oldImage)||c.nativeSourceContextSHA!==h(historical.lines)||!Array.isArray(c.oldImageRowDisposition)||c.oldImageRowDisposition.length!==oldImage.imageReview.labels||c.oldImageRowDisposition.some((r,i)=>r.ordinal!==i||!['native-page-text-contamination','nontext-or-damaged-OCR-observation'].includes(r.kind))||photo.objects.some(o=>o.disposition!=='equipment-photo-no-independent-readable-text'))return null;
    contamination=c;
   }else if(q.nativeContaminationCorrection!==undefined||q.nativeContaminationCorrectionSHA!==undefined)return null;
   const ids=l?.ordinals,i=ids?.[0],g=q.groups.find(x=>same(x.ordinals,[i]));
   if(l?.schema!=='retained-current-source-group-local-correction-v1'||!noAuthority(l)||l.localCandidateOnly!==true||l.productMountedAfterCorrection!==false||l.edition!==p.edition||l.page!==page||l.oldCaptureSHA!==tail.oldCaptureSHA||l.priorBeforeSHA!==q.beforeSHA||l.priorAfterSHA!==tail.oldAfterSHA||l.afterSHA!==q.afterSHA||l.exteriorChanged!==0||!Number.isSafeInteger(l.changed)||l.changed<=0||!Array.isArray(ids)||!ids.length||ids.some((n,k)=>!Number.isSafeInteger(n)||n<0||n>=historical.lines.length||k&&n!==ids[k-1]+1)||!same(l.oldTargets,ids.map(n=>historical.result[n]))||l.source!==raw.lines[i]||historical.lines[i]===l.source||l.sourceSHA!==sha(l.source)||l.target!==raw.result[i]||l.targetSHA!==sha(l.target)||!g||g.source!==l.source||g.target!==l.target||g.positionEvidenceSHA!==tail.proofSHA||g.positionProof!=='actual-prior-visible-local-target-ink'||!same(g.boxes,l.newBoxes)||!g.boxes.every(b=>contains(l.localRect,b)))return null;
   if(prior){
    if(!hex(tail.priorLocalIpaProofSHA)||!q.receiptChainSHA.includes(tail.priorLocalIpaProofSHA)||prior.schema!=='retained-current-IPA-only-local-correction-v1'||!noAuthority(prior)||prior.productMountedAfterCorrection!==false||prior.edition!==p.edition||prior.page!==page||prior.oldCaptureSHA!==tail.oldCaptureSHA||prior.priorBeforeSHA!==q.beforeSHA||prior.priorAfterSHA!==tail.oldAfterSHA||prior.afterSHA!==l.immediatePriorSHA||prior.exteriorChanged!==0||!Array.isArray(prior.rows)||!prior.rows.length)return null;
    const changed=new Set();for(const r of prior.rows){const j=r.ordinal,a=q.groups.find(x=>same(x.ordinals,[j]));if(!Number.isSafeInteger(j)||j>=i||changed.has(j)||r.source!==historical.lines[j]||r.sourceSHA!==sha(r.source)||r.oldTarget!==historical.result[j]||r.oldTargetSHA!==sha(r.oldTarget)||r.targetSHA!==sha(r.target)||projectRequiredTerminology(r.source,r.oldTarget)!==r.target||!a||a.source!==r.source||a.target!==r.target||a.positionEvidenceSHA!==tail.priorLocalIpaProofSHA||!same(a.boxes,r.newBoxes)||!a.boxes.every(b=>contains(r.localRect,b))||r.foreign!==0)return null;changed.add(j);}
   }else if(tail.priorLocalIpaProofSHA!==null||l.immediatePriorSHA!==undefined&&l.immediatePriorSHA!==tail.oldAfterSHA)return null;
  }
  if(tail&&!acceptedTail){
   const l=tail.proof,photo=currentPhotoSource.entries.find(r=>r.edition===p.edition&&r.page===page),seenLocal=new Set();
   if(tail.kind!=='exact-current-authored-tail-local-archive-v1'||tail.priorAccepted!==false||tail.priorComplete!==false||tail.productMountedAfterCorrection!==false||tail.sourceOnly!==true||tail.paintAuthority!==false||tail.saveAuthority!==false||tail.automaticStore!==false||!hex(tail.oldCaptureSHA)||!hex(tail.oldAfterSHA)||!hex(tail.proofSHA)||!q.receiptChainSHA.includes(tail.oldCaptureSHA)||!q.receiptChainSHA.includes(tail.proofSHA)||!photo||!same(photo,q.photoSource)||h(photo)!==q.retrospectiveProofSHA||photo.sourceBytes!==p.rawBytes||photo.pageCount!==p.documentPageCount||photo.paintAuthority!==false||photo.saveAuthority!==false||photo.automaticStore!==false||q.photos.length!==photo.objects.length||q.photos.some((o,i)=>o.xref!==photo.objects[i].xref||o.assetSHA!==photo.objects[i].rgbaSHA))return null;
   if(l?.schema!=='retained-local-body-correction-v1'||l.accepted!==false||l.complete!==false||l.sourceOnly!==true||l.localCapture!==true||l.automaticStore!==false||l.paintAuthority!==false||l.saveAuthority!==false||l.edition!==p.edition||l.page!==page||l.oldCaptureSHA!==tail.oldCaptureSHA||l.priorBeforeSHA!==q.beforeSHA||l.priorAfterSHA!==tail.oldAfterSHA||l.priorAfterSHA===q.afterSHA||l.afterSHA!==q.afterSHA||!Array.isArray(l.rows)||!l.rows.length||l.exteriorChanged!==0||l.totalChanged!==l.rows.reduce((n,g)=>n+g.changed,0))return null;
   let sourceChange=0;
   for(const g of l.rows){
    const ids=g.ordinals,i=ids?.[0],a=q.groups.find(x=>same(x.ordinals,[i]));
    if(!Array.isArray(ids)||!ids.length||ids.some((n,k)=>!Number.isSafeInteger(n)||n<0||n>=historical.lines.length||seenLocal.has(n)||k&&n!==ids[k-1]+1)||!same(g.sources,ids.map(n=>historical.lines[n]))||!same(g.oldTargets,ids.map(n=>historical.result[n]))||g.newSourceSHA!==sha(g.newSource)||g.newTargetSHA!==sha(g.newTarget)||g.outsideOwnerInk!==0||!Number.isSafeInteger(g.changed)||g.changed<1||!a||a.source!==raw.lines[i]||g.newSource!==a.source||g.newTarget!==a.target||a.positionEvidenceSHA!==tail.proofSHA||a.positionProof!=='actual-prior-visible-local-target-ink'||!same(a.boxes,[g.actualTargetBox])||!contains(g.localRect,g.actualTargetBox))return null;
    if(g.sourceMembershipChanged===true){if(raw.result[i]!==g.newTarget||g.newSource===g.sources.join(' ')&&ids.length===1)return null;sourceChange++;}
    else if(g.sourceMembershipChanged!==false||ids.length!==1||g.newSource!==g.sources[0]||projectCurrentExactRetainedOperationalCorrection(g.newSource,g.oldTargets[0])!==g.newTarget)return null;
    ids.forEach(n=>seenLocal.add(n));
   }
   if(sourceChange!==1||!Array.isArray(tail.excludedSupport)||tail.excludedSupport.some(e=>e.disposition!=='blank-old-support-tail-next-owner-ink'||!Number.isSafeInteger(e.ordinal)||e.actualOwnerOrdinal!==e.ordinal+1||!bounded(e.oldBox)||!bounded(e.blankBand)||!contains(e.oldBox,e.blankBand)||!hex(e.cropSHA)||!Number.isSafeInteger(e.connectedDownwardComponents)||e.connectedDownwardComponents<1||e.nextActualInkY!==e.blankBand[3]||q.groups.find(g=>g.ordinals[0]===e.ordinal)?.boxes.some(b=>b[3]>e.blankBand[1])))return null;
  }

  if(q.provisionalLocalGroup){
   const c=q.provisionalLocalGroup,l=c.proof,g=l?.rows?.[0],mark=g?.styleRoles?.registeredMark,ids=g?.ordinals,actual=q.groups.find(a=>same(a.ordinals,ids)),sourcePhoto=reviewedLocalPhotoSource.entries.find(r=>r.edition===p.edition&&r.page===page);
   if(c.kind!=='exact-retained-prior-nonaccepted-raised-mark-local-group-v1'||c.priorAccepted!==false||c.priorComplete!==false||c.productMountedAfterCorrection!==false||c.sourceOnly!==true||c.automaticStore!==false||c.paintAuthority!==false||c.saveAuthority!==false||!hex(c.oldCaptureSHA)||!hex(c.oldAfterSHA)||!hex(c.proofSHA)||!q.receiptChainSHA.includes(c.oldCaptureSHA)||!q.receiptChainSHA.includes(c.proofSHA)||c.sourceRole!=='independent-raw-registered-mark-owner'||!sourcePhoto||!same(sourcePhoto,q.photoSource)||h(sourcePhoto)!==q.retrospectiveProofSHA||sourcePhoto.sourceBytes!==p.rawBytes||sourcePhoto.pageCount!==p.documentPageCount||sourcePhoto.automaticStore!==false||sourcePhoto.paintAuthority!==false||sourcePhoto.saveAuthority!==false||q.photos.length!==sourcePhoto.objects.length||q.photos.some((o,i)=>o.xref!==sourcePhoto.objects[i].xref||o.assetSHA!==sourcePhoto.objects[i].rgbaSHA))return null;
   if(l?.schema!=='retained-local-body-correction-v1'||l.accepted!==false||l.complete!==false||l.sourceOnly!==true||l.localCapture!==true||l.automaticStore!==false||l.paintAuthority!==false||l.saveAuthority!==false||l.edition!==p.edition||l.page!==page||l.oldCaptureSHA!==c.oldCaptureSHA||l.priorBeforeSHA!==q.beforeSHA||l.priorAfterSHA!==c.oldAfterSHA||l.priorAfterSHA===q.afterSHA||l.afterSHA!==q.afterSHA||l.rows.length!==1||l.exteriorChanged!==0||l.totalChanged!==g.changed||!Number.isSafeInteger(g.changed)||g.changed<1||g.sourceMembershipChanged!==true||g.outsideOwnerInk!==0||!actual||actual.positionEvidenceSHA!==c.proofSHA||actual.positionProof!=='actual-prior-visible-local-target-ink'||!same(actual.boxes,[g.actualTargetBox])||!contains(g.localRect,g.actualTargetBox)||!same(g.sources,ids.map(i=>raw.lines[i]))||!same(g.oldTargets,ids.map(i=>raw.result[i]))||g.sourceGroupSHA!==sha(g.sources.join(' '))||g.newSourceSHA!==sha(g.newSource)||g.newTargetSHA!==sha(g.newTarget)||g.newSource!==actual.logicalSource||g.newTarget!==actual.target)return null;
   const first=native.units[ids[0]]?.boxes?.[0],style=first?.styleRuns?.at(-1),m=mark?.transform;
   if(!mark||mark.role!=='raised-registered-mark-of-immediately-preceding-MiraWIPES'||mark.text!=='®'||!Number.isSafeInteger(mark.rawOrdinal)||!Array.isArray(mark.sourceOwnerRawOrdinals)||!mark.sourceOwnerRawOrdinals.includes(mark.rawOrdinal)||mark.sourceOwnerRawOrdinals.some((n,i)=>!Number.isSafeInteger(n)||i&&n<=mark.sourceOwnerRawOrdinals[i-1])||!hex(mark.beforeInkSHA)||!hex(mark.oldInkSHA)||!bounded(mark.oldPixelScope)||!Array.isArray(m)||m.length!==6||!m.every(Number.isFinite)||m[1]!==0||m[2]!==0||m[0]<=0||m[3]<=0||mark.width<=0||mark.height<=0||style?.text!=='MiraWIPES'||Math.abs(m[4]-(style.x+style.w))>.001||m[5]<=first.y||m[5]>=first.y+first.h||actual.source.split('MiraWIPES ').length!==2||actual.logicalSource!==actual.source.replace('MiraWIPES ','MiraWIPES® ')||!printedNumericInvariant(actual.logicalSource,actual.target).exact||!admitsDomainSentence(actual.logicalSource,actual.target)||!conditionScreen(actual.logicalSource,actual.target)||!exactBrandOrder(actual.logicalSource,actual.target)||translationIssues(actual.logicalSource,actual.target,true).length)return null;
  }

  const photoOnly=q.graphics.length===0,cameraLiterals=q.cameraLiteralOriginal===undefined?null:readExactRetainedCameraLiterals({q,oldImage});
  if(q.cameraLiteralOriginal!==undefined&&!cameraLiterals)return null;
  if(photoOnly&&(q.photoOnly!==true||!hex(q.retrospectiveProofSHA)||oldImage.imageReview.labels!==0&&!cameraLiterals&&!contamination||oldImage.unresolved?.some(Boolean)&&!contamination||q.photos.some(r=>r.role!=='preserved-photo-tile'||r.changedPixels!==0))||!photoOnly&&q.photoOnly===true)return null;
  const seen=new Set(),occupied=[],projection=[],rows=[];
  for(const g of q.groups){
   const ids=g.ordinals,source=Array.isArray(ids)?ids.map(i=>raw.lines[i]).join(' '):null;
   if(!Array.isArray(ids)||!ids.length||ids.length>64||ids.some((i,k)=>!Number.isSafeInteger(i)||i<0||i>=raw.lines.length||seen.has(i)||k>0&&i!==ids[k-1]+1)||source!==g.source||sha(source)!==g.sourceSHA||typeof g.logicalSource!=='string'||!g.logicalSource.trim()||sha(g.logicalSource)!==g.logicalSourceSHA||typeof g.target!=='string'||!g.target.trim()||sha(g.target)!==g.targetSHA||!hex(g.positionEvidenceSHA)||!['exact-retained-selected-target-mask','unchanged-actual-native-show','actual-prior-mounted-target-ink-band','actual-prior-visible-local-target-ink','actual-retained-readback-ink-band','actual-captured-target-boxes','actual-adjacent-photo-caption'].includes(g.positionProof)||!Array.isArray(g.boxes)||!g.boxes.length||!Array.isArray(g.boxWitnesses)||g.boxes.length!==g.boxWitnesses.length||g.boxes.some(b=>!bounded(b)||occupied.some(x=>intersects(x,b))||protectedPhoto(b,g.positionEvidenceSHA)))return null;
   if(g.boxWitnesses.some((w,i)=>![w.originalCropRGBASHA,w.afterCropRGBASHA].every(hex)||!Number.isSafeInteger(w.inkPixels)||w.inkPixels<=0||w.inkPixels>area(g.boxes[i])||!Number.isSafeInteger(w.changedPixels)||w.changedPixels<0||w.changedPixels>area(g.boxes[i])||(w.changedPixels===0)!==(w.originalCropRGBASHA===w.afterCropRGBASHA))||g.target===source&&g.positionProof!=='unchanged-actual-native-show'||g.target!==source&&!g.boxWitnesses.some(w=>w.changedPixels>0))return null;
   ids.forEach(i=>seen.add(i));occupied.push(...g.boxes);projection.push({ordinals:ids,sourceSHA:g.sourceSHA,targetSHA:g.targetSHA,target:g.target,members:g.members});rows.push({rowId:ids[0],memberOrdinals:ids,source,translation:g.target,boxes:g.boxes});
  }
  const effectiveRaw=raw.unresolved===undefined&&Array.isArray(raw.result)&&raw.result.length===raw.lines.length&&raw.result.every(t=>typeof t==='string'&&t.trim())?{...raw,unresolved:raw.lines.map(()=>false)}:raw;
  const dispositions=readExactRetainedSourceDispositions({q,raw:effectiveRaw,native,oldImage});if(!dispositions)return null;
  const unreadableRetained=q.unreadableRetainedPhotoOwners===undefined?[]:readReviewedUnreadableRetainedPhotoOwners({q,oldImage,native,visualReview:pack.sourceVisualReviewAmendment,page,edition:pack.rawSHA,captureSHA:pack.captureSHA});if(!unreadableRetained)return null;
  for(const i of dispositions.concealedOrdinals){if(seen.has(i))return null;seen.add(i);}projection.push(...dispositions.projection);
  if(seen.size!==raw.lines.length)return null;const body=projectExactRetainedSourceDerivedBody(effectiveRaw,projection,{edition:pack.rawSHA,page});if(!body)return null;
  for(const g of q.graphics){if(g.background==='exact-reviewed-local-graphic'&&!hex(g.positionEvidenceSHA)||g.background!==undefined&&g.background!=='exact-reviewed-local-graphic'||typeof g.source!=='string'||!g.source.trim()||typeof g.target!=='string'||!g.target.trim()||g.source===g.target||!bounded(g.region)||!Array.isArray(g.boxes)||!g.boxes.length||g.boxes.length!==g.changedInkPixels?.length||g.boxes.length!==g.afterCropRGBASHA?.length||g.boxes.some((b,i)=>!bounded(b)||!contains(g.region,b)||occupied.some(x=>intersects(x,b))||protectedPhoto(b,g.positionEvidenceSHA)||!hex(g.afterCropRGBASHA[i])||!Number.isSafeInteger(g.changedInkPixels[i])||g.changedInkPixels[i]<20||g.changedInkPixels[i]>area(b)))return null;occupied.push(...g.boxes);}
  // Every nonzero changed photo region must belong to a current exact
  // placement/graphic evidence record; no anonymous changed region.
  if(q.photos.some(f=>f.role===localRole&&f.localGraphicRects.some(g=>![...q.groups,...q.graphics].some(r=>r.positionEvidenceSHA===g.positionEvidenceSHA&&r.boxes.some(b=>contains(g.rect,b))))))return null;
  const images=photoOnly?{...oldImage,label:'PDF 第 '+page+' 頁 · 保留原圖（'+(cameraLiterals?.length?'保留原照片日期時間':'無可確認文字')+'）'+(unreadableRetained.length?' · 原圖極小字無法可靠辨讀，保留原標示':''),lines:contamination?['本頁無可確認的圖中文字。']:oldImage.lines.slice(),result:contamination?['已核對原照片可辨內容，保留原圖。']:oldImage.result.slice(),unresolved:contamination?[false]:oldImage.lines.map(()=>false),imageReview:{...oldImage.imageReview,labels:cameraLiterals?.length??0,untranslated:0,unplaced:0,uncertain:0,graphicSourceUnknown:0}}:{...oldImage,label:'PDF 第 '+page+' 頁 · 保留原圖與已放置圖字（'+q.graphics.length+' 段）'+(dispositions.unreadableFinePrint.length?' · 原圖極小字無法可靠辨讀，保留原標示':''),lines:q.graphics.map(r=>r.source),result:q.graphics.map(r=>r.target),unresolved:q.graphics.map(()=>false),imageReview:{...oldImage.imageReview,labels:q.graphics.length,untranslated:0,unplaced:0,uncertain:0,graphicSourceUnknown:0}};
  if(contamination){delete images.publicImageOcrObservations;delete images.imageReview.nativeDuplicate;}
  return {body,images,rows,concealedOrdinals:dispositions.concealedOrdinals,unreadableImageOrdinals:dispositions.unreadableImageOrdinals,unreadableFinePrint:[...dispositions.unreadableFinePrint,...unreadableRetained],proofSHA:h(q),record:q,basePackageSHA:q.basePackageSHA,...(variant?{effectiveSourceVariant:variant.section}: {})};
 }catch{return null;}
}
function readHistoricalRetainedSearchablePage(pack,page){
 try{
  const accepted=readRetainedAcceptedCallbackPage(pack,page);if(accepted)return accepted;
  const p=receipt.find(p=>p.edition===pack?.rawSHA),q=p?.pages.find(q=>q.page===page);
  if(q&&p.schema==='exact-retained-source-derived-searchable-archive-v1')return readSourceDerivedPage(pack,p,q);
  if(!q||pack.rawBytes!==p.rawBytes||!matchesRetainedArchiveRecipe(pack,p)||pack.captureSHA!==p.sourceCaptureSHA||pack.nativeSkeletonSHA!==p.nativeSkeletonSHA||pack.pages!==p.pages.length||pack.paintAuthority!==false||pack.automaticStore!==false)return null;
  const raw=pack.body[page-1],oldImage=pack.images[page-1],native=pack.nativeSkeleton[page-1];
  if(h(raw)!==q.oldBodySHA||h(oldImage)!==q.oldImageSHA||!native||native.units.length!==raw.lines.length||native.units.some((u,i)=>u.orig!==raw.lines[i]||u.text!==raw.lines[i])||q.protectedDelta!==0||q.exteriorDelta!==0||!hex(q.beforeSHA)||!hex(q.afterSHA)||!q.receiptChainSHA.every(hex)||q.photos.length!==oldImage.imageReview.images||q.photos.some(r=>!hex(r.assetSHA)||!box(r.rect)||r.changedPixels!==0)||q.photos.filter(r=>r.role==='exact-wordmark').length!==1||q.photos.some(r=>!['exact-wordmark','preserved-photo-tile'].includes(r.role)))return null;
  const projected=projectRetainedDraftAlignment({edition:p.edition,body:pack.body}),doc={fileDigest:p.edition,sections:pack.nativeSkeleton.map((s,i)=>({...s,p:i+1}))};
  const groups=readCurrentRetainedOrdinaryGroups({doc,page,body:projected,current:()=>true}),seen=new Set(),projection=[],rows=[];
  for(const g of q.groups){
   const ids=g.ordinals;if(!Array.isArray(ids)||!ids.length||ids.length>64||ids.some((i,k)=>!Number.isSafeInteger(i)||i<0||i>=raw.lines.length||seen.has(i)||k>0&&i!==ids[k-1]+1)||typeof g.target!=='string'||!g.target.trim()||!g.boxes.length||g.boxes.some(b=>!box(b))||g.ink.length!==g.boxes.length||g.ink.some(a=>!Array.isArray(a)||a.length!==2||a.some(n=>!Number.isSafeInteger(n)||n<=0)))return null;
   const source=ids.map(i=>raw.lines[i]).join(' '),matches=groups.filter(x=>same(x.indices,ids)&&x.source===g.source&&x.target===g.target&&x.current());
   if(ids.length>1){
    if(matches.length!==1||matches[0].disposition!=='reading-complete'||matches[0].literal||matches[0].needsReview)return null;
    projection.push({kind:'exact-supplemental-whole-v1',ordinals:ids,sourceSHA:sha(source),targetSHA:sha(g.target),target:g.target,members:ids.map(i=>({ordinal:i,sourceSHA:sha(raw.lines[i]),sourceLength:raw.lines[i].length,resultSHA:sha(raw.result[i]),unresolved:raw.unresolved[i]}))});
   }else if(raw.unresolved[ids[0]]||raw.lines[ids[0]]!==g.source||raw.result[ids[0]]!==g.target)return null;
   ids.forEach(i=>seen.add(i));rows.push({rowId:ids[0],memberOrdinals:ids,source,translation:g.target,boxes:g.boxes});
  }
  if(seen.size!==raw.lines.length||projection.length!==groups.length)return null;
  const body=projectExactRetainedArchiveBody(raw,projection);if(!body)return null;
  const logo=q.logo,wordmark=q.photos.find(r=>r.role==='exact-wordmark');
  if(!box(logo.box)||!box(logo.sourceAnchor)||!logo.rows.length||logo.rows.length!==logo.inkCounts.length||logo.inkCounts.some(n=>!Number.isSafeInteger(n)||n<=0)||logo.rows.some(r=>typeof r.source!=='string'||!r.source.trim()||typeof r.translation!=='string'||!r.translation.trim())||![wordmark.assetSHA].every(hex))return null;
  const images={...oldImage,label:'PDF 第 '+page+' 頁 · 保留原圖與已放置圖字（'+logo.rows.length+' 段）',lines:logo.rows.map(r=>r.source),result:logo.rows.map(r=>r.translation),unresolved:logo.rows.map(()=>false),imageReview:{...oldImage.imageReview,labels:logo.rows.length,untranslated:0,unplaced:0,uncertain:0,graphicSourceUnknown:0}};
  return {body,images,rows,proofSHA:h(q),record:q,basePackageSHA:p.basePackageSHA};
 }catch{return null;}
}
export function readRetainedSearchablePage(pack,page){
 return applyInheritedLocalTerminologyCorrection(pack,page,readHistoricalRetainedSearchablePage(pack,page));
}
export function readRetainedSearchableFrameProof(frame,pack){
 try{
  const q=readRetainedSearchablePage(pack,frame?.page);
  return !!q&&frame.retainedSearchableProofSHA===q.proofSHA&&frame.captureRecipe===q.proofSHA&&frame.packageSHA===q.basePackageSHA&&frame.beforeSHA===q.record.beforeSHA&&frame.beforeCaptureSHA===q.record.beforeSHA&&frame.afterSHA===q.record.afterSHA&&frame.afterCaptureSHA===q.record.afterSHA&&same(frame.rows,q.rows)&&frame.localCapture!==true&&frame.retainedCombinedProofSHA===undefined?q:null;
 }catch{return null;}
}

export function retainedSearchableFrameMatches(frame,pack){return !!readRetainedSearchableFrameProof(frame,pack);}

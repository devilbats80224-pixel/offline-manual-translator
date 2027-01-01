import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {projectRequiredTerminology,projectRequiredOrdinarySourceNouns} from './required-chamber-terminology.mjs';
import {projectCurrentExactRetainedOperationalCorrection} from './current-exact-retained-operational-correction.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {normalizeEmbeddedDiamondGrade} from './printed-abrasive-grade.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {readPublisherShortLabelRelation} from './publisher-short-labels-relations.mjs';
// Independently reviewed actual retained callback pages. Current reading
// and search custody only; never grant native painting or semantic approval.
import proofs from './public-accepted-callback-batch-proof.json' with {type:'json'};
import photos1 from './current-photo-source-reading-a1.json' with {type:'json'};
import photos2 from './current-photo-source-reading-a1-second.json' with {type:'json'};
import photos3 from './current-photo-source-reading-a1-third.json' with {type:'json'};
import solePhotos from './current-photo-source-reading-sole.json' with {type:'json'};
import cameraCorrections from './current-camera-source-corrections.json' with {type:'json'};
import nativeContamination from './current-photo-native-contamination-corrections.json' with {type:'json'};
import {verifiedPublicFilenameFooterLiteral} from './native-filename-footer.mjs';
import zeroRasterCatalog from './current-zero-raster-vector-reading.json' with {type:'json'};
import {publicImageReadingCatalog} from './public-technical-image-reading-catalog.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {matchesRetainedArchiveRecipe} from './retained-archive-recipe.mjs';
import {readExactAuthoredTailVariant} from './exact-authored-tail-variant.mjs';
const pins=new Map([["c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3","e092314eef67f1b3a0ade3b65e6c3e20397a43d634eb6fa402056576b1481627"],["59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a","bc5b2dd12bb342becbce343c469470bfda5044d06039fdf6773d07ed7fc404c9"],["47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef","8db91b5d1c2f264094412babc6c5f7dda45cf7892656f48f28efc9b16655ad48"],["3b4c5d049ec50a503afe9a433796409d278b45cea4843f46334073a5c8fe1db4","5010efc27f0db4ab0aef032901cfb2aeda3bb3f5871026e3f94a04dc069dc2db"],["00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042","30f134480cd619eec42e52d0912fc18be5e6923bbb8b59843500f06307f995ca"],["cdbbb2b056c4b96c6743f881d3f8bfde0c1ede949a8d6f70f1948b507b293178","44417ab28b4682d55bf17c9ef6d6df346bdb8fd07cf7d8884a15e326363de389"],["40328dda117a2b4d8c16b962d95bfd19b81482e5a6d7b556da4692ab63972589","7435d6bb2553654a4055d12da332b5908232e7cfab25dd7dc58d5c75cf7541c0"],["1d868d583cf795292b20658601aab07d0e36960c072ca77d3ed3755e3b4338f4","6f2c290afc0ed3b9e7196242394234cac3387174cdc448692236a5e889261036"],["7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451","eaab3fd68cca1a09674d38ea8734928366c9bef5815fcabd19ddcabacf1dba2f"],["4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61","3f71fcaae8780986d106ce92aa78ded5be4715e771190bb4110faf44d0f44720"],["165a2166ea9a43845734524ad03aeea8474becbdb2cded4d0d540d30cae1e48b","141e319a437c3eda4c855eaa3c12a0f110a03bd36f3677943a0a9a2bad603bb1"],["80a9dbd7c3b4c7e74c3508572c1fb9231078e355896fdf477b501792a64c307e","fd18129166194ab8fd1ab5cdad720ed117947ba80bdd9c6a796544ab79ab66cb"],["da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680","4e9b2469f568c7192f419f0723dc392df2a07cab8a5bfd8a5e229d41c69a5636"],["5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931","be52ccd155cf2fc6ef989350106285157e3cafc5c253b3e3820d65b26ce0287e"],["8fa2fec27191a146a9feb853a75358577f2d98c53d8b8761e81326b3e7785869","5d0f53d99a5b2166ace9db0cc0f904de4159d537759ac19bd0365652d672e591"],["d91b449cd105527989b10349ce1ebc5486de0777a5581ad6c44d63d6eb163286","80fac39c145064118b14888db1dbad841e9b70ab50dacfe335528ace92ca09a3"],["f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04","b6defdfb81abe0c834e7d6aafa1b9894c916f12ee3b1406e508255f6c8824dc9"],["e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3","5c261846996dfb3a5ef4ccd83af8993a95a6593be010f4e93903c797fd012e79"],["9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784","da4dc2f406482a59cbe590671a8080719c2efc6e267ad3e54ebf9f4d3e751db3"],["f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677","d1fa38d4b867f647462277a66dce1b2e0dcfa68f4d9bc6b65516eda9aa695d51"],["d206f100d3cb7a3fb0a4dcc83fff9445fd30f68af1dc46c418e5686e5506d3fb","ddeecf25e85b3f714c3652ed210e3ca87d641c2bdce15a518661413ca6df70e0"],["5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7","d61df973faac2291a4016d3c1e3e3a82a21db664a38c9d0169d7bd8f691cf108"],["c044b568e506cb860df010c9dc283fcc44587e9f0a73510e56ed851748ec69fe","9416de7b7c089b97664b72a572875c460523024eb9ca6ad19afdca1a87940ba2"],["1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82","7bfdeba9aff66fb55a2efc78cb933f5ef601c0679451aeebe39c77ee8f27dda7"],["5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630","4f41244e497154a79419e5280d26636ec4a6c4c4dbde38b6a7bf1e323238b106"],["762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3","73f7e825496262cf5256a081f828673e0b0ddf835b4c6551532e966c68571f44"],["dc6fb99874c296f7c1da9aec8709c98fc355fa925f63466d8fbe76a14b5aac7b","4d636f53476031e086001a63b0911e9a5fc7a22f645db0ed95da267374644144"]]);
const h=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const authority=x=>x?.sourceOnly===true&&x.automaticStore===false&&x.paintAuthority===false&&x.saveAuthority===false;
const photoReview=[...photos1.entries,...photos2.entries,...photos3.entries,...solePhotos.entries];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const intersects=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const area=b=>(b[2]-b[0])*(b[3]-b[1]);
// Local archive-only exact terminology change on a previously observed target.
// A corrected actual frame is separately pinned to its source and original
// ink. Do not accept unrelated edits or scene/number changes by this path.
function currentExactLocalUrlCover(source,oldTarget,target,proof){
 const url='http://www.foamtecintlwcc.com/flash/';
 if(source==='View “How to” instructional videos on '+url){
  if(oldTarget!=='Foamtec 操作教學影片：'+url||target!=='觀看操作教學影片：'+url||!Array.isArray(proof?.unchangedURLBox)||proof.unchangedURLBox.length!==4||!proof.unchangedURLBox.every(Number.isSafeInteger)||!hex(proof.priorURLCropSHA)||proof.priorURLCropSHA!==proof.currentURLCropSHA)return false;
  if(!proof.newBoxes.some(b=>contains(proof.unchangedURLBox,b))||intersects(proof.localRect,proof.unchangedURLBox))return false;
 }else if(source==='Fig 1: Protective cover over ESC for protection'){
  if(oldTarget!=='圖 1：保護蓋蓋於靜電吸盤以保護'||target!=='圖 1：在靜電吸盤上加蓋保護蓋，以保護靜電吸盤。')return false;
 }else return false;
 return projectRequiredTerminology(source,oldTarget,new Map())===target&&printedNumericInvariant(source,target).exact;
}
function currentExactLocalCleanedCaption(source,oldTarget,target){
 return /^Fig \d+: Cleaned cathode area$/u.test(source)&&oldTarget===source.replace(/^Fig (\d+): Cleaned cathode area$/u,'圖 $1：陰極清潔區域')&&target===source.replace(/^Fig (\d+): Cleaned cathode area$/u,'圖 $1：已清潔的陰極區域')&&projectRequiredTerminology(source,oldTarget,new Map())===target&&printedNumericInvariant(source,target).exact;
}
function currentExactLocalGenericFigureCaption(source,oldTarget,target){
 // The exact current source projector admits only known physical figure
 // generic component spelling. The local evidence may remove redundant
 // English parentheses, not change any other native reading or graphic.
 return /^Fig(?:ure)?\.?\s/iu.test(source)&&!/\b(?:click|select|press|menu|button)\b/iu.test(source)&&oldTarget!==target&&oldTarget.replace(/(?<=\p{Script=Han})[（(][A-Za-z]+(?: [A-Za-z]+)*[）)]/gu,'')===target&&projectRequiredOrdinarySourceNouns(source,oldTarget,new Map())===target&&projectRequiredTerminology(source,oldTarget,new Map())===target&&printedNumericInvariant(source,target).exact;
}
function currentExactLocalDiamondGrade(source,oldTarget,target){
 return oldTarget!==target&&normalizeEmbeddedDiamondGrade(source,oldTarget)===target&&projectRequiredTerminology(source,oldTarget,new Map())===target&&printedNumericInvariant(source,target).exact&&exactBrandOrder(source,target)&&conditionScreen(source,target)&&admitsDomainSentence(source,target)&&translationIssues(source,target,true).length===0;
}
function currentExactLocalIpaCorrection(source,oldTarget,target){
 return /\bIPA\b/u.test(source)&&!oldTarget.includes('異丙醇')&&/\bIPA\b/u.test(oldTarget)&&oldTarget.replace(/\bIPA\b/u,'異丙醇（IPA）')===target&&projectRequiredTerminology(source,oldTarget,new Map())===target&&printedNumericInvariant(source,target).exact&&exactBrandOrder(source,target)&&conditionScreen(source,target)&&admitsDomainSentence(source,target)&&translationIssues(source,target,true).every(i=>translationIssues(source,oldTarget,true).includes(i));
}

const validated=proofs.filter(p=>p.schema==='exact-reviewed-accepted-callback-batch-v2'&&authority(p)&&p.pages?.length&&p.pages.every(q=>hex(h(q)))&&pins.get(p.edition)===h({...p,pages:p.pages.map(h)}));
// The prior source-only receipt remains immutable. Its exact TEOS outline
// source was later supplemented with a separately verified recovered roster
// digest, not replaced with different source/target evidence. Bind the
// additive proof to the same current source document before reusing the
// historical source record for its original receipt hash.
export function retainedZeroRasterSourceReview(current,record,pack,page){
 try{
  if(same(current,record))return current;
  if(page!==1||pack?.rawSHA!=='5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7'||current?.edition!==pack.rawSHA||record?.edition!==pack.rawSHA||current.page!==page||record.page!==page||h(current)!=='38518531d0d265894f946402b4cc20bc3044572395eb1e99f7b21d7c5fabd0da'||h(record)!=='9fa6e6bf3e5503dafb962346c729b06c3bffc565241c65897a270d1d9449873e')return null;
  const {recoveredOutlineSourceSHA,...historical}=current,variant=readExactAuthoredTailVariant(pack,page);
  return same(historical,record)&&variant?.body?.lines&&h(variant.body.lines)===recoveredOutlineSourceSHA&&h(pack.body[page-1].lines)===record.nativeSourceRowsSHA&&variant.section?.units?.length===record.nativeRowsCount?record:null;
 }catch{return null;}
}
export function readReviewedAcceptedCallbackBatchPage(pack,page){
 try{
  const p=validated.find(p=>p.edition===pack?.rawSHA),q=p?.pages.find(q=>q.page===page),old=pack?.body?.[page-1],oldImage=pack?.images?.[page-1],native=pack?.nativeSkeleton?.[page-1];
  if(!q||!authority(q)||!matchesRetainedArchiveRecipe(pack,p)||pack.rawBytes!==p.rawBytes||pack.captureSHA!==p.sourceCaptureSHA||pack.nativeSkeletonSHA!==p.nativeSkeletonSHA||pack.pages!==p.documentPageCount||pack.paintAuthority!==false||pack.automaticStore!==false||h(old)!==q.oldBodySHA||h(oldImage)!==q.oldImageSHA||!native||!same(native.view.viewBox,q.geometry.viewBox)||native.view.rotation!==q.geometry.rotation||native.view.userUnit!==q.geometry.userUnit||q.sourceMemberCount!==old.lines.length||native.units.length!==old.lines.length||native.units.some((u,i)=>u.orig!==old.lines[i]||u.text!==old.lines[i])||!same(q.body.lines,old.lines)||q.body.result.length!==old.result.length||q.body.unresolved?.length!==old.lines.length||q.body.unresolved.some(Boolean)||q.protectedDelta!==0||q.exteriorDelta!==0||!Number.isSafeInteger(q.actualChangedPixels)||q.actualChangedPixels<=0||![q.beforeSHA,q.afterSHA,q.actualCaptureSHA,q.actualCaptureRecipe,q.receiptSHA,q.basePackageSHA].every(hex)||!Number.isSafeInteger(q.width)||!Number.isSafeInteger(q.height)||q.width<=0||q.height<=0||q.width>0x7fffffff||q.height>0x7fffffff||!Number.isSafeInteger(q.width*q.height*4))return null;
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
     if(!m||!s||m.source!==old.lines[i]||m.sourceSHA!==sha(m.source)||m.oldTarget!==g.oldTargets[k]||m.oldTargetSHA!==sha(m.oldTarget)||m.target!==q.body.result[i]||m.targetSHA!==sha(m.target)||!same(m.ownerGroup,ids)||!same(m.boxes,boxes)||!same(s.boxes,boxes)||m.oldTarget===m.target||!(projectCurrentExactRetainedOperationalCorrection(m.source,m.oldTarget)===m.target||readApprovedDomainRelation(m.source,old.lines)===m.target||currentExactLocalIpaCorrection(m.source,m.oldTarget,m.target)||currentExactLocalDiamondGrade(m.source,m.oldTarget,m.target)||currentExactLocalCleanedCaption(m.source,m.oldTarget,m.target)||currentExactLocalUrlCover(m.source,m.oldTarget,m.target,g)))return null;
     seen.add(i);
    }
   }
   if(seen.size!==all.length||l.rows.reduce((n,g)=>n+g.changed,0)!==l.totalChanged)return null;
  }else if(q.localCorrection?.kind==='local-corrected-provisional-body'){
   const c=q.localCorrection,l=c.proof,all=c.changedRows,seen=new Set();
   const equivalent=c.independentlyReviewedLocalEquivalent;let equivalentCount=0;
   if(!q.provisionalClosure||c.productMountedAfterCorrection!==false||!hex(c.proofSHA)||l?.schema!=='retained-local-body-correction-v1'||!authority(l)||l.localCapture!==true||l.accepted!==false||l.complete!==false||l.edition!==p.edition||l.page!==page||l.oldCaptureSHA!==q.actualCaptureSHA||l.priorBeforeSHA!==q.beforeSHA||!hex(l.priorAfterSHA)||l.priorAfterSHA===q.afterSHA||l.afterSHA!==q.afterSHA||l.exteriorChanged!==0||!Number.isSafeInteger(l.totalChanged)||l.totalChanged<=0||!Array.isArray(l.rows)||!l.rows.length||!Array.isArray(all)||all.length!==l.rows.length)return null;
   for(const g of l.rows){
    const i=g.ordinals?.[0],m=all.find(r=>r.ordinal===i),span=q.sourceSearchSupport.find(s=>s.rowId===i);
    if(g.ordinals?.length!==1||!Number.isSafeInteger(i)||i<0||i>=old.lines.length||seen.has(i)||g.sourceMembershipChanged!==false||g.outsideOwnerInk!==0||g.targetInk<8||!Number.isSafeInteger(g.changed)||g.changed<1||!same(g.sources,[old.lines[i]])||g.newSource!==old.lines[i]||g.newSourceSHA!==sha(g.newSource)||g.newTarget!==q.body.result[i]||g.newTargetSHA!==sha(g.newTarget)||!m||!span||!same(g.oldTargets,[m.oldTarget])||m.source!==g.newSource||m.sourceSHA!==g.newSourceSHA||m.oldTargetSHA!==sha(m.oldTarget)||m.target!==g.newTarget||m.targetSHA!==g.newTargetSHA||!same(m.ownerGroup,[i])||!same(m.boxes,[g.actualTargetBox])||!same(span.boxes,m.boxes)||!contains(g.localRect,g.actualTargetBox)||m.oldTarget===m.target)return null;
    const projected=projectCurrentExactRetainedOperationalCorrection(m.source,m.oldTarget);
    if(projected!==m.target&&!currentExactLocalGenericFigureCaption(m.source,m.oldTarget,m.target)){
     if(!equivalent||equivalent.disposition!=='equivalent-complete-source-qualified-local-reading'||equivalent.sourceSHA!==m.sourceSHA||equivalent.oldTargetSHA!==m.oldTargetSHA||equivalent.actualTargetSHA!==m.targetSHA||equivalent.currentProjectedSHA!==sha(projected)||projected===m.oldTarget||!printedNumericInvariant(m.source,m.target).exact||!admitsDomainSentence(m.source,m.target)||!conditionScreen(m.source,m.target)||!exactBrandOrder(m.source,m.target)||translationIssues(m.source,m.target,true).length)return null;
     equivalentCount++;
    }
    seen.add(i);
   }
   if(seen.size!==all.length||equivalentCount!==(equivalent?1:0)||l.rows.reduce((n,g)=>n+g.changed,0)!==l.totalChanged)return null;
  }else if(q.localCorrection&&q.localCorrection.kind!=='local-corrected-retained-caption')return null;
  if(q.provisionalClosure){
   const c=q.provisionalClosure,r=c.priorImageReview;
   if(c.priorLayoutDisposition){const d=c.priorLayoutDisposition,i=d.ordinal,span=q.sourceSearchSupport.find(r=>r.rowId===i);
    if(d.kind!=='exact-stale-layout-overflow-already-resolved-in-retained-frame'||!Number.isSafeInteger(d.index)||d.index<0||!Number.isSafeInteger(i)||i<0||i>=old.lines.length||!hex(d.priorLayoutSHA)||d.old?.state!=='overflow'||d.old.page!==page||d.old.source!==old.lines[i]||d.old.translation!==q.body.result[i]||d.sourceSHA!==sha(old.lines[i])||d.targetSHA!==sha(q.body.result[i])||d.targetWitnessSHA!==h(span)||!span?.witnesses.some(w=>w.inkPixels>=8&&w.changedPixels>0)||d.pictureActuallyPresent!==true||q.localCorrection?.changedRows.some(r=>r.ordinal===i))return null;
   }
   const footer=c.priorExactFilenameFooterReadingHeld,eq=c.equivalentBodyReadings,oldLiteralCount=oldImage.imageReview.labels;
   if(q.localCorrection&&q.localCorrection.kind!=='local-corrected-provisional-body'||c.kind!=='independently-reviewed-source-photo-closure-of-existing-provisional'||c.priorAccepted!==false||c.priorComplete!==false||c.productMountedAfterClosure!==false||c.priorCaptureSchema!=='canonical-local-provisional-visual-checkpoint-v1'||c.priorCaptureKind!=='current-ordinary-provisional-visual'||c.priorImageReviewHeld!==(footer?false:true)||!hex(c.sourceReviewEvidenceSHA)||(!['8e026746','8ea57da0','e1659638'].includes(c.priorRun)&&!(c.priorRun==='441ce3be'&&q.receiptSHA==='f3dab24f9a5378948f024d1902718499d58a04a3bd274008a7ef4f832f770658'&&q.basePackageSHA==='6393a754246264285c92c1bd75841207fcea37291f069cbaff4422499a10dd6a'&&q.sourcePhotoKind==='current-camera-literal-source-correction'&&(p.edition==='3b4c5d049ec50a503afe9a433796409d278b45cea4843f46334073a5c8fe1db4'&&page===3||p.edition==='47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef'&&page===7&&q.actualCaptureSHA==='c0c93d5e43627888b4d7f7672e0e881808826ed1ed8f789e9130126c19477514'&&q.localCorrection?.changedRows?.map(r=>r.ordinal).join(',')==='9,10')))||!['current-photo-source-review','zero-raster-catalog-review','current-camera-literal-source-correction'].includes(q.sourcePhotoKind)||q.photoOnly!==true||!q.localCorrection&&(eq?!same(eq,q.bodyAmendments)||eq.some(a=>a.disposition!=='independently-reviewed-current-draft-equivalent-reading'):q.bodyAmendments.length||!same(q.body.result,old.result))||!same(c.priorBodySearchCovered,old.lines.map((_,i)=>i))||r?.images!==oldImage.imageReview.images||r.labels!==oldLiteralCount||r.uncertain!==0||r.untranslated!==0||(r.unplaced??0)!==0||r.graphicSourceUnknown!==(footer?0:1))return null;
   if(footer){const i=footer.ordinal,span=q.sourceSearchSupport.find(s=>s.rowId===i);if(!Number.isSafeInteger(i)||i<0||i>=old.lines.length||footer.currentLiteralRole!=='verified-public-filename-footer'||footer.sourceSHA!==sha(old.lines[i])||footer.targetSHA!==sha(q.body.result[i])||old.lines[i]!==q.body.result[i]||!span?.witnesses.some(w=>w.inkPixels>=8&&w.changedPixels===0)||!verifiedPublicFilenameFooterLiteral(old.lines[i],{documentDigest:p.edition,sourcePage:page,sourceOrdinal:i,nativePageLines:old.lines,nativePageUnits:native.units,nativePageRotation:native.view.rotation,nativePageView:native.view}))return null;}
   if(oldLiteralCount>0&&!['current-photo-source-review','current-camera-literal-source-correction'].includes(q.sourcePhotoKind))return null;
  }
  const im=q.image,review=im?.imageReview,bounded=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[0]>=0&&b[1]>=0&&b[2]<=q.width&&b[3]<=q.height&&b[2]>b[0]&&b[3]>b[1];
  if(!review||review.uncertain!==0||review.untranslated!==0||(review.unplaced??0)!==0||review.graphicSourceUnknown!==0||im.unresolved?.some(Boolean)||im.lines.length!==im.result.length||q.graphics.length>1)return null;
  let source,sourceProof;
  if(q.sourcePhotoKind==='current-photo-source-review'){
   source=photoReview.find(x=>x.edition===p.edition&&x.page===page);
   if(!source||!authority(source)||source.semanticApproved!==false||source.sourceBytes!==p.rawBytes||source.pageCount!==p.documentPageCount||q.photoOnly!==true||!same(im.lines,oldImage.lines)||q.graphics.length!==0)return null;
   const literals=source.printedLiteralRows;
   if(literals){if(!same(im.lines,literals)||!same(im.result,literals)||review.labels!==literals.length||!same(oldImage.result,literals))return null;}
   else if(im.lines.length!==1||review.labels!==0||im.result[0]!=='已核對原照片可辨內容，保留原圖。')return null;
  }else if(q.sourcePhotoKind==='current-camera-literal-source-correction'){
   const a=cameraCorrections.entries.find(x=>x.sourceRecord.edition===p.edition&&x.sourceRecord.page===page);source=a?.sourceRecord;sourceProof=a;
   if(!a||!same(a,q.sourceReview)||!source||!authority(source)||source.semanticApproved!==false||source.sourceBytes!==p.rawBytes||source.pageCount!==p.documentPageCount||a.sourceCorrectionOnly!==true||a.semanticApproved!==false||a.paintAuthority!==false||a.saveAuthority!==false||a.oldImageSHA!==h(oldImage)||!same(oldImage.lines,a.oldLines)||!same(oldImage.result,a.oldResult)||q.photoOnly!==true||q.graphics.length!==0||!same(im.lines,a.currentExactSourceLiterals)||!same(im.result,a.currentExactTargetLiterals)||!same(im.lines,source.printedLiteralRows)||review.labels!==source.printedLiteralRows.length)return null;
  }else if(q.sourcePhotoKind==='current-native-contamination-source-correction'){
   const c=nativeContamination.entries.find(r=>r.sourceRecord.edition===p.edition&&r.sourceRecord.page===page);source=c?.sourceRecord;sourceProof=c;
   if(nativeContamination.schema!=='exact-source-no-independent-photo-text-with-old-native-ocr-v1'||!c||!same(c,q.sourceReview)||!source||!authority(c)||c.semanticApproved!==false||!authority(source)||source.semanticApproved!==false||source.sourceBytes!==p.rawBytes||source.pageCount!==p.documentPageCount||c.oldImageSHA!==h(oldImage)||!same(c.oldSection,oldImage)||h(old.lines)!==c.nativeSourceContextSHA||!Array.isArray(c.oldImageRowDisposition)||c.oldImageRowDisposition.length!==oldImage.imageReview.labels||c.oldImageRowDisposition.some((r,i)=>r.ordinal!==i||!['native-page-text-contamination','nontext-or-damaged-OCR-observation'].includes(r.kind))||source.objects.some(o=>o.disposition!=='equipment-photo-no-independent-readable-text')||q.photoOnly!==true||q.graphics.length!==0||review.labels!==0||!same(im.lines,['本頁無可確認的圖中文字。'])||!same(im.result,['已核對原照片可辨內容，保留原圖。'])||!same(im.unresolved,[false])||im.publicImageOcrObservations!==undefined)return null;
  }else if(q.sourcePhotoKind==='zero-raster-catalog-review'){
   source=retainedZeroRasterSourceReview(zeroRasterCatalog.entries.find(x=>x.edition===p.edition&&x.page===page),q.sourceReview,pack,page);
   if(!source||!same(source,q.sourceReview)||!authority(source)||source.semanticApproved!==false||source.sourceBytes!==p.rawBytes||source.pageCount!==p.documentPageCount||source.annotationLinks&&(!same(q.sourceLinkReview,source.annotationLinks)||!hex(source.annotationLinks.linkSHA)||!Number.isSafeInteger(source.annotationLinks.linkCount)||source.annotationLinks.linkCount<1)||!source.annotationLinks&&q.sourceLinkReview!==undefined||source.disposition!=='native-underline-rule-frame-clip-only'||!same(source.view,q.geometry.viewBox)||source.rotation!==q.geometry.rotation||source.nativeRowsCount!==old.lines.length||source.nativeSourceRowsSHA!==h(old.lines)||review.images!==0||review.labels!==0||q.photoOnly!==true||q.graphics.length!==0||im.lines.length!==1||im.lines[0]!=='本頁無可確認的圖中文字。'||im.result[0]!=='本頁只有原生文字及表格／裝飾線條，沒有獨立圖中文字。')return null;
  }else if(q.sourcePhotoKind==='zero-raster-source-review'){
   source=q.sourceReview;const inv=source?.inventory;
   if(!source||source.edition!==p.edition||source.rawBytes!==p.rawBytes||source.page!==page||source.pageCount!==p.documentPageCount||inv?.rasterCount!==0||inv.annotation!==false||inv.annotationCount!==0||inv.annotationUnknown!==false||inv.unboundRaster!==false||source.objects.length!==0||review.images!==0||review.labels!==0||q.photoOnly!==true||q.graphics.length!==0||im.lines.length!==1||im.lines[0]!=='本頁無可確認的圖中文字。'||!['本頁無可辨識的點陣圖片。','本頁只有原生文字及水平裝飾分隔線，沒有獨立圖中文字。','本頁只有原生文字及表格／裝飾線條，沒有獨立圖中文字。',...(inv.vector===false?['本頁無獨立圖字來源。']:[])].includes(im.result[0]))return null;
   if(inv.vector===true){if(!hex(source.zeroRasterFingerprint?.pathSHA)||!hex(source.zeroRasterFingerprint?.rawSourceSHA)||source.zeroRasterFingerprint?.pathCount!==source.directVectorShapeCount||source.directVectorDisposition!=='native-rectilinear-decoration-only')return null;}
   else if(inv.vector!==false||source.zeroRasterFingerprint!==null||source.directVectorShapeCount!==0||source.directVectorDisposition!=='no-vector-source')return null;
  }else if(q.sourcePhotoKind==='current-adjacent-graphic-source-review'){
   source=q.sourceReview;const g=q.graphics[0],m=im.publicImageSourceReadings?.[0],claim=publicImageReadingCatalog.filter(x=>x.edition===p.edition&&x.page===page&&x.photoAdjacentReading===true&&x.source===g?.source&&x.target===g?.target&&x.rgbaSHA===g?.sourceOwner&&same(x.sourceReadingBox,g?.sourceBox));
   if(!source||source.edition!==p.edition||source.rawBytes!==p.rawBytes||source.page!==page||source.pageCount!==p.documentPageCount||source.inventory?.rasterCount!==source.objects.length||source.inventory.annotation!==false||source.inventory.unboundRaster!==false||q.photoOnly!==false||q.graphics.length!==1||claim.length!==1||im.lines.length!==1||review.labels!==1||m?.i!==0||m.owner!==g.sourceOwner||!same(m.box,g.sourceBox)||!same(im.lines,[g.source])||!same(im.result,[g.target])||!source.objects.some(o=>o.rgbaSHA===g.sourceOwner&&o.operatorIndex===claim[0].operatorIndex&&same(o.box,claim[0].anchor))||g.priorWhite!==true||!bounded(g.region)||g.boxes.length!==1||g.changedInkPixels.length!==1||g.afterCropRGBASHA.length!==1||!hex(g.beforeCropRGBASHA)||!hex(g.afterCropRGBASHA[0])||!bounded(g.boxes[0])||!contains(g.region,g.boxes[0])||!Number.isSafeInteger(g.changedInkPixels[0])||g.changedInkPixels[0]<20||g.changedInkPixels[0]>area(g.boxes[0]))return null;
  }else return null;
  const sourceObjects=q.sourcePhotoKind==='zero-raster-catalog-review'?[]:source.objects;
  if(h(sourceProof??source)!==q.sourcePhotoReviewSHA||q.photos.length!==sourceObjects.length||q.photos.length!==review.images||q.photos.length!==oldImage.imageReview.images)return null;
  for(const [i,o] of sourceObjects.entries()){const a=q.photos[i];if(a.xref!==o.xref||a.assetSHA!==o.rgbaSHA||!same(a.sourceBox,o.box)||!bounded(a.interiorPixelBox)||a.changedPixels!==0||!hex(a.sourceCropRGBASHA)||a.sourceCropRGBASHA!==a.afterCropRGBASHA||q.graphics.some(g=>g.boxes.some(b=>intersects(b,a.interiorPixelBox))))return null;}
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

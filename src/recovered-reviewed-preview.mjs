// Reuse a captured complete page after independent source/meaning and
// readability review. The original/corrected snapshot is bound to exact
// original source and actual output. No OCR, rendering, or fixed pixel gates.
import records from './recovered-reviewed-preview-data.mjs';
import graphicCatalog from './public-embedded-image-draft-catalog.json' with {type:'json'};
import sources from './current-photo-source-reading-a1-third.json' with {type:'json'};
import firstSources from './current-photo-source-reading-a1.json' with {type:'json'};
import priorSources from './current-photo-source-reading-a1-second.json' with {type:'json'};
import zeroRasterSources from './current-zero-raster-vector-reading.json' with {type:'json'};
import vectorSource from './recovered-vector-source-review.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readExactAuthoredTailVariant,hasExactAuthoredTailVariant} from './exact-authored-tail-variant.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {projectExactRetainedSourceDerivedBody} from './ordinary-archive-body.mjs';
import {readRetainedRedundantCelsiusSource} from './retained-native-celsius-source.mjs';
import {conditionScreen} from './whole-source-operational-screen.mjs';
import {validateRecoveredInstitutionWordmark} from './recovered-institution-wordmark.mjs';
import {adjacentWordmarkRows} from './reviewed-adjacent-wordmark.mjs';
import {validateReviewedAdjacentGraphicInsertion,validateRecoveredPreservedPhotoMetadata,validateExistingCompleteAdjacentGraphic} from './reviewed-adjacent-graphic-label.mjs';
import {readExactRetainedCameraLiterals,validateRetainedCameraFragments} from './retained-camera-literals.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {sourceBoundPublisherSplitReading,sourceBoundPublisherHardwareCaptionContinuation} from './publisher-equipment-ui-relations.mjs';
const H=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const pins=new Set(['db1e65f10dff9df0501e55401df8e9439155244160e06cf75783d4f26db09ed8','23e1661b73de9e89fcd6ba8d1ac99c276da7e0f25cebc13c4fec6c0961cf00a5','a4749459ec3146ebc5c549aaf6024b720989bdcdb09f6b06c3d559dccbfecd16','16b2bf051ddf2401b03b2c85c38e67360c22e20fc84eb806c177252069464920',"5fc5a2e08f3f2cb7758c806c5ea4514c077e7eb55ce6b989bc6475d73fcf1352","1b2d064abafa4f9c354d2e8a8ddbc5e8f551bfb3627928731d68f06d827ab59c","5c537be8857dca27f2c6bd17ef52fdbb7a104c661a88d23f6c776392187dca24","a03033be9bf0d64004312bfa0990de11de85d231fd250aba24bae34fadacd808","610153b4ee457682a39b2e656f906a361fe62d50a9b44b7f36405e4a63e98792","d828fa8282d049df95d724e4e3ea4409c4149e643491804e12c782319adf4df9","1f38af10c0020c10cf099ca3c6ade6e15350aa753fd82f3be05512e995cecc7c","d20a5a3f8ab6e266a211a515f7aa8ce85332043819c62e81cc6c5f9779fe9c00","d64ffedcbc7ae086526b96ecfc1a2b80a05687f795dca9fb38e02e0e40fd3f51","1cf441dc429b86575dd818f1ae44be74e41c4784fd50b9f03bbce34e1e17d93e","a7ed2f1e789a24c9b2e26f82a8deec418d28e4a412360a6b33edc3f61556893f","d2d8404c9de71c4d726706e7f8f99f2c66637ccb68043e565304e1c7d4d218f8","f88499f67e18884d80268435857c7418bfbfe4535371cb3a15f36365651b3dba","9263ed94a1d7a502f05d3c1a12914596ecd0232060c5efa40e716961eec7fa89","a19ae9f79de4027e69f06f72d9d75312b1edb90a41440cd8ced0cc2242c43584","b52fd9084db87613bf01a3830421cd1ba4d80d768dded3d6dd434bcea29f1441","f90642e5831e32b8b5bc5ad4ff0f5713945af4808d46d6822fd10ef3d91cf5bc","e481569b82a0b6598d38fcae32c39848dc4815bd2f12e82500f3940bf55fca5d","08dbfffff7f7521c36a74dc81f617e05b6dcf06ee85cbcf2cff3d82c6b23d41d","91977aa3d0dba3bd6e6e45b7a0e9c6849d9c722c8687af024f8a91ef72435f9c","a81d591cab77a326430e5e724acaa5cc16f7f6172e5d7d27bfc492cb41121f0b","b76aef16d31f85a9cf4eb638e21670c986a19367c0f755606daa3fcb76cb306d","229d1030b90b21fdcbbf642a41aba14cf5e1294e685552f84042bf54d7946b94","b1bd4aaa2414011ee703ca7c189d7be5a85bfc5ffcb9139c0321c6cdae7b449d","d4d2e5069a2ec3a86a5f0d89dd7edff393ca746bf114b7600ca4a1567281c6ea","9eb60b0fed5bacff8c89ec169bd554e3c30921fe2f5620520630f90baf744214","ebf8f13a89010636d881d8216ea337e047153343107a00ea5e6a3736d6cadcd8","d40faeac35c867722be9641a990624f2cf3e247939c4b6138bd978d4d3fe924a","1dc5f2439d88dbf3725d723268276a93fcb733958c3b3ca8cc61216f0381d592","4def051bb539d25fba0f5b70469b9331b431157767a2a34a9c934dd9068e71ae","8f876329e2c29850d2636a2e4d6a68703e797ab7c742484ea9e80dacf81d9749","e8f75a1a90bd934c0e2b27a90441abf36238bf325a5b31f97663950383483059","bd873ff164fdbe016fb338f764eb7075874ea2f53c3bc140374f78f6b7adbb48","c19ea15e7e602572dbd0162237d0f81fa1de7d4ba9e227dffc6fb868e4046611","fa4bacc388442f6669b23b98cc732d7e9bcff0dd5b64004aa4ed67016cc282dd","e55a072f266960b873a76491d6fae89c7ff4db30b83d57a37357003050d2d40b","4965dc43ea3f1909b4c4aa21aba1aeb402812ae6f4fc6c979da4238377ee0fc1","542e5e995651ac7076f8bc3a6622cae5ce483f3e1fd766f292eaa47f6d45d8d3","99865c110feacc7c2dca2571015805a1ddc97096d6c3902572e03614a15b5aad","34548ab1a10260dc763745721d9598937a3503f461677c9f2013abd83c1abcf1","3ae30b51998f17d1f1fadd033330efc00d27603f1ff262331d92f5d4c8cf333b","dbc5348d758ff39d678a98c945d77b3dd00441a1bba2e5aadadb2db09a8c791a","be48eb174357e9aa787701014dfaa326ae2a38df1f117d35bc91f429d5ca503f","73c26b2d76b55ab4ef37452eba95239f156812bc329d597d6139eecdebeb1945","8364cbeab871138f7f5c123a3795f6b74f13a79d9e7ae9552a3ded6fac26b19a","68350eff7bd87f6d00cd269e2b2c5030e2252b9dd6cfc336158019cca5565842","543299de16f08aa3ade484896a57941a5eb96d589c5bf05c6c8c83f1a7f890af","288b7222f17e80d0d5a8e97f1f908cc69f58034fd585e5bdba6ff19d8a412f5c","3d7912224f016c8f5ec4e2711ca7e3808142f2359906b1c895e291a229d1a577","ebb60798dd58ffb731104e684a8e65ebaacc905eedd840aa23c09ba7966017ed","cf580e0869d737226d08eaeb864a4103f7582bb60ef701b7634c149341b9b4fd","ead22918247c5ab15d307714363a7d6e56d1dca84f5e3c3ed622dd37ec1ce2ec","74d2d0f2925eb214ee90962e3dbed100d2f1211959f07cee34a96b8d00e0d6c6","84ee563605afc1c45777e610853a85f95981632aec4604fa4babbd47d257a3ca","370b94d863d9fc5adaaad866331602310f6847cff05d22e32d93c59b1a71b733","47ba5d0f7a590e936e426767d69ecf98b621550b72760f39a317237ba7807c94","d59d03c6a9f7e625a1e0bac8967a29de0545568d57f484575111179a06c21add","4a85fed3672b571a55538a296aef317495e9154a526dcbc3c2da8de4e680bbb7","250c534ff65ad2d246ba517c712fc025ce31ca28c6b768359ac04c50dd9a34f0","ddc08064b4925f101a0ab48c9750a400e0e6505135241791fe7f7f29f358dd54","5da5d817c30fef9cace0142d240e391ba659ac40b2902f7be667c819409b84f2","6e59cb6b07ec653152ffd60d20669f81b6f8ca7e91127eba7a37394d18fa221c","097a256927011d9941fa4c96f16feb12e3d9a2a390603bb328e9b297ddeb50e6","256eae957490c81be11e93509ac465c666b58f511821e913b9c8cb77eef39678","fcb13f0be7aa2a618045c3a5d521ff1f322f5fadfaed635c0f125fa2def97ce3","c565c717a24bbd4aa9850fc5798ba381d85c62ebbe242b6c07fdac35fedccfc9","ce152ef22f5c8fe3ffda98cbff58bdc91f1d8b1f444f5e82473cf118d8e8a4ca","6281cb58fbcfa488ab0db78770f50372300f97945e21ee5efca832fe4474ea84","fed582415e43674405329dda9cd94662acbeb7035239b111b10082879808ff4c","7dbd2ed23dfceedee885e17f1a93bd07462b529b2bcd3272eabc4fb2c6357a67","868970d2c74eb613371bd22232ae7732e8d135956ca737a501c620c2ff87eaf6","585fb1918c93d029e90b7ea9e4a3d9a38eb0cc5c6a3c181507a6ab23eee1dc40","daf314dd2863040b00a65ba285951286afe48a43f242a646c421c42fd41aa8b7","a7453db74ff4c223987ac6760f8d35edcf4a09fde6526e5cff27744becd329cc","ba81c28c027cb77b2501392c490073e70e63ef9cfe4d51561175e6a6cf1603ff","024822a38516ae219d29864b8e34d26a02e5524dbbbe20cfb508818def55f493","25cd7fc865e0825fae663248d891c1474380396292aea3761bd663e2b07067c3","9a8a07ed54e50a540fb9cbc2b55a6cbd13b1861a7cd0b2ac803c35684c0c469a","b9e27e6aace541bdaa3c060303ec053cadad57841dff985fb790c0c147c88cab","a35e305ad959e333f3ebce9725e3fdd57485fb12e6c1e4ba22dd607f6db1531b","6e2741776766e08ad886699dcbeefa97d0e7870b7fe2a639a4cab7136b6b0d39","6a3ae5fe4b30e01c742c259966575987c15bbdaf035eb6c2d8b88850d7a4bd0c","3f9be334f2c6f78d9f1d513886781f8ba610585b418f063948a2638cffa0dcaa","9dc7fe8bd7fd87e20c93bb6112efde4f4c9ab7693042689c3f7d646bfb6917ac","5fd462c999ebba1ad399855508d100468e8158a2e711bbfa1a431cb4f13ad7cb","49441acc7401bab5540765a50d2a2e148d40080898400330ccf4ffeaf077da44","d20010082995d5b2f73404d62632ed9a63958ba685009a6371054c88d5e41fff","73f6d990a4bee6bf36b76d1d50cae20f41111e123f5c10a67fd4cd97489c8187","da5eca2bbc387014a3cf72fe8c4d8b576a983337fd992fc7fbb027778037c459","e8990ae74ae080e7d73ee22984689f00198e3f2220d5cb2c28bd008f44e0896d","12f7c6dd84699be3cd7c58a81cee6a356be4a6bf5965dc59943917e667e62609","f53aa3777bd2ca7f43f9b34ca0e04865b4f4909a580f98a74310df88d6e67e3a","8fe0ae07c917e67b5a4e013835e6000d20f858c9db0bedbe03ea7bd6c3f0073f","676b2926721bb98c65b6416578310b589e43c91cbf58fcd9cdfa045feb63d99d","d177709afd025c37098e5136c3c6476774a535698716711452a89a55b3d4589d","2d0b8e9d189f2ff00a95f63b58bbf3f6f7e59976a0985f0e991eb87c53e675e0","4f23e08c42c30d9e095ac3a7840f34efb08613203dec23ceb48bd45b897693e5","9bcd9c8990984a4b23f74c36cc721ac1b496d7fda1bed8a1ff2379ca9a24a5c7","9b57cb61629c859490d1f6078992127ae0721e1c425a38b04297a811190ec6fc","61975a9d8b8bbe22dde44a6f36713a2116a60f43fbc014f08ff31ce1fca2176a","8f2afec94b4147aefd31cb78913d147575f6a1be4d1090ab75a218e7ab804356","10447f5ce55eb7af70eaf10419824f4d29e6216452c76b7a5e0806b2d747b904","177d8c7431d553eeb04fe0202619113fdad9ca20c724c9594ff1d51f28fc8e1d"]);
const checked=records.filter(r=>pins.has(H(r)));
const closed=r=>r?.sourceOnly===true&&r.automaticStore===false&&r.paintAuthority===false&&r.saveAuthority===false;
export function readRecoveredReviewedPreviewPage(pack,page){
 try{
  const q=checked.find(r=>r.edition===pack?.rawSHA&&r.page===page);
  if(!q||!closed(q)||pack.paintAuthority!==false||pack.automaticStore!==false||pack.rawBytes!==q.rawBytes||pack.pages!==q.documentPageCount)return null;
  const isVector=q.graphics?.kind==='native-vector-table'&&q.photoOnly===false;
  const local=q.localCorrection,clipped=q.clippedSourceReview,zeroRaster=!local&&q.photoOnly===false&&q.graphics?.kind==='native-vector-text';
  const source=local?.sourceKind==='native-text'?local.nativeSource:isVector?vectorSource:zeroRaster?zeroRasterSources.entries.find(s=>s.edition===q.edition&&s.page===page):[...sources.entries,...priorSources.entries,...firstSources.entries].find(s=>s.edition===q.edition&&s.page===page);
  if(!source||source.edition!==q.edition||source.page!==page||!closed(source)||H(source)!==q.sourceReviewSHA||source.sourceBytes!==q.rawBytes||source.pageCount!==q.documentPageCount||(!(local||clipped)||source.view!==undefined)&&!same(source.view,q.geometry.viewBox)||source.rotation!==q.geometry.rotation||source.semanticApproved!==false)return null;
   const camera=q.cameraLiteralClosure,verifiedCamera=camera&&q.photoOnly===true&&source.sourceReviewEvidence?.cameraLiteralClosureSHA===H(camera)&&camera.sourcePhotoReview?.length===source.objects?.length&&camera.sourcePhotoReview.every((x,i)=>x.xref===source.objects[i].xref&&x.assetSHA===source.objects[i].rgbaSHA&&x.rawAssetSHA===source.objects[i].rawAssetSHA)&&readExactRetainedCameraLiterals({q:{...camera,retrospectiveProofSHA:q.sourceReviewSHA},oldImage:q.image});
   if(camera&&!verifiedCamera)return null;
   if(camera&&!local){
    const e=source.sourceReviewEvidence,oldImage=pack.images?.[page-1];
    if(!oldImage||e.priorImageReadingSHA!==H(oldImage)||e.actualCaptureSHA!==q.actualCaptureSHA||e.originalFullPageSHA!==q.beforeSHA||e.actualBeforeOutputSHA!==q.afterSHA||e.cameraLiteralClosureSHA!==H(camera))return null;
   }
  if(q.retainedCameraFragments&&(!verifiedCamera||!local||!validateRetainedCameraFragments({q,source,oldImage:pack.images?.[page-1],camera})))return null;
  if(q.retainedPartialIdentifier){
   const r=q.retainedPartialIdentifier,old=pack.images?.[page-1],obj=source.objects?.find(x=>x.xref===r.xref),photo=camera?.photos?.find(x=>x.xref===r.xref);
   if(!verifiedCamera||!local||!obj||!photo||source.sourceReviewEvidence?.retainedPartialIdentifierSHA!==H(r)||r.priorImageReadingSHA!==H(old)||!same(old.lines,r.retainedLiterals)||!same(old.result,r.retainedLiterals)||r.retainedLiterals.length!==2||!/^…[A-Z]+$/u.test(r.retainedLiterals[0])||!/^\d+$/u.test(r.retainedLiterals[1])||r.assetSHA!==obj.rgbaSHA||r.rawAssetSHA!==obj.rawAssetSHA||r.sourceCropRGBASHA!==photo.sourceCropRGBASHA||photo.changedPixels!==0||r.disposition!=='clipped-original-badge-fragment-and-number-not-independent-instruction'||r.automaticStore!==false)return null;
  }
  if(q.knownPhotoSourceReuse){
   const refs=q.knownPhotoSourceReuse,prior=[...sources.entries,...priorSources.entries,...firstSources.entries];
   if(!verifiedCamera||refs.length!==source.objects?.length||source.sourceReviewEvidence?.knownPhotoSourceReuseSHA!==H(refs)||refs.some((v,i)=>{const o=source.objects[i],p=prior.find(x=>x.edition===v.priorEdition&&x.page===v.priorPage&&H(x)===v.priorSourceReviewSHA),a=p?.objects?.find(x=>x.xref===v.priorXref);return !p||p.edition===q.edition&&p.page===page||!a||v.xref!==o.xref||v.assetSHA!==o.rgbaSHA||a.rgbaSHA!==o.rgbaSHA||v.priorDisposition!==a.disposition||!['equipment-photo-no-independent-readable-text','existing-chinese-background-label-preserve','equipment-photo-distant-unreadable-background-preserve'].includes(a.disposition);}))return null;
  }
  if(local){
   const validSHA=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x),p=local.proof;
   if(local.schema!=='exact-reviewed-owner-local-frame-repair-v1'||!p||p.edition!==q.edition||p.page!==page||p.beforeSHA!==q.beforeSHA||p.afterSHA!==q.afterSHA||p.actualCaptureSHA!==q.actualCaptureSHA||!validSHA(p.priorAfterSHA)||p.priorAfterSHA===p.afterSHA||p.pixelsOutsideOwnersChanged!==0||!(p.changedPixels>0)||!Array.isArray(p.changes)||(!p.changes.length&&!p.groupChanges?.length&&!(q.localGraphicReview?.schema==='actual-source-bound-adjacent-graphic-insert-v1'&&p.graphicRegions?.length))||!validSHA(q.independentReviewSHA)||q.image.imageReview.labels!==0&&!q.localGraphicReview&&!verifiedCamera||q.image.imageReview.graphicSourceUnknown!==0)return null;
   const within=(b,r)=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]>=r[0]&&b[1]>=r[1]&&b[2]<=r[2]&&b[3]<=r[3]&&b[0]<b[2]&&b[1]<b[3];
   const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
   if(local.sourceKind==='native-text'){
    if(source.schema!=='actual-native-text-local-repair-source-only-v1'||q.photoOnly!==false||q.graphics?.kind!=='native-vector-text'||q.image.imageReview.images!==0||!same(source.sourceUnits,q.body.lines)||!(source.operators?.showText>0)||Object.keys(source.operators).some(k=>/paint.*image/i.test(k))||source.sourceOwners?.length!==q.body.lines.length||source.sourceOwners.some((o,i)=>o.sourceSHA!==sha(q.body.lines[i])))return null;
   } else if(local.sourceKind==='native-photo'){
    if(q.photoOnly!==true||source.objects?.length!==q.image.imageReview.images||source.inventory?.annotationUnknown!==false||source.inventory?.unboundRaster!==false)return null;
   }else return null;
   const [left,bottom,right,top]=q.geometry.viewBox,sx=q.width/(right-left),sy=q.height/(top-bottom);if(!(sx>0&&sy>0)||q.geometry.rotation!==0)return null;const photos=(source.objects??[]).map(o=>[Math.floor((o.box[0]-left)*sx),Math.floor((top-o.box[3])*sy),Math.ceil((o.box[2]-left)*sx),Math.ceil((top-o.box[1])*sy)]);
   const ordinals=new Set(),regions=[];
   for(const c of p.changes){const r=q.rows.find(x=>x.rowId===c.ordinal);if(ordinals.has(c.ordinal)||!r||c.source!==q.body.lines[c.ordinal]||c.target!==q.body.result[c.ordinal]||!same(r.boxes,c.boxes)||r.translation!==c.target||!within(c.region,[0,0,q.width,q.height])||!c.boxes.length||c.boxes.some(b=>!within(b,c.region))||photos.some(b=>overlap(b,c.region))||regions.some(b=>overlap(b,c.region)))return null;ordinals.add(c.ordinal);regions.push(c.region);}
   // The visual repair of adjacent native paragraphs may use the entire
   // proven shared white source band (including a previously translated
   // member). Each member still owns its own distinct translated reading.
   if(p.groupChanges){
    if(!Array.isArray(p.groupChanges)||!p.groupChanges.length||source.sourceReviewEvidence?.localBodyGroupChangesSHA!==H(p.groupChanges))return null;
    const unit=pack.nativeSkeleton?.[page-1]?.units;
    for(const g of p.groupChanges){
     const ids=g.memberOrdinals;if(!unit||!Array.isArray(ids)||ids.length<2||ids.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=unit.length||ordinals.has(n)||i&&n!==ids[i-1]+1)||!within(g.region,[0,0,q.width,q.height])||photos.some(b=>overlap(b,g.region))||regions.some(b=>overlap(b,g.region))||q.rows.some(r=>!ids.includes(r.rowId)&&r.boxes.some(b=>overlap(b,g.region))))return null;
     const src=ids.flatMap(i=>unit[i].boxes.map(v=>[Math.floor((v.x-left)*sx),Math.floor((top-v.y-v.h)*sy),Math.ceil((v.x+v.w-left)*sx),Math.ceil((top-v.y)*sy)]));
     if(!same(g.sourceBoxes,src)||!same(g.sources,ids.map(i=>q.body.lines[i]))||!same(g.parts,ids.map(i=>q.body.result[i]))||g.partBoxes?.length!==ids.length||!g.partBoxes.every((b,i)=>{const row=q.rows.find(r=>r.rowId===ids[i]);return row&&same(row.boxes,b)&&row.source===g.sources[i]&&row.translation===g.parts[i]&&b.length&&b.every(x=>within(x,g.region));})||!Array.isArray(g.currentBoxes)||!g.currentBoxes.every(x=>within(x,g.region)))return null;
     for(const i of ids)ordinals.add(i);regions.push(g.region);
    }
   }
   const g=q.localGraphicReview;if(g){
    const cat=graphicCatalog.pages.find(x=>x.edition===q.edition&&x.page===page);
    const insertedGraphic=g.schema==='actual-source-bound-adjacent-graphic-insert-v1',insertedWordmark=g.schema==='actual-source-bound-adjacent-wordmark-insert-v1',inserted=insertedGraphic||insertedWordmark;
    // A separately catalogued original wordmark may not be in the older
    // OCR owner list. Only its exact source owner and genuinely visible
    // three adjacent readings permit reuse; an unknown asset still holds.
    let catalogOwners=cat?.sourceOwners;
    if(g.additionalWordmarkReuse){
     const w=g.additionalWordmarkReuse,extra=cat?.additionalWordmarkSource,owner=source.objects.find(v=>v.xref===w.ownerXref);
     if(inserted||!extra||!owner||!Array.isArray(catalogOwners)||catalogOwners.some(v=>v.key===extra.key&&v.operatorIndex===extra.operatorIndex)||source.sourceReviewEvidence?.additionalWordmarkReuseSHA!==H(w)||extra.key!==w.ownerKey||extra.operatorIndex!==owner.operatorIndex||!same(extra.box,owner.box)||w.ownerKey!==`rgba:${owner.width}x${owner.height}:${owner.rgbaSHA}`||w.priorImageReadingSHA!==H(pack.images?.[page-1])||w.preservedOwners?.length!==source.objects.length||!same(q.graphics.map(x=>[x.source,x.target]),adjacentWordmarkRows.map(x=>[x.source,x.translation])))return null;
     for(const [i,x]of w.preservedOwners.entries()){const o=source.objects[i];if(x.xref!==o.xref||x.assetSHA!==o.rgbaSHA||x.rawAssetSHA!==o.rawAssetSHA||x.sourcePhotoRGBASHA!==x.afterPhotoRGBASHA||!validSHA(x.sourcePhotoRGBASHA)||!same(x.framePhotoBox,photos[i])||regions.some(b=>overlap(b,x.framePhotoBox)))return null;}
     catalogOwners=[...catalogOwners,extra].sort((a,b)=>a.operatorIndex-b.operatorIndex);
    }

    if(!inserted&&g.schema!=='actual-existing-adjacent-graphic-reuse-v1'||!closed(g)||g.originalFullPageSHA!==p.beforeSHA||g.priorAfterSHA!==p.priorAfterSHA||g.afterSHA!==p.afterSHA||!validSHA(g.inkReviewSHA)||!cat||H(cat)!==g.sourceCatalogPageSHA||source.sourceReviewEvidence?.sourceCatalogPageSHA!==g.sourceCatalogPageSHA||!Array.isArray(catalogOwners)||source.objects.length!==catalogOwners.length||source.objects.some((o,i)=>o.rgbaSHA!==catalogOwners[i].key.split(':').at(-1)||o.operatorIndex!==catalogOwners[i].operatorIndex||!same(o.box,catalogOwners[i].box))||q.image.imageReview.unplaced!==0||q.image.unresolved?.some(Boolean)||q.graphics.length!==q.image.imageReview.labels||q.graphics.length!==q.image.lines.length||q.graphics.length!==q.image.result.length||!same(source.sourceReviewEvidence.sourceGraphicRows,q.graphics.map(x=>({source:x.source,target:x.target,ownerRGBA:x.ownerRGBA,ownerXref:x.ownerXref}))))return null;
    if(insertedGraphic&&!validateReviewedAdjacentGraphicInsertion({q,source,cat,pack,photos,regions}))return null;
    if((g.preservedPhotoOwners||g.preservedCameraTimes)&&!validateRecoveredPreservedPhotoMetadata({q,source,photos,regions}))return null;
    if(insertedWordmark){
     const w=g.insertedWordmark,extra=cat.additionalWordmarkSource,owner=source.objects.find(o=>o.xref===w?.ownerXref);
     if(!w||!extra||!owner||source.sourceReviewEvidence?.insertedWordmarkSHA!==H(w)||extra.key!==w.ownerKey||extra.operatorIndex!==owner.operatorIndex||!same(extra.box,owner.box)||w.ownerKey!==`rgba:${owner.width}x${owner.height}:${owner.rgbaSHA}`||w.priorImageReadingSHA!==H(pack.images?.[page-1])||w.preservedOwners?.length!==source.objects.length||!same(q.graphics.map(x=>[x.source,x.target]),adjacentWordmarkRows.map(x=>[x.source,x.translation])))return null;
     for(const [i,x]of w.preservedOwners.entries()){const o=source.objects[i];if(x.xref!==o.xref||x.assetSHA!==o.rgbaSHA||x.rawAssetSHA!==o.rawAssetSHA||x.sourcePhotoRGBASHA!==x.afterPhotoRGBASHA||!validSHA(x.sourcePhotoRGBASHA)||!within(x.framePhotoBox,[0,0,q.width,q.height])||regions.some(b=>overlap(b,x.framePhotoBox)))return null;}
    }
    if(q.retainedGraphicCamera){
     const camera=q.retainedGraphicCamera,hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
     if(camera.schema!=='actual-preserved-camera-stamps-beside-graphic-v1'||source.sourceReviewEvidence?.retainedGraphicCameraSHA!==H(camera)||camera.priorImageReadingSHA!==H(pack.images?.[page-1])||!Array.isArray(camera.marks)||!camera.marks.length||new Set(camera.marks.map(m=>m.xref)).size!==camera.marks.length)return null;
     for(const m of camera.marks){
      const o=source.objects.find(x=>x.xref===m.xref);
      if(!o||o.rgbaSHA!==m.assetSHA||o.rawAssetSHA!==m.rawAssetSHA||m.automaticStore!==false||m.disposition!=='unchanged-camera-date-time-literal'||!(/^(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) (?:0?[1-9]|[12]\d|3[01]) \d{4}$/u.test(m.literal))||!within(m.stampAssetBox,[0,0,o.width,o.height])||!within(m.framePhotoBox,[0,0,q.width,q.height])||!within(m.frameStampBox,m.framePhotoBox)||!hex(m.stampAssetCropSHA)||!hex(m.sourcePhotoRGBASHA)||!hex(m.sourceStampRGBASHA)||m.sourcePhotoRGBASHA!==m.afterPhotoRGBASHA||m.sourceStampRGBASHA!==m.afterStampRGBASHA||regions.some(b=>overlap(b,m.framePhotoBox))||q.graphics.some(x=>x.ownerXref===m.xref))return null;
     }
    }
    const occupied=q.rows.flatMap(r=>r.boxes);
    for(const [i,row] of q.graphics.entries()){
     if(row.source!==q.image.lines[i]||row.target!==q.image.result[i]||row.source===row.target||!source.objects.some(o=>o.xref===row.ownerXref&&o.rgbaSHA===row.ownerRGBA)||!validSHA(row.priorCropSHA)||(!inserted||insertedGraphic&&row.insertedFromBlank!==true?row.priorCropSHA!==row.afterCropSHA:row.insertedFromBlank!==true||row.priorCropSHA!==row.originalCropSHA||row.priorCropSHA===row.afterCropSHA)||!validSHA(row.afterCropSHA)||!validSHA(row.originalCropSHA)||!Array.isArray(row.boxes)||!row.boxes.length||row.boxes.some(b=>!within(b,[0,0,q.width,q.height])||occupied.some(a=>overlap(a,b))||photos.some(a=>overlap(a,b))||regions.some(a=>overlap(a,b)))||!row.boxes.some(b=>within(row.inkBounds,b))||!(row.inkPixels>0))return null;
     occupied.push(...row.boxes);
    }
   }
  }else if(clipped){
   // A visibly clipped letter remnant is not an independent sentence. Bind
   // its actual source owner and adjacent complete caption, keep the
   // original remnant untouched and do not create a searchable target.
   const c=clipped,o=c.observation,i=o?.ordinal,h=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
   if(c.schema!=='exact-clipped-native-caption-fragment-v1'||!o||o.edition!==q.edition||o.page!==page||!same(o.view,q.geometry.viewBox)||!same(o.sourceUnits,q.body.lines)||o.source!==q.body.lines[i]||q.body.result[i]!==o.source||!o.sourceItems?.some(r=>r.s===o.source)||!(o.clipOperatorCount>0)||o.sourceOnly!==true||o.automaticStore!==false||o.paintAuthority!==false||o.saveAuthority!==false||!same(o.sourceBoxes,pack.nativeSkeleton[page-1].units[i].boxes.map(b=>[b.x,b.y,b.w,b.h]))||c.captionOrdinal!==i-1||c.captionSource!==q.body.lines[i-1]||c.captionTarget!==q.body.result[i-1]||!q.rows.some(r=>r.rowId===i-1&&r.translation===c.captionTarget)||c.beforeSHA!==q.beforeSHA||c.afterSHA!==q.afterSHA||!h(c.sourceCropSHA)||c.sourceCropSHA!==c.targetCropSHA||c.visibleIndependentText!==false||c.searchAuthority!==false||source.objects?.length!==q.image.imageReview.images||source.inventory?.annotationUnknown!==false||source.inventory?.unboundRaster!==false||q.photoOnly!==true)return null;
  }else if(zeroRaster){
   const e=q.graphics;
   if(source.disposition!=='native-underline-rule-frame-clip-only'||source.nativeRowsCount!==q.body.lines.length||source.nativeSourceRowsSHA!==H(q.body.lines)||q.image.imageReview.images!==0||q.image.imageReview.labels!==0||q.image.imageReview.graphicSourceUnknown!==0||e.beforeSHA!==q.beforeSHA||e.afterSHA!==q.afterSHA||e.actualCaptureSHA!==q.actualCaptureSHA||e.sourcePathSHA!==source.pathSHA||!e.independentReviewSHA||e.independentReviewSHA!==q.independentReviewSHA)return null;
  }else if(isVector){
   // No raster/OCR claim. A real native source proof and an independently
   // reviewed exact existing table bitmap must both be present.
   if(source.schema!=='actual-native-revision-table-source-only-v1'||source.originalFullPageSHA!==q.beforeSHA||source.actualBeforeOutputSHA!==q.afterSHA||!same(source.sourceUnits,q.body.lines)||!(source.operators?.constructPath>0)||!(source.operators?.showText>0)||Object.keys(source.operators??{}).some(k=>/paint.*image/i.test(k))||source.sourceOwners?.length!==q.body.lines.length||source.sourceOwners.some((o,i)=>o.sourceSHA!==sha(q.body.lines[i]))||q.image.imageReview.images!==0||q.image.imageReview.labels!==0)return null;
  }else if((source.sourceReviewEvidence?(source.sourceReviewEvidence.originalFullPageSHA!==q.beforeSHA||source.sourceReviewEvidence.actualBeforeOutputSHA!==q.afterSHA):!(/^[a-f0-9]{64}$/u.test(q.terminalReceiptSHA??'')&&/^[a-f0-9]{64}$/u.test(q.independentReviewSHA??'')))||source.objects.length!==q.image.imageReview.images||source.inventory.unboundRaster!==false||source.inventory.annotationUnknown!==false)return null;
  if(q.graphics?.kind==='native-raster-nontext-pattern'){
   const g=q.graphics,e=source.sourceReviewEvidence,o=source.objects?.[0],hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
   if(q.photoOnly!==false||source.objects?.length!==1||q.image.imageReview.images!==1||q.image.imageReview.labels!==0||q.image.lines.length!==1||q.image.lines[0]!=='本頁無可確認的圖中文字。'||q.image.result[0]!=='已沿用既有辨識，未確認的圖形來源保留原圖。'||g.xref!==o.xref||g.assetSHA!==o.rgbaSHA||g.rawAssetSHA!==o.rawAssetSHA||!hex(g.originalCropSHA)||g.originalCropSHA!==g.targetCropSHA||e?.nontextPatternSHA!==H(g)||e.actualCaptureSHA!==q.actualCaptureSHA||e.priorImageReadingSHA!==H(pack.images?.[page-1])||g.disposition!=='actual-raster-pattern-no-readable-text'||g.searchAuthority!==false||g.paintAuthority!==false)return null;
  }
  if(q.graphics?.kind==='native-raster-photo-native-caption-overlay'){
   const g=q.graphics,e=source.sourceReviewEvidence,hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),[l,b,r,t]=q.geometry.viewBox,sx=q.width/(r-l),sy=q.height/(t-b),units=pack.nativeSkeleton?.[page-1]?.units;
   if(q.photoOnly!==true||g.sourceOnly!==true||g.paintAuthority!==false||g.saveAuthority!==false||q.geometry.rotation!==0||!units||g.originalFrameSHA!==q.beforeSHA||g.targetFrameSHA!==q.afterSHA||e?.nativePhotoOverlaySHA!==H(g)||e.actualCaptureSHA!==q.actualCaptureSHA||e.priorImageReadingSHA!==H(pack.images?.[page-1])||q.image.imageReview.labels!==0||q.image.imageReview.images!==source.objects?.length||g.owners?.length!==source.objects?.length||!g.rows?.length||new Set(g.rows.map(x=>x.ordinal)).size!==g.rows.length)return null;
   for(const a of g.rows){const u=units[a.ordinal],row=q.rows.find(x=>x.rowId===a.ordinal);if(!u||!row||u.orig!==a.source||row.source!==a.source||row.translation!==a.target||!same(a.sourceBoxes,u.boxes.map(v=>[Math.floor((v.x-l)*sx),Math.floor((t-v.y-v.h)*sy),Math.ceil((v.x+v.w-l)*sx),Math.ceil((t-v.y)*sy)]))||!same(a.targetBoxes,row.boxes.map(v=>[Math.floor(v[0]),Math.floor(v[1]),Math.ceil(v[2]),Math.ceil(v[3])])))return null;}
   for(const [i,o]of source.objects.entries()){const a=g.owners[i],v=o.box,pixelBox=[Math.ceil((v[0]-l)*sx)+2,Math.ceil((t-v[3])*sy)+2,Math.floor((v[2]-l)*sx)-2,Math.floor((t-v[1])*sy)-2];if(!a||a.xref!==o.xref||a.assetSHA!==o.rgbaSHA||a.rawAssetSHA!==o.rawAssetSHA||!same(a.pixelBox,pixelBox)||!hex(a.sourceOutsideSHA)||a.sourceOutsideSHA!==a.targetOutsideSHA||a.changedOutside!==0||!Number.isSafeInteger(a.changedInside)||a.changedInside<0)return null;}
   if(!g.owners.some(x=>x.changedInside>0))return null;
  }
  if(q.localCaptionCorrection){
   const v=q.localCaptionCorrection,e=source.sourceReviewEvidence,row=q.rows.find(x=>x.rowId===v.ordinal),prior=pack.body?.[page-1],within=(b,r)=>b.length===4&&b.every(Number.isSafeInteger)&&b[0]>=r[0]&&b[1]>=r[1]&&b[2]<=r[2]&&b[3]<=r[3]&&b[0]<b[2]&&b[1]<b[3],overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
   if(q.graphics?.kind!=='native-raster-photo-native-caption-overlay'||v.edition!==q.edition||v.page!==page||v.beforeSHA!==q.beforeSHA||v.afterSHA!==q.afterSHA||v.priorAfterSHA===v.afterSHA||e?.localCaptionCorrectionSHA!==H(v)||source.afterSHA!==v.priorAfterSHA||prior?.lines[v.ordinal]!==v.source||prior?.result[v.ordinal]!==v.oldTarget||row?.source!==v.source||row?.translation!==v.target||q.body.result[v.ordinal]!==v.target||projectRequiredTerminology(v.source,v.oldTarget)!==v.target||!same(row.boxes,v.boxes)||!within(v.region,[0,0,q.width,q.height])||v.boxes.some(b=>!within(b,v.region))||v.outside!==0||!Number.isSafeInteger(v.changed)||v.changed<1||q.graphics.owners.some(x=>overlap(x.pixelBox,v.region))||q.rows.filter(x=>x!==row).some(x=>x.boxes.some(b=>overlap(b,v.region))))return null;
  }
  if(q.existingGraphicReview&&(!q.photoOnly||local||!validateExistingCompleteAdjacentGraphic({q,source,cat:graphicCatalog.pages.find(x=>x.edition===q.edition&&x.page===page),pack})))return null;
  if(q.localInstitutionWordmark&&!validateRecoveredInstitutionWordmark({q,source,cat:graphicCatalog.pages.find(x=>x.edition===q.edition&&x.page===page)}))return null;
  const historical=pack.nativeSkeleton?.[page-1],tail=q.effectiveTailArchive;
  const variant=tail?readExactAuthoredTailVariant(pack,page):null;
  if(hasExactAuthoredTailVariant(pack.rawSHA,page)!==!!tail||tail&&(!variant||!(local?.sourceKind==='native-text'||local?.sourceKind==='native-photo'&&q.localGraphicReview?.schema==='actual-source-bound-adjacent-graphic-insert-v1'||q.graphics?.kind==='native-raster-photo-native-caption-overlay')||tail.kind!=='exact-current-authored-tail-local-archive-v1'||tail.effectiveNativeSHA!==H(variant.section)||tail.effectiveBodySHA!==H(variant.body)||tail.historicalNativeSHA!==H(historical)||source.effectiveNativeSHA!==tail.effectiveNativeSHA||source.effectiveBodySHA!==tail.effectiveBodySHA))return null;
  const section=variant?.section??historical,body=q.body,native=section?.units;
  if(!native||!same(section.view.viewBox,q.geometry.viewBox)||section.view.rotation!==q.geometry.rotation||section.view.userUnit!==q.geometry.userUnit||!same(native.map(u=>u.orig),body.lines)||native.some(u=>u.text!==u.orig)||body.unresolved?.some(Boolean)||body.result.length!==native.length)return null;
  // The independent review already assessed readability and semantics.
  // Literal quantities/identifiers and complete source membership are cheap
  // integrity checks; no comparison of line wrapping, font or pixel identity.
  if(q.splitCaptionClosure){
   const v=q.splitCaptionClosure,ids=v.members;
   if(!closed(v)||source.sourceReviewEvidence?.splitCaptionClosureSHA!==H(v)||!Array.isArray(ids)||ids.length!==3||ids.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=native.length||i&&n!==ids[i-1]+1)||!same(v.sources,ids.map(i=>body.lines[i]))||!same(v.targets,ids.map(i=>body.result[i]))||v.sourceSHA!==H(ids.map(i=>native[i]))||!sourceBoundPublisherHardwareCaptionContinuation(body.lines,body.result,ids[2],n=>q.rows.some(row=>row.rowId===n&&same(row.memberOrdinals,[n])&&row.source===body.lines[n]&&row.translation===body.result[n]&&row.boxes?.length)))return null;
  }
  const groupReview=q.localGroupReading,projected=[],redundant=q.redundantRaisedCelsiusClosure?readRetainedRedundantCelsiusSource({q,source,pack}):null,currentGroup=source.nativeAuthoredContinuationGroups,rawCurrent=pack.body?.[page-1];
  // An actually reviewed current native paragraph can straddle the
  // extractor's logical owner boundary (including a name). Bind the full
  // contiguous raw source owners and full prior body, not a forced split.
  const currentGroupRaw=local?.sourceKind==='native-text'&&!variant&&!redundant&&Array.isArray(currentGroup)&&currentGroup.length>0&&same(rawCurrent?.lines,source.sourceUnits)&&currentGroup.length===q.rows.filter(r=>r.memberOrdinals?.length>1).length&&currentGroup.every(g=>{
   const ids=g.memberOrdinals,row=q.rows.find(r=>same(r.memberOrdinals,ids));
   if(!row||!Array.isArray(ids)||ids.length<2||ids.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=native.length||i&&n!==ids[i-1]+1)||!same(ids.map(i=>source.sourceOwners[i].sourceSHA),g.memberSHA)||!same(ids.map(i=>source.sourceOwners[i].geometrySHA),g.geometrySHA)||!same(ids.map(i=>source.sourceOwners[i].indices),g.rawIndices)||g.rawIndices.some(x=>!x?.length)||g.rawIndices.flat().some((n,i,a)=>!Number.isSafeInteger(n)||i&&n<=a[i-1])||g.sourceSHA!==sha(ids.map(i=>rawCurrent.lines[i]).join(' '))||row.source!==ids.map(i=>rawCurrent.lines[i]).join(' '))return false;
   return true;
  })?rawCurrent:null,groupRaw=variant?.body??redundant?.raw??currentGroupRaw;
  if(q.redundantRaisedCelsiusClosure&&(!redundant||variant||local?.sourceKind!=='native-photo'||!groupReview))return null;
  if(groupReview&&(!groupRaw||(!redundant&&local?.sourceKind!=='native-text')||groupReview.schema!=='actual-local-native-group-reading-v1'||!closed(groupReview)||groupReview.sourceProofSHA!==q.sourceReviewSHA||groupReview.effectiveBodySHA!==H(groupRaw)))return null;
  const seen=new Set();for(const r of q.rows){
   const i=r.rowId,ids=r.memberOrdinals;
   if(!Array.isArray(ids)||!ids.length||ids[0]!==i||ids.some((n,k)=>!Number.isSafeInteger(n)||n<0||n>=body.lines.length||seen.has(n)||k&&n!==ids[k-1]+1)||ids.length!==1&&!groupReview||r.source!==ids.map(n=>body.lines[n]).join(' ')||r.translation!==body.result[i]||!r.translation?.trim()||ids.slice(1).some(n=>body.result[n]!=='' )||!r.boxes?.length||r.boxes.some(b=>b.length!==4||!b.every(Number.isFinite)||b[0]<0||b[1]<0||b[2]>q.width||b[3]>q.height||b[0]>=b[2]||b[1]>=b[3]))return null;
   let qaSource=r.source;
   if(ids.length>1){
    if(redundant){if(!same(ids,redundant.ids))return null;qaSource=redundant.sourceText;}
    const degrees=(source.raisedDegreeRoles??[]).filter(x=>same(x.memberOrdinals,ids.slice(0,3)));
    if(degrees.length===1){const d=degrees[0],parts=ids.map(n=>body.lines[n]);if(d.role!=='raised-celsius-unit'||d.raisedOrdinal!==ids[1]||parts[1]!=='o'||!parts[0].endsWith(d.temperature)||!/^C(?:$|[.,;:!?\s])/u.test(parts[2]))return null;qaSource=[parts[0]+'°'+parts[2],...parts.slice(3)].join(' ');}
   }
   const splitReading=ids.length===1&&sourceBoundPublisherSplitReading(body.lines,body.result,i,n=>q.rows.some(row=>row.rowId===n&&same(row.memberOrdinals,[n])&&row.source===body.lines[n]&&row.translation===body.result[n]&&row.boxes?.length));
   if(!printedNumericInvariant(qaSource,r.translation).exact||(!conditionScreen(qaSource,r.translation)&&!splitReading))return null;
   if(groupReview)projected.push({ordinals:ids,sourceSHA:sha(r.source),targetSHA:sha(r.translation),target:r.translation,members:ids.map(n=>({ordinal:n,sourceSHA:sha(groupRaw.lines[n]),sourceLength:groupRaw.lines[n].length,resultSHA:sha(groupRaw.result[n]),unresolved:groupRaw.unresolved[n]}))});
   ids.forEach(n=>seen.add(n));
  }
  const concealedOrdinals=clipped?[clipped.observation.ordinal]:[];if(concealedOrdinals.some(i=>seen.has(i))||seen.size+concealedOrdinals.length!==native.length||q.image.imageReview.graphicSourceUnknown!==0)return null;
  const effective=groupReview?projectExactRetainedSourceDerivedBody(groupRaw,projected,{edition:q.edition,page}):structuredClone(body);if(!effective||!same(effective.result,body.result)||!same(effective.lines,body.lines))return null;
  return {body:effective,images:structuredClone(q.image),rows:structuredClone(q.rows),record:structuredClone(q),proofSHA:H(q),basePackageSHA:q.basePackageSHA,concealedOrdinals,unreadableImageOrdinals:[],...(variant?{effectiveSourceVariant:structuredClone(variant.section)}:{})};
 }catch{return null;}
}

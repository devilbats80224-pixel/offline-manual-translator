import {readAZP2ToolbarSourceRoster,readAZP2LowerSourceRoster} from '../src/az-pecvd-p2-toolbar-source-roster.mjs';
import {ordinaryFastHoldStages} from '../src/ordinary-source-stage-diagnostic.mjs';
import {ordinaryVisualStageEvidence,ordinaryVisualHoldKind} from '../src/ordinary-visual-completion.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {prepareAcceptedNativeBodyPage,readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {currentRequiredReadingEquivalent} from '../src/current-required-reading-equivalence.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {createHash} from 'node:crypto';
import {printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
import {PDFDocument,PDFName,PDFDict,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {rasterBounds,namedOrthogonalRasterPlacements} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {readFreshReviewedGraphicSource,readFreshReviewedGraphicSourceCoverage,rebindRetainedReviewedUISource} from '../src/fresh-reviewed-graphic-source.mjs';
import {currentPhotoSourceDisposition,hasCurrentPhotoSourceDispositionPage,hasCurrentRetrospectivePhotoSourcePage,hasPublicEmptyCameraSourcePage,hasPublicTransparentPhotoSourcePage} from '../src/retrospective-photo-reading.mjs';
import {readCurrentApprovedNativeWholeGroups} from '../src/approved-native-group-source.mjs';
import {exactStripCompositeSource} from '../src/reviewed-adjacent-graphic-label.mjs';
import {fo10TiledRasterPartition,verifyFo10TiledCover} from '../src/fo10-tiled-cover-source.mjs';
import {readCurrentRaisedMarkSourceVariant} from '../src/current-raised-mark-source-variant.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import approvedAssociationPack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {readRecoveredReviewedPreviewPage} from '../src/recovered-reviewed-preview.mjs';
import embeddedCatalog from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
import source1 from '../src/current-photo-source-reading-a1.json' with {type:'json'};
import source2 from '../src/current-photo-source-reading-a1-second.json' with {type:'json'};
import source3 from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import {loadImage,createCanvas} from '@napi-rs/canvas';
const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of;
const norm=x=>String(x??'').normalize('NFC').replace(/\s/gu,'');
const need=(ok,code,detail={})=>{if(!ok){const e=Error(code);e.archiveFailure={code,...detail};throw e;}};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const allSources=[...source1.entries,...source2.entries,...source3.entries];
const open=data=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,isEvalSupported:false});
const scope=box=>Array.isArray(box)&&box.length===4&&box.every(Number.isFinite)&&box[0]<box[2]&&box[1]<box[3];
const positive=x=>Number.isSafeInteger(x)&&x>0;
const numberEq=(a,b)=>a===b||Math.abs(a-b)<=1e-6; // existing source-catalog decimal projection precision, not a visual threshold
const sameBox=(a,b)=>scope(a)&&scope(b)&&a.every((v,i)=>numberEq(v,b[i]));
// Exact original strip membership. The caller already proved the entire
// original input SHA; these are the independently observed native paint
// operators, not inferred aggregate geometry or translated pixels.
export function cleanOriginalStripOwners(source,list,ops,rasters,receipts){
 if(!exactStripCompositeSource(source)||list.fnArray.length!==source.compositeRasterProof.operatorCount||rasters.length!==source.compositeRasterProof.paintCount||H(JSON.stringify(receipts))!==source.compositeRasterProof.operatorReceiptSHA)return null;
 const bounds=new Map(receipts.map((r,i)=>[r.operatorIndex,rasters[i]])),out=[];
 for(const owner of source.objects){
  for(const [i,kind,b,t]of owner.parts){
   const op=list.fnArray[i],args=list.argsArray[i],w=kind===0?args?.[1]:args?.[0]?.width,h=kind===0?args?.[2]:args?.[0]?.height;
   if(op!==(kind===0?ops.paintImageXObject:ops.paintInlineImageXObject)||w!==owner.width||h!==1||!sameBox(bounds.get(i),[owner.box[0],b,owner.box[2],t]))return null;
  }
  out.push({box:owner.box,count:owner.parts.length});
 }
 return out;
}
// The retained archive already authenticates exact source-local graphic
// exceptions. Preserve the typed physical rect and reject unexplained or
// foreign exceptions instead of treating the receipt itself as coordinates.
export function cleanProtectedLocalGraphicRects(owner){
 if(owner?.localGraphicRects===undefined)return [];
 const rows=owner.localGraphicRects,box=owner.interiorPixelBox,hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
 if(!Array.isArray(rows)||!rows.length||!scope(box)||rows.some(o=>!scope(o?.rect)||o.rect[0]<box[0]||o.rect[1]<box[1]||o.rect[2]>box[2]||o.rect[3]>box[3]||!positive(o.changedPixels)||![o.sourceCropRGBASHA,o.afterCropRGBASHA,o.positionEvidenceSHA].every(hex)||o.sourceCropRGBASHA===o.afterCropRGBASHA))return null;
 return rows.map(o=>o.rect);
}
// The public package is positively identified by its checksum and build receipt.
// An absent or contradictory receipt cannot silently select weaker archive tests.
export function cleanDerivedPackageMode(html,receipt){
 const marker=html.includes(Buffer.from('content="trained-mozilla-native-approved-derived"'));
 if(!marker)return false;
 need(receipt?.wholeManualOriginalsIncluded===false&&receipt?.wholePageFramesIncluded===false&&!html.includes(Buffer.from('data-core-frame-edition="')),'clean-derived package excludes full originals and frames');
 return true;
}
function sourceOnlyOwners(p,page,record,view,rasters,tiledPartition=null,stripPartition=null){
 const g=record?.localGraphicReview,s=allSources.find(x=>x.edition===p.rawSHA&&x.page===page&&H(JSON.stringify(x))===record?.sourceReviewSHA);
 const w=record?.width,h=record?.height,base=record?.geometry?.viewBox??p.nativeSkeleton[page-1]?.view?.viewBox;
 const floatBox=b=>[b[0]/w,b[1]/h,b[2]/w,b[3]/h];
 const owners=[];
 const add=(box,regions=[],digest=null,kind='photo')=>{need(positive(w)&&positive(h)&&scope(box)&&box[0]>=0&&box[1]>=0&&box[2]<=w&&box[3]<=h&&regions.every(scope),'source protected owner geometry',{page});owners.push({kind,box:floatBox(box),regions:regions.map(floatBox),digest,sourceSize:[w,h]});};
 if(tiledPartition){
  const review=record?.tiledCoverReview,protectedRows=review?.protected;
  need(same(review?.partition,tiledPartition)&&Array.isArray(protectedRows)&&protectedRows.every(o=>scope(o.pixelBox)&&o.changedPixels===0&&/^[a-f0-9]{64}$/u.test(o.sourceRGBA??'')&&o.sourceRGBA===o.targetRGBA)&&tiledPartition.every(q=>protectedRows.filter(o=>o.role===q.role).length===1),'exact tiled original protected source custody',{page});
  // Independently verified original regions, not a borrowed target bitmap.
  // The current source-before vs target-after and independently reopened
  // original compare still run; no cross-renderer pixel identity assumed.
  for(const o of protectedRows)add(o.pixelBox);
 }else if(g?.schema==='actual-current-source-owned-graphic-notes-v1')for(const o of g.preservedOwners)add(o.framePhotoBox,[],o.sourcePhotoRGBASHA);
 else if(g?.schema==='actual-source-bound-adjacent-graphic-insert-v1'){
  const source=embeddedCatalog.pages.find(x=>x.edition===p.rawSHA&&x.page===page&&H(JSON.stringify(x))===g.sourceCatalogPageSHA),photos=g.insertedGraphic?.preservedOwners;
  need(source?.sourceOnly===true&&Array.isArray(photos)&&photos.every(o=>source.sourceOwners.some(r=>r.key.endsWith(':'+o.assetSHA)&&rasters.some(b=>sameBox(b,r.box)))),'exact original adjacent-note protected source owner',{page});
  for(const o of photos)add(o.framePhotoBox,[],o.sourcePhotoRGBASHA);
 }
 else if(g?.schema==='actual-current-source-ui-localization-v1')for(const o of g.screenOwners.filter(o=>!o.noVisiblePaint)){
  // The exact independent source-control reading roster, not the old target
  // pixel image. Protect the source owner exterior of its reviewed label cells.
  const matches=s?.objects?.filter(r=>r.xref===o.ownerXref&&r.rgbaSHA===o.assetSHA)??[],owner=matches.length===1?matches[0]:null,[l,t,r,b]=o.sourceFrameBox;
  const cellRows=record.graphics.filter(r=>r.ownerXref===o.ownerXref&&(o.ownerOperatorIndex===undefined||r.ownerOperatorIndex===o.ownerOperatorIndex));
  // Use original decoded owner geometry, never old translated placement.
  const originalRegions=cellRows.flatMap(row=>{if(!owner||!scope(row.sourceAssetBox)||!positive(owner.width)||!positive(owner.height))return [];const [x,y,xx,yy]=row.sourceAssetBox;return [[l+x*(r-l)/owner.width,t+y*(b-t)/owner.height,l+xx*(r-l)/owner.width,t+yy*(b-t)/owner.height]];});
  need(!cellRows.length||originalRegions.length===cellRows.length,'exact original UI source cell ownership',{page});add(o.sourceFrameBox,originalRegions,o.sourceFrameRGBA,'ui');
 }
 else if(record?.graphics?.kind==='native-raster-photo-native-caption-overlay'&&s){for(const o of record.graphics.owners)add(o.pixelBox,record.graphics.rows.flatMap(r=>[...r.sourceBoxes,...r.targetBoxes]));}
 else if(Array.isArray(record?.photos))for(const o of record.photos){const regions=cleanProtectedLocalGraphicRects(o);need(regions!==null,'exact original local graphic owner receipt',{page});add(o.interiorPixelBox,regions,o.sourceCropRGBASHA);}
 else if(record?.localInstitutionWordmark?.ownerRect)add(record.localInstitutionWordmark.ownerRect,[],record.localInstitutionWordmark.ownerBeforeSHA);
 // Every positively identified raster from the original operator list is
 // independently tied to source geometry. Unreviewed original raster roles
 // remain held, not assumed decorative or granted paint authority.
 const named=s?.objects??s?.owners;
 if(named){const partition=tiledPartition??stripPartition;need(partition?same(named.map(o=>o.box),partition.map(o=>o.box)):named.every(o=>rasters.some(b=>sameBox(b,o.box))||o.disposition==='fully-transparent-source-annotation-asset-no-visible-paint'),'exact original raster owner geometry',{page});}
 // Keep every true source photo which has no prior pixel-specific review.
 // Existing owner geometry, normalized only; no historical target PNG used.
 if(named&&scope(base)&&sameBox(base,view)&&positive(w)&&positive(h)){
  const [l,b,r,t]=base;
  for(const o of named){
   if(o.disposition==='fully-transparent-source-annotation-asset-no-visible-paint')continue;
   const box=[(o.box[0]-l)/(r-l),(t-o.box[3])/(t-b),(o.box[2]-l)/(r-l),(t-o.box[1])/(t-b)];
   if(!scope(box)||box[0]<0||box[1]<0||box[2]>1||box[3]>1)continue;
   if(owners.some(q=>box[0]<q.box[2]&&q.box[0]<box[2]&&box[1]<q.box[3]&&q.box[1]<box[3]))continue;
   // A known control/caption may require a separate live physical proof.
   // Do not blind-protect a selected source text region as a whole photograph.
   if(/photo|photograph|wordmark|logo|original-artwork/i.test(o.disposition??'')&&!/localized|caption-overlay/i.test(o.disposition??''))owners.push({box,regions:[],digest:null,sourceSize:null});
  }
 }
 return {owners,positivelyInvisible:(named??[]).filter(o=>o.disposition==='fully-transparent-source-annotation-asset-no-visible-paint'&&o.opaque===false&&o.nonOpaquePixels===o.width*o.height).map(o=>o.box)};
}
const registered=new WeakMap();
// The exact Fo11 current prepared artifact translates the complete native
// page, not just the two former descriptor masks. Other legacy BOM lanes
// retain their independent specialized test until their current source
// proof warrants a different scope.
export function isCompletePreparedFo11Expectation(a,edition){
 return edition==='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39'&&a?.sha===edition&&a.pages===1&&registered.has(a);
}
export function preparedFo11MountedIdentity(page,flags){
 return page===1&&flags?.page==='1'&&flags.ready==='true'&&flags.imagesReady==='true'&&flags.updating!=='true'&&/^[a-f0-9]{64}$/u.test(flags.preparedNativeSHA??'');
}
// Native literal role preservation is independent of translated font size,
// coordinates, wrap, and the old two-cell mask. Each exact source literal
// actually visible in the original must still occur in the reopened text
// at least as many times as in the original.
export function exactFo11PreservedLiteralOccurrences(original,saved,literals){
 const a=norm(original),b=norm(saved),count=(text,needle)=>text.split(needle).length-1;
 return Array.isArray(literals)&&literals.length>0&&literals.every(x=>{const q=norm(x);return !!q&&count(a,q)>0&&count(a,q)===count(b,q);});
}
export async function readCleanDerivedSourceExpectation({sha,bytes,pages,input}){
 const p=packs.find(x=>x.rawSHA===sha);need(p?.rawBytes===bytes&&p.pages===pages&&input?.length===bytes&&H(input)===sha,'exact clean original fixture identity');
 const prior=readEarlyBundledDraft({sha,bytes,recipe:p.recipe});need(prior&&prior.body.length===pages&&prior.images.length===pages&&prior.paintAuthority===false,'source-only current independently pinned readings');
 const native=[],currentBody=prior.body.slice(),currentImages=prior.images.slice();const task=open(input);
 try{const doc=await task.promise;need(doc.numPages===pages,'exact original page count');for(let page=1;page<=pages;page++){
  const pg=await doc.getPage(page),r=await readCleanDerivedPageSourceExpectation(p,prior.body[page-1],pg,page);native.push(r.native);currentBody[page-1]=r.body;currentImages[page-1]=currentRetrospectivePhotoExpectedReading(currentImages[page-1],r.retrospectivePhotoSource);if(r.currentPhotoStatusSource)currentImages[page-1]=currentReviewedPhotoStatusExpectedReading(currentImages[page-1],r.currentPhotoStatusSource);if(r.wordmarkSource)currentImages[page-1]=currentReviewedWordmarkExpectedReading(currentImages[page-1],r.wordmarkSource.proof,r.wordmarkSource.doc,page);if(r.uicReflectedSource)currentImages[page-1]=currentReviewedUICReflectedExpectedReading(currentImages[page-1],r.uicReflectedSource,p.rawBytes,page);if(r.pecvdExpandedSource)currentImages[page-1]=currentReviewedPECVDExpandedExpectedReading(currentImages[page-1],r.pecvdExpandedSource,p.rawBytes,page);pg.cleanup();
 }}finally{await task.destroy();}
 const a=Object.freeze({sha,pages,body:Object.freeze(currentBody),images:Object.freeze(currentImages),native:Object.freeze(native),paintAuthority:false,saveAuthority:false});registered.set(a,{mounted:new Map(),verifiedBodyReading:new Map(),inputSHA:sha});return a;
}
// The same actual source-only page admission used by the full clean proof.
// It cannot mint a mounted result or authorize Save.
// A previous whole ID conjunction retained as English is not an
// approved no-translation literal when the exact current publisher relation
// and physically bound source owner authorize a translated conjunction.
// Likewise an explicitly superseded exact prior SHA is no longer the correct
// oracle when its independently approved current source correction is re-proved.
export function readCleanDerivedPublisherConjunctionBody({doc,section,body}){
 if(!doc||!section||body.lines.length!==section.units.length||body.lines.some((s,i)=>s!==section.units[i].orig))return body;
 const source=section.units.map(u=>u.orig),ordinals=source.flatMap((s,i)=>{const a=readAcceptedPageAssociation({edition:doc.fileDigest,page:section.p,kind:'body',source:s});return body.result[i]===s&&/^([A-Z]{2,}[0-9][A-Z0-9-]*) and ([A-Z]{2,}[0-9][A-Z0-9-]*)$/u.test(s)||a?.semanticCorrection===true&&a.priorTargetSHA===H(body.result[i])?[i]:[];});
 if(!ordinals.length)return body;
 const context={nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:section.view,nativePageRotation:section.view?.rotation,documentDigest:doc.fileDigest,sourcePage:section.p,nativePageLines:source};
 const approved=prepareAcceptedNativeBodyPage({doc,section,terms:new Map(),context,ordinals,current:()=>true,blocked:()=>false});
 const result=body.result.slice();let changed=false;
 for(const i of ordinals){const row=approved.get(section.units[i]);if((row?.closedSourceRelation==='publisher-part-conjunction'||row?.semanticCorrection===true&&row.priorTargetSHA===H(body.result[i]))&&row.current()===true&&row.paintAuthority===false&&row.saveAuthority===false){result[i]=row.target;changed=true;}}
 return changed?Object.freeze({...body,result:Object.freeze(result)}):body;
}
// The prior image note is a generated status, not translatable photo text.
// Only the same independently re-proved current original photo disposition
// may revise this exact no-readable-text status. Other labels stay strict.
export function currentRetrospectivePhotoExpectedReading(image,source){
 if(!(source?.retrospectivePhotoSourceOnly===true||source?.currentPhotoSourceOnly===true&&(source.currentExactCameraClosure===true&&!source.printedLiteralRows?.length||source.sourceTransparentAnnotationOwner===true))||source.current()!==true||source.paintAuthority!==false||source.saveAuthority!==false||image?.lines?.length!==1||image.lines[0]!=='本頁無可確認的圖中文字。'||image.result?.length!==1||image.imageReview?.labels!==0||image.imageReview?.images!==source.reviewedCount||image.unresolved?.some(Boolean))return image;
 return Object.freeze({...image,result:Object.freeze(['已核對原照片可辨內容，保留原圖。']),imageReview:Object.freeze({...image.imageReview,graphicSourceUnknown:0})});
}
// Current compact or direct native source photo roles can have exactly the
// same no-readable-text status as the historical archive. Read the actual
// independently verified source section rather than assuming the old note
// is translatable content or admitting a changed photo label.
export function currentReviewedPhotoStatusExpectedReading(image,{doc,page,bytes,photo}={}){
 if(!photo?.currentPhotoSourceOnly||!photo.current()||photo.paintAuthority!==false||photo.saveAuthority!==false||photo.automaticStore!==false||photo.printedLiteralRows?.length||!same(image?.lines,['本頁無可確認的圖中文字。'])||!same(image?.result,['已沿用既有辨識，未確認的圖形來源保留原圖。'])||image.imageReview?.labels!==0||image.imageReview?.images!==photo.reviewedCount||image.unresolved?.some(Boolean))return image;
 const revision=Object.freeze(['independent-clean-photo-status']),proof=readFreshReviewedGraphicSource({doc,page,bytes,revision,current:()=>photo.current(),overridden:()=>false});
 if(!proof?.current()||proof.paintAuthority!==false||proof.saveAuthority!==false||!same(proof.section.lines,image.lines)||!same(proof.section.result,['已核對原照片可辨內容，保留原圖。']))return image;
 const coverage=readFreshReviewedGraphicSourceCoverage(proof.section,{doc,page,revision});
 if(!coverage?.current()||coverage.complete!==true||coverage.rows.length!==0||coverage.reviewedCount!==photo.reviewedCount)return image;
 return Object.freeze({...image,result:Object.freeze(proof.section.result.slice()),imageReview:Object.freeze({...image.imageReview,graphicSourceUnknown:0})});
}
const cleanWordmarkRevision=Object.freeze(['clean-source-wordmark']);
const exactFo35WordmarkSource=(edition,page)=>edition==='fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f'&&page===1;
// Historical partial OCR observed only “International”. The independently
// authenticated complete current original wordmark has “Foamtec International”.
// Replace just that obsolete expected source/target, not the physical oracle.
export function currentReviewedWordmarkExpectedReading(image,proof,doc,page){
 if(!exactFo35WordmarkSource(doc?.fileDigest,page)||!proof?.current()||proof.paintAuthority!==false||proof.saveAuthority!==false||image?.imageReview?.images!==3||image.imageReview.labels!==3||image.unresolved?.some(Boolean))return image;
 const rows=readFreshReviewedGraphicSourceCoverage(proof.section,{doc,page,revision:cleanWordmarkRevision});
 if(!rows?.current()||rows.complete!==true||rows.rows.length!==3||rows.reviewedCount!==3||!same(image.lines,['International','Wilshire Contamination Control Division','cleaning critical surfaces'])||!same(image.result,['國際','Wilshire 污染管制部','清潔關鍵表面'])||!same(rows.rows.map(r=>[r.source,r.target]),[['Foamtec International','豐美國際'],['Wilshire Contamination Control Division','Wilshire 污染管制部'],['cleaning critical surfaces','清潔關鍵表面']]))return image;
 return Object.freeze({...image,lines:Object.freeze(rows.rows.map(r=>r.source)),result:Object.freeze(rows.rows.map(r=>r.target))});
}
const exactUICReflectedSource=(edition,page)=>edition==='1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51'&&page===4;
// The historical accepted reading omitted three original vacuum controls.
// Upgrade only the exact old reading under the independently acquired
// reflected original owner geometry. Do not change other figure or paint checks.
export function currentReviewedUICReflectedExpectedReading(image,doc,bytes,page){
 if(!exactUICReflectedSource(doc?.fileDigest,page))return image;
 const upgraded=rebindRetainedReviewedUISource({doc,page,bytes,retained:image,revision:cleanWordmarkRevision,current:()=>true,overridden:()=>false});
 if(!upgraded||upgraded.imageReview?.graphicSourceUnknown!==0||!readFreshReviewedGraphicSourceCoverage(upgraded,{doc,page,revision:cleanWordmarkRevision})?.current())return image;
 return Object.freeze({...image,lines:Object.freeze(upgraded.lines.slice()),result:Object.freeze(upgraded.result.slice()),unresolved:Object.freeze(upgraded.unresolved.slice()),imageReview:Object.freeze({...upgraded.imageReview})});
}
// Exact original UI source growth (19 + 8 toolbar + 19 lower
// independently reviewed cells). Keep its genuinely unknown OEM/photo
// remainder explicitly held; this is a reading expectation, never complete
// original-position visual or Save authority.
function pecvdExpandedSource(edition,page){const a=readAZP2ToolbarSourceRoster(),b=readAZP2LowerSourceRoster();return a?.edition===edition&&a.page===page&&b?.edition===edition&&b.page===page?{a,b}:null;}
export function currentReviewedPECVDExpandedExpectedReading(image,doc,bytes,page){
 const q=pecvdExpandedSource(doc?.fileDigest,page),e=q&&allSources.find(e=>e.edition===doc.fileDigest&&e.page===page),base=e?.sourceReviewEvidence?.sourceGraphicRows;
 if(!q||!Array.isArray(base)||!same(image.lines,base.map(r=>r.source))||!same(image.result,base.map(r=>r.target)))return image;
 const rows=[...base,...q.a.rows,...q.b.rows],proof=readFreshReviewedGraphicSource({doc,page,bytes,revision:cleanWordmarkRevision,current:()=>true,overridden:()=>false});
 if(!proof?.current()||!same(proof.section.lines,rows.map(r=>r.source))||!same(proof.section.result,rows.map(r=>r.target))||proof.section.imageReview.graphicSourceUnknown!==1||readFreshReviewedGraphicSourceCoverage(proof.section,{doc,page,revision:cleanWordmarkRevision})?.complete!==false)return image;
 return Object.freeze({...image,lines:Object.freeze(rows.map(r=>r.source)),result:Object.freeze(rows.map(r=>r.target)),unresolved:Object.freeze(rows.map(()=>false)),imageReview:Object.freeze({...proof.section.imageReview}),review:true});
}
export async function readCleanDerivedPageSourceExpectation(p,body,pg,page){
 const v=pg.getViewport({scale:1}),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:v,p:page,OPS,operatorList:list}),source=section.units.map(u=>u.orig);
 const old=p.nativeSkeleton[page-1].units.map(u=>u.orig),variant=readCurrentRaisedMarkSourceVariant(p,section);
 // Verified current parser owner/raised marking relation may change the
 // source roster and its approved target. The prior visual frame is not
 // current and is never admitted; this only supplies the expected reading.
 const sourceCurrent=norm(source.join(' '))===norm(old.join(' '))||norm(source.join(' '))===norm(body.lines.join(' '));
 if(variant){need(variant.sourceOnly===true&&variant.paintAuthority===false&&variant.saveAuthority===false&&variant.requiresFreshVisual===true&&same(variant.body.lines,source),'exact current raised source variant',{page});body=variant.body;}
 else need(sourceCurrent,'original native source roster differs from reviewed source',{page});
 const sourceSections=Array.from({length:page},(_,i)=>i===page-1?section:null),sourceDoc={fileDigest:p.rawSHA,sections:sourceSections,renderComparison(){throw Error('source-only fixture');}};
 sourceDoc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sourceSections,p.rawSHA);
 body=readCleanDerivedPublisherConjunctionBody({doc:sourceDoc,section,body});
 const approvedWholeGroups=readCurrentApprovedNativeWholeGroups(sourceDoc,page).filter(g=>g.current()&&g.sourceOnly===true&&g.paintAuthority===false).map(g=>Object.freeze({ordinals:g.ordinals,sourceSHA:g.sourceSHA,targetSHA:H(g.expectedTarget),evidenceSHA:g.approvedEvidenceSHA}));
 const rasterReceipts=[],retrospectiveNeeded=hasCurrentPhotoSourceDispositionPage(p.rawSHA,page),wordmarkNeeded=exactFo35WordmarkSource(p.rawSHA,page),uicReflectedNeeded=exactUICReflectedSource(p.rawSHA,page),pecvdExpandedNeeded=!!pecvdExpandedSource(p.rawSHA,page),retrospectiveNamed=[],reflectedNamed=[],rasters=rasterBounds(list,OPS,{onRasterPaint:r=>rasterReceipts.push(r),...(retrospectiveNeeded||wordmarkNeeded||uicReflectedNeeded||pecvdExpandedNeeded?{onUprightNamed:r=>retrospectiveNamed.push(r)}:{}),...(uicReflectedNeeded?{onReflectedNamed:r=>reflectedNamed.push(r)}:{})}),q=readRetainedSearchablePage(p,page)??readRecoveredReviewedPreviewPage(p,page),record=q?.record;
 let tiledPartition=null;
 if(record?.tiledCoverReview){
  need(verifyFo10TiledCover(raw,section),'exact tiled current original source owner',{page});
  tiledPartition=fo10TiledRasterPartition(namedOrthogonalRasterPlacements(list,OPS).map(r=>[r.operatorIndex,r.width,r.height,r.matrix]));
  need(tiledPartition&&same(tiledPartition,record.tiledCoverReview.partition)&&tiledPartition.reduce((n,r)=>n+r.count,0)===rasters.length,'exact tiled current original operator partition',{page});
 }
 const stripSource=allSources.find(x=>x.edition===p.rawSHA&&x.page===page&&H(JSON.stringify(x))===record?.sourceReviewSHA&&x.compositeRasterProof);
 const stripPartition=stripSource?cleanOriginalStripOwners(stripSource,list,OPS,rasters,rasterReceipts):null;
 if(stripSource)need(stripPartition,'exact original strip owner operator geometry',{page});
 const {owners,positivelyInvisible}=sourceOnlyOwners(p,page,record,pg.view,rasters,tiledPartition,stripPartition),[l,b,r,t]=pg.view;
 const covered=box=>{const normalized=[(box[0]-l)/(r-l),(t-box[3])/(t-b),(box[2]-l)/(r-l),(t-box[1])/(t-b)];return positivelyInvisible.some(q=>sameBox(q,box))||owners.some(o=>normalized[0]<o.box[2]&&o.box[0]<normalized[2]&&normalized[1]<o.box[3]&&o.box[1]<normalized[3]);};
 // The certified tile partition owns every native operator exactly once.
 // Count uncovered tiles through their real aggregate source owner, not
 // whether a tile sits on the border of a separately reviewed inner crop.
 const partition=tiledPartition??stripPartition,unboundRaster=partition?partition.filter(o=>!covered(o.box)).reduce((n,o)=>n+o.count,0):rasters.filter(o=>!covered(o)).length;
 const originalAnnotations=await pg.getAnnotations({intent:'any'});let retrospectivePhotoSource=null,currentPhotoStatusSource=null,wordmarkSource=null,uicReflectedSource=null,pecvdExpandedSourceDoc=null;
 if(retrospectiveNeeded||wordmarkNeeded||uicReflectedNeeded||pecvdExpandedNeeded){
  const inventory=sourceGraphicInventory(list,OPS,rasters,rasterReceipts,originalAnnotations.length,{items:raw.items,viewBox:v.viewBox,rotation:v.rotation,annotations:originalAnnotations,edition:p.rawSHA,page}),named=retrospectiveNamed;
  const photoSections=Array.from({length:p.pages},(_,i)=>i===page-1?section:null),photoDoc={fileDigest:p.rawSHA,sections:photoSections,graphicInventoryAt:n=>n===page?inventory:null,rasterAt:n=>n===page?rasters:null,namedRasterOwnersAt:n=>n===page?named:null,protectedReflectedRasterOwnersAt:n=>n===page?reflectedNamed:null};
  if(uicReflectedNeeded)uicReflectedSource=photoDoc;if(pecvdExpandedNeeded)pecvdExpandedSourceDoc=photoDoc;
  const photo=currentPhotoSourceDisposition(photoDoc,page,p.rawBytes,inventory);
  retrospectivePhotoSource=(photo?.retrospectivePhotoSourceOnly===true||hasPublicEmptyCameraSourcePage(p.rawSHA,page)&&photo?.currentPhotoSourceOnly===true&&photo.currentExactCameraClosure===true&&!photo.printedLiteralRows?.length||hasPublicTransparentPhotoSourcePage(p.rawSHA,page)&&photo?.currentPhotoSourceOnly===true&&photo.sourceTransparentAnnotationOwner===true)&&photo.current()?photo:null;
  if(photo?.currentPhotoSourceOnly===true&&photo.current())currentPhotoStatusSource={doc:photoDoc,page,bytes:p.rawBytes,photo};
  if(wordmarkNeeded){const proof=readFreshReviewedGraphicSource({doc:photoDoc,page,bytes:p.rawBytes,revision:cleanWordmarkRevision,current:()=>true,overridden:()=>false});if(proof?.current())wordmarkSource={proof,doc:photoDoc};}
 }
 const native={page,view:pg.view.slice(),rotation:pg.rotate,userUnit:pg.userUnit??1,annotations:annotationIdentity(originalAnnotations),approvedWholeGroups:Object.freeze(approvedWholeGroups),owners,rasters:rasters.length,unboundRaster};
 return {native,body,requiresFreshVisual:variant?.requiresFreshVisual===true,retrospectivePhotoSource,currentPhotoStatusSource,wordmarkSource,uicReflectedSource,pecvdExpandedSource:pecvdExpandedSourceDoc};
}

function annotationIdentity(anns){return anns.map(a=>JSON.stringify([a.subtype,a.url??a.unsafeUrl??null,a.dest??null,a.action??null,a.fieldName??null,a.annotationFlags??null])).sort();}
// Diagnostics only. Equal normalized source streams allow comparison of
// common source-owner intervals even when the browser segments them
// differently. Never log source or target text or infer semantic equivalence
// from hashes; exact whole-reading acceptance remains unchanged.
export function cleanOwnerMismatchDiagnostics(expected,actual,{edition,page,kind}={}){
 const lines=expected?.lines,targets=expected?.result,source=actual?.source,target=actual?.target;
 if(![lines,targets,source,target].every(Array.isArray)||lines.length!==targets.length||source.length!==target.length)return {alignment:'pair-count',expectedOwners:lines?.length??null,actualOwners:source?.length??null};
 const offsets=rows=>{const ends=[0];for(const row of rows)ends.push(ends.at(-1)+norm(row).length);return ends;};
 const expectedSource=norm(lines.join(' ')),actualSource=norm(source.join(' '));
 if(expectedSource!==actualSource){
  let first=0,lastExpected=expectedSource.length,lastActual=actualSource.length;
  while(first<Math.min(lastExpected,lastActual)&&expectedSource[first]===actualSource[first])first++;
  while(lastExpected>first&&lastActual>first&&expectedSource[lastExpected-1]===actualSource[lastActual-1]){lastExpected--;lastActual--;}
  const affected=(rows,result,end)=>{const points=offsets(rows),indices=rows.flatMap((_,i)=>points[i]<end&&points[i+1]>first?[i]:[]);return {ownerRange:indices.length?[indices[0],indices.at(-1)+1]:null,sourceSliceSHA:H(norm(rows.slice(indices[0]??0,(indices.at(-1)??-1)+1).join(' '))),targetSliceSHA:H(norm(result.slice(indices[0]??0,(indices.at(-1)??-1)+1).join(' ')))};};
  return {alignment:'source-roster-mismatch',expectedOwners:lines.length,actualOwners:source.length,firstDifference:{sourceOffset:first,expectedEnd:lastExpected,actualEnd:lastActual,expectedSourceSHA:H(expectedSource.slice(first,lastExpected)),actualSourceSHA:H(actualSource.slice(first,lastActual)),expected:affected(lines,targets,lastExpected),actual:affected(source,target,lastActual)}};
 }
 const a=offsets(lines),b=offsets(source),mismatches=[],retainedSourceMatches=[];let ai=0,bi=0;
 while(ai<lines.length&&bi<source.length){
  let ae=ai+1,be=bi+1;
  while(a[ae]!==b[be]){if(a[ae]<b[be]&&ae<lines.length)ae++;else if(b[be]<a[ae]&&be<source.length)be++;else return {alignment:'source-boundary-held',expectedOwners:lines.length,actualOwners:source.length,mismatches};}
  const src=norm(lines.slice(ai,ae).join(' ')),wanted=norm(targets.slice(ai,ae).join(' ')),seen=norm(target.slice(bi,be).join(' '));
  if(src&&wanted===src&&seen===src){
   const literal=ae===ai+1?printedLiteralPolicy(lines[ai],{documentDigest:edition,sourcePage:page,sourceOrdinal:ai,nativePageLines:kind==='body'?lines:null}):null;
   retainedSourceMatches.push({expectedOwnerRange:[ai,ae],actualOwnerRange:[bi,be],sourceSHA:H(src),classification:literal?.preserve===true&&literal.approved===true?'approved-no-translation':'expected-retained-source-unverified'});
  }
  if(wanted!==seen){
   const classification=!seen?'missing-target':/[\uFFFD]|<unk>/iu.test(seen)?'unknown-target-token':seen===src&&wanted!==src?'untranslated-source':wanted===src?'expected-retained-source-changed':!/\p{Script=Han}/u.test(seen)&&/\p{Script=Han}/u.test(wanted)?'no-expected-han-target':'changed-target-unverified';
   mismatches.push({expectedOwnerRange:[ai,ae],actualOwnerRange:[bi,be],sourceSHA:H(src),expectedTargetSHA:H(wanted),actualTargetSHA:H(seen),classification});
  }
  ai=ae;bi=be;
 }
 return {alignment:ai===lines.length&&bi===source.length?'exact-source-intervals':'source-boundary-held',expectedOwners:lines.length,actualOwners:source.length,mismatches,retainedSourceMatches};
}
// Only a source-scoped current approved body target can use the same
// explicit printed-variant equivalence as the product. Exact current
// source/owner intervals still bind the complete actual document reading.
export function cleanCurrentApprovedBodyTargetEquivalent({edition,page,source,expected,actual}){
 // Both complete Utah title forms have the very same independently
 // approved source owner/evidence. The currently observed canonical
 // full title keeps the exact original Profilometer SOP parenthetical.
 // Do not convert this exact same-source choice into a variant-wide rule.
 if(edition==='f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793'&&page===1&&H(source)==='bf712241bb07272e0cbcc21799d3b790ac5216f752c0e4cf27f0b13b1554a070'){
  const pins=new Set(['9b98a413af31c1de50f1d8fd688fd82353418de945917660c775020dd7e1c366','5d668cbbf94b33075fc4d99d33b33ca06021b539b51e1e7cb0a3144ac7ae3cdc']);
  const rows=approvedAssociationPack.pairs.filter(r=>r.sourceSHA===H(source)&&pins.has(r.targetSHA)&&H(r.translation)===r.targetSHA&&r.origins.some(o=>o.edition===edition&&o.page===page&&o.kind==='body'&&o.evidenceSHA==='ffbb9aa9d930f25862956ba2061802d8b57fc88ad5cc5311ef290eb083e9bf82'));
  return rows.some(r=>r.targetSHA==='9b98a413af31c1de50f1d8fd688fd82353418de945917660c775020dd7e1c366'&&norm(r.translation)===norm(actual))&&H(expected)==='5d668cbbf94b33075fc4d99d33b33ca06021b539b51e1e7cb0a3144ac7ae3cdc'&&norm(expected)===norm('Tencor 輪廓儀操作規程（SOP）')&&norm(actual)===norm('Tencor 輪廓儀操作規程（Profilometer SOP）')&&printedNumericInvariant(source,actual).exact&&conditionScreen(source,actual);
 }
 const a=readAcceptedPageAssociation({edition,page,kind:'body',source}),p=readPositiveApprovedSense(source,{edition,page,kind:'body'});
 if(!a||p?.scope!=='exact-source-origin'||p.targetSHA!==a.targetSHA||!printedNumericInvariant(source,actual).exact||!conditionScreen(source,actual))return false;
 // Current source-specific toolbar reading retains the actual closing
 // punctuation before the independent native icons. Only this exact
 // prior retained oracle omitted it; no generic wording normalization.
 if(edition==='74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c'&&page===3&&a.sourceSHA==='41013585a5c61fff46027757925fd379b2a466ca9e521160208ee2271edd267e'&&a.targetSHA==='7c87a69484b29f3bb550054a7c8991b347b41b0ee10a215cc28f990a0fa93bc4'&&a.evidenceSHA==='36337708dfc38ac734468eaf9f74f3b9c10b2245a5cd25aedfccb1763ae5528a'&&H(expected)==='f85c4de3e1eb0f880d3fb8009474fa086c844a868a8ec37cdf20d0d2997e4cd0')return norm(actual)===norm(a.translation);
 const terms=new Map(),projected=projectRequiredTerminology(source,a.translation,terms);
 // The old qualified text called the printed 280 Grit “280 號”. This
 // is not an optional equivalence of the obsolete target: the current
 // approved mandatory printed terminology must be used in the new output.
 if(edition==='f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04'&&page===4&&a.sourceSHA==='2243ab45381a135f9bd8dee17625ed2e2280f23e0bcdbd5a0397ed6904ac592c'&&H(expected)==='677d8079c9ef8640e69ad1b822bb43b61e2a7b76a9e09915ab9c3ddeb1a5ee8d'&&source.includes('280 Grit')&&((a.targetSHA==='677d8079c9ef8640e69ad1b822bb43b61e2a7b76a9e09915ab9c3ddeb1a5ee8d'&&a.evidenceSHA==='9f129d98747f47368f6cd04a1c61f9844fbe9a6c77826e81f77365231352ef04')||a.targetSHA==='dc2c33a0cca9c989f8b43b9f3cc91ffaae1b9d1b58339a8fbca14ea81666fee4')&&norm(projected)===norm(expected.replace('280 號','280 Grit')))return norm(actual)===norm(projected);
 if(norm(expected)!==norm(a.translation))return false;
 return currentRequiredReadingEquivalent(source,a.translation,projected,terms)&&currentRequiredReadingEquivalent(source,actual,projected,terms);
}
// Account for a current approved complete native semantic group, even when
// its translated words are broken at different original member boundaries.
// The prior oracle must itself be an approved whole or exact approved
// separate member vector, and only the whole current canonical target is
// admissible. A changed or untranslated unrelated owner never disappears.
export function cleanApprovedNativeWholeEquivalent({edition,page,expected,actual,groups=[]}){
 if(expected.lines.length!==actual.source.length||expected.result.length!==actual.target.length||!expected.lines.every((s,i)=>s===actual.source[i]))return new Set();
 const out=new Set();
 for(const g of groups){
  const ids=g.ordinals;if(!Array.isArray(ids)||ids.length<2||ids.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=expected.lines.length||i&&n!==ids[i-1]+1||out.has(n)))continue;
  const source=ids.map(i=>actual.source[i]).join(' '),prior=ids.map(i=>expected.result[i]).join(''),target=ids.map(i=>actual.target[i]).join(''),scope={edition,page,kind:'body-group'},a=readAcceptedPageAssociation({...scope,source}),p=readPositiveApprovedSense(source,scope);
  if(!a||p?.scope!=='exact-source-origin'||a.evidenceSHA!==g.evidenceSHA||a.sourceSHA!==g.sourceSHA||a.targetSHA!==g.targetSHA||p.targetSHA!==g.targetSHA||norm(target)!==norm(a.translation)||!printedNumericInvariant(source,a.translation).exact||!conditionScreen(source,a.translation))continue;
  if(norm(prior)!==norm(a.translation)&&ids.some(i=>{const s=expected.lines[i],r=readAcceptedPageAssociation({edition,page,kind:'body',source:s}),v=readPositiveApprovedSense(s,{edition,page,kind:'body'});return !r||v?.scope!=='exact-source-origin'||r.targetSHA!==v.targetSHA||norm(r.translation)!==norm(expected.result[i]);}))continue;
  ids.forEach(i=>out.add(i));
 }return out;
}
export function verifyCleanDerivedPairs(a,actual,kind){
 const rows=kind==='body'?a?.body:kind==='image'?a?.images:null;
 need(registered.has(a)&&rows&&Object.keys(actual).length===a.pages,'clean current source reading page count',{kind,actual:Object.keys(actual).length});
 let count=0;for(const [i,r]of rows.entries()){const q=actual[i+1];need(q&&Array.isArray(q.source)&&Array.isArray(q.target),'clean current reading supplied',{kind,page:i+1});
  if(norm(q.source.join(' '))!==norm(r.lines.join(' ')))need(false,'clean source reading roster',{kind,page:i+1,expectedSourceSHA:H(norm(r.lines.join(' '))),actualSourceSHA:H(norm(q.source.join(' '))),ownerDiagnostics:cleanOwnerMismatchDiagnostics(r,q,{edition:a.sha,page:i+1,kind})});
  const actualTarget=norm(q.target.join(' ')),expectedTarget=norm(r.result.join(' '));
  if(actualTarget!==expectedTarget){
   const groups=kind==='body'?cleanApprovedNativeWholeEquivalent({edition:a.sha,page:i+1,expected:r,actual:q,groups:a.native[i]?.approvedWholeGroups}):new Set();
   const equivalent=kind==='body'&&q.source.length===r.lines.length&&q.target.length===r.result.length&&r.lines.every((source,k)=>norm(source)===norm(q.source[k])&&(groups.has(k)||norm(r.result[k])===norm(q.target[k])||cleanCurrentApprovedBodyTargetEquivalent({edition:a.sha,page:i+1,source,expected:r.result[k],actual:q.target[k]})));
   if(!equivalent)need(false,'clean exact approved whole reading',{kind,page:i+1,expectedTargetSHA:H(expectedTarget),actualTargetSHA:H(actualTarget),...cleanOwnerMismatchDiagnostics(r,q,{edition:a.sha,page:i+1,kind})});
   // The same independently validated exact current whole target must be
   // present when reopening the saved file. Do not revert to old per-row
   // boundary or optional approved terminology after the actual read proof.
   if(kind==='body'){const expectedResult=q.target.slice();for(const g of a.native[i]?.approvedWholeGroups??[]){if(!g.ordinals.every(n=>groups.has(n)))continue;const start=g.ordinals[0];expectedResult[start]=g.ordinals.map(n=>q.target[n]).join('');for(const n of g.ordinals.slice(1))expectedResult[n]='';}registered.get(a).verifiedBodyReading.set(i+1,Object.freeze({result:Object.freeze(expectedResult)}));}
  }
  if(kind==='body'&&actualTarget===expectedTarget)registered.get(a).verifiedBodyReading.delete(i+1);
  count+=r.lines.length;
 }return count;
}
const terminalClosedFields=['bodyTranslationMissing','bodyReadingHeld','bodyRequiredReadingCorrections','bodyPlacementMissing','imageUnresolved','imageReadingHeld','imageRequiredReadingCorrections','imagePlacementMissing','holds'];
// Preserve only the already captured source-owner census and closed stage
// for the first failing page. Never serialize raw layout/source/target text.
function cleanTerminalHeldPage(page,evidence){
 if(!Number.isSafeInteger(page)||page<1)return null;
 const e=Array.isArray(evidence)?evidence.find(x=>x?.page===page):null;if(!e)return {page,observed:false};
 const ordinal=x=>Number.isSafeInteger(x)&&x>=0,ordinals=v=>Array.isArray(v)?v.filter(ordinal):[];
 const owners=Object.fromEntries(terminalClosedFields.filter(k=>k!=='holds'&&Array.isArray(e[k])&&e[k].length).map(k=>[k,{count:e[k].length,firstOrdinal:ordinals(e[k])[0]??null}]));
 const holdStates=new Set(['search-pending','output-reading-pending','unsupported-layout','image-overlap','style-unresolved','unresolved','image-caption-unplaced','native-paper-safety-unplaced','other']);
 const h=Array.isArray(e.holds)?e.holds.find(x=>holdStates.has(x?.state)):null,firstHold=h?{state:h.state,body:ordinals(h.body),image:ordinals(h.image),...(ordinaryVisualHoldKind(h.kind)?{kind:ordinaryVisualHoldKind(h.kind)}:{}),...(ordinaryFastHoldStages.includes(h.ordinaryFastStage)?{ordinaryFastStage:h.ordinaryFastStage}:{})}:null;
 const stages=Array.isArray(e.stages)?e.stages.map(x=>ordinaryVisualStageEvidence(x,x?.elapsedMs)).filter(Boolean):[],firstStage=stages.find(s=>s.stage.endsWith('-held'))??stages[0]??null;
 const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x)?x:null;
 return {page,observed:true,rendered:e.rendered===true,partial:e.partial===true,imageReviewHeld:e.imageReviewHeld===true,owners,holdCount:Array.isArray(e.holds)?e.holds.length:null,firstHold,firstStage,pngSHA:digest(e.pngSHA),originalPNGSHA:digest(e.originalPNGSHA)};
}
export function verifyCleanDerivedTerminal(summary,evidence,pages){
 need(Array.isArray(summary?.complete)&&Array.isArray(summary.held)&&Array.isArray(summary.pending)&&same([...summary.complete].sort((a,b)=>a-b),Array.from({length:pages},(_,i)=>i+1))&&!summary.held.length&&!summary.pending.length,'clean all pages current complete; held page cannot qualify',{complete:summary?.complete?.length??0,held:summary?.held??[],pending:summary?.pending??[],firstCurrentHeldPage:cleanTerminalHeldPage(summary?.held?.[0]??summary?.pending?.[0],evidence)});
 const closed=terminalClosedFields;
 for(let page=1;page<=pages;page++){const e=evidence.find(x=>x.page===page);need(e?.rendered===true&&e.partial!==true&&e.imageReviewHeld===false&&closed.every(k=>Array.isArray(e[k])&&!e[k].length)&&/^[a-f0-9]{64}$/u.test(e.pngSHA??'')&&/^[a-f0-9]{64}$/u.test(e.originalPNGSHA??''),'clean current source/reading/position terminal proof',{page,firstCurrentHeldPage:cleanTerminalHeldPage(page,evidence)});}
}
async function pixels(bytes){const image=await loadImage(bytes),cv=createCanvas(image.width,image.height),ctx=cv.getContext('2d');ctx.drawImage(image,0,0);return {w:image.width,h:image.height,data:ctx.getImageData(0,0,image.width,image.height).data};}
function compareProtected(before,after,owners,page,currentTargets=null){
 need(before.w===after.w&&before.h===after.h,'current source canvas geometry',{page});
 for(const o of owners){const rect=b=>[Math.floor(b[0]*before.w+Number.EPSILON*before.w),Math.floor(b[1]*before.h+Number.EPSILON*before.h),Math.ceil(b[2]*before.w-Number.EPSILON*before.w),Math.ceil(b[3]*before.h-Number.EPSILON*before.h)],box=rect(o.box),changes=o.regions.map(rect);need(scope(box),'current protected source owner',{page});
  if(o.digest&&same(o.sourceSize,[before.w,before.h])){const hash=createHash('sha256');for(let y=box[1];y<box[3];y++)hash.update(before.data.subarray((y*before.w+box[0])*4,(y*before.w+box[2])*4));need(hash.digest('hex')===o.digest,'exact mounted original source photo/cell digest',{page});}
  if(o.kind==='ui'&&!currentTargets)continue; // deferred to actual output-linked current target proof
  if(o.kind==='ui')for(const b of currentTargets??[]){const q=[Math.max(box[0],b[0]),Math.max(box[1],b[1]),Math.min(box[2],b[2]),Math.min(box[3],b[3])];if(!scope(q))continue;
   const start=(q[1]*before.w+q[0])*4,uniform=before.data.subarray(start,start+4);let blank=true;for(let y=q[1];y<q[3]&&blank;y++)for(let x=q[0];x<q[2];x++){const i=(y*before.w+x)*4;if(uniform.some((v,j)=>before.data[i+j]!==v)){blank=false;break;}}if(blank)changes.push(q);
  }
  for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++){if(changes.some(b=>x>=b[0]&&x<b[2]&&y>=b[1]&&y<b[3]))continue;const i=(y*before.w+x)*4;need(before.data[i]===after.data[i]&&before.data[i+1]===after.data[i+1]&&before.data[i+2]===after.data[i+2]&&before.data[i+3]===after.data[i+3],'protected original source owner changed',{page});}
 }return owners.length;
}
export function cleanNativeSelectedProofDiagnostic(edition,page,evidence){
 const d=evidence?.flags,report=evidence?.completion,states=new Set(['source-held','translation-held','association-held','placement-held','verified-preview','protected-literal','native-reading-and-preview-proof-observed']);
 const known=(value,allowed)=>allowed.includes(value)?value:null,first=Array.isArray(report?.groups)?report.groups.find(g=>states.has(g?.state)&&!['verified-preview','protected-literal','native-reading-and-preview-proof-observed'].includes(g.state)):null;
 const members=first&&Array.isArray(first.members)?first.members.filter(n=>Number.isSafeInteger(n)&&n>=0):[];
 return {pageCurrent:d?.page===String(page),ready:d?.ready==='true',imagesReady:d?.imagesReady==='true',updating:d?.updating==='true',preparedNativeSHA:/^[a-f0-9]{64}$/u.test(d?.preparedNativeSHA??''),completionSchema:report?.schema==='current-native-page-completion-v1',completionEdition:report?.edition===edition,completionPage:report?.page===page,completionState:states.has(report?.state)?report.state:null,firstHeldGroup:first?{kind:known(first.kind,['row','whole']),members,state:first.state,readingState:known(first.readingState,['held','protected-literal','reading-screen-clear','whole-reading-screened']),associationState:known(first.associationState,['held','verified-current']),placementState:known(first.placementState,['held','verified-preview'])}:null};
}
export async function verifyCleanDerivedMountedFrame(a,actual,page,evidence){
 const v=registered.get(a),old=a?.native[page-1],native=evidence?.nativeSelected;
 need(v&&old?.page===page,'clean mounted current source identity',{page});
 if(native){const d=evidence.flags,report=evidence.completion;need(d?.page===String(page)&&d.ready==='true'&&d.imagesReady==='true'&&d.updating!=='true'&&(/^[a-f0-9]{64}$/u.test(d.preparedNativeSHA??'')||report?.schema==='current-native-page-completion-v1'&&report.edition===a.sha&&report.page===page&&report.state==='native-reading-and-preview-proof-observed'),'clean native selected current prepared/source placement proof',{page,nativeSelectedProof:cleanNativeSelectedProofDiagnostic(a.sha,page,evidence)});}
 else need(evidence?.page===page&&evidence.rendered===true&&!evidence.partial,'clean mounted current frame lease',{page});
 const beforeBytes=Buffer.from(actual.before,'base64'),afterBytes=Buffer.from(actual.after,'base64'),before=await pixels(beforeBytes),after=await pixels(afterBytes);
 if(!native){const flags=actual.flags??{},digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x)?x:null;const mountedBefore=H(beforeBytes),mountedAfter=H(afterBytes);need(mountedBefore===evidence.originalPNGSHA&&mountedAfter===evidence.pngSHA,'actual mounted frame differs from committed current source result',{page,mountedFrameProof:{route:flags.visualDraftSnapshot==='true'?'visual-draft-snapshot':flags.preparedNativeSHA?'prepared-native':'other',ready:flags.ready==='true',updating:flags.updating==='true',committedBefore:digest(evidence.originalPNGSHA),committedAfter:digest(evidence.pngSHA),declaredBefore:digest(flags.mountedVisualOriginalSHA),declaredAfter:digest(flags.mountedVisualFrameSHA),mountedBefore,mountedAfter}});}
 if(isCompletePreparedFo11Expectation(a,a.sha))need(native&&preparedFo11MountedIdentity(page,evidence.flags),'current complete Fo11 prepared native identity',{page});
 const protectedRows=compareProtected(before,after,old.owners,page);v.mounted.set(page,{before,after,evidence});return {rows:a.body[page-1].lines.length+a.images[page-1].lines.length,protectedRows};
}
function targetReading(r,joint){return r.result.filter(t=>typeof t==='string'&&norm(t)&&!/^本頁|^已核對原照片/u.test(t)).every(t=>joint.includes(norm(t)));}
export async function verifyCleanDerivedOutput(a,input,output){
 const v=registered.get(a);need(v&&H(input)===v.inputSHA&&v.mounted.size===a.pages,'clean independent current mount roster');const pdf=await PDFDocument.load(output,{updateMetadata:false}),raw=open(output);let originalTask=null,rows=0,protectedRows=0;
 try{const d=await raw.promise;need(pdf.getPageCount()===a.pages&&d.numPages===a.pages,'clean reopened exact page count');for(const info of a.native){const page=info.page,m=v.mounted.get(page),pg=await d.getPage(page),p=pdf.getPage(page-1);if(m.evidence.flags?.preparedNativeSHA)need(H(output)===m.evidence.flags.preparedNativeSHA,'Save differs from actual prepared native artifact',{page});need(same([pg.view,pg.rotate,pg.userUnit??1],[info.view,info.rotation,info.userUnit]),'clean reopened original source geometry',{page});need(same(annotationIdentity(await pg.getAnnotations({intent:'any'})),info.annotations),'clean reopened original annotation destinations',{page});
  const tc=(await pg.getTextContent()).items.filter(x=>typeof x.str==='string'),joint=norm(tc.map(x=>x.str).join(' '));need(targetReading(v.verifiedBodyReading.get(page)??a.body[page-1],joint)&&targetReading(a.images[page-1],joint),'clean reopened all confirmed target readings searchable',{page});
  if(isCompletePreparedFo11Expectation(a,a.sha)){
   const body=a.body[page-1],literals=body.lines.filter((source,i)=>source===body.result[i]&&printedLiteralPolicy(source,{documentDigest:a.sha,sourcePage:page,sourceOrdinal:i,nativePageLines:body.lines})?.approved===true);
   originalTask??=open(input);const sourcePage=await (await originalTask.promise).getPage(page),sourceText=(await sourcePage.getTextContent()).items.map(i=>i.str??'').join(' ');
   need(exactFo11PreservedLiteralOccurrences(sourceText,joint,literals),'clean exact Fo11 protected original printed literal occurrences',{page,literalCount:literals.length});sourcePage.cleanup();
  }
  const originalViewport=pg.getViewport({scale:m.after.w/pg.getViewport({scale:1}).width}),targetBoxes=[];
  const items=tc.map(i=>({i,text:norm(i.str)}));let text='',segments=[];for(const v of items){segments.push([text.length,text.length+v.text.length,v.i]);text+=v.text;}
  for(const target of a.images[page-1].result){const s=norm(target);if(!s||! /\p{Script=Han}/u.test(s))continue;let at=text.indexOf(s);while(at>=0){for(const [l,r,i]of segments){if(l>=at+s.length||r<=at||!Array.isArray(i.transform)||!Number.isFinite(i.width)||!Number.isFinite(i.height))continue;const x=i.transform[4],y=i.transform[5],q=originalViewport.convertToViewportRectangle([x,y,x+i.width,y+i.height]);targetBoxes.push([Math.floor(Math.min(q[0],q[2])),Math.floor(Math.min(q[1],q[3])),Math.ceil(Math.max(q[0],q[2])),Math.ceil(Math.max(q[1],q[3]))]);}at=text.indexOf(s,at+s.length);}}
  need(info.unboundRaster===0,'clean independently unbound original raster owner remains held',{page,unbound:info.unboundRaster});
  compareProtected(m.before,m.after,info.owners,page,targetBoxes);
  const xs=p.node.Resources()?.lookup(N('XObject')),images=xs instanceof PDFDict?xs.entries().map(([,r])=>pdf.context.lookup(r)).filter(x=>x instanceof PDFRawStream&&String(x.dict.get(N('Subtype')))==='/Image'):[];
  const full=images.filter(im=>im.dict.lookup(N('Width'))?.asNumber()===m.after.w&&im.dict.lookup(N('Height'))?.asNumber()===m.after.h);
  if(full.length===1&&images.length===1){const rgb=decodePDFRawStream(full[0]).decode();need(rgb.length===m.after.w*m.after.h*3,'clean visual PDF exact current canvas geometry',{page});let mismatch=false;for(let i=0,j=0;i<m.after.data.length;i+=4,j+=3)if(m.after.data[i]!==rgb[j]||m.after.data[i+1]!==rgb[j+1]||m.after.data[i+2]!==rgb[j+2]||m.after.data[i+3]!==255){mismatch=true;break;}need(!mismatch,'clean visual PDF differs from actual current mounted frame',{page});}
  else{ // Genuine native output must still render live current source geometry;
        // do not substitute old archived pixels or claim visual draft authority.
   const base=pg.getViewport({scale:1}),viewport=pg.getViewport({scale:m.after.w/base.width}),render=async p=>{const cv=createCanvas(m.after.w,m.after.h),ctx=cv.getContext('2d');await p.render({canvasContext:ctx,viewport,canvas:cv}).promise;return {w:cv.width,h:cv.height,data:ctx.getImageData(0,0,cv.width,cv.height).data};};originalTask??=open(input);const sourcePage=await (await originalTask.promise).getPage(page),[originalNow,actual]=await Promise.all([render(sourcePage),render(pg)]);
   // Same independently rendered source owner at actual output scale; do not
   // compare different rendering engines or text typography pixel-for-pixel.
   compareProtected(originalNow,actual,info.owners.map(o=>({...o,digest:null})),page,targetBoxes);sourcePage.cleanup();
  }
  rows+=a.body[page-1].lines.length+a.images[page-1].lines.length;protectedRows+=info.owners.length;pg.cleanup();
 }}finally{await raw.destroy();if(originalTask)await originalTask.destroy();}
 return {rows,protectedRows,pages:a.pages};
}

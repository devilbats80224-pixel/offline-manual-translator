// Current source-derived visual archive in ordinary or authenticated whole-SOP preview. No native Save authority.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import frameManifest from '../src/public-draft-first-preview-manifest.json' with {type:'json'};
import {currentAuthoredInlineSourceScope,retiredAuthoredInlineVisualFrame} from '../src/current-authored-inline-frame-revision.mjs';
import {PDFDocument,PDFName,PDFDict,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import embeddedImageCatalog from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
import currentPhotoSources from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import priorPhotoSources from '../src/current-photo-source-reading-a1-second.json' with {type:'json'};
import firstPhotoSources from '../src/current-photo-source-reading-a1.json' with {type:'json'};
import {publicTrailingUrlRows, currentTrailingUrlReading} from '../src/public-trailing-url-host-intent.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {pngPixels,rgbaDiff,verifyExactSearchCarrier} from './oxs-current-archive-proof.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of;
const need=(ok,code)=>{if(!ok){const e=Error(code);e.archiveFailure={code,page:2};throw e;}};
const norm=x=>String(x??'').replace(/\s+/gu,'').normalize('NFC');
const issued=new WeakMap();
export async function readOrdinaryCurrentUrlArchive({sha,bytes,pages,ordinary,authenticatedSop=false}){
 if(ordinary!==true&&authenticatedSop!==true)return null;
 const pack=packs.find(p=>p.rawSHA===sha),known=publicTrailingUrlRows(sha);
 if(!known||pack?.rawBytes!==bytes||pack.pages!==pages)return null;
 const q=readRetainedSearchablePage(pack,2);if(!q)return null;
 const bodyReading={source:q.body.lines,target:q.body.result},pairs=known.map(row=>findCurrentUrlPair({edition:sha,row,body:bodyReading}));
 if(pairs.some(x=>!x)||new Set(pairs.map(x=>x.index)).size!==pairs.length)return null;
 const {source,target}=pairs[0];
 const a=readEarlyBundledDraft({sha,bytes,recipe:pack.recipe});
 need(a?.completedFramePages.includes(2)&&(!authenticatedSop||a.completedFramePages.length===pages),'current URL archive page missing');
 const body=a.body[1],image=a.images[1],f=await readBundledCompletedVisualFrame(a,2,{current:()=>true,body,image});
 const proof=f&&readVerifiedInstalledVisualArchive(f,{page:2,body,image});
 need(proof?.current()&&proof.edition===sha&&f.current()&&f.sourceOnly===true&&f.saveAuthority===false&&f.paintAuthority===false&&f.automaticStore===false&&f.saveVerified===false&&H(f.before)===q.record.beforeSHA&&H(f.after)===q.record.afterSHA,'ordinary authenticated URL archive');
 need(pairs.every(({index,source,target},i)=>body.lines[index]===source&&body.result[index]===target&&H(source)===known[i].sourceSHA&&f.bodyRows.filter(v=>v.rowId===index&&v.memberOrdinals?.length===1&&v.source===source&&v.translation===target&&v.boxes.length>0).length===1&&currentTrailingUrlReading(known[i].kind,source,target)),'ordinary current URL and companion row proof');
 const receipt=Object.freeze({f,body,image});
 issued.set(receipt,{sha,pages,q,proof,source,target});return receipt;
}
// Reading acceptance is independent from the archive's physical custody.
// The original source descriptor must be authentic; the current translation
// may be phrased naturally. Frame reuse/Save still require their own proof.
export function acceptCurrentUrlPair({edition,row,source,target}){
 const r=publicTrailingUrlRows(edition)?.find(r=>r.rowIndex===row?.rowIndex&&r.kind===row.kind&&r.sourceSHA===row.sourceSHA);
 return !!r&&typeof source==='string'&&typeof target==='string'&&H(source)===r.sourceSHA&&currentTrailingUrlReading(r.kind,source,target);
}
// The old ordinal is only a fixture locator. Translation does not require
// the same number of source or target rows after a legitimate reflow.
export function findCurrentUrlPair({edition,row,body}){
 if(!Array.isArray(body?.source)||!Array.isArray(body?.target))return null;
 const candidates=body.source.flatMap((source,index)=>typeof source==='string'&&H(source)===row.sourceSHA?[{index,source,target:body.target[index]}]:[]);
 return candidates.length===1&&acceptCurrentUrlPair({edition,row,...candidates[0]})?candidates[0]:null;
}
// Actual current page render evidence, not a minimum count of changed
// pixels. A translated source must have a complete, placed current reading
// and must not still be unresolved, missing or held.
export function currentUrlPlacementComplete(e,pairs){
 if(e?.page!==2||e.rendered!==true||e.partial!==false||!Array.isArray(pairs)||!pairs.length||!Array.isArray(e.bodySearchCovered))return false;
 const indices=pairs.map(p=>p?.index);if(!indices.every(Number.isSafeInteger)||new Set(indices).size!==indices.length)return false;
 const held=['bodyUnresolved','bodyTranslationMissing','bodyPlacementMissing','bodyReadingHeld'];if(!held.every(k=>Array.isArray(e[k])))return false;
 return indices.every(i=>e.bodySearchCovered.includes(i)&&held.every(k=>!e[k].includes(i)));
}
// SOP/direct native previews need not have the ordinary background queue
// or an old trailing-URL-specific worker intent. Accept the real current
// mounted owner observation after independent source/target reading checks.
export function currentUrlMountedPlacementComplete(receipt,pairs,edition){
 const a=receipt?.adaptive;
 if(receipt?.schema!=='current-preview-frame-v1'||receipt.edition!==edition||receipt.page!==2||receipt.current!==true||
    a?.schema!=='adaptive-owner-preview-placement-v1'||a.edition!==edition||a.page!==2||!Array.isArray(a.rows)||!Array.isArray(pairs)||!pairs.length)return false;
 return pairs.every(p=>Number.isSafeInteger(p?.index)&&typeof p.source==='string'&&typeof p.target==='string'&&a.rows.filter(r=>r.ordinal===p.index&&r.sourceSha===H(p.source)&&r.targetSha===H(p.target)).length===1);
}
// The archive now carries several source-owned proof schemas. Interpret the
// actual authenticated record, not a legacy optional photos property. All
// image interiors remain physically checked; unknown owners still fail.
function protectedPhotoOwners(record,f){
 if(Array.isArray(record.photos)&&record.photos.length)return record.photos;
 const camera=record.cameraLiteralClosure?.photos;
 if(Array.isArray(camera)&&camera.length){
  need(camera.every(v=>v.role==='preserved-photo-tile'&&v.changedPixels===0&&v.sourceCropRGBASHA===v.afterCropRGBASHA),'camera photo proof not immutable');
  return camera;
 }
 const graphic=record.localGraphicReview,owners=graphic?.preservedOwners??graphic?.insertedGraphic?.preservedOwners;
 if(Array.isArray(owners)&&owners.length){
  need(owners.every(v=>v.sourcePhotoRGBASHA===v.afterPhotoRGBASHA),'source graphic photo proof not immutable');
  return owners.map(v=>({xref:v.xref,interiorPixelBox:v.framePhotoBox,sourceCropRGBASHA:v.sourcePhotoRGBASHA,afterCropRGBASHA:v.afterPhotoRGBASHA,changedPixels:0}));
 }
 if(record.localCorrection?.sourceKind==='native-photo'&&record.photoOnly===true&&Array.isArray(record.graphics)&&!record.graphics.length){
  const sources=[...currentPhotoSources.entries,...priorPhotoSources.entries,...firstPhotoSources.entries].filter(v=>v.edition===record.edition&&v.page===record.page&&H(JSON.stringify(v))===record.sourceReviewSHA);
  need(sources.length===1,'exact native photo source receipt absent');const src=sources[0];
  need(src.sourceMatches!==false&&src.sourceOnly===true&&src.paintAuthority===false&&src.automaticStore===false&&src.saveAuthority===false&&src.sourceBytes===record.rawBytes&&src.pageCount===record.documentPageCount&&src.inventory?.unboundRaster===false&&src.inventory?.annotationUnknown===false&&Array.isArray(src.objects)&&src.objects.length===record.image?.imageReview?.images&&src.objects.every(v=>v.disposition==='equipment-photo-no-independent-readable-text'),'current native photo inventory incomplete');
  const [l,b,r,t]=record.geometry.viewBox,sx=f.width/(r-l),sy=f.height/(t-b);
  return src.objects.map(o=>({xref:o.xref,interiorPixelBox:[Math.floor((o.box[0]-l)*sx),Math.floor((t-o.box[3])*sy),Math.ceil((o.box[2]-l)*sx),Math.ceil((t-o.box[1])*sy)],changedPixels:0}));
 }
 // The older exact Fo23 capture has independently reviewed full source and
 // target frames, and source inventory pinned separately (no photo array in
 // that archive generation). Preserve the four actual original photo owners
 // including unreadable distant packaging, not inferred text or generic trust.
 if(record.edition==='e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3'&&record.page===2&&record.photoOnly===true&&record.graphics?.length===0){
  const r=record.independentReview,v=r?.independentVisualReview;
  need(r?.accepted===true&&r.sourceSHA256===record.edition&&r.page===2&&r.beforeSHA256===record.beforeSHA&&r.afterSHA256===record.afterSHA&&v?.completeBody===true&&v.sourceMatch===true&&v.sourcePhotoOwners===4&&v.imageReviewHeld===false&&v.notNativeSaveVerification===true,'independent exact Fo23 photo capture absent');
  const sources=[...currentPhotoSources.entries,...priorPhotoSources.entries,...firstPhotoSources.entries].filter(x=>x.edition===record.edition&&x.page===2&&H(JSON.stringify(x))==='869134878b32f749cf30acd436284fadefc5483a59941e6ca78fff409a5415d8');
  need(sources.length===1,'exact Fo23 original photo inventory absent');const src=sources[0];
  need(src.sourceOnly===true&&src.paintAuthority===false&&src.automaticStore===false&&src.saveAuthority===false&&src.sourceBytes===record.rawBytes&&src.pageCount===record.documentPageCount&&src.inventory?.unboundRaster===false&&src.inventory?.annotationUnknown===false&&src.objects.length===4&&src.objects.every(o=>['equipment-photo-no-independent-readable-text','equipment-photo-distant-unreadable-background-preserve'].includes(o.disposition)),'exact Fo23 original photo inventory incomplete');
  const [l,b,rp,t]=record.geometry.viewBox,sx=f.width/(rp-l),sy=f.height/(t-b);
  return src.objects.map(o=>({xref:o.xref,interiorPixelBox:[Math.ceil((o.box[0]-l)*sx),Math.ceil((t-o.box[3])*sy),Math.floor((o.box[2]-l)*sx),Math.floor((t-o.box[1])*sy)],changedPixels:0}));
 }
 // Older independent full-page captures may carry source owner proofs in
 // the original embedded-image inventory or in a separately hashed authored
 // review. Authenticate both receipt and actual source/target pixels.
 if(record.page===2&&record.photoOnly===true&&record.graphics?.length===0&&record.independentReview?.schema==='independent-current-page-source-and-output-review-v1'){
  const r=record.independentReview;need(r.independentlyAccepted===true&&r.edition===record.edition&&r.page===record.page&&r.beforeSHA===record.beforeSHA&&r.afterSHA===record.afterSHA,'independent current photo capture absent');
  let objects=null;
  if(record.edition==='59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a'){
   const p=embeddedImageCatalog.pages.find(x=>x.edition===record.edition&&x.page===record.page);
   need(p&&H(JSON.stringify(p))==='42d8de4bed72a08f37d233d919ce5c68ef7aecbbc511a6f99f6482e3e43c4e08'&&p.sourceOnly===true&&p.sourceOwners.length===7&&p.unmatched===0&&r.allSourceImageAndBodyReadingHolds===0&&record.image.imageReview.images===7&&record.image.imageReview.graphicSourceUnknown===0,'exact independently accepted Fo33 photo owner inventory');
   objects=p.sourceOwners.map(o=>({xref:o.operatorIndex,box:o.box}));
  }else if(record.edition==='d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3'){
   const a=record.priorAuthoredPhotoReview,src=a?.sourceRecord;
   need(a&&H(JSON.stringify(a))===record.sourcePhotoEvidenceRecordSHA&&src?.edition===record.edition&&src.page===record.page&&src.sourceBytes===record.rawBytes&&src.pageCount===record.documentPageCount&&src.sourceOnly===true&&src.paintAuthority===false&&src.saveAuthority===false&&src.automaticStore===false&&src.inventory?.unboundRaster===false&&src.inventory?.annotationUnknown===false&&src.objects.length===2&&src.objects.every(o=>o.disposition==='equipment-photo-no-independent-readable-text')&&r.bodyPlacementMissing?.length===0,'exact independently accepted Fo31 photo owner receipt');objects=src.objects;
  }
  if(objects){const [l,b,rp,t]=record.geometry.viewBox,sx=f.width/(rp-l),sy=f.height/(t-b);return objects.map(o=>({xref:o.xref,interiorPixelBox:[Math.ceil((o.box[0]-l)*sx),Math.ceil((t-o.box[3])*sy),Math.floor((o.box[2]-l)*sx),Math.floor((t-o.box[1])*sy)],changedPixels:0}));}
 }
 need(false,'unsupported exact ordinary photo proof schema');
}
function cropDigest(pixels,width,box){
 const [x,y,r,b]=box,h=createHash('sha256');
 for(let j=y;j<b;j++)h.update(pixels.subarray((j*width+x)*4,(j*width+r)*4));
 return h.digest('hex');
}
async function protectedPhotoProof(archive,original,target){
 const p=issued.get(archive),{f}=archive;need(p?.proof.current()&&f.current(),'current ordinary archive photo receipt');
 return protectedPhotoPixels(p.q.record,f,original,target);
}
function protectedPhotoPixels(record,f,original,target){
 const owners=protectedPhotoOwners(record,f);need(owners.length>0,'no protected source photo');
 for(const photo of owners){
  const b=photo.interiorPixelBox,allowed=photo.localGraphicRects??[];let changed=0,protectedChanged=0;
  need(Array.isArray(b)&&b.length===4&&b.every(Number.isInteger)&&b[0]>=0&&b[1]>=0&&b[2]<=f.width&&b[3]<=f.height&&b[0]<b[2]&&b[1]<b[3],'exact photo geometry absent');
  if(photo.sourceCropRGBASHA)need(cropDigest(original,f.width,b)===photo.sourceCropRGBASHA,'original photo crop hash changed');
  if(photo.afterCropRGBASHA)need(cropDigest(target,f.width,b)===photo.afterCropRGBASHA,'actual after photo crop hash changed');
  for(let y=b[1];y<b[3];y++)for(let x=b[0];x<b[2];x++){
   const i=(y*f.width+x)*4;if(original[i]===target[i]&&original[i+1]===target[i+1]&&original[i+2]===target[i+2]&&original[i+3]===target[i+3])continue;
   changed++;if(!allowed.some(({rect:r})=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3]))protectedChanged++;
  }
  need(changed===photo.changedPixels&&protectedChanged===0,'ordinary actual protected photo exterior changed');
 }
 return owners.length;
}
// Historical raw archive remains an independent source-photo audit fixture
// after actual visual review retired its authored marks. Its exact retained
// source and PNGs may be checked, but it MUST NOT become current/mounted/Save
// custody. No historical frame is returned to a caller.
export async function verifyRetiredOrdinaryUrlPhotoArchive({sha,bytes,pages}={}){
 const pack=packs.find(x=>x.rawSHA===sha),page=2,scope=pack&&currentAuthoredInlineSourceScope(pack,page);
 if(!scope||pack.rawBytes!==bytes||pack.pages!==pages)return null;
 const q=readRetainedSearchablePage(pack,page),draft=readEarlyBundledDraft({sha,bytes,recipe:pack.recipe});
 need(q&&q.proofSHA===scope.proofSHA&&draft&&!draft.completedFramePages.includes(page),'historical source current custody refused');
 need(await readBundledCompletedVisualFrame(draft,page,{current:()=>true,body:draft.body[page-1],image:draft.images[page-1]})===null,'retired bitmap cannot mount');
 const shard=frameManifest.shards.find(x=>x.edition===sha),records=shard&&JSON.parse(readFileSync(new URL('../src/'+shard.file,import.meta.url),'utf8')),f=records?.find(x=>x.page===page);
 need(f&&retiredAuthoredInlineVisualFrame(f,pack,H(JSON.stringify(f)))&&q.record.beforeSHA===scope.beforeSHA&&q.record.afterSHA===scope.afterSHA,'exact retired source/photo frame identity absent');
 const before=Buffer.from(f.before,'base64'),after=Buffer.from(f.after,'base64');
 need(H(before)===scope.beforeSHA&&H(after)===scope.afterSHA&&JSON.stringify(q.body.result)===JSON.stringify(draft.body[page-1].result)&&JSON.stringify(q.images.result)===JSON.stringify(draft.images[page-1].result),'retired source reading or PNG changed');
 const known=publicTrailingUrlRows(sha),pairs=known?.map(row=>findCurrentUrlPair({edition:sha,row,body:{source:q.body.lines,target:q.body.result}}));
 need(pairs?.length&&JSON.stringify(f.rows)===JSON.stringify(q.rows)&&pairs.every(v=>v&&f.rows.filter(r=>r.rowId===v.index&&r.memberOrdinals?.length===1&&r.source===v.source&&r.translation===v.target&&r.boxes.length).length===1),'historical current approved URL reading missing');
 const original=await pngPixels(before,f.width,f.height),target=await pngPixels(after,f.width,f.height),protectedRows=protectedPhotoPixels(q.record,f,original,target);
 return Object.freeze({protectedRows,sourceOnly:true,retired:true,currentMount:false,saveAuthority:false});
}
export async function verifyOrdinaryUrlMountedFrame(archive,actual){
 const p=issued.get(archive),{f}=archive;need(p?.proof.current()&&f.current(),'current ordinary archive mount receipt');
 const original=await pngPixels(f.before,f.width,f.height),target=await pngPixels(f.after,f.width,f.height);
 for(const [side,v] of [['before',original],['after',target]]){const got=await pngPixels(Buffer.from(actual[side],'base64'),f.width,f.height);need(rgbaDiff(got,v,f.width)===0,'actual ordinary URL archive mount identity');}
 return {rows:f.rows.length,protectedRows:await protectedPhotoProof(archive,original,target)};
}
export async function verifyOrdinaryUrlArchiveOutput(archive,output){
 return verifyOrdinaryUrlArchiveParsedOutput(archive,output,await PDFDocument.load(output,{updateMetadata:false}));
}
async function verifyOrdinaryUrlArchiveParsedOutput(archive,output,pdf){
 const a=issued.get(archive),{f}=archive;need(a?.proof.current()&&f.current(),'current ordinary archive output receipt');
 need(pdf.getPageCount()===a.pages&&pdf.getTitle()?.includes('視覺草稿')&&pdf.getSubject()?.includes('非原生'),'explicit ordinary visual output');
 const p=pdf.getPage(1),size=p.getSize(),xs=p.node.Resources().lookup(N('XObject'));need(size.width===612&&size.height===792&&p.getRotation().angle===0&&xs instanceof PDFDict,'ordinary archive output geometry');
 const content=p.node.Contents(),primary=content?.lookup(0),media=p.getMediaBox(),crop=p.getCropBox();
 need(xs.keys().length===1&&media.x===0&&media.y===0&&crop.x===0&&crop.y===0&&media.width===size.width&&media.height===size.height&&crop.width===size.width&&crop.height===size.height&&primary instanceof PDFRawStream&&new TextDecoder().decode(decodePDFRawStream(primary).decode()).trim()===['q','1 0 0 1 0 0 cm','1 0 0 1 0 0 cm',size.width+' 0 0 '+size.height+' 0 0 cm','1 0 0 1 0 0 cm',String(xs.keys()[0])+' Do','Q'].join('\n'),'exact current URL archive full-page raster placement and no foreign paint');

 const images=xs.entries().map(([,r])=>pdf.context.lookup(r)).filter(x=>x instanceof PDFRawStream&&String(x.dict.get(N('Subtype')))==='/Image');need(images.length===1&&xs.keys().length===1,'ordinary output exact visible image');
 const im=images[0],w=im.dict.lookup(N('Width')).asNumber(),h=im.dict.lookup(N('Height')).asNumber(),rgb=decodePDFRawStream(im).decode();need(w===f.width&&h===f.height&&rgb.length===w*h*3,'ordinary output embedded RGB geometry');
 const target=await pngPixels(f.after,w,h),before=await pngPixels(f.before,w,h);let changed=0;for(let i=0,j=0;i<target.length;i+=4,j+=3)if(target[i]!==rgb[j]||target[i+1]!==rgb[j+1]||target[i+2]!==rgb[j+2]||target[i+3]!==255)changed++;
 need(changed===0,'ordinary output differs from actual current archive');
 const rows=verifyExactSearchCarrier(p,f.rows,2),protectedRows=await protectedPhotoProof(archive,before,target);
 const task=getDocument({data:new Uint8Array(output),verbosity:VerbosityLevel.ERRORS});
 try{const doc=await task.promise;need(doc.numPages===a.pages,'ordinary independent page count');const page=await doc.getPage(2),items=(await page.getTextContent()).items.map(x=>x.str??''),joint=norm(items.join(' '));need(f.rows.every(r=>joint.includes(norm(r.translation))),'ordinary independent searchable target absent');need(!joint.includes(norm(a.source)),'ordinary original replaced URL instruction searchable');const literal=a.source.match(/https?:\/\/[^\s]+$/u)[0];need(joint.split(literal).length===2&&joint.includes(norm(a.target)),'ordinary exact literal URL current search');page.cleanup();}finally{await task.destroy();}
 return {rows,protectedRows};
}

// This native comparator is intentionally limited to the independently
// accepted photo-only source owners. A different output renderer is compared
// against the same independent original raster at the same PDF coordinates,
// not an archived, resampled preview bitmap. Graphic-overlay owners require
// a separate visible graphic output proof and cannot use this comparator.
export function verifyNativeUrlPhotoRasters(archive,before,after){
 const a=issued.get(archive),f=archive?.f;
 need(a?.proof.current()&&f?.current()&&a.q.record.photoOnly===true&&a.q.record.graphics?.length===0,'native URL source photo-only receipt');
 const valid=r=>Number.isSafeInteger(r?.w)&&r.w>0&&Number.isSafeInteger(r?.h)&&r.h>0&&r.pixels instanceof Uint8Array&&Number.isSafeInteger(r.w*r.h*3)&&r.pixels.length===r.w*r.h*3;
 need(valid(before)&&valid(after)&&before.w===after.w&&before.h===after.h,'native URL source and saved photo geometry');
 const photos=protectedPhotoOwners(a.q.record,f);
 need(photos.length>0&&photos.every(p=>p.changedPixels===0&&!(p.localGraphicRects?.length)),'native URL source photo exterior inventory');
 for(const photo of photos){
  const b=photo.interiorPixelBox;
  need(Array.isArray(b)&&b.length===4&&b.every(Number.isInteger)&&b[0]>=0&&b[1]>=0&&b[2]<=f.width&&b[3]<=f.height&&b[0]<b[2]&&b[1]<b[3],'native URL original photo coordinate');
  const [x,y,r,t]=[Math.ceil(b[0]*before.w/f.width),Math.ceil(b[1]*before.h/f.height),Math.floor(b[2]*before.w/f.width),Math.floor(b[3]*before.h/f.height)];
  need(x<r&&y<t,'native URL original photo projection');
  for(let j=y;j<t;j++)for(let i=(j*before.w+x)*3;i<(j*before.w+r)*3;i++)need(before.pixels[i]===after.pixels[i],'protected native URL source photo changed');
 }
 need(a.proof.current()&&f.current(),'native URL source photo receipt no longer current');
 return photos.length;
}

// Route choice is not an acceptance condition. Actual bytes either prove
// the explicit visual draft completely, or the independent native verifier
// proves native source replacement, placement, search and original photos.
// No failed visual proof can fall through to a looser native proof.
export async function verifyCurrentUrlSavedOutput(archive,output,{verifyNative}={}){
 const a=issued.get(archive),f=archive?.f;
 need(a?.proof.current()&&f?.current(),'current URL output source receipt');
 const pdf=await PDFDocument.load(output,{updateMetadata:false});
 need(pdf.getPageCount()===a.pages,'current URL output page count');
 const title=pdf.getTitle()?.includes('視覺草稿')===true,subject=pdf.getSubject()?.includes('非原生')===true;
 if(title||subject){
  need(title&&subject,'inconsistent explicit visual output format');
  return {...await verifyOrdinaryUrlArchiveParsedOutput(archive,output,pdf),route:'visual'};
 }
 need(typeof verifyNative==='function','independent native URL output proof unavailable');
 const actual=await verifyNative();
 need(Number.isSafeInteger(actual?.rows)&&actual.rows>0&&Number.isSafeInteger(actual?.protectedRows)&&actual.protectedRows>0&&a.proof.current()&&f.current(),'independent native URL output proof absent');
 return {...actual,route:'native'};
}

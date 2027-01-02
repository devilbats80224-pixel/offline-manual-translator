// Exact installed visual archive, ordinary or authenticated generic raster SOP; separate from native Save authority.
// Every physical photo is verified against actual source and target pixels.
import {createHash}from'node:crypto';
import{PDFDocument,PDFName,PDFDict,PDFRawStream,decodePDFRawStream}from'pdf-lib';
import{getDocument,VerbosityLevel}from'pdfjs-dist/legacy/build/pdf.mjs';
import packs from'../src/public-draft-result-pack.json'with{type:'json'};
import s3 from'../src/current-photo-source-reading-a1-third.json'with{type:'json'};
import s2 from'../src/current-photo-source-reading-a1-second.json'with{type:'json'};
import s1 from'../src/current-photo-source-reading-a1.json'with{type:'json'};
import embeddedImageCatalog from'../src/public-embedded-image-draft-catalog.json'with{type:'json'};
import {publicImageReadingCatalog} from'../src/public-technical-image-reading-catalog.mjs';
import{readRecoveredReviewedPreviewPage}from'../src/recovered-reviewed-preview.mjs';
import{readRetainedSearchablePage}from'../src/retained-searchable-archive.mjs';
import{readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}from'../src/reviewed-results-pack.mjs';
import{pngPixels,rgbaDiff,verifyExactSearchCarrier}from'./oxs-current-archive-proof.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),N=PDFName.of,norm=x=>String(x??'').replace(/\s+/gu,'').normalize('NFC');
const need=(ok,code,details={})=>{if(!ok){const e=Error(code);e.archiveFailure={code,...details};throw e;}};
const specs=Object.freeze({
 'raster-foam25-ordinary':{id:'foamtec-25',sha:'b77de5a6d48c50b209f2e2e325d121d181bf1f6c906e74eb5fbce2162891e7a3',page:2},
 'raster-foam22-ordinary':{id:'foamtec-22',sha:'f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04',page:1},
 'native-mit-precondition-ordinary':{id:'mit-lam-rainbow',sha:'27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b',page:1},
 'native-bom-foam11-ordinary':{id:'foamtec-11',sha:'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39',page:1},
 'native-atomic-primary-ordinary':{id:'rit-asml',sha:'311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9',page:7}
});
const issued=new WeakMap();
const scopedSpec=(lane,authenticatedSop)=>typeof lane==='string'&&authenticatedSop===true&&/^raster-.+-sop$/u.test(lane)?specs[lane.replace(/-sop$/u,'-ordinary')]:specs[lane];
export function scopedVerifiedOrdinaryArchiveLane(lane,sha,authenticatedSop=false){const spec=scopedSpec(lane,authenticatedSop);return !!spec&&spec.sha===sha;}
const validBox=(b,f)=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[0]>=0&&b[1]>=0&&b[2]<=f.width&&b[3]<=f.height&&b[0]<b[2]&&b[1]<b[3];
const cropDigest=(pixels,w,b)=>{const h=createHash('sha256');for(let y=b[1];y<b[3];y++)h.update(pixels.subarray((y*w+b[0])*4,(y*w+b[2])*4));return h.digest('hex');};
const project=(f,b)=>{const[l,bottom,r,t]=f.geometry.viewBox,sx=f.width/(r-l),sy=f.height/(t-bottom);return [Math.floor((b[0]-l)*sx),Math.floor((t-b[3])*sy),Math.ceil((b[2]-l)*sx),Math.ceil((t-b[1])*sy)];};
function protectedOwners(p,f,r,recovered){
 if(!recovered){need(Array.isArray(r.photos),'authenticated retained photo inventory missing',{page:f.page});return r.photos.map(o=>({box:o.interiorPixelBox,sourceSHA:o.sourceCropRGBASHA,targetSHA:o.afterCropRGBASHA,changed:o.changedPixels,rects:o.localGraphicRects??[]}));}
 const all=[...s3.entries,...s2.entries,...s1.entries],s=all.find(x=>x.edition===p.rawSHA&&x.page===f.page&&J(x)===r.sourceReviewSHA);
 if(r.image.imageReview.images===0){need(r.graphics?.kind==='native-vector-text'||r.graphics?.kind==='native-vector-table'||Array.isArray(r.graphics)&&r.graphics.length===0,'unknown zero-raster graphic proof',{page:f.page});return [];}
 need(s&&s.sourceOnly===true&&s.paintAuthority===false&&s.saveAuthority===false&&s.automaticStore===false&&s.sourceBytes===p.rawBytes&&s.pageCount===p.pages&&s.inventory?.annotationUnknown===false&&s.inventory?.unboundRaster===false&&s.objects?.length===r.image.imageReview.images,'exact recovered source inventory absent',{page:f.page});
 if(r.graphics?.kind==='native-raster-photo-native-caption-overlay'){
  const g=r.graphics,rects=g.rows.flatMap(x=>[...x.sourceBoxes,...x.targetBoxes]);need(g.owners?.length===s.objects.length&&g.owners.every((v,i)=>v.xref===s.objects[i].xref&&v.assetSHA===s.objects[i].rgbaSHA&&v.rawAssetSHA===s.objects[i].rawAssetSHA&&v.changedOutside===0&&v.sourceOutsideSHA===v.targetOutsideSHA),'exact overlay photo proof',{page:f.page});
  return g.owners.map((o,i)=>({box:project(f,s.objects[i].box),inner:o.pixelBox,sourceSHA:o.sourceOutsideSHA,targetSHA:o.targetOutsideSHA,changed:o.changedInside,rects,overlay:true}));
 }
 const g=r.localGraphicReview,own=g?.preservedOwners??g?.insertedGraphic?.preservedOwners;
 if(own){need(Array.isArray(own)&&own.length===s.objects.length&&own.every((o,i)=>o.xref===s.objects[i].xref&&o.assetSHA===s.objects[i].rgbaSHA&&o.sourcePhotoRGBASHA===o.afterPhotoRGBASHA),'exact adjacent original photos',{page:f.page});return own.map(o=>({box:o.framePhotoBox,sourceSHA:o.sourcePhotoRGBASHA,targetSHA:o.afterPhotoRGBASHA,changed:0,rects:[]}));}
 need(r.photoOnly===true&&Array.isArray(r.graphics)&&r.graphics.length===0&&s.objects.every(o=>o.disposition==='equipment-photo-no-independent-readable-text'),'unknown retained source photo role',{page:f.page});return s.objects.map(o=>({box:project(f,o.box),changed:0,rects:[]}));
}
// A legacy photo-adjacent text claim is still a protected original source
// rectangle, not a reason to compare an independently resampled PDF raster
// at a different scale. Bind to the exact preserved source owner and prove
// the approved current translated label occupies a disjoint rectangle.
function bindAdjacentSourceRegions(p,f,r,owners){
 for(const claim of publicImageReadingCatalog.filter(c=>c.edition===p.rawSHA&&c.page===f.page&&c.photoAdjacentReading===true)){
  const photo=r.photos?.find(o=>o.operatorIndex===claim.operatorIndex&&o.assetSHA===claim.rgbaSHA),local=(r.localGraphicReview?.preservedOwners??r.localGraphicReview?.insertedGraphic?.preservedOwners)?.find(o=>o.assetSHA===claim.rgbaSHA);
  const box=photo?.interiorPixelBox??local?.framePhotoBox,owner=owners.find(o=>JSON.stringify(o.box)===JSON.stringify(box)&&o.changed===0&&!o.overlay),sourceRegion=project(f,claim.sourceReadingBox),graphics=Array.isArray(r.graphics)?r.graphics.filter(g=>g.source===claim.source&&g.target===claim.target):[];
  const inside=(x,y)=>x[0]<=y[0]&&x[1]<=y[1]&&x[2]>=y[2]&&x[3]>=y[3],overlap=(x,y)=>x[0]<y[2]&&y[0]<x[2]&&x[1]<y[3]&&y[1]<x[3];
  need(owner&&validBox(sourceRegion,f)&&inside(owner.box,sourceRegion)&&graphics.length===1&&graphics[0].boxes.every(b=>validBox(b,f)&&!overlap(sourceRegion,b))&&f.graphicRows.some(g=>g.source===claim.source&&g.translation===claim.target&&JSON.stringify(g.boxes)===JSON.stringify(graphics[0].boxes)),'exact protected adjacent source claim and disjoint current graphic',{page:f.page});
  (owner.sourceRegions??=[]).push(sourceRegion);
 }
}
function verifyOwnerPixels(f,owners,original,target){
 for(const o of owners){need(validBox(o.box,f)&&o.rects.every(b=>validBox(b.rect??b,f))&&Number.isSafeInteger(o.changed)&&o.changed>=0,'invalid actual photo source geometry',{page:f.page});
  if(o.overlay){need(validBox(o.inner,f),'invalid overlay inner geometry',{page:f.page});let insideChanges=0,outsideChanges=0;const a=createHash('sha256'),b=createHash('sha256'),inMask=(x,y)=>o.rects.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);for(let y=o.box[1];y<o.box[3];y++)for(let x=o.box[0];x<o.box[2];x++){const i=(y*f.width+x)*4,u=original.subarray(i,i+4),v=target.subarray(i,i+4),inside=inMask(x,y);if(u.some((n,j)=>n!==v[j]))inside?insideChanges++:outsideChanges++;if(!inside&&x>=o.inner[0]&&x<o.inner[2]&&y>=o.inner[1]&&y<o.inner[3]){a.update(u);b.update(v);}}need(insideChanges===o.changed&&outsideChanges===0&&a.digest('hex')===o.sourceSHA&&b.digest('hex')===o.targetSHA,'actual photo overlay changed outside exact native owner boxes',{page:f.page});continue;}
  need(o.changed===0&&o.rects.length===0&&rgbaDiff(original,target,f.width,o.box)===0,'actual protected original photo changed',{page:f.page});if(o.sourceSHA||o.targetSHA)need(cropDigest(original,f.width,o.box)===o.sourceSHA&&cropDigest(target,f.width,o.box)===o.targetSHA,'exact original photo crop hash changed',{page:f.page});for(const region of o.sourceRegions??[])need(validBox(region,f)&&rgbaDiff(original,target,f.width,region)===0,'exact protected adjacent original source rectangle changed',{page:f.page});
 }return owners.length;
}
export async function readScopedVerifiedOrdinaryArchive({lane,sha,bytes,pages,authenticatedSop=false}){
 if(!scopedVerifiedOrdinaryArchiveLane(lane,sha,authenticatedSop))return null;const spec=scopedSpec(lane,authenticatedSop),p=packs.find(x=>x.id===spec.id);need(p.rawSHA===sha&&p.rawBytes===bytes&&p.pages===pages,'exact scoped archive identity');const prior=readEarlyBundledDraft({sha,bytes,recipe:p.recipe});need(prior?.completedFramePages?.length===pages&&prior.completedFramePages.every((v,i)=>v===i+1),'exact complete archive pages');const frames=[];
 for(let page=1;page<=pages;page++){const recovered=readRecoveredReviewedPreviewPage(p,page),q=recovered??readRetainedSearchablePage(p,page),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,current:()=>true}),proof=f&&readVerifiedInstalledVisualArchive(f,{page,body,image});need(q&&proof?.current()&&proof.edition===sha&&f.current()&&f.sourceOnly===true&&f.paintAuthority===false&&f.saveAuthority===false&&f.automaticStore===false&&f.saveVerified===false&&H(f.before)===q.record.beforeSHA&&H(f.after)===q.record.afterSHA,'independent exact source/target archive',{page});const owners=protectedOwners(p,f,q.record,!!recovered);if(lane.startsWith('raster-'))bindAdjacentSourceRegions(p,f,q.record,owners);frames.push({f,proof,owners});}
 const selected=frames[spec.page-1].f;
 if(spec.id==='mit-lam-rainbow')need(selected.bodyRows.some(r=>H(r.source)==='b085f039c8ab3db284e2963f8f53d1fcdde7a34d886216fbacaf45dfdf2c6ba3'&&H(r.translation)==='75768c4f203d143c7c6fcfd9632cb01de1156b9a5a3ce7e3bd5bfcc87b9ec2e1'&&r.boxes.length===2),'MIT exact current two-row target');
 if(spec.id==='rit-asml')need(selected.bodyRows.some(r=>JSON.stringify(r.memberOrdinals)==='[16,17]'&&H(r.source)==='c15cebf0b0d3594ec9103f0dd83bbf8448ece64fa140600dd347acc49e7389b1'&&H(r.translation)==='e322787470ffd439dacc392a54f2fd87c05cc506d2db994a5c5c14f2df0ab207'&&r.boxes.length===3),'RIT exact current complete joined source and three target boxes');
 const a=Object.freeze({page:spec.page,pages,body:prior.body,images:prior.images,frames:Object.freeze(frames.map(x=>x.f))});issued.set(a,{spec,frames});return a;
}
export function verifyScopedOrdinaryArchivePairs(a,actual,kind){const v=issued.get(a),rows=kind==='body'?a.body:kind==='image'?a.images:null;need(v&&rows&&v.frames.every(({f,proof})=>f.current()&&proof.current())&&Object.keys(actual).length===rows.length,'exact archive current reading count',{kind});let count=0;for(const [i,r]of rows.entries()){const x=actual[i+1];need(x?.source.length===r.lines.length&&x?.target.length===r.result.length,'exact archive reading shape',{kind,page:i+1});for(let j=0;j<r.lines.length;j++){need(x.source[j]===r.lines[j]&&x.target[j]===r.result[j],'exact current archive reading',{kind,page:i+1,index:j,expectedSourceSHA:H(r.lines[j]),actualSourceSHA:H(x.source[j]??''),expectedTargetSHA:H(r.result[j]),actualTargetSHA:H(x.target[j]??'')});count++;}}return count;}
export async function verifyScopedOrdinaryMountedFrame(a,actual,page=a?.page){const v=issued.get(a);need(v&&Number.isSafeInteger(page)&&page>=1&&page<=a.pages,'foreign archive receipt/page');const {f,proof,owners}=v.frames[page-1];need(f.current()&&proof.current(),'stale archive receipt');const original=await pngPixels(f.before,f.width,f.height),target=await pngPixels(f.after,f.width,f.height);for(const[k,want]of[['before',original],['after',target]]){const got=await pngPixels(Buffer.from(actual[k],'base64'),f.width,f.height);need(rgbaDiff(got,want,f.width)===0,'actual mounted source/target differs from verified archive',{page:f.page,side:k});}const protectedRows=verifyOwnerPixels(f,owners,original,target);need(f.current()&&proof.current(),'stale archive after actual mounted frame');return {rows:f.rows.length,protectedRows};}
// Source-only regression may use the already authenticated complete archive;
// the actual product CI wrapper below additionally opens and checks the
// independently pinned original bytes and every original page geometry.
export async function verifyScopedCurrentArchiveVisualOutput(a,output,{sourceDocument=null}={}){
 const v=issued.get(a);need(v&&v.frames.every(({f,proof})=>f.current()&&proof.current()),'exact current archive export');
 const pdf=await PDFDocument.load(output,{updateMetadata:false});need(pdf.getPageCount()===a.pages&&pdf.getTitle()?.includes('視覺草稿')&&pdf.getSubject()?.includes('非原生'),'explicit visual-only draft not native PDF Save');
 const task=getDocument({data:new Uint8Array(output),verbosity:VerbosityLevel.ERRORS});let rows=0,protectedRows=0;
 try{
  const doc=await task.promise;need(doc.numPages===a.pages&&(!sourceDocument||sourceDocument.numPages===a.pages),'independent source/output page count');
  for(const {f,proof,owners} of v.frames){
   const page=f.page,p=pdf.getPage(page-1),size=p.getSize(),xs=p.node.Resources().lookup(N('XObject')),reopened=await doc.getPage(page),source=sourceDocument?await sourceDocument.getPage(page):null;
   need((!source||JSON.stringify([source.view,source.rotate])===JSON.stringify([reopened.view,reopened.rotate]))&&JSON.stringify([reopened.view,reopened.rotate])===JSON.stringify([f.geometry.viewBox,f.geometry.rotation])&&size.width===f.geometry.viewBox[2]-f.geometry.viewBox[0]&&size.height===f.geometry.viewBox[3]-f.geometry.viewBox[1]&&p.getRotation().angle===f.geometry.rotation&&xs instanceof PDFDict,'independent exact source/output geometry',{page});
   const imgs=xs.entries().map(([,r])=>pdf.context.lookup(r)).filter(x=>x instanceof PDFRawStream&&String(x.dict.get(N('Subtype')))==='/Image');need(imgs.length===1&&xs.keys().length===1,'exact one current visible raster',{page});
   verifyScopedArchiveRasterDrawing(p,f,xs);
   const im=imgs[0],w=im.dict.lookup(N('Width')).asNumber(),h=im.dict.lookup(N('Height')).asNumber(),rgb=decodePDFRawStream(im).decode();need(w===f.width&&h===f.height&&rgb.length===w*h*3,'exact embedded RGB geometry',{page});
   const original=await pngPixels(f.before,w,h),target=await pngPixels(f.after,w,h);let changed=0;for(let i=0,j=0;i<target.length;i+=4,j+=3)if(target[i]!==rgb[j]||target[i+1]!==rgb[j+1]||target[i+2]!==rgb[j+2]||target[i+3]!==255)changed++;
   need(changed===0,'actual downloaded visible raster differs',{page,changed});protectedRows+=verifyOwnerPixels(f,owners,original,target);rows+=verifyExactSearchCarrier(p,f.rows,page);
   const joint=norm((await reopened.getTextContent()).items.map(x=>x.str??'').join(' '));need(joint===norm(f.rows.map(r=>r.translation.replace(/[\r\n\t]+/gu,' ')).join(' ')),'independent exact current ordered search differs',{page});
   source?.cleanup();reopened.cleanup();need(f.current()&&proof.current(),'stale archive output proof',{page});
  }
 }finally{await task.destroy();}
 return{rows,protectedRows,pages:a.pages};
}
function verifyScopedArchiveRasterDrawing(p,f,xs){
 const size=p.getSize(),r=f.geometry.rotation,w=size.width,h=size.height,rotation={0:[1,0,0,1],90:[0,1,-1,0],180:[-1,0,0,-1],270:[0,-1,1,0]}[r],point={0:[0,0],90:[w,0],180:[w,h],270:[0,h]}[r],media=p.getMediaBox(),crop=p.getCropBox();
 const primary=p.node.Contents()?.lookup(0),lines=primary instanceof PDFRawStream?new TextDecoder().decode(decodePDFRawStream(primary).decode()).trim().split('\n'):[];
 const expected=[[1,0,0,1,...(point??[])],[...(rotation??[]),0,0],[r%180?h:w,0,0,r%180?w:h,0,0],[1,0,0,1,0,0]];
 const matrix=(line,m)=>{if(typeof line!=='string'||!/^[-+0-9.eE]+(?: [-+0-9.eE]+){5} cm$/u.test(line)||m.length!==6)return false;const v=line.slice(0,-3).split(' ').map(Number);return v.every((x,i)=>Number.isFinite(x)&&Math.abs(x-m[i])<1e-9);};
 need(rotation&&media.x===0&&media.y===0&&crop.x===0&&crop.y===0&&media.width===w&&media.height===h&&crop.width===w&&crop.height===h&&lines.length===7&&lines[0]==='q'&&expected.every((m,i)=>matrix(lines[i+1],m))&&lines[5]===String(xs.keys()[0])+' Do'&&lines[6]==='Q','exact source page visible raster placement and no foreign paint',{page:f.page});
}
export async function verifyScopedOrdinaryArchiveOutput(a,originalBytes,output){
 const v=issued.get(a);need(v&&H(originalBytes)===v.spec.sha,'exact original/current archive export');const source=getDocument({data:new Uint8Array(originalBytes),verbosity:VerbosityLevel.ERRORS});
 try{return await verifyScopedCurrentArchiveVisualOutput(a,output,{sourceDocument:await source.promise});}finally{await source.destroy();}
}

// Verify one independently reviewed current page when an older protected
// source-label fixture marked that now-approved translation as source-only.
// Other pages remain on their existing actual source and output checks.
export async function readVerifiedInsertedGraphicPage({sha,bytes,pages,page}){
 const p=packs.find(x=>x.rawSHA===sha);need(p?.rawBytes===bytes&&p.pages===pages,'exact inserted graphic source identity');
 const prior=readEarlyBundledDraft({sha,bytes,recipe:p.recipe}),q=readRecoveredReviewedPreviewPage(p,page),body=prior?.body[page-1],image=prior?.images[page-1];
 need(q?.record?.localGraphicReview?.schema==='actual-source-bound-adjacent-graphic-insert-v1'&&prior?.completedFramePages?.includes(page),'verified inserted graphic page absent',{page});
 const f=await readBundledCompletedVisualFrame(prior,page,{body,image,current:()=>true}),proof=f&&readVerifiedInstalledVisualArchive(f,{page,body,image});
 need(proof?.current()&&proof.edition===sha&&f.current()&&f.saveAuthority===false&&f.paintAuthority===false&&H(f.before)===q.record.beforeSHA&&H(f.after)===q.record.afterSHA,'independent current inserted graphic frame',{page});
 const owners=protectedOwners(p,f,q.record,true),r=q.record.localGraphicReview,graphic=q.record.localCorrection?.proof?.graphicRegions;
 need(Array.isArray(graphic)&&graphic.length>0&&graphic.every(g=>f.graphicRows.some(x=>x.source===g.source&&x.translation===g.target&&x.boxes?.some(b=>JSON.stringify(b)===JSON.stringify(g.region)))),'exact approved graphic reading/position',{page});
 return {f,proof,owners,edition:sha,pages,graphics:graphic};
}
// A retained adjacent photo-caption archive is verified at its actual
// approved source scale, not against a higher-DPI resampling of the raw PDF.
// Every original photo, including the old source-reading rectangle, remains
// unchanged. The independently approved translated label is outside it.
export async function readVerifiedRetainedAdjacentGraphicPage({sha,bytes,pages,page}){
 const p=packs.find(x=>x.rawSHA===sha);need(p?.rawBytes===bytes&&p.pages===pages,'exact retained adjacent graphic source identity',{page});
 const prior=readEarlyBundledDraft({sha,bytes,recipe:p.recipe}),q=readRetainedSearchablePage(p,page),r=q?.record,a=r?.localAdjacentPhoto;
 need(a?.schema==='exact-retained-local-adjacent-photo-caption-v1'&&a.sourceOnly===true&&a.automaticStore===false&&a.paintAuthority===false&&a.saveAuthority===false&&a.exteriorChanged===0&&a.beforeSHA===r.beforeSHA&&a.afterSHA===r.afterSHA,'exact retained adjacent graphic receipt',{page});
 const c=publicImageReadingCatalog.filter(x=>x.edition===sha&&x.page===page&&x.operatorIndex===a.sourceOwnerIndex&&x.rgbaSHA===a.sourceOwnerSHA&&x.source===a.source&&x.target===a.target&&JSON.stringify(x.sourceReadingBox)===JSON.stringify(a.sourceReadingBox));
 const source=embeddedImageCatalog.pages.filter(x=>x.edition===sha&&x.page===page&&J(x)===a.sourceCatalogPageSHA&&x.sourceOnly===true);
 need(c.length===1&&source.length===1&&JSON.stringify(source[0].sourceOwners)===JSON.stringify(a.sourceReviewOwners)&&Array.isArray(r.photos)&&r.photos.length===source[0].sourceOwners.length&&r.photos.every(o=>source[0].sourceOwners.filter(v=>v.operatorIndex===o.operatorIndex&&v.key.endsWith(':'+o.assetSHA)).length===1),'exact original source photo operator/asset provenance',{page});
 const body=prior?.body[page-1],image=prior?.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,current:()=>true}),proof=f&&readVerifiedInstalledVisualArchive(f,{page,body,image});
 need(proof?.current()&&proof.edition===sha&&f.current()&&f.saveAuthority===false&&f.paintAuthority===false&&H(f.before)===r.beforeSHA&&H(f.after)===r.afterSHA,'independent current adjacent graphic frame',{page});
 const owners=protectedOwners(p,f,r,false),claim=c[0],sourceRegion=project(f,claim.sourceReadingBox),photo=r.photos.find(o=>o.operatorIndex===claim.operatorIndex&&o.assetSHA===claim.rgbaSHA),graphic=r.graphics.filter(g=>g.source===claim.source&&g.target===claim.target);
 const overlap=(x,y)=>x[0]<y[2]&&y[0]<x[2]&&x[1]<y[3]&&y[1]<x[3];
 need(validBox(sourceRegion,f)&&photo&&photo.interiorPixelBox[0]<=sourceRegion[0]&&photo.interiorPixelBox[1]<=sourceRegion[1]&&photo.interiorPixelBox[2]>=sourceRegion[2]&&photo.interiorPixelBox[3]>=sourceRegion[3]&&graphic.length===1&&validBox(graphic[0].region,f)&&!overlap(sourceRegion,graphic[0].region)&&graphic[0].boxes.every(b=>validBox(b,f)&&!overlap(sourceRegion,b))&&f.graphicRows.some(g=>g.source===claim.source&&g.translation===claim.target&&JSON.stringify(g.boxes)===JSON.stringify(graphic[0].boxes)),'exact adjacent caption is disjoint from all protected source reading pixels',{page});
 // The source reading rectangle is independently checked in addition to
 // its complete protected original photo and every other original photo.
 owners.push({box:sourceRegion,changed:0,rects:[]});
 const original=await pngPixels(f.before,f.width,f.height),target=await pngPixels(f.after,f.width,f.height);
 verifyOwnerPixels(f,owners,original,target);
 return {f,proof,owners,edition:sha,pages,graphics:graphic};
}
export async function verifyInsertedGraphicOutputPage(a,output,page){
 const {f,proof,owners,edition}=a;need(f.page===page&&f.current()&&proof.current()&&proof.edition===edition,'exact current inserted graphic receipt',{page});
 const pdf=await PDFDocument.load(output,{updateMetadata:false}),p=pdf.getPage(page-1),xs=p.node.Resources().lookup(N('XObject')),size=p.getSize();need(pdf.getPageCount()===a.pages&&pdf.getTitle()?.includes('視覺草稿')&&pdf.getSubject()?.includes('非原生')&&xs instanceof PDFDict&&size.width===f.geometry.viewBox[2]-f.geometry.viewBox[0]&&size.height===f.geometry.viewBox[3]-f.geometry.viewBox[1]&&p.getRotation().angle===f.geometry.rotation,'current inserted graphic visual draft',{page});
 const imgs=xs.entries().map(([,ref])=>pdf.context.lookup(ref)).filter(x=>x instanceof PDFRawStream&&String(x.dict.get(N('Subtype')))==='/Image');need(imgs.length===1&&xs.keys().length===1,'one archived visible page image',{page});
 // These current adjacent source receipts are upright and use the exact
 // full-page visual frame. Also verify the visible drawing stream: a
 // correct embedded RGB image cannot conceal foreign paint or movement.
 const content=p.node.Contents(),primary=content?.lookup(0),media=p.getMediaBox(),crop=p.getCropBox();
 const imageName=String(xs.keys()[0]);need(f.geometry.rotation===0&&media.x===0&&media.y===0&&crop.x===0&&crop.y===0&&media.width===size.width&&media.height===size.height&&crop.width===size.width&&crop.height===size.height&&primary instanceof PDFRawStream&&new TextDecoder().decode(decodePDFRawStream(primary).decode()).trim()===['q','1 0 0 1 0 0 cm','1 0 0 1 0 0 cm',size.width+' 0 0 '+size.height+' 0 0 cm','1 0 0 1 0 0 cm',imageName+' Do','Q'].join('\n'),'exact source page visible raster placement and no foreign paint',{page});
 const im=imgs[0],w=im.dict.lookup(N('Width')).asNumber(),h=im.dict.lookup(N('Height')).asNumber(),rgb=decodePDFRawStream(im).decode();need(w===f.width&&h===f.height&&rgb.length===w*h*3,'exact inserted graphic output geometry',{page});
 const original=await pngPixels(f.before,w,h),target=await pngPixels(f.after,w,h);let different=0;for(let i=0,j=0;i<target.length;i+=4,j+=3)if(target[i]!==rgb[j]||target[i+1]!==rgb[j+1]||target[i+2]!==rgb[j+2]||target[i+3]!==255)different++;
 need(different===0,'actual inserted graphic output differs from exact current archive',{page,different});
 const protectedRows=verifyOwnerPixels(f,owners,original,target),rows=verifyExactSearchCarrier(p,f.rows,page);return {rows,protectedRows};
}

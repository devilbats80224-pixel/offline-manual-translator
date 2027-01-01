// Exact current photographic source/target archive lane. The native and SOP
// routes remain separate; no archive proves native paint or native Save.
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFDict,PDFRawStream,decodePDFRawStream}from'pdf-lib';
import {getDocument,VerbosityLevel}from'pdfjs-dist/legacy/build/pdf.mjs';
import packs from '../src/public-draft-result-pack.json'with{type:'json'};
import {readRetainedSearchablePage}from'../src/retained-searchable-archive.mjs';
import s1 from '../src/current-photo-source-reading-a1.json'with{type:'json'};
import s2 from '../src/current-photo-source-reading-a1-second.json'with{type:'json'};
import s3 from '../src/current-photo-source-reading-a1-third.json'with{type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}from'../src/reviewed-results-pack.mjs';
import {pngPixels,rgbaDiff,verifyExactSearchCarrier}from'./oxs-current-archive-proof.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of,norm=x=>String(x??'').replace(/\s+/gu,'').normalize('NFC');
const need=(ok,code,details={})=>{if(!ok){const e=Error(code);e.archiveFailure={code,...details};throw e;}};
// Exact document/ordinary lane and independently reviewed page census. The
// source/target expected rows are obtained from the validated source archive,
// not from browser output or the historical provisional figure claims.
const editions=Object.freeze({
 'raster-teos-ordinary':{sha:'5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7',body:[26,24,20,14,33,33,26,27],image:[1,1,1,2,1,1,1,1],search:[26,19,20,16,30,27,26,27],graphic:[0,0,0,2,0,0,0,0],owners:[0,2,1,2,0,0,0,0]},
 'raster-pecvd-ordinary':{sha:'817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc',body:[9,5,15,6],image:[22,19,13,22],search:[31,24,28,28],graphic:[22,19,13,22],owners:[2,2,1,2]},
 'raster-uic-ordinary':{sha:'1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51',body:[15,3,7,12,10,24,1],image:[27,46,97,1,22,4,1],search:[42,49,104,13,32,28,2],graphic:[27,46,97,1,22,4,1],owners:[2,3,8,5,6,4,0]},
 'raster-utah-ordinary':{sha:'f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793',body:[19,37,34,43,26,14,24],image:[1,1,1,1,10,32,8],search:[20,38,35,44,36,46,32],graphic:[1,1,1,1,10,32,8],owners:[5,4,5,0,10,10,5]},
 'raster-yale-ordinary':{sha:'74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c',body:[22,21,24,21,22,16,42,11],image:[1,6,38,4,2,21,7,26],search:[22,27,62,25,24,37,41,37],graphic:[0,6,38,4,2,21,0,26],owners:[2,5,4,9,8,5,10,3]},
 'raster-arizona-ordinary':{sha:'762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3',body:[18,5,37,34,43,26,14,18],image:[1,1,1,1,1,45,77,12],search:[18,5,37,34,43,71,91,30],graphic:[0,0,0,0,0,45,77,12],owners:[1,0,0,1,0,3,2,1]}
});
export function currentCompleteRasterArchiveLane(lane,sha){
 // The exact same independently reviewed source archive is returned by both
 // entry points. The browser still exercises the actual SOP handshake and
 // every current frame/Save separately; legacy figure labels are observations.
 const key=typeof lane==='string'&&lane.endsWith('-sop')?lane.replace(/-sop$/u,'-ordinary'):lane;
 return editions[key]?.sha===sha;
}
const total=a=>a.reduce((n,x)=>n+x,0);
const sources=[...s1.entries,...s2.entries,...s3.entries];
export async function readCurrentCompleteRasterArchive({sha,bytes,pages}){
 const expected=Object.values(editions).find(e=>e.sha===sha),p=packs.find(x=>x.rawSHA===sha);need(expected&&p?.rawBytes===bytes&&p.pages===pages&&pages===expected.image.length,'exact current raster source identity');
 const prior=readEarlyBundledDraft({sha,bytes,recipe:p.recipe});need(prior?.completedFramePages.join(',')===Array.from({length:pages},(_,i)=>i+1).join(','),'all exact current archive frames');
 const frames=[];
 for(let page=1;page<=pages;page++){
  // Current archive reader composes the immutable recovered receipt with
  // independently reviewed local terminology/visible-owner successors.
  // A historical recovered snapshot is not the current target and cannot
  // serve as fallback if a current successor fails validation.
  const q=readRetainedSearchablePage(p,page),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,current:()=>true});
  need(q&&f?.current()&&readVerifiedInstalledVisualArchive(f,{page,body,image})?.current()&&f.saveAuthority===false&&f.paintAuthority===false&&f.automaticStore===false&&f.saveVerified===false&&H(f.before)===q.record.beforeSHA&&H(f.after)===q.record.afterSHA,'independent current archive source/target/physical frame',{page});
  const g=q.record.localGraphicReview,source=sources.find(x=>x.edition===sha&&x.page===page&&H(JSON.stringify(x))===q.record.sourceReviewSHA);
  let owners=[];
  if(g?.schema==='actual-current-source-owned-graphic-notes-v1')owners=g.preservedOwners.map(o=>({kind:'photo',box:o.framePhotoBox,sourceSHA:o.sourcePhotoRGBASHA,afterSHA:o.afterPhotoRGBASHA}));
  else if(g?.schema==='actual-current-source-ui-localization-v1')owners=g.screenOwners.filter(o=>!o.noVisiblePaint).map(o=>({kind:'ui',box:o.sourceFrameBox,sourceSHA:o.sourceFrameRGBA,afterSHA:o.afterFrameRGBA,sourceKeep:o.sourceNontextRGBA,afterKeep:o.afterNontextRGBA,count:o.regionPixelCount,regions:q.record.graphics.filter(r=>r.ownerXref===o.ownerXref&&(o.ownerOperatorIndex===undefined||r.ownerOperatorIndex===o.ownerOperatorIndex)).map(r=>r.boxes[0])}));
  else if(q.record.graphics?.kind==='native-raster-photo-native-caption-overlay'&&source){
   const g=q.record.graphics;
   // Current source proof distinguishes native captions crossing a photo's
   // edge from original equipment pixels. Use the exact source/target text
   // boxes rather than incorrectly demanding all original photo-edge pixels
   // survive even where the original native caption was printed.
   const regions=g.rows.flatMap(r=>[...r.sourceBoxes,...r.targetBoxes]);
   owners=source.objects.map((o,i)=>{const proof=g.owners[i];need(proof.xref===o.xref&&proof.assetSHA===o.rgbaSHA&&proof.rawAssetSHA===o.rawAssetSHA,'exact native caption source owner',{page});return {kind:'native-caption',box:proof.pixelBox,proof,regions};});
  }
  else if(Array.isArray(q.record.photos))owners=q.record.photos.map(o=>({kind:'photo',box:o.interiorPixelBox,sourceSHA:o.sourceCropRGBASHA,afterSHA:o.afterCropRGBASHA}));
  else if(q.record.photoOnly&&source){const [left,bottom,right,top]=f.geometry.viewBox,sx=f.width/(right-left),sy=f.height/(top-bottom);owners=source.objects.filter(o=>!(sha===editions['raster-arizona-ordinary'].sha&&page===4&&o.xref===54&&o.rgbaSHA==='6ba6f7280824441c0407f349dfad35a3e41e8cf21213073c1a0e8c22f40a1ca8'&&o.rawAssetSHA==='ebcc55268003877ac78c8717e4da2733ad85b067d888c9e0785a67def3ac10fe'&&o.disposition==='fully-transparent-source-annotation-asset-no-visible-paint'&&o.opaque===false&&o.nonOpaquePixels===o.width*o.height)).map(o=>({kind:'photo',box:[Math.floor((o.box[0]-left)*sx),Math.floor((top-o.box[3])*sy),Math.ceil((o.box[2]-left)*sx),Math.ceil((top-o.box[1])*sy)]}));}
  const i=page-1;
  need(body.lines.length===expected.body[i]&&image.lines.length===expected.image[i]&&f.graphicRows.length===expected.graphic[i]&&f.rows.length===expected.search[i]&&owners.length===expected.owners[i],'exact current source owner and readable label census',{page,body:body.lines.length,images:image.lines.length,search:f.rows.length,graphic:f.graphicRows.length,owners:owners.length});
  frames.push({f,q,owners});
 }
 return {frames,body:prior.body,images:prior.images,pages,searchRows:total(expected.search),protectedRows:total(expected.owners)};
}
export function verifyCurrentCompleteRasterPairs(actual,expected,kind){
 need(Object.keys(actual).length===expected.length,'archive current reading page count',{kind,expected:expected.length,actual:Object.keys(actual).length});
 let count=0;for(const [i,r]of expected.entries()){const a=actual[i+1];need(a?.source.length===r.lines.length&&a?.target.length===r.result.length,'archive current pair count',{kind,page:i+1,expected:r.lines.length,actual:a?.source?.length??null,actualTarget:a?.target?.length??null});for(let j=0;j<r.lines.length;j++){need(a.source[j]===r.lines[j]&&a.target[j]===r.result[j],'archive exact current reading',{kind,page:i+1,index:j,expectedSourceSHA:H(r.lines[j]),actualSourceSHA:H(a.source[j]??''),expectedTargetSHA:H(r.result[j]),actualTargetSHA:H(a.target[j]??'')});count++;}}
 return count;
}
export function previousImageClaimObservation(actual,claims){
 return {oldClaims:claims.length,obsoleteOrChanged:claims.filter(c=>{const q=actual[c.page];return q?.source.filter((s,i)=>s===c.source&&q.target[i]===c.target).length!==1;}).length};
}
async function verifyPhotoPixels(f,owners){
 const original=await pngPixels(f.before,f.width,f.height),target=await pngPixels(f.after,f.width,f.height);
 for(const o of owners){
  const [x,y,r,b]=o.box,w=r-x,h=b-y;need([x,y,r,b].every(Number.isInteger)&&x>=0&&y>=0&&r<=f.width&&b<=f.height&&w>0&&h>0,'protected owner geometry',{page:f.page});
  const crop=pixels=>{const a=new Uint8Array(w*h*4);for(let j=y;j<b;j++)a.set(pixels.subarray((j*f.width+x)*4,(j*f.width+r)*4),(j-y)*w*4);return a;};
  const a=crop(original),z=crop(target);
  if(o.sourceSHA)need(H(a)===o.sourceSHA&&H(z)===o.afterSHA,'exact source/target owner identity',{page:f.page});
  if(o.kind==='native-caption'){
   const covered=(xx,yy)=>o.regions.some(([l,t,r,b])=>xx>=l&&xx<r&&yy>=t&&yy<b),p=o.proof,[il,it,ir,ib]=p.pixelBox,keep=[[],[]];let changedInside=0;
   for(let yy=y;yy<b;yy++)for(let xx=x;xx<r;xx++){
    const index=(yy*f.width+xx)*4,modified=original.subarray(index,index+4).some((v,j)=>v!==target[index+j]),allowed=covered(xx,yy),inner=xx>=il&&xx<ir&&yy>=it&&yy<ib;
    need(!modified||allowed,'protected native-photo exterior of exact source caption changed',{page:f.page});
    if(inner){if(allowed)changedInside+=Number(modified);else for(const [i,px]of [original,target].entries())keep[i].push(...px.subarray(index,index+4));}
   }
   need(changedInside===p.changedInside&&H(Uint8Array.from(keep[0]))===p.sourceOutsideSHA&&H(Uint8Array.from(keep[1]))===p.targetOutsideSHA&&p.changedOutside===0,'independent native caption mask and preserved original equipment pixels',{page:f.page,changedInside,expectedInside:p.changedInside});
  }else if(o.kind==='photo')need(rgbaDiff(original,target,f.width,o.box)===0,'protected original source photo changed',{page:f.page});
  else{
   const mask=new Uint8Array(w*h);for(const [l,t,rr,bb]of o.regions){need(l>=x&&t>=y&&rr<=r&&bb<=b&&l<rr&&t<bb,'localized exact source label within owner',{page:f.page});for(let j=t-y;j<bb-y;j++)mask.fill(1,j*w+l-x,j*w+rr-x);}
   need(mask.reduce((n,v)=>n+v,0)===o.count,'exact current label region census',{page:f.page});
   for(const [pixels,expected]of [[a,o.sourceKeep],[z,o.afterKeep]]){const keep=new Uint8Array((w*h-o.count)*4);let k=0;for(let n=0;n<mask.length;n++)if(!mask[n]){keep.set(pixels.subarray(n*4,n*4+4),k);k+=4;}need(k===keep.length&&H(keep)===expected,'exact UI nontext/controls preserved',{page:f.page});}
   need(o.sourceKeep===o.afterKeep,'source UI protected nontext changed',{page:f.page});
  }
 }return {original,target};
}
export async function verifyCurrentCompleteRasterMountedFrame(archive,actual,page){
 const {f,owners}=archive.frames[page-1],{original,target}=await verifyPhotoPixels(f,owners);
 for(const [side,expected]of [['before',original],['after',target]]){const pixels=await pngPixels(Buffer.from(actual[side],'base64'),f.width,f.height),changed=rgbaDiff(pixels,expected,f.width);need(changed===0,'actual mounted source/target archive frame changed',{page,side,changed});}
 return {rows:f.rows.length,protectedRows:owners.length};
}
export async function verifyCurrentCompleteRasterOutput(archive,originalBytes,output){
 const pdf=await PDFDocument.load(output,{updateMetadata:false});need(pdf.getPageCount()===archive.pages&&pdf.getTitle()?.includes('視覺草稿')&&pdf.getSubject()?.includes('非原生'),'explicit current visual draft PDF');
 const tasks=[originalBytes,output].map(data=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS}));
 let rows=0,protectedRows=0;try{const [original,doc]=await Promise.all(tasks.map(t=>t.promise));need(original.numPages===archive.pages&&doc.numPages===archive.pages,'independent current page count');
 for(const {f,owners}of archive.frames){
  const page=f.page,p=pdf.getPage(page-1),size=p.getSize(),xs=p.node.Resources().lookup(N('XObject')),src=await original.getPage(page),reopened=await doc.getPage(page);
  need(JSON.stringify([src.view,src.rotate])===JSON.stringify([reopened.view,reopened.rotate])&&size.width===612&&size.height===792&&p.getRotation().angle===0&&xs instanceof PDFDict,'exact independently reopened source geometry',{page});
  const images=xs.entries().map(([,r])=>pdf.context.lookup(r)).filter(x=>x instanceof PDFRawStream&&String(x.dict.get(N('Subtype')))==='/Image');need(images.length===1&&xs.keys().length===1,'one exact retained visible image',{page});
  const im=images[0],w=im.dict.lookup(N('Width')).asNumber(),h=im.dict.lookup(N('Height')).asNumber(),rgb=decodePDFRawStream(im).decode();need(w===f.width&&h===f.height&&rgb.length===w*h*3,'exact embedded RGB geometry',{page});
  const {target}=await verifyPhotoPixels(f,owners);let changed=0;for(let i=0,j=0;i<target.length;i+=4,j+=3)if(target[i]!==rgb[j]||target[i+1]!==rgb[j+1]||target[i+2]!==rgb[j+2]||target[i+3]!==255)changed++;
  need(changed===0,'download RGB differs from independently approved source/target archive',{page,changed});protectedRows+=owners.length;
  rows+=verifyExactSearchCarrier(p,f.rows,page);
  const items=(await reopened.getTextContent()).items.map(x=>x.str??''),joint=norm(items.join(' '));need(f.rows.every(r=>joint.includes(norm(r.translation))),'independent PDF.js missing current searchable target',{page});src.cleanup();reopened.cleanup();
 }
 }finally{await Promise.all(tasks.map(t=>t.destroy()));}
 need(rows===archive.searchRows&&protectedRows===archive.protectedRows,'all current search and protected graphic owners',{rows,protectedRows});return {rows,protectedRows,pages:archive.pages};
}

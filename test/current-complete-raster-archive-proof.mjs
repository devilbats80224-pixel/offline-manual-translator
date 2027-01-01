// Exact current photographic source/target archive lane. The native and SOP
// routes remain separate; no archive proves native paint or native Save.
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFDict,PDFRawStream,decodePDFRawStream}from'pdf-lib';
import {getDocument,VerbosityLevel}from'pdfjs-dist/legacy/build/pdf.mjs';
import packs from '../src/public-draft-result-pack.json'with{type:'json'};
import {readRecoveredReviewedPreviewPage}from'../src/recovered-reviewed-preview.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}from'../src/reviewed-results-pack.mjs';
import {pngPixels,rgbaDiff,verifyExactSearchCarrier}from'./oxs-current-archive-proof.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of,norm=x=>String(x??'').replace(/\s+/gu,'').normalize('NFC');
const need=(ok,code,details={})=>{if(!ok){const e=Error(code);e.archiveFailure={code,...details};throw e;}};
const pecvd='817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc';
export function currentCompleteRasterArchiveLane(lane,sha){return lane==='raster-pecvd-ordinary'&&sha===pecvd;}
export async function readCurrentCompleteRasterArchive({sha,bytes,pages}){
 const p=packs.find(x=>x.rawSHA===sha);need(sha===pecvd&&p?.rawBytes===bytes&&p.pages===pages&&pages===4,'exact current PECVD source identity');
 const prior=readEarlyBundledDraft({sha,bytes,recipe:p.recipe});need(prior?.completedFramePages.join(',')==='1,2,3,4','four exact current archive frames');
 const frames=[];
 for(let page=1;page<=pages;page++){
  const q=readRecoveredReviewedPreviewPage(p,page),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,current:()=>true});
  need(q&&f?.current()&&readVerifiedInstalledVisualArchive(f,{page,body,image})?.current()&&f.saveAuthority===false&&f.paintAuthority===false&&f.automaticStore===false&&f.saveVerified===false&&H(f.before)===q.record.beforeSHA&&H(f.after)===q.record.afterSHA&&q.record.localGraphicReview?.schema==='actual-current-source-owned-graphic-notes-v1','independent current archive source/target/physical frame',{page});
  const owners=q.record.localGraphicReview.preservedOwners,graphics=q.record.graphics;
  need(owners.length===[2,2,1,2][page-1]&&graphics.length===[22,19,13,22][page-1]&&f.graphicRows.length===graphics.length,'exact current source photo and readable label census',{page});
  frames.push({f,q,owners});
 }
 return {frames,body:prior.body,images:prior.images,pages};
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
  const [x,y,r,b]=o.framePhotoBox;need(rgbaDiff(original,target,f.width,o.framePhotoBox)===0,'protected original source photo changed',{page:f.page,ownerXref:o.xref});
  const a=new Uint8Array((r-x)*(b-y)*4);for(let j=y;j<b;j++)a.set(original.subarray((j*f.width+x)*4,(j*f.width+r)*4),(j-y)*(r-x)*4);
  need(H(a)===o.sourcePhotoRGBASHA&&o.sourcePhotoRGBASHA===o.afterPhotoRGBASHA,'exact source photo identity',{page:f.page,ownerXref:o.xref});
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
 need(rows===111&&protectedRows===7,'all current PECVD search and photograph owners',{rows,protectedRows});return {rows,protectedRows,pages:archive.pages};
}

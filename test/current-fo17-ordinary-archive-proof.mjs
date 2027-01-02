// Current exact installed ordinary visual draft only. Native/SOP proof is
// deliberately not replaced by an archive; no production authority minted.
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFDict,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {readRetainedNativeUltraSolvBom} from '../src/supply-labels.mjs';
import {pngPixels,rgbaDiff,verifyExactSearchCarrier} from './oxs-current-archive-proof.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),N=PDFName.of;
const need=(ok,code,detail={})=>{if(!ok){const e=Error(code);e.archiveFailure={code,...detail};throw e;}};
const norm=v=>String(v??'').replace(/\s+/gu,'').normalize('NFC');
const issued=new WeakMap(),edition='da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680';
export function fo17OrdinaryArchiveLane(lane,sha){return lane==='native-bom-foam17-ordinary'&&sha===edition;}
export async function readCurrentFo17OrdinaryArchive({lane,sha,bytes,pages}){
 if(!fo17OrdinaryArchiveLane(lane,sha))return null;
 const pack=packs.find(p=>p.rawSHA===sha);need(pack?.rawBytes===bytes&&pack.pages===pages,'exact Fo17 source identity');const r=readEarlyBundledDraft({sha,bytes,recipe:pack.recipe});
 need(r?.completedFramePages?.length===pages&&pages===4&&r.completedFramePages.every((p,i)=>p===i+1),'all current Fo17 archive pages');const frames=[];
 for(let page=1;page<=pages;page++){
  const q=readRetainedSearchablePage(pack,page),body=r.body[page-1],image=r.images[page-1],f=await readBundledCompletedVisualFrame(r,page,{current:()=>true,body,image}),proof=f&&readVerifiedInstalledVisualArchive(f,{page,body,image});
  need(q&&proof?.current()&&proof.edition===sha&&f.current()&&f.sourceOnly===true&&f.paintAuthority===false&&f.saveAuthority===false&&f.saveVerified===false&&f.automaticStore===false&&H(f.before)===q.record.beforeSHA&&H(f.after)===q.record.afterSHA,'current source-bound Fo17 archive',{page});frames.push({f,q,proof});
 }
 const {f}=frames[0],body=r.body[0],owner=f.bodyRows.filter(v=>v.rowId===24&&v.memberOrdinals?.length===1&&v.memberOrdinals[0]===24&&v.source===body.lines[24]&&v.translation===body.result[24]&&v.boxes.length>0);
 need(owner.length===1&&H(owner[0].source)==='4c80265cde9f094f314ae63d6e4055a2dc495e1ad805c3cb6fc02afeead371fe'&&H(owner[0].translation)==='d04bf82a4ebd79540b8daed0796ce6c4fa60a803666f4029a6cec9916060fa7a'&&readRetainedNativeUltraSolvBom(owner[0].source)===owner[0].translation,'exact Fo17 current source/target owner 24');
 const receipt=Object.freeze({body:r.body,images:r.images,frames:Object.freeze(frames.map(({f})=>f))});issued.set(receipt,{frames,owner:owner[0],pack});return receipt;
}
export function verifyFo17ArchivePairs(archive,actual,kind){
 const a=issued.get(archive);need(a&&a.frames.every(({f,proof})=>f.current()&&proof.current()),'stale archive reading');const rows=kind==='body'?archive.body:kind==='image'?archive.images:null;need(rows&&Object.keys(actual).length===rows.length,'exact current Fo17 reading page count',{kind});let count=0;
 for(const [i,r]of rows.entries()){const p=actual[i+1];need(p?.source.length===r.lines.length&&p?.target.length===r.result.length,'exact current Fo17 reading shape',{kind,page:i+1});for(let j=0;j<r.lines.length;j++){need(p.source[j]===r.lines[j]&&p.target[j]===r.result[j],'exact current Fo17 source/target row',{kind,page:i+1,index:j,expectedSourceSHA:H(r.lines[j]),actualSourceSHA:H(p.source[j]??''),expectedTargetSHA:H(r.result[j]),actualTargetSHA:H(p.target[j]??'')});count++;}}
 return count;
}
function cropSHA(rgba,w,[l,t,r,b]){const h=createHash('sha256');for(let y=t;y<b;y++)h.update(rgba.subarray((y*w+l)*4,(y*w+r)*4));return h.digest('hex');}
function photoProof(f,q,original,target){let count=0;for(const o of q.record.photos){const b=o.interiorPixelBox;need(o.changedPixels===0&&cropSHA(original,f.width,b)===o.sourceCropRGBASHA&&cropSHA(target,f.width,b)===o.afterCropRGBASHA&&rgbaDiff(original,target,f.width,b)===0,'actual exact Fo17 protected photo changed',{page:f.page});count++;}return count;}
export async function verifyFo17OrdinaryMountedFrame(archive,actual){
 const a=issued.get(archive);need(a,'unbranded ordinary archive');const {f,q,proof}=a.frames[0];need(f.current()&&proof.current(),'stale ordinary archive');
 const original=await pngPixels(f.before,f.width,f.height),target=await pngPixels(f.after,f.width,f.height);
 for(const [k,v]of [['before',original],['after',target]]){const pixels=await pngPixels(Buffer.from(actual[k],'base64'),f.width,f.height);need(rgbaDiff(pixels,v,f.width)===0,'actual mounted Fo17 frame differs from authenticated current archive',{page:1,side:k});}
 const n=a.owner.boxes.reduce((m,b)=>m+rgbaDiff(original,target,f.width,b),0);need(n>0,'actual source owner 24 not changed');need(f.current()&&proof.current(),'stale ordinary archive after pixels');return {rows:f.rows.length,protectedRows:photoProof(f,q,original,target),owner24Changed:n};
}
export async function verifyFo17OrdinaryArchiveOutput(archive,output){
 const a=issued.get(archive);need(a&&a.frames.every(({f,proof})=>f.current()&&proof.current()),'stale archive export proof');const pdf=await PDFDocument.load(output,{updateMetadata:false});need(pdf.getPageCount()===a.frames.length&&pdf.getTitle()?.includes('視覺草稿')&&pdf.getSubject()?.includes('非原生'),'explicit ordinary Fo17 visual draft, not native Save');const task=getDocument({data:new Uint8Array(output),verbosity:VerbosityLevel.ERRORS});let rows=0,protectedRows=0;
 try{const doc=await task.promise;need(doc.numPages===a.frames.length,'independent output page count');for(const {f,q,proof}of a.frames){const page=f.page,p=pdf.getPage(page-1),size=p.getSize(),xs=p.node.Resources().lookup(N('XObject'));need(size.width===f.geometry.viewBox[2]-f.geometry.viewBox[0]&&size.height===f.geometry.viewBox[3]-f.geometry.viewBox[1]&&p.getRotation().angle===0&&xs instanceof PDFDict,'exact ordinary output geometry',{page});const images=xs.entries().map(([,r])=>pdf.context.lookup(r)).filter(x=>x instanceof PDFRawStream&&String(x.dict.get(N('Subtype')))==='/Image');need(images.length===1&&xs.keys().length===1,'one exact retained visible image',{page});const im=images[0],w=im.dict.lookup(N('Width')).asNumber(),h=im.dict.lookup(N('Height')).asNumber(),rgb=decodePDFRawStream(im).decode();need(w===f.width&&h===f.height&&rgb.length===w*h*3,'exact embedded RGB geometry',{page});const target=await pngPixels(f.after,w,h),original=await pngPixels(f.before,w,h);let changed=0;for(let i=0,j=0;i<target.length;i+=4,j+=3)if(target[i]!==rgb[j]||target[i+1]!==rgb[j+1]||target[i+2]!==rgb[j+2]||target[i+3]!==255)changed++;need(changed===0,'actual downloadable image changed',{page,changed});protectedRows+=photoProof(f,q,original,target);rows+=verifyExactSearchCarrier(p,f.rows,page);const reopened=await doc.getPage(page),joint=norm((await reopened.getTextContent()).items.map(x=>x.str??'').join(' '));need(f.rows.every(r=>joint.includes(norm(r.translation))),'independent PDF.js current searchable target missing',{page});need(joint===norm(f.rows.map(r=>r.translation.replace(/[\r\n\t]+/gu,' ')).join(' ')),'independent PDF.js exact ordered current targets differ',{page});reopened.cleanup();need(f.current()&&proof.current(),'stale archive export proof',{page});}}
 finally{await task.destroy();}return {rows,protectedRows,pages:a.frames.length};
}

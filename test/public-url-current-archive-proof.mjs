// Ordinary current source-derived archive only. No native/SOP Save authority.
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFDict,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {publicTrailingUrlRows} from '../src/public-trailing-url-host-intent.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {pngPixels,rgbaDiff,verifyExactSearchCarrier} from './oxs-current-archive-proof.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of;
const need=(ok,code)=>{if(!ok){const e=Error(code);e.archiveFailure={code,page:2};throw e;}};
const norm=x=>String(x??'').replace(/\s+/gu,'').normalize('NFC');
const issued=new WeakMap();
function exactAlternative(source,target){
 const m=/^View “How to” instructional videos on (https?:\/\/[^\s]+)$/u.exec(source);
 return !!m&&target==='操作教學影片：'+m[1];
}
export async function readOrdinaryCurrentUrlArchive({sha,bytes,pages,ordinary}){
 if(!ordinary)return null;
 const pack=packs.find(p=>p.rawSHA===sha),known=publicTrailingUrlRows(sha);
 if(!known||pack?.rawBytes!==bytes||pack.pages!==pages)return null;
 const q=readRetainedSearchablePage(pack,2);if(!q)return null;
 const first=known[0],source=q.body.lines[first.rowIndex],target=q.body.result[first.rowIndex];
 if(H(source)!==first.sourceSHA||H(target)===first.targetSHA||!exactAlternative(source,target))return null;
 const a=readEarlyBundledDraft({sha,bytes,recipe:pack.recipe});
 need(a?.completedFramePages.includes(2),'ordinary current URL archive page missing');
 const body=a.body[1],image=a.images[1],f=await readBundledCompletedVisualFrame(a,2,{current:()=>true,body,image});
 const proof=f&&readVerifiedInstalledVisualArchive(f,{page:2,body,image});
 need(proof?.current()&&proof.edition===sha&&f.current()&&f.sourceOnly===true&&f.saveAuthority===false&&f.paintAuthority===false&&f.automaticStore===false&&f.saveVerified===false&&H(f.before)===q.record.beforeSHA&&H(f.after)===q.record.afterSHA,'ordinary authenticated URL archive');
 need(known.every(r=>H(body.lines[r.rowIndex])===r.sourceSHA&&f.bodyRows.filter(v=>v.rowId===r.rowIndex&&v.memberOrdinals?.length===1&&v.source===body.lines[r.rowIndex]&&v.translation===body.result[r.rowIndex]&&v.boxes.length>0).length===1&&(r.kind==='trailing-url-prefix'?exactAlternative(body.lines[r.rowIndex],body.result[r.rowIndex]):H(body.result[r.rowIndex])===r.targetSHA)),'ordinary current URL and companion row proof');
 const receipt=Object.freeze({f,body,image});
 issued.set(receipt,{sha,pages,q,proof,source,target});return receipt;
}
export function acceptCurrentUrlPair({archive,edition,row,source,target,ordinary}){
 const r=publicTrailingUrlRows(edition)?.find(r=>r.rowIndex===row?.rowIndex&&r.kind===row.kind&&r.sourceSHA===row.sourceSHA&&r.targetSHA===row.targetSHA);
 if(!r||typeof source!=='string'||typeof target!=='string'||H(source)!==r.sourceSHA)return false;
 if(H(target)===r.targetSHA)return true;
 const p=issued.get(archive);
 return ordinary===true&&r.kind==='trailing-url-prefix'&&p?.sha===edition&&p.proof.current()&&archive.f.current()&&source===p.source&&target===p.target&&exactAlternative(source,target);
}
async function protectedPhotoProof(archive,original,target){
 const p=issued.get(archive),{f}=archive;need(p?.proof.current()&&f.current(),'current ordinary archive photo receipt');
 for(const photo of p.q.record.photos){
  const b=photo.interiorPixelBox,allowed=photo.localGraphicRects??[];let changed=0,protectedChanged=0;
  for(let y=b[1];y<b[3];y++)for(let x=b[0];x<b[2];x++){
   const i=(y*f.width+x)*4;if(original[i]===target[i]&&original[i+1]===target[i+1]&&original[i+2]===target[i+2]&&original[i+3]===target[i+3])continue;
   changed++;if(!allowed.some(({rect:r})=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3]))protectedChanged++;
  }
  need(changed===photo.changedPixels&&protectedChanged===0,'ordinary actual protected photo exterior changed');
 }
 return p.q.record.photos.length;
}
export async function verifyOrdinaryUrlMountedFrame(archive,actual){
 const p=issued.get(archive),{f}=archive;need(p?.proof.current()&&f.current(),'current ordinary archive mount receipt');
 const original=await pngPixels(f.before,f.width,f.height),target=await pngPixels(f.after,f.width,f.height);
 for(const [side,v] of [['before',original],['after',target]]){const got=await pngPixels(Buffer.from(actual[side],'base64'),f.width,f.height);need(rgbaDiff(got,v,f.width)===0,'actual ordinary URL archive mount identity');}
 return {rows:f.rows.length,protectedRows:await protectedPhotoProof(archive,original,target)};
}
export async function verifyOrdinaryUrlArchiveOutput(archive,output){
 const a=issued.get(archive),{f}=archive;need(a?.proof.current()&&f.current(),'current ordinary archive output receipt');
 const pdf=await PDFDocument.load(output,{updateMetadata:false});need(pdf.getPageCount()===a.pages&&pdf.getTitle()?.includes('視覺草稿')&&pdf.getSubject()?.includes('非原生'),'explicit ordinary visual output');
 const p=pdf.getPage(1),size=p.getSize(),xs=p.node.Resources().lookup(N('XObject'));need(size.width===612&&size.height===792&&p.getRotation().angle===0&&xs instanceof PDFDict,'ordinary archive output geometry');
 const images=xs.entries().map(([,r])=>pdf.context.lookup(r)).filter(x=>x instanceof PDFRawStream&&String(x.dict.get(N('Subtype')))==='/Image');need(images.length===1&&xs.keys().length===1,'ordinary output exact visible image');
 const im=images[0],w=im.dict.lookup(N('Width')).asNumber(),h=im.dict.lookup(N('Height')).asNumber(),rgb=decodePDFRawStream(im).decode();need(w===f.width&&h===f.height&&rgb.length===w*h*3,'ordinary output embedded RGB geometry');
 const target=await pngPixels(f.after,w,h),before=await pngPixels(f.before,w,h);let changed=0;for(let i=0,j=0;i<target.length;i+=4,j+=3)if(target[i]!==rgb[j]||target[i+1]!==rgb[j+1]||target[i+2]!==rgb[j+2]||target[i+3]!==255)changed++;
 need(changed===0,'ordinary output differs from actual current archive');
 const rows=verifyExactSearchCarrier(p,f.rows,2),protectedRows=await protectedPhotoProof(archive,before,target);
 const task=getDocument({data:new Uint8Array(output),verbosity:VerbosityLevel.ERRORS});
 try{const doc=await task.promise;need(doc.numPages===a.pages,'ordinary independent page count');const page=await doc.getPage(2),items=(await page.getTextContent()).items.map(x=>x.str??''),joint=norm(items.join(' '));need(f.rows.every(r=>joint.includes(norm(r.translation))),'ordinary independent searchable target absent');need(!joint.includes(norm(a.source)),'ordinary original replaced URL instruction searchable');const literal=a.source.match(/https?:\/\/[^\s]+$/u)[0];need(joint.split(literal).length===2&&joint.includes(norm(a.target)),'ordinary exact literal URL current search');page.cleanup();}finally{await task.destroy();}
 return {rows,protectedRows};
}

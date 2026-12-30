import {repairNotes} from './region-repair.mjs';
import {readRetainedReadingCoverage} from './retained-reading-alignment.mjs';
import {readPublicImageOcrObservations} from './public-image-ocr-observations.mjs';
import {checkedImageReview,maxOcrPlacementCandidates} from './image-review.mjs';
const decoder=new TextDecoder();
export const schema='paperflow-workspace-v1';
export const fileLimit=60*1024*1024;
export const workspaceLimit=125*1024*1024;
// Queue capacity is independent of active workers; the same structural bound
// covers the complete installed 51-document corpus and one-file imports.
export const workspaceEntriesLimit=64;
const entriesLimit=workspaceEntriesLimit;
// Bounded internal receipt diagnostics. No source, target, filename or
// exception text is included in the closed diagnostic returned to UI tests.
const receiptDiagnostics=new WeakMap();
function tagReceiptError(error,fields){try{receiptDiagnostics.set(error,{...receiptDiagnostics.get(error),...fields});}catch{}return error;}
const receiptErrorCodes=new Map([
 ['工作快照的內容不符或超出限制。','text-limit'],['工作快照的段落格式不符。','sections'],
 ['快照內的翻譯段落對不上。','section-shape'],['圖說錨點格式不符。','image-anchor'],
 ['快照的圖片文字位置不符。','image-boxes'],['快照的未翻段落標記不符。','unresolved'],
 ['快照的公開圖字閱讀來源不符。','public-image-source'],['快照的原生標籤閱讀格式不符。','native-label'],
 ['快照的原生操作句閱讀格式不符。','native-step'],['快照的未確認圖字辨識觀察不符。','image-observation'],
 ['快照內的閱讀來源不符。','retained-reading'],['快照內的圖片辨識狀態不符。','image-review'],
 ['工作快照可存 1 至 64 份。','job-count'],['文件超過快照的每檔上限。','file-size'],['快照超過 125 MB，請分批儲存。','workspace-size']
]);
export function workspaceReceiptFailure(error){
 const d=receiptDiagnostics.get(error)??{},bounded=(n,max)=>Number.isSafeInteger(n)&&n>=1&&n<=max?n:null;
 return {code:receiptErrorCodes.get(error?.message)??'unknown',area:['body','image'].includes(d.area)?d.area:'unknown',page:bounded(d.page,6000),job:bounded(d.job,entriesLimit)};
}

function clean(z,max=500_000){
  if(typeof z!=='string'||z.length>max)throw Error('工作快照的內容不符或超出限制。');
  return z;
}
export function workspaceName(s){return clean(s,255).replace(/[<>:"/\\|?*\x00-\x1f]/gu,'_');}
const sectionPattern=['label','lines','result','review','caution','imageAnchor','unresolved','labelBoxes','imageReview','publicImageSourceReadings','publicImageOcrObservations','nativeLabelReadings','nativeStepReadings'];
export function readReceipt(sections){
  if(!Array.isArray(sections)||sections.length>6000)throw Error('工作快照的段落格式不符。');
  return sections.map((q,i)=>{try{
    if(!q||Object.keys(q).some(k=>!sectionPattern.includes(k))||!Array.isArray(q.lines)||!Array.isArray(q.result)||q.lines.length!==q.result.length||q.result.length>8000)throw Error('快照內的翻譯段落對不上。');
    if(q.imageAnchor&&(!Array.isArray(q.imageAnchor)||q.imageAnchor.length!==4||!q.imageAnchor.every(x=>Number.isFinite(x)&&Math.abs(x)<1e6)))throw Error('圖說錨點格式不符。');
    const coord=b=>Array.isArray(b)&&b.length===4&&b.every(x=>Number.isFinite(x)&&Math.abs(x)<1e6)&&b[2]>b[0]&&b[3]>b[1];
    if(q.labelBoxes!==undefined&&(!Array.isArray(q.labelBoxes)||q.labelBoxes.length>maxOcrPlacementCandidates||!q.labelBoxes.every(a=>
      a&&Object.keys(a).length===3&&Number.isSafeInteger(a.i)&&a.i>=0&&a.i<q.lines.length&&coord(a.box)&&coord(a.figure))||
      new Set(q.labelBoxes.map(a=>a.i)).size!==q.labelBoxes.length))throw Error('快照的圖片文字位置不符。');
    if(q.unresolved!==undefined&&(!Array.isArray(q.unresolved)||q.unresolved.length!==q.lines.length||!q.unresolved.every(x=>typeof x==='boolean')))throw Error('快照的未翻段落標記不符。');
    if(q.publicImageSourceReadings!==undefined&&(!Array.isArray(q.publicImageSourceReadings)||q.publicImageSourceReadings.length>q.lines.length||!q.publicImageSourceReadings.every(a=>a&&Object.keys(a).length===3&&Number.isSafeInteger(a.i)&&a.i>=0&&a.i<q.lines.length&&/^[a-f0-9]{64}$/.test(a.owner??'')&&coord(a.box)&&!q.labelBoxes?.some(b=>b.i===a.i))||new Set(q.publicImageSourceReadings.map(a=>a.i)).size!==q.publicImageSourceReadings.length))throw Error('快照的公開圖字閱讀來源不符。');
    if(q.nativeLabelReadings!==undefined&&(!Array.isArray(q.nativeLabelReadings)||q.nativeLabelReadings.length>q.lines.length||!q.nativeLabelReadings.every(i=>Number.isSafeInteger(i)&&i>=0&&i<q.lines.length)||new Set(q.nativeLabelReadings).size!==q.nativeLabelReadings.length))throw Error("快照的原生標籤閱讀格式不符。");
    if(q.nativeStepReadings!==undefined&&(!Array.isArray(q.nativeStepReadings)||q.nativeStepReadings.length>q.lines.length||!Array.from(q.nativeStepReadings).every(i=>Number.isSafeInteger(i)&&i>0&&i<q.lines.length&&!q.nativeLabelReadings?.includes(i))||new Set(q.nativeStepReadings).size!==q.nativeStepReadings.length))throw Error('快照的原生操作句閱讀格式不符。');
    const observations=readPublicImageOcrObservations(q);
    if(observations===null)throw Error('快照的未確認圖字辨識觀察不符。');
    return {label:clean(q.label,512),lines:q.lines.map(x=>clean(x)),result:q.result.map(x=>clean(x)),review:!!q.review,caution:!!q.caution,...(q.nativeLabelReadings?{nativeLabelReadings:q.nativeLabelReadings.slice()}:{}),...(q.nativeStepReadings?{nativeStepReadings:q.nativeStepReadings.slice()}:{}),...(q.imageAnchor?{imageAnchor:q.imageAnchor}:{}),...(q.unresolved?{unresolved:q.unresolved}:{}),...(q.labelBoxes?{labelBoxes:q.labelBoxes}:{}),...(q.publicImageSourceReadings?{publicImageSourceReadings:q.publicImageSourceReadings.map(x=>({i:x.i,owner:x.owner,box:x.box.slice()}))}:{}),...(observations.length?{publicImageOcrObservations:[...observations]}:{}),...(q.imageReview===undefined?{}:{imageReview:checkedImageReview(q.imageReview)})};
  }catch(error){throw tagReceiptError(error,{page:i+1});}});
}
// Live exact retained source-only reading coverage is a transient marker,
 // not a workspace/cache field. Keep its actual text and unresolved flags;
 // strict incoming receipts continue rejecting any serialized authority.
 export function exportBodyReceipt(sections){
  if(!Array.isArray(sections))return readReceipt(sections);
  const metadata=sections.flatMap((row,i)=>row&&Object.hasOwn(row,'retainedReadingAlignment')?[{meta:row.retainedReadingAlignment,page:i+1}]:[]);
  if(metadata.length){
   const edition=metadata[0].meta?.edition,keys=['schema','edition','page','groups'],groupKeys=['indices','sourceSHA','targetSHA','kind','needsReview'];
   const valid=metadata.every(({meta,page})=>meta&&Object.keys(meta).length===keys.length&&keys.every(k=>Object.hasOwn(meta,k))&&meta.schema==='retained-source-only-reading-coverage-v1'&&meta.edition===edition&&/^[a-f0-9]{64}$/u.test(edition)&&meta.page===page&&Array.isArray(meta.groups)&&meta.groups.length>0&&meta.groups.every(g=>g&&Object.keys(g).length===groupKeys.length&&groupKeys.every(k=>Object.hasOwn(g,k))&&Array.isArray(g.indices)&&g.indices.length>0));
   if(!valid)throw Error('快照內的閱讀來源不符。');
   const result=readRetainedReadingCoverage({edition,body:sections});
   if(result.groups!==metadata.reduce((sum,{meta})=>sum+meta.groups.length,0)||result.members!==metadata.reduce((sum,{meta})=>sum+meta.groups.reduce((n,g)=>n+g.indices.length,0),0))throw Error('快照內的閱讀來源不符。');
  }
  return readReceipt(sections.map(row=>{if(!row||!Object.hasOwn(row,'retainedReadingAlignment'))return row;const {retainedReadingAlignment,...receipt}=row;return receipt;}));
 }
// Live image recognition may carry transient paint permission. Export only
// the reading and anchor, never that permission. Untrusted receipt readers
// retain the strict allowed-field validation above.
export function exportImageReceipt(sections){
 if(!Array.isArray(sections))return readReceipt(sections);
 return readReceipt(sections.map(q=>{
  if(!q||!Object.hasOwn(q,'verifiedWordmark'))return q;
  if(typeof q.verifiedWordmark!=='boolean'||!Array.isArray(q.imageAnchor)||q.imageAnchor.length!==4||!Array.from(q.imageAnchor).every(v=>Number.isFinite(v)&&Math.abs(v)<1e6))throw Error('圖說錨點格式不符。');
  const {verifiedWordmark,...receipt}=q;
  return receipt;
 }));
}
// Length-prefixed JSON followed by original-file bytes, no base64 memory overhead.
export async function makeWorkspace(jobs, glossary, preset){
  if(!jobs.length||jobs.length>entriesLimit)throw Error('工作快照可存 1 至 64 份。');
  const header={schema,preset,glossary:clean(glossary,85000),jobs:jobs.map((j,i)=>{
    if(!j.file||j.file.size>fileLimit)throw Error('文件超過快照的每檔上限。');
    const receipt=(area,read)=>{try{return read();}catch(error){throw tagReceiptError(error,{area,job:i+1});}};
    return {name:workspaceName(j.file.name),bytes:j.file.size,mime:j.file.type,sections:receipt('body',()=>exportBodyReceipt(j.sections)),glossary:clean(j.glossary??'',85000),imageSections:receipt('image',()=>exportImageReceipt(j.imageSections??[])),imageGlossary:clean(j.imageGlossary??'',85000),repairs:repairNotes(j.repairs??[])};
  })};
  const bytes=new TextEncoder().encode(JSON.stringify(header));
  const totals=jobs.reduce((a,b)=>a+b.file.size,bytes.length+4);
  if(totals>workspaceLimit||bytes.length>32*1024*1024)throw Error('快照超過 125 MB，請分批儲存。');
  const size=new Uint8Array(4);new DataView(size.buffer).setUint32(0,bytes.length,false);
  return new Blob([size,bytes,...jobs.map(j=>j.file)],{type:'application/octet-stream'});
}
export async function readWorkspace(f){
  if(!f||f.size>workspaceLimit||f.size<5)throw Error('不是支援的快照。');
  const n=new DataView(await f.slice(0,4).arrayBuffer()).getUint32(0,false);
  if(!n||n>32*1024*1024||n+4>=f.size)throw Error('快照檔頭不完整。');
  const h=JSON.parse(decoder.decode(await f.slice(4,4+n).arrayBuffer()));
  if(h?.schema!==schema||!Array.isArray(h.jobs)||!h.jobs.length||h.jobs.length>entriesLimit)throw Error('快照格式不支援。');
  let offset=4+n;
  const jobs=h.jobs.map(j=>{
    const size=j.bytes;
    if(!Number.isSafeInteger(size)||size<1||size>fileLimit||size+offset>f.size)throw Error('快照內的文件長度不符。');
    const name=workspaceName(j.name);
    const file=new File([f.slice(offset,offset+size)],name,{type:typeof j.mime==='string'?j.mime:''});offset+=size;
    return {file,sections:readReceipt(j.sections),glossary:clean(j.glossary??'',85000),imageSections:readReceipt(j.imageSections??[]),imageGlossary:clean(j.imageGlossary??'',85000),repairs:repairNotes(j.repairs??[])};
  });
  if(offset!==f.size)throw Error('快照有未辨識的尾端資料。');
  return {jobs,glossary:clean(h.glossary,85000),preset:['auto','litho'].includes(h.preset)?h.preset:'fab'};
}

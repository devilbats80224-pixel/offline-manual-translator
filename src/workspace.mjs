import {repairNotes} from './region-repair.mjs';
import {readRetainedReadingCoverage} from './retained-reading-alignment.mjs';
import {readPublicImageOcrObservations} from './public-image-ocr-observations.mjs';
import {checkedImageReview} from './image-review.mjs';
const decoder=new TextDecoder();
export const schema='paperflow-workspace-v1';
// The v1 transport has one unsigned 32-bit header length, followed by
// actual file bytes. The queue has no fixed count or byte budget.
export const workspaceHeaderLimit=0xffffffff;
const validSize=n=>Number.isSafeInteger(n)&&n>0;
// Bounded internal receipt diagnostics. No source, target, filename or
// exception text is included in the closed diagnostic returned to UI tests.
const receiptDiagnostics=new WeakMap();
function tagReceiptError(error,fields){try{receiptDiagnostics.set(error,{...receiptDiagnostics.get(error),...fields});}catch{}return error;}
const receiptErrorCodes=new Map([
 ['工作快照的內容格式不符。','text-limit'],['工作快照的段落格式不符。','sections'],
 ['快照內的翻譯段落對不上。','section-shape'],['圖說錨點格式不符。','image-anchor'],
 ['快照的圖片文字位置不符。','image-boxes'],['快照的未翻段落標記不符。','unresolved'],
 ['快照的公開圖字閱讀來源不符。','public-image-source'],['快照的原生標籤閱讀格式不符。','native-label'],
 ['快照的原生操作句閱讀格式不符。','native-step'],['快照的未確認圖字辨識觀察不符。','image-observation'],
 ['快照內的閱讀來源不符。','retained-reading'],['快照內的圖片辨識狀態不符。','image-review'],
 ['工作快照至少需包含一份文件。','job-count'],['快照內的文件長度不符。','file-size'],['快照檔頭超出 v1 格式可表示的長度。','workspace-size'],['快照檔案長度無法精確表示。','workspace-size']
]);
export function workspaceReceiptFailure(error){
 const d=receiptDiagnostics.get(error)??{},bounded=n=>Number.isSafeInteger(n)&&n>=1?n:null;
 return {code:receiptErrorCodes.get(error?.message)??'unknown',area:['body','image'].includes(d.area)?d.area:'unknown',page:bounded(d.page),job:bounded(d.job)};
}

function clean(z){
  if(typeof z!=='string')throw Error('工作快照的內容格式不符。');
  return z;
}
export function workspaceName(s){return clean(s).replace(/[<>:"/\\|?*\x00-\x1f]/gu,'_');}
const sectionPattern=['label','lines','result','review','caution','imageAnchor','unresolved','labelBoxes','imageReview','publicImageSourceReadings','publicImageOcrObservations','nativeLabelReadings','nativeStepReadings'];
export function readReceipt(sections){
  if(!Array.isArray(sections))throw Error('工作快照的段落格式不符。');
  return sections.map((q,i)=>{try{
    if(!q||Object.keys(q).some(k=>!sectionPattern.includes(k))||!Array.isArray(q.lines)||!Array.isArray(q.result)||q.lines.length!==q.result.length)throw Error('快照內的翻譯段落對不上。');
    if(q.imageAnchor&&(!Array.isArray(q.imageAnchor)||q.imageAnchor.length!==4||!q.imageAnchor.every(x=>Number.isFinite(x))))throw Error('圖說錨點格式不符。');
    const coord=b=>Array.isArray(b)&&b.length===4&&b.every(x=>Number.isFinite(x))&&b[2]>b[0]&&b[3]>b[1];
    if(q.labelBoxes!==undefined&&(!Array.isArray(q.labelBoxes)||q.labelBoxes.length>q.lines.length||!q.labelBoxes.every(a=>
      a&&Object.keys(a).length===3&&Number.isSafeInteger(a.i)&&a.i>=0&&a.i<q.lines.length&&coord(a.box)&&coord(a.figure))||
      new Set(q.labelBoxes.map(a=>a.i)).size!==q.labelBoxes.length))throw Error('快照的圖片文字位置不符。');
    if(q.unresolved!==undefined&&(!Array.isArray(q.unresolved)||q.unresolved.length!==q.lines.length||!q.unresolved.every(x=>typeof x==='boolean')))throw Error('快照的未翻段落標記不符。');
    if(q.publicImageSourceReadings!==undefined&&(!Array.isArray(q.publicImageSourceReadings)||q.publicImageSourceReadings.length>q.lines.length||!q.publicImageSourceReadings.every(a=>a&&Object.keys(a).length===3&&Number.isSafeInteger(a.i)&&a.i>=0&&a.i<q.lines.length&&/^[a-f0-9]{64}$/.test(a.owner??'')&&coord(a.box)&&!q.labelBoxes?.some(b=>b.i===a.i))||new Set(q.publicImageSourceReadings.map(a=>a.i)).size!==q.publicImageSourceReadings.length))throw Error('快照的公開圖字閱讀來源不符。');
    if(q.nativeLabelReadings!==undefined&&(!Array.isArray(q.nativeLabelReadings)||q.nativeLabelReadings.length>q.lines.length||!q.nativeLabelReadings.every(i=>Number.isSafeInteger(i)&&i>=0&&i<q.lines.length)||new Set(q.nativeLabelReadings).size!==q.nativeLabelReadings.length))throw Error("快照的原生標籤閱讀格式不符。");
    if(q.nativeStepReadings!==undefined&&(!Array.isArray(q.nativeStepReadings)||q.nativeStepReadings.length>q.lines.length||!Array.from(q.nativeStepReadings).every(i=>Number.isSafeInteger(i)&&i>0&&i<q.lines.length&&!q.nativeLabelReadings?.includes(i))||new Set(q.nativeStepReadings).size!==q.nativeStepReadings.length))throw Error('快照的原生操作句閱讀格式不符。');
    const observations=readPublicImageOcrObservations(q);
    if(observations===null)throw Error('快照的未確認圖字辨識觀察不符。');
    return {label:clean(q.label),lines:q.lines.map(x=>clean(x)),result:q.result.map(x=>clean(x)),review:!!q.review,caution:!!q.caution,...(q.nativeLabelReadings?{nativeLabelReadings:q.nativeLabelReadings.slice()}:{}),...(q.nativeStepReadings?{nativeStepReadings:q.nativeStepReadings.slice()}:{}),...(q.imageAnchor?{imageAnchor:q.imageAnchor}:{}),...(q.unresolved?{unresolved:q.unresolved}:{}),...(q.labelBoxes?{labelBoxes:q.labelBoxes}:{}),...(q.publicImageSourceReadings?{publicImageSourceReadings:q.publicImageSourceReadings.map(x=>({i:x.i,owner:x.owner,box:x.box.slice()}))}:{}),...(observations.length?{publicImageOcrObservations:[...observations]}:{}),...(q.imageReview===undefined?{}:{imageReview:checkedImageReview(q.imageReview)})};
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
  if(typeof q.verifiedWordmark!=='boolean'||!Array.isArray(q.imageAnchor)||q.imageAnchor.length!==4||!Array.from(q.imageAnchor).every(v=>Number.isFinite(v)))throw Error('圖說錨點格式不符。');
  const {verifiedWordmark,...receipt}=q;
  return receipt;
 }));
}
// Length-prefixed JSON followed by original-file bytes, no base64 memory overhead.
export async function makeWorkspace(jobs, glossary, preset){
  if(!Array.isArray(jobs)||!jobs.length)throw Error('工作快照至少需包含一份文件。');
  const header={schema,preset,glossary:clean(glossary),jobs:jobs.map((j,i)=>{
    if(!(j.file instanceof Blob)||!validSize(j.file.size))throw Error('快照內的文件長度不符。');
    const receipt=(area,read)=>{try{return read();}catch(error){throw tagReceiptError(error,{area,job:i+1});}};
    return {name:workspaceName(j.file.name),bytes:j.file.size,mime:j.file.type,sections:receipt('body',()=>exportBodyReceipt(j.sections)),glossary:clean(j.glossary??''),imageSections:receipt('image',()=>exportImageReceipt(j.imageSections??[])),imageGlossary:clean(j.imageGlossary??''),repairs:repairNotes(j.repairs??[],j.doc?.sections?.length??j.earlyDraft?.prior?.body?.length)};
  })};
  const bytes=new TextEncoder().encode(JSON.stringify(header));
  if(!validSize(bytes.length)||bytes.length>workspaceHeaderLimit)throw Error('快照檔頭超出 v1 格式可表示的長度。');
  let total=4+bytes.length;for(const j of jobs){if(j.file.size>Number.MAX_SAFE_INTEGER-total)throw Error('快照檔案長度無法精確表示。');total+=j.file.size;}
  const size=new Uint8Array(4);new DataView(size.buffer).setUint32(0,bytes.length,false);
  const blob=new Blob([size,bytes,...jobs.map(j=>j.file)],{type:'application/octet-stream'});if(blob.size!==total)throw Error('快照檔案長度無法精確表示。');return blob;
}
export async function readWorkspace(f){
  if(!(f instanceof Blob)||!validSize(f.size)||f.size<5)throw Error('不是支援的快照。');
  const n=new DataView(await f.slice(0,4).arrayBuffer()).getUint32(0,false);
  if(!n||n>=f.size-4)throw Error('快照檔頭不完整。');
  const h=JSON.parse(decoder.decode(await f.slice(4,4+n).arrayBuffer()));
  if(h?.schema!==schema||!Array.isArray(h.jobs)||!h.jobs.length)throw Error('快照格式不支援。');
  let offset=4+n;
  const jobs=h.jobs.map(j=>{
    const size=j.bytes;
    if(!validSize(size)||size>f.size-offset)throw Error('快照內的文件長度不符。');
    const name=workspaceName(j.name);
    const file=new File([f.slice(offset,offset+size)],name,{type:typeof j.mime==='string'?j.mime:''});offset+=size;
    return {file,sections:readReceipt(j.sections),glossary:clean(j.glossary??''),imageSections:readReceipt(j.imageSections??[]),imageGlossary:clean(j.imageGlossary??''),repairs:repairNotes(j.repairs??[])};
  });
  if(offset!==f.size)throw Error('快照有未辨識的尾端資料。');
  return {jobs,glossary:clean(h.glossary),preset:['auto','litho'].includes(h.preset)?h.preset:'fab'};
}

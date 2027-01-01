// Exact source-bound reading-only candidates. The original PDF/native line
// and distinct prior visual-source observation were compared; no placement,
// automatic learning, cached reading or standalone sentence authority.
const edition='1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122';
const rows=Object.freeze([{"page":3,"unitCount":12,"unitIndex":3,"boxIndex":0,"pageSHA":"051322c908ea75d42080a8ce29a69d65534f4627e9ad78e50726d0b43913df92","unitSHA":"a2b9c05328618bc53cf85d326b7f2bb249bb63c293a603c67d0b4c94a648f592","box":[58.56,722.4,495.02540555605805,11.04],"originalVisualBox":[57.51880611222273,718.3255814057278,495.81201171875,12.662790679931554],"sourceSHA":"9c6af228bba384031c95dac777856d69d453e292af2b7414b7c95d41f2b8f452","targetSHA":"4d6248cea1a6f8211e672a65f98ac1444bafc0bde48ccbaf37eaa518964ee29f","target":"依照正確程序及安全準則，為 TEL Lithius Cleantrack 做好","role":"forward-complement"},{"page":4,"unitCount":15,"unitIndex":5,"boxIndex":1,"pageSHA":"c913e214d676c71bdeb020aae5d888f63990fdd7a4964f81c83ad670b9a82224","unitSHA":"3f6ec757b52b5be4c9aebba959516eedd093ba3b85f32f23e55e1b731cd49043","box":[117.12,684,436.4909524000001,11.04],"originalVisualBox":[116.18798272423628,680.3372094378249,438.293212890625,12.662790679931554],"sourceSHA":"003a6d8cc7b9980c87104cc8d7d9c9c337bfbbe96da6544b0a8fa5e70ae9e6e7","targetSHA":"cabed03b66534225e2957941b1c819d5160e403d3a987f7671feb6befd749d43","target":"Cleantrack Coater 各處，依由上而下、由後向前的方式進行。","role":"backward-complement"},{"page":16,"unitCount":13,"unitIndex":8,"boxIndex":0,"pageSHA":"7ee7d232cfbb83099eee965c7c208a3996ac217fbf8d6850e033a8581fca7e16","unitSHA":"8c75f43d18b5c9e075ad35f7d51c7efffdad98ff541579358006a28e53098593","box":[67.44,269.28,476.923330909596,11.04],"originalVisualBox":[67.87219232444367,265.91860462596634,476.255615234375,11.681395339965807],"sourceSHA":"e2a11fa1f402e7aa63d110dd9c0e27dac5c1478ebcaf6487c33e27dae6565194","targetSHA":"12334620a27f0c80ac01900dce7dc90ac6267aeee6da8dc1b1d3bf5dc33c638c","target":"定期保養期間，TEL Lithius Cleantrack 的外部容易","role":"forward-complement"}].map(r=>Object.freeze({...r,box:Object.freeze(r.box),originalVisualBox:Object.freeze(r.originalVisualBox)})));
const claims=new Map(rows.map(r=>[r.page,r]));
const H=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('');
const own=(x,k)=>{const q=x&&Object.getOwnPropertyDescriptor(x,k);return q&&Object.hasOwn(q,'value')?q.value:undefined;};
const finite4=x=>Array.isArray(x)&&x.length===4&&x.every(Number.isFinite);
const rect=x=>finite4(x)&&x[2]>x[0]&&x[3]>x[1];
const xywh=x=>finite4(x)&&x[2]>0&&x[3]>0?[x[0],x[1],x[0]+x[2],x[1]+x[3]]:null;
const centerY=r=>(r[1]+r[3])/2;
const area=r=>(r[2]-r[0])*(r[3]-r[1]);
const overlap=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
const dataBox=b=>['x','y','w','h'].map(k=>own(b,k));
const exactBox=(a,b)=>finite4(a)&&finite4(b)&&a.every((v,i)=>Math.abs(v-b[i])<=1e-5);
const dataText=u=>typeof own(u,'orig')==='string'&&own(u,'orig')===own(u,'text')?own(u,'orig'):null;
export const mayReviewNativeOcrPage=page=>claims.has(page);
export const hasReviewedNativeOcrPage=(digest,page,rotation)=>digest===edition&&rotation===0&&claims.has(page);
function reviewedNativeOcrScopeAt(digest,page,rotation){return hasReviewedNativeOcrPage(digest,page,rotation)?claims.get(page):null;}
// This pure predicate is only a source/geometry admissibility check. It
// must never authorize a target without a live original scan witness.
export async function verifyReviewedNativeOcrGeometry({digest,page,rotation,section,labels,label,pdfRect}={}){
 try{
  const c=reviewedNativeOcrScopeAt(digest,page,rotation),units=own(section,'units'),text=own(label,'text'),confidence=own(label,'confidence');
  if(!c||own(section,'p')!==page||own(section,'view')?.rotation!==rotation||!Array.isArray(units)||units.length!==c.unitCount||!Array.isArray(labels)||labels.filter(x=>x===label).length!==1||
    own(label,'kind')!=='label'||typeof text!=='string'||!Number.isFinite(confidence)||confidence<65||confidence>100||!rect(pdfRect))return null;
  if(labels.filter(x=>own(x,'text')===text).length!==1)return null;
  const originals=units.map(dataText);if(originals.some(s=>s===null)||await H(JSON.stringify(originals))!==c.pageSHA)return null;
  const owner=units[c.unitIndex],boxes=own(owner,'boxes'),box=boxes?.[c.boxIndex];
  if(await H(originals[c.unitIndex])!==c.unitSHA||!Array.isArray(boxes)||dataText(box)!==text||await H(text)!==c.sourceSHA||!exactBox(dataBox(box),c.box))return null;
  const visual=xywh(c.originalVisualBox),native=xywh(c.box);
  if(!rect(visual)||!rect(native)||overlap(pdfRect,visual)<.7*Math.min(area(pdfRect),area(visual))||
    Math.abs(centerY(pdfRect)-centerY(visual))>3||Math.abs(pdfRect[0]-visual[0])>5||Math.abs(pdfRect[2]-visual[2])>5||
    area(pdfRect)<.55*area(visual)||area(pdfRect)>1.6*area(visual))return null;
  let exact=0;
  for(const u of units){
   const bs=own(u,'boxes');if(!Array.isArray(bs))return null;
   for(const b of bs){
    if(dataText(b)===null)return null;
    const bounds=xywh(dataBox(b));if(!rect(bounds))return null;
    if(dataText(b)===text){exact++;if(b!==box)return null;}
    if(b!==box&&overlap(bounds,pdfRect)>=.55*area(pdfRect))return null;
   }
  }
  if(exact!==1||await H(c.target)!==c.targetSHA)return null;
  // Do not leak the original row or grant reading authority. The caller
  // still requires a fresh live original rendered ROI, exact label object
  // and current document/section/revision. No cached or geometry-only read.
  return Object.freeze({sourceSHA:c.sourceSHA,targetSHA:c.targetSHA,sourceOnly:true,requiresLiveOriginal:true,paintAuthority:false,automaticStore:false});
 }catch{return null;}
}

// The original scan (layout's live rendered source canvas, not a preview,
// saved screenshot, caller-supplied hash or cache) owns these ephemeral
// witnesses. They are never serialized, authorize no geometry/paint and
// expire on source/label/section drift. Reading caller must also prove its
// live document and revision before consuming.
const liveReadings=new WeakMap(),issuedLabels=new WeakSet(),readingReceipts=new WeakMap();
const nativeGraph=section=>JSON.stringify(section.units.map(u=>[u.orig,u.text,u.boxes.map(b=>[b.orig,b.text,b.x,b.y,b.w,b.h])]));
const nativeRefs=section=>section.units.map(u=>[u,u.boxes,...u.boxes]);
const sameNativeRefs=(section,refs)=>refs.length===section.units.length&&refs.every((a,i)=>a[0]===section.units[i]&&a[1]===section.units[i].boxes&&a.length===a[1].length+2&&a.slice(2).every((b,k)=>b===a[1][k]));
const labelGraph=labels=>JSON.stringify(labels.map(x=>[x.text,x.kind,x.confidence,x.rect,x.box,x.figure,x.readingOnly]));
const observedCrop=async(canvas,r)=>{
 const x=Math.floor(r.x),y=Math.floor(r.y),right=Math.ceil(r.x+r.w),bottom=Math.ceil(r.y+r.h);
 const w=right-x,h=bottom-y;if(![x,y,right,bottom].every(Number.isSafeInteger)||x<0||y<0||right>canvas.width||bottom>canvas.height||w<=0||h<=0||!Number.isSafeInteger(w*h*4))return null;
 const pixels=canvas.getContext('2d',{willReadFrequently:true})?.getImageData(x,y,w,h)?.data;
 if(!(pixels instanceof Uint8ClampedArray)||pixels.length!==w*h*4)return null;
 let dark=0,light=0;
 for(let i=0;i<pixels.length;i+=4){
  if(pixels[i+3]!==255)return null;
  const lo=Math.min(pixels[i],pixels[i+1],pixels[i+2]);
  if(lo<180)dark++;else if(lo>235)light++;
 }
 if(dark<8||light<8)return null;
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels)),v=>v.toString(16).padStart(2,'0')).join('');
};
export async function observeOriginalNativeOcrReadings({digest,page,rotation,section,labels,canvas,view,current}={}){
 try{
  const c=reviewedNativeOcrScopeAt(digest,page,rotation);
  if(!c||typeof current!=='function'||!current()||!Array.isArray(labels)||!canvas||view?.rotation!==rotation||
    canvas.width!==Math.ceil(view.width)||canvas.height!==Math.ceil(view.height)||typeof view.convertToPdfPoint!=='function')return 0;
  const graph=nativeGraph(section),unitsRef=section.units,unitRefs=nativeRefs(section),readingGraph=labelGraph(labels),refs=labels.slice(),source=section.units[c.unitIndex]?.boxes?.[c.boxIndex]?.orig;
  const stable=()=>current()&&section.units===unitsRef&&sameNativeRefs(section,unitRefs)&&graph===nativeGraph(section)&&readingGraph===labelGraph(labels)&&refs.length===labels.length&&refs.every((x,i)=>x===labels[i]);
  let count=0;
  for(const label of labels){
   if(label.text!==source||issuedLabels.has(label))continue;
   const r=label.rect;
   if(!r||![r.x,r.y,r.w,r.h].every(Number.isFinite)||r.w<=0||r.h<=0)continue;
   const a=view.convertToPdfPoint(r.x,r.y+r.h),b=view.convertToPdfPoint(r.x+r.w,r.y);
   const pdfRect=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];
   const verified=await verifyReviewedNativeOcrGeometry({digest,page,rotation,section,labels,label,pdfRect});
   if(!verified||!stable())continue;
   const cropSHA=await observedCrop(canvas,r);
   if(!cropSHA||!stable()||issuedLabels.has(label))continue;
   // The last check and mint are synchronous: concurrent scans cannot
   // issue two capabilities for one observed label object.
   issuedLabels.add(label);liveReadings.set(label,{digest,page,rotation,section,labels,refs,unitsRef,unitRefs,graph,readingGraph,cropSHA,c});count++;
  }
  return count;
 }catch{return 0;}
}
export function readOriginalNativeOcrReading({digest,page,rotation,section,labels,label,current}={}){
 try{
  const proof=liveReadings.get(label),c=reviewedNativeOcrScopeAt(digest,page,rotation);
  if(proof)liveReadings.delete(label); // Even a stale/foreign attempt revokes the token.
  if(!c||!proof||proof.c!==c||proof.digest!==digest||proof.page!==page||proof.rotation!==rotation||proof.section!==section||proof.labels!==labels||
    !/^[a-f0-9]{64}$/.test(proof.cropSHA)||typeof current!=='function'||!current()||
    proof.refs.length!==labels.length||!proof.refs.every((x,i)=>x===labels[i])||section.units!==proof.unitsRef||!sameNativeRefs(section,proof.unitRefs)||proof.graph!==nativeGraph(section)||proof.readingGraph!==labelGraph(labels))return null;
  // Single live reading consumption; never a reusable source marker.
  const reading=Object.freeze({text:c.target,sourceOnly:true,readingOnly:true,paintAuthority:false,automaticStore:false,verifiedProcedure:false});
  readingReceipts.set(reading,{...proof,label,current,source:label.text});return reading;
 }catch{return null;}
}

// An already buffered page may be revisited, but a fresh OCR result is
// not authorization to discard previously retained rows or owner markers.
// Only the exact one live source-only reading may change; require the
// complete fresh page to independently preserve every other row, all
// metadata, and exact diagnostic count adjustment. A refused revisit
// leaves the old section and the pending flag intact, never appends.
const sameJSON=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const exactRows=(s,n)=>Array.isArray(s?.lines)&&Array.isArray(s.result)&&Array.isArray(s.unresolved)&&
 s.lines.length===s.result.length&&s.lines.length===s.unresolved.length&&s.lines.length>=n&&
 s.lines.every(x=>typeof x==='string')&&s.result.every(x=>typeof x==='string')&&s.unresolved.every(x=>typeof x==='boolean');
const valueCount=(r,k)=>r[k]===undefined?0:r[k];
const warning=(n)=>'另有 '+n+' 段圖中文字尚未譯出。';
const warningTarget='圖中文字尚未確認；已保留原圖。';
function withoutWarning(section,n,untranslated){
 const suffix=section.lines.slice(n).map((source,i)=>[source,section.result[n+i],section.unresolved[n+i]]);
 if(untranslated){
  if(!sameJSON(suffix.at(-1),[warning(untranslated),warningTarget,false]))return null;
  suffix.pop();
 }
 return suffix;
}
const targetMarked=(section,i)=>(section.labelBoxes??[]).some(b=>b?.i===i)||
 (section.publicImageSourceReadings??[]).some(b=>b?.i===i)||(section.publicImageOcrObservations??[]).includes(i);
// The reading receipt retains the exact live native/recognizer graph and
// the original revision predicate. Caller cannot replace it with a new
// 'current=true' assertion after reading, nor revive a revoked receipt.
const readingReceiptCurrent=(proof,current)=>{
 if(typeof current!=='function'||current!==proof.current||!current())return false;
 const {section,labels,label}=proof;
 return proof.refs.length===labels.length&&proof.refs.every((x,i)=>x===labels[i])&&
   labels.filter(x=>x===label).length===1&&label.text===proof.source&&
   section.units===proof.unitsRef&&sameNativeRefs(section,proof.unitRefs)&&proof.graph===nativeGraph(section)&&proof.readingGraph===labelGraph(labels);
};

export function replaceFreshNativeOcrSection({digest,page,rotation,start,sections,section,reading,current}={}){
 if(!hasReviewedNativeOcrPage(digest,page,rotation)||!Number.isSafeInteger(start)||page>=start)return 'not-revisit';
 const proof=readingReceipts.get(reading);if(proof)readingReceipts.delete(reading);
 try{
  const c=reviewedNativeOcrScopeAt(digest,page,rotation),prior=sections?.[page-1],prefix='PDF 第 '+page+' 頁 · 圖片辨識待校（';
  if(!proof||proof.c!==c||proof.digest!==digest||proof.page!==page||proof.rotation!==rotation||!readingReceiptCurrent(proof,current)||
    !Array.isArray(sections)||!prior?.label?.startsWith(prefix)||prior.label!==section?.label)return 'held';
  const priorBytes=JSON.stringify(prior),freshBytes=JSON.stringify(section);
  const old=prior.imageReview,fresh=section.imageReview,n=old?.labels;
  if(!old||!fresh||!Number.isSafeInteger(n)||n<=0||fresh.labels!==n||fresh.uncertain!==0||
    !exactRows(prior,n)||!exactRows(section,n)||!sameJSON(prior.lines.slice(0,n),section.lines.slice(0,n)))return 'held';
  const indexes=prior.lines.slice(0,n).flatMap((x,i)=>x===proof.source?[i]:[]);
  if(indexes.length!==1)return 'held';
  const i=indexes[0];
  if(section.result[i]!==c.target||section.unresolved[i]!==false||
    targetMarked(prior,i)||targetMarked(section,i))return 'held';
  const already=prior.result[i]===c.target&&!prior.unresolved[i];
  if(!already&&prior.result[i]!==proof.source&&!prior.unresolved[i])return 'held';
  // All unrelated sources, targets, unresolved flags and saved ownership
  // markers must be exactly retained. No segmented/new/missing row merge.
  for(let j=0;j<n;j++)if(j!==i&&(prior.result[j]!==section.result[j]||prior.unresolved[j]!==section.unresolved[j]))return 'held';
  const other=s=>Object.fromEntries(Object.entries(s).filter(([k])=>!['lines','result','unresolved','imageReview'].includes(k)).sort(([a],[b])=>a.localeCompare(b)));
  if(!sameJSON(other(prior),other(section)))return 'held';
  const oldUn=valueCount(old,'untranslated'),newUn=valueCount(fresh,'untranslated');
  const oldUnplaced=valueCount(old,'unplaced'),newUnplaced=valueCount(fresh,'unplaced');
  if(![oldUn,newUn,oldUnplaced,newUnplaced].every(x=>Number.isSafeInteger(x)&&x>=0)||
    newUn!==oldUn-(prior.unresolved[i]?1:0)||newUnplaced!==oldUnplaced+(already?0:1))return 'held';
  const counters=r=>Object.fromEntries(Object.entries(r).filter(([k])=>!['untranslated','unplaced'].includes(k)).sort(([a],[b])=>a.localeCompare(b)));
  if(!sameJSON(counters(old),counters(fresh)))return 'held';
  const oldSuffix=withoutWarning(prior,n,oldUn),newSuffix=withoutWarning(section,n,newUn);
  if(!oldSuffix||!newSuffix||!sameJSON(oldSuffix,newSuffix)||!readingReceiptCurrent(proof,current)||sections[page-1]!==prior||JSON.stringify(prior)!==priorBytes||JSON.stringify(section)!==freshBytes)return 'held';
  sections[page-1]=section;return 'replaced';
 }catch{return 'held';}
}

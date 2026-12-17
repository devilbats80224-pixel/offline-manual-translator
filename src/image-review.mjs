export const noConfirmedImageText='本頁無可確認的圖中文字。';
// Candidate admission is distinct from painting or replacing the source.
export function imagePlacementDisposition(entry, translated, trusted, placedCount){
 if(entry.kind==='reference')return 'retained-reference';
 if(entry.kind!=='label')return 'reading-only';
 if(translated.untranslated||translated.caution||!trusted||entry.confidence<82||
    !/\p{Script=Han}/u.test(translated.text))return 'unverified';
 if(!entry.box||!entry.figure||entry.text.length>85||translated.text.length>70)return 'anchor-blocked';
 return placedCount>=12?'budget-deferred':'candidate';
}
export function ocrPlacementBlock({page,source,translation,box,figure,current,rotation}){
 const raw=String(source??''), chinese=String(translation??'');
 const failure=!current?'figure-mismatch':rotation!==0?'rotated-page':
  !/[^\s]/u.test(raw)||!/\p{Script=Han}/u.test(chinese)?'text-unverified':
  box[0]<figure[0]-1||box[1]<figure[1]-1||box[2]>figure[2]+1||box[3]>figure[3]+1?'box-outside-figure':null;
 if(!failure)return null;
 return {page,state:'image-caption-unplaced',source:raw,translation:chinese,blocker:failure,
  reason:'找不到可安全放置的原圖位置；譯文保留於對照閱讀，未覆蓋原圖。',
  ...(current?{anchor:current}:{}),sourceBox:box};
}
const pageNumber=section=>Number(section?.label?.match(/^PDF 第 (\d+) 頁 · 圖片辨識待校/u)?.[1]);
export function checkedImageReview(value){
 const keys=['images','labels','uncertain','untranslated'];
 if(value?.unplaced!==undefined)keys.push('unplaced');
 if(!value||Object.keys(value).length!==keys.length||keys.some(k=>!Number.isSafeInteger(value[k])||value[k]<0||value[k]>100000)||value.untranslated+(value.unplaced??0)>value.labels)
   throw Error('快照內的圖片辨識狀態不符。');
 return Object.fromEntries(keys.map(k=>[k,value[k]]));
}
function imageReviewOf(section){
 if(section?.imageReview)return section.imageReview;
 // Compatibility with v1 receipts: a warning can follow the empty sentinel.
 const lines=section?.lines??[];
 const uncertain=lines.reduce((n,line)=>{
   const count=Number(line.match(/^另有 (\d{1,5}) 段辨識不確定。$/u)?.[1]??0);
   return Math.max(n,count);
 },0);
 return {labels:lines[0]&&lines[0]!==noConfirmedImageText?1:0,uncertain,untranslated:0};
}
export function keepImageReading(section){
 const {labels,uncertain,untranslated}=imageReviewOf(section);
 return labels>0||uncertain>0||untranslated>0;
}
// Having no OCR result is not evidence that the raster contains no text. Match
// actual page receipts by their page id, not just section count or position.
export function pendingImageReview(doc,sections=[]){
 const pages=new Set([...(doc?.publicFigurePages??[]),...(doc?.illustratedPages??[]),...(doc?.scannedPages??[])]);
 const recorded=new Map();
 for(const section of sections){const p=pageNumber(section);recorded.set(p,(recorded.get(p)??0)+1);}
 return [...pages].filter(p=>Number.isInteger(p)&&p>0&&p<=(doc?.sections?.length??0)&&recorded.get(p)!==1)
  .sort((a,b)=>a-b);
}
export function imageReviewReport(sections=[],pending=[]){
 return [...pending.map(page=>({page,state:'image-ocr-not-run',reason:'此頁有圖片，但沒有完成辨識的紀錄；不能算整頁已完整翻譯。'})),...sections.flatMap(section=>{
   const page=pageNumber(section);
   if(!Number.isSafeInteger(page)||page<1)return [];
   const {uncertain,untranslated,unplaced=0}=imageReviewOf(section);
   if(!uncertain&&!untranslated&&!unplaced)return [];
   return [{page,state:'image-ocr-review',uncertain,untranslated,
     ...(unplaced?{unplaced}:{}),
     reason:unplaced?'部分圖中文字已有譯文，但尚未放回圖上；不算已完成翻譯。':'圖中文字辨識或翻譯尚未確認，已保留原圖；不算已完成翻譯。'}];
 })];
}
export function imageReviewNotice(report){
 const pending=report.filter(r=>r.state==='image-ocr-not-run');
 if(pending.length){
  const more=imageReviewNotice(report.filter(r=>r.state!=='image-ocr-not-run'));
  return '圖字尚未辨識：第 '+pending.map(r=>r.page).join('、')+' 頁。'+(more?' '+more:'');
 }
 if(report.some(r=>r.unplaced))return report.length+' 頁圖中文字尚未確認或未放回圖上：第 '+report.map(r=>r.page).join('、')+' 頁。原圖已保留。';
 return report.length?report.length+' 頁圖中文字尚未確認：第 '+report.map(r=>r.page).join('、')+' 頁。原圖已保留。':'';
}

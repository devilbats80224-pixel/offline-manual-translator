import {isNativeDecorationOnlyInventory} from './source-graphic-inventory.mjs';
export const graphicDraftReasonCodes=Object.freeze(["not-attempted","draft-role-held","draft-budget-held","draft-current-held","draft-semantic-held","draft-geometry-held","draft-trusted-kind-held","draft-trusted-current-target-held","draft-candidate"]);
export const noConfirmedImageText='本頁無可確認的圖中文字。';
// A private current source census can resolve a historical unknown-graphic
// flag only when there is genuinely no raster, annotation, or unbound
// source art, and the old section contains no observed label or crop.
export function clearNativeDecorationOnlyImageReview(section,inventory){
 try{
  const r=section?.imageReview;
  const oldFlag=Array.isArray(section?.lines)&&section.lines.length===2&&section.lines[0]===noConfirmedImageText&&section.lines[1]==='圖像或向量來源範圍尚未完整核對。'&&section.result?.[1]==='仍待核對來源範圍；不能視為全部翻譯完成。'&&r?.uncertain===1;
  if(!isNativeDecorationOnlyInventory(inventory)||inventory.needsQuickScan!==false||inventory.rasterCount!==0||inventory.annotation!==false||inventory.unboundRaster!==false||!r||r.images!==0||r.labels!==0||r.untranslated!==0||(r.unplaced??0)!==0||!oldFlag&&(r.uncertain??0)!==0||!Array.isArray(section.lines)||!oldFlag&&section.lines.length!==1||section.lines[0]!==noConfirmedImageText||section.unresolved?.some(Boolean)||section.labelBoxes?.length||section.publicImageOcrObservations?.length||section.publicImageSourceReadings?.length||section.imageAnchor)return null;
  return {...section,lines:[noConfirmedImageText],result:['本頁只有原生文字及表格／裝飾線條，沒有獨立圖中文字。'],unresolved:[false],imageReview:{...r,uncertain:0,graphicSourceUnknown:0}};
 }catch{return null;}
}
// Candidate admission is distinct from painting or replacing the source.
export const imagePlacementReasonCodes=Object.freeze(["low-confidence-observation","retained-reference","non-label-reading","untranslated-target","caution","no-trusted-label","confidence-below-placement","no-target-han","missing-source-anchor","source-label-length","target-label-length","candidate-budget","trusted-candidate","special-reading"]);
export function imagePlacementDecision(entry, translated, trusted, candidateCount){
 const result=(placement,reason)=>({placement,reason});
 if(entry.lowConfidenceSourceObservation===true)return result("reading-only","low-confidence-observation");
 if(entry.kind==="reference")return result("retained-reference","retained-reference");
 if(entry.kind!=="label")return result("reading-only","non-label-reading");
 if(translated.untranslated)return result("unverified","untranslated-target");
 if(translated.caution)return result("unverified","caution");
 if(!trusted)return result("unverified","no-trusted-label");
 if(entry.confidence<82)return result("unverified","confidence-below-placement");
 if(!/\p{Script=Han}/u.test(translated.text))return result("unverified","no-target-han");
 if(!entry.box||!entry.figure)return result("anchor-blocked","missing-source-anchor");
 if(entry.text.length>85)return result("anchor-blocked","source-label-length");
 if(translated.text.length>70)return result("anchor-blocked","target-label-length");
 return result("candidate","trusted-candidate");
}
export function imagePlacementDisposition(entry,translated,trusted,candidateCount){return imagePlacementDecision(entry,translated,trusted,candidateCount).placement;}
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
const pageNumber=section=>Number(section?.label?.match(/^PDF 第 (\d+) 頁 · 圖片辨識(?:待校)?/u)?.[1]);
export function checkedImageReview(value){
 const keys=['images','labels','uncertain','untranslated'];
 if(value?.unplaced!==undefined)keys.push('unplaced');
 if(value?.deferred!==undefined)keys.push('deferred');
 if(value?.graphicSourceUnknown!==undefined)keys.push('graphicSourceUnknown');
 if(value?.nativeDuplicate!==undefined)keys.push('nativeDuplicate');
 if(value?.sourceUnreadable!==undefined)keys.push('sourceUnreadable');
 if(!value||Object.keys(value).length!==keys.length||keys.some(k=>!Number.isSafeInteger(value[k])||value[k]<0)||!Number.isSafeInteger(value.untranslated+(value.unplaced??0)+(value.deferred??0))||value.untranslated+(value.unplaced??0)+(value.deferred??0)>value.labels||(value.sourceUnreadable??0)>value.images)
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
export function hasPendingImageReading(section){
 const {labels,uncertain,untranslated,graphicSourceUnknown=0,nativeDuplicate=0}=imageReviewOf(section);
 return labels>0||uncertain>0||untranslated>0||graphicSourceUnknown>0||nativeDuplicate>0;
}
export function keepImageReading(section){return hasPendingImageReading(section)||(section?.imageReview?.sourceUnreadable??0)>0;}
export function imageReviewReport(sections=[]){
 return sections.flatMap(section=>{
   const page=pageNumber(section);
   if(!Number.isSafeInteger(page)||page<1)return [];
   const {uncertain,untranslated,unplaced=0,deferred=0,graphicSourceUnknown=0,nativeDuplicate=0,sourceUnreadable=0}=imageReviewOf(section);
   if(!uncertain&&!untranslated&&!unplaced&&!deferred&&!graphicSourceUnknown)return sourceUnreadable?[{page,state:'image-original-unreadable-preserved',sourceUnreadable,reason:'原圖 '+sourceUnreadable+' 處文字因原始解析度不足而無法辨讀，保留原圖、不推測警示內容。'}]:[];
   return [{page,state:'image-ocr-review',uncertain,untranslated,
     ...(unplaced?{unplaced}:{}),...(deferred?{deferred}:{}),...(graphicSourceUnknown?{graphicSourceUnknown}:{}),...(nativeDuplicate?{nativeDuplicate}:{}),...(sourceUnreadable?{sourceUnreadable}:{}),
     reason:(deferred?'部分圖字因每頁候選上限而未進入排版；不等同於無法安全回填。':unplaced?'部分圖中文字已有譯文，但尚未放回圖上；不算已完成翻譯。':'圖中文字辨識或翻譯尚未確認，已保留原圖；不算已完成翻譯。')+(graphicSourceUnknown?' 另有 '+graphicSourceUnknown+' 個原圖文字候選尚待來源核對，不視為已核准。':'')+(nativeDuplicate?' 另有 '+nativeDuplicate+' 筆與已核對正文來源重複的 OCR 觀察，仍由正文位置驗證，不列新增圖字。':'')+(sourceUnreadable?'另有 '+sourceUnreadable+' 處原圖文字因原始解析度不足無法辨讀，保留原圖、不推測內容。':'')}];
 });
}
export function imageReviewNotice(report){
 const source=report.filter(r=>r.state==='image-original-unreadable-preserved');
 if(source.length){const pending=imageReviewNotice(report.filter(r=>r.state!=='image-original-unreadable-preserved'));return '第 '+source.map(r=>r.page).join('、')+' 頁有原圖文字無法辨讀，保留原圖、不推測內容。'+(pending?' '+pending:'');}
 const deferred=report.filter(r=>r.deferred);
 if(deferred.length){const rest=imageReviewNotice(report.map(r=>({...r,deferred:0})).filter(r=>r.state==='image-ocr-not-run'||r.unplaced||r.uncertain||r.untranslated||r.graphicSourceUnknown));return '第 '+deferred.map(r=>r.page).join('、')+' 頁有圖字超出排版候選上限，原圖保留。'+(rest?' '+rest:'');}
 if(report.some(r=>r.unplaced))return report.length+' 頁圖中文字尚未確認或未放回圖上：第 '+report.map(r=>r.page).join('、')+' 頁。原圖已保留。';
 return report.length?report.length+' 頁圖中文字尚未確認：第 '+report.map(r=>r.page).join('、')+' 頁。原圖已保留。':'';
}

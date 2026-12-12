export const noConfirmedImageText='本頁無可確認的圖中文字。';
const pageNumber=section=>Number(section?.label?.match(/^PDF 第 (\d+) 頁 · 圖片辨識待校/u)?.[1]);
export function checkedImageReview(value){
 const keys=['images','labels','uncertain','untranslated'];
 if(!value||Object.keys(value).length!==keys.length||keys.some(k=>!Number.isSafeInteger(value[k])||value[k]<0||value[k]>100000)||value.untranslated>value.labels)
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
export function imageReviewReport(sections=[]){
 return sections.flatMap(section=>{
   const page=pageNumber(section);
   if(!Number.isSafeInteger(page)||page<1)return [];
   const {uncertain,untranslated}=imageReviewOf(section);
   if(!uncertain&&!untranslated)return [];
   return [{page,state:'image-ocr-review',uncertain,untranslated,
     reason:'圖中文字辨識或翻譯尚未確認，已保留原圖；不算已完成翻譯。'}];
 });
}
export function imageReviewNotice(report){
 return report.length?report.length+' 頁圖中文字尚未確認：第 '+report.map(r=>r.page).join('、')+' 頁。原圖已保留。':'';
}

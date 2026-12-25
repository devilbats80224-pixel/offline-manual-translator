import {createHash} from 'node:crypto';
import {screenReading} from '../src/upload-coverage.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {noConfirmedImageText} from '../src/image-review.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const need=(ok,reason)=>{if(!ok){const e=Error(reason);e.qaCode=reason;throw e;}};
const count=(a,k)=>{a[k]=(a[k]??0)+1;};
export function pageCards(cards,{image=false,pages=9}={}){
 const out=new Map();
 need(Array.isArray(cards),'missing page cards');
 for(const card of cards){
  const m=String(card.label??'').match(image?/^PDF 第 (\d+) 頁 · 圖片辨識待校（(\d+) 段）$/u:/^PDF 第 (\d+) 頁$/u);
  const page=Number(m?.[1]);need(m&&Number.isSafeInteger(page)&&page>=1&&page<=pages&&!out.has(page),'duplicate/foreign page card');
  need(Array.isArray(card.source)&&Array.isArray(card.target)&&card.source.length===card.target.length&&card.source.length>0&&card.source.every(x=>typeof x==='string'&&x.trim())&&card.target.every(x=>typeof x==='string'),'unpaired page card');
  out.set(page,{...card,declared:image?Number(m[2]):null});
 }
 if(!image)need(out.size===pages,'missing body page');
 return out;
}
export function bodyObservation(s,card,hits,context={}){
 need(card&&s.rows.length===card.source.length&&s.rows.every((r,i)=>r.text===card.source[i]),'exact body source order/cardinality');
 const counts={},rows=[],heldRows=[],numericReview=[];let exactReused=0;
 for(const [i,source] of card.source.entries()){
  const target=card.target[i],hit=hits.find(h=>h.ordinal===i+1);
  if(hit){need(H(source)===hit.sourceSHA,'reused source identity');if(H(target)===hit.targetSHA)exactReused++;}
  const a=screenReading(source,target,{...context,sourceOrdinal:i});count(counts,a.state);
  const numeric=printedNumericInvariant(source,target);
  rows.push({ordinal:i+1,sourceSHA:H(source),targetSHA:H(target),state:a.state,numericExact:numeric.exact});
  if(!numeric.exact)numericReview.push({ordinal:i+1,sourceSHA:H(source),targetSHA:H(target)});
  if(!['reading-screen-clear','exact-printed-literal'].includes(a.state))heldRows.push({ordinal:i+1,sourceSHA:H(source),targetSHA:H(target),state:a.state,issues:a.issues});
 }
 return {sourceRows:s.rows.length,bodySourceRows:card.source.length,bodyTargetRows:card.target.length,exactSourceOrder:true,reusedExpected:hits.length,reusedExact:exactReused,rows,counts,heldRows,numericReview};
}
const diagPair=(s,t)=>{
 if(s===noConfirmedImageText)return ['可能無英文，或辨識不清。請查看原圖。','本頁無可辨識的點陣圖片。','此版照片已逐張核對。當頁的操作圖說仍由正文處理；照片上的日期、衣物或其他非操作標記保留原樣。'].includes(t);
 if(/^另有 [1-9]\d* 段辨識不確定。$/u.test(s))return t==='辨識未確認；已保留原圖。';
 if(s==='圖像或向量來源範圍尚未完整核對。')return t==='仍待核對來源範圍；不能視為全部翻譯完成。';
 if(/^另有 [1-9]\d* 段圖中文字尚未譯出。$/u.test(s))return t==='圖中文字尚未確認；已保留原圖。';
 return false;
};
export function figureObservation(card,inventory,context={}){
 // Source geometry alone cannot establish that a crop is text or has been
 // completely read. Preserve every independent region identity as held.
 const regions=inventory.regionSHAs.map(regionSHA=>({regionSHA,state:'source-owner-review'}));
 const base={rasterRegions:regions,vector:inventory.vector,annotationCount:inventory.annotationCount,annotationUnknown:inventory.annotationUnknown,unboundRaster:inventory.unboundRaster,graphicState:inventory.needsQuickScan===false?'no-graphic-paint-observed':'source-region-review'};
 if(!card)return {...base,ocrCard:'not-observed',recognizedRows:0,diagnosticRows:0,counts:{},heldRows:[]};
 const counts={},heldRows=[];let recognizedRows=0,diagnosticRows=0,seenDiagnostic=false;
 for(const [i,source] of card.source.entries()){
  const target=card.target[i];
  if(diagPair(source,target)){seenDiagnostic=true;diagnosticRows++;continue;}
  need(!seenDiagnostic,'foreign OCR row after diagnostics');
  recognizedRows++;const a=screenReading(source,target,context);count(counts,a.state);
  heldRows.push({ordinal:i+1,sourceSHA:H(source),targetSHA:H(target),state:a.state,issues:a.issues,owner:'unverified'});
 }
 // The card's displayed label count is an observation, not owner authority.
 // A mismatch is explicit review rather than silently hiding OCR positions.
 return {...base,ocrCard:recognizedRows===card.declared?'paired-observed':'declared-count-review',declaredRows:card.declared,recognizedRows,diagnosticRows,counts,heldRows};
}
export function assertLiveCoverage(c,bodyRows,minimumGraphicUnknown,totalRecognized){
 const n=x=>Number.isSafeInteger(x)&&x>=0;
 need(c&&n(c.body)&&c.body===bodyRows&&c.semanticAccepted===false&&c.visualAccepted===false,'live body coverage identity');
 need(c.counts&&Object.values(c.counts).every(n)&&Object.values(c.counts).reduce((a,b)=>a+b,0)===bodyRows&&!c.counts['foreign-output-row'],'live body counts mismatch');
 need([c.graphicSourceUnknown,c.imageSourceUnknown,c.imageObserved,c.imageUncertain,c.imageUntranslated,c.imageUnplaced,c.placementHeld].every(n)&&c.graphicSourceUnknown>=minimumGraphicUnknown&&c.graphicSourceUnknown<=9&&c.imageSourceUnknown<=9&&c.imageObserved<=totalRecognized,'live graphic coverage mismatch');
 need(c.imageCounts&&Object.values(c.imageCounts).every(n)&&Object.values(c.imageCounts).reduce((a,b)=>a+b,0)===c.imageObserved,'live OCR coverage mismatch');
 return {body:c.body,counts:c.counts,placementHeld:c.placementHeld,nativeGroupReview:c.nativeGroupReview,graphicSourceUnknown:c.graphicSourceUnknown,imageSourceUnknown:c.imageSourceUnknown,imageObserved:c.imageObserved,imageCounts:c.imageCounts,imageUncertain:c.imageUncertain,imageUntranslated:c.imageUntranslated,imageUnplaced:c.imageUnplaced,unboundObserved:totalRecognized-c.imageObserved,actualOutputOverflow:c.actualOutputOverflow,actualOutputLayoutRows:c.actualOutputLayoutRows,semanticAccepted:false,visualAccepted:false};
}

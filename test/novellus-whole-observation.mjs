import {createHash} from 'node:crypto';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readRepeatedPrintedConsumablePack} from '../src/measured-consumable-pack.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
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

// Actual novel-source, previously observed three exact wrong target hashes.
// The shared named-pack reader owns the complete source role (no per-page
// runtime rule). This only binds fixture evidence, with zero provider use.
const namedPacks=[
 [22,'05a6c8e1e25757b70884f02769ecf7533429f1d907824c8bfb1d44f7809577d6','8707ed3a41f4c9663c3b0f951674688b07d932284b10bb4a3ee24e2b4c383171','d12cb5daa2c2b30ebd2e222d00f19f615c33bdf0887ee7edb1b2a8ed31df3697'],
 [23,'9a2b453ab9335c6d21a641e8ebcbb28526d223767ab52608ee291684b49240d3','a99a1ff900b18c10acd53db70b1bcdb60ec344fe8b6f3f72b2b1bc81cfb3b2da','061cf5f4d058b71355a07d2d4a263adccd563cc8555e26db094448ab4d1795e4'],
 [24,'44a2a40b10884ea5c70556c6356997c4ba0282762fe6259b5c2c1d357703e6e2','20140a2a0f92224aeb427339fb0ea6d3d9480b12bfcbe2de4c325fee357d2f67','981c5c831343bf92647429fabb08f40732a28f13316cd9e10368a5229895a061']
];
export async function proveNovellusNamedPackReadings({sourceSHA,page,rows}){
 need(sourceSHA==='6402ddbe2e0fc86e6d014b105cf15bbb28aea6693be094a12b25c51d91858722'&&page===1&&rows.length===24,'exact novel named-pack source');
 const terms=parseGlossary(defaultTerms('fab')),lines=rows.map(r=>r.text),proof=[];
 for(const [ordinal,sourceHash,oldHash,newHash] of namedPacks){
  const source=lines[ordinal-1],pack=readRepeatedPrintedConsumablePack(source);
  need(H(source)===sourceHash&&pack,'exact native named-pack row');
  const old=pack.full.replace(' '+pack.brand+'）','）');
  need(H(old)===oldHash&&!acceptsApprovedBrandText(source,old)&&screenReading(source,old,{maintenance:true}).issues.includes('changed-trademark'),'old exact dropped brand evidence');
  const r=await renderText(source,terms,()=>{throw Error('unexpected named-pack provider request');},{nativePageLines:lines,documentDigest:sourceSHA,sourcePage:page,maintenanceContext:true});
  need(H(r.text)===newHash&&!r.untranslated&&!r.review&&printedNumericInvariant(source,r.text).exact&&acceptsApprovedBrandText(source,r.text)&&screenReading(source,r.text,{maintenance:true}).state==='reading-screen-clear','new complete named-pack reading');
  proof.push({ordinal,sourceSHA:sourceHash,oldTargetSHA:oldHash,targetSHA:newHash});
 }
 return proof;
}
export function assertNovellusNamedPackOutput(page,proof){
 need(page?.page===1&&proof.length===3&&proof.every((p,i)=>p.ordinal===namedPacks[i][0]&&p.sourceSHA===namedPacks[i][1]&&p.oldTargetSHA===namedPacks[i][2]&&p.targetSHA===namedPacks[i][3]&&page.rows[p.ordinal-1]?.sourceSHA===p.sourceSHA&&page.rows[p.ordinal-1]?.targetSHA===p.targetSHA&&page.rows[p.ordinal-1]?.state==='reading-screen-clear'),'actual current novel named-pack output');
 return proof.length;
}

// Execution diagnostics for this actual, independently source-pinned novel
// fixture. Observed OCR invocations are not semantic/graphic acceptance.
export function assertNovellusOCRWorkload(resource,pages){
 const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
 const closed=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k)&&Object.hasOwn(Object.getOwnPropertyDescriptor(o,k),'value'));
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 need(closed(resource,['ocrLanes','ocrWork','cores','memory','finePointer']),'OCR resource observation');
 const {ocrLanes,ocrWork,cores,memory,finePointer}=resource;
 need(count(cores)&&cores>0&&(memory===null||typeof memory==='number'&&Number.isFinite(memory)&&memory>0)&&typeof finePointer==='boolean','actual browser resource capability');
 need(Array.isArray(pages)&&pages.length===9&&pages.every((p,i)=>p.page===i+1&&p.inventory?.needsQuickScan===true&&count(p.inventory.rasterCount)&&p.inventory.rasterCount>0&&Array.isArray(p.inventory.regionSHAs)&&p.inventory.regionSHAs.length===p.inventory.rasterCount&&p.inventory.regionSHAs.every(h=>typeof h==='string'&&/^[0-9a-f]{64}$/u.test(h))),'actual graphic workload identity');
 const regionSHAs=pages.flatMap(p=>p.inventory.regionSHAs);
 need(regionSHAs.length===33&&new Set(regionSHAs).size===33,'actual graphic workload count');
 // Independently calculate the same stable policy from actual capability
 // and the above measured source inventory, not the app's reported lane.
 const expectedLanes=memory!==null&&memory>=8&&cores>=4&&finePointer?2:1;
 need((ocrLanes===1||ocrLanes===2)&&ocrLanes===expectedLanes,'OCR lane selection mismatch');
 const keys=['wholeImage','suspectCrop','imageCrop','other','completed'];
 need(closed(ocrWork,keys)&&keys.every(k=>count(own(ocrWork,k))),'OCR workload counters');
 const attempted=ocrWork.wholeImage+ocrWork.suspectCrop+ocrWork.imageCrop+ocrWork.other;
 need(count(attempted)&&ocrWork.completed<=attempted&&ocrWork.wholeImage>=pages.length&&ocrWork.completed>=pages.length,'OCR attempt completion mismatch');
 return {cores,memory,finePointer,ocrLanes,expectedLanes,ocrWork:Object.fromEntries(keys.map(k=>[k,own(ocrWork,k)])),attempted,unfinishedAttempts:attempted-ocrWork.completed,extraWholeImageAttempts:ocrWork.wholeImage-pages.length};
}

import {isOfficeSourceDocument,officeSourceContext,officePlacementState} from './office-source.mjs';
// Live source and result ledger; only existing source/reading/OCR receipts.
// No inference, document reads, rescan, approval, or paint authority here.
import {pageCoverage,screenReading,imageCoverage} from './upload-coverage.mjs';
import {nativeSourceGraph,readGraphicSourceWork,bindGraphicNativeOverlap,readGraphicNativeOverlap} from './source-graphic-inventory.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
const stamp=x=>JSON.stringify(x,(_k,v)=>v instanceof Map?{map:[...v]}:v instanceof Set?{set:[...v]}:v);
const outputStamp=x=>x?JSON.stringify([x.lines,x.result,x.unresolved]):null;
const stateOf=(r,processed)=>({...r,processed,action:r.state==='exact-printed-literal'?'protected-literal':r.state==='reading-screen-clear'?r.sourceSemanticGroupReading==='whole-reading-not-proved'||r.sourceGroupReading==='whole-reading-not-proved'?'whole-group-pending':'draft-reading':processed?'target-reproof-pending':'not-processed'});
export function createLiveReaderLedger(doc,revision,{maintenance=false}={}){
 try{
 const office=officeSourceContext(doc),rev=stamp(revision),edition=doc.fileDigest,pages=doc.sections.map((section,i)=>{
  const graph=stamp(nativeSourceGraph(section)),original=pageCoverage(doc,i,null,{maintenance});
  if(!original)throw Error('source inventory unavailable');
  const ownership=doc.renderComparison?nativeItemOwnershipForDocument(doc,i+1):null;
  return {section,graph,units:section.units.slice(),texts:section.units.map(u=>u.text),sourceRows:original.rows.map(r=>stateOf(r,false)),rows:original.rows.map(r=>stateOf(r,false)),foreignOutputRows:0,mismatchedSourceRows:0,bodyStamp:null,
   items:ownership?{total:ownership.itemCount,bound:ownership.boundItemCount,unbound:ownership.unboundItemCount}:null,imageRows:null,graphic:null};
 });
 const current=(r=revision)=>doc.fileDigest===edition&&stamp(r)===rev&&doc.sections.length===pages.length;
 const pageCurrent=i=>pages[i]?.section===doc.sections[i]&&pages[i].graph===stamp(nativeSourceGraph(doc.sections[i]))&&pages[i].units.length===doc.sections[i].units.length&&pages[i].units.every((u,k)=>u===doc.sections[i].units[k]&&(!isOfficeSourceDocument(doc)||office?.current(u,doc.sections[i])===true));
 function currentGraphicWork(i,inventory){
  const p=pages[i],scan=p.scan;
  if(!scan||!p.actualRegions)return;
  // Publication may occur long after the scan. Revalidate the exact private
  // original receipt; observed drift permanently retires just its work
  // classification, even if mutable source geometry later looks the same.
  if(!scan.workCurrent(inventory)){p.actualRegions=p.actualRegions.map(r=>({...r,sourceWork:null}));delete p.graphic?.ownerContinuation;}
  else if(scan.ownerContinuation)p.graphic.ownerContinuation=scan.ownerContinuation;
  // New reading-only view; never alter the original scan state/counts.
  const overlap=scan.readingCurrent(inventory);
  const reading=overlap&&p.body&&p.bodyStamp===outputStamp(p.body)?pageCoverage(doc,i,p.body,{maintenance}):null;
  const ownership=reading&&nativeItemOwnershipForDocument(doc,i+1);
  const intersect=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
  const area=a=>(a[2]-a[0])*(a[3]-a[1]);
  const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
  const covered=new Map(),used=new Set(),conflicts=new Set();
  if(ownership&&p.foreignOutputRows===0&&p.mismatchedSourceRows===0)for(const group of overlap??[]){
   if(!group)continue;
   const matched=[];let valid=true;
   for(const line of group.lines){
    const hash=boundedSourceSHA256(line.source);
    const possible=p.units.flatMap((unit,ordinal)=>{
     const row=reading.rows[ordinal],proof=ownership.rows[ordinal],box=unit.boxes?.length===1?unit.boxes[0]:null;
     if(unit.text!==line.source||!hash||proof?.sourceSHA!==hash||proof.role!=='native-extraction-source-items-only'||!proof.indices.length||
      row?.state!=='reading-screen-clear'&&row?.state!=='exact-printed-literal'||row.sourceGroupReading==='whole-reading-not-proved'||row.sourceSemanticGroupReading==='whole-reading-not-proved'||
      !box||box.text!==line.source||![box.x,box.y,box.w,box.h].every(Number.isFinite)||box.w<=0||box.h<=0)return [];
     const native=[box.x,box.y-box.h*.23,box.x+box.w,box.y+box.h];
     const shared=intersect(native,line.box);
     return contains(group.owner,native)&&shared>=Math.min(area(native),area(line.box))*.68&&shared>=area(line.box)*.4?[ordinal]:[];
    });
    if(possible.length!==1||matched.includes(possible[0])){valid=false;break;}
    matched.push(possible[0]);
   }
   if(valid&&matched.length===group.lines.length){
    for(const n of matched){if(used.has(n))conflicts.add(n);used.add(n);}
    covered.set(group.index,matched);
   }
  }
  p.actualRegions=p.actualRegions.map(r=>{
   const {nativeReadingCoverage:old,...plain}=r,ordinals=covered.get(r.index);
   return ordinals&&!ordinals.some(n=>conflicts.has(n))?{...plain,nativeReadingCoverage:{state:'observed-reading-already-in-native-body',rows:ordinals.length,physicalReplacement:'held'}}:plain;
  });
 }
 function refreshPage(i,section,image,r=revision,keepPartial=false){
  if(!current(r)||!pageCurrent(i)){pages[i]?.scan?.readingCurrent(null);return false;}
  const p=pages[i],next=outputStamp(section);p.body=section;
  if(p.bodyStamp!==next||!keepPartial&&!section&&p.rows.some(x=>x.processed)){
   const proof=pageCoverage(doc,i,section,{maintenance});if(!proof)return false;
   // Only the immutable extraction denominator enters the ledger. Extra,
   // missing, reordered or mismatching output is never another source row.
   p.foreignOutputRows=proof.rows.filter(x=>x.ordinal>=p.units.length).length;
   p.mismatchedSourceRows=section?p.units.filter((u,k)=>section.lines?.[k]!==u.text||typeof section.result?.[k]!=='string').length:0;
   p.rows=p.sourceRows.map((base,k)=>{
    const x=proof.rows[k],bound=!!section&&x?.ordinal===k&&x.state!=='source-unknown'&&x.state!=='foreign-output-row'&&section.lines?.[k]===p.texts[k]&&typeof section.result?.[k]==='string'&&section.result[k].trim().length>0;
    return stateOf({...base,...(bound?x:{state:!section||section.lines?.[k]===p.texts[k]&&typeof section.result?.[k]==='string'&&!section.result[k].trim()?'missing-target':'source-unknown',placement:'not-assessed',issues:[]})},bound);
   });p.bodyStamp=next;
  }
  const inventory=doc.scanIllustrations?doc.graphicInventoryAt?.(i+1):null;
  p.graphic=doc.scanIllustrations?{rasterCount:Number.isSafeInteger(inventory?.rasterCount)?inventory.rasterCount:null,
   vector:inventory?.vector??null,annotation:inventory?.annotation??null,rasterOwnerScope:inventory?.needsQuickScan===false?'none':inventory?.unboundRaster===true?'unbound-raster':'not-proved',state:inventory?.needsQuickScan===false?'no-graphic-source':inventory?.needsQuickScan===true?'graphic-source-pending':'graphic-source-unknown'}:{state:'not-applicable',rasterCount:0};
  p.imageRows=doc.scanIllustrations?imageCoverage(doc,i+1,image,r):null;
  p.actualRegions=p.imageRows&&p.scan?.image===image&&p.scan.inventory===stamp(inventory)?p.scan.regions:null;
  if(!p.actualRegions)p.scan?.workCurrent(null);
  else currentGraphicWork(i,inventory);
  p.graphic.regionCount=p.actualRegions?.length??null;
  p.graphic.expectedRasterOwnersMissing=p.graphic.rasterCount===0?false:p.graphic.rasterCount>0&&p.actualRegions?.length===0?true:null;
  // Region/crop count is not the native raster occurrence count. A positive
  // or negative census never proves that all raster owners are mapped.

  if(p.imageRows&&p.graphic.state!=='no-graphic-source')p.graphic.state='ocr-observed-source-review-pending';
  return true;
 }
 function row(i,ordinal,unit,target,unresolved,r=revision){
  const p=pages[i],prior=p?.rows[ordinal];if(typeof target!=='string'||typeof unresolved!=='boolean'||!current(r)||!prior||p.section!==doc.sections[i]||p.units[ordinal]!==unit||p.section.units[ordinal]!==unit||unit.text!==p.texts[ordinal]||doc.renderComparison&&unit.orig!==unit.text)return false;
  const result=screenReading(unit.text,target,{unresolved,maintenance,nativePageLines:p.texts,documentDigest:edition,sourcePage:i+1,sourceOrdinal:ordinal,nativePageUnits:doc.renderComparison?p.units:null,nativePageRotation:p.section.view?.rotation,nativePageView:p.section.view});
  p.rows[ordinal]=stateOf({...prior,...result,placement:isOfficeSourceDocument(doc)?officePlacementState(unit,target):doc.renderComparison&&typeof target==='string'&&target!==unit.text?(unit.tr===target?'native-draft-set':'native-placement-held'):'not-assessed'},target.trim().length>0);
  return true;
 }
 function recordGraphicScan(i,image,census,r=revision){
  if(!current(r)||!pageCurrent(i)||!imageCoverage(doc,i+1,image,r)||!Array.isArray(census?.regions))return false;
  const inventory=doc.graphicInventoryAt?.(i+1),count=image?.imageReview?.images;
  if(!inventory||!Number.isSafeInteger(inventory.rasterCount)||inventory.rasterCount<0||!Number.isSafeInteger(count)||count<0||census.regions.length!==count||
   ![census.planned,census.completed].every(n=>Number.isSafeInteger(n)&&n>=0)||census.completed>census.planned||census.quickDone!==true||
   ['vector','annotation','annotationCount','annotationUnknown','tiny','unboundRaster'].some(k=>census[k]!==inventory[k]))return false;
  const sourceWork=readGraphicSourceWork(census,inventory);
  const regions=census.regions.map((x,index)=>{
   if(x?.index!==index||![x.planned,x.completed,x.observed,x.mapped].every(n=>Number.isSafeInteger(n)&&n>=0)||x.completed>x.planned||x.mapped>x.observed||
    !['scan-incomplete','negative-unverified','group-context-negative-unverified','quick-only-unverified','observed-unmapped','positive-unverified'].includes(x.state))return null;
   const partial=x.partialResidual;
   if(partial!==undefined&&(!partial||partial.planned!==true||typeof partial.completed!=='boolean'||!Number.isSafeInteger(partial.unscannedBands)||partial.unscannedBands<0||partial.unscannedBands>3||partial.ownerRemainderHeld!==true||partial.completed&&x.completed===0))return null;
   return {index,planned:x.planned,completed:x.completed,observed:x.observed,mapped:x.mapped,state:x.state,sourceWork:sourceWork?.[index]??null,...(partial?{partialResidual:{planned:true,completed:partial.completed,unscannedBands:partial.unscannedBands,ownerRemainderHeld:true}}:{})};
  });
  if(regions.some(x=>!x))return false;
  let workLive=!!sourceWork;
  const workCurrent=liveInventory=>{
   if(!workLive)return false;
   try{
    const now=liveInventory===inventory&&current()&&pageCurrent(i)&&imageCoverage(doc,i+1,image,revision)?readGraphicSourceWork(census,inventory):null;
    workLive=!!now&&now.length===sourceWork.length&&now.every((v,k)=>v===sourceWork[k]);
   }catch{workLive=false;}
   return workLive;
  };
  let readingLive=bindGraphicNativeOverlap(census,inventory,doc,i+1,image,revision)&&!!readGraphicNativeOverlap(census,inventory,doc,i+1,image,revision);
  const readingCurrent=liveInventory=>{
   if(!readingLive||!liveInventory||!workLive){readingLive=false;return null;}
   const now=readGraphicNativeOverlap(census,inventory,doc,i+1,image,revision);readingLive=!!now;return now;
  };
  pages[i].scan={image,regions,inventory:stamp(inventory),workCurrent,readingCurrent,ownerContinuation:sourceWork?census.ownerContinuation:null};return true;
 }
 function sync(sections,images,r=revision,keepPartial=false){if(!current(r))return false;return pages.every((_,i)=>refreshPage(i,sections?.[i],images?.[i],r,keepPartial));}
 function snapshot({bodyFinished=false,output=null}={}){
  if(!current()||!pages.every((_,i)=>pageCurrent(i))){for(const p of pages)p.scan?.readingCurrent(null);return null;}
  const counts={},imageCounts={},graphicSourceWork={individualCropCompleted:0,contextScannedClassificationHeld:0,uncoveredSourceCropPending:0,receiptUnknownPages:0,continuationRemaining:0,nativeReadingAlreadyCoveredRegions:0,nativeReadingAlreadyCoveredRows:0};let total=0,processed=0,placementPending=0,groupPending=0,graphicPending=0,unscanned=0,unknownItems=0,sourceItems=0,unboundItems=0,foreignOutputRows=0,mismatchedSourceRows=0;
  const sections=pages.map((p,i)=>{
   foreignOutputRows+=p.foreignOutputRows;mismatchedSourceRows+=p.mismatchedSourceRows;
   for(const x of p.rows){total++;if(x.processed)processed++;counts[x.action]=(counts[x.action]??0)+1;if(x.action==='whole-group-pending')groupPending++;
    if((doc.renderComparison||isOfficeSourceDocument(doc))&&x.processed&&x.action!=='protected-literal')placementPending++;}
   if(!p.items&&doc.renderComparison)unknownItems++;else if(p.items){sourceItems+=p.items.total;unboundItems+=p.items.unbound;}
   if(p.actualRegions)currentGraphicWork(i,doc.graphicInventoryAt?.(i+1));
   const graphic=p.graphic??{state:doc.scanIllustrations?'graphic-source-unknown':'not-applicable',rasterCount:null};
   if(!['no-graphic-source','not-applicable'].includes(graphic.state)){
    graphicPending++;if(!p.imageRows)unscanned++;
    const regions=p.actualRegions;
    if(!regions||regions.length!==graphic.rasterCount||regions.some(r=>!r.sourceWork))graphicSourceWork.receiptUnknownPages++;
    if(graphic.ownerContinuation)graphicSourceWork.continuationRemaining+=graphic.ownerContinuation.remaining;
    for(const r of regions??[]){
     if(r.nativeReadingCoverage){graphicSourceWork.nativeReadingAlreadyCoveredRegions++;graphicSourceWork.nativeReadingAlreadyCoveredRows+=r.nativeReadingCoverage.rows;}
     if(r.sourceWork==='individual-crop-completed')graphicSourceWork.individualCropCompleted++;
     else if(r.sourceWork==='context-scanned-classification-held')graphicSourceWork.contextScannedClassificationHeld++;
     else if(r.sourceWork==='uncovered-source-crop-pending')graphicSourceWork.uncoveredSourceCropPending++;
    }
   }
   for(const x of p.imageRows??[])imageCounts[x.state]=(imageCounts[x.state]??0)+1;
   return {page:i+1,expectedRows:p.units.length,foreignOutputRows:p.foreignOutputRows,mismatchedSourceRows:p.mismatchedSourceRows,processedRows:p.rows.filter(x=>x.processed).length,items:p.items,graphic,imageObserved:p.imageRows?.length??null,regions:p.actualRegions??null,rows:p.rows.map(r=>({ordinal:r.ordinal,state:r.state,action:r.action,processed:r.processed,placement:r.placement,nativeItems:r.nativeSourceItems??null,groupMembers:r.sourceSemanticGroupMembers??r.sourceGroupMemberOrdinals??null})),imageRows:p.imageRows};
  });
  const pending=total-(counts['draft-reading']??0)-(counts['protected-literal']??0);
  const incomplete=processed!==total||pending>0||placementPending>0||graphicPending>0||unknownItems>0||unboundItems>0||foreignOutputRows>0||mismatchedSourceRows>0||!bodyFinished;
  return {edition,total,processed,counts,sourceItems,unboundItems,unknownItems,foreignOutputRows,mismatchedSourceRows,placementPending,groupPending,graphicPending,unscanned,imageCounts,graphicSourceWork,sections,processState:bodyFinished?(incomplete?'processed-incomplete':'processed-reading-screen-clear'):'processing',actualOutput:output,semanticAccepted:false,visualAccepted:false};
 }
 for(let i=0;i<pages.length;i++)if(!refreshPage(i,null,null,revision))return null;
 return {current,sync,row,comparedRow:(i,ordinal)=>{const row=pages[i]?.rows?.[ordinal];return row?.processed?Object.freeze({state:row.state,action:row.action,placement:row.placement,ownerBound:!!row.nativeSourceItems?.indices?.length}):null;},refreshPage,recordGraphicScan,snapshot};
 }catch{return null;}
}
export function liveCoverageLabel(s){
 if(!s)return '來源清冊尚未完成，不能視為完整翻譯。';
 const work=s.graphicSourceWork;
 const prefix=s.processState==='processed-incomplete'?'處理完成，翻譯／原位仍待核對':s.processState==='processed-reading-screen-clear'?'閱讀文字已整理（非語意驗收）':'來源清冊已建立／處理中';
 return prefix+'｜來源 '+s.total+' 段，已處理 '+s.processed+' 段，文字草稿 '+(s.counts['draft-reading']??0)+'，照錄 '+(s.counts['protected-literal']??0)+'，待補／核對 '+(s.total-(s.counts['draft-reading']??0)-(s.counts['protected-literal']??0))+'，圖像來源待核對 '+s.graphicPending+' 頁（未掃／無收據 '+s.unscanned+'），原位待驗 '+s.placementPending+' 段。'+(s.foreignOutputRows||s.mismatchedSourceRows?' 異常輸出 '+s.foreignOutputRows+' 段，來源不符／缺失 '+s.mismatchedSourceRows+' 段。':'')+(work?' 圖區個別已掃 '+work.individualCropCompleted+' 區，群組脈絡已掃、待判讀 '+work.contextScannedClassificationHeld+' 區，尚未完整取樣 '+work.uncoveredSourceCropPending+' 區；另有 '+work.receiptUnknownPages+' 頁圖區收據不完整。'+(work.nativeReadingAlreadyCoveredRegions?' 已見圖中文字與正文來源完全相符 '+work.nativeReadingAlreadyCoveredRows+' 段，圖像原位仍待驗。':'')+(work.continuationRemaining?' 有界續掃尚有 '+work.continuationRemaining+' 區保留待核對。':''):'');
}

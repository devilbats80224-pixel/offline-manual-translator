import {publicFo13Diagnostic} from '../src/public-fo13-native-binding.mjs';
// Reduce the already-produced layout report to closed diagnostics only.
// No PDF parsing, no source/target strings, no paths, no acceptance change.
const states=new Set(['adjusted','translated','diagnostic','image-caption','image-text-replaced','ocr-image-text-replaced','image-caption-unplaced','preview-only','output-reading-pending','unsupported-layout','style-unresolved','unresolved','search-pending','decoration-aligned','native-paper-safety-unplaced']);
export function nativeSaveLayoutObservation(report,pageCount){
 if(!Array.isArray(report)||!Number.isSafeInteger(pageCount)||pageCount<1)return null;
 const pages=Array.from({length:pageCount},(_,i)=>({page:i+1,states:{},nativeFo13:null}));
 for(const row of report){
  if(!Number.isSafeInteger(row?.page)||row.page<1||row.page>pageCount)continue;
  const page=pages[row.page-1],state=states.has(row.state)?row.state:'other';page.states[state]=(page.states[state]??0)+1;
  if(row.kind==='native-fo13-boundary'&&Number.isSafeInteger(row.placed)&&row.placed>=0){
   page.nativeFo13={placed:row.placed,intent:row.intent===true,enabled:row.enabled===true,direct:row.direct===true,fallback:row.fallback===true};
   const diagnostic=publicFo13Diagnostic(row);if(diagnostic&&row.placed===0)page.nativeFo13.refusal=Object.fromEntries(['stage','gate','workerStage','pageStage','host'].map(k=>[k,diagnostic[k]]));
  }
 }
 return pages;
}

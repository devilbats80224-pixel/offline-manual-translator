// Keep only genuine, independently worker-proved current native owner
// artifacts. A later Save composes bytes, not text or raster painting.
import {isNativeWorkerReceipt} from './pdf-native-worker-boundary.mjs';
import {fo13NativeEdition,exactFo13NativeRequest,exactFo13Page4Request,exactFo13NativeScopes,exactFo13Page4Scopes} from './public-fo13-native-binding.mjs';
import {joinNativeGenericDisjointPartsIntoProvedBase} from './native-original-resource-preservation.mjs';
import {exactSourceBytesSHA256 as H} from './bounded-source-sha.mjs';
const stamp=start=>JSON.stringify(start.row);
function exact(start,receipt){
 try{
  const p=start?.section?.p,request={pageNumber:p,view:start.section.view.viewBox.slice(),displayRotation:0,rows:[start.row]};
  return start.current()===true&&[4,5].includes(p)&&isNativeWorkerReceipt(receipt)&&receipt.sourceSha===fo13NativeEdition&&receipt.pageNumber===p&&receipt.displayRotation===0&&!receipt.fo13Prior&&
   (p===4?exactFo13Page4Request(fo13NativeEdition,request,fo13NativeEdition)&&exactFo13Page4Scopes(receipt.scopes)&&typeof receipt.readFo13Clean==='function':exactFo13NativeRequest(fo13NativeEdition,request)&&exactFo13NativeScopes(receipt.scopes));
 }catch{return false;}
}
// The private source document's native row revision and actual selected host
// proof are checked at publication. Fresh source intent re-proves the exact
// owner graph on use, without retaining an expired parser/render callback.
export function createFo13NativePreviewCustody({revision}={}){
 const cache=new Map();
 const remember=({start,receipt,previewCurrent}={})=>{
  try{
   if(typeof revision!=='function'||typeof previewCurrent!=='function'||!exact(start,receipt)||previewCurrent()!==true)return false;
   const p=start.section.p,rev=revision(start.unit),row=stamp(start);if(!Number.isSafeInteger(rev)||!exact(start,receipt)||previewCurrent()!==true)return false;
   cache.set(p,Object.freeze({section:start.section,unit:start.unit,rev,row,receipt}));return true;
  }catch{return false;}
 };
 const read=start=>{
  try{const p=start?.section?.p,v=cache.get(p);if(!v||start.section!==v.section||start.unit!==v.unit||revision(start.unit)!==v.rev||stamp(start)!==v.row||!exact(start,v.receipt))return null;return v;}catch{return null;}
 };
 const join=async({source,page4,page5,current=()=>false}={})=>{
  try{
   const p4=read(page4),p5=read(page5),live=()=>!!p4&&!!p5&&current()===true&&read(page4)===p4&&read(page5)===p5;
   if(!live()||H(source)!==fo13NativeEdition)return null;
   const a=p4.receipt,b=p5.receipt,base=b.read(),clean=a.readFo13Clean(),final=a.read();
   if(!clean||H(clean.bytes)!==clean.sha||H(final)!==a.finalSha||H(base)!==b.finalSha||!live())return null;
   const result=await joinNativeGenericDisjointPartsIntoProvedBase({source,sourceSha:fo13NativeEdition,base,baseSHA:b.finalSha,basePage:5,parts:[{page:4,clean:clean.bytes,final}],current:live});
   if(!result||!live()||H(result.bytes)!==result.finalSHA||JSON.stringify(result.pages)!=='[4,5]')return null;
   const bytes=result.bytes.slice();return Object.freeze({read:()=>bytes.slice(),finalSha:result.finalSHA,current:live,receipts:Object.freeze([a,b])});
  }catch{return null;}
 };
 return Object.freeze({remember,join,has:start=>read(start)!==null});
}

// The exact current owner must be marked as the real native scoped
// carrier, not ordinary fallback or preview-only. Actual worker/host
// proofs are performed by the existing composer before this final gate.
export function currentFo13NativeSaveOwners(value,starts){
 try{return !!value?.blob&&value.direct===false&&Array.isArray(value.layout)&&Array.isArray(starts)&&starts.length>0&&starts.every(start=>{
  const p=start.section.p,count=p===4?1:p===5?2:0;
  if(!count||start.current()!==true)return false;
  const reports=value.layout.filter(r=>r.page===p&&r.kind==='native-fo13-boundary');
  if(reports.length!==1||reports[0].placed!==count||reports[0].fallback||reports[0].direct!==false||reports[0].intent!==true)return false;
  const placed=value.layout.filter(r=>r.page===p&&r.kind==='native-searchable-scoped-review'&&r.state==='adjusted'&&r.source===start.unit.orig&&r.translation===start.row.localized&&r.previewOnly!==true&&r.saveVerified!==false);
  return placed.length===count&&!value.layout.some(r=>r.page===p&&r.kind==='fo13-native-proof-pending'&&r.source===start.unit.orig);
 });}catch{return false;}
}

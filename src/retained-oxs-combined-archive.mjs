import {matchesRetainedArchiveRecipe} from './retained-archive-recipe.mjs';
// Source-bound retained bitmap lineage: six original pages with physically
// mounted body and graphic corrections. Prior failed/held history is not
// overwritten; no selectable/native row, learning, Store or Save authority.
import proof from './public-oxs-retained-combined-proof.json' with {type:'json'};
import search from './public-oxs-retained-search-positions.json' with {type:'json'};
import reconstructed from './public-reconstructed-body-catalog.json' with {type:'json'};
import known from './known-recovered-retained-reading-catalog.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const pin='ba1ce5695484b54fb6a2d751bcd11c85526848cd5be9069bb9b9b4e5ac217b12',h=v=>sha(JSON.stringify(v)),hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),edition='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03';
const knownRows=new Map(known.records.filter(r=>r[0]===edition).map(r=>[r[1]+':'+r[2],r]));
const ready=proof.schema==='exact-retained-combined-visual-archive-v1'&&proof.edition===edition&&h(proof)===pin&&proof.sourceOnly===true&&proof.automaticStore===false&&proof.paintAuthority===false&&proof.saveAuthority===false&&proof.pages.map(p=>p.page).join()==='1,2,3,4,5,6,7';
function pageRecord(pack,page){
 try{
  if(!ready||pack?.rawSHA!==edition||pack.rawBytes!==proof.rawBytes||!matchesRetainedArchiveRecipe(pack,proof)||pack.captureSHA!==proof.sourceCaptureSHA||pack.pages!==7||pack.paintAuthority!==false||pack.automaticStore!==false)return null;
  const q=proof.pages.find(p=>p.page===page),old=pack.body[page-1],oldImage=pack.images[page-1],native=pack.nativeSkeleton[page-1];
  if(!q||!old||!oldImage||h(old)!==q.oldBodySHA||h(oldImage)!==q.oldImageSHA||old.lines.length!==q.bodyRows.length||native.units.length!==old.lines.length||q.outsideChanged!==0||q.photoChanged!==0||q.graphicChangedPixels<=0||q.photos.length!==oldImage.imageReview.images||![q.beforeSHA,q.bodyHostSHA,q.combinedSHA,q.graphicHostSHA,q.previousVisualSHA].every(hex))return null;
  const newly=new Set(q.newPlaced),prior=new Set(q.priorPlaced),seen=new Set();
  for(const [i,r] of q.bodyRows.entries()){
   const s=old.lines[i],t=old.result[i];
   if(r.ordinal!==i||seen.has(i)||native.units[i].text!==s||native.units[i].orig!==s||sha(s)!==r.rawSourceSHA||sha(r.logicalSource)!==r.logicalSourceSHA||sha(r.target)!==r.targetSHA||!r.target.trim()||r.oldUnresolved!==(old.unresolved?.[i]??false))return null;
   seen.add(i);
   if(r.role==='actual-recovered-source'){
    const k=knownRows.get(page+':'+i);if(!newly.has(i)||!k||!same(k.slice(3,6),[r.rawSourceSHA,r.logicalSourceSHA,r.targetSHA])||r.logicalSource===s)return null;
   }else if(r.role==='actual-selected-current'){if(!newly.has(i)||r.logicalSource!==s)return null;}
   else if(r.role==='actual-p1-cross-renderer'){
    const w=r.sourceWitness;if(page!==1||!newly.has(i)||!Array.isArray(w)||w[0]!==edition||w[1]!==1||w[2]!==i)return null;
    if(w.length===8){if(w[4]!==r.rawSourceSHA||w[5]!==r.logicalSourceSHA||w[6]!==r.targetSHA)return null;}
    else if(w.length===6){if(w[3]!==r.rawSourceSHA||r.logicalSourceSHA!==r.rawSourceSHA||w[4]!==r.targetSHA)return null;}else return null;
   }
   else if(r.role==='actual-prior-source-catalogue'){
    const m=reconstructed.find(v=>v.edition===edition&&v.page===page)?.members?.filter(v=>v.index===i);
    if(!prior.has(i)||m?.length!==1||m[0].sourceSHA!==r.rawSourceSHA||m[0].targetSHA!==r.targetSHA||m[0].target!==r.target||r.logicalSource!==s)return null;
   }
   else if(r.role==='actual-prior-visible-readback'){if(!prior.has(i)||newly.has(i)||r.logicalSource!==s||r.target!==t||r.oldUnresolved)return null;}
   else if(r.role==='original-literal-unchanged'){if(newly.has(i)||prior.has(i)||r.logicalSource!==s||t!==s||r.target!==s||s!=='www.foamtecintlwcc.com')return null;}
   else return null;
  }
  if(!q.imageRows.length||q.imageRows.some(r=>!r.source?.trim()||!r.target?.trim()||!q.graphicRects.some(b=>same(b,r.box))||(r.owner==='vector-wordmark'?!hex(r.operatorSHA):![r.assetSHA,r.maskSHA].every(hex))))return null;
  return q;
 }catch{return null;}
}
export function readRetainedOxsCombinedPage(pack,page){
 const q=pageRecord(pack,page);if(!q)return null;
 const old=pack.body[page-1],oi=pack.images[page-1],body={...old,lines:old.lines.slice(),result:q.bodyRows.map(r=>r.target),unresolved:old.lines.map(()=>false)},images={...oi,label:'PDF 第 '+page+' 頁 · 圖片辨識待校（'+q.imageRows.length+' 段）',lines:q.imageRows.map(r=>r.source),result:q.imageRows.map(r=>r.target),unresolved:q.imageRows.map(()=>false),imageReview:{...oi.imageReview,labels:q.imageRows.length,untranslated:0,unplaced:0,uncertain:0,graphicSourceUnknown:0}};
 const positions=searchPage(q,body);return {body,images,proofSHA:h(q),record:q,basePackageSHA:q.basePackageSHA??proof.basePackageSHA,...(positions?{searchRows:positions.rows,searchProofSHA:positions.digest}:{})};
}
const searchPin='8ff8859cc2d5314a8240f0fd61211577480565feb39995e4044e33063ad1e094',searchReady=search.schema==='exact-retained-current-body-search-positions-v1'&&search.edition===edition&&search.sourceOnly===true&&search.searchPositionAuthority===true&&search.nativeSaveAuthority===false&&search.automaticStore===false&&h(search)===searchPin;
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],positionBox=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=928&&q[3]<=1200&&q[0]<q[2]&&q[1]<q[3];
function searchPage(q,body){
 try{
  if(!searchReady)return null;const p=search.pages.find(r=>r.page===q.page);
  if(!p||p.visualProofSHA!==h(q)||p.beforeSHA!==q.beforeSHA||p.afterSHA!==q.combinedSHA||p.actualPlacements.length!==q.bodyRows.length||body.lines.length!==p.actualPlacements.length)return null;
  const rows=[],occupied=[];
  for(const [i,r] of p.actualPlacements.entries()){
   const source=q.bodyRows[i];
   if(r.ordinal!==i||r.rawSourceSHA!==source.rawSourceSHA||r.logicalSourceSHA!==source.logicalSourceSHA||r.targetSHA!==source.targetSHA||sha(body.lines[i])!==r.rawSourceSHA||sha(body.result[i])!==r.targetSHA||!Number.isSafeInteger(r.matchedInk)||r.matchedInk<=0||!['exact-retained-selected-target-mask','unchanged-actual-native-show','actual-prior-mounted-target-ink-band','actual-p1-cross-renderer-placement'].includes(r.positionProof)||!Array.isArray(r.boxes)||!r.boxes.length||r.boxes.some(b=>!positionBox(b)||occupied.some(x=>overlap(x,b))||q.photos.some(f=>overlap(f.interiorPixelBox,b))||q.graphicRects.some(g=>overlap(g,b))))return null;
   occupied.push(...r.boxes);rows.push({rowId:i,source:body.lines[i],translation:body.result[i],memberOrdinals:[i],boxes:r.boxes.map(v=>v.slice())});
  }
  return {rows,digest:h(p)};
 }catch{return null;}
}
export function readRetainedOxsCombinedFrameProof(frame,pack){
 try{
  const q=readRetainedOxsCombinedPage(pack,frame?.page);
  return !!q&&frame.retainedCombinedProofSHA===q.proofSHA&&frame.captureRecipe===q.proofSHA&&frame.packageSHA===q.basePackageSHA&&frame.beforeSHA===q.record.beforeSHA&&frame.beforeCaptureSHA===q.record.beforeSHA&&frame.afterSHA===q.record.combinedSHA&&frame.afterCaptureSHA===q.record.combinedSHA&&frame.localCapture!==true&&(frame.retainedSearchProofSHA===undefined?frame.rows===undefined:q.searchProofSHA!==undefined&&frame.retainedSearchProofSHA===q.searchProofSHA&&same(frame.rows,q.searchRows))?q:null;
 }catch{return null;}
}

export function retainedOxsCombinedFrameMatches(frame,pack){return !!readRetainedOxsCombinedFrameProof(frame,pack);}

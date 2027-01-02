// Exact reviewed public filename/footer occurrences; source hashes only.
// A syntactically similar filename or a bare digest is not literal authority.
import catalog from './native-filename-footer-catalog.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {nativeItemOwnershipForPage,captureNativeItemOwnershipRowForDocument} from './native-item-ownership.mjs';
import {readNativeSeedLegacyOwnerMap} from './native-page-text.mjs';
const own=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const dense=(a,n)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&own(a,'length')===n&&Reflect.ownKeys(a).length===n+1&&Array.from({length:n},(_,i)=>own(a,String(i))!==undefined).every(Boolean);
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const byPage=new Map(),sourceKeysByEdition=new Map();
for(const record of catalog){
 const key=record.edition+':'+record.page+':'+record.index;
 if(byPage.has(key))throw Error('duplicate native filename footer');
 const keys=sourceKeysByEdition.get(record.edition)??new Set();keys.add(record.sourceSHA);sourceKeysByEdition.set(record.edition,keys);
 byPage.set(key,Object.freeze({...record,...(record.retainedVariants?{retainedVariants:Object.freeze(record.retainedVariants.map(v=>Object.freeze({...v})))}:{})}));
}
// Candidate source identity only, used also by the independent actual QA
// observer which must additionally reproduce its own native witness.
export function publicFilenameFooterSource(source,context={}){
 try{
  if(typeof source!=='string'||source.length>128||/[^\x20-\x7e]/u.test(source))return null;
  const documentDigest=own(context,'documentDigest'),sourcePage=own(context,'sourcePage'),sourceOrdinal=own(context,'sourceOrdinal'),nativePageLines=own(context,'nativePageLines');
  if(!Number.isSafeInteger(sourcePage)||!Number.isSafeInteger(sourceOrdinal)||typeof documentDigest!=='string')return null;
  const record=byPage.get(documentDigest+':'+sourcePage+':'+sourceOrdinal);
  if(!record||sha(source)!==record.sourceSHA)return null;
  // Alternate exact retained grouping has the same raw edition, source anchor
  // and selected box; only known separately pinned full graphs are eligible.
  const r=[record,...(record.retainedVariants??[]).map(v=>Object.freeze({...record,...v}))].find(v=>dense(nativePageLines,v.count));if(!r)return null;
  // These two exact printed filename+page variants have a separately
  // witnessed original integer. Ordinary filename shape is unchanged.
  if(Object.hasOwn(r,'trailingPrintedPage')){
   const m=source.match(/^.+\.docx ([1-9][0-9]{0,3})$/u);if(!m||m[1]!==r.trailingPrintedPage)return null;
  }else if(!/^.+\.(?:docx?|pdf|pptx?|xlsx?)$/iu.test(source))return null;
  if(r.count>1500||!dense(nativePageLines,r.count))return null;
  const lines=Array.from({length:r.count},(_,i)=>own(nativePageLines,String(i)));
  if(lines.some(v=>typeof v!=='string'||v.length>20000)||lines.reduce((n,v)=>n+v.length,0)>60000||lines[sourceOrdinal]!==source||lines.filter(v=>v===source).length!==1||
     sha(lines[sourceOrdinal-1])!==r.prevSHA||(r.nextBoundary==='end-of-native-source-graph'?sourceOrdinal!==r.count-1||r.nextSHA!==sha(''):sha(lines[sourceOrdinal+1])!==r.nextSHA)||sha(JSON.stringify(lines))!==r.pageLinesSHA)return null;
  return r;
 }catch{return null;}
}
function nativeGraph(context,r){
 const units=own(context,'nativePageUnits'),lines=own(context,'nativePageLines'),view=own(context,'nativePageView');
 if(!view||!dense(units,r.count)||own(context,'nativePageRotation')!==0||own(view,'rotation')!==0)return null;
 const items=(v,n)=>dense(v,n)?Array.from({length:n},(_,i)=>own(v,String(i))):null;
 const bounds=items(own(view,'viewBox'),4),transform=items(own(view,'transform'),6);
 const numbers=['userUnit','scale','rotation','offsetX','offsetY','width','height'].map(k=>own(view,k));
 if(!bounds?.every(finite)||!transform?.every(finite)||!numbers.every(finite)||bounds[2]<=bounds[0]||bounds[3]<=bounds[1]||numbers[0]<=0||numbers[1]!==1||numbers[5]<=0||numbers[6]<=0)return null;
 const rows=[];
 for(let i=0;i<r.count;i++){
  const u=own(units,String(i)),text=own(u,'text'),orig=own(u,'orig'),boxes=own(u,'boxes'),n=own(boxes,'length');
  if(text!==own(lines,String(i))||orig!==text||!Number.isSafeInteger(n)||n<1||n>20||!dense(boxes,n))return null;
  const pieces=[];
  for(let j=0;j<n;j++){
   const b=own(boxes,String(j)),q=['x','y','w','h'].map(k=>own(b,k)),noOverlay=own(b,'noOverlay');
   if(!q.every(finite)||q[2]<0||q[3]<=0||Object.hasOwn(b,'noOverlay')&&typeof noOverlay!=='boolean')return null;
   pieces.push([...q,noOverlay===true]);
  }
  rows.push([text,orig,pieces]);
 }
 const selected=rows[r.index][2];if(selected.length!==1||selected[0][4])return null;
 const [x,y,w,h]=selected[0];if(w<=0||y<bounds[1]||y+h>bounds[1]+(bounds[3]-bounds[1])*.10)return null;
 if(rows.some((u,i)=>i!==r.index&&u[2].some(([a,b,c,d])=>Math.min(a+c,x+w)>Math.max(a,x)&&Math.min(b+d,y+h)>Math.max(b,y))))return null;
 const projection=[bounds,...numbers.slice(0,5),transform,...numbers.slice(5),rows];
 return {selected,projection};
}
// Live product native group: full viewport/ordered source+geometry, exact
// selected bottom-band box and no other intersecting source. No paint or
// learning authority; every caller rechecks before its own commit.
function exactFooterGraph(source,context){
 const r=publicFilenameFooterSource(source,context);if(!r)return false;
 const graph=nativeGraph(context,r);if(!graph||sha(JSON.stringify(graph.selected))!==r.boxSHA||sha(JSON.stringify(graph.projection))!==r.nativeGraphSHA)return false;
 if(r.retainedExactSourceOwner!==true)return true;
 // Same printed footer and exact authored box already have independent
 // original raw provenance on another page of this edition. This current
 // page is admitted only with its own live original extraction owner and
 // exact full source/geometry graph, not a copied skeleton or filename shape.
 const prior=[...byPage.values()].find(x=>!x.retainedExactSourceOwner&&x.edition===r.edition&&x.page===r.priorFooterPage&&x.sourceSHA===r.sourceSHA&&x.boxSHA===r.boxSHA&&x.sourceGeometrySHA===r.sourceGeometrySHA);
 const section=own(context,'nativeSectionRef'),units=own(context,'nativePageUnits'),view=own(context,'nativePageView');
 if(!prior||!section||own(section,'p')!==r.page||own(section,'units')!==units||own(section,'view')!==view)return false;
 const owner=nativeItemOwnershipForPage(section)?.rows[r.index];
 return owner?.role==='native-extraction-source-items-only'&&owner.ordinal===r.index&&owner.sourceSHA===r.sourceSHA&&owner.indices.length===1&&owner.lineItemSHAs.length===1;
}
// A reviewed footer repeated on another page of the same original
// edition retains its role without an extra page-specific text snapshot.
// Its live raw item owner, exact authored box and prior independently
// established geometry are mandatory; a filename-looking sentence or a
// copied native skeleton can never become literal authority.
function recurringNativeFooter(source,context){
 if(typeof source!=='string'||!/^.+\.(?:docx?|pdf|pptx?|xlsx?)$/iu.test(source))return false;
 const edition=own(context,'documentDigest'),page=own(context,'sourcePage'),index=own(context,'sourceOrdinal'),doc=own(context,'nativeDocumentRef'),section=own(context,'nativeSectionRef'),units=own(context,'nativePageUnits'),lines=own(context,'nativePageLines'),view=own(context,'nativePageView');
 // An optional recurring-owner context may be absent while the genuine
 // parser-owned legacy regrouping remains available. Do not throw before
 // that independent exact source proof gets its own admission check.
 if(!doc||!section||!units||!lines||!view)return false;
 const sections=own(doc,'sections');if(!sections)return false;
 if(typeof edition!=='string'||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(index)||index<0||own(doc,'fileDigest')!==edition||
  own(sections,String(page-1))!==section||own(section,'p')!==page||own(section,'units')!==units||own(section,'view')!==view||
  !dense(units,units?.length)||!dense(lines,units.length)||lines[index]!==source||lines.filter(s=>s===source).length!==1)return false;
 const sourceSHA=sha(source),candidates=[...byPage.values()].filter(r=>!r.retainedExactSourceOwner&&r.edition===edition&&r.page!==page&&r.sourceSHA===sourceSHA&&!Object.hasOwn(r,'trailingPrintedPage'));
 if(!candidates.length)return false;
 const graph=nativeGraph(context,{count:units.length,index});if(!graph)return false;
 const boxSHA=sha(JSON.stringify(graph.selected)),owner=captureNativeItemOwnershipRowForDocument(doc,page,index);
 if(!owner?.current()||owner.owner.role!=='native-extraction-source-items-only'||owner.owner.sourceSHA!==sourceSHA||owner.owner.indices.length!==1||owner.owner.lineItemSHAs.length!==1)return false;
 // The catalog's sourceGeometrySHA uses its historical canonical owner
 // graph, not the private native item's different geometry fingerprint.
 // Compare the same exact authored box encoding from the prior witness;
 // the live private owner separately verifies its actual raw geometry.
 return candidates.some(r=>r.boxSHA===boxSHA)&&owner.current();
}
export function verifiedPublicFilenameFooterLiteral(source,context={}){
 try{
  // Neither the direct, recurring nor legacy remap path may establish a
  // literal outside the immutable reviewed edition+source relation. Do
  // not reprove the entire native page graph for ordinary prose on every
  // owner/group-current check. A positive match still needs the identical
  // live native geometry, occurrence and original owner proofs below.
  const edition=own(context,'documentDigest'),possible=sourceKeysByEdition.get(edition);
  if(!possible||typeof source!=='string'||!/^.+\.(?:docx?|pdf|pptx?|xlsx?)(?: [1-9][0-9]*)?$/iu.test(source)||!possible.has(sha(source)))return false;
  if(exactFooterGraph(source,context)||recurringNativeFooter(source,context))return true;
  // An independently recovered native paragraph may have changed the page
  // graph while the original footer owner is byte-for-byte unchanged.
  // Use only the parser's private raw-member remap, not caller skeletons,
  // filename shape, old ordinal or historical text alone.
  const section=own(context,'nativeSectionRef'),page=own(context,'sourcePage'),i=own(context,'sourceOrdinal'),units=own(context,'nativePageUnits'),lines=own(context,'nativePageLines'),view=own(context,'nativePageView');
  if(!section||own(section,'p')!==page||own(section,'units')!==units||own(section,'view')!==view||own(context,'nativePageRotation')!==0||
   !Number.isSafeInteger(i)||!dense(units,units?.length)||!dense(lines,units.length)||lines[i]!==source||lines.filter(x=>x===source).length!==1||units.some((u,n)=>own(u,'orig')!==lines[n]||own(u,'text')!==lines[n]))return false;
  const proof=readNativeSeedLegacyOwnerMap(section);if(!proof?.current())return false;
  const legacy=proof.legacy,priorLines=legacy.units.map(u=>u.orig),old=priorLines.flatMap((v,n)=>v===source?[n]:[]);
  if(old.length!==1||proof.map(old)?.[0]!==i||!proof.current())return false;
  const prior={documentDigest:own(context,'documentDigest'),sourcePage:page,sourceOrdinal:old[0],nativePageLines:priorLines,nativePageUnits:legacy.units,nativePageRotation:legacy.view.rotation,nativePageView:legacy.view};
  return exactFooterGraph(source,prior)&&proof.current()&&proof.map(old)?.[0]===i&&proof.current();
 }catch{return false;}
}

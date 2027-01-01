// Source-specific admission for a genuinely complete, undamaged, one-native-item
// primary body reading. No generic association, literal or paint authority.
import catalog from './public-reconstructed-body-catalog.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument,readPublicReconstructedPrimaryGroups} from './public-reconstructed-body-reading.mjs';
import {nativeContextualDisplayFrame} from './native-artwork-source.mjs';
import {readPublicPrimaryBodyReading} from './public-technical-phrases.mjs';
import {renderUnitRevision} from './render-unit-revision.mjs';
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const data=(x,keys)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(x,k)??{},'value'));
const dense=(x,n)=>Array.isArray(x)&&Object.getPrototypeOf(x)===Array.prototype&&x.length===n&&Reflect.ownKeys(x).length===n+1&&Array.from({length:n},(_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(x,String(i))??{},'value')).every(Boolean);
const num=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<16384;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const box=b=>({x:b.x,y:b.y,w:b.w,h:b.h});
const scoped=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
export function legacyPrimarySingleWire(edition,p){
 try{
  if(!hash(edition)||!data(p,['pageNumber','view','displayRotation','rows'])||!Number.isSafeInteger(p.pageNumber)||p.pageNumber<1||p.displayRotation!==0||!dense(p.view,4)||!p.view.every(num)||p.view[0]>=p.view[2]||p.view[1]>=p.view[3]||!dense(p.rows,1))return null;
  const r=p.rows[0];if(!data(r,['kind','rowIndex','original','localized','current','group','revision','boxes'])||r.kind!=='legacy-primary-single'||!Number.isSafeInteger(r.rowIndex)||r.rowIndex<0||r.rowIndex>249||!Number.isSafeInteger(r.revision)||r.revision<1||typeof r.original!=='string'||r.original.length>240||typeof r.localized!=='string'||r.localized.length>96||r.localized!==r.current||!/[\p{Script=Han}]/u.test(r.localized)||!dense(r.boxes,1))return null;
  const b=r.boxes[0];if(!data(b,['x','y','w','h'])||![b.x,b.y,b.w,b.h].every(num)||b.w<8||b.h<8||b.h>18)return null;
  const q=scoped(b);if(q[0]<p.view[0]||q[1]<p.view[1]||q[2]>p.view[2]||q[3]>p.view[3])return null;
  const entries=catalog.filter(e=>e.edition===edition&&e.page===p.pageNumber&&e.rotation===0&&e.nativeGroups===true);
  if(entries.length!==1)return null;const e=entries[0],pins=(e.legacyCompletePrimary??[]).filter(pin=>r.group==='public-legacy-complete-'+edition+':'+p.pageNumber+':'+pin.member&&e.members[pin.member]?.index===r.rowIndex&&pin.sourceSHA===sha(r.original)&&pin.targetSHA===sha(r.localized)&&e.members[pin.member].target===r.localized);
  if(pins.length!==1)return null;
  return {pageNumber:p.pageNumber,view:p.view.slice(),displayRotation:0,rows:[{kind:r.kind,rowIndex:r.rowIndex,original:r.original,localized:r.localized,current:r.current,group:r.group,revision:r.revision,boxes:[box(b)]}]};
 }catch{return null;}
}
function eligible(section,i,sourceSHA){
 const u=section?.units?.[i],ownership=nativeItemOwnershipForPage(section),o=ownership?.rows[i];
 if(!u||u.boxes?.length!==1||u.boxes[0].noOverlay||u.orig!==u.text||sha(u.orig)!==sourceSHA||o?.sourceSHA!==sourceSHA||o.indices.length!==1||o.lineItemSHAs.length!==1||o.role!=='native-extraction-source-items-only')return null;
 // Unbound foreign page items are not promoted to owners. The worker's
 // actual raw item/neighbor fence and complete original-clean-final proof
 // must independently retain them, even when a page has an unbound item.
 const b=u.boxes[0],q=scoped(b);
 if(section.units.some(v=>v!==u&&v.boxes.some(x=>overlap(q,scoped(x)))))return null;
 return u;
}
export function legacyPrimarySingleHostIntent({edition,section,groups,readGroups,current,revision}={}){
 try{
  if(typeof current!=='function'||typeof readGroups!=='function'||!current()||readGroups()!==groups||section.view.rotation!==0)return null;
  const candidates=[];
  for(const g of groups??[]){
   if(!g.legacyCompletePrimary||g.nativeOnly!==true||g.rows.length!==1||g.rows[0].literal!==false)continue;
   const r=g.rows[0],u=eligible(section,r.index,r.sourceSHA),mark=u&&readPublicPrimaryBodyReading(u);
   if(!u||u.tr||!mark||mark.primaryOnly!==true||mark.nativeOnly!==true||mark.paintAuthority!==false||mark.group!==g.group||mark.sourceSHA!==r.sourceSHA||mark.targetSHA!==r.targetSHA||mark.text!==r.target)continue;
   const wire=legacyPrimarySingleWire(edition,{pageNumber:section.p,view:section.view.viewBox.slice(),displayRotation:0,rows:[{kind:'legacy-primary-single',rowIndex:r.index,original:u.orig,localized:r.target,current:r.target,group:g.group,revision,boxes:[box(u.boxes[0])]}]});
   if(wire)candidates.push({g,r,u,mark,wire});
  }
  if(candidates.length!==1)return null;
  const {g,r,u,mark,wire}=candidates[0],units=section.units,view=section.view,viewBox=view.viewBox,boxRef=u.boxes[0],boxArray=u.boxes,rev=renderUnitRevision(u),snapshot=JSON.stringify([wire,units.map(v=>[v.orig,v.text,v.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay])]),nativeItemOwnershipForPage(section)]);let valid=true;
  const live=()=>{if(!valid)return false;try{return valid=current()&&readGroups()===groups&&section.units===units&&section.view===view&&view.viewBox===viewBox&&section.units[r.index]===u&&u.boxes===boxArray&&u.boxes[0]===boxRef&&!u.tr&&renderUnitRevision(u)===rev&&readPublicPrimaryBodyReading(u)===mark&&eligible(section,r.index,r.sourceSHA)===u&&JSON.stringify([wire,units.map(v=>[v.orig,v.text,v.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay])]),nativeItemOwnershipForPage(section)])===snapshot;}catch{return valid=false;}};
  return live()?{section,unit:u,wire,current:live}:null;
 }catch{return null;}
}
// Worker independently reopens complete exact original source; only the new
// legacy source proof can brand a target. No caller-provided source marker.
const targets=new WeakMap();
export async function verifyLegacyPrimarySingleWorker({source,sourceSha,request,open,OPS,signal}={}){
 const wire=legacyPrimarySingleWire(sourceSha,request);
 if(!wire||!(source instanceof Uint8Array)||source.length>8*1024*1024||typeof open!=='function'||!OPS||signal?.aborted)return null;
 let task;
 try{
  const bytes=source.slice(),digest=await crypto.subtle.digest('SHA-256',bytes);
  if(Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')!==sourceSha)return null;
  task=open(bytes.slice());const pdf=await task.promise;if(!Number.isSafeInteger(pdf.numPages)||wire.pageNumber>pdf.numPages)return null;
  const sections=[],raws=[];let selected;
  for(let p=1;p<=pdf.numPages;p++){if(signal?.aborted)return null;const pg=await pdf.getPage(p),raw=await pg.getTextContent();raws.push(raw);sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);if(p===wire.pageNumber)selected=pg;}
  const section=sections[wire.pageNumber-1],r=wire.rows[0],u=eligible(section,r.rowIndex,sha(r.original));
  if(!u||u.orig!==r.original||!same(box(u.boxes[0]),r.boxes[0])||!same(section.view.viewBox,wire.view))return null;
  const token=await preparePublicReconstructedBodyReading({source:bytes,edition:sourceSha,pageCount:sections.length,raw:raws[wire.pageNumber-1],section,sections});
  if(!token||!sealPublicReconstructedBodyDocument(token,sections))return null;
  const groups=readPublicReconstructedPrimaryGroups(readPublicReconstructedBodyReading(token),{edition:sourceSha,section,sections});
  const found=groups?.filter(g=>g.legacyCompletePrimary&&g.nativeOnly===true&&g.group===r.group&&g.rows.length===1&&g.rows[0].index===r.rowIndex&&g.rows[0].literal===false&&g.rows[0].target===r.localized&&g.rows[0].sourceSHA===sha(r.original)&&g.rows[0].targetSHA===sha(r.localized));
  if(found?.length!==1||signal?.aborted)return null;
  const list=await selected.getOperatorList(),frame=nativeContextualDisplayFrame({source:r.original,target:r.localized,box:u.boxes[0],items:raws[wire.pageNumber-1].items,list,ops:OPS,viewport:selected.getViewport({scale:2}),rotation:0});
  if(!frame||signal?.aborted||readPublicReconstructedPrimaryGroups(readPublicReconstructedBodyReading(token),{edition:sourceSha,section,sections})!==groups)return null;
  const target=Object.freeze({kind:'legacy-primary-single',original:r.original,localized:r.localized,box:Object.freeze(box(u.boxes[0]))});
  targets.set(target,{sourceSha,pageNumber:wire.pageNumber});
  return target;
 }catch{return null;}finally{if(task)await task.destroy().catch(()=>{});}
}
export function isVerifiedLegacyPrimarySingleTarget(t,{sourceSha,pageNumber}={}){const x=targets.get(t);return !!x&&x.sourceSha===sourceSha&&x.pageNumber===pageNumber;}

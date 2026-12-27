// Current app body -> exact native damaged carrier. This first host lane
// accepts only the complete selected paint-owner set it independently
// proves. Competing artwork/owner groups are not overwritten or dropped.
import {readNativeMainBodyProjection} from './native-main-body-projection.mjs';
import {captureNativeReviewedDamagedPhysicalIntent,prepareNativeReviewedDamagedPhysicalSource} from './native-reviewed-damaged-physical-source.mjs';
import {prepareReviewedLogicalRolePageOmission,prepareBoundedReviewedDamagedNeighbourVisibility,prepareReviewedDamagedOrdinaryCombinedOmission} from './native-logical-role-page-omission.mjs';
import {prepareReviewedDamagedLogicalRolePreview,readReviewedDamagedLogicalRolePreviewHost,prepareReviewedDamagedLogicalRoleCarrier,readReviewedDamagedLogicalRoleHost,verifyReviewedDamagedLogicalRoleCarrierPreview,verifyReviewedDamagedLogicalRoleVisiblePreview,verifyReviewedDamagedLogicalRoleCarrierReopen} from './native-logical-role-physical-candidate.mjs';
import {prepareReviewedSingletonHostRasterContext} from './pdf-native-display-replacement.mjs';
import {denseOwnDataArray} from './source-graphic-inventory.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const registrations=new WeakMap(),preparedHosts=new WeakMap(),preparedPreviews=new WeakMap(),preparedCollections=new WeakMap(),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const own=(o,k,optional=false)=>{const d=Object.getOwnPropertyDescriptor(o,k);if(!d&&optional&&!Reflect.has(o,k))return undefined;if(!d||!Object.hasOwn(d,'value'))throw Error('host-own-data');return d.value;};
const exactArray=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&denseOwnDataArray(a)&&Reflect.ownKeys(a).length===a.length+1;
const snapshotArray=a=>{if(!exactArray(a))throw Error('host-array');return Array.prototype.slice.call(a);};
const arrayCurrent=(a,b)=>exactArray(a)&&a.length===b.length&&b.every((v,i)=>a[i]===v);
function snapshotRegistration(doc,body,view){
 const sections=own(doc,'sections'),sectionRefs=snapshotArray(sections),label=own(body,'label'),matches=sectionRefs.filter(s=>own(s,'label')===label);
 if(matches.length!==1)return null;const section=matches[0],page=own(section,'p'),edition=own(doc,'fileDigest');
 if(!Number.isSafeInteger(page)||sections[page-1]!==section)return null;
 const units=own(section,'units'),unitRefs=snapshotArray(units),lines=own(body,'lines'),raw=own(body,'result'),unresolved=own(body,'unresolved'),lineCopy=snapshotArray(lines),rawCopy=snapshotArray(raw),unresolvedCopy=snapshotArray(unresolved);
 const groups=own(view,'splitGroups'),groupRefs=snapshotArray(groups),ordinaryGroups=own(view,'groups'),ordinaryRefs=snapshotArray(ordinaryGroups),target=own(view,'result'),targets=snapshotArray(target);
 if(ordinaryRefs.length||!groupRefs.length||groupRefs.length>4||unitRefs.length!==lineCopy.length||rawCopy.length!==lineCopy.length||unresolvedCopy.length!==lineCopy.length||targets.length!==lineCopy.length)return null;
 const records=groupRefs.map(g=>{const members=own(g,'members'),memberRefs=snapshotArray(members);if(memberRefs.length!==1)throw Error('host-member');const m=memberRefs[0],ordinal=own(m,'ordinal')-1;if(own(m,'page')!==page||!Number.isSafeInteger(ordinal)||ordinal<0||ordinal>=units.length)throw Error('host-member');return {g,members,memberRefs,m,ordinal,sourceSHA:own(g,'sourceSHA'),targetSHA:own(g,'targetSHA'),originalSHA:own(m,'originalSourceSHA'),logicalSHA:own(m,'logicalSourceSHA')};});
 const ordinals=records.map(r=>r.ordinal).sort((a,b)=>a-b);if(new Set(ordinals).size!==ordinals.length)return null;
 const rowData=unitRefs.map(u=>{const boxes=own(u,'boxes'),boxRefs=snapshotArray(boxes),boxValues=boxRefs.map(b=>['x','y','w','h','noOverlay','text'].map(k=>own(b,k,true)));return {u,boxes,boxRefs,boxValues,orig:own(u,'orig'),text:own(u,'text'),tr:own(u,'tr',true)};});
 const structural=()=>{try{return own(doc,'sections')===sections&&own(doc,'fileDigest')===edition&&arrayCurrent(sections,sectionRefs)&&own(section,'p')===page&&own(section,'label')===label&&own(section,'units')===units&&arrayCurrent(units,unitRefs)&&own(body,'label')===label&&own(body,'lines')===lines&&own(body,'result')===raw&&own(body,'unresolved')===unresolved&&arrayCurrent(lines,lineCopy)&&arrayCurrent(raw,rawCopy)&&arrayCurrent(unresolved,unresolvedCopy)&&own(view,'groups')===ordinaryGroups&&arrayCurrent(ordinaryGroups,ordinaryRefs)&&own(view,'splitGroups')===groups&&arrayCurrent(groups,groupRefs)&&own(view,'result')===target&&arrayCurrent(target,targets)&&records.every(r=>own(r.g,'members')===r.members&&arrayCurrent(r.members,r.memberRefs)&&own(r.m,'page')===page&&own(r.m,'ordinal')===r.ordinal+1&&own(r.g,'sourceSHA')===r.sourceSHA&&own(r.g,'targetSHA')===r.targetSHA&&own(r.m,'originalSourceSHA')===r.originalSHA&&own(r.m,'logicalSourceSHA')===r.logicalSHA)&&rowData.every(r=>own(r.u,'orig')===r.orig&&own(r.u,'text')===r.text&&own(r.u,'tr',true)===r.tr&&own(r.u,'boxes')===r.boxes&&arrayCurrent(r.boxes,r.boxRefs)&&r.boxRefs.every((b,i)=>['x','y','w','h','noOverlay','text'].every((k,j)=>own(b,k,true)===r.boxValues[i][j])));}catch{return false;}};
 return {section,page,edition,ordinals,structural};
}

export function createReviewedDamagedHostCollection(){
 const pages=new Map();
 return Object.freeze({
  register(doc,body,view,readOrdinary){
   try{if(typeof readOrdinary!=='function')return false;
    const snap=snapshotRegistration(doc,body,view);if(!snap||!snap.structural()||readNativeMainBodyProjection(view,doc,body)!==view||!snap.structural())return false;
    const {section,page,ordinals}=snap,token=Object.freeze({});let valid=true;
    const current=()=>{try{return valid=valid&&pages.get(page)===token&&snap.structural()&&readNativeMainBodyProjection(view,doc,body)===view&&snap.structural();}catch{return valid=false;}};
    registrations.set(token,{doc,body,view,section,page,ordinals:Object.freeze(ordinals),readOrdinary,current});pages.set(page,token);return current();
   }catch{return false;}
  },
  currentView(doc,body,view){
   try{const section=snapshotArray(own(doc,'sections')).find(s=>own(s,'label')===own(body,'label')),token=pages.get(own(section,'p')),r=registrations.get(token);return r?.doc===doc&&r.body===body&&r.view===view&&r.current();}catch{return false;}
  },
  captureMany(doc,selection,cover,current){
   try{
    if(typeof current!=='function'||selection!==null&&(!Number.isSafeInteger(selection)||selection<1))return null;
    const sections=own(doc,'sections'),sectionRefs=snapshotArray(sections),selected=selection===null?sectionRefs.map((s,i)=>{if(own(s,'p')!==i+1)throw Error('host-page');return i+1;}):[selection];
    if(!selected.length||!sections[selected.at(-1)-1])return null;
    const coverSelection=own(cover,'selection'),coverPages=own(cover,'pages'),coverRefs=snapshotArray(coverPages),coverCurrent=own(cover,'current');
    if(coverSelection!==selection||typeof coverCurrent!=='function'||coverRefs.length<2||coverRefs.length>4)return null;
    const coverRows=coverRefs.map(v=>({entry:v,page:own(v,'page'),view:own(v,'view')}));
    if(coverRows.some((v,i)=>!selected.includes(v.page)||i&&coverRows[i-1].page>=v.page))return null;
    const registrationsForScope=()=>selected.map(p=>pages.get(p)).filter(t=>registrations.get(t)?.doc===doc);
    const tokens=registrationsForScope(),rows=tokens.map(t=>registrations.get(t));
    if(rows.length!==coverRows.length||rows.some((r,i)=>r.page!==coverRows[i].page||r.view!==coverRows[i].view))return null;
    const structural=()=>own(doc,'sections')===sections&&arrayCurrent(sections,sectionRefs)&&own(cover,'selection')===selection&&own(cover,'pages')===coverPages&&arrayCurrent(coverPages,coverRefs)&&own(cover,'current')===coverCurrent&&coverRows.every(r=>own(r.entry,'page')===r.page&&own(r.entry,'view')===r.view)&&same(registrationsForScope().map(t=>registrations.get(t).page),rows.map(r=>r.page))&&registrationsForScope().every((t,i)=>t===tokens[i]);
    let valid=true;const live=()=>{try{return valid=valid&&structural()&&rows.every(r=>r.current())&&current()===true&&coverCurrent()===true&&rows.every(r=>r.current())&&structural();}catch{return valid=false;}};
    if(!live())return null;
    // The selected page ledger is sealed here, before any candidate is made.
    // No caller subset or replay can become the complete collection.
    const scope=Object.freeze(rows.map(r=>Object.freeze({page:r.page,ordinals:r.ordinals})));let used=false;
    return Object.freeze({pages:scope,current:live,prepare:async options=>{
     if(used)return null;used=true;return prepareHostCollection(doc,rows,scope,live,options);
    }});
   }catch{return null;}
  },
  capture(doc,selected,current){
   try{if(typeof current!=='function')return null;const requested=snapshotArray(selected);if(requested.some(p=>!Number.isSafeInteger(p)||p<1)||new Set(requested).size!==requested.length)return null;
    const found=requested.map(p=>pages.get(p)).filter(t=>registrations.get(t)?.doc===doc);
    if(found.length!==1)return null;const token=found[0],r=registrations.get(token);let valid=true;
    const selectedCurrent=()=>arrayCurrent(selected,requested)&&requested.every(p=>p!==r.page||pages.get(p)===token);
    const live=()=>{try{return valid=valid&&selectedCurrent()&&r.current()&&current()===true&&r.current()&&selectedCurrent();}catch{return valid=false;}};
    const matchesCover=cover=>{try{const p=own(cover,'page'),v=own(cover,'view'),check=own(cover,'current');return p===r.page&&v===r.view&&typeof check==='function'&&live()&&check()===true&&own(cover,'page')===p&&own(cover,'view')===v&&own(cover,'current')===check&&live();}catch{return false;}};
    return live()?Object.freeze({page:r.page,ordinals:Object.freeze(r.ordinals.slice()),matchesCover,current:live,prepare:options=>prepareHost(r,live,options),preparePreview:options=>prepareHost(r,live,options,null,true)}):null;
   }catch{return null;}
  }
 });
}
async function prepareHost(r,current,{source,sourceSha,ordinaryOrdinals,open,OPS,createCanvas,signal,onStage,displayScale=1}={},sharedSourceSeal=null,previewOnly=false){
 try{
  if(!reviewedFixedBytes(source)||source.byteLength>16*1024*1024||sourceSha!==own(r.doc,'fileDigest')||!exactArray(ordinaryOrdinals)||ordinaryOrdinals.length>1||r.ordinals.length+ordinaryOrdinals.length>4)return null;
  const sourceSeal=sharedSourceSeal??copyReviewedFixedBytes(source),requested=ordinaryOrdinals,selected=Object.freeze(snapshotArray(requested));
  if(selected.some(i=>!Number.isSafeInteger(i)||i<0||i>=r.section.units.length))return null;
  const ordinary=selected.map(i=>r.section.units[i]);if(ordinary.some((u,i)=>!u||r.ordinals.includes(selected[i])||u.tr===null||typeof u.tr!=='string'||u.tr===u.orig||r.body.lines[selected[i]]!==u.orig||r.body.result[selected[i]]!==u.tr||r.body.unresolved?.[selected[i]]===true))return null;
  let valid=true;const structural=()=>arrayCurrent(requested,selected)&&equalReviewedFixedBytes(source,sourceSeal)&&own(r.doc,'fileDigest')===sourceSha;
  const live=()=>{try{return valid=valid&&!signal?.aborted&&structural()&&current()===true&&structural();}catch{return valid=false;}};
  if(!live())return null;ordinaryOrdinals=selected;
  const intent=captureNativeReviewedDamagedPhysicalIntent({doc:r.doc,body:r.body,view:r.view,ordinals:r.ordinals,current:live});
  if(!intent)return null;const proof=await prepareNativeReviewedDamagedPhysicalSource({intent,source,open,OPS,current:live});if(!proof||!live())return null;
  let omission=await prepareReviewedLogicalRolePageOmission({source,sourceSha,pageNumber:r.page,ordinals:r.ordinals,open,OPS,current:live,reviewedDamagedSource:proof,reviewedDamagedIntent:intent});if(!omission||!live())return null;
  if(ordinary.length){
   const u=ordinary[0],target=u.tr,pair=await r.readOrdinary(u,live);if(!pair||pair.target!==target||u.tr!==target||!live())return null;
   const targets=u.boxes.map(b=>({scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],original:u.boxes.length===1?u.orig:b.text}));
   const args={damagedOmission:omission,original:source,pageNumber:r.page,targets,open,OPS,current:live};
   const neighbour=await prepareBoundedReviewedDamagedNeighbourVisibility({...args,source,sourceSha});if(!neighbour||!live())return null;
   const cleanNeighbour=await prepareBoundedReviewedDamagedNeighbourVisibility({...args,source:omission.bytes,sourceSha:omission.binding.sha});if(!cleanNeighbour||!live())return null;
   omission=await prepareReviewedDamagedOrdinaryCombinedOmission({damagedOmission:omission,original:source,neighbour,cleanNeighbour,receipt:pair.receipt,doc:r.doc,unit:u,target,terms:pair.terms,open,OPS,current:live});if(!omission||!live())return null;
  }
  const carrier=await (previewOnly?prepareReviewedDamagedLogicalRolePreview:prepareReviewedDamagedLogicalRoleCarrier)({source,omission,open,OPS,createCanvas,signal,onStage,...(previewOnly?{displayScale}:{})});if(!carrier||!live())return null;
  const host=(previewOnly?readReviewedDamagedLogicalRolePreviewHost:readReviewedDamagedLogicalRoleHost)(carrier,source),expected=[...r.ordinals,...ordinaryOrdinals].sort((a,b)=>a-b);
  if(!host?.current()||!same(host.binding.ordinals,expected)||!live())return null;
  const prepared=Object.freeze({host,carrier,source,page:r.page,current:()=>live()&&host.current(),section:r.section});(previewOnly?preparedPreviews:preparedHosts).set(prepared,{doc:r.doc,source,carrier,omission});return prepared;
 }catch{return null;}
}
async function prepareHostCollection(doc,rows,scope,current,{source,sourceSha,ordinaryByPage,open,OPS,createCanvas,signal,onStage}={}){
 try{
  if(!reviewedFixedBytes(source)||source.byteLength>16*1024*1024||sourceSha!==own(doc,'fileDigest')||!exactArray(ordinaryByPage)||ordinaryByPage.length!==rows.length)return null;
  const originalRows=snapshotArray(ordinaryByPage),plans=originalRows.map((entry,i)=>{const page=own(entry,'page'),ordinals=own(entry,'ordinals'),selected=snapshotArray(ordinals);if(page!==rows[i].page||selected.length>1||selected.some(n=>!Number.isSafeInteger(n)||n<0))throw Error('host-plan');return {entry,page,ordinals,selected};});
  const seal=copyReviewedFixedBytes(source),structural=()=>equalReviewedFixedBytes(source,seal)&&own(doc,'fileDigest')===sourceSha&&arrayCurrent(ordinaryByPage,originalRows)&&plans.every(p=>own(p.entry,'page')===p.page&&own(p.entry,'ordinals')===p.ordinals&&arrayCurrent(p.ordinals,p.selected));
  let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&structural()&&current()===true&&structural();}catch{return valid=false;}};
  if(!live())return null;const parts=[];
  for(const [i,row] of rows.entries()){
   if(!live())return null;
   const prepared=await prepareHost(row,live,{source,sourceSha,ordinaryOrdinals:plans[i].ordinals,open,OPS,createCanvas,signal,onStage},seal);
   if(!prepared||!live()||preparedHosts.get(prepared)?.doc!==doc||prepared.page!==scope[i].page)return null;
   parts.push(prepared);
  }
  const frozen=Object.freeze(parts.slice()),terminal=()=>{try{return valid=valid&&live()&&frozen.every(p=>p.current())&&live();}catch{return valid=false;}};
  if(!terminal())return null;
  const collection=Object.freeze({pages:Object.freeze(scope.map(r=>r.page)),current:terminal});
  const carriers=Object.freeze(frozen.map(p=>preparedHosts.get(p).carrier));preparedCollections.set(collection,{doc,source,parts:frozen,carriers});return collection;
 }catch{return null;}
}
// Exact selected damaged page's source omission only; a neighboring
// page must independently prove its own glyphs/graphics against original.
export function readReviewedDamagedHostBoundOmission(host,doc,source,page){
 try{
  if(!Number.isSafeInteger(page)||page<1)return null;
  const collection=preparedCollections.get(host);
  if(collection){if(collection.doc!==doc||collection.source!==source||!host.current())return null;const part=collection.parts.find(p=>p.page===page);return part&&host.current()?readReviewedDamagedHostBoundOmission(part,doc,source,page):null;}
  const r=preparedHosts.get(host);return r?.doc===doc&&r.source===source&&host.page===page&&host.current()?r.omission:null;
 }catch{return null;}
}
export function readReviewedDamagedHostBoundCarriers(collection,doc,source){
 try{const r=preparedCollections.get(collection);if(!r||r.doc!==doc||r.source!==source||!collection.current())return null;
  return r.parts.every((p,i)=>readReviewedDamagedHostBoundCarrier(p,doc,source)===r.carriers[i])&&collection.current()?r.carriers:null;
 }catch{return null;}
}
// Composition may consume only this exact independently proved wrapper,
// bound to the original live extraction document, not a bare raw carrier.
export function readReviewedDamagedHostBoundCarrier(prepared,doc,source){
 try{const r=preparedHosts.get(prepared);return r?.doc===doc&&r.source===source&&prepared.current()?r.carrier:null;}catch{return null;}
}
export async function renderReviewedDamagedHostPreview({prepared,canvases,open,signal,current=()=>false}={}){
 try{if(!preparedHosts.has(prepared)&&!preparedPreviews.has(prepared)||!exactArray(canvases)||canvases.length!==2||!canvases[0]||!canvases[1]||canvases[0]===canvases[1])return null;const frames=snapshotArray(canvases);let valid=true;const live=()=>{try{return valid=valid&&arrayCurrent(canvases,frames)&&!signal?.aborted&&prepared.current()&&current()===true&&arrayCurrent(canvases,frames)&&prepared.current();}catch{return valid=false;}};if(!live())return null;
  const bytes=prepared.host.read();if(!bytes)return null;let viewport=null;
  for(const [i,data] of [prepared.source,bytes].entries()){
   let task,page;try{if(!live())return null;task=open(copyReviewedFixedBytes(data),{disableFontFace:false,fontExtraProperties:true});const pdf=await task.promise;page=await pdf.getPage(prepared.page);const v=page.getViewport({scale:1});if(page.rotate!==0||Math.max(v.width,v.height)>1200||viewport&&!same(viewport.transform,v.transform))return null;viewport=v;
    const canvas=canvases[i];canvas.width=Math.ceil(v.width);canvas.height=Math.ceil(v.height);if(!prepareReviewedSingletonHostRasterContext(canvas))return null;await page.render({canvas,viewport:v,background:'white'}).promise;
   }finally{page?.cleanup();await task?.destroy();}
  }
  if(!live()||!await (preparedPreviews.has(prepared)?verifyReviewedDamagedLogicalRoleVisiblePreview:verifyReviewedDamagedLogicalRoleCarrierPreview)({token:prepared.carrier,source:prepared.source,before:frames[0],after:frames[1]})||!live())return null;
  return Object.freeze({viewport,current:live});
 }catch{return null;}
}
// Pixel-only composition: preserve every prior owner and every pixel other
// than the independently proved new damaged delta. Never a PDF Save token.
export function mergeReviewedDamagedPreviewPixels(original,base,visible,width,height,protectedBoxes){
 try{
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>1440000||
   ![original,base,visible].every(x=>reviewedFixedBytes(x)&&x.length===width*height*4)||original===base||original===visible||base===visible||original.buffer===base.buffer||original.buffer===visible.buffer||base.buffer===visible.buffer||
   !exactArray(protectedBoxes)||protectedBoxes.length>2048)return null;
  const boxes=snapshotArray(protectedBoxes).map(q=>{const copy=snapshotArray(q);if(copy.length!==4||!copy.every(Number.isFinite)||copy[0]>=copy[2]||copy[1]>=copy[3])throw Error('protected-box');return copy;});
  const merged=copyReviewedFixedBytes(base);let changed=0;
  const pixelEqual=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3];
  for(let i=0;i<merged.length;i+=4){if(pixelEqual(original,visible,i))continue;const x=i/4%width,y=Math.floor(i/4/width);
   if(!pixelEqual(original,base,i)||boxes.some(q=>x+1>q[0]&&x<q[2]&&y+1>q[1]&&y<q[3]))return null;
   merged[i]=visible[i];merged[i+1]=visible[i+1];merged[i+2]=visible[i+2];merged[i+3]=visible[i+3];changed++;
  }
  return changed?Object.freeze({merged,changed}):null;
 }catch{return null;}
}
// Shared retained Preview footprint collector. Every existing owned or
// protected role contributes to the same exact pixel guard in both routes.
export function collectReviewedPreviewHardFootprints({stampedRegions,placements,protectedPaint,displayRows,compositeProtected,directProtectedHalos,fo13PageRasters,mixedScopes,scoped,scopedRanges,bands,physical}){
 return [...stampedRegions.map(q=>physical(q)),...placements.flatMap(p=>p.boxes??[]),...protectedPaint,
 ...displayRows.map(r=>physical(r.protectedScope??r.scope)),...compositeProtected.map(q=>physical(q)),...directProtectedHalos.map(q=>physical(q,1)),
 ...fo13PageRasters.map(q=>physical(q)),...mixedScopes.map(q=>physical(q)),...scoped.map(r=>physical(r.scope)),...scopedRanges,...bands.map(q=>physical(q))];
}
export async function mergeReviewedDamagedHostPreview({prepared,before,after,viewport,protectedBoxes,open,createCanvas,signal,current=()=>false,postCommit=()=>true}={}){
 let scratch=null,task=null,page=null,rollback=null,checkFrame=null,hardDrift=false;
 try{
  // Capture the actual existing ordinary plate BEFORE any owner/current
  // callback. A callback cannot substitute a different baseline.
  if(!preparedPreviews.has(prepared)||before===after||signal?.aborted||typeof current!=='function'||typeof postCommit!=='function'||!exactArray(protectedBoxes)||before.width!==after.width||before.height!==after.height)return null;
  const width=before.width,height=before.height,boxRefs=snapshotArray(protectedBoxes),boxes=boxRefs.map(snapshotArray),scale=viewport.scale,transform=snapshotArray(viewport.transform);
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width>1200||height>1200)return null;
  const read=c=>{const data=c.getContext('2d',{willReadFrequently:true})?.getImageData(0,0,width,height)?.data;
   if(!reviewedFixedBytes(data,true))throw Error('fixed-preview-pixels');return new Uint8Array(data.buffer,data.byteOffset,data.byteLength);};
  const original=copyReviewedFixedBytes(read(before)),base=copyReviewedFixedBytes(read(after));let expectedAfter=base,valid=true;
  const structural=()=>before.width===width&&before.height===height&&after.width===width&&after.height===height&&viewport.scale===scale&&arrayCurrent(viewport.transform,transform)&&arrayCurrent(protectedBoxes,boxRefs)&&boxRefs.every((q,i)=>arrayCurrent(q,boxes[i]));
  const frameCurrent=checkFrame=()=>{try{const ok=structural()&&equalReviewedFixedBytes(read(before),original)&&equalReviewedFixedBytes(read(after),expectedAfter);if(!ok)hardDrift=true;return ok;}catch{hardDrift=true;return false;}};
  const live=()=>{if(!valid||signal?.aborted)return valid=false;try{
   // Check after EACH distinct callback, not only once after both;
   // otherwise one could alter C and the next restore it (observed ABA).
   if(!frameCurrent())return valid=false;
   const owner=prepared.current();if(!frameCurrent()||owner!==true)return valid=false;
   const caller=current();if(!frameCurrent()||caller!==true)return valid=false;
   return true;
  }catch{frameCurrent();return valid=false;}};
  if(!live())return null;
  const bytes=prepared.host.read();if(!bytes||!live())return null;
  scratch=createCanvas(width,height);if(!live()||scratch===before||scratch===after||!prepareReviewedSingletonHostRasterContext(scratch))return null;
  task=open(copyReviewedFixedBytes(bytes),{disableFontFace:false,fontExtraProperties:true});const pdf=await task.promise;if(!live())return null;page=await pdf.getPage(prepared.page);const v=page.getViewport({scale:prepared.host.binding.displayScale});
  if(scale!==prepared.host.binding.displayScale||page.rotate!==0||Math.ceil(v.width)!==width||Math.ceil(v.height)!==height||!same(v.transform,transform)||!live())return null;
  await page.render({canvas:scratch,viewport:v,background:'white'}).promise;
  if(!live()||!await verifyReviewedDamagedLogicalRoleVisiblePreview({token:prepared.carrier,source:prepared.source,before,after:scratch})||!live())return null;
  const delta=mergeReviewedDamagedPreviewPixels(original,base,read(scratch),width,height,boxes);if(!delta||!live())return null;
  const ctx=after.getContext('2d'),write=p=>ctx.putImageData(new ImageData(new Uint8ClampedArray(p),width,height),0,0);
  rollback=()=>{write(base);expectedAfter=base;if(!equalReviewedFixedBytes(read(after),base))throw Error('damaged-preview-rollback');};
  write(delta.merged);expectedAfter=delta.merged;
  if(!live()){rollback();rollback=null;return null;}
  // Reuse the existing prior-owner verifier on the actual merged plate.
  // Its failure rolls back the whole new visible delta, never the old owners.
  const priorProtected=postCommit();if(!frameCurrent()||priorProtected!==true){rollback();rollback=null;return null;}
  // Release temporary resources before the terminal exact readback.
  page.cleanup();page=null;await task.destroy();task=null;scratch.width=scratch.height=1;scratch=null;
  if(!live()){rollback();rollback=null;return null;}
  rollback=null;const committed=()=>live();
  return Object.freeze({current:committed,changed:delta.changed,previewOnly:true});
 }catch(e){checkFrame?.();if(rollback){rollback();rollback=null;}if(hardDrift)throw Error('damaged-preview-prior-frame-drift');return null;}
 finally{page?.cleanup();await task?.destroy();if(scratch)scratch.width=scratch.height=1;if(hardDrift)throw Error('damaged-preview-prior-frame-drift');}
}
export async function saveReviewedDamagedHost({prepared,open,createCanvas,signal,current=()=>false}={}){
 try{if(!preparedHosts.has(prepared)||!prepared.current()||current()!==true||signal?.aborted)return null;const output=prepared.host.read();
  if(!output||!await verifyReviewedDamagedLogicalRoleCarrierReopen({token:prepared.carrier,source:prepared.source,output,open,createCanvas,signal})||!prepared.current()||!current()||signal?.aborted||!prepared.current()||!reviewedFixedBytes(output))return null;return output;
 }catch{return null;}
}

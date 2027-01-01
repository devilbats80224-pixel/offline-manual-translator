// A vector-only OCR observation may be a second reading of native PDF ink.
// Prove exact original owner line(s) and actual white text-free crop. No
// semantic, paint, automatic-memory, or graphic-completeness authority.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readPublicReconstructedPrimaryWholeReading} from './public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading} from './public-technical-phrases.mjs';
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
import {verifySavedProcedure,revalidateClosedNativeStepBody} from './core.mjs';
import {nativeSourceGraph} from './source-graphic-inventory.mjs';
import {nativeAssociationGraphOwn} from './upload-coverage.mjs';
import {layeredEquipmentTitleSource,isLayeredEquipmentTitle} from './native-layered-equipment-title.mjs';
const titleRecords=new WeakMap(),acceptedTitles=new WeakMap();
function titlePlan(doc,page,label,view,regions,inventory,raw){
 try{
  const section=doc.sections?.[page-1],units=section?.units,r=label?.rect,source=label?.text,edition=doc.fileDigest;
  if(!/^[a-f0-9]{64}$/u.test(edition??'')||!section||section.p!==page||section.view.rotation!==view.rotation||!isLayeredEquipmentTitle(source)||!rect(r)||label.kind!=='label'||label.readingOnly!==true||!Number.isFinite(label.confidence)||label.confidence<82||label.confidence>100||
   !inventory?.vector||inventory.annotationUnknown!==false||inventory.annotation!==false||inventory.unboundRaster!==false||inventory.rasterCount!==regions.length||!regions.every(rect)||regions.some(q=>overlap(q,{x:r.x-2,y:r.y-2,w:r.w+4,h:r.h+4})>0)||
   !nativeAssociationGraphOwn({fileDigest:edition,sections:[section]}))return null;
  const raster=doc.rasterAt(page);if(!Array.isArray(raster)||raster.length!==regions.length||regions.some((q,i)=>{
   const b=raster[i];if(!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite))return true;
   const a=view.convertToViewportPoint(b[0],b[1]),d=view.convertToViewportPoint(b[2],b[3]);
   return q.ownerFigure!==b||q.x!==Math.min(a[0],d[0])||q.y!==Math.min(a[1],d[1])||q.w!==Math.abs(a[0]-d[0])||q.h!==Math.abs(a[1]-d[1]);
  }))return null;
  const plan=layeredEquipmentTitleSource({source,items:raw.items,view,rect:[r.x,r.y,r.x+r.w,r.y+r.h]});if(!plan)return null;
  const graph=JSON.stringify(nativeSourceGraph(section)),refs=units.slice(),boxes=units.map(u=>[u.boxes,u.boxes.slice()]),rasterStamp=JSON.stringify(raster),labelStamp=JSON.stringify([source,label.confidence,label.kind,label.readingOnly,r.x,r.y,r.w,r.h]),rawRefs=raw.items.slice(),rawStamp=JSON.stringify(raw.items.map(v=>[v.str,v.dir,v.transform,v.width,v.height,v.fontName,v.hasEOL]));
  let valid=true;const live=()=>{if(!valid)return false;try{return valid=doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&exact(units,refs)&&units.every((u,i)=>u.boxes===boxes[i][0]&&exact(u.boxes,boxes[i][1]))&&
   nativeAssociationGraphOwn({fileDigest:edition,sections:[section]})&&JSON.stringify(nativeSourceGraph(section))===graph&&doc.graphicInventoryAt(page)===inventory&&doc.rasterAt(page)===raster&&JSON.stringify(raster)===rasterStamp&&label.rect===r&&JSON.stringify([label.text,label.confidence,label.kind,label.readingOnly,r.x,r.y,r.w,r.h])===labelStamp&&
   exact(raw.items,rawRefs)&&JSON.stringify(raw.items.map(v=>[v.str,v.dir,v.transform,v.width,v.height,v.fontName,v.hasEOL]))===rawStamp;
  }catch{return valid=false;}};
  return live()?{doc,page,section,label,sourceSHA:sha(source),title:true,live}:null;
 }catch{return null;}
}
export function hasNativeLayeredTitleSource(label,doc,page){
 try{const p=titleRecords.get(label);return !!p&&p.doc===doc&&p.page===page&&p.live();}catch{return false;}
}
export function reviewedNativeLayeredTitleLiteral({label,doc,page,terms,current=()=>false,blocked=()=>true}={}){
 try{
  const p=titleRecords.get(label),source=label?.text;if(!p||p.doc!==doc||p.page!==page||!isLayeredEquipmentTitle(source)||!(terms instanceof Map)||!(terms.userKeys instanceof Set))return null;
  const keys=terms.userKeys,stamp=JSON.stringify([...terms]),keyStamp=JSON.stringify([...keys]),lower=source.toLowerCase(),inside=k=>typeof k==='string'&&k.trim().length>0&&lower.includes(k.toLowerCase());
  let valid=true;const live=()=>{if(!valid)return false;try{return valid=titleRecords.get(label)===p&&p.live()&&label.text===source&&terms.userKeys===keys&&JSON.stringify([...terms])===stamp&&JSON.stringify([...keys])===keyStamp&&!blocked(source)&&!terms.has(lower)&&
    ![...keys].some(k=>typeof k!=='string'||!k.trim()||inside(k)&&!(k==='chamber'&&terms.get(k)==='Chamber'))&&(!terms.has('chamber')||terms.get('chamber')==='Chamber'||!keys.has('chamber')&&terms.get('chamber')==='腔室');
  }catch{return valid=false;}};
  if(current()!==true||!live())return null;
  const token=Object.freeze({sourceSHA:p.sourceSHA,sourceOnly:true,paintAuthority:false,automaticStore:false});acceptedTitles.set(token,{p,source,live,current,valid:true});return token;
 }catch{return null;}
}
export function currentNativeLayeredTitleLiteral(token,doc,page,source,target,commit=false){
 try{const r=acceptedTitles.get(token);if(!r||r.p.doc!==doc||r.p.page!==page||r.source!==source||source!==target||!r.valid)return false;return r.valid=r.live()&&(!commit||r.current()===true);}catch{return false;}
}
const records=new WeakMap();
const exact=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const norm=s=>typeof s==='string'?s.replace(/\s+/gu,' ').trim():null;
const rect=r=>r&&[r.x,r.y,r.w,r.h].every(Number.isFinite)&&r.w>0&&r.h>0;
const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
const project=(b,v)=>{
 const [l,t]=v.convertToViewportPoint(b.x,b.y+b.h),[r,d]=v.convertToViewportPoint(b.x+b.w,b.y-b.h*.23);
 return {x:Math.min(l,r),y:Math.min(t,d),w:Math.abs(r-l),h:Math.abs(d-t)};
};
const stamp=b=>JSON.stringify([b.x,b.y,b.w,b.h,b.text,b.orig,b.noOverlay]);
const ownerStamp=o=>JSON.stringify([o.role,o.sourceSHA,o.geometrySHA,o.indices,o.lineItemSHAs]);
function linePlan(doc,page,label,view,regions,inventory){
 try{
  const section=doc.sections?.[page-1],owners=nativeItemOwnershipForDocument(doc,page)?.rows,r=label?.rect,text=norm(label?.text);
  if(!/^[a-f0-9]{64}$/u.test(doc.fileDigest??'')||!section||section.p!==page||view.rotation!==0||section.view.rotation!==0||!owners||!rect(r)||!text||text.length>512||label.kind!=='label'||label.readingOnly!==true||
   !Number.isFinite(label.confidence)||label.confidence<82||label.confidence>100||!inventory?.vector||inventory.annotationUnknown!==false||inventory.annotation!==false||inventory.unboundRaster!==false||
   inventory.rasterCount!==regions.length||!regions.every(rect)||regions.some(q=>overlap(q,{x:r.x-2,y:r.y-2,w:r.w+4,h:r.h+4})>0))return null;
  const rawRaster=doc.rasterAt?.(page);
  if(!Array.isArray(rawRaster)||rawRaster.length!==regions.length||regions.some((q,i)=>{
   const b=rawRaster[i];if(!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite))return true;
   const a=view.convertToViewportPoint(b[0],b[1]),d=view.convertToViewportPoint(b[2],b[3]);
   return q.ownerFigure!==b||q.x!==Math.min(a[0],d[0])||q.y!==Math.min(a[1],d[1])||q.w!==Math.abs(a[0]-d[0])||q.h!==Math.abs(a[1]-d[1]);
  }))return null;
  const units=section.units,lines=[];
  if(units.length>1500||!nativeAssociationGraphOwn({fileDigest:doc.fileDigest,sections:[section]}))return null;
  for(const [ordinal,u] of units.entries()){
   const owner=owners[ordinal];
   if(!Array.isArray(u.boxes)||u.boxes.length>64)return null;
   for(const [line,b] of u.boxes.entries()){
    const q=project(b,view);if(!rect(q))return null;
    if(!overlap(q,r))continue;
    const native=owner?.role==='native-extraction-source-items-only'&&owner.sourceSHA===sha(u.orig)&&u.orig===u.text&&
     owner.lineItemSHAs.length===u.boxes.length&&typeof owner.lineItemSHAs[line]==='string'&&b.noOverlay===false&&b.orig===b.text&&typeof b.text==='string'&&b.text.trim();
    lines.push({u,ordinal,line,b,q,owner,native:!!native});
   }
  }
  const candidates=[];
  // Only an independently current exact whole primary source may extend the
  // existing same-baseline duplicate route to multiple original rows. Every
  // native line must be owned, in the actual OCR rectangle, with no foreign
  // overlap or reused raw item. The optical clean crop proof below is shared.
  const whole=readPublicReconstructedPrimaryWholeReading(doc.publicReconstructedBodyReadingAt?.(page),{doc,page,source:label.text});
  let wholeLines=null;
  if(whole?.current()){
   const chosen=whole.ordinals.flatMap(i=>lines.filter(x=>x.ordinal===i));
   const raw=whole.ordinals.flatMap(i=>owners[i]?.indices??[]);
   if(chosen.length&&chosen.every(x=>x.native)&&whole.ordinals.every(i=>chosen.filter(x=>x.ordinal===i).length===units[i].boxes.length)&&
      !lines.some(x=>!whole.ordinals.includes(x.ordinal))&&raw.length&&new Set(raw).size===raw.length&&
      chosen.every((x,i)=>chosen.slice(0,i).every(y=>overlap(x.q,y.q)<.02*Math.min(x.q.w*x.q.h,y.q.w*y.q.h)))){
    const l=Math.min(...chosen.map(x=>x.q.x)),rr=Math.max(...chosen.map(x=>x.q.x+x.q.w)),t=Math.min(...chosen.map(x=>x.q.y)),d=Math.max(...chosen.map(x=>x.q.y+x.q.h));
    if(r.x>=l-2&&r.x+r.w<=rr+2&&r.y>=t-2&&r.y+r.h<=d+2&&chosen.every(x=>Math.min(r.x+r.w,x.q.x+x.q.w)-Math.max(r.x,x.q.x)>=.94*x.q.w&&Math.min(r.y+r.h,x.q.y+x.q.h)-Math.max(r.y,x.q.y)>=.65*x.q.h)){
     wholeLines=chosen;candidates.push(chosen);
    }
   }
  }

  for(const first of lines){
   if(!first.native)continue;
   const band=lines.filter(q=>q.native&&Math.abs(q.b.y-first.b.y)<=Math.min(1,Math.max(q.b.h,first.b.h)*.1)).sort((a,b)=>a.q.x-b.q.x);
   const start=band.indexOf(first);if(start<0)continue;
   for(let n=1;n<=4&&start+n<=band.length;n++){
    const chosen=band.slice(start,start+n);
    if(chosen.some((x,i)=>i>0&&(x.q.x<chosen[i-1].q.x+chosen[i-1].q.w-1e-6||x.q.x-chosen[i-1].q.x-chosen[i-1].q.w>4*Math.max(x.q.h,chosen[i-1].q.h))))break;
    if(norm(chosen.map(x=>x.b.text).join(' '))!==text)continue;
    const ordinals=new Set(chosen.map(x=>x.ordinal));if(lines.some(x=>!ordinals.has(x.ordinal)))continue;
    const ownRows=[...ordinals].map(i=>owners[i]),raw=ownRows.flatMap(x=>x.indices);
    if(new Set(raw).size!==raw.length)continue;
    const left=Math.min(...chosen.map(x=>x.q.x)),right=Math.max(...chosen.map(x=>x.q.x+x.q.w)),top=Math.min(...chosen.map(x=>x.q.y)),bottom=Math.max(...chosen.map(x=>x.q.y+x.q.h));
    if(r.x<left-2||r.x+r.w>right+2||r.y<top-2||r.y+r.h>bottom+2||
     chosen.some(x=>Math.min(r.x+r.w,x.q.x+x.q.w)-Math.max(r.x,x.q.x)<.94*x.q.w||
      Math.min(r.y+r.h,x.q.y+x.q.h)-Math.max(r.y,x.q.y)<.65*x.q.h))continue;
    if(!wholeLines||chosen.length!==wholeLines.length||chosen.some((v,i)=>v!==wholeLines[i]))candidates.push(chosen);
   }
  }
  if(candidates.length!==1)return null;
  const members=candidates[0],wholeReading=members===wholeLines?whole:null,rows=[...new Set(members.map(x=>x.ordinal))],source=doc.fileDigest,raster=doc.rasterAt?.(page),rasterStamp=JSON.stringify(raster),labelStamp=JSON.stringify([label.text,label.confidence,label.kind,label.readingOnly,r.x,r.y,r.w,r.h]),prior=members.map(x=>[stamp(x.b),ownerStamp(x.owner)]);
  const graph=JSON.stringify(nativeSourceGraph(section)),pageRefs=units.map(u=>({u,boxes:u.boxes,lines:u.boxes.slice()}));
  let valid=true;const live=()=>{if(!valid)return false;try{if(!nativeAssociationGraphOwn({fileDigest:doc.fileDigest,sections:[section]})||JSON.stringify(nativeSourceGraph(section))!==graph||units.length!==pageRefs.length||!pageRefs.every(({u,boxes,lines},i)=>units[i]===u&&u.boxes===boxes&&exact(boxes,lines)))return valid=false;const now=nativeItemOwnershipForDocument(doc,page)?.rows;
   return valid=(!wholeReading||wholeReading.current())&&doc.fileDigest===source&&doc.sections[page-1]===section&&section.units===units&&doc.graphicInventoryAt(page)===inventory&&doc.rasterAt?.(page)===raster&&JSON.stringify(raster)===rasterStamp&&label.rect===r&&JSON.stringify([label.text,label.confidence,label.kind,label.readingOnly,r.x,r.y,r.w,r.h])===labelStamp&&
    members.every((x,i)=>units[x.ordinal]===x.u&&x.u.boxes[x.line]===x.b&&stamp(x.b)===prior[i][0]&&ownerStamp(now[x.ordinal])===prior[i][1]&&x.u.orig===x.u.text&&sha(x.u.orig)===now[x.ordinal].sourceSHA);
  }catch{return valid=false;}};
  return live()?{doc,page,section,label,sourceSHA:wholeReading?wholeReading.sourceSHA:sha(text),rows,live,wholeReading}:null;
 }catch{return null;}
}
const finished=r=>r?.running===false&&r.cancelled===false&&r.graphicsReady===true&&r.operatorList?.lastChunk===true&&r.operatorListIdx===r.operatorList.fnArray.length&&r.operatorList.fnArray.length===r.operatorList.argsArray.length;
export async function observeNativeOcrLineDuplicates({doc,page,originalPage,sourceTask,sourceCanvas,view,labels,regions,inventory,OPS,createCanvas,current=()=>false}={}){
 let clean;
 try{
  if(!Array.isArray(labels)||labels.length>1000||!Array.isArray(regions)||typeof createCanvas!=='function'||current()!==true||originalPage?.pageNumber!==page||![0,90,270].includes(originalPage.rotate))return 0;
  const titleLabels=originalPage.rotate===0?[]:labels.filter(label=>isLayeredEquipmentTitle(label?.text));
  const plans=originalPage.rotate===0?labels.map(label=>linePlan(doc,page,label,view,regions,inventory)).filter(Boolean).slice(0,12):[];
  if(!plans.length&&titleLabels.length!==1)return 0;
  const a=sourceTask?._internalRenderTask,w=sourceCanvas.width,h=sourceCanvas.height;
  if(!finished(a)||a._pageIndex!==page-1||a.commonObjs!==originalPage.commonObjs||a.objs!==originalPage.objs||a.params.canvas!==sourceCanvas||a.params.viewport!==view||a.params.background!=='white'||a.params.transform!==null||a._operationsFilter!==null||
   !exact(view.transform,originalPage.getViewport({scale:view.scale}).transform)||w!==Math.ceil(view.width)||h!==Math.ceil(view.height)||!Number.isSafeInteger(w*h*4))return 0;
  if(titleLabels.length===1){const raw=await originalPage.getTextContent();if(current()!==true||!finished(a))return 0;const plan=titlePlan(doc,page,titleLabels[0],view,regions,inventory,raw);if(!plan)return 0;plans.push(plan);}
  const codes=['showText','showSpacedText','nextLineShowText','nextLineSetSpacingShowText'].map(k=>OPS[k]);if(codes.some(x=>!Number.isSafeInteger(x))||new Set(codes).size!==4)return 0;
  const skip=new Set(codes),filter=(i,o)=>!skip.has(o.fnArray[i]);
  clean=createCanvas(w,h);if(!clean||clean===sourceCanvas||clean.width!==w||clean.height!==h)return 0;
  const task=originalPage.render({canvas:clean,viewport:view,background:'white',operationsFilter:filter});await task.promise;
  const b=task._internalRenderTask;if(current()!==true||!finished(a)||!finished(b)||a===b||b._pageIndex!==a._pageIndex||b.commonObjs!==a.commonObjs||b.objs!==a.objs||
    b.params.canvas!==clean||b.params.viewport!==view||b.params.background!=='white'||b.params.transform!==null||b._operationsFilter!==filter||a.operatorList!==b.operatorList)return 0;
  const x=sourceCanvas.getContext('2d'),y=clean.getContext('2d'),staged=[];
  for(const p of plans){
   if(current()!==true||!p.live())continue;
   const q=p.label.rect,l=Math.max(0,Math.floor(q.x)-2),t=Math.max(0,Math.floor(q.y)-2),cw=Math.min(w,Math.ceil(q.x+q.w)+2)-l,ch=Math.min(h,Math.ceil(q.y+q.h)+2)-t;
   if(cw<1||ch<1||cw*ch>180000)continue;
   const first=x.getImageData(l,t,cw,ch).data,second=y.getImageData(l,t,cw,ch).data;
   if(first.length!==cw*ch*4||second.length!==first.length||first.buffer===second.buffer)continue;
   let ink=0,white=true;for(let i=0;i<first.length;i+=4){if(first[i+3]!==255||second[i]!==255||second[i+1]!==255||second[i+2]!==255||second[i+3]!==255){white=false;break;}if(first[i]!==255||first[i+1]!==255||first[i+2]!==255)ink++;}
   if(!white||ink<20||current()!==true||!p.live())continue;
   staged.push({...p,ink});
  }
  if(current()!==true||!finished(a)||!finished(b)||a.operatorList!==b.operatorList||staged.some(p=>!p.live()))return 0;
  for(const p of staged)(p.title?titleRecords:records).set(p.label,p);
  return staged.length;
 }catch{return 0;}
 finally{if(clean)clean.width=clean.height=0;}
}
export function readNativeOcrLineDuplicate(label,doc,page){
 try{const p=records.get(label);let valid=true;const current=()=>valid=valid&&records.get(label)===p&&p?.live()===true;return p?.doc===doc&&p.page===page&&current()?Object.freeze({sourceSHA:p.sourceSHA,ordinals:Object.freeze(p.rows.slice()),current,sourceOnly:true,paintAuthority:false,automaticStore:false}):null;}catch{return null;}
}

// Link only to an actual current complete native BODY target. A source
// duplicate is never an independent translated/placed OCR word.
export async function reviewedNativeOcrDuplicateBody({label,doc,page,body,terms,profile,context,current=()=>false,blocked=()=>true}={}){
 try{
  const proof=readNativeOcrLineDuplicate(label,doc,page),section=doc?.sections?.[page-1];
  if(!proof||!body||!(terms instanceof Map)||typeof current!=='function'||typeof blocked!=='function'||context?.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.nativePageUnits!==section.units||context.documentDigest!==doc.fileDigest)return null;
  const lines=body.lines,results=body.result,unresolved=body.unresolved,step=body.nativeStepReadings;
  if(!Array.isArray(lines)||!Array.isArray(results)||lines.length!==section.units.length||results.length!==lines.length)return null;
  const labelText=label.text,whole=records.get(label)?.wholeReading;
  // A current committed primary whole target is a stronger exact relation
  // than asking a model to translate fragments of the same optical duplicate.
  // Body primary commits intentionally keep u.tr=null; prove their existing
  // private current reading markers, the full target and actual source owner.
  if(whole){
   const users=terms.userKeys,stamp=JSON.stringify([...terms]),userStamp=JSON.stringify([...(users??[])]),refs=whole.ordinals.map(i=>section.units[i]);
   const policy=()=>users===undefined||users instanceof Set&&![...users].some(k=>typeof k!=='string'||!k.trim()||[labelText,...refs.map(u=>u.orig)].some(s=>typeof s!=='string'||norm(s).toLowerCase().includes(norm(k).toLowerCase())));
   let valid=true;
   const fixed=()=>whole.current()&&proof.current()&&label.text===labelText&&whole.source===labelText&&body.lines===lines&&body.result===results&&body.unresolved===unresolved&&
    JSON.stringify([...terms])===stamp&&terms.userKeys===users&&JSON.stringify([...(users??[])])===userStamp&&policy()&&whole.ordinals.every((i,k)=>{
     const u=refs[k],row=whole.rows[k],reading=readPublicPrimaryBodyReading(u);
     return section.units[i]===u&&u.text===u.orig&&lines[i]===u.orig&&sha(u.orig)===row.sourceSHA&&results[i]===row.target&&!unresolved?.[i]&&reading?.targetSHA===row.targetSHA&&reading?.text===row.target;
    });
   const live=()=>{if(!valid)return false;try{
    if(!fixed()||current()!==true||!fixed()||blocked(labelText)!==false||!fixed())return valid=false;
    for(const u of refs)if(blocked(u.orig)!==false||!fixed())return valid=false;
    return valid=fixed();
   }catch{return valid=false;}};
   return live()?Object.freeze({current:live,sourceSHA:proof.sourceSHA,ordinals:proof.ordinals,sourceOnly:true,paintAuthority:false,automaticStore:false}):null;
  }

  const sources=proof.ordinals.map(i=>({i,u:section.units[i],source:lines[i],target:results[i]})),stamp=JSON.stringify([...terms]),stepStamp=JSON.stringify(step??null),users=terms.userKeys,userStamp=JSON.stringify([...(users??[])]);
  const explicitUser=()=>users!==undefined&&(!(users instanceof Set)||[...users].some(k=>typeof k!=='string'||!k.trim()||[labelText,...sources.map(x=>x.source)].some(s=>typeof s!=='string'||norm(s).toLowerCase().includes(norm(k).toLowerCase()))));
  let valid=true;const live=()=>{if(!valid)return false;try{return valid=current()===true&&proof.current()&&label.text===labelText&&!blocked(labelText)&&!explicitUser()&&body.lines===lines&&body.result===results&&body.unresolved===unresolved&&body.nativeStepReadings===step&&JSON.stringify(step??null)===stepStamp&&
   JSON.stringify([...terms])===stamp&&terms.userKeys===users&&JSON.stringify([...(users??[])])===userStamp&&sources.every(({i,u,source,target})=>section.units[i]===u&&u.orig===source&&u.text===source&&lines[i]===source&&results[i]===target&&u.tr===target&&
    !unresolved?.[i]&&typeof target==='string'&&target!==source&&/\p{Script=Han}/u.test(target)&&!blocked(source));
  }catch{return valid=false;}};
  if(!live())return null;
  for(const {i,u,source,target} of sources){
   let reviewed=await verifySavedProcedure(source,target,terms,{...context,sourceOrdinal:i});
   if(!live())return null;
   if(!reviewed&&Array.isArray(step)&&step.includes(i)){const proof=await revalidateClosedNativeStepBody({doc,page,unit:u,terms,profile,context:{...context,sourceOrdinal:i},current:live,blocked},target);reviewed=!!proof?.current();}
   if(!reviewed||!live())return null;
  }
  return live()?Object.freeze({current:live,sourceSHA:proof.sourceSHA,ordinals:proof.ordinals,sourceOnly:true,paintAuthority:false,automaticStore:false}):null;
 }catch{return null;}
}

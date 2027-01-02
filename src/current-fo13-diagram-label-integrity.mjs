import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
// Exact native source label identities on the independently inspected right
// duplicate RPS diagram (its decoded raster contains no lettering). This is
// a NEGATIVE visible-source check; it never authorizes source edit or paint.
export const fo13DiagramLabelEdition='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899';
const labels=new Map([
 [16,Object.freeze({source:'Internal',target:'內部',box:[451.08,434.76,28.061999999999955,9]})],
 [21,Object.freeze({source:'Inlet',target:'入口',box:[428.16,465.12,19.871195999999998,9.96]})]
]);
const diagram=[427.2499681,401.6949158,503.5999756,461.9949217],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Both exact reviewed native Inlet occurrences carry source-equivalent
// Taiwan terms (進口 / 入口). They are not different physical owners.
const rightInletVariant=Object.freeze({...labels.get(21),target:'進口'});
function currentFo13RightDiagramSource({edition,page,source,box}={}){
 if(edition!==fo13DiagramLabelEdition||page!==5||!box||box.noOverlay===true)return null;
 const matching=[...labels.values()].filter(r=>r.source===source&&same([box.x,box.y,box.w,box.h],r.box));
 return matching.length===1?matching[0]:null;
}
export function currentFo13RightDiagramLabel({edition,page,ordinal,source,target,box}={}){
 if(!Number.isSafeInteger(ordinal)||ordinal<0)return null;
 const r=currentFo13RightDiagramSource({edition,page,source,box});
 return r?.target===target?r:r===labels.get(21)&&target===rightInletVariant.target?rightInletVariant:null;
}
export function currentFo13RightDiagramOrdinals(section,edition){
 if(section?.p!==5||edition!==fo13DiagramLabelEdition||!Array.isArray(section.units))return [];
 const hits=section.units.flatMap((u,ordinal)=>u?.boxes?.length===1&&currentFo13RightDiagramSource({edition,page:section.p,source:u.orig,box:u.boxes[0]})?[ordinal]:[]);
 return hits.filter(i=>hits.filter(j=>section.units[j].orig===section.units[i].orig).length===1);
}
// Use exact original view and actual canvas dimensions. No fixed preview
// DPI, no historical screenshot coordinates, no target placement geometry.
function projectedFo13SourceBox(scope,view,width,height){
 if(!scope||!same(view?.viewBox,[0,0,612,792])||view.rotation!==0||view.userUnit!==1||!Number.isSafeInteger(width)||!Number.isSafeInteger(height))return null;
 const scale=Math.min(width/612,height/792);
 if(!(scale>0)||Math.ceil(612*scale)!==width||Math.ceil(792*scale)!==height)return null;
 const [x,y,w,h]=scope.box;
 return [Math.floor(x*scale),Math.floor((792-y-h)*scale),Math.ceil((x+w)*scale),Math.ceil((792-y+h*.22)*scale)];
}
export function captureFo13RightDiagramSourceBand({edition,section,ordinal,before,after}={}){
 try{
  const unit=section?.units?.[ordinal],scope=currentFo13RightDiagramSource({edition,page:section?.p,source:unit?.orig,box:unit?.boxes?.[0]});
  if(!scope||unit.boxes.length!==1||before===after||before.width!==after.width||before.height!==after.height)return null;
  const q=projectedFo13SourceBox(scope,section.view,before.width,before.height);if(!q)return null;
  const [l,t,r,b]=q,width=r-l,height=b-t,read=c=>c.getContext('2d').getImageData(l,t,width,height).data,original=read(before);
  if(!unchangedFo13LabelSourceBand({before:original,after:original,width,height}))return null;
  // Copy the crop once per recheck, not once per byte.
  const live=()=>{try{const raw=read(before);return section.units[ordinal]===unit&&before.width===after.width&&before.height===after.height&&same(q,projectedFo13SourceBox(scope,section.view,before.width,before.height))&&raw.length===original.length&&original.every((v,i)=>v===raw[i]);}catch{return false;}};
  return Object.freeze({current:live,stillVisible:()=>live()&&!!unchangedFo13LabelSourceBand({before:original,after:read(after),width,height}),changed:()=>live()&&!unchangedFo13LabelSourceBand({before:original,after:read(after),width,height})});
 }catch{return null;}
}
// Inlet is immediately above its independently authenticated original diagram,
// not a photo-owned word. The existing native SHOW/ink/host checks still run.
export function hasFo13RightDiagramBacking(owner,rasters){
 return !!currentFo13RightDiagramLabel({edition:owner?.doc?.fileDigest,page:owner?.page,ordinal:owner?.ordinal,source:owner?.source,target:owner?.target,box:owner?.unit?.boxes?.[0]})&&Array.isArray(rasters)&&rasters.some(q=>same(q,diagram));
}
// These exact one-line black-on-white original labels have no descenders or
// detached dots. The source line's intact final horizontal ink band is
// separated from any preceding paragraph fringe by an original blank row.
// Confirm the whole band is still unchanged, not just a count or percentage
// of unchanged pixels. If any ambiguity or actual label paint, no refusal.
export function unchangedFo13LabelSourceBand({before,after,width,height}={}){
 try{
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||before?.length!==width*height*4||after?.length!==before.length)return null;
  const rows=[];
  for(let y=0;y<height;y++){
   let ink=false;
   for(let x=0;x<width;x++){const i=(y*width+x)*4,r=before[i];if(before[i+3]!==255||r!==before[i+1]||r!==before[i+2])return null;if(r!==255)ink=true;}
   rows.push(ink);
  }
  const end=rows.lastIndexOf(true)+1;if(!end)return null;let start=end-1;while(start>0&&rows[start-1])start--;
  if(!rows.slice(end).length)return null; // source must have a visible blank boundary below
  for(let i=start*width*4;i<end*width*4;i++)if(before[i]!==after[i])return null;
  return Object.freeze({start,end});
 }catch{return null;}
}
// Remove only the contradicted singleton metadata and its own diagnostic
// rows. Internal's equal left label is deliberately not identified by text.
export function withdrawFo13LabelPlacementRecords({ordinal,scope,page,placements,falseRows,body,layout,overflow}={}){
 if(page!==5||![...labels.values(),rightInletVariant].includes(scope)||!Array.isArray(placements)||!Array.isArray(falseRows)||!Array.isArray(layout)||!Array.isArray(overflow)||body?.lines?.[ordinal]!==scope.source||body.result?.[ordinal]!==scope.target||falseRows.some(p=>p.rowId!==ordinal||p.source!==scope.source||p.translation!==scope.target||p.memberOrdinals&&(p.memberOrdinals.length!==1||p.memberOrdinals[0]!==ordinal)||!placements.includes(p)))return false;
 for(const p of falseRows)placements.splice(placements.indexOf(p),1);
 const unique=body.lines.filter((s,i)=>s===scope.source&&body.result[i]===scope.target).length===1;
 const ownRecord=q=>q.page===page&&q.source===scope.source&&q.translation===scope.target&&(q.rowId===ordinal||unique&&q.rowId===undefined);
 for(const records of [layout,overflow])for(let i=records.length-1;i>=0;i--)if(ownRecord(records[i]))records.splice(i,1);
 return true;
}

// A final immutable visual frame can have an otherwise valid placement
// record whose box contains a different owner's changed ink. Use the pinned
// native source rectangle, never the claimed target rectangle, for this
// source-negative witness. The caller has already captured the real pair.
export function currentFo13SourceLabelStillVisible({edition,page,ordinal,unit,view,sourceBox,beforePixels,afterPixels,width,height}={}){
 const scope=currentFo13RightDiagramSource({edition,page,source:unit?.orig,box:unit?.boxes?.[0]});
 sourceBox=projectedFo13SourceBox(scope,view,width,height)??sourceBox;
 if(!scope||unit.boxes.length!==1||!Array.isArray(sourceBox)||sourceBox.length!==4||!sourceBox.every(Number.isSafeInteger)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||beforePixels?.length!==width*height*4||afterPixels?.length!==beforePixels.length)return false;
 const [l,t,r,b]=sourceBox,w=r-l,h=b-t;
 if(l<0||t<0||r>width||b>height||w<=0||h<=0)return false;
 const before=new Uint8ClampedArray(w*h*4),after=new Uint8ClampedArray(before.length);
 for(let y=0;y<h;y++){const start=((t+y)*width+l)*4,end=start+w*4;before.set(beforePixels.subarray(start,end),y*w*4);after.set(afterPixels.subarray(start,end),y*w*4);}
 return !!unchangedFo13LabelSourceBand({before,after,width:w,height:h});
}

// Selected direct Fo13TwoLine uses a detached visual overlay on the strict
// native carrier. A real native label above the image is part of that exact
// diagram source; requiring its text box to intersect the bitmap omits it.
export function currentFo13DetachedNativeLabelAdmitted({section,edition,row}={}){
 try{
  const u=section?.units?.[row?.ordinal];
  return !!u&&row.unit===u&&row.source===u.orig&&currentFo13RightDiagramOrdinals(section,edition).includes(row.ordinal)&&!!currentFo13RightDiagramLabel({edition,page:section.p,ordinal:row.ordinal,source:row.source,target:row.target,box:u.boxes[0]});
 }catch{return false;}
}

// The actual selected strict detached frame may not share the original
// parser's recorded render. Request one local recorded original only for
// this exact independently verified diagram owner; no source paint grant.
export function currentFo13LocalOriginalRecordRequired({section,edition,row,owner,rasters,recorded,current}={}){
 try{return row?.source==='Internal'&&!recorded&&current?.()===true&&currentFo13DetachedNativeLabelAdmitted({section,edition,row})&&owner?.ordinal===row.ordinal&&owner.unit===row.unit&&owner.source===row.source&&owner.target===row.target&&hasFo13RightDiagramBacking(owner,rasters)&&current()===true;}catch{return false;}
}

// These native diagram roles are independently verified in the original
// Fo13 p5 source. The identical printed Inlet words have distinct actual
// occurrences; both approved Taiwan readings are local to their owners.
// RPS is a retained equipment abbreviation, never an untranslated action.
const exactDiagramRoles=new Map([
 [13,{source:'Inlet',target:'進口',box:[144.72,462.72,19.871196000000026,9.96]}],
 [17,{source:'RPS',target:'RPS',box:[457.2,424.32,16.047000000000025,9]}],
 [20,{source:'RPS',target:'RPS',box:[173.88,419.4,16.046999999999997,9]}],
 [21,{source:'Inlet',target:'入口',box:[428.16,465.12,19.871195999999998,9.96]}]
]);
export function readCurrentFo13DiagramSourceRole(source,lines,context={}){
 try{
  const {documentDigest,sourcePage,sourceOrdinal,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageView:view,nativePageRotation,activeSourceUserOverride}=context,r=exactDiagramRoles.get(sourceOrdinal);
  if(!r||source!==r.source||activeSourceUserOverride===true||documentDigest!==fo13DiagramLabelEdition||doc?.fileDigest!==documentDigest||sourcePage!==5||doc.sections?.[4]!==section||section?.p!==5||section.units!==units||section.view!==view||nativePageRotation!==0||view?.rotation!==0||view.userUnit!==1||!same(view.viewBox,[0,0,612,792])||
   !Array.isArray(lines)||!Array.isArray(units)||lines.length!==units.length||sha(JSON.stringify(lines))!=='561fa9dac7a2d9cc7f3dcf971ae4b8c21aea7aa4b19b6127c926a659447cac31'||!units.every((u,i)=>u.orig===lines[i]&&u.text===u.orig)||lines[sourceOrdinal]!==source)return null;
  const u=units[sourceOrdinal],b=u.boxes?.[0];if(u.boxes.length!==1||!b||b.noOverlay===true||!same([b.x,b.y,b.w,b.h],r.box))return null;
  return r.target;
 }catch{return null;}
}

// Exact native source label identities on the independently inspected right
// duplicate RPS diagram (its decoded raster contains no lettering). This is
// a NEGATIVE visible-source check; it never authorizes source edit or paint.
export const fo13DiagramLabelEdition='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899';
const labels=new Map([
 [16,Object.freeze({source:'Internal',target:'內部',box:[451.08,434.76,28.061999999999955,9]})],
 [21,Object.freeze({source:'Inlet',target:'入口',box:[428.16,465.12,19.871195999999998,9.96]})]
]);
const diagram=[427.2499681,401.6949158,503.5999756,461.9949217],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function currentFo13RightDiagramLabel({edition,page,ordinal,source,target,box}={}){
 const r=labels.get(ordinal);
 return edition===fo13DiagramLabelEdition&&page===5&&r?.source===source&&r.target===target&&!!box&&box.noOverlay!==true&&same([box.x,box.y,box.w,box.h],r.box)?r:null;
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
 if(page!==5||labels.get(ordinal)!==scope||!Array.isArray(placements)||!Array.isArray(falseRows)||!Array.isArray(layout)||!Array.isArray(overflow)||body?.lines?.[ordinal]!==scope.source||body.result?.[ordinal]!==scope.target||falseRows.some(p=>p.rowId!==ordinal||p.source!==scope.source||p.translation!==scope.target||p.memberOrdinals&&(p.memberOrdinals.length!==1||p.memberOrdinals[0]!==ordinal)||!placements.includes(p)))return false;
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
export function currentFo13SourceLabelStillVisible({edition,page,ordinal,unit,target,sourceBox,beforePixels,afterPixels,width,height}={}){
 const scope=currentFo13RightDiagramLabel({edition,page,ordinal,source:unit?.orig,target,box:unit?.boxes?.[0]});
 if(!scope||unit.boxes.length!==1||!Array.isArray(sourceBox)||sourceBox.length!==4||!sourceBox.every(Number.isSafeInteger)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||beforePixels?.length!==width*height*4||afterPixels?.length!==beforePixels.length)return false;
 const [l,t,r,b]=sourceBox,w=r-l,h=b-t;
 if(l<0||t<0||r>width||b>height||w<=0||h<=0)return false;
 const before=new Uint8ClampedArray(w*h*4),after=new Uint8ClampedArray(before.length);
 for(let y=0;y<h;y++){const start=((t+y)*width+l)*4,end=start+w*4;before.set(beforePixels.subarray(start,end),y*w*4);after.set(afterPixels.subarray(start,end),y*w*4);}
 return !!unchangedFo13LabelSourceBand({before,after,width:w,height:h});
}

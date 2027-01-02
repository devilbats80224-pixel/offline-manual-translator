import{preparedDecorationTargetSegments}from './protected-native-authored-decoration.mjs';
import {isCurrentIssuedAdjacentWordmark,readCurrentIssuedAdjacentWordmarkDelta} from './ordinary-adjacent-wordmark-custody.mjs';
// One current source-native prepared output. Original selected SHOWs are
// omitted independently, only approved target glyph foregrounds appended.
// The exact resulting PDF is rendered once and retained for same-byte Save.
import {currentApprovedNativeTargetPdfGeometry,currentApprovedNativeGroupTargetPdfGeometry,exactOrdinaryReadingLineTokens,exactApprovedTargetInkPlan} from './ordinary-exact-recovered-visual.mjs';
import {applyProtectedSupplementPreview} from './protected-supplement-preview-save.mjs';
const H=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],union=qs=>[Math.min(...qs.map(q=>q[0])),Math.min(...qs.map(q=>q[1])),Math.max(...qs.map(q=>q[2])),Math.max(...qs.map(q=>q[3]))];
const font='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const fit=(ctx,text,box,size,scale,style)=>{ctx.font=(style.bold?'bold ':'')+size*scale+'px '+font;const tokens=exactOrdinaryReadingLineTokens(text),lines=[];let line='';const width=(box[2]-box[0])*scale;for(const t of tokens){if(line&&ctx.measureText(line+t).width>width){lines.push(line);line=t;}else line+=t;}if(line)lines.push(line);const height=size*1.2*lines.length;return lines.join('')===text&&height<=box[3]-box[1]&&lines.every(t=>ctx.measureText(t).width<=width)?{lines,height,size}:null;};
export function fitPreparedNativeTarget({ctx,text,box,nominal,scale=4,style={}}={}){
 if(!ctx||typeof text!=='string'||!text||!rect(box)||!Number.isFinite(nominal)||nominal<=0)return null;
 let low=0,high=nominal,best=fit(ctx,text,box,high,scale,style);if(best)return best;
 // Measured fit only, not arbitrarily fixed pixel/zoom/line limits.
 while(high-low>0.02){const n=(low+high)/2,r=fit(ctx,text,box,n,scale,style);if(r){low=n;best=r;}else high=n;}return best;
}
// Derived rows may contain disjoint authored indentation slots (e.g.
// a heading at the left of the first translated paragraph line). Keep
// those slots rather than using their large rectangular union as authority.
export function preparedNativeTargetSlots(boxes){
 const slots=[];for(const q of boxes){if(!rect(q))return null;let box=q.slice(),idx;while((idx=slots.findIndex(x=>overlap(x,box)))>=0)box=union([box,slots.splice(idx,1)[0]]);slots.push(box);}
 return slots.sort((a,b)=>b[3]-a[3]||a[0]-b[0]);
}
function fitSlots(ctx,text,slots,nominal,scale,style,decorations=[]){
 const tokens=exactOrdinaryReadingLineTokens(text);
 const attempt=size=>{ctx.font=(style.bold?'bold ':'')+size*scale+'px '+font;let at=0;const rows=[];
 for(const q of slots){const capacity=Math.floor((q[3]-q[1])/(size*1.2));if(!capacity)continue;const lines=[],width=(q[2]-q[0])*scale;for(let i=0;i<capacity&&at<tokens.length;i++){let line='';while(at<tokens.length&&ctx.measureText(line+tokens[at]).width<=width)line+=tokens[at++];if(!line)break;lines.push(line);}const height=size*1.2*lines.length;
 for(const [i,t]of lines.entries()){const m=ctx.measureText(t),asc=m.actualBoundingBoxAscent/scale,desc=m.actualBoundingBoxDescent/scale,offset=rows.reduce((sum,r)=>sum+r.text.length,0),decorDesc=decorations.reduce((max,d)=>{const seg=preparedDecorationTargetSegments(d,offset,t);return seg?Math.max(max,Math.max(d.offset*size,ctx.measureText(t.slice(seg.start,seg.end)).actualBoundingBoxDescent/scale)+d.thickness*size):max;},desc);if(asc+decorDesc>size*1.2)return null;rows.push({text:t,x:q[0],y:q[3]-(q[3]-q[1]-height)/2-i*1.2*size-(size*1.2-asc-decorDesc)/2-asc,slot:q});}}
 return at===tokens.length&&rows.map(r=>r.text).join('')===text?{size,rows}:null;};
 let low=0,high=nominal,best=attempt(high);if(best)return best;
 while(high-low>0.02){const n=(low+high)/2,r=attempt(n);if(r){low=n;best=r;}else high=n;}return best;
}
// One scene authority validation at each real transaction boundary; nested
// synchronous source/target callbacks check only the exact retained logical
// owner/body snapshot. The independent fresh source omission proof is not
// delegated to this gate. A logical mutation stays stale.
export function createPreparedNativeAuthorityGate(plan,current){
 const live=()=>current()===true&&plan?.logicalCurrent?.()===true;
 const exactBoundary=()=>live()&&plan.current()===true;
 return Object.freeze({live,exactBoundary});
}
// The reviewed wordmark painter already proved exact source artwork and
// actual current glyph placement. Capture only the same changed ink crop,
// not an original page or another graphics/OCR rendering. Source artwork
// and every foreign native stream remain untouched in the PDF.
const mountedGraphicLayers=new WeakMap();
export async function capturePreparedNativeGraphicLayer({wordmark,doc,section,before,host,viewport,createCanvas,current}={}){
 try{if(!current()||!isCurrentIssuedAdjacentWordmark(wordmark)||!rect(wordmark.box)||!wordmark.rows?.length||viewport.rotation!==0)return null;
 const q=wordmark.box,[l,t,r,b]=q,w=r-l,h=b-t,ink=readCurrentIssuedAdjacentWordmarkDelta(wordmark);if(!ink||ink.width!==w||ink.height!==h)return null;const delta=ink.delta;
 const c=createCanvas(w,h);let bytes;try{const g=c.getContext('2d'),im=g.createImageData(w,h);im.data.set(delta);g.putImageData(im,0,0);const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)return null;bytes=new Uint8Array(await blob.arrayBuffer());}finally{c.width=c.height=1;}
 if(!current()||!wordmark.current())return null;const a=viewport.convertToPdfPoint(l,b),z=viewport.convertToPdfPoint(r,t),box=Object.freeze([a[0],a[1],z[0],z[1]]),pngSHA=await H(bytes);if(!rect(box)||!current()||!wordmark.current())return null;
 const token=Object.freeze({}),rows=Object.freeze(wordmark.rows.map(r=>Object.freeze({page:section.p,state:'image-caption',kind:'reviewed-adjacent-wordmark-prepared',source:r.source,translation:r.translation,box,saveVerified:true,visualOnly:true})));
 mountedGraphicLayers.set(token,Object.freeze({doc,section,box,png:bytes,pngSHA,rows,current:()=>current()&&wordmark.current()}));return token;
 }catch{return null;}
}
const artifactProofs=new WeakMap();
export async function prepareProtectedNativeArtifact({source,strict,plan,doc,section,viewport,open,OPS,createCanvas,current,onStage,strictLayout=[],graphicLayers=[]}={}){
 const note=x=>{try{onStage?.(x);}catch{}};
 let stage="prepared-native-approved-input",ordinal=null;const held=()=>{note(stage+"-held"+(ordinal===null?"":"-"+ordinal));return null;};try{
  const receipt=plan?.receipt,{live,exactBoundary}=createPreparedNativeAuthorityGate(plan,current);
  if(!exactBoundary()||!Array.isArray(receipt.owners)||!receipt.owners.length||!Array.isArray(receipt.targets)||!viewport||viewport.rotation!==0)return null;
  const graphics=graphicLayers.map(token=>mountedGraphicLayers.get(token));if(graphics.some(g=>!g||g.doc!==doc||g.section!==section||!g.current()))return null;const layers=[],lines=[],placements=[],used=graphics.map(g=>g.box);
  for(const o of receipt.owners){
   ordinal=o.ordinals[0];stage="prepared-native-approved-owner";if(!live())return held();const selected=receipt.targets.filter(t=>o.ordinals.includes(t.ordinal));if(!selected.length)return held();
   const sourceBox=union(selected.map(t=>t.scope)),partial=o.partialSource??null,paintText=o.paintTarget??o.target,derived=o.ordinals.length>1?currentApprovedNativeGroupTargetPdfGeometry(o,{doc,section,viewport}):o.authority?currentApprovedNativeTargetPdfGeometry(o.authority,{doc,section,viewport}):null,box=derived?union(derived):sourceBox;
   stage="prepared-native-approved-geometry";const slots=preparedNativeTargetSlots(derived??[sourceBox]);if(!slots||!rect(box)||box[0]<viewport.viewBox[0]||box[1]<viewport.viewBox[1]||box[2]>viewport.viewBox[2]||box[3]>viewport.viewBox[3]||slots.some(x=>used.some(q=>overlap(q,x))))return held();
   // Existing qualified exact target geometry is source-bound. A fresh
   // source-only target must fit its own proved selected source vacancy.
   // Foreign geometry is checked against actual current source plan.
   const decorations=(plan.decorations??[]).filter(d=>d.ownerOrdinal===o.ordinals[0]),styles=plan.styles?.get(o.ordinals[0])??[],ink=styles.length?exactApprovedTargetInkPlan(styles,paintText):null;stage="prepared-native-approved-style";if(!ink)return held();
   const foreign=plan.foreignPaintScopes??[];stage="prepared-native-approved-foreign";if(!derived&&foreign.some(q=>overlap(q,box)))return held();
   const scale=4,w=Math.ceil((box[2]-box[0])*scale),h=Math.ceil((box[3]-box[1])*scale),canvas=createCanvas(w,h);
   try{
    const ctx=canvas.getContext('2d'),rawHeight=selected.map(t=>t.scope[3]-t.scope[1]),nominal=Math.max(...rawHeight)*.9;
    const style={bold:styles.flat().every(r=>r.bold===true)},f=fitSlots(ctx,paintText,slots,nominal,scale,style,decorations);stage="prepared-native-approved-fit";if(!f)return held();
    ctx.font=(style.bold?'bold ':'')+f.size*scale+'px '+font;ctx.textBaseline='alphabetic';
    let offset=0;for(const {text:t,x:rawX,y:ly,slot} of f.rows){
     const m=ctx.measureText(t),lx=partial?rawX+(slot[2]-slot[0]-m.width/scale)/2:rawX,x=(lx-box[0])*scale,y=(box[3]-ly)*scale,bound=[lx,ly-m.actualBoundingBoxDescent/scale,lx+m.width/scale,ly+m.actualBoundingBoxAscent/scale];if(!rect(bound)||bound[1]<slot[1]||bound[3]>slot[3])return held();
     const cuts=[0,t.length,...ink.spans.flatMap(s=>[s.start-offset,s.end-offset]).filter(n=>n>0&&n<t.length)].sort((a,b)=>a-b);
     for(let n=1;n<cuts.length;n++){const k=cuts[n-1],end=cuts[n];ctx.fillStyle=ink.spans.find(s=>s.start<=offset+k&&offset+k<s.end)?.ink??ink.base;ctx.fillText(t.slice(k,end),x+ctx.measureText(t.slice(0,k)).width,y);}
     for(const d of decorations){const seg=preparedDecorationTargetSegments(d,offset,t);if(!seg)continue;const left=x+ctx.measureText(t.slice(0,seg.start)).width,right=x+ctx.measureText(t.slice(0,seg.end)).width,metric=ctx.measureText(t.slice(seg.start,seg.end)),th=d.thickness*f.size*scale,dy=y+Math.max(d.offset*f.size*scale,metric.actualBoundingBoxDescent);if(!(right>left&&th>0)||dy+th>h)return held();ctx.fillStyle=d.ink;ctx.fillRect(left,dy,right-left,th);}
     lines.push(Object.freeze({ownerOrdinal:o.ordinals[0],text:t,scope:Object.freeze(bound)}));offset+=t.length;
    }
    stage="prepared-native-approved-ink";if(offset!==paintText.length||!ctx.getImageData(0,0,w,h).data.some((v,i)=>i%4===3&&v>0))return held();
    if(partial&&!rect(partial.full.scope))return held();const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!blob||!live())return held();const png=new Uint8Array(await blob.arrayBuffer());
    layers.push(Object.freeze({box:Object.freeze(box),png,pngSHA:await H(png)}));used.push(...slots);
    placements.push(Object.freeze({rowId:o.ordinals[0],memberOrdinals:o.ordinals,source:o.source,translation:o.target,boxes:Object.freeze((partial?[partial.full.scope]:slots).map(q=>Object.freeze(q))),fontSize:f.size}));
   }finally{canvas.width=canvas.height=1;}
  }
  if(!exactBoundary()||graphics.some(g=>!g.current()))return held();note('prepared-native-approved-targets-current');
  note('prepared-native-approved-compose-start');stage="prepared-native-approved-compose";ordinal=null;const composed=Object.freeze({...receipt,lines:Object.freeze(lines),layers:Object.freeze([...layers,...graphics])});
  const bytes=await applyProtectedSupplementPreview({source,output:strict,receipt:composed,sourceReceipt:receipt,open,OPS,current:live,nativePrepared:true,onStage:note});if(!bytes||!exactBoundary()||graphics.some(g=>!g.current()))return held();
  note('prepared-native-approved-reopen-current');const digest=await H(bytes);if(!exactBoundary())return null;
  const token=Object.freeze({}),blob=new Blob([bytes],{type:'application/pdf'}),layout=Object.freeze([...strictLayout.map(r=>Object.freeze({...r})),...graphics.flatMap(g=>g.rows),...receipt.owners.map(o=>Object.freeze({page:section.p,kind:'native-prepared-approved-owner',state:'placed',source:o.source,translation:o.target,saveVerified:true}))]),protectedSupplementRows=Object.freeze(receipt.owners.map(o=>Object.freeze({page:section.p,ordinals:o.ordinals,source:o.source,target:o.target,current:o.current})));
  const readCurrent=()=>doc.sections[section.p-1]===section&&receipt.current()===true;
  artifactProofs.set(token,Object.freeze({doc,section,blob,digest,layout,protectedSupplementRows,placements:Object.freeze(placements),current:readCurrent,logicalCurrent:()=>doc.sections[section.p-1]===section&&plan.logicalCurrent()===true}));
  return Object.freeze({token,blob,bytes,digest,placements:Object.freeze(placements),layout,protectedSupplementRows,current:readCurrent});
 }catch{return held();}
}
export function readProtectedNativePreparedArtifact(token,doc){const p=artifactProofs.get(token);return p?.doc===doc&&p.current()?p:null;}
export function readLogicalProtectedNativePreparedArtifact(token,doc){const p=artifactProofs.get(token);return p?.doc===doc&&p.logicalCurrent()?p:null;}

// The early native prepared route precedes legacy per-row paint placement.
// Bind verified strict display cells directly from the actual current strict
// carrier, not from a later mutable nativeRegion placements side effect.
export function completePreparedNativePlacements({section,displayRows,strictPixelRanges,strictCurrent,prepared,literalUnits,rows,project}={}){
 try{if(!section||!Array.isArray(displayRows)||!prepared?.current()||!(literalUnits instanceof Set)||!Array.isArray(rows)||typeof project!=='function')return null;
  const strictUnits=new Set(displayRows.map(r=>r.unit)),out=[];
  for(const u of strictUnits){
   const i=section.units.indexOf(u),selected=displayRows.flatMap((r,j)=>r.unit===u&&(r.used===true||r.kind==='public-bom'&&r.used===undefined&&typeof strictCurrent==='function'&&strictCurrent()===true&&rect(strictPixelRanges?.[j]))?[{r,j}]:[]),first=(selected.find(v=>v.r.line===0)??selected[0])?.r;
   if(i<0||!first||!selected.every(({r})=>r.current()===true&&rect(r.scope))||!first.translation)return null;
   out.push({rowId:i,source:u.orig,translation:first.translation,boxes:selected.map(({r,j})=>strictPixelRanges?.[j]??project(r.scope)),saveVerified:true});
  }
  for(const r of prepared.placements)out.push({...r,boxes:r.boxes.map(project),saveVerified:true});
  for(const u of literalUnits){const i=section.units.indexOf(u),row=rows[i];if(i<0||row?.source!==u.orig||!row.boxes?.length)return null;out.push({rowId:i,source:u.orig,translation:u.orig,boxes:row.boxes,saveVerified:true});}
  const owned=out.flatMap(r=>r.memberOrdinals??[r.rowId]);return owned.length===section.units.length&&new Set(owned).size===owned.length&&owned.every(i=>Number.isSafeInteger(i)&&i>=0&&i<section.units.length)?out:null;
 }catch{return null;}
}

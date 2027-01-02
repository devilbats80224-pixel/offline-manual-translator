// This is a searchable layer projection, not recognition, repaint, or
// independent placement authority. Only the composer's privately captured
// current frame and already authenticated original source page can admit it.
const kinds=new Set(['reviewed-adjacent-wordmark','reviewed-vector-adjacent-wordmark','reviewed-adjacent-product-label','reviewed-ui-adjacent-source-cell','reviewed-ui-inner-source-cell','reviewed-ui-source-cell']);
const uiKinds=new Set(['reviewed-ui-adjacent-source-cell','reviewed-ui-inner-source-cell','reviewed-ui-source-cell']);
const rect=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
const inside=(a,b)=>rect(a)&&rect(b)&&a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];
const overlap=(a,b)=>rect(a)&&rect(b)&&a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const text=s=>typeof s==='string'&&s.trim()&&!/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(s);
const normalized=s=>String(s??'').normalize('NFC').replace(/\s+/gu,' ').trim();
const sourceBox=b=>b&&[b.x,b.y,b.x+b.width,b.y+b.height];
const eq=(a,b)=>normalized(a.source)===normalized(b.source)&&normalized(a.translation)===normalized(b.translation);
function pixelBox(box,view,f){
 if(!inside(box,view))return null;
 const W=view[2]-view[0],H=view[3]-view[1],point=(x,y)=>{
  const u=(x-view[0])/W,v=(y-view[1])/H;
  const [px,py]=f.rotation===90?[v,u]:f.rotation===180?[1-u,v]:f.rotation===270?[1-v,1-u]:[u,1-v];
  return [px*f.canvasWidth,py*f.canvasHeight];
 };
 const p=[[box[0],box[1]],[box[0],box[3]],[box[2],box[1]],[box[2],box[3]]].map(([x,y])=>point(x,y));
 const exact=[Math.min(...p.map(x=>x[0])),Math.min(...p.map(x=>x[1])),Math.max(...p.map(x=>x[0])),Math.max(...p.map(x=>x[1]))];
 const bounds=[Math.floor(exact[0]),Math.floor(exact[1]),Math.ceil(exact[2]),Math.ceil(exact[3])];
 return inside(bounds,[0,0,f.canvasWidth,f.canvasHeight])?{exact,bounds}:null;
}
export function selectCurrentCaptionSearchRows({frame:f,sourcePage,sourceSHA,current,captured,retainedSourceLiterals=[]}={}){
 try{
  if(captured!==true||typeof current!=='function'||current()!==true||f?.current?.()!==true||f.sourceSHA!==sourceSHA||!(/^[a-f0-9]{64}$/u.test(sourceSHA))||f.sourceOnly!==true||f.saveVerified!==false||f.partial===true||!Array.isArray(f.rows)||!Array.isArray(f.layout)||!Array.isArray(retainedSourceLiterals)||!Array.isArray(f.overflow)||sourcePage?.doc?.getPage(f.page-1)!==sourcePage||sourcePage.getRotation().angle!==f.rotation||![0,90,180,270].includes(f.rotation))return [];
  const media=sourceBox(sourcePage.getMediaBox()),crop=sourceBox(sourcePage.getCropBox());
  if(!rect(media)||!rect(crop)||!Number.isSafeInteger(f.canvasWidth)||!Number.isSafeInteger(f.canvasHeight)||f.canvasWidth<=0||f.canvasHeight<=0)return [];
  const view=[Math.max(media[0],crop[0]),Math.max(media[1],crop[1]),Math.min(media[2],crop[2]),Math.min(media[3],crop[3])];
  if(!rect(view)||view[2]-view[0]!==f.width||view[3]-view[1]!==f.height)return [];
  const groups=new Map(),uiOwners=new Map(),ambiguousOwners=new Set();
  for(const [i,r] of f.layout.entries()){
   if(f.overflow.some(h=>h?.page===r?.page&&h.source===r.source&&h.translation===r.translation&&h.box&&JSON.stringify(h.box)===JSON.stringify(r.box)))continue;
   if(!kinds.has(r?.kind)||r.page!==f.page||r.state!==(r.kind==='reviewed-ui-source-cell'?'ocr-image-text-replaced':'image-caption')||r.previewOnly!==true||r.saveVerified!==false||!text(r.source)||!text(r.translation)||!rect(r.box))continue;
   if(uiKinds.has(r.kind)&&(!Number.isSafeInteger(r.sourceRowOrdinal)||r.sourceRowOrdinal<0||!Number.isSafeInteger(r.sourceOperatorIndex)||r.sourceOperatorIndex<0||!inside(r.sourceBox,r.anchor)||!inside(r.anchor,view)))continue;
   const box=pixelBox(r.box,view,f);if(!box)continue;
   const owner=uiKinds.has(r.kind)?JSON.stringify([r.sourceRowOrdinal,r.sourceOperatorIndex,r.sourceBox,r.anchor]):null;
   const key=JSON.stringify([r.kind,r.box,owner]);
   if(owner!==null){
    const prior=uiOwners.get(owner);
    if(prior&&(prior.key!==key||!eq(prior.row,r))){ambiguousOwners.add(owner);continue;}
    if(!prior)uiOwners.set(owner,{key,row:r});
   }
   const group=groups.get(key)??{i,box,rows:[],owner};if(!group.rows.some(x=>eq(x,r)))group.rows.push(r);groups.set(key,group);
  }
  const out=[],ownerRects=new Map(),existingRows=[...f.rows,...retainedSourceLiterals];
  for(const {i,box,rows,owner} of groups.values()){
   if(owner!==null&&ambiguousOwners.has(owner))continue;
   const together=rs=>({source:rs.map(r=>r.source).join(' '),translation:rs.map(r=>r.translation).join(' ')});
   // Body and graphic rows may legitimately use the same words at different
   // physical locations. Suppress duplicate carriers only at this exact
   // current caption owner; an overlapping foreign row supplies no authority.
   const intersecting=[...existingRows,...out].filter(r=>(ownerRects.has(r)?[ownerRects.get(r)]:r.boxes)?.some(b=>overlap(b,box.exact)));
   const full=together(rows);if(intersecting.some(r=>eq(r,full)))continue;
   if(intersecting.some(r=>!rows.some(member=>eq(r,member))))continue;
   const remaining=rows.filter(r=>!intersecting.some(x=>eq(x,r)));if(!remaining.length)continue;
   const rowId='visible-caption:'+f.page+':'+i;
   if(existingRows.some(r=>r.rowId===rowId)||out.some(r=>r.rowId===rowId))continue;
   const carrier=Object.freeze({rowId,...together(remaining),boxes:Object.freeze([Object.freeze(box.bounds)])});
   // Adjacent source boxes often share a fractional physical edge. Their
   // outward raster envelopes may touch the same pixel but that alone is
   // not foreign semantic ownership. Compare the actual projected box.
   ownerRects.set(carrier,box.exact);out.push(carrier);
  }
  return current()===true&&f.current()===true?Object.freeze(out):[];
 }catch{return [];}
}

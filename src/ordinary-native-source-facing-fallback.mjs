// Ordinary visual draft only. The caller authenticates current selected
// native owner, exact approved reading, and any removal delta. This stage
// never invents source/target authority or moves another original object.
import {buildNearPhotoLabelPlan,paintNearPhotoLabelPlan,nearPhotoLabelFont} from './local-photo-label-placement.mjs';
const inBox=(q,w,h)=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=w&&q[3]<=h&&q[0]<q[2]&&q[1]<q[3],contains=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3],overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),white=(a,k)=>a[k]===255&&a[k+1]===255&&a[k+2]===255&&a[k+3]===255;
// A nonzero mask is not enough for a readable ideograph. Inspect the
// actual already-drawn target glyph envelopes: a glyph with two-dimensional
// structure at its own source-derived natural style may not collapse to a
// one-coordinate line/dot. Distinct characters cannot all become the same
// raster shape. No font-size, scale, area or coverage ratio is imposed.
export function actualNativeFacingGlyphsReadable({plan,mask,width:w,height:h,metrics,nominal}={}){
 try{
  if(!metrics||!Number.isFinite(nominal)||nominal<=0||!mask||mask.length!==w*h*4)return false;
  const f=nearPhotoLabelFont(plan.fontSize,plan.nativeSourceStyle),natural=nearPhotoLabelFont(nominal,plan.nativeSourceStyle),positions=plan.slots?.flatMap(slot=>slot.textLines.map((text,i)=>({text,x:slot.box[0]+plan.padding,baseline:slot.box[1]+plan.fontSize+i*plan.lineHeight})))??plan.lines.map((text,i)=>({text,x:plan.padding,baseline:plan.padding+plan.fontSize+i*plan.lineHeight})),shapes=new Map(),reference=new Map(),actual=new Map();
  const measure=(ch,cache,font)=>{if(cache.has(ch))return cache.get(ch);metrics.font=font;const m=metrics.measureText(ch);cache.set(ch,m);return m;};
  for(const {text,x,baseline} of positions){let prefix='';for(const ch of text){if(/\p{Script=Han}/u.test(ch)){
    const a=measure(ch,actual,f),n=measure(ch,reference,natural);metrics.font=f;const origin=x+metrics.measureText(prefix).width;
    const lx=Math.max(0,Math.floor(origin-a.actualBoundingBoxLeft)),rx=Math.min(w,Math.ceil(origin+a.actualBoundingBoxRight)),ty=Math.max(0,Math.floor(baseline-a.actualBoundingBoxAscent)),by=Math.min(h,Math.ceil(baseline+a.actualBoundingBoxDescent));
    if(![lx,rx,ty,by].every(Number.isFinite)||lx>=rx||ty>=by)return false;
    const cols=new Set(),rows=new Set();let l=rx,t=by,r=lx,b=ty;
    for(let yy=ty;yy<by;yy++)for(let xx=lx;xx<rx;xx++)if(mask[(yy*w+xx)*4+3]){cols.add(xx);rows.add(yy);l=Math.min(l,xx);r=Math.max(r,xx+1);t=Math.min(t,yy);b=Math.max(b,yy+1);}
    if(!cols.size||!rows.size||n.actualBoundingBoxLeft+n.actualBoundingBoxRight>1&&cols.size===1||n.actualBoundingBoxAscent+n.actualBoundingBoxDescent>1&&rows.size===1)return false;
    let shape=(r-l)+'x'+(b-t)+':';for(let yy=t;yy<b;yy++)for(let xx=l;xx<r;xx++)shape+=mask[(yy*w+xx)*4+3]?'1':'0';if(!shapes.has(ch))shapes.set(ch,shape);
   }prefix+=ch;}}
  return shapes.size>0&&(shapes.size===1||new Set(shapes.values()).size>1);
 }catch{return false;}
}
// The native selected clean transaction may be unable to prove the actual
// ink blend. That prevents source removal, not a truthful adjacent note.
// Source/host identity, visible owner and glyph/blank-space proof are still
// required by the caller and by the painter. Unknown/changed host is not
// a protected-source note and receives no authority here.
export function retainedSourceFacingReasonAllowed(reason){
 return ['protected-native','protected-raster','protected-link','protected-caller','protected-unclassified','protected-source-backing','protected-source-fringe','protected-source-shared-owner','protected-source-ink'].includes(reason);
}
// Only an exact and unique visible native source cue can identify an
// explicitly linked note away from its original contiguous paper corridor.
export function uniqueNativeSourceCue(units,ordinals,source){
 try{
  const clean=s=>String(s??'').normalize('NFC').replace(/\s+/gu,' ').trim().toLocaleLowerCase('en-US');
  if(!Array.isArray(units)||!Array.isArray(ordinals)||!ordinals.length||new Set(ordinals).size!==ordinals.length||ordinals.some(i=>!Number.isSafeInteger(i)||i<0||i>=units.length)||typeof source!=='string'||!source.trim())return null;
  const wanted=clean(source),selected=clean(ordinals.map(i=>units[i].orig).join(' ')),whole=clean(units.map(u=>u.orig).join(' '));
  if(!wanted||wanted!==selected)return null;const at=whole.indexOf(wanted);
  if(at<0||whole.indexOf(wanted,at+1)>=0)return null;
  return source.trim();
 }catch{return null;}
}
// Group independently approved retained native rows only when the actual
// current original bitmap itself proves a closed rectangular callout. This
// reads the existing plane once, not a new PDF render or guessed vector box.
// The original/host enclosure is unchanged and every interior mark is in
// one of the current source owners. Every member keeps its existing reading.
export function groupRetainedNativeCalloutCandidates({original,host,width:w,height:h,candidates,allOwners,foreignRects=[],units,current}={}){
 try{
  if(typeof current!=='function'||!current()||!Number.isSafeInteger(w*h*4)||![original,host].every(a=>a instanceof Uint8ClampedArray&&a.length===w*h*4)||!Array.isArray(candidates)||!Array.isArray(allOwners)||!Array.isArray(foreignRects)||!Array.isArray(units))return [];
  const rows=candidates.filter(c=>c.retained&&c.deltas?.length===0&&c.current?.()===true&&inBox(c.anchor,w,h)&&Array.isArray(c.ordinals)&&c.ordinals.length===1&&c.id===c.ordinals[0]);
  if(rows.length<2||new Set(rows.map(c=>c.id)).size!==rows.length)return [];
  if(allOwners.some(q=>!inBox(q.anchor,w,h))||foreignRects.some(q=>!inBox(q,w,h)))return [];
  const labels=new Uint32Array(w*h),components=[null],queue=new Uint32Array(w*h),isWhite=n=>white(original,n*4),boxContains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
  const component=n=>{
   if(labels[n])return components[labels[n]];
   const id=components.length;let head=0,tail=1,l=w,t=h,r=0,b=0;
   queue[0]=n;labels[n]=id;
   const add=p=>{if(!labels[p]&&isWhite(p)){labels[p]=id;queue[tail++]=p;}};
   while(head<tail){const q=queue[head++],x=q%w,y=Math.floor(q/w);l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1);if(x>0)add(q-1);if(x<w-1)add(q+1);if(y>0)add(q-w);if(y<h-1)add(q+w);}
   let closed=l>0&&t>0&&r<w&&b<h;
   for(let x=l;closed&&x<r;x++)closed=!isWhite((t-1)*w+x)&&!isWhite(b*w+x);
   for(let y=t;closed&&y<b;y++)closed=!isWhite(y*w+l-1)&&!isWhite(y*w+r);
   const frame=closed?{id,inside:[l,t,r,b],outer:[l-1,t-1,r+1,b+1]}:null;components.push(frame);return frame;
  };
  const byFrame=new Map();
  for(const c of rows){let frame=null;const visited=new Set();
   for(let y=c.anchor[1];y<c.anchor[3]&&!frame;y++)for(let x=c.anchor[0];x<c.anchor[2]&&!frame;x++){const n=y*w+x;if(!isWhite(n)||labels[n]&&visited.has(labels[n]))continue;const f=component(n);visited.add(labels[n]);if(f&&boxContains(f.inside,c.anchor))frame=f;}
   if(frame){const g=byFrame.get(frame.id)??{frame,rows:[]};g.rows.push(c);byFrame.set(frame.id,g);}
  }
  const grouped=[];
  for(const {frame,rows:members} of byFrame.values()){
   if(members.length<2)continue;
   members.sort((a,b)=>a.id-b.id);const ids=members.map(c=>c.id),inside=frame.inside,outer=frame.outer;
   // A table, separate controls, or unrelated source inside the same frame
   // is not one callout. Keep the exact original textual sequence and
   // require a single vertical column of contiguous current source owners.
   const first=members[0],style=first.style,source=members.map(c=>c.source).join(' '),target=members.map(c=>c.target).join(' ');
   if(members.some((c,i)=>i&&c.id!==ids[i-1]+1||i&&c.anchor[1]<members[i-1].anchor[3]||c.style?.ink!==style?.ink||c.style?.bold!==style?.bold||c.style?.italic!==style?.italic)||Math.max(...members.map(c=>c.anchor[0]))>=Math.min(...members.map(c=>c.anchor[2]))||foreignRects.some(q=>overlap(q,inside))||allOwners.some(q=>overlap(q.anchor,inside)&&!ids.includes(q.id)))continue;
   const cue=uniqueNativeSourceCue(units,ids,source);if(!cue)continue;
   let exact=true;
   for(let y=outer[1];exact&&y<outer[3];y++)for(let x=outer[0];x<outer[2];x++){const k=(y*w+x)*4;if(!same(original.subarray(k,k+4),host.subarray(k,k+4))||contains(inside,x,y)&&!white(original,k)&&!members.some(c=>contains(c.anchor,x,y))){exact=false;break;}}
   if(!exact||!members.every(c=>c.current()===true)||!current())continue;
   grouped.push({id:'retained-callout:'+ids.join(','),memberIds:ids,ordinals:ids,source,target,anchor:outer,nominal:Math.max(...members.map(c=>c.nominal)),style,retained:true,deltas:[],explicitSourceCue:cue,current:()=>current()&&members.every(c=>c.current()===true)});
  }
  return grouped;
 }catch{return [];}
}
export function prepareOrdinaryNativeSourceFacingFallback({original,host,clean,width:w,height:h,protectedRects=[],candidates=[],createCanvas,current}={}){
 let measure;try{
  if(typeof current!=='function'||!current()||typeof createCanvas!=='function'||!Number.isSafeInteger(w*h*4)||![original,host,clean].every(a=>a instanceof Uint8ClampedArray&&a.length===w*h*4)||!Array.isArray(protectedRects)||protectedRects.some(q=>!inBox(q,w,h))||!Array.isArray(candidates))return null;
  const eligible=candidates.filter(c=>c?.current?.()===true&&inBox(c.anchor,w,h)&&typeof c.source==='string'&&typeof c.target==='string'&&c.source!==c.target&&/\p{Script=Han}/u.test(c.target)&&Number.isFinite(c.nominal)&&c.nominal>0&&/^#[0-9a-f]{6}$/iu.test(c.style?.ink??'')&&typeof c.style.bold==='boolean'&&typeof c.style.italic==='boolean'&&Array.isArray(c.deltas)&&typeof c.retained==='boolean'&&(c.retained?c.deltas.length===0:c.deltas.length>0));
  if(!eligible.length||new Set(eligible.map(c=>c.id)).size!==eligible.length)return null;
  const occupancy=new Uint8ClampedArray(original.length);for(let i=0;i<occupancy.length;i++)occupancy[i]=Math.min(original[i],host[i]);
  const groups=eligible.map(c=>({id:c.id,memberKeys:c.memberIds??[c.id],figure:c.anchor,ownerBounds:c.anchor,compact:true,sourceFacingOnly:true,nominalFontSize:c.nominal,nativeSourceStyle:c.style,lines:[c.retained?'譯：'+c.target:c.target],...(c.retained&&c.explicitSourceCue===c.source.trim()?{explicitSourceLinkLine:'譯：'+c.explicitSourceCue+'＝'+c.target}:{})}));
  measure=createCanvas(1,1);const metrics=measure.getContext('2d'),measureText=(text,size,g)=>{metrics.font=nearPhotoLabelFont(size,g.nativeSourceStyle);return metrics.measureText(text).width;};
  const plan=buildNearPhotoLabelPlan({pixels:occupancy,width:w,height:h,protectedRects,groups,measureText,threshold:255,margin:0,padding:2,preferSourceAttachment:true});
  const byId=new Map(eligible.map(c=>[c.id,c])),pixels=host.slice(),placements=[];
  for(const n of plan){const c=byId.get(n.id);if(!current()||!c?.current()||(!(n.sourceFacing&&n.sourceAttached)&&!(n.explicitSourceLinked&&c.retained&&c.explicitSourceCue===c.source.trim()))||!inBox(n.box,w,h)||protectedRects.some(q=>overlap(q,n.box)))continue;
   const [l,t,r,b]=n.box,dw=r-l,dh=b-t,local=createCanvas(dw,dh);let changed=[];try{
    const ctx=local.getContext('2d',{willReadFrequently:true});if(!paintNearPhotoLabelPlan(ctx,[{...n,box:[0,0,dw,dh]}],()=>current()&&c.current()))continue;
    const mask=ctx.getImageData(0,0,dw,dh).data,box=[w,h,0,0];if(!actualNativeFacingGlyphsReadable({plan:n,mask,width:dw,height:dh,metrics,nominal:c.nominal}))continue;let bad=false;
    for(let k=0;k<mask.length;k+=4){if(!mask[k+3])continue;const x=l+k/4%dw,y=t+Math.floor(k/4/dw),j=(y*w+x)*4;if(!white(original,j)||!white(pixels,j)){bad=true;break;}changed.push([j,k]);box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x+1);box[3]=Math.max(box[3],y+1);}
    if(bad||!changed.length||!inBox(box,w,h)||!current()||!c.current())continue;
    if(c.retained){let visible=false;for(let y=c.anchor[1];y<c.anchor[3]&&!bad;y++)for(let x=c.anchor[0];x<c.anchor[2];x++){const k=(y*w+x)*4;if(!same(original.subarray(k,k+4),pixels.subarray(k,k+4))){bad=true;break;}if(!white(original,k))visible=true;}if(!visible)bad=true;}
    else for(const [j,k]of c.deltas){const x=j/4%w,y=Math.floor(j/4/w);if(j!==k||!Number.isSafeInteger(j)||j%4||j<0||j>=pixels.length||!contains(c.anchor,x,y)||!same(pixels.subarray(j,j+4),original.subarray(j,j+4))&&!same(pixels.subarray(j,j+4),clean.subarray(k,k+4))){bad=true;break;}}
    if(bad||!current()||!c.current())continue;
    if(!c.retained)for(const [j,k]of c.deltas)pixels.set(clean.subarray(k,k+4),j);
    for(const [j,k]of changed){const a=mask[k+3];for(let v=0;v<3;v++)pixels[j+v]=Math.round((mask[k+v]*a+255*(255-a))/255);}
    placements.push({id:c.id,source:c.source,target:c.target,shownText:n.lines[0],box,size:n.fontSize,targetPixels:changed.length,retained:c.retained,explicitSourceLinked:n.explicitSourceLinked===true,...(c.memberIds?{memberIds:c.memberIds.slice()}: {})});
   }finally{local.width=local.height=0;}
  }
  const failedGroups=plan.filter(n=>byId.get(n.id)?.memberIds&&!placements.some(p=>p.id===n.id));
  if(failedGroups.length&&current()){
   const released=new Set(failedGroups.flatMap(n=>byId.get(n.id).memberIds)),unplaced=eligible.filter(c=>!c.memberIds&&released.has(c.id)&&!placements.some(p=>p.id===c.id||p.memberIds?.includes(c.id)));
   if(unplaced.length){const retry=prepareOrdinaryNativeSourceFacingFallback({original,host:pixels,clean,width:w,height:h,protectedRects:[...protectedRects,...placements.map(p=>p.box)],candidates:unplaced,createCanvas,current});if(retry){pixels.set(retry.pixels);for(const p of retry.placements)placements.push(p);}}
  }
  return placements.length&&current()?{pixels,placements}:null;
 }catch{return null;}finally{if(measure)measure.width=measure.height=0;}
}

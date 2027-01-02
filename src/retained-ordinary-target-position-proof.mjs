// Historical exact selected-painter placement replay. No source image is
// generated, removed or redrawn: only the candidate local glyph mask is
// fit using the original selected ordinary painter contract. Search boxes
// are issued solely when the complete target's actual raster equals the
// retained verified final pixels at those measured locations.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {nativeItemOwnershipForPage,nativeOwnedLineIndicesForPage} from './native-item-ownership.mjs';
import {captureBoundedNativeLogicalStyleTranscript} from './pdf-native-scoped-omission.mjs';
import {exactOrdinaryReadingLineTokens,matchOrdinaryRecoveredLatinLine} from './ordinary-exact-recovered-visual.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),compact=s=>s.normalize('NFC').replace(/\s/gu,''),union=qs=>[Math.min(...qs.map(q=>q[0])),Math.min(...qs.map(q=>q[1])),Math.max(...qs.map(q=>q[2])),Math.max(...qs.map(q=>q[3]))];
const project=(q,v)=>{const a=v.convertToViewportPoint(q[0],q[3]),b=v.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];};
const scope=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],inside=(q,w,h)=>rect(q)&&q[0]>=0&&q[1]>=0&&q[2]<=w&&q[3]<=h;
function measuredOriginalOwner({section,i,raw,trace,viewport,owners}){
 const u=section.units[i],owner=owners.rows[i],membership=nativeOwnedLineIndicesForPage(section,i,raw);
 if(!u||owner?.role!=='native-extraction-source-items-only'||!membership||membership.length!==u.boxes.length||!same(membership.flat(),owner.indices))return null;
 const lines=[];
 for(const [j,b] of u.boxes.entries()){
  const q=scope(b),matches=matchOrdinaryRecoveredLatinLine(trace.out,q,b.text),actual=matches?.length===1?matches[0].map(k=>trace.out[k]):null;
  if(!actual?.length||compact(membership[j].map(k=>raw.items[k].str).join(''))!==compact(b.text)||actual.some(r=>!r.style||!rect(r.bounds)||!r.eligible))return null;
  const inks=new Set(actual.map(r=>r.style.ink));if(inks.size!==1||!/^#[0-9a-f]{6}$/iu.test(actual[0].style.ink))return null;
  lines.push({q:project(q,viewport),style:actual[0].style,styles:actual.map(r=>r.style),supports:actual.map(r=>project(r.bounds,viewport)),shows:actual.map(r=>r.i)});
 }
 return lines.length===u.boxes.length?lines:null;
}
// For already mounted legacy ordinary owners, the prior placement
// receipt and independently visually checked full text are independent
// of its rasterization method. Measure actual target ink components in
// the retained old bitmap, then prove every pixel remains visible on the
// final combined page. No cross-render font/pixel replay is necessary.
function recoverPriorInkBand({e,lines,unit,section,viewport,raster,prior,final,W,H,priorInk,changedInk}){
 if(!lines.length||!prior)return null;
 const initial=union(lines.map(r=>r.q)),ext=Math.max(24,Math.ceil((initial[2]-initial[0])*.45)),region=[Math.max(0,initial[0]-18),Math.max(0,initial[1]-7),Math.min(W,initial[2]+ext),Math.min(H,initial[3]+7)],[L,T,R,B]=region,w=R-L,h=B-T;
 const overlaps=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],protectedRects=[...section.units.filter(u=>u!==unit).flatMap(u=>u.boxes.map(b=>project(scope(b),viewport))),...raster.map(q=>project(q,viewport))].filter(rect);
 const forbidden=(x,y)=>protectedRects.some(q=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3]),visited=new Uint8Array(w*h),components=[];
 for(let k=0;k<visited.length;k++){
  const x=L+k%w,y=T+Math.floor(k/w),j=y*W+x;
  if(visited[k]||!priorInk[j]||forbidden(x,y))continue;
  const queue=[k];visited[k]=1;let head=0,seed=0,ink=0,ok=true,touch=false,box=[x,y,x+1,y+1];
  while(head<queue.length){
   const a=queue[head++],xx=L+a%w,yy=T+Math.floor(a/w),v=yy*W+xx;ink++;seed+=changedInk[v];
   box=[Math.min(box[0],xx),Math.min(box[1],yy),Math.max(box[2],xx+1),Math.max(box[3],yy+1)];
   if(xx===L||xx===R-1||yy===T||yy===B-1)touch=true;
   for(let c=0;c<4;c++)if(prior[v*4+c]!==final[v*4+c])ok=false;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=xx+dx,ny=yy+dy;if(nx<L||nx>=R||ny<T||ny>=B||forbidden(nx,ny))continue;const n=(ny-T)*w+nx-L;if(!visited[n]&&priorInk[ny*W+nx]){visited[n]=1;queue.push(n);}}
  }
  components.push({ink,seed,box,ok,touch});
 }
 const seeded=components.filter(c=>c.seed>0);
 if(!seeded.length||seeded.some(c=>!c.ok||c.touch||c.box[3]-c.box[1]>h*.9||c.box[2]-c.box[0]>w*.95))return null;
 let selected=seeded.slice(),bbox=union(selected.map(c=>c.box)),admitted=new Set(selected),gap=Math.ceil(unit.boxes[0].h*viewport.scale*.75)+2,advanced=true;
 // Rejoin punctuation or unchanged glyph components only when connected
 // vertically to this actual target line and near its seeded glyphs.
 while(advanced){advanced=false;for(const c of components){
  if(admitted.has(c)||c.touch||!c.ok||c.box[3]-c.box[1]>h*.8||c.box[2]-c.box[0]>w*.9||c.box[1]>bbox[3]+2||c.box[3]<bbox[1]-2||c.box[0]>bbox[2]+gap||c.box[2]<bbox[0]-gap)continue;
  admitted.add(c);selected.push(c);bbox=union([bbox,c.box]);advanced=true;
 }}
 if(!inside(bbox,W,H)||protectedRects.some(q=>overlaps(q,bbox))||selected.reduce((n,c)=>n+c.seed,0)<20||selected.reduce((n,c)=>n+c.ink,0)<20)return null;
 // The known translation is a single independently read line; its actual
 // entire visible band must be preserved in the combined image. Any
 // unrelated or altered component inside the target box keeps it held.
 if(components.some(c=>overlaps(c.box,bbox)&&!admitted.has(c)))return null;
 for(let y=bbox[1];y<bbox[3];y++)for(let x=bbox[0];x<bbox[2];x++){const k=(y*W+x)*4;if(![0,1,2,3].every(v=>prior[k+v]===final[k+v]))return null;}
 const bands=[];for(const c of selected.slice().sort((a,b)=>a.box[1]-b.box[1])){const last=bands.at(-1);if(last&&c.box[1]<=last[3]+2)bands[bands.length-1]=union([last,c.box]);else bands.push(c.box.slice());}
 return {boxes:bands,matchedInk:selected.reduce((n,c)=>n+c.ink,0),changedInk:selected.reduce((n,c)=>n+c.seed,0),components:selected.length};
}
export function recoverRetainedOrdinaryTargetPositions({section,page,raw,list,OPS,viewport,before,after,oldMounted=null,sourceRows,createCanvas,font='Noto Sans CJK TC',current}={}){
 const out=[],held=[],made=[];
 try{
  if(!current?.()||!Array.isArray(sourceRows)||page.pageNumber!==section.p||page.rotate!==0||before===after||before.width!==after.width||before.height!==after.height||before.width!==Math.ceil(viewport.width)||before.height!==Math.ceil(viewport.height))return null;
  const owners=nativeItemOwnershipForPage(section),trace=captureBoundedNativeLogicalStyleTranscript(page,list,OPS),raster=rasterBounds(list,OPS);
  if(!owners||!trace||trace.modes.length)return null;
  const W=before.width,H=before.height,original=before.getContext('2d').getImageData(0,0,W,H).data,final=after.getContext('2d').getImageData(0,0,W,H).data,prior=oldMounted?.getContext('2d').getImageData(0,0,W,H).data,white=(i)=>final[i]===255&&final[i+1]===255&&final[i+2]===255&&final[i+3]===255;
  const priorInk=new Uint8Array(W*H),changedInk=new Uint8Array(W*H);if(prior)for(let k=0;k<W*H;k++){const j=k*4;priorInk[k]=prior[j]!==255||prior[j+1]!==255||prior[j+2]!==255?1:0;changedInk[k]=priorInk[k]&&[0,1,2].some(v=>prior[j+v]!==original[j+v])?1:0;}
  for(const e of sourceRows){
   const i=e.ordinal,u=section.units[i];
   if(!u||sha(u.orig)!==e.rawSourceSHA||sha(e.logicalSource)!==e.logicalSourceSHA||sha(e.target)!==e.targetSHA){held.push({ordinal:i,reason:'source-identity'});continue;}
   const lines=measuredOriginalOwner({section,i,raw,trace,viewport,owners});
   if(!lines?.length){held.push({ordinal:i,reason:'native-owner'});continue;}
   const initial=union(lines.map(r=>r.q)),supports=lines.flatMap(r=>r.supports);
   if(e.role==='original-literal-unchanged'){
    if(u.orig!==e.target||!supports.every(q=>inside(q,W,H))){held.push({ordinal:i,reason:'literal-owner'});continue;}
    let ink=0,diff=0;
    for(const [l,t,r,b] of supports)for(let y=t;y<b;y++)for(let x=l;x<r;x++){const k=(y*W+x)*4;for(let c=0;c<4;c++)if(original[k+c]!==final[k+c])diff++;if(!white(k))ink++;}
    if(diff||ink<20){held.push({ordinal:i,reason:'literal-pixels'});continue;}
    out.push({ordinal:i,source:u.orig,target:e.target,boxes:supports,targetSHA:e.targetSHA,rawSourceSHA:e.rawSourceSHA,positionProof:'unchanged-actual-native-show',matchedInk:ink});continue;
   }
   if(e.role==='actual-prior-visible-readback'||e.role==='actual-prior-source-catalogue'){
    const old=recoverPriorInkBand({e,lines,unit:u,section,viewport,raster,prior,final,W,H,priorInk,changedInk});
    if(old){out.push({ordinal:i,source:u.orig,target:e.target,boxes:old.boxes,targetSHA:e.targetSHA,rawSourceSHA:e.rawSourceSHA,positionProof:'actual-prior-mounted-target-ink-band',matchedInk:old.matchedInk,changedInk:old.changedInk,components:old.components});continue;}
    held.push({ordinal:i,reason:'prior-target-band-ambiguous'});continue;
   }
   if(lines.some(r=>r.style.ink!==lines[0].style.ink)||!inside(initial,W,H)){held.push({ordinal:i,reason:'initial-geometry'});continue;}
   const color=lines[0].style.ink,rgb=color.slice(1).match(/../g).map(s=>parseInt(s,16)),mayShort=lines.length===1&&Array.from(e.logicalSource).length<=16&&Array.from(e.target).length<=10,candidates=[];
   for(const shortCaption of mayShort?[true,false]:[false]){
    const pad=shortCaption?Math.ceil(8*viewport.scale):0,q=[Math.max(0,initial[0]-pad),Math.max(0,initial[1]-pad),Math.min(W,initial[2]+pad),Math.min(H,initial[3]+pad)],[l,t,r,b]=q,ww=r-l,hh=b-t;
    if(!inside(q,W,H))continue;const layer=createCanvas(ww,hh);made.push(layer);const ctx=layer.getContext('2d',{willReadFrequently:true}),min=8*viewport.scale,origNominal=Math.min(...lines.map(a=>a.q[3]-a.q[1]))*.9,nominal=shortCaption?Math.max(min,origNominal):origNominal;
    ctx.fillStyle=color;ctx.textBaseline='alphabetic';
    for(let size=nominal;size>=min;size-=viewport.scale*.5){
     ctx.font=(lines.every(a=>a.styles.every(s=>s.bold))?'bold ':'')+size+'px "'+font+'"';
     const split=[];let line='';for(const ch of exactOrdinaryReadingLineTokens(e.target)){if(line&&ctx.measureText(line+ch).width>ww-2){split.push(line);line=ch;}else line+=ch;}if(line)split.push(line);
     const lh=Math.ceil(size*1.2),height=lh*split.length;if(!split.length||height>hh||split.join('')!==e.target||split.some(s=>ctx.measureText(s).width>ww-2))continue;
     ctx.clearRect(0,0,ww,hh);const boxes=[];
     for(const [n,s] of split.entries()){
      const m=ctx.measureText(s),x=shortCaption?Math.floor((ww-m.width)/2):1,y=Math.floor((hh-height)/2+size+lh*n);
      ctx.fillText(s,x,y);boxes.push([l+Math.floor(x-m.actualBoundingBoxLeft),t+Math.floor(y-m.actualBoundingBoxAscent),l+Math.ceil(x+m.actualBoundingBoxRight),t+Math.ceil(y+m.actualBoundingBoxDescent)]);
     }
     if(!boxes.every(v=>inside(v,W,H)))continue;
     const mask=ctx.getImageData(0,0,ww,hh).data;let count=0,changed=0,failed=false;
     for(let k=3;k<mask.length;k+=4)if(mask[k]){
      const x=l+(k-3)/4%ww,y=t+Math.floor((k-3)/4/ww),j=(y*W+x)*4,alpha=mask[k];
      if(final[j+3]!==255||rgb.some((v,c)=>Math.round((v*alpha+255*(255-alpha))/255)!==final[j+c])){failed=true;break;}
      count++;if(rgb.some((v,c)=>final[j+c]!==original[j+c]))changed++;
     }
     if(failed||count===0||changed===0)continue;
     // Every pixel inside each measured target glyph box must match the
     // complete predicted white-backed glyph mask. Nonmatching extra ink
     // is not admissible as a searchable target row.
     for(const [a,b,c,d] of boxes)for(let y=b;y<d&&!failed;y++)for(let x=a;x<c;x++){
      if(x<l||x>=r||y<t||y>=t+hh){failed=true;break;}
      const alpha=mask[((y-t)*ww+x-l)*4+3],j=(y*W+x)*4;
      if(final[j+3]!==255||rgb.some((v,c)=>Math.round((v*alpha+255*(255-alpha))/255)!==final[j+c])){failed=true;break;}
     }
     if(!failed)candidates.push({boxes,matchedInk:count,changedInk:changed,size:size/viewport.scale,shortCaption,split});
    }
   }
   const unique=new Map(candidates.map(c=>[JSON.stringify(c.boxes),c]));if(unique.size!==1){held.push({ordinal:i,reason:unique.size?'ambiguous-target-mask':'target-mask-mismatch'});continue;}
   const c=[...unique.values()][0];out.push({ordinal:i,source:u.orig,target:e.target,boxes:c.boxes,targetSHA:e.targetSHA,rawSourceSHA:e.rawSourceSHA,positionProof:'exact-retained-selected-target-mask',matchedInk:c.matchedInk,changedInk:c.changedInk,size:c.size,shortCaption:c.shortCaption,lineTexts:c.split});
  }
  return current()?{rows:out,held,sourceRenders:0,cleanRenders:0,pageRenders:0}:null;
 }catch{return null;}finally{for(const c of made)c.width=c.height=0;}
}

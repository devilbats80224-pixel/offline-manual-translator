import {graphicDraftInwardHostFrame} from './graphic-draft-preview.mjs';
const ok=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
const inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
const intersect=(a,b)=>[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])];
function window(view,b){const a=view.convertToViewportPoint(b[0],b[3]),z=view.convertToViewportPoint(b[2],b[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(z[0]),Math.ceil(z[1])];}
// Remove an unused horizontal margin adjacent to a different graphic, not
// any actual recognized source. A later physical comparison still decides
// whether the overlapping earlier image contributes visible pixels.
export function narrowGraphicHorizontalMargin(frame,source,view){
 try{if(!ok(frame)||!ok(source)||!(view.scale>0)||view.rotation!==0)return frame;const p=window(view,source),l=view.convertToPdfPoint(p[0]-1,p[3])[0],r=view.convertToPdfPoint(p[2]+1,p[1])[0];const narrower=[Math.max(frame[0],l),frame[1],Math.min(frame[2],r),frame[3]];return ok(narrower)?narrower:frame;}catch{return frame;}
}
// An OCR rectangle may start on a bitmap edge although actual dark print
// starts inside it. If the whole excluded <=1 host pixel border is visibly
// paper-like in both original planes, preserve it unchanged and tighten the
// local source/word observation. No source bytes or prior OCR receipt change,
// no extra erasure/target authority. All existing source/target mask and
// exterior checks remain mandatory. A color/dark/uncertain edge stays held.
export function refineGraphicPaperEdge({frame,source,words=[],view,planes,current}={}){
 let valid=true;const live=()=>{try{return valid=valid&&current()===true;}catch{return valid=false;}};
 try{
  if(!live()||!ok(frame)||!ok(source)||!Array.isArray(words)||!words.length||!words.every(ok)||!Array.isArray(planes)||planes.length!==2||planes[0].canvas===planes[1].canvas||!planes.every(p=>p.view?.scale>0)||planes[0].view.scale===planes[1].view.scale)return null;
  const center=[(source[0]+source[2])/2,(source[1]+source[3])/2],mid=[center[0]-.001,center[1]-.001,center[0]+.001,center[1]+.001],inner=graphicDraftInwardHostFrame(frame,mid,view);
  if(!inner||graphicDraftInwardHostFrame(frame,source,view))return null;
  const box=intersect(source,inner.rect),newWords=words.map(w=>intersect(w,box));
  if(!ok(box)||newWords.some(w=>!ok(w))||source.some((x,i)=>Math.abs(x-box[i])*view.scale>1.001))return null;
  const snapshots=[];
  for(const {canvas,view:v} of planes){
   if(!live()||!canvas||v.rotation!==0)return null;const old=window(v,source),keep=window(v,box),w=old[2]-old[0],h=old[3]-old[1];
   if(!ok(old)||!ok(keep)||!Number.isSafeInteger(w*h*4)||old[0]<0||old[1]<0||old[2]>canvas.width||old[3]>canvas.height)return null;
   const ctx=canvas.getContext('2d',{willReadFrequently:true}),read=()=>ctx.getImageData(old[0],old[1],w,h).data,pixels=read();let dark=0,white=0,excluded=0;
   for(let y=old[1];y<old[3];y++)for(let x=old[0];x<old[2];x++){
    const i=((y-old[1])*w+x-old[0])*4,min=Math.min(pixels[i],pixels[i+1],pixels[i+2]),max=Math.max(pixels[i],pixels[i+1],pixels[i+2]),paper=pixels[i+3]===255&&min>=248&&max-min<=8;
    if(!inside(keep,x,y)){excluded++;if(!paper)return null;continue;}
    if(paper)white++;else if(pixels[i+3]===255&&max<=130)dark++;
   }
   if(dark<8||white<dark||excluded===0&&v===view)return null;
   snapshots.push(()=>{const fresh=read();return fresh.length===pixels.length&&fresh.every((x,i)=>x===pixels[i]);});
  }
  const proofCurrent=()=>live()&&snapshots.every(f=>f())&&live();if(!proofCurrent())return null;
  let sealed=false;const sealHost=()=>{if(sealed||!proofCurrent())return null;sealed=true;return ()=>live()&&snapshots[1]()&&live();};return Object.freeze({box:Object.freeze(box),words:Object.freeze(newWords.map(Object.freeze)),rect:Object.freeze(inner.rect),current:proofCurrent,sealHost,sourceOnly:true,paintAuthority:false});
 }catch{return null;}
}

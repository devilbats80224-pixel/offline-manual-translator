// Test-only actual current browser Preview vs independently reopened Save.
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {reviewedGenericNativeTileBounds} from '../src/native-generic-target-tile.mjs';
import {prepareRetainedSourceRasterContext} from '../src/native-retained-preview.mjs';
const sha=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),v=>v.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export async function verifyGenericUiVisible({original,output,page,reported,body},pdfjs,pipePDF){
 const tasks=[],canvases=[];try{
  const stage=document.getElementById('pdf-compare-stage'),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after');
  const current=()=>document.getElementById('pdf-compare-before')===before&&document.getElementById('pdf-compare-after')===after&&stage?.dataset.page===String(page)&&stage.dataset.ready==='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true'&&document.getElementById('pdf-compare-page')?.value===String(page);
  if(!before||!after||before.width!==after.width||before.height!==after.height||!current())return false;
  const w=before.width,h=before.height,open=async data=>{const task=pdfjs.getDocument({...pipePDF(),disableFontFace:false,fontExtraProperties:true,data:decode(data)});tasks.push(task);return task.promise;};
  const a=await open(original),b=await open(output),p=await a.getPage(page),q=await b.getPage(page);
  if(!current()||p.rotate!==0||q.rotate!==0||!same(p.view,q.view)||a.numPages!==b.numPages)return false;
  const base=p.getViewport({scale:1}),scales=[...new Set([1,Math.min(1.8,1200/Math.max(base.width,base.height))])].filter(scale=>{const v=p.getViewport({scale});return Math.ceil(v.width)===w&&Math.ceil(v.height)===h;});
  if(scales.length!==1)return false;const v=p.getViewport({scale:scales[0]}),other=q.getViewport({scale:scales[0]});
  if(!same(v.transform,other.transform))return false;
  const raw=await p.getTextContent(),{section}=await extractNativePdfPageText({pg:p,raw,view:base,p:page,OPS:pdfjs.OPS}),owners=nativeItemOwnershipForPage(section);
  if(!owners||owners.unboundNonblankItemCount!==0||body.source.length!==section.units.length||body.target.length!==section.units.length||!current())return false;
  const scopes=[];
  for(const r of reported.rows){
   const u=section.units[r.ordinal],owner=owners.rows[r.ordinal],g=u?.boxes?.length===1&&reviewedGenericNativeTileBounds(u.boxes[0]);
   if(!g||owner?.role!=='native-extraction-source-items-only'||owner.sourceSHA!==r.sourceSHA||u.orig!==body.source[r.ordinal]||await sha(body.source[r.ordinal])!==r.sourceSHA||await sha(body.target[r.ordinal])!==r.targetSHA||!same(g.bounds,r.bounds)||!same(g.allowed,r.scope))return false;
   const [l,t]=v.convertToViewportPoint(g.bounds[0],g.bounds[3]),[rr,bb]=v.convertToViewportPoint(g.bounds[2],g.bounds[1]);
   const box=[Math.floor(l),Math.floor(t),Math.ceil(rr),Math.ceil(bb)];if(box[0]<0||box[1]<0||box[2]>w||box[3]>h||box[0]>=box[2]||box[1]>=box[3])return false;scopes.push(box);
  }
  const render=async (pg,viewport)=>{
   const c=Object.assign(document.createElement('canvas'),{width:w,height:h});canvases.push(c);const r=prepareRetainedSourceRasterContext(before,c);if(!r)return null;
   await pg.render({canvas:c,viewport,background:'white'}).promise;return current()&&r.current()?r.context.getImageData(0,0,w,h).data:null;
  };
  const aPixels=await render(p,v),bPixels=await render(q,other);
  if(!aPixels||!bPixels||!current())return false;
  const old=before.getContext('2d').getImageData(0,0,w,h).data,now=after.getContext('2d').getImageData(0,0,w,h).data;
  if(!aPixels.every((n,i)=>n===old[i]&&(!(i%4===3)||n===255)))return false;
  for(const [l,t,r,b] of scopes){
   let changed=0,removed=0,added=0;
   for(let y=t;y<b;y++)for(let x=l;x<r;x++){
    const i=(y*w+x)*4;if([0,1,2,3].some(k=>now[i+k]!==bPixels[i+k])||now[i+3]!==255)return false;
    if([0,1,2].some(k=>now[i+k]!==old[i+k]))changed++;
    const source=Math.min(old[i],old[i+1],old[i+2]),target=Math.min(now[i],now[i+1],now[i+2]);
    if(source<128&&target>245)removed++;if(source>245&&target<128)added++;
   }
   if(changed<20||removed<3||added<3)return false;
  }
  return current();
 }catch{return false;}finally{for(const c of canvases)c.width=c.height=1;await Promise.all(tasks.map(t=>t.destroy().catch(()=>{})));}
}

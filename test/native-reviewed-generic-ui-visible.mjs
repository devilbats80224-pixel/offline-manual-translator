// Test-only actual current browser Preview vs independently reopened Save.
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeItemOwnershipForPage,bindNativeItemOwnershipDocument,nativeStableLineSourceSHAForDocument} from '../src/native-item-ownership.mjs';
import {reviewedGenericNativeTileBounds,reviewedGenericNativeTileScale} from '../src/native-generic-target-tile.mjs';
import {indexPdfPageFonts} from '../src/pdf-preview-fonts.mjs';
import {pdfFontTraits} from '../src/pdf-style.mjs';
import {fitPdfRows,pdfWrapAtoms} from '../src/layout-report.mjs';
import {prepareRetainedSourceRasterContext} from '../src/native-retained-preview.mjs';
import {exactRectVectorSourceWitness} from '../src/native-rect-vector-source.mjs';
const shaBytes=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
const sha=text=>shaBytes(new TextEncoder().encode(text));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
// Replay the original fitting algorithm with freshly read font traits and
// actual browser canvas metrics, never report-supplied text/widths.
export async function verifyGenericUiFragmentFit({unit,target,tiles,originalPage,raw,canvas}){
 try{
  if(!unit||!Array.isArray(unit.boxes)||unit.boxes.length<2||unit.boxes.length!==tiles?.length||typeof target!=='string'||!target.trim()||!Array.isArray(raw?.items)||!canvas)return false;
  const names=indexPdfPageFonts(raw.items),styles=new Map(),scale=reviewedGenericNativeTileScale,m=canvas.getContext('2d');
  if(!m||scale!==2.5)return false;
  for(const box of unit.boxes){
   if(!Array.isArray(box.styleRuns)||!box.styleRuns.length)return false;
   const traits=box.styleRuns.map(run=>{const name=names(run),font=name&&originalPage.commonObjs.get(name);return font?pdfFontTraits(font):null;});
   if(!traits[0]||traits.some(t=>!t||t.bold!==traits[0].bold||t.italic!==traits[0].italic))return false;
   styles.set(box,traits[0]);
  }
  const fit=fitPdfRows({boxes:unit.boxes,glyphs:pdfWrapAtoms(target),scale,hardLineBreaks:true,measureFor:(box,size)=>{
   const t=styles.get(box);m.font=(t.italic?'italic ':'')+(t.bold?'bold ':'')+(size*scale)+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
   return text=>m.measureText(text).width;
  }});
  if(!fit||fit.draw.length!==tiles.length)return false;
  for(const [i,d] of fit.draw.entries())if(d.box!==unit.boxes[i]||tiles[i]?.tile!==i||Boolean(d.s)!==tiles[i].used||await sha(d.s)!==tiles[i].fragmentSHA)return false;
  return true;
 }catch{return false;}
}
export async function verifyGenericUiVisible({original,output,page,reported,body},pdfjs,pipePDF){
 const tasks=[],canvases=[];try{
  const stage=document.getElementById('pdf-compare-stage'),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after');
  const current=()=>document.getElementById('pdf-compare-before')===before&&document.getElementById('pdf-compare-after')===after&&stage?.dataset.page===String(page)&&stage.dataset.ready==='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true'&&document.getElementById('pdf-compare-page')?.value===String(page);
  if(!before||!after||before.width!==after.width||before.height!==after.height||!current())return false;
  const w=before.width,h=before.height,open=async data=>{const task=pdfjs.getDocument({...pipePDF(),disableFontFace:false,fontExtraProperties:true,data:typeof data==='string'?decode(data):data});tasks.push(task);return task.promise;};
  const originalBytes=decode(original),edition=await shaBytes(originalBytes),a=await open(originalBytes),b=await open(output),p=await a.getPage(page),q=await b.getPage(page);
  if(!current()||p.rotate!==0||q.rotate!==0||!same(p.view,q.view)||a.numPages!==b.numPages)return false;
  const base=p.getViewport({scale:1}),scales=[...new Set([1,Math.min(1.8,1200/Math.max(base.width,base.height))])].filter(scale=>{const v=p.getViewport({scale});return Math.ceil(v.width)===w&&Math.ceil(v.height)===h;});
  if(scales.length!==1)return false;const v=p.getViewport({scale:scales[0]}),other=q.getViewport({scale:scales[0]});
  if(!same(v.transform,other.transform))return false;
  const raw=await p.getTextContent(),{section}=await extractNativePdfPageText({pg:p,raw,view:base,p:page,OPS:pdfjs.OPS}),owners=nativeItemOwnershipForPage(section);
  const vectorList=await p.getOperatorList(),vectorAnnotations=await p.getAnnotations({intent:'any'}),vector=exactRectVectorSourceWitness({list:vectorList,OPS:pdfjs.OPS,view:p.view,annotationCount:Array.isArray(vectorAnnotations)?vectorAnnotations.length:null});
  if(!owners||owners.unboundNonblankItemCount!==0||body.source.length!==section.units.length||body.target.length!==section.units.length||!current())return false;
  // Bind only the independently extracted actual page and exact original
  // edition; other document slots are not asserted as observed.
  const sections=Array(a.numPages).fill(null);sections[page-1]=section;
  const sourceDocument={fileDigest:edition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
  const scopes=[],multi=[];
  for(const r of reported.rows){
   const u=section.units[r.ordinal],owner=owners.rows[r.ordinal],target=body.target[r.ordinal],tiles=Array.isArray(r.tiles)?r.tiles:[{tile:0,used:true,bounds:r.bounds,scope:r.scope}];
   if(!u||!Array.isArray(u.boxes)||u.boxes.length!==tiles.length||u.boxes.length>24||owner?.role!=='native-extraction-source-items-only'||owner.sourceSHA!==r.sourceSHA||u.orig!==u.text||u.orig!==body.source[r.ordinal]||typeof target!=='string'||target===u.orig||!/[\p{Script=Han}]/u.test(target)||tiles.length===1&&/[\r\n]/u.test(target)||await sha(u.orig)!==r.sourceSHA||await sha(target)!==r.targetSHA||!tiles[0]?.used)return false;
   if(tiles.length>1&&(owner.lineItemSHAs?.length!==tiles.length||u.boxes.some(b=>typeof b.text!=='string'||!b.text.trim())||u.boxes.map(b=>b.text).join(' ')!==u.orig))return false;
   let blank=false;
   for(const [i,t] of tiles.entries()){
    const g=reviewedGenericNativeTileBounds(u.boxes[i]);if(!g||tiles.length>1&&nativeStableLineSourceSHAForDocument(sourceDocument,page,r.ordinal,i)!==t.stableLineSHA||t.tile!==i||typeof t.used!=='boolean'||blank&&t.used||!same(g.bounds,t.bounds)||!same(g.allowed,t.scope))return false;if(!t.used)blank=true;
    const [l,t0]=v.convertToViewportPoint(g.bounds[0],g.bounds[3]),[rr,bb]=v.convertToViewportPoint(g.bounds[2],g.bounds[1]);
    const box=[Math.floor(l),Math.floor(t0),Math.ceil(rr),Math.ceil(bb)];if(box[0]<0||box[1]<0||box[2]>w||box[3]>h||box[0]>=box[2]||box[1]>=box[3])return false;scopes.push({box,used:t.used});
   }
   if(tiles.length>1)multi.push({unit:u,target,tiles});
  }
  const render=async (pg,viewport)=>{
   const c=Object.assign(document.createElement('canvas'),{width:w,height:h});canvases.push(c);const r=prepareRetainedSourceRasterContext(before,c);if(!r)return null;
   await pg.render({canvas:c,viewport,background:'white'}).promise;return current()&&r.current()?r.context.getImageData(0,0,w,h).data:null;
  };
  const aPixels=await render(p,v),bPixels=await render(q,other);
  if(!aPixels||!bPixels||!current())return false;
  if(multi.length){
   const measure=document.createElement('canvas');canvases.push(measure);
   for(const r of multi)if(!await verifyGenericUiFragmentFit({...r,originalPage:p,raw,canvas:measure})||!current())return false;
  }
  const old=before.getContext('2d').getImageData(0,0,w,h).data,now=after.getContext('2d').getImageData(0,0,w,h).data;
  if(!aPixels.every((n,i)=>n===old[i]&&(!(i%4===3)||n===255)))return false;
  if((multi.length||vector)&&!bPixels.every((n,i)=>n===now[i]&&(!(i%4===3)||n===255)))return false;
  if(vector)for(const rect of vector.rects){
   const [l,t]=v.convertToViewportPoint(rect[0],rect[3]),[r,b]=v.convertToViewportPoint(rect[2],rect[1]);
   const bounds=[Math.max(0,Math.floor(l)-1),Math.max(0,Math.floor(t)-1),Math.min(w,Math.ceil(r)+1),Math.min(h,Math.ceil(b)+1)];
   for(let y=bounds[1];y<bounds[3];y++)for(let x=bounds[0];x<bounds[2];x++){
    const i=(y*w+x)*4;if([0,1,2,3].some(k=>old[i+k]!==now[i+k]))return false;
   }
  }
  for(const {box:[l,t,r,b],used} of scopes){
   let changed=0,removed=0,added=0;
   for(let y=t;y<b;y++)for(let x=l;x<r;x++){
    const i=(y*w+x)*4;if([0,1,2,3].some(k=>now[i+k]!==bPixels[i+k])||now[i+3]!==255)return false;
    if([0,1,2].some(k=>now[i+k]!==old[i+k])){if(!used&&[0,1,2].some(k=>now[i+k]!==255))return false;changed++;}
    const source=Math.min(old[i],old[i+1],old[i+2]),target=Math.min(now[i],now[i+1],now[i+2]);
    if(source<128&&target>245)removed++;if(source>245&&target<128)added++;
   }
   if(changed<20||removed<3||(used?added<3:added!==0))return false;
  }
  return current();
 }catch{return false;}finally{for(const c of canvases)c.width=c.height=1;await Promise.all(tasks.map(t=>t.destroy().catch(()=>{})));}
}

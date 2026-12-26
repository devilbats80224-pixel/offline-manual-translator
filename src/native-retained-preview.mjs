import {prepareRetainedNativeLiteralOmission} from './native-logical-role-page-omission.mjs';
import {readRetainedNativeUltraSolvBom} from './supply-labels.mjs';
import {alignAuthenticatedRetainedPreviewRow,planAuthenticatedNativeRetainedTextOutline} from './pdf-native-chinese-carrier.mjs';
import {proveNativeLogicalRoleSourceInkRenderScale} from './native-paragraph-physical-runtime.mjs';
const eq=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3];
export async function prepareRetainedNativePreview({source,sourceSha,pageNumber,ordinal,unit,ownerGeometrySHA,open,OPS,viewport,before,after,createCanvas,current=()=>false,onStage,protectedPixelBoxes=[],postCommit=()=>true}={}){
 const canvases=[],stage=x=>{try{onStage?.(x);}catch{}};
 try{
  stage("admission");const expectedSource=unit?.orig,target=unit?.tr;
  if(!target||readRetainedNativeUltraSolvBom(expectedSource)!==target||!current()||before===after||before.width!==after.width||before.height!==after.height)return null;
  const live=()=>current()===true&&unit.orig===expectedSource&&unit.text===expectedSource&&unit.tr===target;
  const m=createCanvas(8,8);canvases.push(m);const g=m.getContext('2d');
  const measure=(text,size,traits)=>{g.font=size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';const v=g.measureText(text),carrier=[...text].reduce((n,ch)=>n+Math.round(g.measureText(ch).width/size*1000),0)*size/1000;return {width:v.width,left:v.actualBoundingBoxLeft,right:v.actualBoundingBoxRight,ascent:v.actualBoundingBoxAscent,descent:v.actualBoundingBoxDescent,carrier};};
  stage("source-omission");const proof=await prepareRetainedNativeLiteralOmission({source,sourceSha,pageNumber,ordinal,expectedSource,target,open,OPS,current:live,measure,ownerGeometrySHA,onStage:stage});if(!proof||!live())return null;
  stage("alignment");const rows=proof.plan.flow.rows.map(r=>alignAuthenticatedRetainedPreviewRow(r,viewport.transform));if(rows.some(r=>!r))return null;
  const w=before.width,h=before.height,point=(x,y)=>viewport.convertToViewportPoint(x,y),frame=c=>({w,h,pixels:c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,point});
  const ctx=after.getContext('2d',{willReadFrequently:true}),original=frame(before),base=frame(after),scopes=proof.plan.groups.map(g=>g.scope);
  const boxes=scopes.map(q=>{const a=point(q[0],q[3]),b=point(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];}),inside=(x,y)=>boxes.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);
  stage("existing-owner");const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);if(!Array.isArray(protectedPixelBoxes)||protectedPixelBoxes.some(q=>!Array.isArray(q)||q.length!==4||!q.every(Number.isFinite)||q[0]>=q[2]||q[1]>=q[3]||boxes.some(b=>overlap(b,q)))){stage("protected-owner-overlap");return null;}for(let i=0;i<original.pixels.length;i+=4)if(inside(i/4%w,Math.floor(i/4/w))&&!eq(original.pixels,base.pixels,i))return null;
  const render=async()=>{const task=open(proof.bytes.slice());try{const p=await(await task.promise).getPage(pageNumber);await p.getTextContent();const c=createCanvas(w,h);canvases.push(c);const g=c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});g.fillStyle='white';g.fillRect(0,0,w,h);await p.render({canvas:c,viewport,background:'white'}).promise;
    return frame(c);}finally{await task.destroy();}};
  stage("independent-render");const clean=await render();if(!clean)return null;
  // Freeze the independently rendered clean plate before foreground
  // composition. A fresh raster surface prevents deferred Canvas text/image
  // replay from modifying unrelated original pixels when a path is appended.
  const overlay=()=>{const c=createCanvas(w,h);canvases.push(c);const g=c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});g.putImageData(new ImageData(new Uint8ClampedArray(clean.pixels),w,h),0,0);
    for(const row of rows){const plan=planAuthenticatedNativeRetainedTextOutline(row);if(!plan)return null;for(const q of plan.outlines){g.save();g.setTransform(...viewport.transform);g.translate(q.x,q.y);g.scale(q.scale,-q.scale);g.fillStyle='#000';g.fill(new Path2D(q.path));g.restore();}}
    return frame(c);};
  const expect=overlay(),candidate=overlay();if(!clean||!expect||!candidate||!live()||!proof.current())return null;
  stage("pixel-proof");const pixels=proveNativeLogicalRoleSourceInkRenderScale({original,clean,expected:expect,candidate,scopes,used:scopes.map(()=>true),protectedSource:proof.protectedSource},scopes.map(()=>'#000000'),reason=>stage("pixel-"+reason));if(!pixels)return null;
  stage("merge");const now=frame(after);if(!now.pixels.every((n,i)=>n===base.pixels[i])||!live())return null;
  const merged=new Uint8ClampedArray(base.pixels);for(let i=0;i<merged.length;i+=4)if(inside(i/4%w,Math.floor(i/4/w)))merged.set(candidate.pixels.subarray(i,i+4),i);
  ctx.putImageData(new ImageData(merged,w,h),0,0);const read=frame(after);if(!read.pixels.every((n,i)=>n===merged[i])||!live()||postCommit()!==true){ctx.putImageData(new ImageData(base.pixels,w,h),0,0);return null;}
  stage("proved");return {boxes,pixels,source:expectedSource,target,previewOnly:true,current:live};
 }catch{return null;}finally{for(const c of canvases)c.width=c.height=1;}
}

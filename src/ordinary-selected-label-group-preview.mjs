// Ordinary visual draft only: one source-selected clean cohort, a common
// natural size, and all current label targets placed together or no write.
import {prepareOrdinarySelectedCleanCrop,readOrdinarySelectedCleanCrop} from './ordinary-selected-clean-crop.mjs';
import {acquireAdaptivePreviewSourcePage} from './adaptive-preview-source-session.mjs';
import {readOrdinaryWhiteRenderedShowRoles} from './native-adaptive-authored-font.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {capturePassivePreviewLinkScopes} from './passive-preview-link-scope.mjs';
import {scopedCjkGlyphCoverage} from './pdf-native-chinese-carrier.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {currentSelectedLabelTarget,readOrdinarySelectedLabelTargets} from './ordinary-selected-label-targets.mjs';
export {readOrdinarySelectedLabelTargets} from './ordinary-selected-label-targets.mjs';
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const white=(p,k)=>p[k]===255&&p[k+1]===255&&p[k+2]===255&&p[k+3]===255;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const within=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3];
// Source geometry proposes only adjacent complete short label lanes.
// No edition, brand or fixed row ordinal is used to select a cohort.
export function ordinaryAdjacentSelectedLabelCohorts(readings){
 const rows=(readings??[]).filter(r=>r?.current?.()===true&&currentSelectedLabelTarget(r.unit,r.ordinal,r)===r.target&&typeof r.source==='string'&&r.source.length<=110&&r.unit.boxes?.length===1&&!r.unit.boxes[0].noOverlay).sort((a,b)=>b.unit.boxes[0].y-a.unit.boxes[0].y),groups=[];
 for(const r of rows){const b=r.unit.boxes[0],group=groups.find(g=>{const p=g.at(-1).unit.boxes[0];return g.length<12&&Math.abs(p.x-b.x)<=Math.min(p.h,b.h)*.1&&p.y>b.y&&p.y-b.y>=Math.min(p.h,b.h)*.75&&p.y-b.y<=Math.max(p.h,b.h)*1.12;});if(group)group.push(r);else groups.push([r]);}
 return groups.filter(g=>g.length>=2).map(g=>g.sort((a,b)=>a.ordinal-b.ordinal));
}
const font='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
export async function prepareOrdinarySelectedLabelGroupPreview({doc,section,source,edition,sourceSession,OPS,ordinals,readings,viewport,before,host,protectedBoxes=[],createCanvas,current,onStage}={}){
 const made=[],note=x=>{try{onStage?.('selected-label-group-'+x);}catch{}},hold=x=>{note(x+'-held');return null;};
 try{
  if(!Array.isArray(ordinals)||ordinals.length<2||!Array.isArray(protectedBoxes)||protectedBoxes.some(q=>!rect(q))||!host?.canvas||host.canvas===before||host.canvas.width!==before.width||host.canvas.height!==before.height||typeof current!=='function'||current()!==true)return null;
  ordinals=ordinals.slice();const reading=readOrdinarySelectedLabelTargets({section,ordinals,readings});if(!reading?.current())return hold('reading');const {units,targets,sources}=reading,protect=protectedBoxes.map(q=>q.slice());
  if(targets.some((t,i)=>typeof t!=='string'||! /\p{Script=Han}/u.test(t)||t===sources[i]||!printedNumericInvariant(sources[i],t).exact||translationIssues(sources[i],t,true).length||!admitsDomainSentence(sources[i],t,{maintenanceContext:true})||!conditionScreen(sources[i],t)||!exactBrandOrder(sources[i],t)||!acceptsApprovedEtchText(sources[i],t)||!acceptsApprovedBrandText(sources[i],t,{maintenanceContext:true})))return hold('reading');
  let valid=true;const live=()=>{try{return valid=Boolean(valid&&current()===true&&same(protect,protectedBoxes)&&section===doc.sections[section.p-1]&&reading.current());}catch{return valid=false;}};
  if(!live()||!scopedCjkGlyphCoverage(createCanvas))return hold('glyph');
  const proof=await prepareOrdinarySelectedCleanCrop({doc,section,source,edition,sourceSession,OPS,ordinals,readings,viewport,before,createCanvas,current:live,onStage});
  if(!proof?.current()||readOrdinarySelectedCleanCrop(proof.token)!==proof)return hold('source');
  made.push(proof.clean);
  const a=await acquireAdaptivePreviewSourcePage(sourceSession,{doc,source,page:section.p,edition});
  if(!a?.current()||!proof.current())return hold('scene');
  const authored=await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:section.p,page:a.page,list:a.list,OPS,indices:proof.selectedShows,edition,sourceSession,current:live,ordinaryAuthoredInk:true});
  if(!authored?.current())return hold('roles');
  const style=proof.rows.map(r=>{
   const roles=r.shows.map(id=>authored.roles.find(x=>x.index===id));if(roles.some(x=>!x||x.italic||x.ink!==roles[0].ink||x.bold!==roles[0].bold))return null;
   return {ink:roles[0].ink,bold:roles[0].bold};
  });if(style.some(s=>!s))return hold('uniform-role');
  const [L,T,SR,B]=proof.rect,R=Math.min(before.width-1,SR+(SR-L)),w=R-L,h=B-T;
  if(w*h>180000||R<SR)return hold('extent');
  const original=before.getContext('2d').getImageData(L,T,w,h),prior=host.getImageData(L,T,w,h),base=new Uint8ClampedArray(prior.data);
  const cleaned=proof.clean.getContext('2d').getImageData(0,0,SR-L,h).data;
  const project=q=>{const [l,t]=viewport.convertToViewportPoint(q[0],q[3]),[r,b]=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(l),Math.floor(t),Math.ceil(r),Math.ceil(b)];};
  const native=atomicSourceProtectedGeometry(a.raw,new Set(proof.selectedRawIndices),a.list,viewport.viewBox,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true}),rasters=rasterBounds(a.list,OPS),links=capturePassivePreviewLinkScopes(a.annotations,viewport.viewBox);
  if(!native||!links?.current())return hold('occupancy');
  const hard=[...protect,...native.filter(q=>q.kind!=='vector').map(q=>project(q.scope)),...rasters.map(project),...links.scopes.map(project)];
  const blocked=(x,y)=>hard.some(q=>within(q,x,y));
  // Restore only independently changed actual source glyphs. Prior host
  // modifications cannot be overwritten, even within the group crop.
  for(let y=0;y<h;y++)for(let x=0;x<SR-L;x++){
   const k=(y*w+x)*4,j=(y*(SR-L)+x)*4;if(eq(original.data.subarray(k,k+4),cleaned.subarray(j,j+4)))continue;
   if(blocked(x+L,y+T)||!eq(prior.data.subarray(k,k+4),original.data.subarray(k,k+4)))return hold('source-host');
   base.set(cleaned.subarray(j,j+4),k);
  }
  const baselines=units.map(u=>viewport.convertToViewportPoint(u.boxes[0].x,u.boxes[0].y)),lanes=baselines.map(([x,y],i)=>[L, i?Math.floor((baselines[i-1][1]+y)/2):T, R, i+1<baselines.length?Math.floor((y+baselines[i+1][1])/2):B]);
  if(lanes.some(q=>!rect(q)))return hold('lanes');
  const make=()=>{const c=createCanvas(w,h);if(c===before||c===host.canvas||made.includes(c)||c.width!==w||c.height!==h)throw Error('canvas');made.push(c);return c;};
  const layer=make(),g=layer.getContext('2d',{willReadFrequently:true}),sizeMax=Math.min(...units.map(u=>u.boxes[0].h));
  let chosen=null;
  for(let size=Math.floor(sizeMax*4)/4;size>=8;size-=.25){
   g.clearRect(0,0,w,h);const plans=[];let ok=true;
   for(const [i,t] of targets.entries()){
    const lane=lanes[i],[x,y]=baselines[i];g.font=(style[i].bold?'bold ':'')+(size*viewport.scale)+'px '+font;g.fillStyle=style[i].ink;g.textBaseline='alphabetic';
    const m=g.measureText(t);if(![m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].every(Number.isFinite)){ok=false;break;}
    const gx=Math.max(x,lane[0]+1+m.actualBoundingBoxLeft),gy=Math.max(lane[1]+1+m.actualBoundingBoxAscent,Math.min(y,lane[3]-1-m.actualBoundingBoxDescent));
    const q=[Math.floor(gx-m.actualBoundingBoxLeft),Math.floor(gy-m.actualBoundingBoxAscent),Math.ceil(gx+m.actualBoundingBoxRight),Math.ceil(gy+m.actualBoundingBoxDescent)];
    if(!rect(q)||q[0]<lane[0]||q[1]<lane[1]||q[2]>lane[2]||q[3]>lane[3]){ok=false;break;}
    g.fillText(t,gx-L,gy-T);plans.push({ordinal:ordinals[i],target:t,boxes:[q],size});
   }
   if(!ok)continue;
   const mask=g.getImageData(0,0,w,h).data,counts=plans.map(()=>0);
   for(let k=0;k<mask.length;k+=4){if(!mask[k+3])continue;const x=L+k/4%w,y=T+Math.floor(k/4/w),i=lanes.findIndex(q=>within(q,x,y));if(i<0||!within(plans[i].boxes[0],x,y)||blocked(x,y)||!white(base,k)){ok=false;break;}counts[i]++;}
   if(ok&&counts.every(n=>n>=12)){chosen={plans,mask,counts};break;}
  }
  if(!chosen||!live()||!proof.current()||!authored.current())return hold('target-fit');
  const output=host.createImageData(w,h);output.data.set(base);
  for(let k=0;k<chosen.mask.length;k+=4){const alpha=chosen.mask[k+3];if(!alpha)continue;for(let i=0;i<3;i++)output.data[k+i]=Math.round((chosen.mask[k+i]*alpha+255*(255-alpha))/255);}
  const outputStamp=new Uint8ClampedArray(output.data),oldStamp=new Uint8ClampedArray(prior.data),placements=chosen.plans.map((r,i)=>Object.freeze({...r,boxes:Object.freeze(r.boxes.map(q=>Object.freeze(q.slice()))),source: sources[i],sourceScope:proof.rows[i].scope}));
  let validPrepared=true;const preparedCurrent=()=>{try{return validPrepared=Boolean(validPrepared&&live()&&proof.current()&&authored.current()&&links.current()&&eq(output.data,outputStamp)&&eq(host.getImageData(L,T,w,h).data,oldStamp));}catch{return validPrepared=false;}};
  const readbackCurrent=()=>{try{return live()&&proof.current()&&authored.current()&&links.current()&&eq(host.getImageData(L,T,w,h).data,outputStamp);}catch{return false;}};
  const delta=[];for(let k=0;k<outputStamp.length;k+=4)if(chosen.mask[k+3]||!eq(oldStamp.subarray(k,k+4),outputStamp.subarray(k,k+4)))delta.push([k,outputStamp[k],outputStamp[k+1],outputStamp[k+2],outputStamp[k+3]]);
  let sealed=false;const sealMounted=()=>{if(sealed||!readbackCurrent())return null;sealed=true;
   const originalStamp=new Uint8ClampedArray(original.data);let mounted=true;const currentMounted=()=>{try{if(!mounted||current()!==true||section!==doc.sections[section.p-1]||!reading.current()||!eq(before.getContext('2d').getImageData(L,T,w,h).data,originalStamp))return mounted=false;const now=host.getImageData(L,T,w,h).data;return mounted=delta.every(([k,r,g,b,a])=>now[k]===r&&now[k+1]===g&&now[k+2]===b&&now[k+3]===a);}catch{return mounted=false;}};
   return currentMounted()?Object.freeze({current:currentMounted,placements:Object.freeze(placements),visualDraftOnly:true,saveAuthority:false}):null;
  };
  // Source receipt remains live until commit. Retain its clean canvas;
  // release only transient target layers now.
  if(!preparedCurrent())return hold('prepared-current');made.splice(made.indexOf(proof.clean),1);note('prepared');
  return Object.freeze({x:L,y:T,imageData:output,placements:Object.freeze(placements),boxes:Object.freeze(placements.flatMap(p=>[project(p.sourceScope),...p.boxes])),current:preparedCurrent,readbackCurrent,sealMounted,dispose:()=>{valid=false;proof.clean.width=proof.clean.height=1;},visualDraftOnly:true,sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return hold('exception');}finally{for(const c of made){c.width=c.height=1;}}
}

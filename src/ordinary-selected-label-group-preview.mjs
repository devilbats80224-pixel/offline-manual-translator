import {readOrdinarySourceSceneGeometry} from './ordinary-source-scene-geometry.mjs';
// Ordinary visual draft only: one source-selected clean cohort, a common
// natural size, and all current label targets placed together or no write.
import {prepareOrdinarySelectedCleanCrop,readOrdinarySelectedCleanCrop} from './ordinary-selected-clean-crop.mjs';
import {acquireAdaptivePreviewSourcePage} from './adaptive-preview-source-session.mjs';
import {readOrdinaryWhiteRenderedShowRoles,readOrdinaryFlexibleAuthoredSpans} from './native-adaptive-authored-font.mjs';
import {scopedCjkGlyphCoverage} from './pdf-native-chinese-carrier.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {ordinaryLocalVacantArea,reflowOrdinaryLocalTarget} from './ordinary-local-target-reflow.mjs';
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
  const authored=proof.sourceRoleProof??await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:section.p,page:a.page,list:a.list,OPS,indices:proof.selectedShows,edition,sourceSession,current:live,ordinaryAuthoredInk:true});
  if(!authored?.current())return hold('roles');
  // Every exact local source member may use the same flexible ordinary
  // reading roles. No whole-cohort uniform font/color/one-line contract.
  const styles=[];
  for(const [i,r] of proof.rows.entries()){
   const role=await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:section.p,page:a.page,list:a.list,OPS,indices:r.shows,edition,sourceSession,current:live,ordinaryAuthoredInk:true});
   const mapped=role&&readOrdinaryFlexibleAuthoredSpans({source:sources[i],target:targets[i],roleProof:role});if(!mapped?.current())return hold('roles');styles.push(mapped);
  }
  const [SL,ST,SR,SB]=proof.rect,sourceScopes=proof.rows.map(r=>r.scope);
  const project=q=>{const [l,t]=viewport.convertToViewportPoint(q[0],q[3]),[r,b]=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(l),Math.floor(t),Math.ceil(r),Math.ceil(b)];};
  const unproject=q=>{const [l,b]=viewport.convertToPdfPoint(q[0],q[3]),[r,t]=viewport.convertToPdfPoint(q[2],q[1]);return [l,b,r,t];};
  const geometry=readOrdinarySourceSceneGeometry(a,new Set(proof.selectedRawIndices),viewport.viewBox,OPS),native=geometry?.native,rasters=geometry?.raster,links=geometry?.links;
  if(!native||!links?.current())return hold('occupancy');
  const foreign=[...native.filter(q=>q.kind!=='vector').map(q=>q.scope),...rasters,...links.scopes,...protect.map(unproject)];
  const area=ordinaryLocalVacantArea({allowAdjacentVacancy:true,area:unproject(proof.rect),sourceScopes,viewport,before,host,foreign,nominalSize:Math.max(...units.map(u=>u.boxes[0].h))});
  const [L,T,initialRight,B]=project(area),h=B-T;
  // A cohort can have a real photo beside its upper rows but a wider
  // vacant line below it. Keep actual photo geometry blocked per line,
  // rather than forcing every target line into the narrowest crop width.
  const R=Math.max(initialRight,before.width-1),w=R-L;if(!Number.isSafeInteger(w*h*4)||L>SL||T>ST||R<SR||B<SB||w<=0||h<=0)return hold('extent');
  const original=before.getContext('2d').getImageData(L,T,w,h),prior=host.getImageData(L,T,w,h),clean=new Uint8ClampedArray(original.data);let base=new Uint8ClampedArray(prior.data);
  const cleaned=proof.clean.getContext('2d').getImageData(0,0,SR-SL,SB-ST).data,hard=foreign.map(project);
  const blocked=(x,y)=>hard.some(q=>within(q,L+x,T+y));
  // The cohort has exact independent source membership; restore its original
  // selected source backing only, never another prior target or photograph.
  for(let y=ST;y<SB;y++)for(let x=SL;x<SR;x++){
   const k=((y-T)*w+x-L)*4,j=((y-ST)*(SR-SL)+x-SL)*4;
   if(eq(original.data.subarray(k,k+4),cleaned.subarray(j,j+4)))continue;
   if(!eq(prior.data.subarray(k,k+4),original.data.subarray(k,k+4)))return hold('source-host');
   clean.set(cleaned.subarray(j,j+4),k);base.set(cleaned.subarray(j,j+4),k);
  }
  const supports=sourceScopes.map(q=>{const [l,t,r,b]=project(q);return [l-L,t-T,r-L,b-T];});
  const make=(W,H)=>{if(W!==w||H!==h)throw Error('size');const c=createCanvas(w,h);if(c===before||c===host.canvas||made.includes(c)||c.width!==w||c.height!==h)throw Error('canvas');made.push(c);return c;};
  const plans=[];let startY=null;
  for(const [i,t] of targets.entries()){
   const baseline=units[i].boxes[0].y,actualBase=proof.rows[i].raw.map(n=>a.raw.items[n]).filter(r=>Math.abs(r.transform[5]-baseline)<=.025).map(r=>r.height),nominalSize=(actualBase.length?Math.max(...actualBase):units[i].boxes[0].h)*viewport.scale;
   const natural=reflowOrdinaryLocalTarget({target:t,supports,width:w,height:h,sourceOriginal:original.data,clean,clearedHost:base,baseStyle:styles[i].baseStyle,styles:styles[i].spans,nominalSize,minimumSize:nominalSize,selectedAuthoredBacking:true,startY,blocked,current:live,createCanvas:make,fontFamily:font});
   if(!natural||natural.lines.join('')!==t)return hold('natural-fit');
   const [l,t0,r,b]=natural.box;plans.push({ordinal:ordinals[i],target:t,boxes:[[l+L,t0+T,r+L,b+T]],size:natural.size/viewport.scale});base=natural.pixels;startY=b+2;
  }
  if(!live()||!proof.current()||!authored.current()||!styles.every(s=>s.current()))return hold('current');
  const output=host.createImageData(w,h);output.data.set(base);
  const outputStamp=new Uint8ClampedArray(output.data),oldStamp=new Uint8ClampedArray(prior.data),placements=plans.map((r,i)=>Object.freeze({...r,boxes:Object.freeze(r.boxes.map(q=>Object.freeze(q.slice()))),source: sources[i],sourceScope:proof.rows[i].scope}));
  let validPrepared=true;const preparedCurrent=()=>{try{return validPrepared=Boolean(validPrepared&&live()&&proof.current()&&authored.current()&&styles.every(s=>s.current())&&links.current()&&eq(output.data,outputStamp)&&eq(host.getImageData(L,T,w,h).data,oldStamp));}catch{return validPrepared=false;}};
  const delta=[];for(let k=0;k<outputStamp.length;k+=4)if(!eq(oldStamp.subarray(k,k+4),outputStamp.subarray(k,k+4)))delta.push([k,outputStamp[k],outputStamp[k+1],outputStamp[k+2],outputStamp[k+3]]);
  const readbackCurrent=()=>{try{if(!live()||!proof.current()||!authored.current()||!styles.every(s=>s.current())||!links.current())return false;const now=host.getImageData(L,T,w,h).data;return delta.every(([k,r,g,b,a])=>now[k]===r&&now[k+1]===g&&now[k+2]===b&&now[k+3]===a);}catch{return false;}};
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

import {exactSelectedSourceDelta,reconcileRetainedSelectedSourceCrop} from './ordinary-selected-source-delta.mjs';
import {readOrdinaryWhiteRenderedShowRoles} from './native-adaptive-authored-font.mjs';
import {readOrdinarySourceSceneGeometry} from './ordinary-source-scene-geometry.mjs';
import {currentSelectedLabelTarget} from './ordinary-selected-label-targets.mjs';
import {mergeCurrentOrdinarySelectedSource} from './pdf-local-multiline-preview.mjs';
// Exact ordinary draft-only source crop. Keep advance and unrelated paint;
// no native output or target-paint authority is established by this receipt.
import {acquireAdaptivePreviewSourcePage,currentOrdinaryVisualOperatorScene} from './adaptive-preview-source-session.mjs';
import {ordinaryVisualTracePaintModesAllowed,ordinaryVisualSelectedModeZeroShowsDisjoint,captureOrdinaryVisualLogicalSourceTranscript,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows,matchOwnedShiftedNativeLineShows,matchOwnedMixedBaselineLineShows} from './native-recovered-line-matching.mjs';
import {bindOrdinaryPreviewDisplayShows,recoveredNativeDisplayTaskFinished} from './native-recovered-display-binding.mjs';
import {bindAdaptiveGroupedAlphaPaintFilter,bindAdaptiveAlphaPaintFilter} from './pdf-native-display-replacement.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const freezes=a=>Object.freeze(a.slice());
const compact=s=>s.normalize('NFC').replace(/\s/gu,'');
const proofs=new WeakMap();
export async function prepareOrdinarySelectedCleanCrop({doc,section,source,edition,sourceSession,OPS,ordinals,readings,viewport,before,createCanvas,current,onStage}={}){
 try{
  const note=x=>{try{onStage?.(x);}catch{}},hold=x=>{note(x);return null;};
  if(typeof current!=='function'||current()!==true||doc?.fileDigest!==edition||doc.sections?.[section?.p-1]!==section||typeof createCanvas!=='function'||!Array.isArray(ordinals)||!ordinals.length||ordinals.length>24||new Set(ordinals).size!==ordinals.length||ordinals.some((o,i)=>!Number.isSafeInteger(o)||o<0||i&&o<=ordinals[i-1]))return null;
  if(readings!==undefined&&(!Array.isArray(readings)||readings.length!==ordinals.length))return null;
  ordinals=freezes(ordinals);const selectedReadings=readings?.slice();
  const a=await acquireAdaptivePreviewSourcePage(sourceSession,{source,page:section.p,edition,doc});
  if(!currentOrdinaryVisualOperatorScene(a,{page:a?.page,list:a?.list})||viewport.rotation!==0||!same(a.page.getViewport({scale:viewport.scale}).transform,viewport.transform)||before.width!==Math.ceil(viewport.width)||before.height!==Math.ceil(viewport.height))return null;
  const trace=captureOrdinaryVisualLogicalSourceTranscript(a.page,a.list,OPS,a),units=ordinals.map(n=>section.units[n]),targets=units.map((u,i)=>currentSelectedLabelTarget(u,ordinals[i],selectedReadings?.[i]));
  if(!ordinaryVisualTracePaintModesAllowed(trace,true)||targets.some(t=>typeof t!=='string'||!t.trim()))return null;
  const rows=[],selected=[];
  for(const [i,n] of ordinals.entries()){
   const u=units[i],other=a.independent.units[n],owner=a.proofRows[n],b=other?.boxes?.[0];
   if(!u||!b||u.boxes.length!==1||other.boxes.length!==1||b.noOverlay||u.boxes[0].noOverlay||u.orig!==other.orig||u.text!==other.text||!same(['text','orig','x','y','w','h'].map(k=>u.boxes[0][k]),['text','orig','x','y','w','h'].map(k=>b[k]))||!owner?.indices?.length||owner.indices.some(j=>selected.includes(j))||compact(owner.indices.map(j=>a.raw.items[j].str).join(''))!==compact(b.text))return hold('owner');
   let scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],refusal,detail,groups=matchBoundedNativeLineShows(trace.out,scope,b.text,{microIdentity:true,onRefusal:(x,y)=>{refusal=x;detail=y;}});
   if(groups?.length===0&&refusal==='m7'&&detail==='n10'){const shifted=matchOwnedShiftedNativeLineShows(trace.out,scope,b,a.raw.items,owner.indices)??matchOwnedMixedBaselineLineShows(trace.out,scope,b,a.raw.items,owner.indices);if(shifted){scope=shifted.scope;groups=shifted.matches;}}
   if(groups?.length!==1||!rect(scope))return hold('show');
   const shows=groups[0].map(j=>trace.out[j]);if(shows.some(r=>!r.eligible||!rect(r.bounds))||!ordinaryVisualSelectedModeZeroShowsDisjoint(trace,shows.map(r=>r.i)))return hold('show');
   rows.push(Object.freeze({ordinal:n,scope:freezes(scope),raw:freezes(owner.indices),shows:freezes(shows.map(r=>r.i)),bounds:freezes(shows.map(r=>freezes(r.bounds)))}));selected.push(...owner.indices);
  }
  const groups=rows.map(r=>r.shows),flat=groups.flat(),hashes=reviewedSingletonSelectedRawSHAs(a.list,OPS,groups);
  if(!hashes||flat.some((n,i)=>i&&n<=flat[i-1])||selected.some((n,i)=>i&&n<=selected[i-1]))return hold('membership');
  const geometry=readOrdinarySourceSceneGeometry(a,new Set(selected),viewport.viewBox,OPS),native=geometry?.native,rasters=geometry?.raster,links=geometry?.links;
  if(!native||!links?.current())return hold('foreign');
  const project=q=>{const [l,t]=viewport.convertToViewportPoint(q[0],q[3]),[r,b]=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(l),Math.floor(t),Math.ceil(r),Math.ceil(b)];};
  const supports=rows.flatMap(r=>r.bounds.map(project)),original=rows.flatMap(r=>[project(r.scope),...r.bounds.map(project)]);
  const crop=[Math.min(...original.map(q=>q[0]))-1,Math.min(...original.map(q=>q[1]))-1,Math.max(...original.map(q=>q[2]))+1,Math.max(...original.map(q=>q[3]))+1], [L,T,R,B]=crop,w=R-L,h=B-T;
  if(!inside(crop,[0,0,before.width,before.height])||!Number.isSafeInteger(w*h*4)||w<1||h<1||!links.disjoint(rows.map(r=>r.scope))||rasters.some(q=>overlap(project(q),crop)))return hold('crop');
  const foreign=native.filter(r=>r.kind!=='vector').map(r=>project(r.scope)),protectedPixels=[...foreign,...rasters.map(project),...links.scopes.map(project)];
  const read=()=>before.getContext('2d').getImageData(L,T,w,h).data,old=new Uint8ClampedArray(read()),clean=createCanvas(w,h),g=clean?.getContext('2d',{willReadFrequently:true});
  if(!g||clean===before||clean.width!==w||clean.height!==h)return hold('canvas');
  let valid=true;const live=()=>{try{return valid=Boolean(valid&&current()===true&&a.current()&&links.current()&&doc.sections[section.p-1]===section&&units.every((u,i)=>section.units[ordinals[i]]===u&&currentSelectedLabelTarget(u,ordinals[i],selectedReadings?.[i])===targets[i])&&eq(read(),old));}catch{return valid=false;}};
  let binding=null,alpha=null,display=null,failed=false;const filter=(i,list)=>{if(failed)return false;if(!binding){display=list;binding=bindOrdinaryPreviewDisplayShows({sourceList:a.list,displayList:list,ops:OPS,groups,hashes});alpha=binding&&(groups.length===1?bindAdaptiveAlphaPaintFilter(binding.groups[0],binding.count,OPS.showText,g):bindAdaptiveGroupedAlphaPaintFilter(binding.groups,binding.count,OPS.showText,g));}if(!binding?.sameList(list)||!alpha){failed=true;note(!binding?'display-binding-held':'alpha-binding-held');return false;}return alpha.filter(i,list);};
  if(!live())return null;note('source-ready');
  const localViewport=a.page.getViewport({scale:viewport.scale,offsetX:-L,offsetY:-T});let task;try{task=a.page.render({canvas:clean,viewport:localViewport,background:'white',operationsFilter:filter});note('local-render-start');task.onContinue=continueRender=>{const deadline=Date.now()+3000;const wait=()=>{if(task._internalRenderTask?.operatorList?.lastChunk===true){continueRender();return;}if(Date.now()>deadline){failed=true;task.cancel();return;}setTimeout(wait,0);};wait();};await task.promise;note('local-render-end');}finally{alpha?.restore();}
  if(failed||!binding?.current()||!alpha?.complete()||!recoveredNativeDisplayTaskFinished(task,a.page,clean,localViewport,filter,display)||!live()||!a.terminal())return hold('renderer');
  let next=g.getImageData(0,0,w,h).data,authored=null;
  let delta=exactSelectedSourceDelta({original:old,clean:next,width:w,height:h,L,T,supports,protectedPixels});
  if(!delta){
   // Only the actual selected source SHOW proof can admit a retained
   // original authored ink/backing reconciliation. Never consume unrelated
   // independently rasterized pixels or compare any old Chinese target.
   authored=await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:section.p,page:a.page,list:a.list,OPS,indices:flat,edition,sourceSession,current:live,ordinaryAuthoredInk:true});
   const inkRows=authored?.current()?rows.map(r=>{const colors=r.shows.map(id=>authored.roles.find(x=>x.index===id)?.ink);return colors.length&&colors.every(c=>c&&c===colors[0])?{scope:project(r.scope),supports:r.bounds.map(project),ink:colors[0]}:null;}):[];
   if(!authored?.current()||!live()||!a.terminal())return hold('foreign-pixel');
   if(inkRows.length===rows.length&&inkRows.every(Boolean))delta=reconcileRetainedSelectedSourceCrop({original:old,clean:next,width:w,height:h,L,T,rows:inkRows,protectedPixels:[...protectedPixels,...native.filter(r=>r.kind==='vector').map(r=>project(r.scope))]});
   if(!delta){
    // A genuine current selected cohort may contain mixed authored colors.
    // Independently sample its local original through the same source
    // renderer and use each exact SHOW removal, never reverse RGB inference.
    const local=createCanvas(w,h),ctx=local?.getContext('2d',{willReadFrequently:true});if(!ctx||local===clean||local===before)return hold('foreign-pixel');
    try{
     const localTask=a.page.render({canvas:local,viewport:localViewport,background:'white'});await localTask.promise;if(!live()||!a.terminal())return hold('foreign-pixel');
     const cropRows=rows.map(r=>{const q=project(r.scope);return [Math.max(1,q[0]-L-1),Math.max(1,q[1]-T-1),Math.min(w-1,q[2]-L+1),Math.min(h-1,q[3]-T+1)];});
     for(let i=1;i<cropRows.length;i++)if(cropRows[i-1][3]>cropRows[i][1]){const y=Math.floor((cropRows[i-1][3]+cropRows[i][1])/2);cropRows[i-1][3]=cropRows[i][1]=y;}
     const contains=(q,x,y)=>x+L>=q[0]&&x+L<q[2]&&y+T>=q[1]&&y+T<q[3],blocked=(x,y)=>protectedPixels.some(q=>contains(q,x,y));
     delta=mergeCurrentOrdinarySelectedSource({mounted:old,localOriginal:ctx.getImageData(0,0,w,h).data,clean:next,host:old,width:w,height:h,supports:cropRows,blocked,foreignTextBlocked:blocked,authoredBacking:true,selectedInkAt:(x,y)=>supports.some(q=>contains(q,x,y))});
    }finally{local.width=local.height=1;}
   }
   if(!delta||!authored.current()||!live())return hold('foreign-pixel');
   const normalized=g.createImageData(w,h);normalized.data.set(delta.pixels);g.putImageData(normalized,0,0);next=g.getImageData(0,0,w,h).data;if(!eq(next,delta.pixels))return hold('normalized-source');
   note('retained-owner-source-current');
  }
  const changed=delta.changed;
  const stamp=new Uint8ClampedArray(next),token=Object.freeze({}),check=()=>{try{return valid=valid&&live()&&binding.current()&&(!authored||authored.current())&&eq(g.getImageData(0,0,w,h).data,stamp);}catch{return valid=false;}};
  const data=Object.freeze({token,rect:freezes(crop),rows:freezes(rows),selectedRawIndices:freezes(selected),selectedShows:freezes(flat),clean,changed,sourceRoleProof:authored,current:check,sourceOnly:true,paintAuthority:false,saveAuthority:false});
  if(!check())return null;proofs.set(token,data);return data;
 }catch{return null;}
}
export function readOrdinarySelectedCleanCrop(token){const r=proofs.get(token);return r?.current()?r:null;}

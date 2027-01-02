import {bindOrdinaryWholeAuthoredUnderlines,bindOrdinaryAuthoredUnderlineDisplay,ordinaryUnderlineTargetStyles,clearOrdinaryAuthoredGroupUnderline} from './ordinary-authored-inline-underline.mjs';
import {bindOrdinarySelectedProductUnderlines,bindOrdinarySelectedProductUnderlineDisplay,mergeOrdinarySelectedProductUnderlineStyles,clearOrdinarySelectedProductUnderline} from './ordinary-selected-product-underline.mjs';
import {ordinaryInlineEmphasisRequired,bindOrdinaryInlineEmphasis,bindOrdinaryInlineEmphasisDisplay,clearOrdinaryInlineEmphasis} from './ordinary-inline-emphasis-source.mjs';
import {ordinarySourceStage,ordinaryPhysicalFirstRefusalStage} from './ordinary-source-stage-diagnostic.mjs';
import {ordinaryLocalVacantArea,ordinarySourceGroupCrop,reflowOrdinaryLocalTarget,reflowOrdinaryMixedBackdropTarget,reflowOrdinaryDistinctSourceRows,separateNativeSourceWritingBands} from './ordinary-local-target-reflow.mjs';
import {reconcileRetainedSelectedSourceCrop,quantizedOrdinaryAuthoredInk,exactApprovedNativeSharedPixel} from './ordinary-selected-source-delta.mjs';
import {readOrdinaryWhiteRenderedShowRoles} from './native-adaptive-authored-font.mjs';
import {readOrdinarySourceSceneGeometry} from './ordinary-source-scene-geometry.mjs';
// Visual draft only. Exact recovered run-in source membership plus one
// actual local selected-SHOW clean plane and natural complete target.
import {prepareOrdinaryRecoveredGroupSource,readOrdinaryRecoveredGroupSource} from './ordinary-recovered-group-source.mjs';
import {prepareOrdinaryCompleteSupplementSource,readOrdinaryCompleteSupplementSource} from './ordinary-complete-supplement-source.mjs';
import {acquireAdaptivePreviewSourcePage} from './adaptive-preview-source-session.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript,reviewedSingletonSelectedRawSHAs,readOrdinaryAffineVisualSource} from './pdf-native-scoped-omission.mjs';
import {readNativeSharedShowOwnerSource} from './native-shared-show-owner-source.mjs';
import {bindOrdinaryPreviewDisplayShows,recoveredNativeDisplayTaskFinished} from './native-recovered-display-binding.mjs';
import {bindAdaptiveGroupedAlphaPaintFilter,bindAdaptiveAlphaPaintFilter} from './pdf-native-display-replacement.mjs';
import {planAdaptivePdfParagraph} from './pdf-paragraph-reflow.mjs';
import {scopedCjkGlyphCoverage} from './pdf-native-chinese-carrier.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const contains=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3];
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const union=a=>[Math.min(...a.map(q=>q[0])),Math.min(...a.map(q=>q[1])),Math.max(...a.map(q=>q[2])),Math.max(...a.map(q=>q[3]))];
const white=(a,k)=>a[k]===255&&a[k+1]===255&&a[k+2]===255&&a[k+3]===255;
const font='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
// Local target measurement is synchronous and works only on sealed source
// and host crops. Preserve the exact full native source proof before/after
// it; avoid reconstructing the same graph at every candidate line.
export function runCurrentOrdinaryTargetPlan({live,cheap,plan}={}){
 try{if(typeof live!=='function'||typeof cheap!=='function'||typeof plan!=='function'||live()!==true)return null;
  const result=plan(cheap);return live()===true?result:null;
 }catch{return null;}
}
export async function prepareOrdinaryRecoveredGroupPreview(args={}){return prepareMeasuredWholeGroup(args,false);}
// This is mounted visual custody only. No source painting or native Save
// authority is issued. All temporary role proof must have passed at seal.
export function sealMountedOrdinaryGroupCurrent({supplement,current,logicalCurrent,roleCurrent,roleVerified,sourceCurrent,pixelsCurrent}={}){
 if(roleVerified!==true||typeof current!=='function'||typeof sourceCurrent!=='function'||typeof pixelsCurrent!=='function'||supplement&&typeof logicalCurrent!=='function')return null;
 let mounted=true;
 return ()=>{try{return mounted=Boolean(mounted&&current()===true&&(!supplement?!roleCurrent||roleCurrent()===true:logicalCurrent()===true)&&sourceCurrent()===true&&pixelsCurrent()===true);}catch{return mounted=false;}};
}
export async function prepareOrdinaryCompleteSupplementPreview(args={}){return prepareMeasuredWholeGroup(args,true);}
async function prepareMeasuredWholeGroup({doc,section,ordinal,body,ordinals,target,terms,preparedReading=null,source,edition,sourceSession,OPS,viewport,before,host,protectedBoxes=[],createCanvas,current,onStage,onBoundary}={},supplement=false){
 const boundary=stage=>{ordinarySourceStage(stage);try{onBoundary?.(stage);}catch{/* Closed observer cannot alter placement. */}};
 const made=[],note=x=>{try{onStage?.((supplement?'complete-supplement-':'recovered-group-')+x);}catch{}},hold=x=>{note(x+'-held');return null;};
 try{
  if(typeof current!=='function'||current()!==true||!host?.canvas||host.canvas===before||before.width!==host.canvas.width||before.height!==host.canvas.height||!Array.isArray(protectedBoxes)||protectedBoxes.some(q=>!rect(q))||!scopedCjkGlyphCoverage(createCanvas))return hold('input');
  boundary('whole-source-enter');
  const protect=protectedBoxes.map(q=>q.slice()),proof=supplement?await prepareOrdinaryCompleteSupplementSource({doc,section,body,ordinals,target,terms,preparedReading,source,edition,sourceSession,OPS,current,onRefusal:(r,p)=>{note('source-proof-'+r+'-held');if(Number.isSafeInteger(p?.ordinal)&&p.ordinal>=0&&Number.isSafeInteger(p.physicalRow)&&p.physicalRow>=0)note('source-proof-'+r+'-owner-'+p.ordinal+'-line-'+p.physicalRow+'-held');}}):await prepareOrdinaryRecoveredGroupSource({doc,section,ordinal,source,edition,sourceSession,OPS,current});
  boundary('whole-source-end');
  if(!proof?.current()||(supplement?readOrdinaryCompleteSupplementSource(proof.token):readOrdinaryRecoveredGroupSource(proof.token))!==proof)return hold('source');
  const units=proof.members.map(n=>section.units[n]),targets=supplement?[proof.target]:proof.memberTargets,sources=units.map(u=>u.orig),readingSources=supplement?[proof.qaSource??proof.source]:sources,originalTranslations=units.map(u=>u.tr);
  if(targets.some((t,i)=>! /\p{Script=Han}/u.test(t)||!printedNumericInvariant(readingSources[i],t).exact||translationIssues(readingSources[i],t,true).length||!admitsDomainSentence(readingSources[i],t,{maintenanceContext:true})||!conditionScreen(readingSources[i],t)||!exactBrandOrder(readingSources[i],t)||!acceptsApprovedEtchText(readingSources[i],t)||!acceptsApprovedBrandText(readingSources[i],t,{maintenanceContext:true})))return hold('reading');
  boundary('whole-scene-enter');
  const a=await acquireAdaptivePreviewSourcePage(sourceSession,{doc,source,page:section.p,edition}),trace=a&&captureOrdinaryVisualLogicalSourceTranscript(a.page,a.list,OPS,a);
  if(!a?.current()||!trace||!proof.current()||viewport.rotation!==0||!same(a.page.getViewport({scale:viewport.scale}).transform,viewport.transform))return hold('scene');
  let valid=true;const cheap=()=>valid&&current()===true&&doc.sections[section.p-1]===section&&units.every((u,i)=>section.units[proof.members[i]]===u&&u.orig===sources[i]&&u.tr===originalTranslations[i])&&same(protect,protectedBoxes),live=()=>{try{return valid=Boolean(cheap()&&proof.current()&&a.current());}catch{return valid=false;}};
  const scopes=proof.rows.map(r=>r.scope),groups=proof.rows.map(r=>r.shows),hashes=reviewedSingletonSelectedRawSHAs(a.list,OPS,groups);
  const sharedShowSources=proof.sharedShowSources??[],affineSources=proof.affineSources??[];
  if(sharedShowSources.some(p=>!readNativeSharedShowOwnerSource(p,{rows:trace.out,raw:a.raw.items}))||affineSources.some(p=>!readOrdinaryAffineVisualSource(p,{trace,scene:a})))return hold('show');
  const slices=new Map(sharedShowSources.flatMap(p=>p.entries.map(e=>[e.operatorIndex,e]))),affineIDs=new Set(affineSources.map(p=>p.show));
  const shows=proof.selectedShows.map(id=>{const r=trace.out.find(r=>r.i===id),part=slices.get(id);return part&&r?{...r,bounds:part.selectedBounds,text:part.roleText}:r;});if(!hashes||shows.some(r=>!r||!r.eligible&&!affineIDs.has(r.i)||!rect(r.bounds))||!live())return hold('show');
  const geometry=readOrdinarySourceSceneGeometry(a,new Set(proof.selectedRawIndices),viewport.viewBox,OPS,{affineSources,onRefusal:r=>note('inventory-'+r+'-held')}),native=geometry?.native,rasters=geometry?.raster,links=geometry?.links;
  if(!native||!links?.current())return hold('inventory');
  const inline=ordinaryInlineEmphasisRequired({edition,page:section.p,proof})?bindOrdinaryInlineEmphasis({edition,page:section.p,proof,list:a.list,raw:a.raw,OPS,native}):null;
  if(inline===false)return hold('inline-emphasis-source');
  const authoredUnderlines=supplement&&!proof.distinctTargetLines?bindOrdinaryWholeAuthoredUnderlines({edition,page:section.p,source:proof.source,target:proof.target,list:a.list,OPS,trace:trace.out,selected:proof.selectedShows,roles:proof.sourceRoleProof?.roles,annotations:a.annotations,members:proof.members.map(n=>({source:body.lines[n],target:body.result[n]}))}):[];
  if(authoredUnderlines===null)return hold('product-underline-source');
  const ownedShows=new Set(authoredUnderlines.map(m=>m.show)),legacyUnderlines=supplement&&!proof.distinctTargetLines?bindOrdinarySelectedProductUnderlines({list:a.list,OPS,trace,selectedShows:proof.selectedShows.filter(i=>!ownedShows.has(i)),source:proof.source,target:proof.target,annotations:a.annotations,native}):[];
  if(legacyUnderlines===null)return hold('product-underline-source');
  const productUnderlines=[...legacyUnderlines,...authoredUnderlines.map(m=>Object.freeze({...m,ink:m.style.ink}))];
  if(new Set(productUnderlines.map(m=>m.index)).size!==productUnderlines.length)return hold('product-underline-source');
  const projectExact=q=>{const [l,t]=viewport.convertToViewportPoint(q[0],q[3]),[r,b]=viewport.convertToViewportPoint(q[2],q[1]);return [l,t,r,b];},project=q=>projectExact(q).map((v,i)=>i<2?Math.floor(v):Math.ceil(v)),toPDF=q=>{const a=viewport.convertToPdfPoint(q[0],q[3]),b=viewport.convertToPdfPoint(q[2],q[1]);return [a[0],a[1],b[0],b[1]];};
  const supports=shows.map(r=>project(r.bounds)),sourceRect=union([...scopes.map(project),...supports,...productUnderlines.map(x=>project(x.sourceBox))]),minimal=[sourceRect[0]-1,sourceRect[1]-1,sourceRect[2]+1,sourceRect[3]+1];
  const protectedScopes=[...native.filter(r=>r.kind!=='vector').map(r=>r.scope),...rasters,...links.scopes,...protect.map(toPDF)],hard=protectedScopes.map(project),blocked=(x,y)=>hard.some(q=>contains(q,x,y));
  boundary('whole-scene-end');
  boundary('whole-vacancy-enter');
  let expanded=null;
  // A whole proved logical owner may reflow into genuinely vacant paper;
  // independent printed-role rows retain their separate source anchors.
  // The exact projected source pixel crop never roundtrips PDF floats.
  if(!proof.distinctTargetLines){const area=ordinaryLocalVacantArea({allowAdjacentVacancy:true,area:minimal,sourceScopes:scopes,viewport,before,host,foreign:protectedScopes,nominalSize:Math.min(...proof.rows.map(r=>r.h)),allowAuthoredColorVacancy:true,projectedPixels:true});if(area&&links.disjoint([toPDF(area)]))expanded=area;}
  const crop=ordinarySourceGroupCrop({minimal,expanded,rasters:rasters.map(project),pageSize:[before.width,before.height]});
  boundary('whole-vacancy-end');
  if(!crop||!links.disjoint(scopes))return hold('crop');
  const [L,T,R,B]=crop,w=R-L,h=B-T;
  const original=before.getContext('2d').getImageData(L,T,w,h),prior=host.getImageData(L,T,w,h),base=new Uint8ClampedArray(prior.data);
  const make=(W=w,H=h)=>{const c=createCanvas(W,H);if(c===before||c===host.canvas||made.includes(c)||c.width!==W||c.height!==H)throw Error('canvas');made.push(c);return c;};
  const clean=make(),g=clean.getContext('2d',{willReadFrequently:true});let binding=null,alpha=null,display=null,failed=false,inlineDisplay=null,inlineOmitted=false,productDisplay=null,productOmitted=new Set();
  const filter=(i,list)=>{if(failed)return false;if(!binding){display=list;binding=bindOrdinaryPreviewDisplayShows({sourceList:a.list,displayList:list,ops:OPS,groups,hashes});alpha=binding&&(supplement&&binding.groups.length===1&&binding.groups[0].length<=24?bindAdaptiveAlphaPaintFilter(binding.groups[0],binding.count,OPS.showText,g):bindAdaptiveGroupedAlphaPaintFilter(binding.groups,binding.count,OPS.showText,g));}if(!binding?.sameList(list)||!alpha){failed=true;return false;}if(inline&&inlineDisplay===null){inlineDisplay=bindOrdinaryInlineEmphasisDisplay(inline,list,OPS,binding.groups.flat());if(inlineDisplay===null){failed=true;return false;}}if(productUnderlines.length&&productDisplay===null){const mapped=authoredUnderlines.length?bindOrdinaryAuthoredUnderlineDisplay(authoredUnderlines,groups,binding,list,OPS):new Set();if(!mapped){failed=true;return false;}productDisplay=[...legacyUnderlines.map(x=>bindOrdinarySelectedProductUnderlineDisplay(x,list,OPS,binding.groups.flat())),...mapped];if(productDisplay.some(x=>x===null)||new Set(productDisplay).size!==productDisplay.length){failed=true;return false;}}const allow=alpha.filter(i,list);if(productDisplay?.includes(i)){productOmitted.add(i);return false;}if(inline&&i===inlineDisplay){inlineOmitted=true;return false;}return allow;};
  const lv=a.page.getViewport({scale:viewport.scale,offsetX:-L,offsetY:-T});let task;
  boundary('whole-selected-render-enter');
  try{task=a.page.render({canvas:clean,viewport:lv,background:'white',operationsFilter:filter});task.onContinue=resume=>{const deadline=Date.now()+3000;const wait=()=>{if(task._internalRenderTask?.operatorList?.lastChunk===true){resume();return;}if(Date.now()>deadline){failed=true;task.cancel();return;}setTimeout(wait,0);};wait();};await task.promise;}finally{alpha?.restore();}
  boundary('whole-selected-render-end');
  if(failed||inline&&!inlineOmitted||productOmitted.size!==productUnderlines.length||!binding?.current()||!alpha?.complete()||!recoveredNativeDisplayTaskFinished(task,a.page,clean,lv,filter,display)||!live()){return hold('renderer');}
  boundary('whole-source-delta-enter');
  const cleaned=g.getImageData(0,0,w,h).data;let removed=0;
  const inlineCleared=inline?clearOrdinaryInlineEmphasis({binding:inline,original:original.data,prior:prior.data,base,clean:cleaned,width:w,height:h,L,T,project,blocked,current:live}):null;
  if(inline&&!inlineCleared)return hold('inline-emphasis-source-pixels');
  const sourceMarkPixels={original:original.data,prior:prior.data,base,clean:cleaned,width:w,height:h,L,T,project,projectExact,blocked,current:live};
  const authoredShows=shows.map(r=>({index:r.i,box:project(r.bounds),ink:proof.sourceRoleProof?.roles.find(v=>v.index===r.i)?.ink}));
  const productCleared=[...legacyUnderlines.map(binding=>clearOrdinarySelectedProductUnderline({...sourceMarkPixels,binding})),...authoredUnderlines.map(binding=>clearOrdinaryAuthoredGroupUnderline({...sourceMarkPixels,binding,shows:authoredShows}))];if(productCleared.some(x=>!x))return hold('product-underline-source-pixels');
  const inlineOffsets=new Set([...(inlineCleared?.offsets??[]),...productCleared.flatMap(x=>x.offsets)]);
  // The complete supplement source already bound these exact selected SHOW
  // roles against the same live source session. Reuse that current receipt;
  // never reconstruct its source scene just to reconcile the same crop.
  const savedRoles=()=>{const p=proof.sourceRoleProof;return p?.current()&&p.roles.length===proof.selectedShows.length&&p.roles.every((r,i)=>r.index===proof.selectedShows[i])?p:null;};
  const readFallbackRoles=()=>supplement?savedRoles():readOrdinaryWhiteRenderedShowRoles({source,pageNumber:section.p,page:a.page,list:a.list,OPS,indices:proof.selectedShows,edition,sourceSession,current:live,ordinaryAuthoredInk:true});
  let retainedForeign=0,foreignHeld=false,fallbackRoles=null,edgeDeltas=[];
  // Current approved original source group: conservative raw neighbor bounds
  // can overlap actual selected native glyphs by a few pixels. No tolerance
  // and no foreign paint grant: copy only the exact selected ink for which a
  // separate minimal crop retaining ALL unselected operations proves white.
  // Preserve the actual original/host for every foreign exterior difference.
  const sharedApproved=new Set();
  if(proof.exactApprovedNativeVisual===true){
   const foreignNative=native.filter(r=>r.kind==='native').map(r=>project(r.scope)),nonNative=[...native.filter(r=>r.kind!=='native').map(r=>project(r.scope)),...rasters.map(project),...links.scopes.map(project),...protect],chosen=new Set(proof.selectedShows),unselected=trace.out.filter(r=>!chosen.has(r.i)&&rect(r.bounds)).map(r=>({r,scope:project(r.bounds)})),shared=[];
   for(let k=0;k<cleaned.length;k+=4){if(inlineOffsets.has(k)||white(original.data,k)||eq(original.data.subarray(k,k+4),cleaned.subarray(k,k+4)))continue;const x=L+k/4%w,y=T+Math.floor(k/4/w);if(!blocked(x,y)||!supports.some(q=>contains(q,x,y)))continue;
    if(!foreignNative.some(q=>contains(q,x,y))||nonNative.some(q=>contains(q,x,y))||!unselected.some(q=>q.r.eligible&&contains(q.scope,x,y))||unselected.some(q=>!q.r.eligible&&contains(q.scope,x,y)))continue;
    const ids=shows.filter((r,i)=>contains(supports[i],x,y)).map(r=>r.i),roles=savedRoles(),inks=ids.map(id=>roles?.roles.find(r=>r.index===id)?.ink);if(!ids.length||!inks[0]||inks.some(v=>v!==inks[0])||!/^#[0-9a-f]{6}$/iu.test(inks[0]))continue;
    shared.push({k,x,y,ink:inks[0].slice(1).match(/../gu).map(v=>parseInt(v,16))});
   }
   if(shared.length){
    const b=union(shared.map(({x,y})=>[x,y,x+1,y+1])),selected=shows.filter((r,i)=>overlap(supports[i],b)).map(r=>r.i),groups0=groups.map(g=>g.filter(id=>selected.includes(id))).filter(g=>g.length),hash0=reviewedSingletonSelectedRawSHAs(a.list,OPS,groups0);
    if(!hash0||!live())return hold('shared-native-source');
    const [l,t,r,bottom]=b,c=createCanvas(r-l,bottom-t),ctx=c.getContext('2d',{willReadFrequently:true}),v=a.page.getViewport({scale:viewport.scale,offsetX:-l,offsetY:-t});if(c===before||c===host.canvas||made.includes(c)||c.width!==r-l||c.height!==bottom-t)return hold('shared-native-crop');made.push(c);
    let bind=null,mask=null,list0=null,failed0=false,job;const f=(i,list)=>{if(failed0)return false;if(!bind){list0=list;bind=bindOrdinaryPreviewDisplayShows({sourceList:a.list,displayList:list,ops:OPS,groups:groups0,hashes:hash0});mask=bind&&(bind.groups.length===1?bindAdaptiveAlphaPaintFilter(bind.groups[0],bind.count,OPS.showText,ctx):bindAdaptiveGroupedAlphaPaintFilter(bind.groups,bind.count,OPS.showText,ctx));}if(!bind?.sameList(list)||!mask){failed0=true;return false;}return mask.filter(i,list);};
    boundary('whole-shared-native-counterfactual-enter');
    try{job=a.page.render({canvas:c,viewport:v,background:'white',operationsFilter:f});job.onContinue=resume=>{const wait=()=>{if(!cheap()){failed0=true;job.cancel();return;}if(job._internalRenderTask?.operatorList?.lastChunk===true){resume();return;}setTimeout(wait,0);};wait();};await job.promise;}finally{mask?.restore();}
    boundary('whole-shared-native-counterfactual-end');
    if(failed0||!mask?.complete()||!bind?.current()||!recoveredNativeDisplayTaskFinished(job,a.page,c,v,f,list0)||!live())return hold('shared-native-renderer');
    const foreign=ctx.getImageData(0,0,c.width,c.height).data;
    for(const {k,x,y,ink} of shared){const j=((y-t)*c.width+x-l)*4;if(exactApprovedNativeSharedPixel({original:original.data.subarray(k,k+4),host:prior.data.subarray(k,k+4),clean:cleaned.subarray(k,k+4),foreignOnly:foreign.subarray(j,j+4),ink}))sharedApproved.add(k);}
    if(sharedApproved.size)note('shared-native-selected-ink-current');
   }
  }

  for(let k=0;k<cleaned.length;k+=4){
   if(inlineOffsets.has(k)||eq(cleaned.subarray(k,k+4),original.data.subarray(k,k+4)))continue;
   const x=L+k/4%w,y=T+Math.floor(k/4/w),inSupport=supports.some(q=>contains(q,x,y)),foreign=blocked(x,y);
   // An independently source-bound local owner may retain a known foreign
   // neighbour even when crop rasterization differed there. It is outside
   // every selected SHOW, protected by current independent scene geometry,
   // and the host is not modified. In overlap, only a known unchanged white original pixel can be retained; never remove an original protected ink pixel.
   if((proof.exactLocalVisual||proof.exactApprovedNativeVisual)&&foreign&&(!inSupport||white(original.data,k)&&eq(original.data.subarray(k,k+4),prior.data.subarray(k,k+4)))){retainedForeign++;continue;}
   if(!inSupport&&white(cleaned,k)){
    const adjacent=shows.filter((r,i)=>{const q=supports[i];return x>=q[0]-1&&x<=q[2]&&y>=q[1]-1&&y<=q[3]&&proof.rows.some(row=>row.shows.includes(r.i)&&contains(project(row.scope),x,y));});
    if(adjacent.length){
     if(foreign||!eq(original.data.subarray(k,k+4),prior.data.subarray(k,k+4))||native.filter(r=>r.kind==='vector').some(r=>contains(project(r.scope),x,y)))return hold('selected-edge-protected');
     edgeDeltas.push({k,x,y,ids:adjacent.map(r=>r.i)});continue;
    }
   }
   if(!inSupport||foreign&&!sharedApproved.has(k)||!eq(original.data.subarray(k,k+4),prior.data.subarray(k,k+4))||cleaned[k+3]!==255){
    // First exact reason only. Never expose source text, location or pixel
    // values. The subsequent independent fallback remains unchanged.
    note('foreign-source-'+(!inSupport?'unowned':foreign&&!sharedApproved.has(k)?'protected':!eq(original.data.subarray(k,k+4),prior.data.subarray(k,k+4))?'host-current':'alpha')+'-held');foreignHeld=true;break;
   }
   base.set(cleaned.subarray(k,k+4),k);removed++;
  }
  if(!foreignHeld&&edgeDeltas.length){
   fallbackRoles??=await readFallbackRoles();
   if(!fallbackRoles?.current()||!live()||edgeDeltas.some(({k,ids})=>!ids.every(id=>{const ink=fallbackRoles.roles.find(r=>r.index===id)?.ink?.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iu)?.slice(1).map(v=>parseInt(v,16));return ink&&quantizedOrdinaryAuthoredInk(original.data.subarray(k,k+4),cleaned.subarray(k,k+4),ink);})))return hold('selected-edge-role');
   for(const {k,x,y} of edgeDeltas){base.set(cleaned.subarray(k,k+4),k);supports.push([x,y,x+1,y+1]);removed++;}
   note('selected-authored-edge-current');
  }
  if(foreignHeld||!removed){
   fallbackRoles??=await readFallbackRoles();
   const inkRows=fallbackRoles?.current()?proof.rows.map(r=>{const actual=r.shows.map(id=>shows.find(x=>x.i===id)),colors=r.shows.map(id=>fallbackRoles.roles.find(x=>x.index===id)?.ink);return actual.every(x=>x?.bounds)&&colors.length&&colors.every(c=>c&&c===colors[0])?{scope:project(r.scope),supports:actual.map(x=>project(x.bounds)),ink:colors[0]}:null;}):[];
   if(inkRows.length!==proof.rows.length||inkRows.some(r=>!r)||!live()||a.terminal()!==true){note('foreign-source-'+(inkRows.length!==proof.rows.length||inkRows.some(r=>!r)?'fallback-role':'fallback-current')+'-held');return hold(foreignHeld?'foreign-source-pixel':'empty');}
   const fallbackClean=productCleared.length?new Uint8ClampedArray(cleaned):cleaned;for(const mark of productCleared)for(const k of mark.offsets)fallbackClean.set(original.data.subarray(k,k+4),k);
   const delta=reconcileRetainedSelectedSourceCrop({original:original.data,clean:fallbackClean,width:w,height:h,L,T,rows:inkRows,protectedPixels:[...hard,...native.filter(r=>r.kind==='vector').map(r=>project(r.scope))],onRefusal:({reason,x,y,row})=>{if(['unowned-original-ink','nonflat-clean','protected-owner','authored-ink'].includes(reason)&&[x,y,row].every(Number.isSafeInteger))note('foreign-source-delta-'+reason+'-x-'+x+'-y-'+y+'-row-'+row+'-held');if(reason==='protected-owner'&&[x,y,row].every(Number.isSafeInteger)){const logical=proof.rows[row]?.ordinal??proof.members[0],first=kind=>{const stage=ordinaryPhysicalFirstRefusalStage(logical,kind);if(stage)try{onStage?.(stage);}catch{}};let found=false;for(const [kind,regions] of [['protected-native',native.filter(r=>r.kind==='native').map(r=>project(r.scope))],['protected-vector',native.filter(r=>r.kind==='vector').map(r=>project(r.scope))],['protected-raster',rasters.map(project)],['protected-link',links.scopes.map(project)],['protected-caller',protect]])if(regions.some(q=>contains(q,x,y))){first(kind);found=true;}if(!found)first('protected-unclassified');}}});
   if(!delta||!fallbackRoles.current()||!live()){note('foreign-source-'+(!delta?'fallback-delta':!fallbackRoles.current()?'fallback-role':'fallback-current')+'-held');return hold(foreignHeld?'foreign-source-pixel':'empty');}
   base.set(prior.data);removed=0;
   for(let k=0;k<delta.pixels.length;k+=4){if(inlineOffsets.has(k)||eq(delta.pixels.subarray(k,k+4),original.data.subarray(k,k+4)))continue;if(!eq(prior.data.subarray(k,k+4),original.data.subarray(k,k+4)))return hold('source-host');base.set(delta.pixels.subarray(k,k+4),k);removed++;}
   retainedForeign=delta.ignoredExteriorPixels;note('retained-owner-source-current');
  }
  if(inlineCleared){for(const k of inlineCleared.offsets)base.set(cleaned.subarray(k,k+4),k);supports.push(inlineCleared.box);removed+=inlineCleared.removed;note('inline-emphasis-source-current');}
  for(const mark of productCleared){for(const k of mark.offsets)base.set(cleaned.subarray(k,k+4),k);supports.push(mark.box);removed+=mark.removed;}if(productCleared.length)note('product-underline-source-current');
  boundary('whole-source-delta-end');
  if(!removed)return hold('empty');note('selected-clean-current');
  boundary('whole-target-plan-enter');
  const targetBoundary=stage=>{const phase={'local-occupancy-enter':'whole-target-occupancy-enter','local-occupancy-end':'whole-target-occupancy-end','local-plan-enter':'whole-target-fit-enter','local-plan-end':'whole-target-fit-end','local-mask-enter':'whole-target-mask-enter','local-mask-end':'whole-target-mask-end'}[stage];if(phase)boundary(phase);};
  let plan,members,counts,output,inkAt,naturalTarget;
  if(supplement){
   if(proof.distinctTargetLines&&proof.distinctTargetLines.length!==scopes.length)return hold('physical-row-plan');
   // Whole ordinary groups share the same actual-ink reflow path as
   // individual source owners. Native SHOW custody/selected-clean proof
   // above is unchanged. Do not require a wholly empty rectangular margin
   // around the new target or reproduce original English row count.
   const localScopes=scopes.map(project).map(q=>[q[0]-L,q[1]-T,q[2]-L,q[3]-T]);
   const writingBands=proof.distinctTargetLines?separateNativeSourceWritingBands(localScopes,w,h):null;
   const authoredBackdrop=new Set(authoredUnderlines.flatMap(m=>m.backgroundIndices??[]));
   const vector=native.filter(r=>r.kind==='vector'&&r.index!==inline?.index&&!productUnderlines.some(x=>x.index===r.index)&&!authoredBackdrop.has(r.index)).map(r=>project(r.scope));
   const existingStyles=inline?[...proof.stylePlan.styles,inline.style].sort((a,b)=>a.start-b.start):proof.stylePlan.styles;
   const styles=authoredUnderlines.length?ordinaryUnderlineTargetStyles(proof.stylePlan.baseStyle,existingStyles,productUnderlines,proof.target):mergeOrdinarySelectedProductUnderlineStyles(existingStyles,proof.stylePlan.baseStyle,productUnderlines);if(!styles)return hold('product-underline-target-style');
   const pixelSame=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
   const targetBlocked=(x,y)=>{
    const px=L+x,py=T+y,k=(y*w+x)*4;
    return blocked(px,py)||!pixelSame(prior.data,original.data,k);
   };
   // The already reconciled source delta is the only permitted changed
   // backing. Keep unrelated original/host ink and all graphic/link
   // obstacles; a crop-wide independent renderer difference cannot grant
   // permission to overwrite a foreign pixel.
   const exactClean=new Uint8ClampedArray(original.data);
   for(let k=0;k<base.length;k+=4)if(!pixelSame(base,prior.data,k))exactClean.set(base.subarray(k,k+4),k);
   const natural=runCurrentOrdinaryTargetPlan({live,cheap,plan:current=>(proof.distinctTargetLines?reflowOrdinaryDistinctSourceRows:proof.backdropSegments?reflowOrdinaryMixedBackdropTarget:reflowOrdinaryLocalTarget)({segments:proof.distinctTargetLines?.map((target,i)=>({target,rows:[i],nominalSize:proof.rows[i].h*viewport.scale}))??proof.backdropSegments,target:proof.target,supports:localScopes,writingBands,width:w,height:h,sourceOriginal:original.data,
    clean:exactClean,clearedHost:base,baseStyle:proof.stylePlan.baseStyle,styles,
    nominalSize:Math.min(...proof.rows.map(r=>r.h))*viewport.scale,selectedAuthoredBacking:true,allowAuthoredColorVacancy:true,protectedVector:(x,y)=>vector.some(q=>contains(q,L+x,T+y)),
    blocked:targetBlocked,current,onBoundary:targetBoundary,createCanvas:make,
    fontFamily:font,includeTargetProof:true})});
   if(!natural?.targetProof||natural.lines.join('')!==proof.target)return hold(proof.distinctTargetLines?'physical-row-fit':'natural-fit');
   const p=natural.targetProof.plan,scale=viewport.scale;
   // Preserve the existing PDF-point plan/row interface. Ink ownership
   // comes from actual measured and drawn alpha, not guessed line boxes.
   plan=Object.freeze({...p,size:p.size/scale,lines:Object.freeze(p.lines.map(l=>{
    const [x,y]=viewport.convertToPdfPoint(L+l.x,T+h-l.y);
    return Object.freeze({...l,x,y,size:l.size/scale,scope:toPDF([L+l.scope[0],T+h-l.scope[3],L+l.scope[2],T+h-l.scope[1]]),
     runs:Object.freeze(l.runs.map(r=>Object.freeze({...r,advance:r.advance/scale,width:r.width/scale})))});
   }))});
   const [x0,y0,x1,y1]=natural.box;members=[(natural.segmentBoxes??[[x0,y0,x1,y1]]).map(q=>[L+q[0],T+q[1],L+q[2],T+q[3]])];counts=[natural.count];
   output=host.createImageData(w,h);output.data.set(natural.pixels);inkAt=k=>natural.targetProof.ink[k/4]===1;
   note('natural-target-current');if(productUnderlines.length)note('product-underline-target-current');
  }else{
  const layer=make(),ctx=layer.getContext('2d',{willReadFrequently:true}),measure=(text,size,s)=>{ctx.font=(s.bold?'bold ':'')+(s.italic?'italic ':'')+(size*viewport.scale)+'px '+font;const m=ctx.measureText(text);return {width:m.width/viewport.scale,left:m.actualBoundingBoxLeft/viewport.scale,right:m.actualBoundingBoxRight/viewport.scale,ascent:m.actualBoundingBoxAscent/viewport.scale,descent:m.actualBoundingBoxDescent/viewport.scale};};
  const isVacant=q=>{const [l,t,r,b]=project(q);if(l<L||t<T||r>R||b>B)return false;for(let y=t;y<b;y++)for(let x=l;x<r;x++){const k=((y-T)*w+x-L)*4;if(!white(base,k)||blocked(x,y))return false;}return true;};
  const cut=(q,p)=>{const i=[Math.max(q[0],p[0]),Math.max(q[1],p[1]),Math.min(q[2],p[2]),Math.min(q[3],p[3])];return !rect(i)?[q]:[[q[0],q[1],i[0],q[3]],[i[2],q[1],q[2],q[3]],[i[0],q[1],i[2],i[1]],[i[0],i[3],i[2],q[3]]].filter(rect);};
  // Physical source deletion already proved against true selected SHOWs.
  // For *placement* only, remove conservative foreign envelopes from the
  // available candidate geometry. Do not remove their actual pixels.
  const available=protectedScopes.reduce((rows,p)=>rows.flatMap(q=>cut(q,p)),scopes);
  const fit=(ss,area,target=proof.target,styles=proof.stylePlan.styles)=>planAdaptivePdfParagraph({target,sourceScopes:ss,page:viewport.viewBox,area,protectedScopes,nominalSize:Math.min(...proof.rows.map(r=>r.h)),minSize:8,maxCharsPerLine:target.length,measure,baseStyle:proof.stylePlan.baseStyle,styles,authoredInkPolicy:proof.authoredInkPolicy,isVacant,verifyVacancy:isVacant,current:cheap,memoizedMeasurement:true});

  if(!supplement){
   const localScopes=scopes.map(project).map(q=>[q[0]-L,q[1]-T,q[2]-L,q[3]-T]);
   const writingBands=proof.distinctTargetLines?separateNativeSourceWritingBands(localScopes,w,h):null;
   const vector=native.filter(r=>r.kind==='vector').map(r=>project(r.scope));
   const exactClean=new Uint8ClampedArray(original.data);
   for(let k=0;k<base.length;k+=4)if(!eq(base.subarray(k,k+4),prior.data.subarray(k,k+4)))exactClean.set(base.subarray(k,k+4),k);
   const natural=runCurrentOrdinaryTargetPlan({live,cheap,plan:current=>reflowOrdinaryLocalTarget({target:proof.target,supports:localScopes,writingBands,width:w,height:h,sourceOriginal:original.data,clean:exactClean,clearedHost:base,baseStyle:proof.stylePlan.baseStyle,styles:proof.stylePlan.styles,nominalSize:Math.min(...proof.rows.map(r=>r.h))*viewport.scale,selectedAuthoredBacking:true,allowAuthoredColorVacancy:true,protectedVector:(x,y)=>vector.some(q=>contains(q,L+x,T+y)),blocked:(x,y)=>{const px=L+x,py=T+y,k=(y*w+x)*4;return blocked(px,py)||!eq(prior.data.subarray(k,k+4),original.data.subarray(k,k+4));},current,onBoundary:targetBoundary,createCanvas:make,fontFamily:font,includeTargetProof:true})});
   if(!natural?.targetProof||natural.lines.join('')!==proof.target)return hold('natural-fit');
   naturalTarget=natural;
   const p=natural.targetProof.plan,scale=viewport.scale;
   plan=Object.freeze({...p,size:p.size/scale,lines:Object.freeze(p.lines.map(l=>{const [x,y]=viewport.convertToPdfPoint(L+l.x,T+h-l.y);return Object.freeze({...l,x,y,size:l.size/scale,scope:toPDF([L+l.scope[0],T+h-l.scope[3],L+l.scope[2],T+h-l.scope[1]]),runs:Object.freeze(l.runs.map(r=>Object.freeze({...r,advance:r.advance/scale,width:r.width/scale})))});} ))});
  }else plan=fit(available,toPDF(crop));
  if(!plan&&supplement&&!proof.distinctTargetLines){
   const area=toPDF(crop),foreign=protectedScopes.filter(q=>overlap(q,area));
   const choices=foreign.flatMap(q=>[[Math.max(area[0],q[2]+.75),area[1],area[2],area[3]],[area[0],area[1],area[2],Math.min(area[3],q[1]-.75)]]).filter(rect);
   for(const cand of choices){const ss=available.map(q=>[Math.max(q[0],cand[0]),Math.max(q[1],cand[1]),Math.min(q[2],cand[2]),Math.min(q[3],cand[3])]).filter(rect);if(ss.length){plan=fit(ss,cand);if(plan?.complete)break;}}
  }
  if(!plan?.complete||plan.lines.map(r=>r.text).join('')!==proof.target||!live())return hold('natural-fit');
  members=supplement?[[]]:[[],[]];const boundary=targets[0].length,offsets=[0,boundary+1];ctx.textBaseline='alphabetic';
  for(const line of plan.lines)for(const run of line.runs){
   const split=[run.start,...(supplement?[]:[boundary,boundary+1].filter(n=>n>run.start&&n<run.end)),run.end];let advance=run.advance;
   for(let i=0;i+1<split.length;i++){
    const start=split[i],end=split[i+1],text=proof.target.slice(start,end),[X,Y]=viewport.convertToViewportPoint(line.x+advance,line.y),m=measure(text,line.size,run);if(!naturalTarget){ctx.fillStyle=run.ink;ctx.fillText(text,X-L,Y-T);}
    if(text.trim()){const q=[Math.floor(X-m.left*viewport.scale),Math.floor(Y-m.ascent*viewport.scale),Math.ceil(X+m.right*viewport.scale),Math.ceil(Y+m.descent*viewport.scale)];if(!rect(q))return hold('target-geometry');members[!supplement&&start>=offsets[1]?1:0].push(q);}
    advance+=m.width;
   }
  }
  if(members.some(q=>!q.length))return hold('target-member');
  const mask=naturalTarget?null:ctx.getImageData(0,0,w,h).data;counts=members.map(()=>0);output=host.createImageData(w,h);output.data.set(naturalTarget?naturalTarget.pixels:base);inkAt=k=>naturalTarget?naturalTarget.targetProof.ink[k/4]===1:mask[k+3]!==0;
  for(let k=0;k<base.length;k+=4){if(!inkAt(k))continue;const alpha=mask?.[k+3];const x=L+k/4%w,y=T+Math.floor(k/4/w),m=members.flatMap((qs,i)=>qs.some(q=>contains(q,x,y))?[i]:[]);if(m.length!==1||blocked(x,y)||!white(base,k))return hold('foreign-target-pixel');counts[m[0]]++;if(mask)for(let c=0;c<3;c++)output.data[k+c]=Math.round((mask[k+c]*alpha+255*(255-alpha))/255);}
  }
  boundary('whole-target-plan-end');
  boundary('whole-output-proof-enter');
  if(counts.some(n=>n<30)||!live()||!eq(host.getImageData(L,T,w,h).data,prior.data))return hold('current');
  const stamp=output.data.slice(),priorStamp=prior.data.slice(),readbackCurrent=()=>{try{return live()&&(!fallbackRoles||fallbackRoles.current())&&links.current()&&eq(host.getImageData(L,T,w,h).data,stamp);}catch{return false;}};
  const preparedCurrent=()=>{try{return live()&&(!fallbackRoles||fallbackRoles.current())&&links.current()&&eq(output.data,stamp)&&eq(host.getImageData(L,T,w,h).data,priorStamp);}catch{return false;}};
  const placements=supplement?[Object.freeze({ordinal:proof.members[0],ordinals:proof.members,source:proof.source,target:proof.target,boxes:Object.freeze(members[0].map(q=>Object.freeze(q.slice()))),size:plan.size})]:proof.members.map((o,i)=>Object.freeze({ordinal:o,source:sources[i],target:targets[i],boxes:Object.freeze(members[i].map(q=>Object.freeze(q.slice()))),size:plan.size}));
  const owned=[];for(let k=0;k<stamp.length;k+=4)if(inkAt(k)||!eq(priorStamp.subarray(k,k+4),stamp.subarray(k,k+4)))owned.push([k,stamp[k],stamp[k+1],stamp[k+2],stamp[k+3]]);
  let sealed=false;const sealMounted=()=>{if(sealed||!readbackCurrent())return null;sealed=true;
   const old=new Uint8ClampedArray(original.data);
   // A fallback role receipt reads a live parser font and operator lease. It
   // is already checked by readbackCurrent before the seal. For a complete
   // supplement the immutable accepted source/SHOW reading and exact mounted
   // pixels continue to be checked, not the now-closed parser capability.
   const mountedCurrent=sealMountedOrdinaryGroupCurrent({supplement,current,logicalCurrent:proof.mountedLogicalCurrent,roleCurrent:fallbackRoles&&!edgeDeltas.length?()=>fallbackRoles.current():null,roleVerified:!fallbackRoles||fallbackRoles.current(),sourceCurrent:()=>section===doc.sections[section.p-1]&&units.every((u,i)=>section.units[proof.members[i]]===u&&u.orig===sources[i]&&u.tr===originalTranslations[i])&&eq(before.getContext('2d').getImageData(L,T,w,h).data,old),pixelsCurrent:()=>{const now=host.getImageData(L,T,w,h).data;return owned.every(([k,r,g,b,a])=>now[k]===r&&now[k+1]===g&&now[k+2]===b&&now[k+3]===a);}});
   return mountedCurrent?.()?Object.freeze({current:mountedCurrent,placements:Object.freeze(placements),visualDraftOnly:true,saveAuthority:false}):null;
  };
  boundary('whole-output-proof-end');
  note('prepared');return Object.freeze({protectedSourceRows:supplement?proof.rows.map(r=>Object.freeze({ordinal:r.ordinal,scope:r.scope,original:r.original,shows:r.shows})):null,x:L,y:T,imageData:output,placements:Object.freeze(placements),boxes:Object.freeze([...supports,...members.flat()]),current:preparedCurrent,readbackCurrent,sealMounted,visualDraftOnly:true,paintAuthority:false,saveAuthority:false,removed,retainedForeign,plan});
 }catch{return hold('exception');}finally{for(const c of made)c.width=c.height=1;}
}

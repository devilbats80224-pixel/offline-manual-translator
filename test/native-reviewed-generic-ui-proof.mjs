// Independent actual UI harness only. A diagnostic report selects a row
// to reprove; it never supplies source authority or an allowed pixel mask.
import {createHash} from 'node:crypto';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeItemOwnershipForPage,bindNativeItemOwnershipDocument,nativeStableLineSourceSHAForDocument} from '../src/native-item-ownership.mjs';
import {reviewedGenericNativeTileBounds} from '../src/native-generic-target-tile.mjs';
import {preparePureNativeOwnerVisibility,prepareRectVectorOwnerVisibility} from '../src/pdf-native-scoped-omission.mjs';
import {exactRectVectorSourceWitness,exactRectVectorSourcesEqual,rectVectorDisjointFromScopes} from '../src/native-rect-vector-source.mjs';
import {transplantNativeSamePageCleanPrefix} from '../src/native-original-resource-preservation.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=/^[a-f0-9]{64}$/u;
const exact=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).sort().join(',')===keys.slice().sort().join(',');
const box=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
function physicalTiles(row){
 if(exact(row,['ordinal','sourceSHA','targetSHA','bounds','scope'])&&box(row.bounds)&&box(row.scope))return [{tile:0,used:true,bounds:row.bounds,scope:row.scope}];
 if(!exact(row,['ordinal','sourceSHA','targetSHA','tiles'])||!Array.isArray(row.tiles)||row.tiles.length<2||row.tiles.length>24)return null;
 let blank=false;
 for(const [i,t] of row.tiles.entries()){
  if(!exact(t,['tile','used','fragmentSHA','stableLineSHA','bounds','scope'])||t.tile!==i||typeof t.used!=='boolean'||!hex.test(t.fragmentSHA??'')||!hex.test(t.stableLineSHA??'')||t.used===(t.fragmentSHA===H(''))||!box(t.bounds)||!box(t.scope)||blank&&t.used)return null;
  if(!t.used)blank=true;
 }
 return row.tiles[0].used?row.tiles:null;
}
export function readGenericUiSaveReport(report,outputSHA,workerPage,pageCount){
 const found=Array.isArray(report)?report.filter(r=>r?.kind==='native-reviewed-generic-save-boundary'):[];
 if(!found.length)return null;
 const r=found[0];
 if(found.length!==1||!exact(r,['kind','state','mode','pages','finalSHA'])||r.state!=='diagnostic'||!hex.test(outputSHA??'')||r.finalSHA!==outputSHA||!['same-page','disjoint','mixed'].includes(r.mode)||!Array.isArray(r.pages)||!r.pages.length||r.pages.length>4)throw Error('generic-report-shape');
 let count=0,tileCount=0;
 for(const [i,p] of r.pages.entries()){
  if(!exact(p,['page','ordinals','rows'])||!Number.isSafeInteger(p.page)||p.page<1||p.page>pageCount||i&&p.page<=r.pages[i-1].page||!Array.isArray(p.ordinals)||!p.ordinals.length||!Array.isArray(p.rows)||p.rows.length!==p.ordinals.length||new Set(p.ordinals).size!==p.ordinals.length||(count+=p.rows.length)>192)throw Error('generic-report-page');
  for(const [k,owner] of p.rows.entries())if(!physicalTiles(owner)||owner.ordinal!==p.ordinals[k]||!Number.isSafeInteger(owner.ordinal)||owner.ordinal<0||!hex.test(owner.sourceSHA??'')||!hex.test(owner.targetSHA??'') )throw Error('generic-report-owner');
  const n=p.rows.reduce((n,o)=>n+physicalTiles(o).length,0);if(n>192||(tileCount+=n)>512)throw Error('generic-report-tile-cap');
 }
 const hasWorker=r.pages.some(p=>p.page===workerPage),mode=hasWorker?r.pages.length===1?'same-page':'mixed':'disjoint';
 if(r.mode!==mode)throw Error('generic-report-mode');
 return r;
}
export function bindGenericUiOwners({section,ownership,reported,body,sourceDocument=null,workerScopes=[]}={}){
 if(!section||section.p!==reported?.page||!ownership||ownership.unboundNonblankItemCount!==0||!Array.isArray(section.units)||!Array.isArray(body?.source)||!Array.isArray(body.target)||body.source.length!==section.units.length||body.target.length!==section.units.length||section.units.some((u,i)=>u.orig!==u.text||u.text!==body.source[i])||!Array.isArray(reported.rows)||!Array.isArray(workerScopes)||!workerScopes.every(box))throw Error('generic-owner-context');
 const selected=[];
 for(const r of reported.rows){
  const u=section.units[r.ordinal],o=ownership.rows[r.ordinal],tiles=physicalTiles(r),target=body.target[r.ordinal];
  if(!tiles||!u||!Array.isArray(u.boxes)||u.boxes.length!==tiles.length||o?.ordinal!==r.ordinal||o.role!=='native-extraction-source-items-only'||o.sourceSHA!==r.sourceSHA||H(u.orig)!==r.sourceSHA||typeof target!=='string'||target===u.orig||!/[\p{Script=Han}]/u.test(target)||tiles.length===1&&/[\r\n]/u.test(target)||H(target)!==r.targetSHA)throw Error('generic-owner-identity');
  if(tiles.length>1&&(o.lineItemSHAs?.length!==tiles.length||u.boxes.some(b=>typeof b.text!=='string'||!b.text.trim())||u.boxes.map(b=>b.text).join(' ')!==u.orig))throw Error('generic-owner-lines');
  for(const t of tiles){const b=u.boxes[t.tile],g=reviewedGenericNativeTileBounds(b);if(!g||tiles.length>1&&(sourceDocument?.sections?.[section.p-1]!==section||nativeStableLineSourceSHAForDocument(sourceDocument,section.p,r.ordinal,t.tile)!==t.stableLineSHA)||!same(t.bounds,g.bounds)||!same(t.scope,g.allowed)||workerScopes.some(q=>overlap(q,g.bounds)))throw Error('generic-owner-tile');
   selected.push({ordinal:r.ordinal,tile:t.tile,used:t.used,...(tiles.length>1?{fragmentSHA:t.fragmentSHA,stableLineSHA:t.stableLineSHA}:{}),source:tiles.length===1?u.orig:b.text,target,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,scope:g.allowed.slice(),bounds:g.bounds.slice()});}
 }
 const protectedScopes=[...workerScopes,...section.units.flatMap((u,i)=>selected.some(r=>r.ordinal===i)?[]:u.boxes.map(b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h]))];
 if(!protectedScopes.every(box)||selected.some((r,i)=>protectedScopes.some(q=>overlap(q,r.bounds))||selected.some((s,j)=>i!==j&&overlap(r.bounds,s.bounds))))throw Error('generic-owner-overlap');
 return {selected,protectedScopes};
}
const native=p=>p.getTextContent().then(x=>x.items.filter(i=>typeof i.str==='string'&&i.str.length).map(i=>[i.str,i.dir,i.transform,i.width,i.height]));
// Original / worker-clean raw groups are independently recovered. Native
// equality remains whole ordered transcript equality, but to a source
// derivative with exactly the reported original owners omitted, not to a
// worker before this independently proved generic source removal.
export async function proveGenericUiNativeTranscript({source,edition,candidate,workerClean,output,binding,report,bodies,open,OPS,pages}){
 const tasks=[],read=async bytes=>{const t=open(bytes.slice());tasks.push(t);const d=await t.promise;if(d.numPages!==pages)throw Error('generic-page-count');return d;};
 if(H(source)!==edition||H(candidate)!==binding.finalSha||H(workerClean)!==binding.cleanSha||H(output)!==report.finalSHA)throw Error('generic-bytes');
 try{
  const [original,worker,final]=await Promise.all([read(source),read(candidate),read(output)]),checks=[];
  for(let page=1;page<=pages;page++){
   const [pg,wp,fp]=await Promise.all([original.getPage(page),worker.getPage(page),final.getPage(page)]);
   if(pg.rotate!==wp.rotate||pg.rotate!==fp.rotate||!same(pg.view,wp.view)||!same(pg.view,fp.view))throw Error('generic-page-geometry');
   const r=report.pages.find(p=>p.page===page),samePage=page===binding.pageNumber;
   if(!r){
    if(!same(await native(wp),await native(fp))||!samePage&&!same(await native(pg),await native(wp)))throw Error('generic-foreign-transcript');
    continue;
   }
   if(pg.rotate!==0)throw Error('generic-page-rotation');
   const raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS});
   // No claims about nonselected pages; bind the independently read actual
   // page in its original ordinal with exact already verified edition.
   const sections=Array(pages).fill(null);sections[page-1]=section;
   const sourceDocument={fileDigest:edition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
   const {selected,protectedScopes}=bindGenericUiOwners({section,ownership:nativeItemOwnershipForPage(section),reported:r,body:bodies[page],sourceDocument,workerScopes:samePage?binding.scopes:[]});
   const targets=selected.map(q=>({original:q.source,scope:q.scope})),args={pageNumber:page,targets,open,OPS,current:()=>true};
   // Classify from independently opened original operators and annotations;
   // a null/unknown vector certificate never grants a broader source route.
   const list=await pg.getOperatorList(),annotations=await pg.getAnnotations({intent:'any'}),vector=exactRectVectorSourceWitness({list,OPS,view:pg.view,annotationCount:Array.isArray(annotations)?annotations.length:null});
   if(vector&&!rectVectorDisjointFromScopes(vector,[...selected.map(q=>q.bounds),...(samePage?binding.scopes:[])]))throw Error('generic-original-vector-overlap');
   const prepare=vector?prepareRectVectorOwnerVisibility:preparePureNativeOwnerVisibility;
   const originalProof=await prepare({...args,source,sourceSha:edition});
   if(!originalProof||!same(originalProof.selectedOrdinals,r.ordinals))throw Error('generic-original-group');
   if(vector&&!exactRectVectorSourcesEqual(vector,originalProof.vectorWitness))throw Error('generic-original-vector');
   const vectorScopes=vector?vector.rects.map(q=>q.slice()):[];
   protectedScopes.push(...vectorScopes);
   let expected=originalProof.readOmission(),hidden=originalProof.readVisibility(),baseline=source;
   const originalClean=expected.slice(),originalHidden=hidden.slice();
   if(samePage){
    const surviving=await prepare({...args,source:workerClean,sourceSha:binding.cleanSha});
    if(!surviving||!same(surviving.selectedRawSHAs,originalProof.selectedRawSHAs))throw Error('generic-worker-group');
    if(vector&&!exactRectVectorSourcesEqual(vector,surviving.vectorWitness))throw Error('generic-worker-vector');
    const common={clean:workerClean,cleanSha:binding.cleanSha,workerFinal:candidate,workerFinalSHA:binding.finalSha,selectedPage:page,current:()=>true};
    const [o,h]=await Promise.all([transplantNativeSamePageCleanPrefix({...common,omitted:surviving.readOmission(),omittedSha:surviving.omissionSHA}),transplantNativeSamePageCleanPrefix({...common,omitted:surviving.readVisibility(),omittedSha:surviving.visibilitySHA})]);
    if(!o||!h)throw Error('generic-worker-transplant');
    expected=o.bytes;hidden=h.bytes;baseline=candidate;
   }else if(!same(await native(pg),await native(wp)))throw Error('generic-disjoint-worker-transcript');
   const ed=await read(expected),ep=await ed.getPage(page);
   if(!same(await native(ep),await native(fp)))throw Error('generic-final-native-transcript');
   checks.push({page,view:pg.view.slice(),selected,protectedScopes,vectorScopes,original:source,originalHidden,originalClean,baseline,hidden,expected,output});
   // Retain only this source/target receipt; dispose independent tasks.
   const t=tasks.pop();await t.destroy();
  }
  if(checks.length!==report.pages.length)throw Error('generic-incomplete');
  return checks;
 }finally{await Promise.all(tasks.map(t=>t.destroy().catch(()=>{})));}
}
// Independent Poppler RGB. Source hidden/numeric masks agree byte-for-byte;
// the same exact pixel delta applies beside the worker, including glyph
// fringe outside nominal advance. Only target draw may be in allowed scope.
export function genericUiPopplerPixels({original,originalHidden,originalClean,baseline,hidden,expected,output,view,selected,protectedScopes,vectorScopes=[],dpi}={}){
 const frames=[original,originalHidden,originalClean,baseline,hidden,expected,output],a=original;
 if(!a||!Number.isSafeInteger(a.w)||!Number.isSafeInteger(a.h)||a.w*a.h>13_000_000||frames.some(f=>!f||f.w!==a.w||f.h!==a.h||f.pixels.length!==a.w*a.h*3)||!Array.isArray(selected)||!selected.length||!Array.isArray(protectedScopes)||!Array.isArray(vectorScopes)||vectorScopes.some(q=>!box(q)||!protectedScopes.some(p=>same(p,q))))return false;
 const factor=dpi/72,[x0,y0,x1,y1]=view;if(a.w!==Math.ceil((x1-x0)*factor)||a.h!==Math.ceil((y1-y0)*factor))return false;
 const project=(q,halo=0)=>[Math.floor((q[0]-x0)*factor)-halo,Math.floor((y1-q[3])*factor)-halo,Math.ceil((q[2]-x0)*factor)+halo,Math.ceil((y1-q[1])*factor)+halo],inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
 const allowed=selected.map(q=>project(q.scope)),protectedPixels=protectedScopes.map(q=>project(q,1)),vectorPixels=vectorScopes.map(q=>project(q,1)),removed=allowed.map(()=>0),added=allowed.map(()=>0),oc=allowed.map(()=>0),ce=allowed.map(()=>0);
 if(allowed.some((q,i)=>q[0]<0||q[1]<0||q[2]>a.w||q[3]>a.h||allowed.some((b,j)=>i!==j&&overlap(q,b))||protectedPixels.some(b=>overlap(q,b))))return false;
 const eq=(p,q,i)=>[0,1,2].every(k=>p.pixels[i+k]===q.pixels[i+k]),white=(p,i)=>[0,1,2].every(k=>p.pixels[i+k]===255),dark=(p,i)=>Math.max(...p.pixels.subarray(i,i+3))<128;
 // Rectangle + halo must agree with original in ALL seven independent
 // frames, including the prior worker base, even when no later delta
 // appears. Merge by row, so overlapping rects compare each pixel once
 // and no full framebuffer times rect-count search or mask allocation.
 if(vectorPixels.length)for(let y=0;y<a.h;y++){
  const spans=vectorPixels.filter(q=>y>=q[1]&&y<q[3]).map(q=>[Math.max(0,q[0]),Math.min(a.w,q[2])]).filter(q=>q[0]<q[1]).sort((p,q)=>p[0]-q[0]);
  let end=0;
  for(const [l,r] of spans){
   for(let x=Math.max(l,end);x<r;x++){const i=(y*a.w+x)*3;if(frames.some(f=>!eq(a,f,i)))return false;}
   end=Math.max(end,r);
  }
 }
 for(let i=0;i<a.pixels.length;i+=3){
  if(!eq(originalHidden,originalClean,i)||!eq(hidden,expected,i))return false;
  const x=i/3%a.w,y=Math.floor(i/3/a.w);
  const d=!eq(a,originalClean,i),workerDelta=!eq(baseline,expected,i),targetDelta=!eq(expected,output,i);
  if(d!==workerDelta)return false;if(!d&&!targetDelta)continue;
  const owner=allowed.findIndex(q=>inside(q,x,y));
  if(protectedPixels.some(q=>inside(q,x,y)))return false;
  if(d){if(!eq(a,baseline,i)||!white(originalClean,i)||!white(expected,i))return false;if(owner>=0){oc[owner]++;if(dark(a,i))removed[owner]++;}}
  if(targetDelta){if(owner<0||selected[owner].used===false||!white(expected,i))return false;ce[owner]++;if(dark(output,i))added[owner]++;}
 }
 return removed.every((n,i)=>n>=8&&oc[i]>=20&&(selected[i].used===false?added[i]===0&&ce[i]===0:added[i]>=8&&ce[i]>=20));
}

// Actual hosted TEL-OXS singleton/joint cohort. A legacy UI result may
// pass its own pre-existing assertions but cannot satisfy generic admission.
// This counts only fully verified generic receipts after independent Preview,
// native transcript and Poppler checks, separately in each requested mode.
export function missingGenericUiModes(mode,verified){
 const expected=mode==='both'?['ordinary','sop']:[mode];
 if(!expected.every(x=>x==='ordinary'||x==='sop'))throw Error('generic-cohort-mode');
 return expected.filter(x=>!(Number.isSafeInteger(verified?.[x])&&verified[x]>0));
}

import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {renderUnitRevision} from './render-unit-revision.mjs';
import {readApprovedRotatedSourceCandidates,isCurrentApprovedRotatedSourceCandidate,hasApprovedRotatedSourceRecipe} from './approved-native-group-source.mjs';
// Ordinary visual preview only: independently bound native source slots in
// actual display orientation. No native Save, source approval or learning.
import {nativeLineSourceProjection,nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {readCurrentRetainedOrdinaryGroups,retainedCanonicalSourceGroups,projectRetainedDraftAlignmentPage,projectApprovedRotatedDraftAlignmentPage} from './retained-reading-alignment.mjs';
import {captureRotatedOrdinaryLogicalSourceTranscript,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {adjacentOperatorSnapshot,captureAdjacentOperatorCurrent} from './rotated-native-frame.mjs';
import {bindOrdinaryPreviewDisplayShows,recoveredNativeDisplayTaskFinished,waitForCurrentNativeDisplayOperators} from './native-recovered-display-binding.mjs';
import {bindAdaptiveGroupedAlphaPaintFilter,bindAdaptiveAlphaPaintFilter,bindAdaptiveRecoveredAlphaPaintFilter} from './pdf-native-display-replacement.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {geometryFontSizeAttempts} from './pdf-native-chinese-carrier.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),compact=t=>t.normalize('NFC').replace(/\s/gu,''),valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const box=q=>[Math.min(...q.map(x=>x[0])),Math.min(...q.map(x=>x[1])),Math.max(...q.map(x=>x[0])),Math.max(...q.map(x=>x[1]))];
const project=(q,v)=>box([[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>v.convertToViewportPoint(...p)));
const round=q=>[Math.floor(q[0]),Math.floor(q[1]),Math.ceil(q[2]),Math.ceil(q[3])];
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],contains=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3];
const inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;
const union=qs=>[Math.min(...qs.map(q=>q[0])),Math.min(...qs.map(q=>q[1])),Math.max(...qs.map(q=>q[2])),Math.max(...qs.map(q=>q[3]))];
const sealedSourcePlans=new WeakMap();
const fields=b=>['text','orig','x','y','w','h','noOverlay'].map(k=>b[k]);
export function rotatedOrdinaryRawDisplayRect(item,v){
 try{const [a,b,c,d,e,f]=item.transform,[A,B,C,D]=v.transform,origin=v.convertToViewportPoint(e,f),u=[A*a+C*b,B*a+D*b],w=[A*c+C*d,B*c+D*d],scale=v.scale,n=Math.hypot(a,b),h=Math.hypot(c,d);
  if(item.dir!=='ltr'||!Number.isFinite(item.width)||item.width<=0||u[0]<=0||w[1]>=0||Math.abs(u[1])>.01||Math.abs(w[0])>.01||!h||!n)return null;
  return [origin[0],origin[1]-h*.88*scale,origin[0]+item.width*scale,origin[1]+h*.22*scale];
 }catch{return null;}
}
function rawIndicesFor(unit,row,items){
 if(!unit||unit.boxes?.length!==1||unit.boxes[0].noOverlay!==true||unit.orig!==unit.text)return null;
 const b=unit.boxes[0],exact=ids=>ids.length&&same(fields({...nativeLineSourceProjection(ids.map(i=>items[i])),noOverlay:true}),fields(b));
 if(row?.role==='native-oriented-extraction-source-items-only')return exact(row.indices)?row.indices.slice():null;
 // Extraction marks overlapping multiple-run source as unowned. Recover
 // only a unique exact contiguous original row projection, never guessed
 // concatenation or geometric proximity.
 const hits=[];for(let i=0;i<items.length;i++){const ids=[];for(let j=i;j<items.length;j++){const x=items[j];if(typeof x.str!=='string'||!x.str.trim())break;ids.push(j);if(ids.length<2)continue;const projection=nativeLineSourceProjection(ids.map(k=>items[k]));if(projection.x<b.x||projection.x+projection.w>b.x+b.w||projection.h>b.h)break;if(exact(ids))hits.push(ids.slice());}}
 return hits.length===1?hits[0]:null;
}
function sourceShowsFor(items,ids,trace,v){
 const rows=trace.out,options=ids.map(i=>{
  const item=items[i],text=compact(item.str),q=rotatedOrdinaryRawDisplayRect(item,v),out=[];if(!q||!text)return out;
  for(let a=0;a<rows.length;a++){
   let t='';const picked=[];
   for(let b=a;b<rows.length;b++){
    const r=rows[b],scope=valid(r.bounds)&&project(r.bounds,v);
    if(!scope||!r.ordinaryVisualEligible||!inside(scope,q,.16*v.scale))break;
    t+=compact(r.text);picked.push(r);
    if(!text.startsWith(t))break;
    if(t===text){out.push(picked.slice());break;}
   }
  }
  return out;
 });
 const matches=[];
 function walk(i,picked,last){if(matches.length>1)return;if(i===options.length){matches.push(picked);return;}for(const q of options[i])if(q[0].i>last)walk(i+1,[...picked,...q],q.at(-1).i);}
 walk(0,[],-1);return matches.length===1?matches[0]:null;
}
// A privately retained reconstructed paragraph may have overlapping raw
// extraction fragments from the *same* printed source. Recover only the
// exact canonical source from actual selected SHOWs. Every redundant SHOW
// must itself be exact raw-member text, confined to its real canonical line.
// The whole proved union is omitted; no overlapping source ink is left.
export function recoverCanonicalRotatedShows({items,ids,trace,viewport:v,source}={}){
 try{
  if(typeof source!=='string'||!source.trim()||!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length)return null;
  const eps=.16*v.scale,raw=ids.map(i=>({text:compact(items[i].str),box:rotatedOrdinaryRawDisplayRect(items[i],v)}));if(raw.some(r=>!r.text||!valid(r.box)))return null;
  const candidates=trace.out.flatMap(r=>{const q=valid(r.bounds)&&project(r.bounds,v);return q&&raw.some(x=>inside(q,x.box,eps))?[{row:r,box:q,text:compact(r.text)}]:[];});
  if(!candidates.length||candidates.some(x=>!x.text||!x.row.ordinaryVisualEligible||x.row.style?.ink!=='#000000'))return null;
  const wanted=compact(source),memo=new Map(),shape=x=>JSON.stringify([x.text,x.box]);
  const walk=(i,pos)=>{const key=i+':'+pos;if(memo.has(key))return memo.get(key);if(i===candidates.length)return pos===wanted.length?[[]]:[];
   const x=candidates[i],out=[],add=rows=>{for(const row of rows){const stamp=JSON.stringify(row.map(j=>shape(candidates[j])));if(!out.some(v=>JSON.stringify(v.map(j=>shape(candidates[j])))===stamp))out.push(row);if(out.length>=2)break;}};
   if(wanted.startsWith(x.text,pos))add(walk(i+1,pos+x.text.length).map(row=>[i,...row]));if(out.length<2)add(walk(i+1,pos));memo.set(key,out);return out;
  };
  const matches=walk(0,0);if(matches.length!==1||!matches[0].length)return null;const picked=new Set(matches[0]),known=matches[0].map(i=>candidates[i]);
  for(const [i,x]of candidates.entries())if(!picked.has(i)){
   const line=known.filter(y=>Math.abs(y.box[1]-x.box[1])<=eps&&Math.abs(y.box[3]-x.box[3])<=eps&&overlap(y.box,x.box));if(!line.length||!inside(x.box,union(line.map(y=>y.box)),eps))return null;
   const members=raw.filter(y=>inside(y.box,x.box,eps));let exact=false;
   for(let a=0;a<members.length&&!exact;a++){let text='';for(let b=a;b<members.length;b++){text+=members[b].text;if(text===x.text){exact=true;break;}if(!x.text.startsWith(text))break;}}
   if(!exact)return null;
  }
  return candidates.map(x=>x.row);
 }catch{return null;}
}

// Reassemble physical glyphs only when each selected SHOW is independently
// raw-member bound, and exactly repeated glyphs occupy the same position.
// A different glyph, font/shape or genuinely separate placement is never
// erased from a source reading.
export function canonicalDistinctRotatedGlyphs(shows,source){
 try{
  if(!Array.isArray(shows)||!shows.length||typeof source!=='string')return false;
  const eps=.16,rows=[];
  for(const show of shows){
   if(!show.ordinaryVisualEligible||show.style?.ink!=='#000000'||!Array.isArray(show.rotatedGlyphs))return false;
   for(const g of show.rotatedGlyphs){
    if(typeof g.text!=='string'||typeof g.code!=='string'||!g.text||![g.left,g.right,g.base,g.top,g.bottom].every(Number.isFinite)||g.right<=g.left||g.bottom<=g.top)return false;
    rows.push({...g,style:JSON.stringify(show.style)});
   }
  }
  const unique=[];
  for(const r of rows){
   const similar=unique.filter(q=>Math.abs(q.left-r.left)<=eps&&Math.abs(q.right-r.right)<=eps&&Math.abs(q.base-r.base)<=eps&&Math.abs(q.top-r.top)<=eps&&Math.abs(q.bottom-r.bottom)<=eps);
   if(similar.length){if(similar.length!==1||similar[0].text!==r.text||similar[0].code!==r.code||similar[0].style!==r.style)return false;continue;}
   unique.push(r);
  }
  const lines=[];
  for(const g of unique.slice().sort((a,b)=>a.base-b.base||a.left-b.left)){
   const near=lines.filter(l=>Math.abs(l.base-g.base)<=eps);if(near.length>1)return false;
   const l=near[0]??{base:g.base,glyphs:[]};if(!near.length)lines.push(l);l.glyphs.push(g);
  }
  let text='';
  for(const l of lines){
   l.glyphs.sort((a,b)=>a.left-b.left||a.right-b.right);
   if(l.glyphs.some((g,i)=>i&&(g.right<=l.glyphs[i-1].right+eps||g.left<=l.glyphs[i-1].left+eps)))return false;
   text+=l.glyphs.map(g=>g.text).join('');
  }
  return compact(text)===compact(source);
 }catch{return false;}
}
// Genuine current source-only proof during native extraction. Keep all raw
// fragment rows and their actual boxes for later optical verification; never
// treat a duplicated extractor fragment as a separate translation input.
const freshRotatedSources=new WeakMap(),freshRotatedGroups=new WeakMap();
export function isCurrentBoundRotatedSourceGroup(g){try{const r=freshRotatedGroups.get(g);return !!r?.doc&&r.doc.fileDigest===r.edition&&r.doc.sections?.[r.section.p-1]===r.section&&r.current()&&g.current()&&r.result.includes(g);}catch{return false;}}
export function prepareFreshRotatedRetainedSource({edition,section,page,raw,list,OPS,viewport}={}){
 try{
  if(!/^[a-f0-9]{64}$/u.test(edition??'')||section?.p!==page?.pageNumber||![90,180,270].includes(page.rotate)||section.view.rotation!==page.rotate||
    !same(page.getViewport({scale:viewport.scale}).transform,viewport.transform)||!Array.isArray(raw?.items))return null;
  const units=section.units,refs=units.slice(),sources=units.map(u=>u.orig),approved=readApprovedRotatedSourceCandidates({edition,page:section.p,sources}),groups=hasApprovedRotatedSourceRecipe(edition,section.p)?approved.map(g=>({...g,approvedSourceCandidate:g})):retainedCanonicalSourceGroups({edition,page:section.p,sources});
  if(!groups.length)return null;
  const owners=nativeItemOwnershipForPage(section)?.rows,seal=adjacentOperatorSnapshot(list,{retainCurrent:true}),liveList=seal&&captureAdjacentOperatorCurrent(list,seal),trace=captureRotatedOrdinaryLogicalSourceTranscript(page,list,OPS,{distinctGlyphGeometry:true}),rawGraph=JSON.stringify(raw.items);
  if(!owners||!liveList||!trace||trace.modes.length)return null;
  const selected=[];
  for(const g of groups){
   const ids=g.indices.flatMap(n=>rawIndicesFor(units[n],owners[n],raw.items)??[null]);
   if(ids.some(i=>i===null)||ids.some((n,i)=>i&&n<=ids[i-1])||owners.some((r,n)=>r&&!g.indices.includes(n)&&r.indices.some(i=>ids.includes(i))))continue;
   const direct=sourceShowsFor(raw.items,ids,trace,viewport),shows=direct&&(compact(direct.map(r=>r.text).join(''))===compact(g.source)||canonicalDistinctRotatedGlyphs(direct,g.source))?direct:recoverCanonicalRotatedShows({items:raw.items,ids,trace,viewport,source:g.source});
   if(!shows?.length||shows.some(r=>r.style?.ink!=='#000000'))continue;
   const supports=shows.map(r=>round(project(r.bounds,viewport))),scope=union(supports);
   if(!valid(scope)||selected.some(r=>overlap(r.scope,scope)||r.ids.some(i=>ids.includes(i))||r.shows.some(j=>shows.some(x=>x.i===j))))continue;
   selected.push({g,ids,shows:shows.map(r=>r.i),scope});
  }
  selected.sort((a,b)=>a.shows[0]-b.shows[0]);if(!selected.length||!reviewedSingletonSelectedRawSHAs(list,OPS,selected.map(r=>r.shows)))return null;
  let live=true;const current=()=>{try{return live=live&&section.units===units&&units.length===refs.length&&units.every((u,i)=>u===refs[i]&&u.orig===sources[i]&&u.text===sources[i])&&JSON.stringify(raw.items)===rawGraph&&liveList();}catch{return live=false;}};
  if(!current())return null;
  const result=Object.freeze(selected.map(({g})=>Object.freeze({...g,current:()=>current()&&(!g.approvedSourceCandidate||isCurrentApprovedRotatedSourceCandidate(g.approvedSourceCandidate)),paintAuthority:false,saveAuthority:false,automaticStore:false})));
  const custody={edition,section,result,current};freshRotatedSources.set(section,custody);for(const g of result)freshRotatedGroups.set(g,custody);return result;
 }catch{return null;}
}
export function bindFreshRotatedRetainedDocument(doc){
 if(!Array.isArray(doc?.sections))return false;let bound=false;
 for(const section of doc.sections){const r=freshRotatedSources.get(section);if(!r||r.doc&&r.doc!==doc||doc.fileDigest!==r.edition||doc.sections[section.p-1]!==section||!r.current())continue;r.doc=doc;bound=true;}
 return bound;
}
export function readFreshRotatedRetainedSource(doc,section){
 const r=freshRotatedSources.get(section);return r&&r.doc===doc&&doc?.fileDigest===r.edition&&doc.sections?.[section.p-1]===section&&r.current()?r.result:Object.freeze([]);
}
export function projectFreshRotatedRetainedBody({doc,section,row,groups,current,blocked=()=>false}={}){
 if(typeof current!=='function'||typeof blocked!=='function'||!current())return row;
 const admitted=readFreshRotatedRetainedSource(doc,section),ok=(groups??[]).filter(g=>admitted.includes(g)&&g.current()&&g.indices.every(i=>!blocked(i)&&row.unresolved?.[i]===true&&row.lines[i]===section.units[i].orig&&row.result[i]===row.lines[i]));
 if(!ok.length)return row;
 const indices=new Set(ok.filter(g=>!g.approvedSourceCandidate).flatMap(g=>g.indices)),old=projectRetainedDraftAlignmentPage({edition:doc.fileDigest,page:section.p,row,blocked:(_p,i)=>!indices.has(i)||blocked(i)}),projected=projectApprovedRotatedDraftAlignmentPage({edition:doc.fileDigest,page:section.p,row:old,groups:ok.filter(g=>g.approvedSourceCandidate),current,blocked:(_p,i)=>blocked(i)});
 return current()&&ok.every(g=>g.current())?projected:row;
}

// The exact current approved source reading is itself source-only authority
// for ordinary visual placement. A native draft mirror may deliberately be
// unset while the approved reading already exists. Keep the actual owner
// bind, original geometry and physical selected-only renderer separate.
export function selectCurrentRotatedOrdinaryReading({doc,section,row,ordinal,unit,current,blocked,onStage}={}){
 const held=reason=>{try{onStage?.(reason);}catch{}return null;};
 try{
  if(typeof current!=='function'||typeof blocked!=='function'||!current())return held('source-lease');
  if(!Number.isSafeInteger(ordinal)||doc?.sections?.[section?.p-1]!==section||section.units?.[ordinal]!==unit||typeof unit?.orig!=='string'||unit.text!==unit.orig||row?.lines?.[ordinal]!==unit.orig)return held('source-owner');
  if(row.unresolved?.[ordinal]!==false)return held('reading-pending');
  if(blocked(section.p,ordinal))return held('blocked');
  const source=unit.orig,target=row.result?.[ordinal],nativeTarget=unit.tr,edition=doc.fileDigest,page=section.p,rev=renderUnitRevision(unit);
  if(typeof target!=='string'||target===source||!/\p{Script=Han}/u.test(target))return held('target-reading');
  if(nativeTarget!==null&&nativeTarget!==target)return held('native-target');
  const approved=(diagnose=false)=>{const a=readAcceptedPageAssociation({edition,page,kind:'body',source}),p=readPositiveApprovedSense(source,{edition,page,kind:'body'});
   if(!a||p?.scope!=='exact-source-origin')return diagnose?held('approved-scope'):null;
   if(a.translation!==target||p.translation!==target)return diagnose?held('approved-target'):null;
   if(p.targetSHA!==a.targetSHA)return diagnose?held('approved-witness'):null;
   return a;
  };
  const accepted=nativeTarget===null?approved(true):null;if(nativeTarget===null&&!accepted)return null;
  let stable=true;const live=()=>{try{return stable=stable&&current()===true&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr===nativeTarget&&renderUnitRevision(unit)===rev&&row.lines[ordinal]===source&&row.result[ordinal]===target&&row.unresolved[ordinal]===false&&!blocked(page,ordinal)&&(!accepted||approved()?.targetSHA===accepted.targetSHA&&approved()?.evidenceSHA===accepted.evidenceSHA);}catch{return stable=false;}};
  return live()?Object.freeze({ordinals:[ordinal],source,target,current:live,...(accepted?{authority:'exact-current-approved-original-reading'}:{})}):held('source-witness');
 }catch{return held('source-exception');}
}
export function prepareRotatedOrdinarySourcePlan({doc,section,body,page,raw,list,OPS,viewport,current,blocked=()=>false,onStage}={}){
 const note=x=>{try{onStage?.(x);}catch{}};
 try{
  if(typeof current!=='function'||!current()||doc?.sections?.[section?.p-1]!==section||page?.pageNumber!==section.p||![90,180,270].includes(page.rotate)||section.view.rotation!==page.rotate||!same(page.getViewport({scale:viewport.scale}).transform,viewport.transform)||!Array.isArray(raw?.items)||raw.items.length>1500)return null;
  const owners=nativeItemOwnershipForPage(section),seal=adjacentOperatorSnapshot(list,{retainCurrent:true}),liveList=seal&&captureAdjacentOperatorCurrent(list,seal),rawGraph=JSON.stringify(raw.items),trace=captureRotatedOrdinaryLogicalSourceTranscript(page,list,OPS);
  if(!owners||!liveList||!trace||trace.modes.length){note('retained-physical-source-transcript-held');return null;}
  const row=body?.[section.p-1];if(!row||!Array.isArray(row.lines)||!Array.isArray(row.result)||row.lines.length!==section.units.length||!row.lines.every((s,i)=>s===section.units[i].orig))return null;
  const retained=readCurrentRetainedOrdinaryGroups({doc,page:section.p,body,current,blocked}),occupied=new Set(retained.flatMap(r=>r.indices)),groups=retained.filter(r=>r.disposition==='reading-complete').map(g=>({ordinals:g.indices,source:g.source,target:g.target,current:g.current,retained:true}));
  for(let i=0;i<section.units.length;i++){
   if(occupied.has(i)){if(!groups.some(g=>g.ordinals.includes(i)))note('retained-physical-owner-'+i+'-rotated-source-selection-occupied-held');continue;}
   const u=section.units[i],reading=selectCurrentRotatedOrdinaryReading({doc,section,row,ordinal:i,unit:u,current,blocked,onStage:reason=>note('retained-physical-owner-'+i+'-rotated-source-selection-'+reason+'-held')});if(reading)groups.push(reading);
  }
  const selected=[],held=[];
  for(const g of groups){
   const ids=g.ordinals.flatMap(n=>rawIndicesFor(section.units[n],owners.rows[n],raw.items)??[null]);
   if(ids.some(i=>i===null)||ids.some((n,i)=>i&&n<=ids[i-1])||owners.rows.some((r,n)=>r&&!g.ordinals.includes(n)&&r.indices.some(i=>ids.includes(i)))){held.push({ordinals:g.ordinals,stage:'raw-owner'});for(const n of g.ordinals)note('retained-physical-owner-'+n+'-raw-owner-held');continue;}
   const direct=sourceShowsFor(raw.items,ids,trace,viewport),shows=direct&&(compact(direct.map(r=>r.text).join(''))===compact(g.source)||canonicalDistinctRotatedGlyphs(direct,g.source))?direct:g.retained?recoverCanonicalRotatedShows({items:raw.items,ids,trace,viewport,source:g.source}):null;
   if(!shows?.length||shows.some(r=>!r.style||r.style.ink!=='#000000')){held.push({ordinals:g.ordinals,stage:'show-owner'});for(const n of g.ordinals)note('retained-physical-owner-'+n+'-show-owner-held');continue;}
   const supports=shows.map(r=>round(project(r.bounds,viewport))),scope=union(supports);
   if(!valid(scope)||selected.some(r=>overlap(r.scope,scope)||r.ids.some(i=>ids.includes(i))||r.shows.some(j=>shows.some(x=>x.i===j)))){held.push({ordinals:g.ordinals,stage:'overlap'});for(const n of g.ordinals)note('retained-physical-owner-'+n+'-shared-owner-held');continue;}
   selected.push({...g,ids,shows:shows.map(r=>r.i),scope,supports});
  }
  selected.sort((a,b)=>a.shows[0]-b.shows[0]);const groupsOfShows=selected.map(r=>r.shows),hashes=reviewedSingletonSelectedRawSHAs(list,OPS,groupsOfShows);
  if(!selected.length||!hashes||groupsOfShows.flat().some((n,i,a)=>i&&n<=a[i-1]))return null;
  const selectedRaw=new Set(selected.flatMap(r=>r.ids)),foreign=[];
  for(const [i,r]of raw.items.entries()){
   if(selectedRaw.has(i)||!r.str?.trim())continue;const q=rotatedOrdinaryRawDisplayRect(r,viewport);if(!q)return null;foreign.push(round(q));
   if(!/^[®™*]+$/u.test(r.str.trim()))continue;
   for(const owner of selected){
    const eps=.16*viewport.scale,matching=owner.ids.map((id,n)=>({id,n,text:raw.items[id].str.trim(),box:rotatedOrdinaryRawDisplayRect(raw.items[id],viewport)})).filter(m=>m.box&&/^[A-Za-z][A-Za-z0-9-]+$/u.test(m.text)&&Math.abs(m.box[1]-q[1])<=eps&&Math.abs(m.box[3]-q[3])<=eps&&Math.abs(m.box[2]-q[0])<=eps&&owner.source.includes(m.text)&&owner.target.includes(m.text)).sort((a,b)=>b.text.length-a.text.length);
    const best=matching[0];if(!best||matching[1]?.text.length===best.text.length&&matching[1].text!==best.text)continue;
    const prev=owner.ids[best.n-1],prefix=raw.items[prev]?.str?.trim(),prefixBox=prev!==undefined?rotatedOrdinaryRawDisplayRect(raw.items[prev],viewport):null,split=prefix&&/^[A-Za-z][A-Za-z0-9]*-$/u.test(prefix)&&prefixBox&&owner.source.includes(prefix+best.text)&&owner.target.includes(prefix+best.text);
    (owner.literalAnchors??=[]).push({text:best.text,mark:r.str.trim(),box:round(q),bandBox:round(best.box),...(split?{splitPrefix:prefix,splitBand:round(prefixBox)}:{})});
   }
  }
  const rasters=rasterBounds(list,OPS);if(!Array.isArray(rasters)||rasters.some(q=>!valid(q)))return null;
  const protectedPixels=[...foreign,...rasters.map(q=>round(project(q,viewport)))];
  let stable=true;const live=()=>{try{return stable=stable&&current()&&doc.sections[section.p-1]===section&&page.rotate===section.view.rotation&&same(page.getViewport({scale:viewport.scale}).transform,viewport.transform)&&JSON.stringify(raw.items)===rawGraph&&liveList()&&selected.every(r=>r.current());}catch{return stable=false;}};
  if(!live())return null;
  const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
  const plan=freeze({selected,held,groupsOfShows,hashes,protectedPixels,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false});
  sealedSourcePlans.set(plan,{page,list,OPS,viewport});return plan;
 }catch{note('source-held');return null;}
}

// A selected-only, renderer-authenticated omission may have one pixel of
// raster fringe outside its logical SHOW bounds. Index owner/protection once;
// only unique, opaque grayscale source ink removed to exact white qualifies.
// A foreign pixel with no unique owner remains an unproved global failure.
export function classifyRotatedOrdinarySourceDelta({width:W,height:H,selected,hard,old,cleaned}={}){
 if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||!Number.isSafeInteger(W*H*4)||old?.length!==W*H*4||cleaned?.length!==old.length||!selected?.length||!Array.isArray(hard))return null;
 const count=W*H,core=new Int16Array(count),fringe=new Int16Array(count),blocked=new Uint8Array(count),changed=selected.map(()=>[]),fringePixels=selected.map(()=>[]),invalid=new Set(),acceptedFringe=new Int16Array(count),outer=[];
 const fill=(mask,q,id,pad=0)=>{for(let y=Math.max(0,q[1]-pad);y<Math.min(H,q[3]+pad);y++)for(let x=Math.max(0,q[0]-pad);x<Math.min(W,q[2]+pad);x++){const j=y*W+x,v=mask[j];mask[j]=v===0||v===id?id:-1;}};
 for(const [i,r]of selected.entries())for(const q of r.supports){fill(core,q,i+1);fill(fringe,q,i+1,1);}
 for(const q of hard)for(let y=Math.max(0,q[1]);y<Math.min(H,q[3]);y++)for(let x=Math.max(0,q[0]);x<Math.min(W,q[2]);x++)blocked[y*W+x]=1;
 for(let j=0;j<count;j++){const k=j*4;if(old[k]===cleaned[k]&&old[k+1]===cleaned[k+1]&&old[k+2]===cleaned[k+2]&&old[k+3]===cleaned[k+3])continue;
  const c=core[j],f=fringe[j],id=c||f;
  if(id===0){outer.push(j);continue;}
  if(id<0)return null;
  const i=id-1;
  if(blocked[j]||cleaned[k+3]!==255){invalid.add(i);continue;}
  if(!c){
   if(old[k+3]!==255||old[k]>=255||old[k]!==old[k+1]||old[k]!==old[k+2]||cleaned[k]!==255||cleaned[k+1]!==255||cleaned[k+2]!==255){invalid.add(i);continue;}
   fringePixels[i].push(j);acceptedFringe[j]=id;
  }
  changed[i].push(k);
 }
 // A second physical AA boundary is never a geometric padding: an
 // opaque, dark→white delta must touch an already independently accepted
 // first fringe pixel of exactly one owner. This pass is non-recursive;
 // newly admitted pixels cannot authorize any other pixel.
 for(const j of outer){
  const k=j*4,x=j%W,y=Math.floor(j/W),ids=new Set();
  for(let yy=Math.max(0,y-1);yy<=Math.min(H-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(W-1,x+1);xx++){
   const id=acceptedFringe[yy*W+xx];if(id>0)ids.add(id);
  }
  if(ids.size!==1)return null;
  const i=ids.values().next().value-1;
  if(blocked[j]||old[k+3]!==255||old[k]>=255||old[k]!==old[k+1]||old[k]!==old[k+2]||cleaned[k]!==255||cleaned[k+1]!==255||cleaned[k+2]!==255||cleaned[k+3]!==255){invalid.add(i);continue;}
  fringePixels[i].push(j);changed[i].push(k);
 }
 return {changed,fringePixels,invalid};
}

// Exact source band fallback, ordinary visual only. The caller supplies the
// independently selected-only clean backing and protected/foreign geometry.
// This helper does not confer source or native authority.
// Use line envelopes, not duplicate/fragment individual SHOW heights.
export function rotatedOrdinarySourceLineEnvelopes(supports){
 const bands=[];
 for(const b of supports.slice().sort((a,b)=>a[1]-b[1]||a[0]-b[0])){
  const last=bands.at(-1);if(last&&b[1]<last[3]){last[0]=Math.min(last[0],b[0]);last[1]=Math.min(last[1],b[1]);last[2]=Math.max(last[2],b[2]);last[3]=Math.max(last[3],b[3]);}else bands.push(b.slice());
 }return bands;
}
// Use actual alpha extent, not guessed TextMetrics bounds, as the
// placement receipt. Every visible pixel must fit exactly one measured
// writing slot on current white backing and outside protected source.
export function actualRotatedTargetInk({mask,base,width:W,height:H,left:L=0,top:T=0,canvasWidth:w,slots,forbidden}={}){
 try{
  if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||!Number.isSafeInteger(w)||w<1||mask.length%(w*4)||base.length!==W*H*4||!slots?.length||!slots.every(valid)||typeof forbidden!=='function')return null;
  const boxes=slots.map(()=>[W,H,0,0]),ink=[];
  for(let k=0;k<mask.length;k+=4){const a=mask[k+3];if(!a)continue;const x=L+k/4%w,y=T+Math.floor(k/4/w),j=(y*W+x)*4;
   if(x<0||y<0||x>=W||y>=H||forbidden(x,y)||base[j]!==255||base[j+1]!==255||base[j+2]!==255||base[j+3]!==255)return null;
   const owners=slots.flatMap((q,i)=>contains(q,x,y)?[i]:[]);if(owners.length!==1)return null;const q=boxes[owners[0]];q[0]=Math.min(q[0],x);q[1]=Math.min(q[1],y);q[2]=Math.max(q[2],x+1);q[3]=Math.max(q[3],y+1);ink.push([j,a]);
  }
  return ink.length&&boxes.every(valid)?{ink,boxes}:null;
 }catch{return null;}
}
const rotatedFont=font=>'"'+font+'","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
export function fitRotatedOrdinarySourceBands({r,q,W,H,hard,other,committed,nominal,viewport,font,make,base,forbidden}={}){
 const white=(data,k)=>data[k]===255&&data[k+1]===255&&data[k+2]===255&&data[k+3]===255;let target=null;
 const bands=rotatedOrdinarySourceLineEnvelopes(r.supports);
 const anchors=r.literalAnchors??[];if((bands.length<2&&!anchors.length))return null;
 const parts=r.target.match(/[^\s\p{Script=Han}]+|\p{Script=Han}|\s+/gu)??[],obstacles=[...hard,...other,...committed],layer=make(W,H),ctx=layer.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#000000';ctx.textBaseline='alphabetic';
 const bound=[];
 for(const a of anchors){
  if(a.splitPrefix){const token=a.splitPrefix+a.text,hits=parts.flatMap((x,i)=>x===token?[i]:[]);if(hits.length!==1)return null;parts.splice(hits[0],1,a.splitPrefix,a.text);bound.push({text:a.splitPrefix,bandBox:a.splitBand,mark:null});}
  bound.push({text:a.text,bandBox:a.bandBox,mark:a.box});
 }
 const roles=bound.map(a=>{const positions=parts.flatMap((x,i)=>x===a.text?[i]:[]),row=bands.flatMap((b,i)=>overlap(b,a.bandBox)?[i]:[]);return positions.length===1&&row.length===1?{...a,index:positions[0],row:row[0]}:null;});
 if(roles.some(a=>!a)||new Set(roles.map(a=>a.row)).size!==roles.length||roles.some((a,i)=>i&&a.index<=roles[i-1].index))return null;
 const slots=(right)=>bands.map(b=>{
  let ranges=[[q[0],right]];
  for(const x of obstacles)if(x[1]<b[3]&&b[1]<x[3])ranges=ranges.flatMap(([l,r])=>x[2]<=l||r<=x[0]?[[l,r]]:[...(l<x[0]?[[l,x[0]]]:[]),...(x[2]<r?[[x[2],r]]:[])]);
  const center=(b[0]+b[2])/2;return ranges.filter(([l,r])=>r-l>=4).sort((a,c)=>(Number(c[0]<=center&&center<c[1])-Number(a[0]<=center&&center<a[1]))||(c[1]-c[0])-(a[1]-a[0])).map(([l,r])=>[l,b[1],r,b[3],center]);
 });
 // A protected neighbouring artwork separates otherwise blank page
 // space. Keep the caption in the actual contiguous source neighbourhood;
 // extending through the photo to a far-side vacancy detaches the reading.
 const neighbourRight=Math.min(W,...obstacles.filter(o=>o[0]>=q[2]&&o[1]<q[3]&&q[1]<o[3]).map(o=>o[0]));
 for(const right of [...new Set([neighbourRight,q[2]])]){
  let rows=slots(right).map((choices,i)=>({choices,role:roles.find(r=>r.row===i)??null,row:i}));
  // A foreign mark embedded in one original horizontal line partitions it
  // into two actual independent vacancies. The Latin source token is bound
  // to the slot before the mark; the remaining target uses only the slot
  // after it. This preserves the actual printed trademark next to its brand.
  if(bands.length===1&&roles.length===1&&roles[0].mark){const a=roles[0],c=rows[0].choices;rows=[{choices:c.filter(x=>x[2]<=a.mark[0]),role:a,row:0},{choices:c.filter(x=>x[0]>=a.mark[2]),role:null,row:1}];}
  for(const size of geometryFontSizeAttempts(Math.min(nominal,bands.map(b=>(b[3]-b[1])/1.2).sort((a,b)=>a-b)[Math.floor(bands.length/2)]))){
   ctx.font=size+'px '+rotatedFont(font);ctx.clearRect(0,0,W,H);const writingSlots=[],texts=[];let at=0,failed=false;
   for(const [rowIndex,entry]of rows.entries()){
    if(at===parts.length){if(rows.slice(rowIndex).some(e=>e.role))failed=true;break;}
    const role=entry.role,next=rows.slice(rowIndex+1).find(e=>e.role)?.role,maxEnd=role?role.index+1:next?next.index:parts.length;let best=null;
    if(maxEnd<=at){if(role)failed=true;continue;}
    const choices=role?.mark?entry.choices.filter(x=>x[2]<=role.mark[0]):entry.choices;
    for(const slot of choices){const [l,t,rr,b,center]=slot;let line='',end=at;
     while(end<maxEnd){const candidate=line+parts[end];if(ctx.measureText(candidate.trim()).width>rr-l-2)break;line=candidate;end++;}
     if(end===at||!line.trim()||role&&end!==maxEnd)continue;if(!best||end>best.end)best={slot,line:line.trim(),end};
    }
    if(!best){if(role){failed=true;break;}continue;}
    const [l,t,rr,b,center]=best.slot,line=best.line,m=ctx.measureText(line),x=role?.mark?rr-1-m.width:Math.max(l+1,Math.min(rr-1-m.width,center-m.width/2)),y=Math.floor((t+b+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2),bnd=[Math.floor(x-m.actualBoundingBoxLeft),Math.floor(y-m.actualBoundingBoxAscent),Math.ceil(x+m.actualBoundingBoxRight),Math.ceil(y+m.actualBoundingBoxDescent)];
    if(!valid(bnd)){if(role){failed=true;break;}continue;}ctx.fillText(line,x,y);writingSlots.push([l,t,rr,b]);texts.push(line);at=best.end;
   }
   if(failed||at!==parts.length||parts.join('')!==r.target||!writingSlots.length)continue;
   const mask=ctx.getImageData(0,0,W,H).data,actual=actualRotatedTargetInk({mask,base,width:W,height:H,canvasWidth:W,slots:writingSlots,forbidden});
   if(actual){target={...actual,size,texts};break;}
  }
  if(target)break;
 }
 return target;
}

// One selected-only clean render for the entire disjoint cohort. Never
// mutate the host until every committed owner's physical delta is checked.
// Exact owner transaction only. Before writing, the whole host must still
// be the captured original. After writing, the original source is still
// exact; only the actual selected source delta and every actual target
// glyph cell belong to this owner. Independent adjacent artwork may commit
// disjoint pixels with its own proof without making this owner stale.
export function captureRotatedOwnerHostCurrent({originalSource,initialHost,stamp,targetInkOffsets,readSource,readHost,sourceCurrent}={}){
 try{
  const size=stamp?.length,equal=(a,b)=>a instanceof Uint8ClampedArray&&b instanceof Uint8ClampedArray&&a.length===b.length&&a.every((v,i)=>v===b[i]);
  if(!Number.isSafeInteger(size)||size<4||size%4||![originalSource,initialHost,stamp].every(a=>a instanceof Uint8ClampedArray&&a.length===size)||!Array.isArray(targetInkOffsets)||!targetInkOffsets.length||targetInkOffsets.some(k=>!Number.isSafeInteger(k)||k<0||k+3>=size||k%4)||![readSource,readHost,sourceCurrent].every(f=>typeof f==='function'))return null;
  const expected=stamp.slice(),source=originalSource.slice(),initial=initialHost.slice(),owned=new Set(targetInkOffsets);
  for(let k=0;k<size;k+=4)if(initial[k]!==expected[k]||initial[k+1]!==expected[k+1]||initial[k+2]!==expected[k+2]||initial[k+3]!==expected[k+3])owned.add(k);
  const cells=[...owned],sameOwned=host=>host instanceof Uint8ClampedArray&&host.length===size&&cells.every(k=>host[k]===expected[k]&&host[k+1]===expected[k+1]&&host[k+2]===expected[k+2]&&host[k+3]===expected[k+3]);
  let committed=false,valid=true;const current=()=>{try{if(!valid||!sourceCurrent()||!equal(readSource(),source))return valid=false;const host=readHost();return valid=committed?sameOwned(host):equal(host,initial);}catch{return valid=false;}};
  const markCommitted=()=>{try{if(committed||!valid||!sourceCurrent()||!equal(readSource(),source)||!equal(readHost(),expected))return valid=false;committed=true;return current();}catch{return valid=false;}};
  return current()?Object.freeze({current,markCommitted}):null;
 }catch{return null;}
}
export function recordRotatedPhysicalOwnerRefusal(held,ordinals,reason,onStage){
 const stage=reason==='target-fit'?'target-fit':reason==='invalid-selected-delta'||reason==='no-selected-ink'?'protected-source':null;
 if(!stage)return;
 held.push({ordinals,stage});
 for(const ordinal of ordinals)try{onStage?.('retained-physical-owner-'+ordinal+'-rotated-physical-'+reason+'-held');}catch{}
}
export async function prepareRotatedOrdinaryVisualPreview({plan,page,list,OPS,viewport,before,host,createCanvas,font='Noto Sans CJK TC',annotations=[],onStage}={}){
 const note=x=>{try{onStage?.(x);}catch{}},hold=x=>{note(x);return null;};
 const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),white=(data,k)=>data[k]===255&&data[k+1]===255&&data[k+2]===255&&data[k+3]===255;
 const made=[];
 try{
  const sealed=sealedSourcePlans.get(plan);if(!sealed||sealed.page!==page||sealed.list!==list||sealed.OPS!==OPS||sealed.viewport!==viewport||!plan.current()||!before||!host||before===host.canvas||before.width!==host.canvas.width||before.height!==host.canvas.height||before.width!==Math.ceil(viewport.width)||before.height!==Math.ceil(viewport.height))return hold('current');
  const W=before.width,H=before.height,old=before.getContext('2d').getImageData(0,0,W,H),prior=host.getImageData(0,0,W,H);
  if(!equal(old.data,prior.data))return hold('host-source-drift');
  const hard=[...plan.protectedPixels];for(const a of annotations){if(!valid(a.rect))return hold('annotation-geometry');hard.push(round(project(a.rect,viewport)));}
  const blocked=(x,y)=>hard.some(q=>contains(q,x,y)),make=(w,h)=>{const c=createCanvas(w,h);if(!c||c===before||c===host.canvas||made.includes(c)||c.width!==w||c.height!==h)throw Error('canvas');made.push(c);return c;};
  const clean=make(W,H),g=clean.getContext('2d',{willReadFrequently:true});let binding,alpha,display,failed=false,task;
  const filter=(i,actual)=>{if(failed)return false;if(!binding){display=actual;binding=bindOrdinaryPreviewDisplayShows({sourceList:list,displayList:actual,ops:OPS,groups:plan.groupsOfShows,hashes:plan.hashes});alpha=binding&&(binding.groups.some(q=>q.length>24)?bindAdaptiveRecoveredAlphaPaintFilter(binding.groups.flat(),binding.count,OPS.showText,g):binding.groups.length===1?bindAdaptiveAlphaPaintFilter(binding.groups[0],binding.count,OPS.showText,g):bindAdaptiveGroupedAlphaPaintFilter(binding.groups,binding.count,OPS.showText,g));}if(!binding?.sameList(actual)||!alpha){failed=true;return false;}return alpha.filter(i,actual);};
  try{task=page.render({canvas:clean,viewport,background:'white',operationsFilter:filter});const closeWait=waitForCurrentNativeDisplayOperators(task,plan.current,()=>{failed=true;});try{await task.promise;}finally{closeWait?.();}}finally{alpha?.restore();}
  if(failed||!binding?.current()||!alpha?.complete()||!recoveredNativeDisplayTaskFinished(task,page,clean,viewport,filter,display)||!plan.current())return hold('renderer');
  const cleaned=g.getImageData(0,0,W,H).data,delta=classifyRotatedOrdinarySourceDelta({width:W,height:H,selected:plan.selected,hard,old:old.data,cleaned});
  if(!delta)return hold('foreign-source-pixel');
  const {changed,invalid,fringePixels}=delta;
  const output=host.createImageData(W,H);output.data.set(prior.data);const placements=[],held=plan.held.slice(),committed=[],targetInkOffsets=[];
  for(const [i,r]of plan.selected.entries()){
   if(invalid.has(i)||!changed[i].length){recordRotatedPhysicalOwnerRefusal(held,r.ordinals,invalid.has(i)?'invalid-selected-delta':'no-selected-ink',note);continue;}
   const base=output.data.slice();for(const k of changed[i])base.set(cleaned.subarray(k,k+4),k);
   const q=r.scope,sourceBands=rotatedOrdinarySourceLineEnvelopes(r.supports),sourceHeights=sourceBands.map(s=>s[3]-s[1]).filter(h=>Number.isFinite(h)&&h>0).sort((a,b)=>a-b),nominal=sourceHeights[Math.floor(sourceHeights.length/2)]??q[3]-q[1];let target=null;
   const other=plan.selected.filter(x=>x!==r).map(x=>x.scope),forbidden=(x,y)=>blocked(x,y)||other.some(r=>contains(r,x,y))||committed.some(r=>contains(r,x,y));
   // Candidate vacancies widen only into independently observed white
   // backing, within the existing source neighbourhood; no hard crop
   // growth permits overwriting neighbouring native or raster owners.
   const barriers=[...hard,...other,...committed],right=Math.min(W,...barriers.filter(o=>o[0]>=q[2]&&o[1]<q[3]&&q[1]<o[3]).map(o=>o[0]));
   const areas=[[q[0],q[1],right,q[3]],q];
   // An interleaved foreign printed literal keeps the source bands first;
   // a centered rectangle must not detach the original model/mark from
   // the meaningful target just because a very small font happens to fit.
   if(r.literalAnchors?.length||sourceBands.length>1||hard.some(b=>overlap(b,q)))target=fitRotatedOrdinarySourceBands({r,q,W,H,hard,other,committed,nominal,viewport,font,make,base,forbidden});
   for(const area of target||r.literalAnchors?.length?[]:areas){if(!valid(area)||area[0]<0||area[1]<0||area[2]>W||area[3]>H)continue;const [L,T,R,B]=area,w=R-L,h=B-T,layer=make(w,h),ctx=layer.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#000000';ctx.textBaseline='alphabetic';
    for(const size of geometryFontSizeAttempts(nominal)){ctx.font=size+'px '+rotatedFont(font);const lines=[];let line='';for(const ch of Array.from(r.target)){if(line&&ctx.measureText(line+ch).width>w-2){lines.push(line);line=ch;}else line+=ch;}if(line)lines.push(line);const lh=Math.ceil(size*1.2),height=lh*lines.length;if(!lines.length||height>h||lines.join('')!==r.target||lines.some(s=>ctx.measureText(s).width>w-2))continue;
     const slots=[];ctx.clearRect(0,0,w,h);for(const [n,s]of lines.entries()){const x=1,top=Math.floor((h-height)/2+lh*n),y=Math.floor(top+size);ctx.fillText(s,x,y);slots.push([L,T+top,R,T+Math.min(h,top+lh)]);}
     const mask=ctx.getImageData(0,0,w,h).data,actual=actualRotatedTargetInk({mask,base,width:W,height:H,left:L,top:T,canvasWidth:w,slots,forbidden});
     if(actual){target={...actual,size};break;}
    }if(target)break;
   }
   if(!target)target=fitRotatedOrdinarySourceBands({r,q,W,H,hard,other,committed,nominal,viewport,font,make,base,forbidden});
   if(!target){recordRotatedPhysicalOwnerRefusal(held,r.ordinals,'target-fit',note);continue;}
   for(const [k,a]of target.ink){base[k]=base[k+1]=base[k+2]=255-a;targetInkOffsets.push(k);}
   output.data.set(base);committed.push(...target.boxes);placements.push({ordinal:r.ordinals[0],ordinals:r.ordinals.slice(),source:r.source,target:r.target,boxes:target.boxes,size:target.size/viewport.scale,sourcePixels:changed[i].length,sourceFringePixels:fringePixels[i],targetPixels:target.ink.length});
  }
  if(!placements.length||!plan.current()||!equal(host.getImageData(0,0,W,H).data,prior.data)||!equal(before.getContext('2d').getImageData(0,0,W,H).data,old.data))return hold('target-current');
  const stamp=output.data.slice(),owner=captureRotatedOwnerHostCurrent({originalSource:old.data,initialHost:prior.data,stamp,targetInkOffsets,readSource:()=>before.getContext('2d').getImageData(0,0,W,H).data,readHost:()=>host.getImageData(0,0,W,H).data,sourceCurrent:plan.current});if(!owner)return hold('target-current');let committedOnce=false;
  const current=owner.current;
  const commit=()=>{if(committedOnce||!current()||!equal(output.data,stamp))return false;host.putImageData(output,0,0);committedOnce=true;if(!owner.markCommitted()){host.putImageData(prior,0,0);return false;}return true;};
  return {placements,held,current,commit,visualDraftOnly:true,saveAuthority:false,sourceRenders:0,cleanRenders:1};
 }catch{return hold('exception');}finally{for(const c of made){c.width=0;c.height=0;}}
}

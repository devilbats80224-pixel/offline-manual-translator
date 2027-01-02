import {geometryFitSizes} from './geometry-fit-sizes.mjs';
// Exact physical line membership for a bounded actual transcript, never paint authority.
// An arbitrary per-line show count cannot describe fragmented PDF glyph operators.
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
import {countedBomReadingPair} from './pdf-legacy-counted-bom.mjs';
const normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const inside=(a,b)=>rect(a)&&a[0]>=b[0]-.25&&a[1]>=b[1]-.25&&a[2]<=b[2]+.25&&a[3]<=b[3]+.25;
export function matchBoundedNativeLineShows(rows,scope,original,{microIdentity=false,ligatureFi=false,genericOwned=false,onRefusal}={}){
 const refuse=(code,value=null,detail=null)=>{try{onRefusal?.(code,detail);}catch{}return value;};
 try{
  if(!Array.isArray(rows)||rows.length<1||!genericOwned&&rows.length>6000||!rect(scope)||typeof original!=='string'||!genericOwned&&original.length>16000)return refuse('m1');
  const source=normal(original),identity=microIdentity?compileNativeMicroUnitIdentity(original):null;
  if(!source.length||microIdentity&&!identity)return refuse('m2');
  const exact=s=>identity?identity.exact(s):s===source,prefix=s=>identity?identity.prefix(s):source.startsWith(s),matches=[];let eligibleStart=false,insideStart=false,prefixStart=false,firstMask=0,continuationMask=0;
  // Diagnostic flags only. Never use these comparisons as admission.
  const observe=typeof onRefusal==='function',compat=observe?source.normalize('NFKC'):null;
  const detail=s=>{if(!observe)return 0;try{return compat.startsWith(s.normalize('NFKC'))?1:s.startsWith(source)&&s.length>source.length?2:4;}catch{return 4;}};
  for(const [start,first] of rows.entries()){
   if(typeof first?.text!=='string'||!normal(first.text)||!first.eligible)continue;
   eligibleStart=true;if(!inside(first.bounds,scope))continue;insideStart=true;
   let reading='',selected=[],progressed=false,ended=true;
   for(let n=start;n<rows.length;n++){
    const r=rows[n];if(typeof r?.text!=='string')return refuse('m3');
    const part=ligatureFi?normal(r.text).replace(/\uFB01/gu,'fi'):normal(r.text);if(!part)continue;
    if(!r.eligible){if(progressed)continuationMask|=8;ended=false;break;}
    if(!inside(r.bounds,scope)){if(progressed)continuationMask|=16;ended=false;break;}
    reading+=part;selected.push(n);
    if(exact(reading)){matches.push(Object.freeze(selected));ended=false;break;}
    if(!prefix(reading)){if(progressed)continuationMask|=32|detail(reading);else firstMask|=detail(reading);ended=false;break;}prefixStart=true;progressed=true;
   }
   if(progressed&&ended)continuationMask|=64;
  }
  const result=Object.freeze(matches);
  const code=!eligibleStart?'m4':!insideStart?'m5':!prefixStart?'m6':'m7',mask=code==='m6'?firstMask:code==='m7'?continuationMask:0;
  return result.length?result:refuse(code,result,mask?'n'+mask.toString(16).padStart(2,'0'):null);
 }catch{return refuse('m8');}
}

export function matchRecoveredPhysicalLineShows(rows,scope,original,options={}){
 if(typeof original!=='string'||original.length>300||normal(original).length<2){try{options.onRefusal?.('m9');}catch{}return null;}
 return matchBoundedNativeLineShows(rows,scope,original,options);
}

// Independent current text-item ownership supplies only the actual small raised
// or lowered literal's physical extent. Never broaden an ordinary text row.
const rawRect=r=>{
 const t=r?.transform,h=r?.height,w=r?.width;
 if(!Array.isArray(t)||t.length!==6||!t.every(Number.isFinite)||t[1]!==0||t[2]!==0||t[0]<=0||t[3]<=0||!Number.isFinite(h)||h<=0||!Number.isFinite(w)||w<=0)return null;
 const q=[t[4],t[5]-h*.22,t[4]+w,t[5]+h*.88];return rect(q)?q:null;
};
const selectedRawItems=(raw,indices,source)=>{
 if(!Array.isArray(raw)||!Array.isArray(indices)||!indices.length||indices.some((i,k)=>!Number.isSafeInteger(i)||i<0||i>=raw.length||k&&i<=indices[k-1]))return null;
 const items=indices.map(i=>raw[i]);if(items.some(r=>typeof r?.str!=='string')||normal(items.map(r=>r.str).join(''))!==normal(source))return null;
 return items;
};
const intersect=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>1e-6&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1e-6;
export function matchOwnedShiftedNativeLineShows(rows,scope,b,raw,indices){
 try{
 const items=selectedRawItems(raw,indices,b?.text);if(!items||!rect(scope)||!Number.isFinite(b.y)||!Number.isFinite(b.h)||b.h<=0)return null;
 const voiced=items.filter(r=>normal(r.str)),rects=voiced.map(rawRect);if(rects.some(q=>!q))return null;
 // Grouped line height can include the actual raised trademark itself.
 // Derive the base from the independently owned baseline raw items, not
 // the inflated aggregate height. A genuine same-row base is mandatory;
 // the exact independently owned raised mark need only be smaller than
 // that base, not satisfy an arbitrary size ratio.
 const baseRuns=voiced.filter(r=>Math.abs(r.transform[5]-b.y)<=.025),baseHeight=Math.max(0,...baseRuns.map(r=>r.height));
 if(!baseHeight)return null;
 const expanded=scope.slice(),extended=[];
 for(const [j,q] of rects.entries()){
  if(inside(q,scope))continue;
  const r=voiced[j];if(q[0]<scope[0]-.25||q[2]>scope[2]+.25||r.height>=baseHeight||Math.abs(r.transform[5]-b.y)<=.025||Math.abs(r.transform[5]-b.y)>baseHeight*.65||! /^(?:[0-9]+|[®™°*†‡])$/u.test(normal(r.str)))return null;
  expanded[1]=Math.min(expanded[1],q[1]);expanded[3]=Math.max(expanded[3],q[3]);extended.push({r,q});
 }
 if(!extended.length)return null;
 // Neighboring full-height ascender/descender envelopes can cross this
 // new thin edge. Do not infer a second source owner from such geometry:
 // only the independent exact shifted item may claim a SHOW, and the
 // existing downstream protected-neighbor/raster checks remain mandatory.
 const owned=new Set(indices);
 if(raw.some((r,i)=>!owned.has(i)&&typeof r?.str==='string'&&normal(r.str)&&rawRect(r)&&extended.some(e=>normal(e.r.str)===normal(r.str)&&intersect(e.q,rawRect(r))||inside(e.q,rawRect(r))&&inside(rawRect(r),e.q))))return null;
 const matches=matchBoundedNativeLineShows(rows,expanded,b.text,{microIdentity:true});if(matches?.length!==1)return null;
 // Every newly admitted SHOW must be the corresponding small raw literal,
 // not a foreign run that merely happens to fit the expanded rectangle.
 for(const n of matches[0]){const show=rows[n];if(inside(show.bounds,scope))continue;
  const witnesses=extended.filter(({r,q})=>normal(r.str)===normal(show.text)&&inside(show.bounds,q)&&(inside(q,show.bounds)||r.str!==r.str.trimEnd()&&inside([q[0],q[1],show.bounds[2],q[3]],show.bounds)));
  if(witnesses.length!==1)return null;
 }
 return {scope:expanded,matches};
 }catch{return null;}
}
// An intact, single actual raw item sometimes merges differently sized
// authored SHOW runs aligned to the same top edge. Its reported raw height
// belongs to the first run. The complete exact ordered raw text, exact
// horizontal owner endpoints and authored top anchor determine the actual
// lower extent; no blanket vertical tolerance, foreign raw item, or loose
// text matching can enlarge the scope. Ordinary source only.
export function matchOwnedAlignedMixedRunShows(rows,scope,b,raw,indices){
 try{
  const items=selectedRawItems(raw,indices,b?.text);
  if(!items||items.length!==1||!rect(scope)||!Array.isArray(rows)||rows.length>6000)return null;
  const owner=rawRect(items[0]),identity=compileNativeMicroUnitIdentity(b.text);
  if(!owner||!identity||!inside(owner,scope)||!inside(scope,owner))return null;
  const matches=[];
  for(const [start,first] of rows.entries()){
   if(!first?.eligible||!rect(first.bounds)||typeof first.text!=='string'||!normal(first.text)||Math.abs(first.bounds[0]-owner[0])>.025||!inside(first.bounds,scope))continue;
   const selected=[];let text='',prior=null,expanded=scope.slice();
   for(let i=start;i<rows.length;i++){
    const r=rows[i];if(typeof r?.text!=='string')break;if(!normal(r.text))continue;
    const q=r.bounds;if(!r.eligible||!rect(q)||q[0]<owner[0]-.025||q[2]>owner[2]+.025||Math.abs(q[3]-owner[3])>.025||prior&&q[0]<prior[2]-.025)break;
    selected.push(i);text+=r.text;expanded[1]=Math.min(expanded[1],q[1]);prior=q;
    if(identity.exact(text)){
     if(selected.length>1&&expanded[1]<scope[1]&&Math.abs(q[2]-owner[2])<=.025)matches.push({scope:expanded,matches:[selected]});
     break;
    }
    if(!identity.prefix(normal(text)))break;
   }
  }
  if(matches.length!==1)return null;const candidate=matches[0],extension=[scope[0],candidate.scope[1],scope[2],scope[1]];
  // The extension is an actual measured SHOW region, and must be clear of
  // every independently present foreign printed raw item.
  if(raw.some((r,i)=>i!==indices[0]&&typeof r?.str==='string'&&normal(r.str)&&(!rawRect(r)||intersect(rawRect(r),extension))))return null;
  const exact=matchBoundedNativeLineShows(rows,candidate.scope,b.text,{microIdentity:true});
  return exact?.length===1&&JSON.stringify(exact)===JSON.stringify(candidate.matches)?candidate:null;
 }catch{return null;}
}
// PDF text extraction may merge small caps and lowered formula digits into
// an independently owned raw item and report just the first run's height.
// Reconstruct only the uniquely ordered complete SHOW sequence, partitioned
// by the exact current raw items and their actual horizontal boundaries.
// The ordinary caller still proves actual backing, glyphs and protected ink.
export function matchOwnedMixedBaselineLineShows(rows,scope,b,raw,indices){
 try{
  const items=selectedRawItems(raw,indices,b?.text)?.filter(r=>normal(r.str));
  if(!items?.length||!rect(scope)||!Array.isArray(rows)||rows.length>6000||!Number.isFinite(b.y)||!Number.isFinite(b.h))return null;
  const rs=items.map(rawRect),identity=compileNativeMicroUnitIdentity(b.text);if(rs.some(q=>!q)||!identity)return null;
  const eq=(a,b)=>Math.abs(a-b)<=.025,tot=normal(b.text),owned=new Set(indices),candidates=[];
  if(!eq(rs[0][0],scope[0])||!eq(rs.at(-1)[2],scope[2]))return null;
  for(let start=0;start<rows.length;start++){
   const first=rows[start];if(!first?.eligible||!rect(first.bounds)||!eq(first.bounds[0],rs[0][0])||!normal(first.text??''))continue;
   let j=0,part='',prior=null,whole='',selected=[],expanded=scope.slice(),added=[];
   for(let i=start;i<rows.length&&j<items.length;i++){
    const r=rows[i];if(typeof r?.text!=='string')break;const t=normal(r.text);if(!t)continue;
    const q=r.bounds,o=rs[j],rawItem=items[j],expected=normal(rawItem.str);
    if(!r.eligible||!rect(q)||q[0]<o[0]-.025||q[2]>o[2]+.025||prior&&(q[0]<=prior[0]||q[2]<=prior[2])||!part&&!eq(q[0],o[0])||!expected.startsWith(part+t))break;
    const height=(q[3]-q[1])/1.1,baseline=q[1]+height*.22,base=rawItem.transform[5];
    // Same actual baseline covers ordinary/small-cap runs. A narrower
    // lowered formula digit is allowed only within its exact raw spelling.
    const lowered=/^[0-9]+$/u.test(t)&&height<rawItem.height*.8&&baseline<base&&base-baseline<rawItem.height*.65;
    if(!eq(baseline,base)&&!lowered)break;
    if(!inside(q,scope))added.push(q);
    expanded[1]=Math.min(expanded[1],q[1]);expanded[3]=Math.max(expanded[3],q[3]);selected.push(i);part+=t;whole+=t;prior=q;
    if(part===expected){if(!eq(q[2],o[2]))break;j++;part='';prior=null;if(j===items.length&&whole===tot&&identity.exact(whole)&&added.length)candidates.push({scope:expanded,matches:[selected],added});}
   }
  }
  if(candidates.length!==1)return null;const a=candidates[0];
  // A different independently owned raw glyph or duplicate matching SHOW
  // may never be absorbed into the selected omission. No pixel tolerance.
  if(raw.some((r,i)=>!owned.has(i)&&typeof r?.str==='string'&&normal(r.str)&&(!rawRect(r)||a.added.some(q=>intersect(rawRect(r),q)))))return null;
  const exact=matchBoundedNativeLineShows(rows,a.scope,b.text,{microIdentity:true});
  return exact?.length===1&&JSON.stringify(exact)===JSON.stringify(a.matches)?{scope:a.scope,matches:a.matches}:null;
 }catch{return null;}
}

// A displayed PDF fi ligature is not another source character when the
// complete independently selected raw physical line explicitly spells fi.
// Ordinary preview only: keep actual SHOW indices/ink unchanged.
export function matchOwnedNativeFiLigatureLineShows(rows,scope,b,raw,indices){
 try{
  const items=selectedRawItems(raw,indices,b?.text);if(!items||!rect(scope)||items.some(r=>!rawRect(r))||!b.text.includes('fi'))return null;
  const matches=matchBoundedNativeLineShows(rows,scope,b.text,{microIdentity:true,ligatureFi:true});if(matches?.length!==1)return null;
  const actual=matches[0].map(i=>rows[i].text).join('');if(!actual.includes('\uFB01')||normal(actual.replace(/\uFB01/gu,'fi'))!==normal(b.text)||normal(actual)===normal(b.text))return null;
  const chosen=new Set(indices),glyphs=matches[0].map(i=>rows[i]).filter(r=>r.text.includes('\uFB01'));
  if(glyphs.some(g=>!items.some(r=>r.str.includes('fi')&&inside(g.bounds,rawRect(r)))))return null;
  if(raw.some((r,i)=>!chosen.has(i)&&typeof r?.str==='string'&&normal(r.str)&&(!rawRect(r)||glyphs.some(g=>intersect(g.bounds,rawRect(r))))))return null;
  return {scope,matches};
 }catch{return null;}
}

// Counted-list anchor from actual glyph advance positions, not proportional
// font measurements of a style run that may include both quantity and SKU.
export function readOwnedCountedSkuGlyphAnchor(rows,scope,b,raw,indices,source,target){
 try{
 const pair=countedBomReadingPair(source,target,b);
 if(!pair||b.text!==source||!selectedRawItems(raw,indices,source))return null;
 let matches=matchBoundedNativeLineShows(rows,scope,source,{microIdentity:true});
 if(matches?.length!==1)matches=matchOwnedShiftedNativeLineShows(rows,scope,b,raw,indices)?.matches;
 if(matches?.length!==1)return null;
 const glyphs=matches[0].flatMap(i=>rows[i].glyphs??[]).filter(g=>typeof g.text==='string'&&normal(g.text));
 if(!glyphs.length||glyphs.some(g=>[...normal(g.text)].length!==1||!Number.isFinite(g.left)||!Number.isFinite(g.right)||g.right<g.left)||normal(glyphs.map(g=>g.text).join(''))!==normal(source))return null;
 const prefix=pair.sourcePrefix,n=[...normal(prefix)].length,sku=glyphs[n-1],tail=glyphs[n];
 if(!sku||!tail||tail.left<=sku.right||sku.right<=scope[0]||tail.left>=scope[2])return null;
 return {code:pair.code,prefix:pair.targetPrefix,description:pair.description,skuRight:sku.right,tailLeft:tail.left,expected:(sku.right+tail.left)/2};
 }catch{return null;}
}


// Exact native raw owner can independently prove a separated SKU/description
// item even when a raised registered glyph makes the whole SHOW matcher
// conservative. The existing raster blank-separator check is still required.
export function readOwnedCountedSkuRawBoundary(b,raw,indices,source,target){
 try{
  const pair=countedBomReadingPair(source,target,b),items=selectedRawItems(raw,indices,source);
  if(!pair||b.text!==source||!items)return null;
  const words=items.filter(r=>normal(r.str)),hits=words.flatMap((r,i)=>normal(r.str)===pair.code?[i]:[]);
  if(hits.length!==1)return null;const i=hits[0],sku=words[i],tail=words[i+1];
  if(!tail||normal(words.slice(0,i+1).map(r=>r.str).join(''))!==normal(pair.sourcePrefix))return null;
  const a=rawRect(sku),z=rawRect(tail);
  if(!a||!z||a[0]<b.x||z[2]>b.x+b.w+.25||a[2]>=z[0]||Math.abs(sku.transform[5]-b.y)>.025||Math.abs(tail.transform[5]-b.y)>.025)return null;
  return {code:pair.code,prefix:pair.targetPrefix,description:pair.description,skuRight:a[2],tailLeft:z[0],expected:(a[2]+z[0])/2};
 }catch{return null;}
}
// A trimmed portion is not painted. If the all-text-free plane differs
// because it removed a neighboring owner, only a *selected-current* local
// omission can prove the discarded band contains no selected source pixels.
export function countedBomSelectedTrimBandCurrent({band,selectedRect,current,readOriginal,readSelected}={}){
 try{
  if(!rect(band)||!rect(selectedRect)||![...band,...selectedRect].every(Number.isSafeInteger)||typeof current!=='function'||current()!==true||typeof readOriginal!=='function'||typeof readSelected!=='function')return false;
  const q=[Math.max(band[0],selectedRect[0]),Math.max(band[1],selectedRect[1]),Math.min(band[2],selectedRect[2]),Math.min(band[3],selectedRect[3])];
  if(!rect(q))return current()===true; // independently bounded complete selected crop
  const [x,y,r,b]=q,w=r-x,h=b-y,a=readOriginal(x,y,w,h),z=readSelected(x-selectedRect[0],y-selectedRect[1],w,h);
  return a?.length===w*h*4&&countedBomTrimmedBandUnchanged(a,z)&&current()===true;
 }catch{return false;}
}
// A top boundary may retreat below a foreign horizontal source mark only.
// The caller must independently prove the removed band contains no source
// glyph delta and the retained background is the existing exact white proof.
export function planCountedBomProtectedTop({left,right,top,bottom,baseline}={},blockers){
 try{if(![left,right,top,bottom,baseline].every(Number.isFinite)||left>=right||bottom>=baseline||baseline>=top||!Array.isArray(blockers)||blockers.some(q=>!rect(q)))return null;
  let next=top;for(const [l,b,r,t] of blockers){if(l>=right||r<=left||b>=top||t<=bottom)continue;
   if(b<=baseline||t<top)return null;next=Math.min(next,b);
  }return next>baseline?next:null;
 }catch{return null;}
}
// Same protected-edge rule in the opposite direction. A foreign next row
// may conservatively intersect the trailing margin without containing any
// of this owner's source ink. The caller must prove removed pixels unchanged.
export function planCountedBomProtectedBottom({left,right,top,bottom,baseline}={},blockers){
 try{if(![left,right,top,bottom,baseline].every(Number.isFinite)||left>=right||bottom>=baseline||baseline>=top||!Array.isArray(blockers)||blockers.some(q=>!rect(q)))return null;
  let next=bottom;for(const [l,b,r,t] of blockers){if(l>=right||r<=left||b>=top||t<=bottom)continue;
   if(t>=baseline||b>bottom)return null;next=Math.max(next,t);
  }return next<baseline?next:null;
 }catch{return null;}
}
export function countedBomTrimmedBandUnchanged(a,b){
 try{return ArrayBuffer.isView(a)&&ArrayBuffer.isView(b)&&a.length===b.length&&a.length>0&&a.length%4===0&&a.every((v,i)=>v===b[i]);}catch{return false;}
}

// A counted list is a typography cohort, not an atomic source owner. A
// foreign protected scope at one row must not strand independently safe
// siblings. Keep original row order and the full source neighbour geometry;
// the caller must prove every retained row's own ink, backing and host.
export async function collectIndependentCountedBomRows(group,planRow,current=()=>true,trimOverlap){
 if(!Array.isArray(group)||!group.length||group.length>200||typeof planRow!=='function')return [];
 const rows=[];
 for(const [i,row] of group.entries()){
  if(!current())return [];
  const plan=await planRow(row,i,group);
  if(plan)rows.push(plan);
 }
 if(!current())return [];
 // A target tile shared by two owners has no independent commit authority.
 const valid=rows.filter(r=>[r.X,r.Y,r.W,r.H].every(Number.isSafeInteger)&&r.X>=0&&r.Y>=0&&r.W>0&&r.H>0);
 const overlaps=(a,b)=>a.X<b.X+b.W&&b.X<a.X+a.W&&a.Y<b.Y+b.H&&b.Y<a.Y+a.H;
 if(typeof trimOverlap==='function'){
  // Only shrink a vertical margin proven empty from the same actual source
  // and background. Exact source/target fit gets rechecked after trimming.
  for(const [i,upper] of valid.entries())for(const lower of valid.slice(i+1)){
   if(!overlaps(upper,lower)||upper.Y>=lower.Y)continue;
   const excess=upper.Y+upper.H-lower.Y;
   if(excess>0&&excess<Math.min(upper.H,lower.H))trimOverlap(upper,lower,excess);
  }
 }
 return valid.filter((r,i)=>!valid.some((q,j)=>i!==j&&overlaps(r,q)));
}

// Select a uniform point size for the greatest genuinely fitting subset.
// An unfit row remains held rather than suppressing all verified siblings.
export function fitIndependentCountedBomRows(rows,measure){
 if(!Array.isArray(rows)||!rows.length||typeof measure!=='function'||rows.some(r=>!Number.isFinite(r.b?.h)||!Array.isArray(r.texts)))return null;
 let best=null;
 for(const size of geometryFitSizes(Math.min(...rows.map(r=>r.b.h)),{preferred:8.4,step:.2,absoluteGrid:false,coordinateExtent:Math.max(...rows.map(r=>Math.max(r.b.h,r.W||0,r.H||0)))})){
  const selected=[];
  for(const r of rows){const text=r.texts.find(t=>typeof t==='string'&&t.length>0&&measure(t,size,r));if(text)selected.push({row:r,text});}
  if(selected.length&&(best===null||selected.length>best.selected.length))best={size,selected};
  if(selected.length===rows.length)break;
 }
 return best;
}

// Use current raw ownership to protect every held sibling. Do not substitute
// a guessed baseline or ignore raised literal glyphs.
export function countedBomRawOwnerScope(raw,indices,source){
 try{const items=selectedRawItems(raw,indices,source);if(!items)return null;
 const shapes=items.filter(x=>normal(x.str)).map(rawRect);if(!shapes.length||shapes.some(x=>!x))return null;
 return [Math.min(...shapes.map(x=>x[0])),Math.min(...shapes.map(x=>x[1])),Math.max(...shapes.map(x=>x[2])),Math.max(...shapes.map(x=>x[3]))];
 }catch{return null;}
}
export function retainIndependentCountedBomOwners(plans,group,scopeFor,targetScopeFor,emptyOverlap){
 if(!Array.isArray(plans)||!Array.isArray(group))return [];
 let kept=plans.slice();
 for(let step=0;step<=group.length;step++){
  const owners=new Set(kept.map(p=>p.r.unit)),held=group.filter(row=>!owners.has(row.unit)).map(scopeFor);
  if(held.some(q=>!rect(q)))return [];
  const next=kept.filter(p=>{const q=targetScopeFor(p);return rect(q)&&!held.some(b=>intersect(q,b)&&!(typeof emptyOverlap==='function'&&emptyOverlap([Math.max(q[0],b[0]),Math.max(q[1],b[1]),Math.min(q[2],b[2]),Math.min(q[3],b[3])])===true));});
  if(next.length===kept.length)return next;
  kept=next;
 }
 return [];
}

// A partially committed native typography list is not permission to shrink
// the remaining equivalent printed items in the legacy box-fit renderer.
// Keep the same actual source product role and exact current reading for
// the independent natural painter. This is routing, not placement authority.
export function currentCountedBomSiblingNaturalRoute({group,unit,committed,reading,rawOwnerCurrent}={}){
 try{
  if(!Array.isArray(group)||!(committed instanceof Set)||committed.has(unit)||typeof rawOwnerCurrent!=='function'||rawOwnerCurrent()!==true||reading?.unit!==unit||reading.source!==unit.orig||reading.target!==unit.tr||reading.current?.()!==true)return false;
  const row=group.find(r=>r.unit===unit),pair=row&&countedBomReadingPair(unit.orig,unit.tr,row.box);
  if(!pair)return false;const role=normal(unit.orig.slice(pair.sourcePrefix.length));
  return !!role&&group.some(r=>{
   if(!committed.has(r.unit))return false;const p=countedBomReadingPair(r.unit.orig,r.unit.tr,r.box);
   return !!p&&normal(r.unit.orig.slice(p.sourcePrefix.length))===role;
  })&&reading.current()===true&&rawOwnerCurrent()===true;
 }catch{return false;}
}

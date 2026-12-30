// Exact physical line membership for a bounded actual transcript, never paint authority.
// An arbitrary per-line show count cannot describe fragmented PDF glyph operators.
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
const normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const inside=(a,b)=>rect(a)&&a[0]>=b[0]-.25&&a[1]>=b[1]-.25&&a[2]<=b[2]+.25&&a[3]<=b[3]+.25;
export function matchBoundedNativeLineShows(rows,scope,original,{microIdentity=false,ligatureFi=false,onRefusal}={}){
 const refuse=(code,value=null,detail=null)=>{try{onRefusal?.(code,detail);}catch{}return value;};
 try{
  if(!Array.isArray(rows)||rows.length<1||rows.length>6000||!rect(scope)||typeof original!=='string'||original.length>16000)return refuse('m1');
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
 if(!voiced.some(r=>r.transform[5]===b.y&&r.height>=b.h*.8))return null;
 const expanded=scope.slice(),extended=[];
 for(const [j,q] of rects.entries()){
  if(inside(q,scope))continue;
  const r=voiced[j];if(q[0]<scope[0]-.25||q[2]>scope[2]+.25||r.height>=b.h*.8||r.transform[5]===b.y||Math.abs(r.transform[5]-b.y)>b.h*.65||! /^(?:[0-9]+|[®™°*†‡])$/u.test(normal(r.str)))return null;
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
// Counted-list anchor from actual glyph advance positions, not proportional
// font measurements of a style run that may include both quantity and SKU.
export function readOwnedCountedSkuGlyphAnchor(rows,scope,b,raw,indices,source,target){
 try{
 const re=/^([•●]\s*\(\d+\)\s+)([A-Z][A-Z0-9-]*\d[A-Z0-9-]*)\s+(.+)$/u,s=source.match(re),t=target.match(re);
 if(!s||!t||s[1]!==t[1]||s[2]!==t[2]||!/\p{Script=Han}/u.test(t[3])||b.text!==source||!selectedRawItems(raw,indices,source))return null;
 let matches=matchBoundedNativeLineShows(rows,scope,source,{microIdentity:true});
 if(matches?.length!==1)matches=matchOwnedShiftedNativeLineShows(rows,scope,b,raw,indices)?.matches;
 if(matches?.length!==1)return null;
 const glyphs=matches[0].flatMap(i=>rows[i].glyphs??[]).filter(g=>typeof g.text==='string'&&normal(g.text));
 if(!glyphs.length||glyphs.some(g=>[...normal(g.text)].length!==1||!Number.isFinite(g.left)||!Number.isFinite(g.right)||g.right<g.left)||normal(glyphs.map(g=>g.text).join(''))!==normal(source))return null;
 const prefix=s[1]+s[2],n=[...normal(prefix)].length,sku=glyphs[n-1],tail=glyphs[n];
 if(!sku||!tail||tail.left<=sku.right||sku.right<=scope[0]||tail.left>=scope[2])return null;
 return {code:s[2],prefix,description:t[3],skuRight:sku.right,tailLeft:tail.left,expected:(sku.right+tail.left)/2};
 }catch{return null;}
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
export function countedBomTrimmedBandUnchanged(a,b){
 try{return ArrayBuffer.isView(a)&&ArrayBuffer.isView(b)&&a.length===b.length&&a.length>0&&a.length%4===0&&a.every((v,i)=>v===b[i]);}catch{return false;}
}

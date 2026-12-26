// Current whole-reading/source and pixel evidence, still no paint grant.
// A future separate worker/host carrier must independently prove raw PDF
// resources, selected transcript omission, exact complete target carrier and
// final Save bytes. Neither a screened draft nor these supplied frames prove
// that a real carrier was produced. No model, OCR, learning or I/O here.
import {committedContinuedParagraphReadingCurrent} from './source-semantic-group.mjs';
import {prepareNativeParagraphPhysicalSource,nativeParagraphPhysicalSourceCurrent,probeNativeParagraphFlow} from './native-paragraph-physical-source.mjs';
import {prepareReviewedSingletonEffectiveStyle,reviewedSingletonEffectiveStyleCurrent} from './native-reviewed-singleton-effective-style.mjs';
const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b),finite=n=>typeof n==='number'&&Number.isFinite(n);
const validBox=q=>Array.isArray(q)&&q.length===4&&q.every(finite)&&q[0]<q[2]&&q[1]<q[3];
const inBox=([l,t,r,b],x,y)=>x>=l&&x<r&&y>=t&&y<b;
const pair=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
const high=(p,k)=>Math.max(p[k],p[k+1],p[k+2]),low=(p,k)=>Math.min(p[k],p[k+1],p[k+2]);
const owned=new WeakMap();
// Register exact current committed reading+original body result. Do not copy
// the whole target into any member or persist the capability on disk.
export function bindNativeParagraphPhysicalReading({doc,reading,body,current}={}){
 try{
  if(typeof current!=='function'||current()!==true||!committedContinuedParagraphReadingCurrent(reading,doc)||!Array.isArray(body?.lines)||!Array.isArray(body.result)||!Array.isArray(body.unresolved)||
    body.lines.length!==body.result.length||body.lines.length!==body.unresolved.length)return null;
  const page=reading.members[0].page,section=doc.sections[page-1],members=reading.members.slice(),snapshot=JSON.stringify([body.lines,body.result,body.unresolved]);
  if(members.some(m=>m.page!==page||body.lines[m.ordinal]!==section.units[m.ordinal]?.text||body.result[m.ordinal]!==body.lines[m.ordinal]||body.unresolved[m.ordinal]!==true||section.units[m.ordinal]?.tr!==null))return null;
  const token=Object.freeze({sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}),live=()=>{
   try{return current()===true&&committedContinuedParagraphReadingCurrent(reading,doc)&&doc.sections[page-1]===section&&
    JSON.stringify([body.lines,body.result,body.unresolved])===snapshot&&members.every(m=>section.units[m.ordinal]?.tr===null);}
   catch{return false;}
  };
  owned.set(token,{doc,reading,body,live,valid:true});return nativeParagraphPhysicalReadingCurrent(token)?token:null;
 }catch{return null;}
}
export function nativeParagraphPhysicalReadingCurrent(token){
 const r=owned.get(token);if(!r||!r.valid)return false;
 try{return r.valid=r.live()===true;}catch{return r.valid=false;}
}
const candidates=new WeakMap();
// Actual doc source method can call this with its immutable original bytes
// and a real renderer measurement. The returned fit is a single whole
// target; layout lines are not semantic source/target member associations.
export async function prepareNativeParagraphRuntimeSource({token,doc,source,sourceSha,open,OPS,signal,measure}={}){
 try{
  const r=owned.get(token);if(signal?.aborted||r?.doc!==doc||!nativeParagraphPhysicalReadingCurrent(token)||typeof measure!=='function')return null;
  const plan=await prepareNativeParagraphPhysicalSource({source,sourceSha,doc:r.doc,group:r.reading.group,open,OPS,signal});
  if(!plan||!nativeParagraphPhysicalReadingCurrent(token)||!nativeParagraphPhysicalSourceCurrent(plan))return null;
  const flow=probeNativeParagraphFlow(plan,r.reading.text,measure);
  if(!flow||!nativeParagraphPhysicalReadingCurrent(token)||flow.lines.map(l=>l.text).join('')!==r.reading.text)return null;
  const candidate=Object.freeze({plan,flow,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
  candidates.set(candidate,{token,valid:true});return candidate;
 }catch{return null;}
}
export function nativeParagraphRuntimeSourceCurrent(candidate){
 const r=candidates.get(candidate);if(!r||!r.valid)return false;
 try{return r.valid=nativeParagraphPhysicalReadingCurrent(r.token)&&nativeParagraphPhysicalSourceCurrent(candidate.plan)&&
  candidate.flow.lines.map(l=>l.text).join('')===owned.get(r.token).reading.text;}
 catch{return r.valid=false;}
}
// Independently rendered evidence must never compare a frame to itself or
// reuse mutable pixel storage across roles/render modes/scales. Separate
// views on even disjoint parts of one backing buffer are not independent.
export function independentNativeParagraphFrames(frames){
 try{
  if(!Array.isArray(frames)||!frames.length||frames.length>16||new Set(frames).size!==frames.length)return false;
  const buffers=new Set();
  for(const frame of frames){
   const desc=frame&&Object.getOwnPropertyDescriptor(frame,'pixels'),p=desc&&Object.hasOwn(desc,'value')?desc.value:null;
   if(!(p instanceof Uint8ClampedArray)||Object.getPrototypeOf(p)!==Uint8ClampedArray.prototype||
     Object.hasOwn(p,'buffer')||!(p.buffer instanceof ArrayBuffer)||Object.getPrototypeOf(p.buffer)!==ArrayBuffer.prototype||p.buffer.resizable===true||buffers.has(p.buffer))return false;
   buffers.add(p.buffer);
  }
  return true;
 }catch{return false;}
}
// Strict independent frame comparison. Empty target slots must be exact
// empty flow strings, still show independently proved source ink removed,
// and clean→target must be identical. No relaxed neighboring pixel or
// alpha/color tolerance for empty slots, or source removal-only waiver for
// a populated slot. Full page outside and every protected mask unchanged.
function proveOwnedNativeRenderScale({original,clean,expected,candidate,scopes,protectedSource,used}={},minimum,sourceInks=null,onRefusal,maxPixels=2_000_000){
 const hold=(reason,detail)=>{try{onRefusal?.(reason,detail);}catch{}return null;};
 try{
  const frames=[original,clean,expected,candidate],a=original;
  if(!independentNativeParagraphFrames(frames)||!Number.isSafeInteger(a?.w)||!Number.isSafeInteger(a.h)||a.w<1||a.h<1||a.w*a.h>maxPixels||
    !Array.isArray(scopes)||scopes.length<minimum||scopes.length>24||!Array.isArray(used)||used.length!==scopes.length||used.some(v=>typeof v!=='boolean')||!used.some(Boolean)||!Array.isArray(protectedSource)||
    frames.some(f=>f?.w!==a.w||f.h!==a.h||!(f.pixels instanceof Uint8ClampedArray)||f.pixels.length!==a.w*a.h*4||typeof f.point!=='function'))return hold('frame-shape');
  const points=q=>[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]];
  const project=q=>{
   if(!validBox(q))throw Error('scope');
   const p=points(q).map(x=>a.point(...x));
   if(p.some(x=>!Array.isArray(x)||x.length!==2||!x.every(finite))||frames.some(f=>points(q).some((x,i)=>!exact(f.point(...x),p[i]))))throw Error('geometry');
   return [Math.floor(Math.min(...p.map(x=>x[0]))),Math.floor(Math.min(...p.map(x=>x[1]))),Math.ceil(Math.max(...p.map(x=>x[0]))),Math.ceil(Math.max(...p.map(x=>x[1])))];
  };
  const slots=scopes.map(project),protectedRegions=protectedSource.map(project);
  if(slots.some(q=>!validBox(q)||q[0]<0||q[1]<0||q[2]>a.w||q[3]>a.h)||protectedRegions.some(q=>!validBox(q))||
    slots.some((q,i)=>slots.some((r,j)=>i!==j&&Math.min(q[2],r[2])>Math.max(q[0],r[0])&&Math.min(q[3],r[3])>Math.max(q[1],r[1]))))return hold('scope-geometry');
  const inks=sourceInks===null?null:(Array.isArray(sourceInks)&&sourceInks.length===slots.length?sourceInks.map(s=>typeof s==='string'&&/^#[0-9a-f]{6}$/u.test(s)?[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)):null):null);
  if(sourceInks!==null&&(!inks||inks.some(v=>!v||Math.max(...v)>200||Math.min(...v)>127)))return hold('source-ink-identity');
  // Exact authenticated source ink on strictly white, not a tolerance for
  // arbitrary colored artwork. All RGB channels must agree on one alpha
  // after the only allowed integer rounding. At least 75% source ink is
  // needed for the dark/foreground count, stronger than black's old floor.
  const coverage=(p,k,ink)=>{
   const aa=ink.map((n,i)=>(255-p[k+i])/(255-n)),m=aa.reduce((a,b)=>a+b,0)/3;
   return m>0&&m<=1&&ink.every((n,i)=>Math.abs(p[k+i]-(255-(255-n)*m))<=1)?m:0;
  };
  const [o,c,e,f]=frames.map(v=>v.pixels),removed=slots.map(()=>0),added=slots.map(()=>0),omitted=slots.map(()=>0),written=slots.map(()=>0);
  const exteriorHold=()=>{
    // Same strict rejection. Only on an actual exterior failure, classify
    // all already-rendered pair deltas without coordinates or pixel bytes.
    if(typeof onRefusal==='function'){
     const pairs=[['source',o,c],['target',c,e],['carrier',e,f]],detail={};
     for(const [name,left,right] of pairs){
      let exterior=0,protectedPixels=0,maxDistance=0;
      for(let j=0;j<left.length;j+=4){
       if(pair(left,right,j))continue;const px=j/4%a.w,py=Math.floor(j/4/a.w);
       if(protectedRegions.some(q=>inBox(q,px,py)))protectedPixels++;
       if(slots.some(q=>inBox(q,px,py)))continue;
       exterior++;
       const nearest=Math.min(...slots.map(([l,t,r,b])=>Math.max(0,l-px,px-r+1,t-py,py-b+1)));
       maxDistance=Math.max(maxDistance,nearest);
      }
      detail[name]={exterior,protectedPixels,maxDistance};
     }
     const failed=Object.keys(detail).filter(name=>detail[name].exterior>0);
     return hold('exterior-'+(failed.length===1?failed[0]:'multiple'),detail);
    }
    return hold('exterior-delta');
  };
  for(let k=0;k<o.length;k+=4){
   // Explicit rendered target independently equals actual candidate,
   // including bytes that neither proof intended to modify.
   if(frames.some(v=>v.pixels[k+3]!==255))return hold('alpha');
   if(!pair(e,f,k)){const x=k/4%a.w,y=Math.floor(k/4/a.w);return slots.some(q=>inBox(q,x,y))?hold('visible-carrier-delta'):exteriorHold();}
   const oc=!pair(o,c,k),ce=!pair(c,e,k),of=!pair(o,f,k);if(!oc&&!ce&&!of)continue;
   const x=k/4%a.w,y=Math.floor(k/4/a.w),owner=slots.findIndex(q=>inBox(q,x,y));
   if(owner<0)return exteriorHold();
   if(protectedRegions.some(q=>inBox(q,x,y)))return hold('protected-delta');
   if(oc){
    if(inks){const a=coverage(o,k,inks[owner]);if(!a)return hold('source-ink-mixture');if(low(c,k)!==255)return hold('source-clean-nonwhite');omitted[owner]++;if(a>=.75)removed[owner]++;}
    else {if(high(o,k)-low(o,k)>2||high(c,k)-low(c,k)>2||low(c,k)<244||[0,1,2].some(j=>o[k+j]>c[k+j]))return hold('source-neutral-ink');
    omitted[owner]++;if(high(o,k)<128)removed[owner]++;}
   }
   if(ce){
    if(inks){const a=coverage(e,k,inks[owner]);if(!used[owner])return hold('unused-target-slot');if(!a)return hold('target-ink-mixture');if(low(c,k)!==255)return hold('target-clean-nonwhite');written[owner]++;if(a>=.75)added[owner]++;}
    else {if(!used[owner]||high(c,k)-low(c,k)>2||low(c,k)<244||high(e,k)-low(e,k)>2||[0,1,2].some(j=>c[k+j]<e[k+j]))return hold('target-neutral-ink');
    written[owner]++;if(high(e,k)<128)added[owner]++;}
   }
  }
  if(slots.some((_,i)=>removed[i]<8))return hold('source-dark-count');
  if(slots.some((_,i)=>omitted[i]<20))return hold('source-changed-count');
  if(slots.some((_,i)=>used[i]&&added[i]<8))return hold('target-dark-count');
  if(slots.some((_,i)=>used[i]&&written[i]<20))return hold('target-changed-count');
  if(slots.some((_,i)=>!used[i]&&(added[i]!==0||written[i]!==0)))return hold('unused-target-delta');
  return {removed,added,omitted,written,unused:used.filter(v=>!v).length,exteriorChanged:0,protectedChanged:0};
 }catch(e){return hold(['scope','geometry'].includes(e?.message)?'scope-'+e.message:'pixel-exception');}
}
// Existing paragraph gate retains a minimum of two physical scopes.
export function proveNativeParagraphRenderScale(input){return proveOwnedNativeRenderScale(input,2);}
// Independently bound single-member reviewed native roles may have one
// source line. All the same pixel thresholds and independence apply.
export function proveNativeLogicalRoleRenderScale(input){return proveOwnedNativeRenderScale(input,1);}
export function proveNativeLogicalRoleSourceInkRenderScale(input,sourceInks,onRefusal){if(!Array.isArray(sourceInks)){try{onRefusal?.('source-ink-identity');}catch{}return null;}return proveOwnedNativeRenderScale(input,1,sourceInks,onRefusal);}
// Both default and outline, at both original physical scales, remain
// mandatory. These are supplied-frame diagnostics, never a worker receipt.
export function proveNativeParagraphRuntimePixels(candidate,witness){
 try{
  if(!nativeParagraphRuntimeSourceCurrent(candidate)||!Array.isArray(witness)||witness.length!==4||
    !independentNativeParagraphFrames(witness.flatMap(r=>[r?.original,r?.clean,r?.expected,r?.candidate])))return null;
  const wanted=[['default',1],['default',1.5],['outline',1],['outline',1.5]],used=candidate.flow.lines.map(l=>l.text.length>0);
  if(candidate.flow.lines.some(l=>l.text.length>0&&!l.text.trim()))return null;
  const rows=witness.map((r,i)=>{
   if(r.mode!==wanted[i][0]||r.scale!==wanted[i][1])return null;
   const proof=proveNativeParagraphRenderScale({...r,scopes:candidate.plan.scopes,protectedSource:candidate.plan.protectedSource,used});
   return proof?{mode:r.mode,scale:r.scale,...proof}:null;
  });
  if(rows.some(r=>!r)||!nativeParagraphRuntimeSourceCurrent(candidate))return null;
  return {rows,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'};
 }catch{return null;}
}

// Exact committed reviewed singleton target custody. This is a separate
// candidate recipe; neither an ordinary row nor a source-only reading may
// be treated as primary native translation or a Save admission.
const singletonInputs=new WeakMap();
export async function prepareReviewedSingletonCarrierInput({token,doc,source,sourceSha,open,OPS,signal}={}){
 try{
  const r=owned.get(token);if(r?.doc!==doc||r.reading.group.role!=='native-reviewed-singleton'||r.reading.reviewedWholeParagraph!==true||signal?.aborted||!nativeParagraphPhysicalReadingCurrent(token))return null;
  const plan=await prepareNativeParagraphPhysicalSource({source,sourceSha,doc,group:r.reading.group,open,OPS,signal});
  if(!plan||!nativeParagraphPhysicalReadingCurrent(token)||!nativeParagraphPhysicalSourceCurrent(plan))return null;
  const style=await prepareReviewedSingletonEffectiveStyle({source,plan,open,OPS,signal});
  if(!style||!nativeParagraphPhysicalReadingCurrent(token)||!reviewedSingletonEffectiveStyleCurrent(style))return null;
  const input=Object.freeze({plan,style,target:r.reading.text,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
  singletonInputs.set(input,{token,source,valid:true});
  return reviewedSingletonCarrierInputCurrent(input,source)?input:null;
 }catch{return null;}
}
export function reviewedSingletonCarrierInputCurrent(input,source){
 const r=singletonInputs.get(input);if(!r||!r.valid||source!==r.source)return false;
 try{return r.valid=nativeParagraphPhysicalReadingCurrent(r.token)&&nativeParagraphPhysicalSourceCurrent(input.plan)&&reviewedSingletonEffectiveStyleCurrent(input.style)&&input.target===owned.get(r.token).reading.text;}
 catch{return r.valid=false;}
}
// Keep the exact local source ref with its private reading proof; a
// caller cannot substitute same-hash bytes or create a new target.
export function reviewedSingletonCarrierSource(input){
 const r=singletonInputs.get(input);return r&&reviewedSingletonCarrierInputCurrent(input,r.source)?r.source:null;
}
// Separate diagnostic high-resolution oracle for reviewed singleton roles.
// Identical strict alpha/source/target/protected/exterior checks and floors;
// five-scale normal worker dimensions, not the existing dual-scale cap.
export function proveReviewedSingletonRenderScale(input,scale,onRefusal){
 if(![1,1.8,2.7,4,5].includes(scale)||input?.original?.w>4096||input?.original?.h>4096)return null;
 return proveOwnedNativeRenderScale(input,1,Array.isArray(input?.scopes)?input.scopes.map(()=> '#000000'):null,onRefusal,13_000_000);
}

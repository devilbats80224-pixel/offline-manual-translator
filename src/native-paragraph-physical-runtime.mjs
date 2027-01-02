import {reviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
// Current whole-reading/source and pixel evidence, still no paint grant.
// A future separate worker/host carrier must independently prove raw PDF
// resources, selected transcript omission, exact complete target carrier and
// final Save bytes. Neither a screened draft nor these supplied frames prove
// that a real carrier was produced. No model, OCR, learning or I/O here.
import {committedContinuedParagraphReadingCurrent,currentApprovedCommittedParagraphReading,reviewedNativeCompleteGroupTarget} from './source-semantic-group.mjs';
import {prepareNativeParagraphPhysicalSource,nativeParagraphPhysicalSourceCurrent,probeNativeParagraphFlow,fastExactPhysicalSourceBytesEqual,prepareReviewedCompleteGroupEmphasis,reviewedCompleteGroupEmphasisCurrent,prepareReviewedCompleteGroupSourceWire} from './native-paragraph-physical-source.mjs';
import {prepareReviewedSingletonEffectiveStyle,reviewedSingletonEffectiveStyleCurrent} from './native-reviewed-singleton-effective-style.mjs';
import {prepareReviewedNativeSingletonJointSourceOmission,prepareAdaptiveReviewedCompleteGroupSourceOmission} from './pdf-native-scoped-omission.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {proveNativeOriginalResourcePreservation} from './native-original-resource-preservation.mjs';
import {reviewedSingletonWireRequest,reviewedSingletonWireRawSHA} from './native-reviewed-singleton-wire.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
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
// Reuse the committed whole-reading lease without converting its native
// members into independent translations. This is a read-only current source
// intent; the adaptive source rebind and actual carrier still prove pixels.
export function readReviewedNativeParagraphAdaptiveOwner(token,doc){
 try{
  const r=owned.get(token),reading=r?.reading;
  if(r?.doc!==doc||!nativeParagraphPhysicalReadingCurrent(token)||reading?.group?.sourceProvenance!=='native-item-bound')return null;
  const page=reading.members[0]?.page,approval=currentApprovedCommittedParagraphReading(reading,doc,page),role=reading.group.role,complete=role==='native-reviewed-complete-reading'?reviewedNativeCompleteGroupTarget(reading.group,doc):null;
  const approvedRole=role==='native-continued-paragraph'&&approval?.priorReviewedParagraphRole==='reviewed-native-paragraph-v1'?'reviewed-native-paragraph-v1':
   role==='native-reviewed-complete-reading'&&approval&&complete?.current()&&complete.text===approval.text&&!complete.joinedNativeAliasRole?'native-reviewed-complete-reading':null;
  const ordinals=reading.members.map(m=>m.ordinal);
  if(!approvedRole||!approval?.current()||ordinals.length<1||ordinals.length===1&&(approvedRole!=='native-reviewed-complete-reading'||complete?.singleMemberMainRole!=='closed-paragraph-v1')||ordinals.length>4||ordinals.some((n,i)=>!Number.isSafeInteger(n)||n<0||reading.members[i].page!==page||i&&n!==ordinals[i-1]+1)||!exact(approval.ordinals,ordinals)||approval.source!==reading.source||approval.text!==reading.text||!nativeParagraphPhysicalReadingCurrent(token))return null;
  const source=approval.source,target=approval.text,sourceSHA=boundedSourceSHA256(source),targetSHA=boundedSourceSHA256(target);
  if(!sourceSHA||!targetSHA)return null;
  let valid=true;const current=()=>{try{return valid=valid&&nativeParagraphPhysicalReadingCurrent(token)&&approval.current()===true&&nativeParagraphPhysicalReadingCurrent(token)&&reading.source===source&&reading.text===target;}catch{return valid=false;}};
  const prepareCompleteRawOmission=approvedRole?args=>current()&&args?.sourceSha===doc.fileDigest&&args.pageNumber===page&&typeof args.current==='function'?prepareAdaptiveReviewedCompleteGroupSourceOmission({...args,doc,group:reading.group,...(approvedRole==='reviewed-native-paragraph-v1'?{reading,marks:args.marks??[]}:{marks:undefined}),current:()=>current()&&args.current()===true&&current()}):null:undefined;
  return current()?Object.freeze({role:approvedRole,page,ordinals:Object.freeze(ordinals),source,target,sourceSHA,targetSHA,current,...(prepareCompleteRawOmission?{prepareCompleteRawOmission}:{}),sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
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
function proveOwnedNativeRenderScale({original,clean,expected,candidate,scopes,protectedSource,used}={},minimum,sourceInks=null,onRefusal,maxPixels=2_000_000,compositor=null,newTargetScopes=null,projectedDisjointInk=false,backgrounds=null){
 const hold=(reason,detail)=>{try{onRefusal?.(reason,detail);}catch{}return null;};
 try{
  const frames=[original,clean,expected,candidate,...(compositor?[compositor.visible,compositor.mask]:[])],a=original;
  if(compositor&&frames.some(f=>{const d=f&&Object.getOwnPropertyDescriptor(f,'pixels');return !d||!Object.hasOwn(d,'value')||!reviewedFixedBytes(d.value,true);}))return hold('frame-fixed-bytes');
  if(!independentNativeParagraphFrames(frames)||!Number.isSafeInteger(a?.w)||!Number.isSafeInteger(a.h)||a.w<1||a.h<1||!Number.isSafeInteger(a.w*a.h*4)||
    !Array.isArray(scopes)||scopes.length<minimum||newTargetScopes!==null&&(!compositor||!Array.isArray(newTargetScopes)||!newTargetScopes.length)||!Array.isArray(used)||used.length!==(newTargetScopes??scopes).length||used.some(v=>typeof v!=='boolean')||!used.some(Boolean)||!Array.isArray(protectedSource)||
    frames.some(f=>f?.w!==a.w||f.h!==a.h||!(f.pixels instanceof Uint8ClampedArray)||f.pixels.length!==a.w*a.h*4||typeof f.point!=='function'))return hold('frame-shape');
  const points=q=>[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]];
  const project=q=>{
   if(!validBox(q))throw Error('scope');
   const p=points(q).map(x=>a.point(...x));
   if(p.some(x=>!Array.isArray(x)||x.length!==2||!x.every(finite))||frames.some(f=>points(q).some((x,i)=>!exact(f.point(...x),p[i]))))throw Error('geometry');
   return [Math.floor(Math.min(...p.map(x=>x[0]))),Math.floor(Math.min(...p.map(x=>x[1]))),Math.ceil(Math.max(...p.map(x=>x[0]))),Math.ceil(Math.max(...p.map(x=>x[1])))];
  };
  const slots=scopes.map(project),targetSlots=newTargetScopes?newTargetScopes.map(project):slots,protectedRegions=protectedSource.map(project);
  const intersects=(q,r)=>Math.min(q[2],r[2])>Math.max(q[0],r[0])&&Math.min(q[3],r[3])>Math.max(q[1],r[1]),intersecting=rows=>rows.some((q,i)=>rows.some((r,j)=>i!==j&&intersects(q,r)));
  const invalid=rows=>rows.some(q=>!validBox(q)||q[0]<0||q[1]<0||q[2]>a.w||q[3]>a.h);
  if(invalid(slots)||targetSlots!==slots&&invalid(targetSlots)||protectedRegions.some(q=>!validBox(q)))return hold('scope-geometry');
  // Fractional adjacent source/target PDF rectangles can share a
  // conservative projected pixel. Actual modified pixels still need one
  // and only one owner; real PDF scope overlaps are never admitted.
  if(projectedDisjointInk){
   if(!compositor||!newTargetScopes||intersecting(scopes)||intersecting(newTargetScopes))return hold('scope-geometry');
  }else if(intersecting(slots)||targetSlots!==slots&&intersecting(targetSlots))return hold('scope-geometry');
  const inks=sourceInks===null?null:(Array.isArray(sourceInks)&&sourceInks.length===slots.length?sourceInks.map(s=>typeof s==='string'&&/^#[0-9a-f]{6}$/u.test(s)?[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)):null):null);
  const parseBackground=(a,n)=>Array.isArray(a)&&a.length===n?a.map(v=>typeof v==='string'&&/^#[0-9a-f]{6}$/u.test(v)?[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)):null):null,
   sourceBg=backgrounds?parseBackground(backgrounds.source,slots.length):null,targetBg=backgrounds?parseBackground(backgrounds.target,targetSlots.length):null,rawMask=backgrounds!==null;
  if(rawMask&&(!compositor||!sourceBg||!targetBg||sourceBg.some(v=>!v)||targetBg.some(v=>!v)))return hold('source-background-identity');
  if(sourceInks!==null&&(!inks||inks.some((v,i)=>!v||(!rawMask&&v.every(c=>c===255))||(rawMask&&v.every((c,j)=>c===sourceBg[i][j])))))return hold('source-ink-identity');
  const backgroundEqual=(p,k,bg)=>bg.every((v,i)=>p[k+i]===v);
  const backgroundCoverage=(p,k,ink,bg)=>{
   const ratios=[];for(let j=0;j<3;j++){const n=ink[j]-bg[j],v=p[k+j];if(v<Math.min(ink[j],bg[j])||v>Math.max(ink[j],bg[j]))return 0;if(n===0){if(v!==bg[j])return 0;}else ratios.push((v-bg[j])/n);}
   const a=ratios.reduce((x,y)=>x+y,0)/ratios.length;return a>0&&a<=1&&ink.every((v,j)=>Math.abs(p[k+j]-(bg[j]+(v-bg[j])*a))<=1)?a:0;
  };
  // Exact authenticated source ink on strictly white, not a tolerance for
  // arbitrary colored artwork. All RGB channels must agree on one alpha
  // after the only allowed integer rounding. Strong-ink counts remain diagnostic;
  // complete actual nonzero source and target changes are the acceptance.
  const coverage=(p,k,ink)=>{
   return backgroundCoverage(p,k,ink,[255,255,255]);
  };
  const [o,c,e,f,v,m]=frames.map(v=>v.pixels),removed=slots.map(()=>0),added=targetSlots.map(()=>0),omitted=slots.map(()=>0),written=targetSlots.map(()=>0);
  const exteriorHold=()=>{
    // Same strict rejection. Only on an actual exterior failure, classify
    // all already-rendered pair deltas without coordinates or pixel bytes.
    if(typeof onRefusal==='function'){
     const pairs=[['source',o,c],['target',c,e],['carrier',e,f]],detail={};
     for(const [name,left,right] of pairs){
      const ownSlots=name==='source'?slots:targetSlots;let exterior=0,protectedPixels=0,maxDistance=0;
      for(let j=0;j<left.length;j+=4){
       if(pair(left,right,j))continue;const px=j/4%a.w,py=Math.floor(j/4/a.w);
       if(protectedRegions.some(q=>inBox(q,px,py)))protectedPixels++;
       if(ownSlots.some(q=>inBox(q,px,py)))continue;
       exterior++;
       const nearest=Math.min(...ownSlots.map(([l,t,r,b])=>Math.max(0,l-px,px-r+1,t-py,py-b+1)));
       maxDistance=Math.max(maxDistance,nearest);
      }
      detail[name]={exterior,protectedPixels,maxDistance};
     }
     const failed=Object.keys(detail).filter(name=>detail[name].exterior>0);
     return hold('exterior-'+(failed.length===1?failed[0]:'multiple'),detail);
    }
    return hold('exterior-delta');
  };
  // Only independently captured, aligned fixed RGBA views may use this
  // exact equality shortcut. The four words agree (including alpha==255);
  // every changed or nonopaque pixel still takes the original scalar path,
  // with its original ordered rejection reason and detailed exterior audit.
  const typed=Object.getPrototypeOf(Uint8Array.prototype),getOffset=Object.getOwnPropertyDescriptor(typed,'byteOffset').get,getLength=Object.getOwnPropertyDescriptor(typed,'byteLength').get;
  const wordViews=independentNativeParagraphFrames(frames)&&frames.map(f=>f.pixels).every((v,i)=>Object.getOwnPropertyDescriptor(frames[i],'pixels')?.value===v&&!['length','byteLength','byteOffset','buffer'].some(k=>Object.hasOwn(v,k))&&getOffset.call(v)%4===0&&getLength.call(v)===o.length)?frames.map(f=>f.pixels).map(v=>new Uint32Array(v.buffer,getOffset.call(v),getLength.call(v)/4)):null;
  const alphaMask=new Uint32Array(Uint8Array.of(0,0,0,255).buffer)[0], [ow,cw,ew,fw,vw,mw]=wordViews??[];
  for(let k=0;k<o.length;k+=4){
   if(wordViews){const i=k/4,x=ow[i];if(((x&alphaMask)>>>0)===alphaMask&&x===cw[i]&&x===ew[i]&&x===fw[i]&&(!compositor||x===vw[i]&&x===mw[i]))continue;}

   // Explicit rendered target independently equals actual candidate,
   // including bytes that neither proof intended to modify.
   if(frames.some(v=>v.pixels[k+3]!==255))return hold('alpha');
   if(!pair(e,f,k)){const x=k/4%a.w,y=Math.floor(k/4/a.w);return targetSlots.some(q=>inBox(q,x,y))?hold('visible-carrier-delta'):exteriorHold();}
   const oc=!pair(o,c,k),ce=!pair(c,e,k),of=!pair(o,f,k);
   // Separate independently constructed raw authored RGB+SMask witness
   // and black same-alpha mask: actual pixels must equal both visible and
   // independent color output; mask and color change sets are identical.
   if(compositor&&(!pair(v,f,k)||(rawMask?(m[k]!==255||m[k+1]!==255||m[k+2]!==255):!pair(c,m,k))!==ce))return hold('authored-compositor-delta');
   if(!oc&&!ce&&!of)continue;
   const x=k/4%a.w,y=Math.floor(k/4/a.w),owner=slots.findIndex(q=>inBox(q,x,y)),targetOwner=targetSlots===slots?owner:targetSlots.findIndex(q=>inBox(q,x,y));
   if(projectedDisjointInk&&(oc&&slots.some((q,i)=>i!==owner&&inBox(q,x,y))||ce&&targetSlots.some((q,i)=>i!==targetOwner&&inBox(q,x,y))))return hold('scope-overlap-ink');
   if(oc&&owner<0||ce&&targetOwner<0||!oc&&!ce&&owner<0&&targetOwner<0)return exteriorHold();
   if(protectedRegions.some(q=>inBox(q,x,y)))return hold('protected-delta');
   if(oc){
    if(inks){const a=rawMask?backgroundCoverage(o,k,inks[owner],sourceBg[owner]):coverage(o,k,inks[owner]);if(!a)return hold('source-ink-mixture');if(rawMask?!backgroundEqual(c,k,sourceBg[owner]):low(c,k)!==255)return hold('source-clean-nonwhite');omitted[owner]++;if(a>=.75)removed[owner]++;}
    else {if(high(o,k)-low(o,k)>2||high(c,k)-low(c,k)>2||low(c,k)<244||[0,1,2].some(j=>o[k+j]>c[k+j]))return hold('source-neutral-ink');
    omitted[owner]++;if(high(o,k)<128)removed[owner]++;}
   }
   if(ce){
    if(newTargetScopes&&owner<0&&(rawMask?!backgroundEqual(o,k,targetBg[targetOwner]):low(o,k)!==255))return hold('target-original-nonwhite');
    if(inks){if(!used[targetOwner])return hold('unused-target-slot');
     if(compositor){
      if(m[k]!==m[k+1]||m[k]!==m[k+2]||m[k]===255)return hold('authored-mask-coverage');
      // The independently rendered black mask is the alpha coverage, not a
      // dark-pixel popularity test. Every actual color channel must be
      // physically possible at this alpha over the authenticated background
      // for some legal RGB ink. Integer compositing may round by one.
      const alpha=(255-m[k])/255,bg=rawMask?targetBg[targetOwner]:[255,255,255];
      if(bg.some((b,j)=>e[k+j]<Math.floor(b*(1-alpha))||e[k+j]>Math.ceil(b*(1-alpha)+255*alpha)))return hold('authored-mask-color-impossible');
      if(rawMask?!backgroundEqual(c,k,targetBg[targetOwner]):low(c,k)!==255)return hold('target-clean-nonwhite');
      written[targetOwner]++;if(m[k]<=63)added[targetOwner]++;
     }else{const a=coverage(e,k,inks[targetOwner]);if(!a)return hold('target-ink-mixture');if(low(c,k)!==255)return hold('target-clean-nonwhite');written[targetOwner]++;if(a>=.75)added[targetOwner]++;}
    }
    else {if(!used[targetOwner]||high(c,k)-low(c,k)>2||low(c,k)<244||high(e,k)-low(e,k)>2||[0,1,2].some(j=>c[k+j]<e[k+j]))return hold('target-neutral-ink');
    written[targetOwner]++;if(high(e,k)<128)added[targetOwner]++;}
   }
  }
  if(slots.some((_,i)=>omitted[i]===0))return hold('source-changed-count');
  if(targetSlots.some((_,i)=>used[i]&&written[i]===0))return hold('target-changed-count');
  if(targetSlots.some((_,i)=>!used[i]&&(added[i]!==0||written[i]!==0)))return hold('unused-target-delta');
  return {removed,added,omitted,written,unused:used.filter(v=>!v).length,exteriorChanged:0,protectedChanged:0};
 }catch(e){return hold(['scope','geometry'].includes(e?.message)?'scope-'+e.message:'pixel-exception');}
}
// Existing paragraph gate retains a minimum of two physical scopes.
export function proveNativeParagraphRenderScale(input){return proveOwnedNativeRenderScale(input,2);}
// Independently bound single-member reviewed native roles may have one
// source line. The same actual source ink, geometry and independent target checks apply.
export function proveNativeLogicalRoleRenderScale(input){return proveOwnedNativeRenderScale(input,1);}
export function proveNativeLogicalRoleSourceInkRenderScale(input,sourceInks,onRefusal){if(!Array.isArray(sourceInks)){try{onRefusal?.('source-ink-identity');}catch{}return null;}return proveOwnedNativeRenderScale(input,1,sourceInks,onRefusal);}
// Pixel comparison only. Caller must independently construct/decode the
// raw authored RGB + exact optical alpha, and the separate black same-alpha
// witness on identical clean PDF geometry; this function alone grants none.
export function proveNativeReviewedDamagedCompositorScale(input,sourceInks,{visible,mask}={},onRefusal){
 if(!Array.isArray(sourceInks)||!visible||!mask)return null;
 return proveOwnedNativeRenderScale(input,1,sourceInks,onRefusal,13_000_000,{visible,mask});
}
// Same six independent actual frames, source color and protected/exterior
// strictness. The source and target line counts are independent: every
// source stroke is removed in its exact old scope, every target stroke
// added in its separately proved target scope. Newly occupied pixels must
// be original+clean white, never foreign graphics or old text.
export function proveReviewedDamagedAdaptiveCompositorScale({sourceScopes,targetScopes,...input}={},sourceInks,{visible,mask}={},onRefusal,projectedDisjointInk=false){
 if(!Array.isArray(sourceScopes)||!Array.isArray(targetScopes)||!Array.isArray(sourceInks)||!visible||!mask)return null;
 return proveOwnedNativeRenderScale({...input,scopes:sourceScopes,used:targetScopes.map(()=>true)},1,sourceInks,onRefusal,13_000_000,{visible,mask},targetScopes,projectedDisjointInk===true);
}
// Raw mask is independently rendered on white. Color may be light on
// authored dark ink; exact background is independently read from original
// and clean. This comparison grants no source or placement authority.
export function proveReviewedDamagedBackgroundCompositorScale({sourceScopes,targetScopes,...input}={},sourceInks,{visible,mask,sourceBackgrounds,targetBackgrounds}={},onRefusal){
 if(!Array.isArray(sourceScopes)||!Array.isArray(targetScopes)||!Array.isArray(sourceInks)||!visible||!mask)return null;
 return proveOwnedNativeRenderScale({...input,scopes:sourceScopes,used:targetScopes.map(()=>true)},1,sourceInks,onRefusal,13_000_000,{visible,mask},targetScopes,true,{source:sourceBackgrounds,target:targetBackgrounds});
}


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
// The application registers only committed native reading tokens. A
// renderer may inspect their exact role/location but never mint a target.
export function reviewedSingletonPhysicalTokenLocation(token,doc){
 try{
  const r=owned.get(token);
  if(r?.doc!==doc||!nativeParagraphPhysicalReadingCurrent(token)||r.reading.group.role!=='native-reviewed-singleton'||r.reading.reviewedWholeParagraph!==true||r.reading.members.length!==1)return null;
  const {page,ordinal}=r.reading.members[0];
  return Object.freeze({page,ordinal});
 }catch{return null;}
}
// Per-document collection belongs to the actual layout instance. No caller
// supplied target, ordinal or revision can replace a committed token.
export function createReviewedSingletonPageCollection(){
 const pages=new Map();let revision=0;
 return Object.freeze({
  register(doc,body,tokens){
   try{
    if(!Array.isArray(tokens)||Object.getPrototypeOf(tokens)!==Array.prototype||!Object.isFrozen(tokens)||tokens.length>32||Reflect.ownKeys(tokens).length!==tokens.length+1)return false;
    const items=[];
    for(let i=0;i<tokens.length;i++){
     const token=Object.getOwnPropertyDescriptor(tokens,String(i))?.value,r=owned.get(token);
     if(!r||r.doc!==doc||r.body!==body||!nativeParagraphPhysicalReadingCurrent(token))return false;
     if(r.reading.group.role==='native-reviewed-singleton'){
      const loc=reviewedSingletonPhysicalTokenLocation(token,doc);if(!loc)return false;
      items.push(Object.freeze({token,...loc}));
     }
    }
    if(!items.length)return false;
    items.sort((a,b)=>a.ordinal-b.ordinal);const page=items[0].page,section=doc.sections[page-1];
    if(items.some((x,i)=>x.page!==page||i&&x.ordinal===items[i-1].ordinal)||!section)return false;
    pages.set(page,Object.freeze({doc,body,section,items:Object.freeze(items)}));return true;
   }catch{return false;}
  },
  snapshot(doc,selected){
   try{
    const active=slot=>!!slot&&slot.doc===doc&&doc.sections[slot.section.p-1]===slot.section&&slot.items.every(x=>{const loc=reviewedSingletonPhysicalTokenLocation(x.token,doc);return loc?.page===slot.section.p&&loc.ordinal===x.ordinal;});
    const captured=selected.map(page=>{const slot=pages.get(page);return {page,slot,active:active(slot)};});let valid=true;
    return ()=>{try{return valid=valid&&captured.every(x=>pages.get(x.page)===x.slot&&active(x.slot)===x.active);}catch{return valid=false;}};
   }catch{return ()=>false;}
  },
  // Non-dispatch source-route selection uses the same admission and
  // registration checks without advancing any active carrier generation.
  hasCurrentSelection(doc,selected,current=()=>false){
   const intent=this.captureOnly(doc,selected,current,true);
   return !!intent&&intent.current()===true;
  },
  currentSourceSelection(doc,selected,current=()=>false){
   const intent=this.captureOnly(doc,selected,current,true);
   return intent?.current()===true?Object.freeze({pages:intent.sourceRoutes,current:intent.current}):null;
  },
  captureOnly(doc,selected,current=()=>false,routingOnly=false){
   try{
    if(!Array.isArray(selected)||Object.getPrototypeOf(selected)!==Array.prototype||!selected.length||selected.length>24||Reflect.ownKeys(selected).length!==selected.length+1||typeof current!=='function')return null;
    const chosen=Array.from({length:selected.length},(_,i)=>Object.getOwnPropertyDescriptor(selected,String(i))?.value);
    if(chosen.some((page,i)=>!Number.isSafeInteger(page)||page<1||doc.sections[page-1]?.p!==page||i&&page<=chosen[i-1]))return null;
    // Capture absence as well as presence for every page in this operation.
    // A newly registered unrelated page is not part of a single-page
    // Preview, but is part of the original whole-document Save snapshot.
    const captured=chosen.map(page=>({page,section:doc.sections[page-1],slot:pages.get(page)}));
    const slots=captured.map(x=>x.slot).filter(slot=>slot?.doc===doc);
    if(!slots.length||slots.length>4||slots.some(s=>s.items.length>4)||captured.some(x=>x.slot&&x.slot.doc!==doc))return null;
    const generation=routingOnly?revision:++revision;let valid=true;
    const live=()=>{try{return valid=valid&&current()===true&&revision===generation&&captured.every(x=>pages.get(x.page)===x.slot&&doc.sections[x.page-1]===x.section)&&slots.every(slot=>slot.items.every(x=>{const loc=reviewedSingletonPhysicalTokenLocation(x.token,doc);return loc?.page===slot.section.p&&loc.ordinal===x.ordinal;}));}catch{return valid=false;}};
    if(!live())return null;
    return Object.freeze({page:slots[0].section.p,revision:generation,current:live,...(routingOnly?{sourceRoutes:Object.freeze(slots.map(s=>Object.freeze({page:s.section.p,ordinals:Object.freeze(s.items.map(x=>x.ordinal))})))}:{}),async prepare({source,sourceSha,open,OPS,signal}={}){
     try{
      if(routingOnly||!live()||signal?.aborted)return null;
      const candidates=[],heldPages=[];
      // Source/operator proof is page-local. Two at a time bounds memory;
      // the transport itself has a single authenticated worker slot.
      const preparePage=async slot=>{
       const inputs=[];
       for(const {token} of slot.items){
        const input=await prepareReviewedSingletonCarrierInput({token,doc,source,sourceSha,open,OPS,signal});
        if(!live()||signal?.aborted||!input)return null;inputs.push(input);
       }
       const input=inputs.length===1?inputs[0]:await prepareReviewedSingletonJointCarrierInput({inputs,source,open,OPS,signal});
       return input&&live()&&!signal?.aborted?Object.freeze({page:slot.section.p,input}):null;
      };
      for(let i=0;i<slots.length;i+=2){const batch=slots.slice(i,i+2),proofs=await Promise.all(batch.map(preparePage));if(!live()||signal?.aborted)return null;
       for(const [j,proof] of proofs.entries())if(proof)candidates.push(proof);else heldPages.push(batch[j].section.p);
      }
      // Unsupported source/style remains explicit. The independently proved
      // eligible pages must be joined atomically, not last-writer-wins.
      if(!candidates.length||!live())return null;
      return candidates.length===1?Object.freeze({...candidates[0],heldPages:Object.freeze(heldPages)}):Object.freeze({pages:Object.freeze(candidates),heldPages:Object.freeze(heldPages)});
     }catch{return null;}
    }});
   }catch{return null;}
  }
 });
}
// Separate current complete-group source collection. It is not the
// singleton transport and cannot authorize rendering, placement or Save.
export function reviewedCompleteGroupPhysicalTokenLocation(token,doc){
 try{
  const r=owned.get(token),reading=r?.reading,edition=doc?.fileDigest;
  if(r?.doc!==doc||!nativeParagraphPhysicalReadingCurrent(token)||reading.group.role!=='native-reviewed-complete-reading'||reading.reviewedWholeParagraph!==true||reading.group.sourceProvenance!=='native-item-bound'||typeof edition!=='string'||!(/^[a-f0-9]{64}$/u.test(edition)))return null;
  const members=reading.members,page=members?.[0]?.page;
  if(!Array.isArray(members)||members.length<2||members.length>4||!Number.isSafeInteger(page)||page<1||doc.sections[page-1]?.p!==page||members.some((m,i)=>m.page!==page||!Number.isSafeInteger(m.ordinal)||m.ordinal<0||m.ordinal>1023||i&&m.ordinal!==members[i-1].ordinal+1))return null;
  const sourceSHA=boundedSourceSHA256(reading.source),targetSHA=boundedSourceSHA256(reading.text);if(!sourceSHA||!targetSHA)return null;
  return Object.freeze({edition,page,members:Object.freeze(members.map(m=>m.ordinal)),sourceSHA,targetSHA});
 }catch{return null;}
}
export function createReviewedCompleteGroupPageCollection(){
 const pages=new Map(),accepted=new WeakSet();let revision=0;
 const selectedPages=(doc,selected)=>{
  if(!Array.isArray(selected)||Object.getPrototypeOf(selected)!==Array.prototype||!selected.length||selected.length>24||Reflect.ownKeys(selected).length!==selected.length+1)return null;
  const chosen=Array.from({length:selected.length},(_,i)=>Object.getOwnPropertyDescriptor(selected,String(i))?.value);
  return chosen.some((p,i)=>!Number.isSafeInteger(p)||p<1||doc.sections[p-1]?.p!==p||i&&p<=chosen[i-1])?null:chosen;
 };
 const active=(slot,doc)=>!!slot&&slot.doc===doc&&doc.sections[slot.section.p-1]===slot.section&&slot.items.every(x=>exact(reviewedCompleteGroupPhysicalTokenLocation(x.token,doc),x.location));
 const capture=(doc,selected)=>{
  const chosen=selectedPages(doc,selected);return chosen?.map(page=>({page,section:doc.sections[page-1],slot:pages.get(page),active:active(pages.get(page),doc)}))??null;
 };
 return Object.freeze({
  clear(doc,body){
   try{for(const [page,slot] of pages)if(slot.doc===doc&&slot.body===body)pages.delete(page);return true;}catch{return false;}
  },
  register(doc,body,tokens){
   try{
    if(!Array.isArray(tokens)||Object.getPrototypeOf(tokens)!==Array.prototype||!Object.isFrozen(tokens)||!tokens.length||tokens.length>4||Reflect.ownKeys(tokens).length!==tokens.length+1)return false;
    const items=[],members=new Set();let page=null;
    for(let i=0;i<tokens.length;i++){
     const token=Object.getOwnPropertyDescriptor(tokens,String(i))?.value,r=owned.get(token),location=reviewedCompleteGroupPhysicalTokenLocation(token,doc);
     if(!location||accepted.has(token)||r.body!==body||page!==null&&location.page!==page||location.members.some(n=>members.has(n)))return false;
     page=location.page;for(const n of location.members)members.add(n);items.push(Object.freeze({token,location}));
    }
    items.sort((a,b)=>a.location.members[0]-b.location.members[0]);const section=doc.sections[page-1];
    if(!section||pages.get(page)?.doc&&pages.get(page).doc!==doc)return false;
    pages.set(page,Object.freeze({doc,body,section,items:Object.freeze(items)}));for(const item of items)accepted.add(item.token);return true;
   }catch{return false;}
  },
  snapshot(doc,selected){
   try{const picked=capture(doc,selected);if(!picked)return ()=>false;let valid=true;return ()=>{if(!valid)return false;try{return valid=picked.every(x=>pages.get(x.page)===x.slot&&doc.sections[x.page-1]===x.section&&active(x.slot,doc)===x.active);}catch{return valid=false;}};}catch{return ()=>false;}
  },
  captureOnly(doc,selected,current=()=>false){
   try{
    if(typeof current!=='function'||current()!==true)return null;
    const picked=capture(doc,selected);if(!picked||picked.some(x=>x.slot&&!x.active)||!picked.some(x=>x.active))return null;
    const slots=picked.filter(x=>x.active).map(x=>x.slot);if(slots.reduce((n,s)=>n+s.items.length,0)>4)return null;
    const generation=++revision;let valid=true,prepared=false;
    const live=()=>{if(!valid)return false;try{return valid=current()===true&&revision===generation&&picked.every(x=>pages.get(x.page)===x.slot&&doc.sections[x.page-1]===x.section&&active(x.slot,doc)===x.active);}catch{return valid=false;}};
    if(!live())return null;
    return Object.freeze({revision:generation,pages:Object.freeze(slots.map(s=>s.section.p)),current:live,async prepare({source,sourceSha,open,OPS,signal}={}){
     try{
      if(prepared||!live()||signal?.aborted)return null;prepared=true;
      const groups=[];
      for(const slot of slots)for(const {token,location} of slot.items){
       const r=owned.get(token);if(sourceSha!==location.edition||!live()||signal?.aborted)return null;
       const plan=await prepareNativeParagraphPhysicalSource({source,sourceSha,doc,group:r.reading.group,open,OPS,signal});
       if(!plan||!live()||signal?.aborted)return null;
       const emphasis=await prepareReviewedCompleteGroupEmphasis({plan,source,open,OPS,signal}),wire=emphasis&&prepareReviewedCompleteGroupSourceWire(emphasis,generation);
       if(!wire||wire.edition!==location.edition||wire.page!==location.page||!exact(wire.members,location.members)||wire.sourceSHA!==location.sourceSHA||wire.targetSHA!==location.targetSHA||!live()||signal?.aborted)return null;
       groups.push(Object.freeze({plan,emphasis,wire}));
      }
      let preparedLive=true;const still=()=>{if(!preparedLive)return false;try{return preparedLive=live()&&!signal?.aborted&&groups.every(g=>nativeParagraphPhysicalSourceCurrent(g.plan)&&reviewedCompleteGroupEmphasisCurrent(g.emphasis)&&exact(prepareReviewedCompleteGroupSourceWire(g.emphasis,generation),g.wire));}catch{return preparedLive=false;}};
      if(!groups.length||!still())return null;
      return Object.freeze({groups:Object.freeze(groups),revision:generation,current:still,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
     }catch{return null;}
    }});
   }catch{return null;}
  }
 });
}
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
 const r=singletonInputs.get(input);if(r&&reviewedSingletonCarrierInputCurrent(input,r.source))return r.source;
 const j=jointInputs.get(input);return j&&reviewedSingletonJointCarrierInputCurrent(input,j.source)?j.source:null;
}
// Separate diagnostic high-resolution oracle for reviewed singleton roles.
// Identical strict alpha/source/target/protected/exterior checks and floors;
// five-scale normal worker dimensions, not the existing dual-scale cap.
export function proveReviewedSingletonRenderScale(input,scale,onRefusal){
 if(![1,1.8,2.7,4,5].includes(scale))return null;
 return proveOwnedNativeRenderScale(input,1,Array.isArray(input?.scopes)?input.scopes.map(()=> '#000000'):null,onRefusal,13_000_000);
}

const jointInputs=new WeakMap(),jointHash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const immutable=x=>{if(x&&typeof x==='object'&&!ArrayBuffer.isView(x)){for(const v of Object.values(x))immutable(v);Object.freeze(x);}return x;};
const overlapScopes=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
export function reviewedSingletonJointCarrierInputCurrent(input,source){
 const r=jointInputs.get(input);if(!r||!r.valid||r.source!==source)return false;
 try{return r.valid=r.live()&&input.omitted.bytes.length===r.sealed.length&&(fastExactPhysicalSourceBytesEqual(input.omitted.bytes,r.sealed)??Uint8Array.prototype.every.call(r.sealed,(v,i)=>input.omitted.bytes[i]===v));}
 catch{return r.valid=false;}
}
// One original page, independently committed exact singleton readings.
// All selected source rows are omitted in ONE transaction. No full-PDF
// derivative chaining or last-writer-wins on same-page candidates.
export async function prepareReviewedSingletonJointCarrierInput({inputs,source,open,OPS,signal}={}){
 let task;
 try{
  if(!Array.isArray(inputs)||Object.getPrototypeOf(inputs)!==Array.prototype||inputs.length<2||inputs.length>4||Reflect.ownKeys(inputs).length!==inputs.length+1||
    Array.from({length:inputs.length},(_,i)=>Object.getOwnPropertyDescriptor(inputs,String(i))).some(d=>!d||!Object.hasOwn(d,'value'))||typeof open!=='function'||!OPS||signal?.aborted)return null;
  const frozen=inputs.slice(),records=frozen.map(x=>singletonInputs.get(x));if(records.some(r=>!r)||frozen.some(x=>!reviewedSingletonCarrierInputCurrent(x,source)))return null;
  const currentRecords=records.map(r=>owned.get(r.token)),doc=currentRecords[0]?.doc,groups=currentRecords.map(r=>r.reading.group),page=frozen[0].plan.page,edition=frozen[0].plan.edition;
  if(currentRecords.some(r=>r.doc!==doc)||frozen.some((x,i)=>x.plan.page!==page||x.plan.edition!==edition||i&&x.plan.members[0]<=frozen[i-1].plan.members[0])||groups.some(g=>g.members[0].page!==page))return null;
  let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&inputs.length===frozen.length&&frozen.every((x,i)=>Object.getOwnPropertyDescriptor(inputs,String(i))?.value===x&&reviewedSingletonCarrierInputCurrent(x,source));}catch{return valid=false;}};
  const scopes=frozen.flatMap(x=>x.plan.scopes),indices=frozen.flatMap(x=>x.plan.rawIndices),selectedGroups=frozen.flatMap(x=>x.plan.omitted.binding.selectedOperatorGroups),selectedRaw=frozen.flatMap(x=>x.plan.omitted.binding.selectedRawSHAs);
  if(new Set(indices).size!==indices.length||new Set(selectedGroups.flat()).size!==selectedGroups.flat().length||scopes.some((q,i)=>scopes.some((r,j)=>i!==j&&overlapScopes(q,r)))||!live())return null;
  if(await jointHash(source)!==edition||!live())return null;
  task=open(source.slice());const pdf=await task.promise,p=await pdf.getPage(page),raw=await p.getTextContent(),list=await p.getOperatorList();
  if(!live()||p.rotate!==0||pdf.numPages!==doc.sections.length||!exact(p.view,doc.sections[page-1].view.viewBox))return null;
  const protectedSource=atomicSourceProtectedGeometry(raw,new Set(indices),list,p.view,OPS),common=frozen[0].plan.protectedSource.filter(q=>frozen.every(x=>x.plan.protectedSource.some(r=>exact(q,r))));
  const norm=a=>a.map(r=>JSON.stringify(r)).sort();
  if(!protectedSource||!exact(norm(protectedSource),norm(common))||scopes.some(q=>protectedSource.some(r=>overlapScopes(q,r)))||!live())return null;
  const targets=groups.flatMap(g=>doc.sections[page-1].units[g.members[0].ordinal].boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]})));
  const omitted=await prepareReviewedNativeSingletonJointSourceOmission({source,sourceSha:edition,doc,groups,open,OPS,pageNumber:page,targets,displayRotation:0});
  if(!omitted||!exact(omitted.binding.scopes,scopes)||!exact(omitted.binding.selectedOperatorGroups,selectedGroups)||!exact(omitted.binding.selectedRawSHAs,selectedRaw)||await jointHash(omitted.bytes)!==omitted.binding.sha||!live())return null;
  const graph=await proveNativeOriginalResourcePreservation({source,sourceSha:edition,candidate:omitted.bytes,selectedPage:page,current:live});
  if(!graph||!live())return null;
  await task.destroy();task=null;if(!live())return null;
  const data=immutable({edition,page,groups:frozen.map(x=>({ordinal:x.plan.members[0],target:x.target,lines:x.plan.lines,scopes:x.plan.scopes,style:x.style})),scopes,protectedSource,omitted,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
  jointInputs.set(data,{source,live,valid:true,sealed:omitted.bytes.slice(),inputs:frozen});return reviewedSingletonJointCarrierInputCurrent(data,source)?data:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

// Exact runtime document identity of the already authenticated source
// reading; no new source or placement authority.
export function reviewedSingletonCarrierDocument(input,source){
 try{
  const one=reviewedSingletonCarrierInputCurrent(input,source),joint=!one&&reviewedSingletonJointCarrierInputCurrent(input,source);
  if(!one&&!joint)return null;
  const inputs=one?[input]:jointInputs.get(input).inputs,docs=inputs.map(x=>owned.get(singletonInputs.get(x).token)?.doc);
  return docs[0]&&docs.every(d=>d===docs[0])?docs[0]:null;
 }catch{return null;}
}
// Exact current host reading/geometry is reduced to a strictly bounded
// digest-only wire. Worker independently reconstructs this recipe from the
// original source. Reusing a same-hash source copy in this host state is denied.
export function prepareReviewedSingletonCarrierWire(input,source,revision){
 try{
  const one=reviewedSingletonCarrierInputCurrent(input,source),joint=!one&&reviewedSingletonJointCarrierInputCurrent(input,source);if(!one&&!joint)return null;
  const inputs=one?[input]:jointInputs.get(input).inputs,items=inputs.map(x=>{
   const r=singletonInputs.get(x),q=owned.get(r.token);return {doc:q.doc,ordinal:x.plan.members[0],sourceSHA:boundedSourceSHA256(q.reading.source),targetSHA:boundedSourceSHA256(x.target),styleSHA:x.style.styleSHA,rawSHA:reviewedSingletonWireRawSHA(x.plan),scopes:x.plan.scopes};
  });
  const doc=items[0].doc,page=inputs[0].plan.page,edition=inputs[0].plan.edition;
  if(items.some(x=>x.doc!==doc))return null;
  const wire=reviewedSingletonWireRequest(edition,{pageNumber:page,view:doc.sections[page-1].view.viewBox,displayRotation:0,nativeSingleton:{edition,revision,cleanSHA:(one?input.plan:input).omitted.binding.sha,rows:items.map(({doc,...r})=>r)}});
  return wire&&(one?reviewedSingletonCarrierInputCurrent(input,source):reviewedSingletonJointCarrierInputCurrent(input,source))?immutable(wire):null;
 }catch{return null;}
}

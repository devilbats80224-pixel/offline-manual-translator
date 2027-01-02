import {bindRecoveredNativeDisplayShows,recoveredNativeDisplayTaskFinished,captureRecoveredRecordedBBoxes} from './native-recovered-display-binding.mjs';
// Source-only optical inventory for true retained native neighbor glyphs.
// An exact counterfactual suppresses fill alpha, never skips text advance.
// No scope/physical/Save authority is conveyed by this module.
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {captureBoundedNativeLogicalOmissionTranscript,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {borrowRetainedAdaptiveAuthoredOriginalBaseline,bindAdaptiveRecoveredAlphaPaintFilter,prepareReviewedSingletonHostRasterContext} from './pdf-native-display-replacement.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const plans=new WeakMap(),supports=new WeakMap();
// Exact own-data comparison and sticky identity seal. Explicit traversal
// avoids stack exhaustion for legitimate nested metadata; cycles, accessors,
// unsupported prototypes and changing identity remain refused.
export function sameProtectedNeighborOwnData(a,b){
 try{
  const active=new Set(),stack=[{x:a,y:b}];
  while(stack.length){
   const {x,y,exit}=stack.pop();
   if(exit){active.delete(x);continue;}
   if(x===null||typeof x!=='object'){if(!Object.is(x,y))return false;continue;}
   if(!y||typeof y!=='object'||active.has(x))return false;
   const proto=Object.getPrototypeOf(x);if(proto!==Object.getPrototypeOf(y)||![Array.prototype,Object.prototype,null].includes(proto))return false;
   const keys=Reflect.ownKeys(x),other=Reflect.ownKeys(y);
   if(keys.length!==other.length||keys.some((k,i)=>k!==other[i]||typeof k!=='string'||k==='toJSON'))return false;
   active.add(x);stack.push({x,exit:true});
   for(let i=keys.length-1;i>=0;i--){
    const d=Object.getOwnPropertyDescriptor(x,keys[i]),e=Object.getOwnPropertyDescriptor(y,keys[i]);
    if(!d||!e||!Object.hasOwn(d,'value')||!Object.hasOwn(e,'value'))return false;
    stack.push({x:d.value,y:e.value});
   }
  }
  return true;
 }catch{return false;}
}
export function sealProtectedNeighborOwnData(...roots){
 try{
  const checks=[],active=new Set(),done=new Set(),stack=roots.slice().reverse().map(x=>({x}));
  while(stack.length){
   const {x,exit}=stack.pop();
   if(exit){active.delete(x);done.add(x);continue;}
   if(x===null||['undefined','string','boolean'].includes(typeof x)||typeof x==='number'&&Number.isFinite(x))continue;
   if(!x||typeof x!=='object'||active.has(x))return null;
   if(done.has(x))continue;
   const proto=Object.getPrototypeOf(x);if(![Array.prototype,Object.prototype,null].includes(proto))return null;
   const entries=[];
   for(const k of Reflect.ownKeys(x)){
    const d=Object.getOwnPropertyDescriptor(x,k);
    if(typeof k!=='string'||k==='toJSON'||!d||!Object.hasOwn(d,'value'))return null;
    entries.push([k,d.value]);
   }
   checks.push({x,proto,entries});active.add(x);stack.push({x,exit:true});
   for(let i=entries.length-1;i>=0;i--)stack.push({x:entries[i][1]});
  }
  let valid=true;return ()=>{try{return valid=valid&&checks.every(({x,proto,entries})=>Object.getPrototypeOf(x)===proto&&Reflect.ownKeys(x).length===entries.length&&entries.every(([k,v])=>{const d=Object.getOwnPropertyDescriptor(x,k);return !!d&&Object.hasOwn(d,'value')&&Object.is(d.value,v);}));}catch{return valid=false;}};
 }catch{return null;}
}
const same=sameProtectedNeighborOwnData,sealData=sealProtectedNeighborOwnData;
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const rect=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]<r[2]&&r[1]<r[3];
const intersects=(a,b)=>Math.max(a[0],b[0])<Math.min(a[2],b[2])&&Math.max(a[1],b[1])<Math.min(a[3],b[3]);
const inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;
const text=s=>typeof s==='string'?s.trim().replace(/\s+/gu,' '):'';
const item=r=>[r.str,r.transform?.slice(),r.width,r.height];
const nativeItems=raw=>raw.items.filter(r=>typeof r.str==='string'&&r.str.trim()).map(item);
const viewBytes=v=>new Uint8Array(v.buffer,v.byteOffset,v.byteLength);
const backing=v=>Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),'buffer').get.call(v);
const eq=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3];
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const isHash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const immutable=v=>{if(v&&typeof v==='object'){for(const x of Object.values(v))immutable(x);Object.freeze(v);}return v;};
function captureFrame(r){
 const w=own(r,'w'),h=own(r,'h'),pixels=own(r,'pixels'),point=own(r,'point'),transform=own(r,'viewportTransform');
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||!reviewedFixedBytes(pixels,true)||pixels.length!==w*h*4||typeof point!=='function'||!Array.isArray(transform)||transform.length!==6||!transform.every(Number.isFinite))return null;
 const copy=copyReviewedFixedBytes(pixels,true),stamp=sealData(transform);if(!stamp)return null;
 const fixed=()=>own(r,'w')===w&&own(r,'h')===h&&own(r,'pixels')===pixels&&own(r,'point')===point&&own(r,'viewportTransform')===transform&&stamp()&&reviewedFixedBytes(pixels,true)&&equalReviewedFixedBytes(viewBytes(pixels),copy);
 return {w,h,copy,buffer:backing(pixels),transform:transform.slice(),fixed};
}
// Exact raw-item/show correlation. The same existing quarter-point native
// transcript inclusion check is used only for matching, never pixel waiver.
function oneNeighbor({record,raw,list,OPS,trace,excluded}){
 const row=raw.items[record.index],q=record.scope,needle=text(row?.str);
 if(!needle||!rect(q)||!trace?.out)return null;
 const matches=[];
 for(let i=0;i<trace.out.length;i++){
  let joined='';const rows=[];
  for(let j=i;j<trace.out.length;j++){
   const r=trace.out[j],part=text(r.text);
   if(!part){if(j===i)break;joined+=r.text;continue;}if(!r.eligible||excluded.has(r.i)||!rect(r.bounds)||!inside(r.bounds,q,.25))break;
   joined+=r.text;rows.push(r);
   const actual=text(joined);
   if(actual===needle){matches.push(rows.slice());break;}
   if(!needle.startsWith(actual))break;
  }
 }
 if(matches.length!==1)return null;
 const rows=matches[0],indices=rows.map(r=>r.i),hashes=reviewedSingletonSelectedRawSHAs(list,OPS,[indices])?.[0];
 if(!hashes||hashes.length!==indices.length||!hashes.every(isHash))return null;
 return {item:item(row),scope:q.slice(),indices,hashes,bounds:rows.map(r=>r.bounds.slice())};
}
// Only actual crossed foreign native items of this exact source scope are
// eligible. A selected owner frame/candidate cannot invent a neighbor.
export function captureNativeProtectedNeighborPlan({page,raw,list,view,OPS,sourceScopes,selectedRaw,selectedShows,sourceSha,pageNumber,current}={}){
 try{
  if(page?.rotate!==0||page.pageNumber!==pageNumber||!Number.isSafeInteger(pageNumber)||pageNumber<1||!isHash(sourceSha)||!rect(view)||!Array.isArray(sourceScopes)||!sourceScopes.length||sourceScopes.some(q=>!rect(q)||!inside(q,view))||!Array.isArray(raw?.items)||!Array.isArray(list?.fnArray)||!Array.isArray(selectedRaw)||!selectedRaw.length||!Array.isArray(selectedShows)||!selectedShows.length||typeof current!=='function'||!Number.isSafeInteger(OPS?.showText)||selectedRaw.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=raw.items.length||i&&n<=selectedRaw[i-1])||selectedShows.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=list.fnArray.length||list.fnArray[n]!==OPS.showText||i&&n<=selectedShows[i-1]))return null;
  const snap=adjacentOperatorSnapshot(list),rawRef=raw.items,rawStamp=sealData(rawRef),viewCopy=view.slice(),scopeCopy=sourceScopes.map(q=>q.slice()),rawCopy=selectedRaw.slice(),showCopy=selectedShows.slice(),opsStamp=sealData(OPS),selected=new Set(rawCopy),excluded=new Set(showCopy);
  if(!snap||!rawStamp||!opsStamp)return null;
  let valid=true;
  const structural=()=>{try{return valid=valid&&page.rotate===0&&page.pageNumber===pageNumber&&raw.items===rawRef&&rawStamp()&&same(view,viewCopy)&&same(sourceScopes,scopeCopy)&&same(selectedRaw,rawCopy)&&same(selectedShows,showCopy)&&opsStamp()&&adjacentOperatorSnapshot(list)?.seal===snap.seal;}catch{return valid=false;}};
  const live=()=>{try{return valid=structural()&&current()===true&&structural();}catch{return valid=false;}};
  if(!live())return null;
  const complete=atomicSourceProtectedGeometry(raw,new Set(),list,view,OPS,{fillGeometry:true,records:true});
  if(!complete||rawCopy.some(i=>!complete.some(r=>r.kind==='native'&&r.index===i&&scopeCopy.some(q=>intersects(r.scope,q)))))return null;
  const records=complete.filter(r=>r.kind!=='native'||!selected.has(r.index));
  const crossed=records?.filter(r=>r.kind==='native'&&rect(r.scope)&&scopeCopy.some(q=>intersects(r.scope,q)));
  if(!crossed?.length)return null;
  const trace=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS),neighbors=crossed.map(record=>oneNeighbor({record,raw,list,OPS,trace,excluded}));
  if(neighbors.some(r=>!r)||new Set(neighbors.flatMap(r=>r.indices)).size!==neighbors.flatMap(r=>r.indices).length||!live())return null;
  const plan=Object.freeze({sourceOnly:true,paintAuthority:false});
  plans.set(plan,{neighbors:immutable(neighbors),view:viewCopy,sourceScopes:scopeCopy,sourceSha,pageNumber,originalItems:immutable(nativeItems(raw)),cleanItems:immutable(nativeItems({items:rawRef.filter((_r,i)=>!selected.has(i))})),OPS,opsStamp,live,structural});
  return plan;
 }catch{return null;}
}
function rebind(plan,{page,raw,list,mode,ordinal,context,current,display,recordProof,w,h,held}){
 const p=plans.get(plan),want=p?.neighbors[ordinal];
 if(!p||!want||!p.structural()||!['original','clean'].includes(mode)||page.rotate!==0||!same(page.view,p.view)||typeof current!=='function'||!context)return held('rebind-input');
 const snap=adjacentOperatorSnapshot(list),rawRef=raw.items,rawStamp=sealData(rawRef);
 if(!snap||!rawStamp)return held('rebind-snapshot');
 const records=atomicSourceProtectedGeometry(raw,new Set(),list,p.view,p.OPS,{fillGeometry:true,records:true});
 const candidates=records?.filter(r=>r.kind==='native'&&same(r.scope,want.scope)&&same(item(raw.items[r.index]),want.item));
 if(candidates?.length!==1)return held('rebind-unique-native');
 const trace=captureBoundedNativeLogicalOmissionTranscript(page,list,p.OPS),got=oneNeighbor({record:candidates[0],raw,list,OPS:p.OPS,trace,excluded:new Set()});
 if(!got||!same(got.hashes,want.hashes)||!same(got.bounds,want.bounds)||mode==='original'&&!same(got.indices,want.indices))return held('rebind-raw-show');
 const mapping=bindRecoveredNativeDisplayShows({sourceList:list,displayList:display,ops:p.OPS,groups:[got.indices],hashes:[got.hashes]});if(!mapping)return held('rebind-display');
 // A raw native text metric is a conservative source identity, not
 // necessarily the renderer's complete antialiased glyph footprint. Use
 // only actual recorded BBoxes of these exact mapped native show ops.
 const record=recordProof?.record;if(!recordProof?.current()||!record||page.recordedBBoxes!==record||!Number.isSafeInteger(record.length)||record.length<display.fnArray.length||!Number.isSafeInteger(w)||!Number.isSafeInteger(h))return held('rebind-ink-record');
 const readFootprint=i=>{
  if(record.isEmpty(i))return null;
  const q=[record.minX(i),record.minY(i),record.maxX(i),record.maxY(i)];
  if(!rect(q)||q.some(x=>x<0||x>1)||q[0]===0&&q[1]===0&&q[2]===1&&q[3]===1)return null;
  return q;
 };
 const recorded=mapping.groups[0].map(readFootprint),recordLength=record.length;
 if(recorded.some(q=>!q))return held('rebind-ink-record');
 const support=Object.freeze(recorded.map(q=>Object.freeze([Math.floor(q[0]*w),Math.floor(q[1]*h),Math.ceil(q[2]*w),Math.ceil(q[3]*h)])));
 if(support.some(q=>!rect(q)||!inside(q,[0,0,w,h])))return held('rebind-ink-record');
 const recordedCurrent=()=>recordProof.current()&&page.recordedBBoxes===record&&record.length===recordLength&&mapping.groups[0].every((i,k)=>same(readFootprint(i),recorded[k]));
 const filter=bindAdaptiveRecoveredAlphaPaintFilter(mapping.groups[0],display.fnArray.length,p.OPS.showText,context),selected=new Set(mapping.groups[0]);
 if(!filter)return held('rebind-alpha');
 let valid=true,actual=null,complete=false;
 const fixed=()=>p.structural()&&page.rotate===0&&same(page.view,p.view)&&raw.items===rawRef&&rawStamp()&&adjacentOperatorSnapshot(list)?.seal===snap.seal&&mapping.current()&&recordedCurrent();
 const live=()=>{try{return valid=valid&&fixed()&&p.live()&&fixed()&&current()===true&&fixed();}catch{return valid=false;}};
 if(!live())return held('rebind-current');
 return {support,filter(i,l){
  if(!valid)return false;
  if(l!==display){valid=false;return false;}if(selected.has(i)){if(!live()||!mapping.current()||actual&&actual!==l){valid=false;return false;}actual=l;}
  return filter.filter(i,l);
 },finish(){try{return complete=valid&&actual!==null&&filter.complete()&&live()&&actual===display&&mapping.current()&&fixed();}catch{return false;}},restore:filter.restore,current(){try{return complete&&live()&&actual===display&&mapping.current()&&fixed();}catch{return false;}}};
}
// Render independent exact original and numeric-clean baselines. Each
// selected foreign glyph group is alpha-suppressed on its own actual page,
// every changed pixel must lie in the same retained native item envelope.
// Counterfactual frames stay private and are released after computing masks.
export async function prepareNativeProtectedNeighborSupport({plan,source,cleanPdf,sourceSha,cleanSha,pageNumber,expectedOriginal,expectedClean,open,createCanvas,scale,current,signal,onRefusal,onStage}={}){
 let task,first=null,modeLabel='entry';const held=reason=>{first??=Object.freeze({mode:modeLabel,reason});return null;};
 try{
  const p=plans.get(plan);
  if(!p||!p.structural()||![source,cleanPdf].every(v=>reviewedFixedBytes(v)&&v.length>13)||sourceSha!==p.sourceSha||!isHash(cleanSha)||pageNumber!==p.pageNumber||!Number.isSafeInteger(pageNumber)||pageNumber<1||!Number.isFinite(scale)||scale<=0||typeof open!=='function'||typeof createCanvas!=='function'||typeof current!=='function')return held('input');
  const sourceBytes=copyReviewedFixedBytes(source),cleanBytes=copyReviewedFixedBytes(cleanPdf),ar=expectedOriginal?.renders,br=expectedClean?.renders,a=ar?.[0],b=br?.[0];
  const original=captureFrame(a),clean=captureFrame(b);
  if(!original||!clean||original.buffer===clean.buffer||ar.length!==1||br.length!==1||original.w!==clean.w||original.h!==clean.h||!same(original.transform,clean.transform)||!same(expectedOriginal.view,p.view)||!same(expectedClean.view,p.view)||!same(expectedOriginal.items,p.originalItems)||!same(expectedClean.items,p.cleanItems))return held('frame-identity');
  const refs=[expectedOriginal.items,expectedClean.items,expectedOriginal.view,expectedClean.view,expectedOriginal.pages,expectedClean.pages],stamp=sealData(...refs);if(!stamp)return held('frame-seal');
  const fixed=()=>p.structural()&&equalReviewedFixedBytes(source,sourceBytes)&&equalReviewedFixedBytes(cleanPdf,cleanBytes)&&expectedOriginal.renders===ar&&expectedClean.renders===br&&ar.length===1&&br.length===1&&ar[0]===a&&br[0]===b&&original.fixed()&&clean.fixed()&&stamp()&&refs.every((r,i)=>Object.is(r,[expectedOriginal.items,expectedClean.items,expectedOriginal.view,expectedClean.view,expectedOriginal.pages,expectedClean.pages][i]));
  let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&fixed()&&p.live()&&fixed()&&current()===true&&fixed()&&!signal?.aborted;}catch{return valid=false;}};
  // The retained original parser has already independently hashed the
  // exact same byte identity. Its sticky current fence checks those bytes
  // at every actual boundary; only an absent retained proof hashes here.
  const originalBorrow=borrowRetainedAdaptiveAuthoredOriginalBaseline(expectedOriginal,{source,sourceSha,pageNumber,scale,current});
  if(!live()||(originalBorrow?!originalBorrow.current():await hash(sourceBytes)!==sourceSha)||await hash(cleanBytes)!==cleanSha||!live())return held('hash-current');
  const {w,h}=original,mask=new Uint8Array(w*h),neighborBounds=p.neighbors.map(()=>null),seen=new WeakSet();
  for(const [mode,bytes,expected,baseline] of [['original',sourceBytes,expectedOriginal,original],['clean',cleanBytes,expectedClean,clean]]){
   modeLabel=mode;
   const borrowed=mode==='original'?originalBorrow:null;
   let page,vp,raw,list,docPages;
   if(borrowed){({page,vp,raw,list}=borrowed);docPages=expected.pages;try{onStage?.('original-baseline-reused');}catch{}}
   else{task=open(copyReviewedFixedBytes(bytes));const doc=await task.promise;page=await doc.getPage(pageNumber);vp=page.getViewport({scale});raw=await page.getTextContent();list=await page.getOperatorList();docPages=doc.numPages;}
   if(!live()||borrowed&&!borrowed.current()||page.pageNumber!==pageNumber||page.rotate!==0||docPages!==expected.pages||!same(page.view,p.view)||!same(nativeItems(raw),expected.items)||!same(vp.transform,original.transform)||Math.ceil(vp.width)!==w||Math.ceil(vp.height)!==h)return held('source-reopen');
   const render=async (ordinal,display=null,recordProof=null)=>{let canvas,probe;
    try{
     canvas=createCanvas(w,h);if(!canvas||seen.has(canvas)||canvas.width!==w||canvas.height!==h)return held('canvas');seen.add(canvas);
     const context=prepareReviewedSingletonHostRasterContext(canvas);if(!context||context!==canvas.getContext('2d')||!live())return held('canvas-context');
     if(ordinal!==null){probe=rebind(plan,{page,raw,list,mode,ordinal,context,current:live,display,recordProof,w,h,held});if(!probe)return held('probe-bind');}
     if(!probe&&page.recordedBBoxes!==null)return held('normal-existing-record');
     const renderTask=page.render({canvas,viewport:vp,background:'white',...(probe?{operationsFilter:probe.filter}:{recordOperations:true})});await renderTask.promise;
     const actual=renderTask?._internalRenderTask?.operatorList,actualRecord=page.recordedBBoxes;
     const actualProof=recordProof??captureRecoveredRecordedBBoxes(page,actualRecord,actual?.fnArray?.length);
     const finish=()=>recoveredNativeDisplayTaskFinished(renderTask,page,canvas,vp,probe?probe.filter:null,actual)&&(!display||actual===display)&&page.recordedBBoxes===actualRecord&&actualProof?.record===actualRecord&&actualProof.current();if(!finish())return held('render-task');
     if(probe&&!probe.finish()||!live()||canvas.width!==w||canvas.height!==h||context!==canvas.getContext('2d')||context.getContextAttributes?.()?.alpha!==true||context.getContextAttributes?.()?.colorSpace!=='srgb')return held('render-filter-context');
     const pixels=copyReviewedFixedBytes(context.getImageData(0,0,w,h).data,true);
     if(pixels.length!==w*h*4||probe&&!probe.current()||!live())return held('render-current');
     const terminal=context.getImageData(0,0,w,h).data;
     if(!reviewedFixedBytes(terminal,true)||!equalReviewedFixedBytes(viewBytes(terminal),pixels)||!finish())return held('render-terminal');
     return {pixels,list:actual,recordProof:actualProof,support:probe?.support??null};
    }finally{probe?.restore();if(canvas)canvas.width=canvas.height=1;}
   };
   const normal=borrowed?{pixels:viewBytes(borrowed.pixels),list:borrowed.display,recordProof:borrowed.recordProof}:await render(null);
   if(!normal||!equalReviewedFixedBytes(normal.pixels,baseline.copy)||!live()||borrowed&&!borrowed.current())return held('baseline-bytes');
   for(let i=0;i<p.neighbors.length;i++){
    const q=p.neighbors[i].scope,points=[[q[0],q[1]],[q[2],q[3]]].map(v=>vp.convertToViewportPoint(...v));
    if(points.some(v=>!Array.isArray(v)||v.length!==2||!v.every(Number.isFinite)))return held('projection');
    const [l,t,r,z]=[Math.floor(Math.min(points[0][0],points[1][0])),Math.floor(Math.min(points[0][1],points[1][1])),Math.ceil(Math.max(points[0][0],points[1][0])),Math.ceil(Math.max(points[0][1],points[1][1]))];
    if(l<0||t<0||r>w||z>h||l>=r||t>=z||!live())return held('projection-bounds');
    const readback=await render(i,normal.list,normal.recordProof),filtered=readback?.pixels;if(!filtered||!readback.support||readback.support.some(q=>!intersects(q,[l,t,r,z]))||!live()||borrowed&&!borrowed.current())return held('filtered-readback');
    let n=0;
    for(let j=0;j<mask.length;j++){
     const k=j*4;if(baseline.copy[k+3]!==255||filtered[k+3]!==255)return held('alpha');
     if(eq(baseline.copy,filtered,k))continue;
     const x=j%w,y=Math.floor(j/w),inRect=q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
     if(!inRect([l,t,r,z])&&!readback.support.some(inRect))return held('foreign-exterior');
     mask[j]=1;n++;
     const old=neighborBounds[i];neighborBounds[i]=old?[Math.min(old[0],x),Math.min(old[1],y),Math.max(old[2],x+1),Math.max(old[3],y+1)]:[x,y,x+1,y+1];
    }
    // A visible nonblank foreign item must have independently visible ink.
    if(!n||!live())return held('empty-ink');
   }
   if(task){await task.destroy();task=null;}if(!live()||borrowed&&!borrowed.current())return held('cleanup-current');
  }
  for(let j=0;j<mask.length;j++)if(mask[j]&&!eq(original.copy,clean.copy,j*4))return held('original-clean-ink');
  if(!live())return held('terminal-current');
  const token=Object.freeze({sourceOnly:true,paintAuthority:false});supports.set(token,{live,mask,original:original.copy,clean:clean.copy,w,h,transform:original.transform,neighborBounds,held:false});return token;
 }catch{return held('exception');}finally{await task?.destroy().catch(()=>{});if(first)try{onRefusal?.(first);}catch{}}
}
// No rectangle or mask is exposed. Source-only consumer can ask whether
// actual target frame retains all independently measured foreign glyph ink.
export function nativeProtectedNeighborTargetCurrent(token,{target,current}={}){
 const p=supports.get(token);if(!p||p.held)return false;
 try{
  const clamped=reviewedFixedBytes(target,true);
  if(!clamped&&!reviewedFixedBytes(target)||target.length!==p.w*p.h*4||typeof current!=='function')return p.held=true,false;
  const copy=copyReviewedFixedBytes(target,clamped);
  if(!p.live()||current()!==true||!p.live()||!equalReviewedFixedBytes(viewBytes(target),copy))return p.held=true,false;
  for(let j=0;j<p.mask.length;j++)if(p.mask[j]&&!eq(copy,p.clean,j*4))return p.held=true,false;
  return equalReviewedFixedBytes(viewBytes(target),copy)?true:(p.held=true,false);
 }catch{return p.held=true,false;}
}

// Independently proven isolated target must preserve source neighbor ink.
// A mounted current host may already contain a different, independently
// committed neighbor translation. Verify THIS merge makes no change to
// that actual prior ink, rather than demanding it revert to pristine source.
// No mask/target bytes leave this private support; no paint or Save grant.
export function nativeProtectedNeighborHostDeltaCurrent(token,{isolated,base,merged,current}={}){
 const p=supports.get(token);if(!p||p.held)return false;
 try{
  const valid=x=>(reviewedFixedBytes(x,true)||reviewedFixedBytes(x))&&x.length===p.w*p.h*4;
  if(![isolated,base,merged].every(valid)||new Set([isolated.buffer,base.buffer,merged.buffer]).size!==3||typeof current!=='function')return p.held=true,false;
  const copy=x=>copyReviewedFixedBytes(x,reviewedFixedBytes(x,true)),before=copy(base),after=copy(merged),candidate=copy(isolated);
  const fixed=()=>equalReviewedFixedBytes(viewBytes(base),before)&&equalReviewedFixedBytes(viewBytes(merged),after)&&equalReviewedFixedBytes(viewBytes(isolated),candidate);
  if(!p.live()||!fixed()||current()!==true||!p.live()||!fixed())return p.held=true,false;
  for(let j=0;j<p.mask.length;j++)if(p.mask[j]&&(!eq(candidate,p.clean,j*4)||!eq(before,after,j*4)))return p.held=true,false;
  return p.live()&&fixed()|| (p.held=true,false);
 }catch{return p.held=true,false;}
}

// Private geometry only: exact independently measured support of each
// retained native owner. The original coarse scopes remain in the source
// proof. A carrier may use these measured envelopes at this same scale
// only; every pixel of the actual retained glyph mask stays protected.
export function readNativeProtectedNeighborInkScopes(token){
 const p=supports.get(token);if(!p||p.held)return null;
 try{
  const [a,b,c,d,e,f]=p.transform;
  if(!(a>0&&d<0&&b===0&&c===0)||!p.live()||p.neighborBounds.some(q=>!rect(q)))return null;
  const scopes=p.neighborBounds.map(q=>Object.freeze([(q[0]-e)/a,(q[3]-f)/d,(q[2]-e)/a,(q[1]-f)/d]));
  return scopes.every(rect)&&p.live()?Object.freeze(scopes):null;
 }catch{return null;}
}
// Exact proposal records, not paint or target geometry. Only the real
// private source plan may identify the corresponding crossed envelopes.
export function readNativeProtectedNeighborEnvelopeScopes(plan){
 const p=plans.get(plan);if(!p?.live())return null;
 return Object.freeze(p.neighbors.map(r=>Object.freeze(r.scope.slice())));
}

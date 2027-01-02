import {nativeTemperatureRangeSource} from './native-temperature-range-source.mjs';
import {readNativeTypedRole} from './native-typed-role-source.mjs';
// Exact item-to-native-row provenance from the existing extraction path.
// An item is not a visual owner and a bound row is not a translated row.
import {denseOwnDataArray} from './source-graphic-inventory.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {pdfRaisedUnitExponentText} from './pdf-grouping.mjs';
const own=(v,k)=>{const d=v&&Object.getOwnPropertyDescriptor(v,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const plainArray=a=>denseOwnDataArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).every(k=>typeof k==='string'&&(k==='length'||/^\d+$/u.test(k)));
const same=(a,b)=>denseOwnDataArray(a)&&denseOwnDataArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
export function nativeLineSourceProjection(line){
 const start=line[0];let str=start.str;
 for(let i=1;i<line.length;i++){
  const a=line[i],prev=line[i-1],gap=a.transform[4]-prev.transform[4]-prev.width;
  const exponent=pdfRaisedUnitExponentText(prev,a);
  if(exponent){str+=exponent;continue;}
  if(str&&!/^[®™℠]/u.test(a.str.trim())&&!/\s$/u.test(str)&&!/^\s/u.test(a.str)&&gap>Math.min(.72,Math.max(.20,prev.height*.075)))str+=' ';
  str+=a.str;
 }
 const text=nativeTemperatureRangeSource(line)?.source??str.trim(),h=Math.max(...line.map(k=>Math.hypot(k.transform[2],k.transform[3])+Math.max(0,k.transform[5]-start.transform[5])),1);
 const endpos=Math.max(...line.map(k=>k.transform[4]+k.width)),x=Math.min(...line.map(k=>k.transform[4]));
 return {text,orig:text,x,y:start.transform[5],w:Math.max(endpos-x,1),h};
}
const lineBytes=b=>JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>own(b,k)));
const runFields=(r,{oriented=false}={})=>{
 const t=own(r,'str'),m=own(r,'transform'),w=own(r,'width'),h=own(r,'height'),dir=own(r,'dir'),font=own(r,'fontName'),eol=own(r,'hasEOL');
 if(typeof t!=='string'||!t.trim()||!denseOwnDataArray(m)||oriented&&!plainArray(m)||m.length!==6||!m.every(Number.isFinite)||!Number.isFinite(w)||!Number.isFinite(h)||w<0||h<=0||
  typeof dir!=='string'||dir==='rtl'||typeof font!=='string'||typeof eol!=='boolean'||!oriented&&(Math.abs(m[1])>.2||m[0]<=0))return null;
 return [t,dir,m,w,h,eol,font];
};
// Raw text matrices are PDF user-space, not viewport coordinates. A
// cardinal source advance may be read independently of original pixel
// ownership; the old horizontal box is retained solely as a row identity.
const rotations=[0,90,180,270];
const viewportAxes={0:[1,0,0,-1],90:[0,1,1,0],180:[-1,0,0,1],270:[0,-1,-1,0]};
function rawGraph(items){
 try{
  if(!plainArray(items))return null;
  const rows=[];
  for(const r of items){
   const fields=[];
   for(const k of ['str','dir','transform','width','height','hasEOL','fontName']){
    const d=r&&Object.getOwnPropertyDescriptor(r,k);
    if(d&&!Object.hasOwn(d,'value')||!d&&r&&k in r)return null;
    const v=d?.value;
    if(k==='transform'&&v!==undefined){
     if(!plainArray(v)||v.length!==6||!v.every(Number.isFinite))return null;
     fields.push(v.slice());
    }else if(v===undefined||typeof v==='string'||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))fields.push(v);
    else return null;
   }
   rows.push(fields);
  }
  return JSON.stringify(rows);
 }catch{return null;}
}
// Immutable whole raw source lease for the exact earlier extraction
// projection used by reviewed seed rebinding. This is source identity only.
export function captureNativeRawGraphLease(raw){
 try{
  const items=own(raw,'items');
  if(!plainArray(items))return null;
  const refs=items.slice(),stamp=rawGraph(items);
  if(stamp===null)return null;
  let valid=true;
  const current=()=>{if(!valid)return false;try{return valid=own(raw,'items')===items&&same(refs,items)&&rawGraph(items)===stamp;}catch{return valid=false;}};
  return current()?current:null;
 }catch{return null;}
}
function orientedFrame(fields,view){
 const [,dir,m,w,h]=fields,rotation=own(view,'rotation'),v=own(view,'transform'),vb=own(view,'viewBox'),vw=own(view,'width'),vh=own(view,'height');
 if(dir!=='ltr'||w<=0||!rotations.includes(rotation)||!plainArray(v)||v.length!==6||!v.every(Number.isFinite)||!same(v.slice(0,4),viewportAxes[rotation])||
  !plainArray(vb)||vb.length!==4||!vb.every(Number.isFinite)||!(vb[2]>vb[0]&&vb[3]>vb[1])||![vw,vh].every(Number.isFinite)||vw<=0||vh<=0)return null;
 const u=Math.hypot(m[0],m[1]),n=Math.hypot(m[2],m[3]);if(u<=0||n<=0)return null;
 const x=m[0]/u,y=m[1]/u,nx=m[2]/n,ny=m[3]/n,tol=1e-7;
 const axes=[[1,0],[0,1],[-1,0],[0,-1]],direction=axes.findIndex(([a,b])=>Math.abs(x-a)<=tol&&Math.abs(y-b)<=tol);
 if(direction<0||Math.abs(nx+y)>tol||Math.abs(ny-x)>tol||rotation===0&&direction===0)return null;
 const [a,b]=axes[direction],start=[m[4],m[5]],end=[start[0]+w*a,start[1]+w*b];
 const project=([px,py])=>[v[0]*px+v[2]*py+v[4],v[1]*px+v[3]*py+v[5]];
 const points=[project(start),project(end),project([start[0]-h*b,start[1]+h*a]),project([end[0]-h*b,end[1]+h*a])];
 // This is a measured baseline/advance frame, not an ink bounding box.
 if(points.some(q=>q.some(t=>!Number.isFinite(t)))||points.some(([px,py])=>px<-.5||py<-.5||px>vw+.5||py>vh+.5))return null;
 return {rotation,direction:direction*90,baseline:[start,end],viewportAdvance:points};
}
const evidence=new WeakMap(),extractionOnlyEvidence=new WeakMap();
const viewBytes=v=>JSON.stringify(['width','height','rotation','viewBox','transform'].map(k=>own(v,k)));
// Only exact original native line boxes are eligible. The specialized joined
// bath box, recovered/unknown rows and blank raw items remain unmapped.
// A separately typed cardinal single-run receipt carries source only.
// For the finite typed reading lane, prove every nonmember nonblank
// original raw item's measured source frame disjoint from every selected
// native line. An unsupported/malformed foreign frame denies the reading.
// This does not establish visual ink ownership.
function typedRawFrame(item){
 const t=own(item,'str');if(typeof t!=='string'||!t.trim())return null;
 const m=own(item,'transform'),w=own(item,'width'),h=own(item,'height');
 if(!plainArray(m)||m.length!==6||!m.every(Number.isFinite)||!Number.isFinite(w)||w<=0||!Number.isFinite(h)||h<=0)return false;
 const a=Math.hypot(m[0],m[1]),b=Math.hypot(m[2],m[3]);
 if(!a||!b||Math.abs((m[0]*m[2]+m[1]*m[3])/(a*b))>1e-7)return false;
 const dx=w*m[0]/a,dy=w*m[1]/a,ex=h*m[2]/b,ey=h*m[3]/b,x=m[4],y=m[5];
 const xs=[x,x+dx,x+ex,x+dx+ex],ys=[y,y+dy,y+ey,y+dy+ey];
 return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
}
function typedSourceExclusive(row,items){
 const selected=new Set(row.indices),boxes=row.boxes.map(b=>[own(b,'x'),own(b,'y'),own(b,'x')+own(b,'w'),own(b,'y')+own(b,'h')]);
 if(boxes.some(b=>!b.every(Number.isFinite)||b[0]>=b[2]||b[1]>=b[3]))return false;
 for(const [i,item] of items.entries()){
  if(selected.has(i))continue;
  const frame=typedRawFrame(item);if(frame===false)return false;if(frame===null)continue;
  if(boxes.some(b=>frame[0]<b[2]&&frame[2]>b[0]&&frame[1]<b[3]&&frame[3]>b[1]))return false;
 }
 return true;
}
export function recordNativeItemOwnership(raw,section,lineBindings){
 extractionOnlyEvidence.delete(section);
 try{
  const items=own(raw,'items'),units=own(section,'units'),view=own(section,'view');
  const rotation=own(view,'rotation');
  if(!denseOwnDataArray(items)||!denseOwnDataArray(units)||!rotations.includes(rotation)||!(lineBindings instanceof Map))return;
  // Even a malformed/foreign line claim cannot share a raw item with any
  // other line. Gaps across a nonblank run are not source ownership.
  const allClaimed=new Set();
  for(const indices of lineBindings.values()){
   if(!denseOwnDataArray(indices))return;
   for(const n of indices){if(n===null||n===undefined)continue;if(allClaimed.has(n))return;allClaimed.add(n);}
  }
  // Preserve source-only membership for unsupported physical orientation
  // (including skew/rotated source). This native extraction already owns the
  // exact raw run/box binding. Do not require a paintable cardinal frame:
  // these receipts cannot enter physical placement or omission.
  if(units.some(u=>own(u,'boxes')?.some(b=>own(b,'noOverlay')===true))){
   const seal=captureNativeRawGraphLease(raw),selected=new Map();
   if(seal){
    for(const [ordinal,u] of units.entries()){
     const boxes=own(u,'boxes'),text=own(u,'orig');
     if(!denseOwnDataArray(boxes)||!boxes.length||boxes.some(b=>own(b,'noOverlay')!==true)||typeof text!=='string'||own(u,'text')!==text||boxes.map(b=>own(b,'text')).join(' ')!==text)continue;
     const refs=boxes.slice(),parts=[],indices=[];let valid=true;
     for(const b of boxes){const matched=lineBindings.get(b);
      if(!denseOwnDataArray(matched)||!matched.length||matched.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=items.length||i&&n<=matched[i-1])||matched.some(n=>indices.includes(n))) {valid=false;break;}
      const runs=matched.map(n=>items[n]),fields=runs.map(r=>runFields(r,{oriented:true})),bytes=lineBytes(b);
      if(fields.some(x=>!x)||lineBytes({...nativeLineSourceProjection(runs),noOverlay:true})!==bytes){valid=false;break;}
      indices.push(...matched);parts.push({b,bytes});
     }
     if(valid&&indices.length)selected.set(ordinal,{u,text,boxes,refs,parts,indices});
    }
    if(selected.size)extractionOnlyEvidence.set(section,{seal,units,refs:units.slice(),view,viewGraph:viewBytes(view),selected});
   }
  }
  const seen=new Set(),rows=[],refs=units.slice();
  for(let ordinal=0;ordinal<units.length;ordinal++){
   const u=units[ordinal],text=own(u,'text'),boxes=own(u,'boxes');
   const oriented=denseOwnDataArray(boxes)&&boxes.length===1&&own(boxes[0],'noOverlay')===true;
   if(typeof text!=='string'||!text.trim()||own(u,'orig')!==text||!denseOwnDataArray(boxes)||!boxes.length||boxes.some(b=>own(b,'noOverlay')!==oriented)||rotation!==0&&!oriented||boxes.map(b=>own(b,'text')).join(' ')!==text){rows.push(null);continue;}
   const indices=[],boxReceipts=[];let eligible=true;
   for(const box of boxes){
    const matched=lineBindings.get(box);
    if(!denseOwnDataArray(matched)||!matched.length||matched.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=items.length||i>0&&n<=matched[i-1])){eligible=false;break;}
    if(matched.some((n,i)=>i>0&&items.slice(matched[i-1]+1,n).some(k=>typeof own(k,'str')==='string'&&own(k,'str').trim()))){eligible=false;break;}
    const runs=matched.map(i=>items[i]),fields=runs.map(r=>runFields(r,{oriented}));
    const frame=oriented&&fields.length===1&&fields[0]?orientedFrame(fields[0],view):null;
    if(fields.some(x=>!x)||oriented&&!frame||matched.some(i=>seen.has(i)||indices.includes(i))||(indices.length&&matched[0]<=indices.at(-1))||
       lineBytes({...nativeLineSourceProjection(runs),noOverlay:oriented})!==lineBytes(box)){eligible=false;break;}
    const runSHA=boundedSourceSHA256(JSON.stringify(fields));
    if(!runSHA){eligible=false;break;}
    const boxBytes=lineBytes(box),stableLineSHA=boundedSourceSHA256(JSON.stringify(['native-line-source-v1',own(section,'p'),ordinal,boxReceipts.length,boxBytes,matched,fields.map(f=>f.slice(0,6))]));
    indices.push(...matched);boxReceipts.push({box,bytes:boxBytes,indices:matched.slice(),runSHA,stableLineSHA,...(boxes.length>1?{multilineRawRefs:runs.slice()}:{sourceRawRefs:runs.slice()}),...(oriented?{frame}:{})});
   }
   if(!eligible){rows.push(null);continue;}
   const sourceSHA=boundedSourceSHA256(text),geometrySHA=boundedSourceSHA256(JSON.stringify(oriented?boxReceipts.map(b=>[b.bytes,b.frame,viewBytes(view)]):boxReceipts.map(b=>b.bytes)));
   if(!sourceSHA||!geometrySHA){rows.push(null);continue;}
   for(const i of indices)seen.add(i);
   rows.push({u,text,boxes,refs:boxes.slice(),boxReceipts,indices,sourceSHA,geometrySHA,oriented});
  }
  const hasTyped=rows.some(r=>r&&!r.oriented&&readNativeTypedRole(r.text));
  const itemGraph=rows.some(r=>r?.oriented)||hasTyped?rawGraph(items):null;
  if(itemGraph===null)for(let i=0;i<rows.length;i++)if(rows[i]?.oriented)rows[i]=null;
  const hasOriented=rows.some(r=>r?.oriented);if(rotation!==0&&!hasOriented)return;
  evidence.set(section,{p:own(section,'p'),view,viewGraph:viewBytes(view),rotation,units,refs,rows,itemCount:items.length,nonblankItemCount:items.filter(x=>typeof own(x,'str')==='string'&&own(x,'str').trim()).length,...(rows.some(row=>row&&!row.oriented)?{nativeRaw:{raw,items}}:{}),...(hasOriented||hasTyped&&itemGraph!==null?{raw,items,itemRefs:items.slice(),itemGraph}:{}),typed:hasTyped&&itemGraph!==null,...(rows.some(row=>row&&!row.oriented&&row.boxReceipts.length>1)?{multilineRaw:{raw,items}}:{})});
 }catch{/* no proof is better than inferred proof */}
}
function currentNativeOwnershipPage(section){
 const r=evidence.get(section),units=own(section,'units');
 return r&&r.p===own(section,'p')&&r.view===own(section,'view')&&r.viewGraph===viewBytes(r.view)&&own(r.view,'rotation')===r.rotation&&r.units===units&&same(r.refs,units)?r:null;
}
function currentNativeOwnerRow(r,ordinal,orientedCurrent,retainedOwner=null){
 const row=r.rows[ordinal];if(!row||row.oriented&&!orientedCurrent)return null;
 const u=r.units[ordinal],boxes=own(u,'boxes');
 if(u!==row.u||own(u,'text')!==row.text||own(u,'orig')!==row.text||boxes!==row.boxes||!same(row.refs,boxes)||
  row.boxReceipts.some(b=>lineBytes(b.box)!==b.bytes))return null;
 // Only the private selected receipt can supply the initially projected immutable
 // owner, after the same current selected row/evidence/geometry check above.
 if(retainedOwner)return retainedOwner;
 return Object.freeze({ordinal,sourceSHA:row.sourceSHA,geometrySHA:row.geometrySHA,
  indices:Object.freeze(row.indices.slice()),lineItemSHAs:Object.freeze(row.boxReceipts.map(b=>b.runSHA)),role:row.oriented?'native-oriented-extraction-source-items-only':'native-extraction-source-items-only',...(row.oriented?{sourceOnly:true,paintAuthority:false,visualOwnership:'unknown'}:{})});
}
export function nativeItemOwnershipForPage(section){
 try{
  const r=currentNativeOwnershipPage(section);if(!r)return null;
  const orientedCurrent=!r.raw||own(r.raw,'items')===r.items&&same(r.itemRefs,r.items)&&r.itemGraph===rawGraph(r.items);
  const result=r.rows.map((row,ordinal)=>currentNativeOwnerRow(r,ordinal,orientedCurrent));
  const boundItemCount=result.reduce((n,row)=>n+(row?.indices.length??0),0);
  return Object.freeze({itemCount:r.itemCount,boundItemCount,unboundItemCount:r.itemCount-boundItemCount,nonblankItemCount:r.nonblankItemCount,unboundNonblankItemCount:r.nonblankItemCount-boundItemCount,rows:Object.freeze(result),
   sourceAcceptance:'unknown',visualOwnership:'unknown'});
 }catch{return null;}
}

// Exact same-extraction native owner line membership, including singleton.
export function nativeOwnedLineIndicesForPage(section,ordinal,raw){
 return readNativeOwnedLineMembershipBatch(section,[ordinal],raw)?.lines.get(ordinal)??null;
}
// A single synchronous read of the real private extraction. All selected
// raw runs still get the same exact per-owner hash, object, source geometry
// and line-item membership check. Reuse a whole-page census only INSIDE
// this call; no caller-supplied or async cached page can authorize a row.
export function readNativeOwnedLineMembershipBatch(section,ordinals,raw){
 try{
  if(!Array.isArray(ordinals)||ordinals.some(n=>!Number.isSafeInteger(n)||n<0)||new Set(ordinals).size!==ordinals.length)return null;
  const r=evidence.get(section),census=nativeItemOwnershipForPage(section),original=r?.nativeRaw;
  if(!census||!original||original.raw!==raw||own(raw,'items')!==original.items||!plainArray(original.items)||original.items.length!==census.itemCount)return null;
  const selected=new Map();
  for(const ordinal of ordinals){
   const row=r.rows[ordinal],owner=census.rows[ordinal];
   if(owner?.role!=='native-extraction-source-items-only'||!row)continue;
   const lines=[];let valid=true;
   for(let i=0;i<row.boxReceipts.length;i++){
    const b=row.boxReceipts[i],runs=b.indices.map(n=>own(original.items,String(n))),fields=runs.map(v=>runFields(v));
    if(!same(b.multilineRawRefs??b.sourceRawRefs,runs)||fields.some(v=>!v)||boundedSourceSHA256(JSON.stringify(fields))!==b.runSHA||b.runSHA!==owner.lineItemSHAs[i]||
       lineBytes({...nativeLineSourceProjection(runs),noOverlay:false})!==b.bytes){valid=false;break;}
    lines.push(Object.freeze(b.indices.slice()));
   }
   const full=lines.flat();if(valid&&lines.length&&same(full,owner.indices)&&new Set(full).size===full.length)selected.set(ordinal,Object.freeze(lines));
  }
  return Object.freeze({census,lines:selected,sourceOnly:true,paintAuthority:false});
 }catch{return null;}
}


// The ordinary visual painter may receive a second metadata object from the
// same live direct reader when its optional retained upload scene is absent.
// Re-use the original private owner extraction, never rebind native authority.
// Every raw item (including foreign neighbors, fonts and matrices) must have
// the same complete source graph, and both source objects remain live.
export function captureOrdinaryCurrentNativeOwnerRaw({section,raw,current,onStage}={}){
 const held=stage=>{try{onStage?.(stage);}catch{}return null;};
 try{
  const r=currentNativeOwnershipPage(section),original=r?.nativeRaw;
  if(!original||own(original.raw,'items')!==original.items)return held('retained-physical-original-raw-owner-held');
  if(typeof current!=='function'||current()!==true)return held('retained-physical-source-raw-live-held');
  if(raw===original.raw)return Object.freeze({raw:original.raw,current});
  const priorItems=original.items,items=own(raw,'items'),stamp=rawGraph(priorItems),actual=rawGraph(items);
  if(stamp===null||actual===null)return held(stamp===null?'retained-physical-original-raw-data-held':'retained-physical-current-raw-data-held');
  if(actual!==stamp){
   // Both graphs were already serialized by the exact comparison. Inspect
   // only the first field category, never emit names/text/coordinate values.
   const a=JSON.parse(stamp),b=JSON.parse(actual),fields=['text','direction','matrix','width','height','line-end','font'];
   if(a.length!==b.length)return held('retained-physical-source-raw-count-held');
   for(let i=0;i<a.length;i++)for(let j=0;j<fields.length;j++)if(JSON.stringify(a[i][j])!==JSON.stringify(b[i][j]))return held('retained-physical-source-raw-'+fields[j]+'-held');
   return held('retained-physical-source-raw-graph-held');
  }
  const priorRefs=priorItems.slice(),refs=items.slice();let valid=true;
  const live=()=>{if(!valid)return false;try{return valid=current()===true&&currentNativeOwnershipPage(section)===r&&own(original.raw,'items')===priorItems&&own(raw,'items')===items&&same(priorRefs,priorItems)&&same(refs,items)&&rawGraph(priorItems)===stamp&&rawGraph(items)===stamp;}catch{return valid=false;}};
  return live()?Object.freeze({raw:original.raw,current:live}):held('retained-physical-source-raw-live-held');
 }catch{return held('retained-physical-source-raw-data-held');}
}

const documentBindings=new WeakMap();
export function bindNativeItemOwnershipDocument(sections,edition){
 if(!denseOwnDataArray(sections)||typeof edition!=='string'||!/^[a-f0-9]{64}$/u.test(edition))return ()=>null;
 const refs=sections.slice();
 function nativeSourceItemAt(page){return nativeItemOwnershipForDocument(this,page);}
 documentBindings.set(nativeSourceItemAt,{sections,edition,refs});
 return nativeSourceItemAt;
}
function currentNativeOwnershipDocumentSection(doc,page){
 const b=documentBindings.get(own(doc,'nativeSourceItemAt'));
 if(!b||own(doc,'fileDigest')!==b.edition||own(doc,'sections')!==b.sections||!same(b.refs,b.sections)||
    !Number.isSafeInteger(page)||page<1||page>b.sections.length)return null;
 const section=b.sections[page-1];return own(section,'p')===page?section:null;
}
// A closed group receipt for source-only reading of an independently
// identified compact original roster. No physical native ownership API is
// changed. The full raw graph, source section and every selected original
// line object remain exact; any mutation or re-record invalidates the lease.
export function captureNativeExtractionOnlyGroup(doc,page,ordinals){
 try{
  const section=currentNativeOwnershipDocumentSection(doc,page),r=section&&extractionOnlyEvidence.get(section);
  if(!r||!Array.isArray(ordinals)||!ordinals.length||new Set(ordinals).size!==ordinals.length)return null;
  const rows=ordinals.map(n=>r.selected.get(n));if(rows.some(x=>!x))return null;
  const indices=rows.flatMap(x=>x.indices);if(new Set(indices).size!==indices.length)return null;
  const owners=Object.freeze(rows.map((x,i)=>Object.freeze({ordinal:ordinals[i],sourceSHA:boundedSourceSHA256(x.text),indices:Object.freeze(x.indices.slice()),role:'native-exact-extraction-reading-only'})));
  let valid=true;const current=()=>{if(!valid)return false;try{return valid=currentNativeOwnershipDocumentSection(doc,page)===section&&extractionOnlyEvidence.get(section)===r&&own(section,'units')===r.units&&same(r.refs,r.units)&&own(section,'view')===r.view&&viewBytes(r.view)===r.viewGraph&&r.seal()&&rows.every((x,i)=>r.units[ordinals[i]]===x.u&&own(x.u,'orig')===x.text&&own(x.u,'text')===x.text&&own(x.u,'boxes')===x.boxes&&same(x.refs,x.boxes)&&x.parts.every(p=>lineBytes(p.b)===p.bytes));}catch{return valid=false;}};
  return current()?Object.freeze({owners,current,sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
}
export function nativeItemOwnershipForDocument(doc,page){
 const section=currentNativeOwnershipDocumentSection(doc,page);return section?nativeItemOwnershipForPage(section):null;
}
// A source-only snapshot for an existing finite closed scoped Save plan.
// The raw items never come from an uploaded receipt or reconstructed guess.
// Independently recheck every selected line against the actual extraction.
export function captureCurrentScopedNativeRaw(doc,page,ordinals){
 try{
  const section=currentNativeOwnershipDocumentSection(doc,page),r=section&&currentNativeOwnershipPage(section),original=r?.nativeRaw;
  if(!original||!Array.isArray(ordinals)||!ordinals.length||ordinals.length>4||new Set(ordinals).size!==ordinals.length)return null;
  const raw=original.raw,seal=captureNativeRawGraphLease(raw);
  const lines=()=>ordinals.every(i=>nativeOwnedLineIndicesForPage(section,i,raw));
  if(!seal?.()||!lines())return null;
  const items=Object.freeze(original.items.map(item=>Object.freeze({...item,...(Array.isArray(item.transform)?{transform:Object.freeze(item.transform.slice())}:{})})));
  let valid=true;const current=()=>{try{return valid=valid&&currentNativeOwnershipDocumentSection(doc,page)===section&&currentNativeOwnershipPage(section)===r&&seal()&&lines();}catch{return valid=false;}};
  return current()?Object.freeze({items,current,sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
}

// Private selected-only reproof after the initial whole-page roster and exact
// selected raw hashes. Foreign per-row results were never used by this
// ordinary horizontal owner reader; all page refs and selected geometry
// still use the identical validators. Re-recorded evidence cannot replay.
function selectedNativeOwnershipForMembership(doc,page,ordinal,prior){
 const section=currentNativeOwnershipDocumentSection(doc,page),r=section&&currentNativeOwnershipPage(section);
 if(!r||section!==prior.section||r!==prior.evidence||r.rows[ordinal]!==prior.row||r.rows[ordinal]?.oriented!==false)return null;
 const row=currentNativeOwnerRow(r,ordinal,false,prior.owner);
 return row?{section,r,row,itemCount:r.itemCount}:null;
}

// Exact selected original source proof for only an already recognized
// closed typed reading. Keep the raw item graph live; aliases are not part of
// the portable reuse key, which is bound to immutable edition+source geometry.
// Reusable private selected horizontal owner reader. The first read is the
// complete existing document/page roster. No caller-supplied row or hash is
// accepted, and a current selected result conveys source-only ownership.
export function captureNativeItemOwnershipRowsForDocument(doc,page,ordinals){
 try{
  if(!Array.isArray(ordinals)||ordinals.some(i=>!Number.isSafeInteger(i)||i<0)||new Set(ordinals).size!==ordinals.length)return null;
  const section=currentNativeOwnershipDocumentSection(doc,page),r=evidence.get(section),proof=section&&nativeItemOwnershipForPage(section);
  if(!section||!r||evidence.get(section)!==r||!proof)return null;
  const selections=new Map();
  for(const ordinal of ordinals){
   const owner=proof.rows[ordinal],row=r.rows[ordinal];
   if(!row||row.oriented!==false||owner?.role!=='native-extraction-source-items-only')continue;
   const prior=Object.freeze({section,evidence:r,row,owner});let valid=true;
   const read=()=>{if(!valid)return null;try{const now=selectedNativeOwnershipForMembership(doc,page,ordinal,prior);if(!now){valid=false;return null;}return now.row;}catch{valid=false;return null;}};
   selections.set(ordinal,Object.freeze({owner,read,current:()=>!!read()}));
  }
  return selections;
 }catch{return null;}
}
export function captureNativeItemOwnershipRowForDocument(doc,page,ordinal){
 return captureNativeItemOwnershipRowsForDocument(doc,page,[ordinal])?.get(ordinal)??null;
}
export function nativeTypedRoleOwnershipForDocument(doc,page,ordinal){
 try{
  if(!Number.isSafeInteger(ordinal)||ordinal<0)return null;
  const current=nativeItemOwnershipForDocument(doc,page),proof=current?.rows[ordinal],section=doc.sections[page-1],r=evidence.get(section),row=r?.rows[ordinal];
  if(!r?.typed||!row||proof?.role!=='native-extraction-source-items-only'||!readNativeTypedRole(row.text)||
     own(r.raw,'items')!==r.items||!same(r.itemRefs,r.items)||r.itemGraph!==rawGraph(r.items)||!typedSourceExclusive(row,r.items))return null;
  return proof;
 }catch{return null;}
}
// Cross-reader diagnostic identity for an exact multi-line extraction.
// The original fontName remains in the private runSHA. PDF.js raw text
// extraction does not expose a canonical original font identity; its
// document-local alias cannot be compared between independent readers.
// This excludes only that alias, includes exact original line membership,
// and is never used to authorize original source style or physical paint.
export function nativeStableLineSourceSHAForDocument(doc,page,ordinal,tile){
 try{
  if(!Number.isSafeInteger(ordinal)||ordinal<0||!Number.isSafeInteger(tile)||tile<0)return null;
  const current=nativeItemOwnershipForDocument(doc,page),r=current?.rows[ordinal],saved=evidence.get(doc.sections[page-1])?.rows[ordinal]?.boxReceipts[tile];
  return r?.role==='native-extraction-source-items-only'&&r.lineItemSHAs.length>1&&saved?.runSHA===r.lineItemSHAs[tile]&&saved.stableLineSHA?saved.stableLineSHA:null;
 }catch{return null;}
}

// Validate the same document binding once for the whole ordered native
// graph rather than repeating an O(page-count) reference check per page.
export function nativeItemOwnershipForDocumentPages(doc){
 const b=documentBindings.get(own(doc,'nativeSourceItemAt'));
 if(!b||own(doc,'fileDigest')!==b.edition||own(doc,'sections')!==b.sections||!same(b.refs,b.sections))return null;
 const out=b.sections.map((s,i)=>own(s,'p')===i+1?nativeItemOwnershipForPage(s):null);
 return out.every(Boolean)?out:null;
}

// Read-only exact independently reopened single-line source; font aliases
// remain document-local. The caller separately verifies the live font/ink
// and receives no placement or semantic authority from this comparison.
export function nativeSingleLineRawSourceMatches(doc,page,ordinal,items){
 try{
  const proof=nativeItemOwnershipForDocument(doc,page),section=doc?.sections?.[page-1],saved=evidence.get(section)?.rows[ordinal]?.boxReceipts[0],row=proof?.rows[ordinal];
  if(row?.role!=='native-extraction-source-items-only'||row.lineItemSHAs.length!==1||!saved?.stableLineSHA||!Array.isArray(items)||items.length!==proof.itemCount)return false;
  const fields=saved.indices.map(i=>runFields(items[i]));
  return fields.every(Boolean)&&boundedSourceSHA256(JSON.stringify(['native-line-source-v1',page,ordinal,0,saved.bytes,saved.indices,fields.map(f=>f.slice(0,6))]))===saved.stableLineSHA;
 }catch{return false;}
}


// Stable exact multiline source reading anchor, never placement authority.
// Retain only references to the original selected raw items (no duplicate
// source bytes). Recompute every selected full run hash including the current
// font alias, and the existing portable stable line hash. A changed raw
// item/geometry cannot certify another complete reading by equal target.
// Only a private receipt capture can supply previously independently hashed
// preimages. Current reads still rebind every actual selected raw run, page
// owner, native line geometry and ordered membership. Literal equality is
// strictly at least as strong as repeating the same bounded digest.
function verifyNativeOwnedMultiline(doc,page,ordinal,includeLines=false,allowSingle=false,prior=null,allowWide=false,initial=null){
 try{
  if(!Number.isSafeInteger(ordinal)||ordinal<0)return null;
  const selected=prior||initial?selectedNativeOwnershipForMembership(doc,page,ordinal,prior??initial):null;
  if((prior||initial)&&!selected)return null;
  const proof=prior||initial?null:nativeItemOwnershipForDocument(doc,page),section=selected?.section??doc?.sections?.[page-1],r=selected?.r??evidence.get(section),row=selected?.row??proof?.rows[ordinal],saved=r?.rows[ordinal],itemCount=selected?.itemCount??proof?.itemCount,single=allowSingle&&row?.lineItemSHAs.length===1,raw=single?r?.nativeRaw:r?.multilineRaw;
  if(row?.role!=='native-extraction-source-items-only'||!saved||!raw||own(raw.raw,'items')!==raw.items||!Array.isArray(raw.items)||Object.getPrototypeOf(raw.items)!==Array.prototype||raw.items.length!==itemCount||
    row.lineItemSHAs.length<(allowSingle?1:2)||row.lineItemSHAs.length>(allowWide?itemCount:20)||saved.boxReceipts.length!==row.lineItemSHAs.length)return null;
  const stable=[],lines=includeLines?[]:null,preimages=includeLines&&!prior?[]:null;
  if(prior&&prior.lines.length!==saved.boxReceipts.length)return null;
  for(const [i,b] of saved.boxReceipts.entries()){
   const runs=b.indices.map(index=>own(raw.items,String(index)));
   const refs=single?b.sourceRawRefs:b.multilineRawRefs;
   if(!refs||!same(refs,runs)||runs.some(v=>!plainArray(own(v,'transform'))))return null;
   const fields=runs.map(v=>runFields(v));if(fields.some(v=>!v)||b.runSHA!==row.lineItemSHAs[i])return null;
   const runPreimage=JSON.stringify(fields),stablePreimage=JSON.stringify(['native-line-source-v1',page,ordinal,i,b.bytes,b.indices,fields.map(f=>f.slice(0,6))]),old=prior?.lines[i];
   if(old?(old.runPreimage!==runPreimage||old.runSHA!==b.runSHA):(boundedSourceSHA256(runPreimage)!==b.runSHA))return null;
   const sha=old?(old.stablePreimage===stablePreimage?old.stableLineSHA:null):boundedSourceSHA256(stablePreimage);
   if(!sha||sha!==b.stableLineSHA)return null;
   if(preimages)preimages.push(Object.freeze({runPreimage,runSHA:b.runSHA,stablePreimage,stableLineSHA:sha}));
   stable.push(sha);
   if(lines)lines.push(Object.freeze({indices:Object.freeze(b.indices.slice()),stableLineSHA:sha}));
  }
  const anchorPreimage=JSON.stringify(['reviewed-complete-native-owner-v1',page,ordinal,row.sourceSHA,row.geometrySHA,row.indices,stable]);
  const anchorSHA=prior?(prior.anchorPreimage===anchorPreimage?prior.anchorSHA:null):boundedSourceSHA256(anchorPreimage);
  if(!lines)return anchorSHA;
  const indices=lines.flatMap(l=>l.indices);
  if(!anchorSHA||!same(indices,row.indices)||new Set(indices).size!==indices.length||indices.some((n,i)=>!Number.isSafeInteger(n)||n<0||i&&n<=indices[i-1]))return null;
  return {anchorSHA,lines:Object.freeze(lines),section,unit:saved.u,row,...(preimages?{preimages:Object.freeze({lines:Object.freeze(preimages),anchorPreimage,anchorSHA,section,evidence:r,row:saved,owner:row})}:{})};
 }catch{return null;}
}

export function nativeOwnedMultilineAnchorForDocument(doc,page,ordinal){
 return verifyNativeOwnedMultiline(doc,page,ordinal);
}
// Read-only line membership of the same exact source proof, never physical
// ownership or approval. Only the private live receipt can be re-read;
// copied arrays/objects or a foreign document cannot supply authority.
const nativeMultilineLineReceipts=new WeakMap();
function captureNativeOwnedLineMembership(doc,page,ordinal,allowSingle,allowWide=false,initial=null){
 try{
  const value=verifyNativeOwnedMultiline(doc,page,ordinal,true,allowSingle,null,allowWide,initial);if(!value)return null;
  const {anchorSHA,lines,section,unit,preimages}=value,stamp=JSON.stringify([anchorSHA,lines]);if(!preimages)return null;let valid=true;
  // The same private reproof already reads the full current owner row
  // while verifying selected raw line membership. Return that exact row
  // internally so callers needing both facts do not repeat the owner scan.
  const readCurrentOwner=()=>{if(!valid)return null;try{
   const now=verifyNativeOwnedMultiline(doc,page,ordinal,true,allowSingle,preimages,allowWide);valid=now?.section===section&&now?.unit===unit&&JSON.stringify([now.anchorSHA,now.lines])===stamp;
   return valid?now.row:null;
  }catch{valid=false;return null;}};
  const current=()=>!!readCurrentOwner();
  const receipt=Object.freeze({anchorSHA,lines,current});nativeMultilineLineReceipts.set(receipt,{doc,page,ordinal,current,readCurrentOwner});
  return receipt;
 }catch{return null;}
}
export function nativeOwnedMultilineLineIndicesForDocument(doc,page,ordinal){return captureNativeOwnedLineMembership(doc,page,ordinal,false);}
// Exact selected original line(s), including a single authored line;
// same private raw membership and currentness, no altered old entry point.
export function nativeOwnedPrimaryLineIndicesForDocument(doc,page,ordinal){return captureNativeOwnedLineMembership(doc,page,ordinal,true);}
// Ordinary complete source uses actual selected raw item count, not a fixed line count.
export function nativeOwnedOrdinaryLineIndicesForDocument(doc,page,ordinal){return captureNativeOwnedLineMembership(doc,page,ordinal,true,true);}
// Ordinary page roster: the same independently checked native source census
// is acquired once; each selected owner still verifies its own live raw
// runs, geometry, ordered membership and stable hashes. No caller-supplied
// proof, no paint/approval authority, no changed strict singleton path.
export function captureNativeOwnedOrdinaryLineMemberships(doc,page,ordinals){
 try{
  if(!Array.isArray(ordinals)||ordinals.some(i=>!Number.isSafeInteger(i)||i<0)||new Set(ordinals).size!==ordinals.length)return null;
  const section=currentNativeOwnershipDocumentSection(doc,page),r=section&&currentNativeOwnershipPage(section),proof=section&&nativeItemOwnershipForPage(section);if(!r||!proof)return null;
  const result=new Map();for(const ordinal of ordinals){const row=r.rows[ordinal],owner=proof.rows[ordinal];if(!row||row.oriented!==false||owner?.role!=='native-extraction-source-items-only')continue;
   const initial=Object.freeze({section,evidence:r,row,owner}),membership=captureNativeOwnedLineMembership(doc,page,ordinal,true,true,initial);if(membership)result.set(ordinal,membership);
  }return result;
 }catch{return null;}
}

export function readNativeOwnedMultilineLineIndices(receipt,{doc,page,ordinal}={}){
 try{const r=nativeMultilineLineReceipts.get(receipt);return r?.doc===doc&&r.page===page&&r.ordinal===ordinal&&r.current()?receipt:null;}catch{return null;}
}

// One atomic read of the exact private membership and its owner row,
// from the SAME live verification; no caller-provided or cached owner,
// no visual/paint authority and no altered standalone receipt contract.
export function readNativeOwnedMultilineLineIndicesAndOwner(receipt,{doc,page,ordinal}={}){
 try{const r=nativeMultilineLineReceipts.get(receipt);if(!r||r.doc!==doc||r.page!==page||r.ordinal!==ordinal)return null;
  const owner=r.readCurrentOwner();return owner?Object.freeze({receipt,owner}):null;
 }catch{return null;}
}

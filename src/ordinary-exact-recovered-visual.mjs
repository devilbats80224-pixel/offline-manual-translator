// Ordinary draft-only placement for exact authenticated recovered readings.
// One selected-only source render, retained actual source/host pixels. No
// mutation of raw native rows, learning, native worker/save authority.
import {prepareExactRecoveredRetainedBodyReading,prepareExactRecoveredRetainedGroups} from './exact-recovered-retained-body-reading.mjs';
import {readCurrentRetainedOrdinaryGroups} from './retained-reading-alignment.mjs';
import {captureCurrentLocalMultilineReadings} from './pdf-local-multiline-preview.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {readSplitClipNativeInput} from './native-split-clip-runtime.mjs';
import {nativeItemOwnershipForPage,nativeOwnedLineIndicesForPage} from './native-item-ownership.mjs';
import {captureBoundedNativeLogicalStyleTranscript,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows} from './native-recovered-line-matching.mjs';
import {bindOrdinaryPreviewDisplayShows,recoveredNativeDisplayTaskFinished} from './native-recovered-display-binding.mjs';
import {bindAdaptiveGroupedAlphaPaintFilter,bindAdaptiveAlphaPaintFilter} from './pdf-native-display-replacement.mjs';
import {adjacentOperatorSnapshot,captureAdjacentOperatorCurrent} from './rotated-native-frame.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),compact=s=>s.normalize('NFC').replace(/\s/gu,''),contains=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3],overlap=(a,b)=>a[0]<b[2]&&a[1]<b[3]&&b[0]<a[2]&&b[1]<a[3],union=qs=>[Math.min(...qs.map(q=>q[0])),Math.min(...qs.map(q=>q[1])),Math.max(...qs.map(q=>q[2])),Math.max(...qs.map(q=>q[3]))];
const project=(q,v)=>{const a=v.convertToViewportPoint(q[0],q[3]),b=v.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];};
const scope=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
// Natural CJK line wrapping keeps each printed ASCII identifier/brand
// intact. Never split a SKU to satisfy a source-derived display width.
export function exactOrdinaryReadingLineTokens(text){
 if(typeof text!=='string')return [];
 return text.match(/[\p{Script=Latin}\d][\p{Script=Latin}\d®™._+\/-]*|[^]/gu)??[];
}
// Native text extraction can expand Latin presentation ligatures while
// the actual SHOW transcript preserves their Unicode glyph names. This
// narrowly expands only those seven Latin forms for a second exact
// *ordinary* source comparison; damaged glyphs and all other characters
// remain as printed. Actual operator IDs and bounds are unchanged.
export function matchOrdinaryRecoveredLatinLine(rows,scope,original){
 const direct=matchBoundedNativeLineShows(rows,scope,original);if(direct?.length)return direct;
 if(!Array.isArray(rows)||typeof original!=='string'||!rows.some(r=>/[\uFB00-\uFB06]/u.test(r?.text??'')))return direct;
 return matchBoundedNativeLineShows(rows.map(r=>({...r,text:typeof r.text==='string'?r.text.replace(/[\uFB00-\uFB06]/gu,ch=>ch.normalize('NFKC')):r.text})),scope,original);
}
const white=(d,k)=>d[k]===255&&d[k+1]===255&&d[k+2]===255&&d[k+3]===255;
// Capture only the actual union of source glyph supports and authored target
// bounds. The private final buffer is copied, so later callers cannot change
// a receipt. This is ordinary mounted preview only, not a Save/native token.
export function captureOrdinaryMountedOwnerScopes({host,final,before=null,original=null,placements,current}={}){
 try{
  const W=host?.canvas?.width,H=host?.canvas?.height;if(!Number.isSafeInteger(W)||!Number.isSafeInteger(H)||W<1||H<1||final?.length!==W*H*4||!Array.isArray(placements)||!placements.length||typeof current!=='function'||!current())return null;
  const receipts=new Map();
  for(const p of placements){
   if(!Number.isSafeInteger(p.ordinal)||receipts.has(p.ordinal)||!p.sourceSupports?.length||!p.boxes?.length)return null;
   const scopes=[...p.sourceSupports,...p.boxes];if(scopes.some(q=>!rect(q)||!q.every(Number.isSafeInteger)||q[0]<0||q[1]<0||q[2]>W||q[3]>H))return null;
   const [l,t,r,b]=union(scopes),w=r-l,h=b-t,mask=new Uint8Array(w*h);
   // One local readback per owner rather than one canvas call per original
   // SHOW. Check only the exact union; unrelated pixels in its rectangular
   // readback envelope are deliberately ignored.
   for(const q of scopes)for(let y=q[1];y<q[3];y++)mask.fill(1,(y-t)*w+q[0]-l,(y-t)*w+q[2]-l);
   const capture=plane=>{const bytes=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++){const at=((t+y)*W+l)*4;bytes.set(plane.subarray(at,at+w*4),y*w*4);}return bytes;};
   const expected=capture(final),originalExpected=before&&original?.length===W*H*4?capture(original):null;
   if(before&&!originalExpected)return null;
   const matches=(data,bytes)=>{for(let k=0;k<mask.length;k++)if(mask[k])for(let c=0;c<4;c++)if(data[4*k+c]!==bytes[4*k+c])return false;return true;};let active=true;
   receipts.set(p.ordinal,()=>{try{return active=active&&host.canvas.width===W&&host.canvas.height===H&&matches(host.getImageData(l,t,w,h).data,expected)&&(!originalExpected||before.width===W&&before.height===H&&matches(before.getContext('2d').getImageData(l,t,w,h).data,originalExpected));}catch{return active=false;}});
  }
  let sourceLive=true;const validSource=()=>{try{return sourceLive=sourceLive&&current();}catch{return sourceLive=false;}};const ownerCurrent=ordinal=>validSource()&&receipts.get(ordinal)?.()===true;
  return Object.freeze({ownerCurrent,current:()=>validSource()&&[...receipts.values()].map(check=>check()).every(Boolean),visualDraftOnly:true,saveAuthority:false});
 }catch{return null;}
}
export async function prepareOrdinaryExactRecoveredVisual({doc,section,page,raw,list,OPS,byUnit,terms,body=null,selectedOrdinals=null,readPrimary=()=>null,approvedReadings=[],viewport,before,host,createCanvas,annotations=[],font='Noto Sans CJK TC',blocked,current,onStage}={}){
 const note=x=>{try{onStage?.(x);}catch{}},hold=x=>{note(x);return null;},held=[],made=[];
 try{
  if(!current?.()||typeof blocked!=='function'||!(byUnit instanceof Map)||doc.sections[section.p-1]!==section||page.pageNumber!==section.p||page.rotate!==0||!same(page.getViewport({scale:viewport.scale}).transform,viewport.transform)||before===host.canvas||before.width!==host.canvas.width||before.height!==host.canvas.height||before.width!==Math.ceil(viewport.width)||before.height!==Math.ceil(viewport.height))return hold('scene');
  const owners=nativeItemOwnershipForPage(section),seal=adjacentOperatorSnapshot(list,{retainCurrent:true}),opCurrent=seal&&captureAdjacentOperatorCurrent(list,seal),stamp=JSON.stringify(raw.items),trace=captureBoundedNativeLogicalStyleTranscript(page,list,OPS);
  if(!owners||!opCurrent||!trace||trace.modes.length)return hold('source-transcript');
  const rows=[],used=new Set(),allRaw=new Set();
  const retained=body?readCurrentRetainedOrdinaryGroups({doc,page:section.p,body,current,blocked:(p,i)=>blocked(section.units[i],section.units[i].orig)}):[];
  const ordinary=body?captureCurrentLocalMultilineReadings({section,body:body[section.p-1],current,blocked:u=>blocked(u,u.orig),readPrimary,approvedReadings}):[];
  const gather=(i,u,requireDamaged)=>{
   const token=byUnit.get(u),proof=readSplitClipNativeInput(token,doc,section.p,u),owner=owners.rows[i],membership=nativeOwnedLineIndicesForPage(section,i,raw);
   if(requireDamaged&&!proof||owner?.role!=='native-extraction-source-items-only'||!membership||membership.length!==u.boxes.length||!same(membership.flat(),owner.indices))return {hold:'raw-owner'};
   const lines=[];for(const [j,b]of u.boxes.entries()){
    const q=scope(b),matches=matchOrdinaryRecoveredLatinLine(trace.out,q,b.text),actual=matches?.length===1?matches[0].map(k=>trace.out[k]):null;
    if(!actual?.length||compact(membership[j].map(k=>raw.items[k].str).join(''))!==compact(b.text)||actual.some(r=>!r.style||!rect(r.bounds)||!r.eligible||used.has(r.i)))break;
    const inks=new Set(actual.map(r=>r.style.ink));if(inks.size!==1||!/^#[0-9a-f]{6}$/iu.test(actual[0].style.ink))break;
    const ids=actual.map(r=>r.i),supports=actual.map(r=>project(r.bounds,viewport));lines.push({ids,supports,q:project(q,viewport),style:actual[0].style,styles:actual.map(r=>r.style),text:b.text});
   }
   if(lines.length!==u.boxes.length||requireDamaged&&(!proof.operators.every(n=>lines.some(r=>r.ids.includes(n)))||proof.rawIndices.some(n=>!owner.indices.includes(n))))return {hold:'show-owner'};
   return {lines,raw:owner.indices};
  };
  const add=(ordinals,reading,parts)=>{
   const ordinal=ordinals[0],bad=parts.find(q=>q.hold);if(bad){held.push({ordinal,ordinals,stage:bad.hold});return false;}
   const lines=parts.flatMap(q=>q.lines),raw=parts.flatMap(q=>q.raw),supports=lines.flatMap(r=>r.supports),ids=lines.flatMap(r=>r.ids);
   if(ids.some((n,j)=>j&&n<=ids[j-1]||used.has(n))||raw.some(n=>allRaw.has(n))||new Set(raw).size!==raw.length){held.push({ordinal,ordinals,stage:'shared-owner'});return false;}
   ids.forEach(n=>used.add(n));raw.forEach(n=>allRaw.add(n));rows.push({ordinal,ordinals,reading,lines,supports,ids,raw,scope:union(lines.map(r=>r.q))});return true;
  };
  const grouped=new Set();
  for(const r of prepareExactRecoveredRetainedGroups({doc,section,byUnit,terms,current,blocked})){
   // A whole paragraph cannot remove just its remaining fragment or claim
   // an already placed neighbour. Existing owner pixels remain unchanged.
   if(selectedOrdinals&&!r.ordinals.every(i=>selectedOrdinals.includes(i)))continue;
   r.ordinals.forEach(i=>grouped.add(i));
   add(r.ordinals,r,r.ordinals.map(i=>gather(i,section.units[i],section.units[i].orig.includes('\ufffd'))));
  }
  for(const [i,u]of section.units.entries()){
   if(grouped.has(i)||selectedOrdinals&&!selectedOrdinals.includes(i))continue;
   const token=byUnit.get(u),recovered=prepareExactRecoveredRetainedBodyReading({token,doc,page:section.p,unit:u,terms,current,blocked});
   const old=retained.find(r=>r.indices.length===1&&r.indices[0]===i&&r.disposition==='reading-complete'),direct=ordinary.find(r=>r.ordinal===i),candidate=old?{source:old.source,text:old.target,current:old.current}:direct?{source:direct.source,text:direct.target,current:direct.current}:null;
   const reading=recovered??(!token&&!u.orig.includes('\ufffd')&&candidate&&printedNumericInvariant(candidate.source,candidate.text).exact&&admitsDomainSentence(candidate.source,candidate.text)&&conditionScreen(candidate.source,candidate.text)&&exactBrandOrder(candidate.source,candidate.text)?candidate:null);
   if(!reading)continue;add([i],reading,[gather(i,u,!!recovered)]);
  }
  if(!rows.length)return hold('no-source-owners');
  const groups=rows.flatMap(r=>r.lines.map(l=>l.ids)).sort((a,b)=>a[0]-b[0]),hashes=reviewedSingletonSelectedRawSHAs(list,OPS,groups);
  if(!hashes)return hold('show-hash');
  const geometry=atomicSourceProtectedGeometry(raw,allRaw,list,viewport.viewBox,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true}),raster=rasterBounds(list,OPS);
  if(!geometry||!Array.isArray(raster)||raster.some(r=>!rect(r))||annotations.some(a=>!rect(a.rect)))return hold('protected-inventory');
  // All actual non-text/raster/link pixels are preserved by the selected
  // alpha-only transaction; foreign text/raster/annotations are protected
  // geometrically as well. Vector envelopes do not substitute for actual
  // painted ink on independently white target pixels.
  const hard=[...geometry.filter(r=>r.kind!=='vector').map(r=>r.scope),...raster,...annotations.map(a=>a.rect)].map(q=>project(q,viewport)),protectedAt=(x,y)=>hard.some(q=>contains(q,x,y));
  const W=before.width,H=before.height,old=before.getContext('2d').getImageData(0,0,W,H),prior=host.getImageData(0,0,W,H),make=(w,h)=>{const c=createCanvas(w,h);if(!c||c===before||c===host.canvas||made.includes(c)||c.width!==w||c.height!==h)throw Error('canvas');made.push(c);return c;};let active=true;
  const live=()=>{try{return active=active&&current()&&opCurrent()&&JSON.stringify(raw.items)===stamp&&rows.every(r=>r.reading.current());}catch{return active=false;}};
  // One shared selected-only clean plane at the exact retained display
  // viewport (zero original redraws). Offset crops can change raster
  // sampling and therefore cannot certify unchanged foreign pixels.
  const crop=[0,0,W,H],[L,T,R,B]=crop,w=R-L,h=B-T;if(L<0||T<0||R>W||B>H)return hold('crop');
  const clean=make(w,h),g=clean.getContext('2d',{willReadFrequently:true}),lv=viewport;let binding,alpha,display,failed=false,task;
  const filter=(i,actual)=>{if(failed)return false;if(!binding){display=actual;binding=bindOrdinaryPreviewDisplayShows({sourceList:list,displayList:actual,ops:OPS,groups,hashes});alpha=binding&&(binding.groups.length===1?bindAdaptiveAlphaPaintFilter(binding.groups[0],binding.count,OPS.showText,g):bindAdaptiveGroupedAlphaPaintFilter(binding.groups,binding.count,OPS.showText,g));}if(!binding?.sameList(actual)||!alpha){failed=true;return false;}return alpha.filter(i,actual);};
  try{task=page.render({canvas:clean,viewport:lv,background:'white',operationsFilter:filter});task.onContinue=resume=>{const deadline=Date.now()+3000;const wait=()=>{if(task._internalRenderTask?.operatorList?.lastChunk===true){resume();return;}if(Date.now()>deadline){failed=true;task.cancel();return;}setTimeout(wait,0);};wait();};await task.promise;}finally{alpha?.restore();}
  if(failed||!binding?.current()||!alpha?.complete()||!recoveredNativeDisplayTaskFinished(task,page,clean,lv,filter,display)||!live())return hold('selected-render');
  const cleaned=g.getImageData(0,0,w,h).data,deltas=rows.map(()=>[]),invalid=new Set();let outside=0,samples=[];
  for(let k=0;k<cleaned.length;k+=4){const x=L+k/4%w,y=T+Math.floor(k/4/w),j=(y*W+x)*4;if(eq(cleaned.subarray(k,k+4),old.data.subarray(j,j+4)))continue;
   const own=rows.flatMap((r,i)=>r.supports.some(q=>contains(q,x,y))?[i]:[]);if(own.length!==1){outside++;if(samples.length<8)samples.push([x,y,[...old.data.subarray(j,j+4)],[...cleaned.subarray(k,k+4)]]);continue;}if(protectedAt(x,y)||cleaned[k+3]!==255||!eq(prior.data.subarray(j,j+4),old.data.subarray(j,j+4))&&!eq(prior.data.subarray(j,j+4),cleaned.subarray(k,k+4))){invalid.add(own[0]);continue;}deltas[own[0]].push([j,k]);}
  if(outside){note('source-exterior-samples-'+JSON.stringify(samples));return hold('source-exterior-pixel-'+outside);}note('selected-clean-current');
  const output=host.createImageData(W,H);output.data.set(prior.data);const placements=[],committed=[];
  for(const [i,r]of rows.entries()){
   if(invalid.has(i)||!deltas[i].length){held.push({ordinal:r.ordinal,stage:'protected-source'});continue;}
   const base=output.data.slice();for(const [j,k]of deltas[i])base.set(cleaned.subarray(k,k+4),j);
   const q=r.scope,[l,t,rr,b]=q,ww=rr-l,hh=b-t,layer=make(ww,hh),ctx=layer.getContext('2d',{willReadFrequently:true});const color=r.lines[0].style.ink;if(r.lines.some(l=>l.style.ink!==color)){held.push({ordinal:r.ordinal,stage:'mixed-color'});continue;}const rgb=color.slice(1).match(/../g).map(s=>parseInt(s,16));
   const nominal=Math.min(...r.lines.map(l=>l.q[3]-l.q[1]))*.9,min=8*viewport.scale,other=rows.filter(x=>x!==r).flatMap(x=>x.supports);let target;
   ctx.fillStyle=color;ctx.textBaseline='alphabetic';
   for(let size=nominal;size>=min;size-=viewport.scale*.5){ctx.font=(r.lines.every(l=>l.styles.every(s=>s.bold))?'bold ':'')+size+'px "'+font+'"';const lines=[];let line='';for(const ch of exactOrdinaryReadingLineTokens(r.reading.text)){if(line&&ctx.measureText(line+ch).width>ww-2){lines.push(line);line=ch;}else line+=ch;}if(line)lines.push(line);const lh=Math.ceil(size*1.2),height=lh*lines.length;if(!lines.length||height>hh||lines.join('')!==r.reading.text||lines.some(s=>ctx.measureText(s).width>ww-2))continue;
    ctx.clearRect(0,0,ww,hh);const boxes=[];for(const [n,s]of lines.entries()){const x=1,y=Math.floor((hh-height)/2+size+lh*n),m=ctx.measureText(s);ctx.fillText(s,x,y);boxes.push([l+Math.floor(x-m.actualBoundingBoxLeft),t+Math.floor(y-m.actualBoundingBoxAscent),l+Math.ceil(x+m.actualBoundingBoxRight),t+Math.ceil(y+m.actualBoundingBoxDescent)]);}
    const mask=ctx.getImageData(0,0,ww,hh).data,ink=[];let bad=false;for(let k=0;k<mask.length;k+=4){if(!mask[k+3])continue;const x=l+k/4%ww,y=t+Math.floor(k/4/ww),j=(y*W+x)*4;if(protectedAt(x,y)||other.some(q=>contains(q,x,y))||committed.some(q=>contains(q,x,y))||!white(base,j)||!boxes.some(q=>contains(q,x,y))){bad=true;break;}ink.push([j,mask[k+3]]);}
    if(!bad&&ink.length>=30&&boxes.every(rect)){target={ink,boxes,size};break;}
   }
   if(!target){held.push({ordinal:r.ordinal,stage:'target-fit'});continue;}
   for(const [k,a]of target.ink){for(let c=0;c<3;c++)base[k+c]=Math.round((rgb[c]*a+255*(255-a))/255);}
   output.data.set(base);committed.push(...target.boxes);placements.push({ordinal:r.ordinal,ordinals:r.ordinals.slice(),source:r.reading.source,target:r.reading.text,boxes:target.boxes,size:target.size/viewport.scale,sourcePixels:deltas[i].length,targetPixels:target.ink.length,sourceSupports:r.supports.map(q=>q.slice())});
  }
  if(!placements.length||!live()||!eq(host.getImageData(0,0,W,H).data,prior.data)||!eq(before.getContext('2d').getImageData(0,0,W,H).data,old.data))return hold('target-current');
  const final=output.data.slice(),source=old.data.slice();let committedOnce=false,mounted=null;const sourceCurrent=()=>live()&&eq(before.getContext('2d').getImageData(0,0,W,H).data,source);const stillCurrent=()=>committedOnce?mounted?.current()===true:sourceCurrent()&&eq(host.getImageData(0,0,W,H).data,prior.data);
  const commit=()=>{if(committedOnce||!stillCurrent()||!eq(output.data,final))return false;host.putImageData(output,0,0);committedOnce=true;
   // Whole-host equality remains mandatory at the atomic commit boundary.
   // Subsequent independent ordinary paints are checked only against each
   // actual mounted owner's exact source/target union, not the whole host.
   if(!sourceCurrent()||!eq(host.getImageData(0,0,W,H).data,final)){host.putImageData(prior,0,0);return false;}
   mounted=captureOrdinaryMountedOwnerScopes({host,final,before,original:source,placements,current:live});if(!mounted?.current()){host.putImageData(prior,0,0);return false;}return true;};
  return {placements,held,current:stillCurrent,mountedOwnerCurrent:ordinal=>committedOnce&&mounted?.ownerCurrent(ordinal)===true,commit,visualDraftOnly:true,saveAuthority:false,sourceRenders:0,cleanRenders:1,protectedExteriorDelta:0};
 }catch{return hold('exception');}finally{for(const c of made){c.width=0;c.height=0;}}
}

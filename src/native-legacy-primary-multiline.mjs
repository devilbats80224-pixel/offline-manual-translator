import {geometryFitSizes} from './geometry-fit-sizes.mjs';
// One complete, independently reviewed primary BODY reading. A portable
// current native owner anchor binds the entire original multiline row.
// Only exact scale-specific independently disjoint ink masks may leave the
// worker. Raw source boxes can overlap within this ONE semantic owner; no
// other native route may borrow these masks or its source proof.
import catalog from './public-reconstructed-body-catalog.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {nativeItemOwnershipForPage,bindNativeItemOwnershipDocument,nativeOwnedMultilineLineIndicesForDocument,readNativeOwnedMultilineLineIndices} from './native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument,readPublicReconstructedPrimaryGroups} from './public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading} from './public-technical-phrases.mjs';
import {renderUnitRevision} from './render-unit-revision.mjs';
import {captureBoundedNativeLogicalOmissionTranscript,prepareLegacyPrimaryMultilineOmission} from './pdf-native-scoped-omission.mjs';
import {sourceInkFont} from './native-artwork-source.mjs';
import {pdfFontTraits} from './pdf-style.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {pdfWrapAtoms} from './layout-report.mjs';
import {paintDisplayNativeCjkCandidate,appendDisplayScopedPageCarriers} from './pdf-native-chinese-carrier.mjs';
import {readPage} from './pdf-native-display-replacement.mjs';
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
const data=(x,keys)=>x&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(x,k)??{},'value'));
const dense=(x,n)=>Array.isArray(x)&&Object.getPrototypeOf(x)===Array.prototype&&x.length===n&&Reflect.ownKeys(x).length===n+1&&Array.from({length:n},(_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(x,String(i))??{},'value')).every(Boolean);
const num=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<16384;
const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const box=b=>({x:b.x,y:b.y,w:b.w,h:b.h});
const scoped=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
const valid=q=>dense(q,4)&&q.every(num)&&q[0]<q[2]&&q[1]<q[3];
const inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const exactBytes=(a,b)=>a.length===b.length&&Uint8Array.prototype.every.call(a,(v,i)=>v===b[i]);
const freeze=x=>{if(x&&typeof x==='object'&&!ArrayBuffer.isView(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
export function legacyPrimaryMultiWire(edition,p){
 try{
  if(!hash(edition)||!data(p,['pageNumber','view','displayRotation','rows'])||!integer(p.pageNumber,1,24)||p.displayRotation!==0||!valid(p.view)||!dense(p.rows,1))return null;
  const r=p.rows[0];
  if(!data(r,['kind','rowIndex','original','localized','current','group','revision','anchorSHA','boxes'])||r.kind!=='legacy-primary-multiline'||!integer(r.rowIndex,0,249)||!integer(r.revision,1,Number.MAX_SAFE_INTEGER)||!hash(r.anchorSHA)||typeof r.original!=='string'||r.original.length<1||r.original.length>600||typeof r.localized!=='string'||r.localized.length<1||r.localized.length>300||r.localized!==r.current||!/[\p{Script=Han}]/u.test(r.localized)||/[\r\n\u2028\u2029]/u.test(r.localized)||!Array.isArray(r.boxes)||!integer(r.boxes.length,2,4)||!dense(r.boxes,r.boxes.length))return null;
  if(r.boxes.some(b=>!data(b,['x','y','w','h'])||![b.x,b.y,b.w,b.h].every(num)||b.w<8||b.h<8||b.h>18||!inside(scoped(b),p.view)))return null;
  const e=catalog.filter(e=>e.edition===edition&&e.page===p.pageNumber&&e.rotation===0&&e.nativeGroups===true);if(e.length!==1)return null;
  const pins=(e[0].legacyCompletePrimary??[]).filter(pin=>r.group==='public-legacy-complete-'+edition+':'+p.pageNumber+':'+pin.member&&e[0].members[pin.member]?.index===r.rowIndex&&pin.sourceSHA===sha(r.original)&&pin.targetSHA===sha(r.localized)&&e[0].members[pin.member].target===r.localized);
  if(pins.length!==1)return null;
  return {pageNumber:p.pageNumber,view:p.view.slice(),displayRotation:0,rows:[{kind:r.kind,rowIndex:r.rowIndex,original:r.original,localized:r.localized,current:r.current,group:r.group,revision:r.revision,anchorSHA:r.anchorSHA,boxes:r.boxes.map(box)}]};
 }catch{return null;}
}
function eligible(doc,section,i,sourceSHA){
 const u=section?.units?.[i],o=nativeItemOwnershipForPage(section)?.rows[i];
 if(!u||u.boxes.length<2||u.boxes.length>4||u.orig!==u.text||u.boxes.some(b=>b.noOverlay)||sha(u.orig)!==sourceSHA||o?.sourceSHA!==sourceSHA||o.role!=='native-extraction-source-items-only'||o.lineItemSHAs.length!==u.boxes.length||o.indices.length<u.boxes.length||o.indices.length>40)return null;
 const receipt=nativeOwnedMultilineLineIndicesForDocument(doc,section.p,i),membership=readNativeOwnedMultilineLineIndices(receipt,{doc,page:section.p,ordinal:i}),anchorSHA=membership?.anchorSHA;
 if(!anchorSHA||membership.lines.length!==u.boxes.length||membership.lines.some(l=>!l.indices.length)||!same(membership.lines.flatMap(l=>l.indices),o.indices)||u.boxes.some(b=>section.units.some(v=>v!==u&&v.boxes.some(x=>overlap(scoped(b),scoped(x))))))return null;
 return {u,o,anchorSHA,membership};
}
export function legacyPrimaryMultiHostIntent({doc,edition,section,groups,readGroups,current,revision}={}){
 try{
  if(typeof current!=='function'||typeof readGroups!=='function'||!current()||doc.fileDigest!==edition||doc.sections[section.p-1]!==section||readGroups()!==groups||section.view.rotation!==0)return null;
  const candidates=[];
  for(const g of groups??[]){
   if(!g.legacyCompletePrimary||g.nativeOnly!==true||g.rows.length!==1||g.rows[0].literal!==false)continue;
   const r=g.rows[0],owner=eligible(doc,section,r.index,r.sourceSHA),u=owner?.u,mark=u&&readPublicPrimaryBodyReading(u);
   if(!u||u.tr||!mark||mark.primaryOnly!==true||mark.nativeOnly!==true||mark.paintAuthority!==false||mark.group!==g.group||mark.sourceSHA!==r.sourceSHA||mark.targetSHA!==r.targetSHA||mark.text!==r.target)continue;
   const wire=legacyPrimaryMultiWire(edition,{pageNumber:section.p,view:section.view.viewBox.slice(),displayRotation:0,rows:[{kind:'legacy-primary-multiline',rowIndex:r.index,original:u.orig,localized:r.target,current:r.target,group:g.group,revision,anchorSHA:owner.anchorSHA,boxes:u.boxes.map(box)}]});
   if(wire)candidates.push({r,u,mark,wire});
  }
  if(candidates.length!==1)return null;
  const {r,u,mark,wire}=candidates[0],units=section.units,view=section.view,viewBox=view.viewBox,boxArray=u.boxes,boxes=boxArray.slice(),rev=renderUnitRevision(u),refs=units.flatMap(v=>[v,v.boxes,...v.boxes]),stamp=JSON.stringify([wire,units.map(v=>[v.orig,v.text,v.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay])]),nativeItemOwnershipForPage(section)]);let valid=true;
  const live=()=>{if(!valid)return false;try{return valid=current()&&doc.fileDigest===edition&&doc.sections[section.p-1]===section&&readGroups()===groups&&section.units===units&&section.view===view&&view.viewBox===viewBox&&units[r.index]===u&&u.boxes===boxArray&&boxes.every((b,i)=>u.boxes[i]===b)&&!u.tr&&renderUnitRevision(u)===rev&&readPublicPrimaryBodyReading(u)===mark&&eligible(doc,section,r.index,r.sourceSHA)?.anchorSHA===wire.rows[0].anchorSHA&&refs.length===units.flatMap(v=>[v,v.boxes,...v.boxes]).length&&units.flatMap(v=>[v,v.boxes,...v.boxes]).every((v,i)=>v===refs[i])&&JSON.stringify([wire,units.map(v=>[v.orig,v.text,v.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay])]),nativeItemOwnershipForPage(section)])===stamp;}catch{return valid=false;}};
  return live()?{section,unit:u,wire,current:live}:null;
 }catch{return null;}
}
// Exact reviewed semantic span only. It does not authorize a new source
// owner, font role, placement or protected-pixel exception.
const emphasisRelations=Object.freeze([Object.freeze({sourceSHA:'e1b3d73d8eb8dbf13f35ec26d5391177b4fe5bcbe0b6ed403b03cadec68a56b0',targetSHA:'9b7d29a1f73f55ba165fcc6ae843825907b5e34ce70935d08754d1c2ead36e86',boldSHA:'66e9c3119cf97d3d3052da21df1cd5392b871107c2789f3f9a813e68f5357230',start:30,end:32,spanSHA:'034c2761bb1ce6b76c48c2a25d8c6ad404c59b6ab0acef466b7762cb7d0d0ef3',raisedSHA:'987e9568b2cad16cf9a2ed2743444d95d0e347e872dce206aa2572cc62901538',ink:'#000000'}),Object.freeze({sourceSHA:'e5275a471fce53ee449046efbf9938043a8369fba389b71a51b9e86b1483f254',targetSHA:'f805d91f08148162117a839724562bb6e7d531e31227b77d17c95925f7a7f67b',boldSHA:'a167ddeb1c00e9f9be5465b5a0322e635e3ee6156e18e8a751e6e6d29231ce81',start:16,end:18,spanSHA:'624c4ac75af8ce2624cbe7cc209bc83b969f6d1bdaaa753ac524de52a468db92',raisedSHA:null,ink:'#0070c0'})]);
export function legacyPrimaryEmphasisRelation(source,target){
 try{const e=emphasisRelations.find(x=>x.sourceSHA===sha(source)&&x.targetSHA===sha(target)),span=e&&target.slice(e.start,e.end);return e&&span&&sha(span)===e.spanSHA&&target.split(span).length===2?e:null;}catch{return null;}
}
function styleOfLines({pg,raw,list,OPS,u,membership,scopes,emphasis,note=()=>{}}){
 const trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS);if(!trace){note('trace');return null;}
 const styles=[],sourceScopes=[],seen=new Set();let boldCount=0,raisedCount=0;
 for(let j=0;j<scopes.length;j++){
  const needle=normal(u.boxes[j].text),scope=scopes[j],matches=[];
  // The authored registered mark may rise above its ordinary line bounds,
  // but only inside the preexisting one-point physical halo. Use exact
  // authored bounds for omission only, never expand target/host rectangles.
  const admits=r=>inside(r.bounds,scope,.25)||!!emphasis?.raisedSHA&&sha(r.text)===emphasis.raisedSHA&&r.bounds[3]>scope[3]&&r.bounds[3]<=scope[3]+1&&inside([r.bounds[0],r.bounds[1],r.bounds[2],scope[3]],scope,.25);
  for(let start=0;start<trace.out.length;start++){
   const first=trace.out[start];if(!normal(first.text)||!first.eligible||!admits(first))continue;
   let reading='',g=[];
   for(let k=start;k<Math.min(start+24,trace.out.length);k++){const r=trace.out[k],part=normal(r.text);if(!part)continue;if(!r.eligible||!admits(r))break;reading+=part;g.push(r);if(reading===needle){matches.push(g);break;}if(!needle.startsWith(reading))break;}
  }
  const group=matches.length===1?matches[0]:null,items=membership.lines[j].indices.map(i=>raw.items[i]);
  if(!group||group.some(x=>seen.has(x.i))||items.some(x=>!x||typeof x.str!=='string')||normal(items.map(x=>x.str).join(''))!==needle){note('group-'+j+'-'+matches.length+'-'+Number(!!emphasis));return null;}
  const ownerFonts=new Set(items.filter(x=>x.str.trim()).map(x=>x.fontName)),runFonts=new Set(),roles=[];
  // Font handles can legitimately change within the same printed line
  // while the *actual effective style and ink* remain identical. Bind each
  // authored raw show to this exact original line membership; do not
  // collapse a real bold/italic/color distinction into a base style.
  for(const x of group){
   const state=sourceInkFont(list,[x.i],OPS),font=state?pg.commonObjs.get(state.font):null;
   if(!state||!font||state.ink!==(emphasis?.ink??'#000000')||!ownerFonts.has(state.font)){note('ink-font-'+j);return null;}
   runFonts.add(state.font);const traits=pdfFontTraits(font);
   if(emphasis){if(traits.italic){note('italic');return null;}if(traits.bold){if(sha(x.text)!==emphasis.boldSHA){note('bold');return null;}boldCount++;}else if(sha(x.text)===emphasis.boldSHA)return null;if(!inside(x.bounds,scope,.25)){if(sha(x.text)!==emphasis.raisedSHA){note('raise');return null;}raisedCount++;}}
   roles.push({ink:state.ink,traits});
  }
  if(ownerFonts.size!==runFonts.size||[...ownerFonts].some(f=>!runFonts.has(f))||!roles.length||!emphasis&&roles.some(r=>!same(r,roles[0]))){note('roles-'+j);return null;}
  for(const x of group)seen.add(x.i);
  styles.push(emphasis?{ink:roles[0].ink,traits:{bold:false,italic:false}}:roles[0]);
  sourceScopes.push(emphasis?.raisedSHA?[scope[0],scope[1],scope[2],Math.max(scope[3],...group.map(r=>r.bounds[3]))]:scope);
 }
 if(emphasis&&(boldCount!==1||raisedCount!==Number(!!emphasis.raisedSHA))){note('counts-'+boldCount+'-'+raisedCount);return null;}return {styles,sourceScopes};
}
// Existing translated trademark attribution remains literal. Only one
// identical full ASCII brand+registered mark+asterisk on both sides can
// enter this separate whole-BODY carrier. Never strip, invent, or admit
// a free-standing asterisk.
export function legacyPrimaryTrademarkStar(source,target){
 try{
  if(typeof source!=='string'||typeof target!=='string')return null;
  const stars=s=>s.match(/\*/gu)?.length??0;
  if(stars(source)!==1||stars(target)!==1)return null;
  const tokens=s=>[...s.matchAll(/(?<![A-Za-z0-9-])[A-Za-z][A-Za-z0-9-]{1,50}[®™]\*(?![A-Za-z0-9*])/gu)].map(m=>m[0]);
  const a=tokens(source),b=tokens(target);return a.length===1&&b.length===1&&a[0]===b[0]?a[0]:null;
 }catch{return null;}
}
const trademarkLeases=new WeakMap();
function trademarkLease(literal,source,target,rows,current){
 if(!literal||legacyPrimaryTrademarkStar(source,target)!==literal||!current()||rows.filter(r=>r?.localized.includes(literal)).length!==1||rows.filter(r=>r?.localized.includes('*')).length!==1)return null;
 const token=Object.freeze({}),entries=rows.filter(Boolean).map(r=>({localized:r.localized,box:r.box.slice()}));trademarkLeases.set(token,{literal,entries,current});return token;
}
export function legacyPrimaryTrademarkCurrent(lease){try{return trademarkLeases.get(lease)?.current()===true;}catch{return false;}}
export function legacyPrimaryTrademarkRowCurrent(lease,row){
 try{const r=trademarkLeases.get(lease);return !!r&&r.current()===true&&r.entries.filter(x=>x.localized===row?.localized&&same(x.box,row.box)).length===1&&(!row.localized.includes('*')||row.localized.includes(r.literal)&&row.localized.match(/\*/gu)?.length===1);}catch{return false;}
}
function emphasisSegments(text,span,style){
 const at=span?text.indexOf(span):-1;
 return at<0?[{text,ink:style.ink,traits:style.traits}]:[{text:text.slice(0,at),ink:style.ink,traits:style.traits},{text:span,ink:style.ink,traits:{bold:true,italic:false}},{text:text.slice(at+span.length),ink:style.ink,traits:style.traits}].filter(x=>x.text);
}
const emphasisLeases=new WeakMap();
function emphasisLease(rows,current,span,ink){
 if(!current()||rows.filter(r=>r?.localized.includes(span)).length!==1||rows.filter(Boolean).some(r=>r.ink!==ink))return null;
 const token=Object.freeze({});emphasisLeases.set(token,{current,ink,entries:rows.filter(Boolean).map(r=>freeze({localized:r.localized,box:r.box.slice(),segments:emphasisSegments(r.localized,span,r)}))});return token;
}
export function legacyPrimaryEmphasisCurrent(lease){try{return emphasisLeases.get(lease)?.current()===true;}catch{return false;}}
export function legacyPrimaryEmphasisSegments(lease,row){try{const p=emphasisLeases.get(lease),matches=p?.entries.filter(r=>r.localized===row?.localized&&same(r.box,row.box));return p?.current()===true&&matches?.length===1?matches[0].segments:null;}catch{return null;}}
function completeFlow(target,boxes,styles,createCanvas,literal=null,span=null){
 const atoms=pdfWrapAtoms(target,[literal,span].filter(Boolean));if(!atoms.length||atoms.join('')!==target)return null;let c;
 try{
  c=createCanvas(8,8);const g=c.getContext('2d');
  for(const ratio of geometryFitSizes(1,{preferred:.65,preferredCandidates:[.93,.86,.79,.72,.65],coordinateExtent:1})){let at=0;const lines=[];
   for(const [i,b] of boxes.entries()){const size=b.h*ratio;if(!Number.isFinite(size)||size<=0)break;const t=styles[i].traits;g.font=(t.italic?'italic ':'')+(t.bold?'bold ':'')+(size*4)+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';let text='';
    // Existing display painter has a measured two-pixel transparent margin
    // and the existing atomic carrier's fixed .75pt source-anchor inset.
    // Do not consume that margin when flowing the whole target.
    let end=at,best=at,bestText='';
    const measure=text=>{if(!span)return g.measureText(text).width;return emphasisSegments(text,span,styles[i]).reduce((sum,r)=>{g.font=(r.traits.bold?'bold ':'')+(size*4)+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';return sum+g.measureText(r.text).width;},0);};
    while(end<atoms.length&&(()=>{const width=measure(text+atoms[end])/4;return Number.isFinite(width)&&width>0&&width<=b.w-1.75;})()){
     text+=atoms[end++];
     // Preserve every whitespace character. A layout boundary may move
     // to an earlier whole atom, but cannot trim or split a source role.
     if(text===text.trim()&&(end===atoms.length||!/^[\s]/u.test(atoms[end]))){best=end;bestText=text;}
    }
    at=best;lines.push({text:bestText,size});
   }
   if(lines.length===boxes.length&&at===atoms.length&&lines.map(l=>l.text).join('')===target&&lines.some(l=>l.text)&&lines.every(l=>l.text===l.text.trim()))return {ratio,lines};
  }
  return null;
 }finally{if(c)c.width=c.height=1;}
}
const project=(frame,q)=>{const a=frame.point(q[0],q[3]),b=frame.point(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];};
const covers=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
const samePixel=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
// A projected exact-opaque glyph cell must be the same unique used
// target owner in the actual independent complete rendering. No projection
// may expand the target or stand in for an absent target change.
export function legacyPrimaryProjectedCellOwner(actual,projected,used,changed){
 try{if(!Array.isArray(actual)||!Array.isArray(projected)||!Array.isArray(used)||typeof changed!=='boolean'||!dense(actual,actual.length)||!dense(projected,projected.length)||!dense(used,used.length)||used.some(v=>typeof v!=='boolean')||[...actual,...projected].some(i=>!integer(i,0,used.length-1)))return false;
 return projected.length===0||projected.length===1&&changed===true&&actual.length===1&&projected[0]===actual[0]&&used[projected[0]]===true;}catch{return false;}
}
// All frames are independent renders of independently constructed native
// variants. No mask may accept a shared source or target pixel, a foreign
// pixel, a non-white cleaned pixel, or a carrier delta. Bounds are observed
// at this scale only and never treated as a cross-scale PDF rectangle.
export function proveLegacyPrimaryMultiScale({original,isolatedClean,clean,isolatedVisible,visible,final,scopes,protectedSource,scale,used,foregroundLease,projectedForeground,opticalWitnessSHAs,onRefusal}={}){
 try{
  // Non-black foreground counts are exact RGB anchors, not a lower
  // luminance threshold. Only a worker-private current source/target
  // emphasis lease may select this channel. Existing black gate unchanged.
  const fail=reason=>{try{onRefusal?.(reason);}catch{}return null;};
  const role=foregroundLease===undefined?null:emphasisLeases.get(foregroundLease);
  if(foregroundLease!==undefined&&(!role||role.current()!==true||role.ink==='#000000'||!/^#[0-9a-f]{6}$/u.test(role.ink)))return null;
  const ink=role?role.ink.slice(1).match(/../gu).map(v=>parseInt(v,16)):null,exact=(p,k)=>!!ink&&ink.every((v,j)=>p[k+j]===v);
  const n=scopes?.length;
  if(ink&&(!dense(projectedForeground,n)||!dense(opticalWitnessSHAs,n)||!opticalWitnessSHAs.every(hash))||!ink&&(projectedForeground!==undefined||opticalWitnessSHAs!==undefined))return null;
  const frames=[original,...isolatedClean,clean,...isolatedVisible,visible,final,...(ink?projectedForeground:[])],W=original.w,H=original.h;
  if(![1,1.5].includes(scale)||!integer(n,2,4)||!dense(scopes,n)||!dense(used,n)||used.some(v=>typeof v!=='boolean')||!used.some(Boolean)||!dense(isolatedClean,n)||!dense(isolatedVisible,n)||!Array.isArray(protectedSource)||!Number.isSafeInteger(W)||W<1||!Number.isSafeInteger(H)||H<1||!Number.isSafeInteger(W*H*4)||new Set(frames).size!==frames.length||new Set(frames.map(f=>f.pixels.buffer)).size!==frames.length||frames.some(f=>f.w!==W||f.h!==H||!(f.pixels instanceof Uint8ClampedArray)||f.pixels.length!==W*H*4||typeof f.point!=='function'))return null;
  if([...scopes,...protectedSource].some(q=>!valid(q)||frames.some(f=>!same(project(f,q),project(original,q))||[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].some(p=>!same(f.point(...p),original.point(...p))))))return null;
  const protectedRects=protectedSource.map(q=>project(original,q)),halo=scopes.map(([l,b,r,t])=>project(original,[l-1,b-1,r+1,t+1])),masks=scopes.map(()=>[Infinity,Infinity,-Infinity,-Infinity]),counts=scopes.map(()=>({removed:0,written:0,removedDark:0,writtenDark:0,changed:0,...(ink?{removedInk:0,writtenInk:0,projectedInk:0}:{})}));
  const a=original.pixels,c=clean.pixels,v=visible.pixels,f=final.pixels,src=isolatedClean.map(x=>x.pixels),dst=isolatedVisible.map(x=>x.pixels),projected=projectedForeground?.map(x=>x.pixels),projectionCells=scopes.map(()=>[]);
  for(let k=0;k<a.length;k+=4){
   const s=src.flatMap((p,i)=>samePixel(a,p,k)?[]:[i]),t=dst.flatMap((p,i)=>samePixel(c,p,k)?[]:[i]),sc=!samePixel(a,c,k),tc=!samePixel(c,v,k),fc=!samePixel(v,f,k);
   if(fc||sc!==!!s.length||s.length>1||s.length===1&&!samePixel(src[s[0]],c,k)||tc!==!!t.length||t.length>1||t.length===1&&!samePixel(dst[t[0]],v,k))return fail('composition');
   const pc=projected?.flatMap((p,i)=>samePixel(c,p,k)?[]:[i])??[];
   // The projected exact-opaque authored-color anchor tile is an
   // independently rendered strict subset of the actual target glyph.
   if(pc.length&&!legacyPrimaryProjectedCellOwner(t,pc,used,tc))return fail('foreground-projection-subset');
   if(!sc&&!tc)continue;
   const x=k/4%W,y=Math.floor(k/4/W),owners=[...new Set([...s,...t])];if(owners.length!==1||protectedRects.some(q=>covers(q,x,y)))return fail('owner-protected');const i=owners[0];
   if(!covers(halo[i],x,y)||frames.some(q=>q.pixels[k+3]!==255)||c[k]!==255||c[k+1]!==255||c[k+2]!==255)return fail('halo-alpha-backdrop');
   if(tc&&!used[i])return fail('unused-target');const d=counts[i];if(sc){d.removed++;if(Math.max(a[k],a[k+1],a[k+2])<128)d.removedDark++;if(exact(a,k))d.removedInk++;}if(tc){d.written++;if(Math.max(v[k],v[k+1],v[k+2])<128)d.writtenDark++;if(exact(v,k))d.writtenInk++;}if(pc.length){d.projectedInk++;projectionCells[i].push(k/4);}if(!samePixel(a,f,k))d.changed++;
   const b=masks[i];b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x+1);b[3]=Math.max(b[3],y+1);
  }
  if(masks.some((q,i)=>!valid(q)||!q.every(Number.isInteger)||!inside(q,[0,0,W,H])||protectedRects.some(p=>overlap(q,p))||masks.some((r,j)=>i!==j&&overlap(q,r))))return fail('mask');
  if(counts.some((d,i)=>d.removed<20||(ink?d.removedInk:d.removedDark)<8||d.changed<20||(used[i]?d.written<20||(ink?d.projectedInk:d.writtenDark)<8:d.written!==0||d.writtenDark!==0||!!ink&&(d.writtenInk!==0||d.projectedInk!==0))))return fail(ink?'exact-foreground':'dark-foreground');
  if(role&&role.current()!==true)return null;
  const projectionSHAs=ink?projectionCells.map(p=>sha(JSON.stringify(p))):null;if(ink&&!projectionSHAs.every(hash))return null;
  const record={scale,width:W,height:H,masks,counts,...(ink?{foregroundInk:role.ink,opticalWitnessSHAs,projectionSHAs}:{})};
  return freeze({...record,maskSHA:sha(JSON.stringify(record))});
 }catch{return null;}
}
export async function prepareLegacyPrimaryMultiCandidate({source,sourceSha,request,open,OPS,createCanvas,signal,onStage}={}){
 const wire=legacyPrimaryMultiWire(sourceSha,request);if(!wire||!(source instanceof Uint8Array)||source.length<14||source.length>8*1024*1024||typeof open!=='function'||!OPS||typeof createCanvas!=='function'||signal?.aborted)return null;
 const sealed=source.slice(),stamp=JSON.stringify(wire);let task,valid=true;
 const live=()=>{if(!valid)return false;try{return valid=!signal?.aborted&&same(legacyPrimaryMultiWire(sourceSha,request),wire)&&exactBytes(source,sealed);}catch{return valid=false;}};
 const stage=s=>{try{onStage?.(s);}catch{}};
 try{
  stage('legacy-multi-source');if(await digest(sealed)!==sourceSha||!live())return null;
  task=open(sealed.slice());const pdf=await task.promise;if(pdf.numPages>24||wire.pageNumber>pdf.numPages)return null;
  const sections=[],raws=[];let pg;
  for(let p=1;p<=pdf.numPages;p++){if(!live())return null;const q=await pdf.getPage(p),raw=await q.getTextContent();raws.push(raw);sections.push((await extractNativePdfPageText({pg:q,raw,view:q.getViewport({scale:1}),p,OPS})).section);if(p===wire.pageNumber)pg=q;}
  stage('legacy-multi-owner');const doc={fileDigest:sourceSha,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,sourceSha)},section=sections[wire.pageNumber-1],r=wire.rows[0],owner=eligible(doc,section,r.rowIndex,sha(r.original)),u=owner?.u,raw=raws[wire.pageNumber-1];
  if(!u||u.orig!==r.original||owner.anchorSHA!==r.anchorSHA||!same(u.boxes.map(box),r.boxes)||!same(section.view.viewBox,wire.view)||pg.rotate!==0||!live())return null;
  stage('legacy-multi-primary');const token=await preparePublicReconstructedBodyReading({source:sealed,edition:sourceSha,pageCount:sections.length,raw,section,sections});
  if(!token||!sealPublicReconstructedBodyDocument(token,sections)||!live())return null;
  const groups=readPublicReconstructedPrimaryGroups(readPublicReconstructedBodyReading(token),{edition:sourceSha,section,sections}),found=groups?.filter(g=>g.legacyCompletePrimary&&g.nativeOnly===true&&g.group===r.group&&g.rows.length===1&&g.rows[0].index===r.rowIndex&&g.rows[0].literal===false&&g.rows[0].target===r.localized&&g.rows[0].sourceSHA===sha(r.original)&&g.rows[0].targetSHA===sha(r.localized));
  if(found?.length!==1||!live())return null;
  stage('legacy-multi-protection');const list=await pg.getOperatorList(),scopes=u.boxes.map(scoped),protectedNative=atomicSourceProtectedGeometry(raw,new Set(owner.o.indices),list,wire.view,OPS),rr=[],raster=rasterBounds(list,OPS,{onRasterPaint:x=>rr.push(x)}),annotations=await pg.getAnnotations({intent:'any'}),inventory=sourceGraphicInventory(list,OPS,raster,rr,Array.isArray(annotations)?annotations.length:null);
  if(!protectedNative||!Array.isArray(annotations)||annotations.length||inventory.unboundRaster!==false||inventory.rasterCount!==raster.length||!live())return null;
  stage('legacy-multi-style');const protectedSource=[...protectedNative,...raster],emphasis=legacyPrimaryEmphasisRelation(r.original,r.localized),styleProof=styleOfLines({pg,raw,list,OPS,u,membership:owner.membership,scopes,emphasis,note:x=>stage('legacy-multi-style-'+x)}),styles=styleProof?.styles,sourceScopes=styleProof?.sourceScopes;
  if(!styles)return null;if(sourceScopes.some(q=>protectedSource.some(v=>overlap(q,v)))){stage('legacy-multi-style-protected-overlap');return null;}if(!live())return null;
  stage('legacy-multi-flow');const literal=r.original.includes('*')||r.localized.includes('*')?legacyPrimaryTrademarkStar(r.original,r.localized):null;
  if((r.original.includes('*')||r.localized.includes('*'))&&!literal)return null;
  const span=emphasis?r.localized.slice(emphasis.start,emphasis.end):null;const flow=completeFlow(r.localized,u.boxes,styles,createCanvas,literal,span);if(!flow||!live())return null;
  const current=()=>live()&&JSON.stringify(wire)===stamp&&eligible(doc,section,r.rowIndex,sha(r.original))?.anchorSHA===r.anchorSHA&&readPublicReconstructedPrimaryGroups(readPublicReconstructedBodyReading(token),{edition:sourceSha,section,sections})===groups;
  if(!current())return null;
  const targets=u.boxes.map((b,i)=>({scope:sourceScopes[i],original:b.text})),omit=targets=>prepareLegacyPrimaryMultilineOmission({source:sealed,sourceSha,pageNumber:wire.pageNumber,displayRotation:0,targets,open,OPS,current,onStage:s=>{if(s==='numeric-omission-exact-advance')stage('legacy-multi-exact-advance');}});
  stage('legacy-multi-numeric');const soloClean=[];for(const t of targets){const q=await omit([t]);if(!q||!current())return null;soloClean.push(q);}
  const clean=await omit(targets);if(!clean||!current())return null;
  const used=flow.lines.map(l=>l.text.length>0),paintRows=flow.lines.map((l,i)=>!used[i]?null:({box:scopes[i],localized:l.text,placement:{x:u.boxes[i].x+.75,y:u.boxes[i].y,size:l.size},ink:styles[i].ink,traits:styles[i].traits,createCanvas}));
  const lease=literal?trademarkLease(literal,r.original,r.localized,paintRows,current):null;if(literal&&!lease)return null;
  const emphasized=span?emphasisLease(paintRows,current,span,emphasis.ink):null;if(span&&!emphasized)return null;
  const paint=rows=>paintDisplayNativeCjkCandidate({omissionPdf:clean.bytes,omissionSha:clean.binding.sha,pageNumber:wire.pageNumber,displayRotation:0,rows,signal,...(lease?{legacyPrimaryTrademarkLease:lease}:{}),...(emphasized?{legacyPrimaryEmphasisLease:emphasized}:{})});
  stage('legacy-multi-visible');const soloVisible=[];for(const t of paintRows){const q=t?await paint([t]):{visiblePdf:clean.bytes};if(!q||!current())return null;soloVisible.push(q);}
  const visible=await paint(paintRows.filter(Boolean));if(!visible||!current())return null;
  const final=await appendDisplayScopedPageCarriers({visiblePdf:visible.visiblePdf,visibleSha:await digest(visible.visiblePdf),pageNumber:wire.pageNumber,displayRotation:0,rows:visible.rows,signal,...(lease?{legacyPrimaryTrademarkLease:lease}:{})});if(!final||!current())return null;
  stage('legacy-multi-reopen');const color=emphasis?.ink&&emphasis.ink!=='#000000',opticalWitnessSHAs=[],foregroundVariants=[];
  if(color){
   let at=0;for(const [i,isUsed] of used.entries()){
    if(!isUsed){opticalWitnessSHAs.push(sha(''));foregroundVariants.push(clean.bytes);continue;}
    const one=soloVisible[i].rows?.[0],all=visible.rows[at++],w=one?.exactInkWitness;
    if(!w||w.ink!==emphasis.ink||!hash(w.tileSHA)||!hash(w.pngSHA)||!hash(w.maskSHA)||!integer(w.exact,8,300000)||!same(w,all?.exactInkWitness)||!(one.exactInkMaskPdf instanceof Uint8Array)||!current())return null;
    opticalWitnessSHAs.push(sha(JSON.stringify(w)));foregroundVariants.push(one.exactInkMaskPdf);
   }if(at!==visible.rows.length)return null;
  }
  const frames=[],variants=[sealed,...soloClean.map(q=>q.bytes),clean.bytes,...soloVisible.map(q=>q.visiblePdf),visible.visiblePdf,final,...foregroundVariants];
  const pixelsPerRender=[1,1.5].reduce((sum,scale)=>sum+Math.ceil((wire.view[2]-wire.view[0])*scale)*Math.ceil((wire.view[3]-wire.view[1])*scale),0);
  if(pixelsPerRender*4*variants.length>96*1024*1024||variants.reduce((sum,q)=>sum+q.length,0)>64*1024*1024){stage('legacy-multi-reopen-budget');return null;}
  for(const bytes of variants){const q=await readPage(open,bytes,wire.pageNumber,createCanvas,signal);if(!q||!current()){stage('legacy-multi-reopen-frame');return null;}frames.push(q);}
  const n=scopes.length,a=frames[0],b=frames[n+1],v=frames[2*n+2],f=frames[2*n+3];if(frames.some(q=>q.pages!==a.pages||q.rotation!==a.rotation||!same(q.view,a.view))){stage('legacy-multi-reopen-shape');return null;}const itemOwners=owner.o.indices.map(i=>raw.items[i]).filter(x=>x.str.trim()),remaining=a.items.filter(item=>!itemOwners.some(x=>same(item,[x.str,x.transform,x.width,x.height]))),added=[];let at=0;
  for(const item of f.items){if(at<b.items.length&&same(item,b.items[at]))at++;else added.push(item);}
  if(remaining.length!==a.items.length-itemOwners.length||!same(remaining,b.items)){stage('legacy-multi-reopen-source');return null;}
  if(!same(b.items,v.items)){stage('legacy-multi-reopen-visible');return null;}
  if(at!==b.items.length||added.length!==used.filter(Boolean).length||added.map(x=>x[0]).join('')!==r.localized){stage('legacy-multi-reopen-carrier');return null;}
  if(!added.every((x,j)=>{const i=used.flatMap((v,i)=>v?[i]:[])[j];return x[0]===flow.lines[i].text&&inside([x[1][4],x[1][5]-x[3]*.2,x[1][4]+x[2],x[1][5]+x[3]*.9],scopes[i],.001);})||!current()){stage('legacy-multi-reopen-carrier-bounds');return null;}
  const projectedFrames=color?frames.slice(2*n+4):null;if(color&&(!dense(projectedFrames,n)||projectedFrames.some(q=>!same(q.items,b.items))))return null;
  const scales=[];
  for(const [j,scale] of [1,1.5].entries()){const proof=proveLegacyPrimaryMultiScale({original:a.renders[j],isolatedClean:frames.slice(1,n+1).map(q=>q.renders[j]),clean:b.renders[j],isolatedVisible:frames.slice(n+2,2*n+2).map(q=>q.renders[j]),visible:v.renders[j],final:f.renders[j],scopes,protectedSource,scale,used,onRefusal:x=>stage('legacy-multi-pixels-'+x),...(color?{foregroundLease:emphasized,projectedForeground:projectedFrames.map(q=>q.renders[j]),opticalWitnessSHAs}:{})});if(!proof||!current())return null;scales.push(proof);}
  const finalSha=await digest(final);if(!current())return null;
  const proof={group:r.group,revision:r.revision,rowIndex:r.rowIndex,anchorSHA:r.anchorSHA,sourceSHA:sha(r.original),targetSHA:sha(r.localized),lineSHAs:flow.lines.map(l=>sha(l.text)),used,scales,sourceOnly:true,hostAdmitted:false,paintAuthority:false};
  return {bytes:final,binding:{sourceSha,pageNumber:wire.pageNumber,sha:finalSha,displayRotation:0,scopes,proof}};
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
// Typed physical receipt: exact measured integer masks belong only to the
// same request and exact scale, never an arbitrary caller-supplied region.
const checkedMultiProofs=new WeakSet();
export function legacyPrimaryMultiProof(request,edition,value){
 try{
  const p=legacyPrimaryMultiWire(edition,request),r=p?.rows[0],n=r?.boxes.length,relation=r&&legacyPrimaryEmphasisRelation(r.original,r.localized),ink=relation?.ink&&relation.ink!=='#000000'?relation.ink:null;
  if(!p||!data(value,['group','revision','rowIndex','anchorSHA','sourceSHA','targetSHA','lineSHAs','used','scales','sourceOnly','hostAdmitted','paintAuthority'])||value.group!==r.group||value.revision!==r.revision||value.rowIndex!==r.rowIndex||value.anchorSHA!==r.anchorSHA||value.sourceSHA!==sha(r.original)||value.targetSHA!==sha(r.localized)||value.sourceOnly!==true||value.hostAdmitted!==false||value.paintAuthority!==false||!dense(value.lineSHAs,n)||!value.lineSHAs.every(hash)||!dense(value.used,n)||!value.used.some(Boolean)||value.used.some((v,i)=>typeof v!=='boolean'||v===(value.lineSHAs[i]===sha('')))||!dense(value.scales,2))return null;
  for(const [j,q] of value.scales.entries()){
   if(!data(q,['scale','width','height','masks','counts','maskSHA',...(ink?['foregroundInk','opticalWitnessSHAs','projectionSHAs']:[])])||ink&&(q.foregroundInk!==ink||!dense(q.opticalWitnessSHAs,n)||!dense(q.projectionSHAs,n)||!q.opticalWitnessSHAs.every(hash)||!q.projectionSHAs.every(hash)||j===1&&!same(q.opticalWitnessSHAs,value.scales[0].opticalWitnessSHAs))||q.scale!==[1,1.5][j]||q.width!==Math.ceil((p.view[2]-p.view[0])*q.scale)||q.height!==Math.ceil((p.view[3]-p.view[1])*q.scale)||!Number.isSafeInteger(q.width*q.height*4)||!dense(q.masks,n)||!dense(q.counts,n)||!hash(q.maskSHA)||q.maskSHA!==sha(JSON.stringify({scale:q.scale,width:q.width,height:q.height,masks:q.masks,counts:q.counts,...(ink?{foregroundInk:ink,opticalWitnessSHAs:q.opticalWitnessSHAs,projectionSHAs:q.projectionSHAs}:{})})))return null;
   for(const [i,m] of q.masks.entries()){
    const raw=scoped(r.boxes[i]),h=[Math.floor((raw[0]-1-p.view[0])*q.scale),Math.floor((p.view[3]-raw[3]-1)*q.scale),Math.ceil((raw[2]+1-p.view[0])*q.scale),Math.ceil((p.view[3]-raw[1]+1)*q.scale)],c=q.counts[i];
    if(!valid(m)||!m.every(Number.isInteger)||!inside(m,[0,0,q.width,q.height])||!inside(m,h)||q.masks.some((x,k)=>k!==i&&overlap(m,x))||!data(c,['removed','written','removedDark','writtenDark','changed',...(ink?['removedInk','writtenInk','projectedInk']:[])])||!integer(c.removed,20,(m[2]-m[0])*(m[3]-m[1]))||!integer(c.written,value.used[i]?20:0,value.used[i]?(m[2]-m[0])*(m[3]-m[1]):0)||!integer(c.removedDark,ink?0:8,c.removed)||!integer(c.writtenDark,!ink&&value.used[i]?8:0,c.written)||ink&&(!integer(c.removedInk,8,c.removed)||!integer(c.writtenInk,0,c.written)||!integer(c.projectedInk,value.used[i]?8:0,c.written)||value.used[i]===(q.opticalWitnessSHAs[i]===sha(''))||value.used[i]===(q.projectionSHAs[i]===sha('[]')))||!integer(c.changed,20,(m[2]-m[0])*(m[3]-m[1]))||Math.max(c.removed,c.written,c.changed)>(m[2]-m[0])*(m[3]-m[1]))return null;
   }
  }
  const snapshot=freeze(JSON.parse(JSON.stringify(value)));checkedMultiProofs.add(snapshot);return snapshot;
 }catch{return null;}
}
// Convert only the exact measured pixels into a physical representation
// that projects back to the identical integer ranges in the existing
// strict host witness. Inward quarter-pixel coordinates lie within the
// *same* boundary pixel cells; this is not mask growth or tolerance.
export function legacyPrimaryMultiScaleScopes(proof,viewport){
 try{
  if(!checkedMultiProofs.has(proof))return null;const q=proof.scales.find(s=>s.scale===viewport.scale);if(!q||viewport.rotation!==0||Math.ceil(viewport.width)!==q.width||Math.ceil(viewport.height)!==q.height)return null;
  const result=q.masks.map(([l,t,r,b])=>{const a=viewport.convertToPdfPoint(l+.25,b-.25),z=viewport.convertToPdfPoint(r-.25,t+.25);return [a[0],a[1],z[0],z[1]];});
  return result.every((r,i)=>same(project({point:(...q)=>viewport.convertToViewportPoint(...q)},r),q.masks[i]))?result:null;
 }catch{return null;}
}
export async function verifyLegacyPrimaryMultiAfterPaint({candidate,output,pageNumber,proof,rawScopes,open,createCanvas,signal,current}={}){
 try{
  if(!checkedMultiProofs.has(proof)||typeof current!=='function'||!current()||signal?.aborted||!Array.isArray(rawScopes)||!rawScopes.length||rawScopes.some(q=>!valid(q)))return false;
  const a=await readPage(open,candidate,pageNumber,createCanvas,signal),b=await readPage(open,output,pageNumber,createCanvas,signal);
  if(!a||!b||!current()||a.pages!==b.pages||a.rotation!==b.rotation||!same(a.items,b.items)||!same(a.view,b.view))return false;
  for(const [i,q] of proof.scales.entries()){const r=a.renders[i],t=b.renders[i];if(r.w!==q.width||r.h!==q.height||t.w!==r.w||t.h!==r.h)return false;
   for(const [l,top,right,bottom] of [...q.masks,...rawScopes.map(box=>project(r,box))])for(let y=Math.max(0,top-1);y<Math.min(r.h,bottom+1);y++)for(let x=Math.max(0,l-1);x<Math.min(r.w,right+1);x++)if(!samePixel(r.pixels,t.pixels,(y*r.w+x)*4))return false;
  }
  return current()&&!signal?.aborted;
 }catch{return false;}
}

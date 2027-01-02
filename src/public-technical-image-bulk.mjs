import {currentReviewedPublicGraphicTarget} from './current-public-graphic-target.mjs';
// Reading-only exact physical source groups. Tokens are issued only by the
// actual packaged native worker client; callers cannot authorize a candidate.
import {publicImageReadingCatalog as catalog,publicImageReadingGroups as groupSizes,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts} from './public-technical-image-reading-catalog.mjs';
import {readVerifiedPublicImageOwner} from './reviewed-image-owner-worker-client.mjs';
import {readPublicImageOcrObservations} from './public-image-ocr-observations.mjs';
const entryProofs=new WeakMap();
const rectangle=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>b[0]&&b[3]>b[1];
const same=(a,b)=>rectangle(a)&&rectangle(b)&&a.every((v,i)=>Math.abs(v-b[i])<=1e-6);
const overlap=(a,b)=>rectangle(a)&&rectangle(b)&&Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const own=(a,k)=>{const d=a&&Object.getOwnPropertyDescriptor(a,k);return d&&Object.hasOwn(d,'value')?d.value:null;};
const sourceMatches=(c,source,box)=>source===c.source&&(!box||overlap(box,c.sourceReadingBox))||(c.sourceAliases??[]).some(a=>source===a.source&&(!box||overlap(box,a.box)));
const pageClaims=(edition,page,rotation)=>catalog.filter(c=>c.edition===edition&&c.page===page&&c.rotation===rotation);
export const bulkImageClaimsAt=pageClaims;
export function graphicSourceUnknownAt(edition,page){return publicGraphicSourceUnknown.find(([e,p])=>edition===e&&page===p)?.[2]??0;}
const partition=claims=>{
 const groups=new Map();
 for(const c of claims){const k=c.group??c;groups.set(k,[...(groups.get(k)??[]),c]);}
 return [...groups.values()];
};
const completeGroup=(token,group,overridden)=>group.every(c=>catalog.includes(c)&&readVerifiedPublicImageOwner(token,c)&&!overridden(c))&&(!group[0]?.group||group.length===groupSizes[group[0].group]);
const protectedAt=(edition,page,rotation)=>[...pageClaims(edition,page,rotation).map(c=>c.sourceReadingBox),...[...publicGraphicHeldRegions,...publicImageProtectedContexts].filter(([e,p])=>e===edition&&p===page).map(([, ,b])=>b)];
// A different raster owner may have a complete grammatical OCR reading
// even when this page also has exact reviewed graphic claims. Unknown
// unlocalized sources and the entire claimed owner remain protected.
export function disjointBulkClosedOcrOwner(label,edition,page,rotation){
 try{
  if(graphicSourceUnknownAt(edition,page)||!pageClaims(edition,page,rotation).length)return false;
  const owner=own(label,'figure'),box=own(label,'box');
  if(!rectangle(owner)||!rectangle(box)||box[0]<owner[0]||box[1]<owner[1]||box[2]>owner[2]||box[3]>owner[3])return false;
  const regions=[...pageClaims(edition,page,rotation).map(c=>c.anchor),...protectedAt(edition,page,rotation)];
  return regions.length>0&&regions.every(b=>rectangle(b)&&!overlap(owner,b));
 }catch{return false;}
}
export function protectUnverifiedBulkImageLabels(labels,edition,page,rotation){
 const protectedBoxes=protectedAt(edition,page,rotation);
 const claims=pageClaims(edition,page,rotation);
 return labels.map(x=>protectedBoxes.some(b=>overlap(own(x,'box'),b))||(!rectangle(own(x,'box'))&&claims.some(c=>sourceMatches(c,own(x,'text'))))?{...x,readingOnly:true,confidence:0,bulkImageSourceHeld:true}:x);
}
const sourceMarker=c=>Object.freeze({owner:c.rgbaSHA,box:Object.freeze(c.sourceReadingBox.slice())});
// Original source groups and OCR observations have different authority.
// A complete immutable native original proof emits one canonical reading
// per claim, independent of OCR segmentation or spelling. An ambiguous
// OCR row is retained as unresolved and never becomes source/target,
// placement or automatic-learning authority. Missing native proof still
// holds the entire exact group. Only a unique exact physical OCR match
// may be consumed as a duplicate of the independently verified reading.
export function recoverBulkPublicImageReadings(token,labels,edition,page,rotation,overridden=()=>false){
 if(!Array.isArray(labels))return null;
 const claims=pageClaims(edition,page,rotation),approved=new Set(),held=[],removed=new Set(),observations=new Set(),entries=[],decisions=[];
 for(const group of partition(claims)){
  const expected=group[0]?.group?groupSizes[group[0].group]:1,native=group.filter(c=>catalog.includes(c)&&readVerifiedPublicImageOwner(token,c)).length;
  const overrides=native===group.length?group.filter(c=>overridden(c)).length:0;
  const complete=group.length===expected&&native===group.length&&overrides===0;
  if(complete)for(const c of group)approved.add(c);else held.push(...group);
  decisions.push({group,expected,native,overrides,state:group.length!==expected?'held-group':native!==group.length?'held-native':overrides?'held-override':'source-proof'});
 }
 const exactByClaim=new Map(),conflicted=new Set(),associated=new Map();
 for(const x of labels){
  const text=own(x,'text'),box=own(x,'box'),figure=own(x,'figure'),physical=rectangle(box);
  const nearby=physical?claims.filter(c=>overlap(box,c.sourceReadingBox)):claims.filter(c=>sourceMatches(c,text));
  if(!nearby.length)continue;
  associated.set(x,nearby);
  const exact=physical&&own(x,'kind')==='label'?nearby.filter(c=>sourceMatches(c,text,box)&&same(figure,c.anchor)):[];
  if(exact.length===1){const c=exact[0];if(!exactByClaim.has(c))exactByClaim.set(c,[]);exactByClaim.get(c).push(x);}
  else for(const c of nearby)conflicted.add(c);
 }
 const strictlyBound=(c,x)=>{
  const text=own(x,'text'),box=own(x,'box'),regions=text===c.source?[c.sourceReadingBox]:(c.sourceAliases??[]).filter(a=>a.source===text).map(a=>a.box);
  return regions.filter(b=>rectangle(b)&&box[0]>=b[0]-1e-6&&box[1]>=b[1]-1e-6&&box[2]<=b[2]+1e-6&&box[3]<=b[3]+1e-6).length===1;
 };
 for(const [c,rows] of exactByClaim)if(approved.has(c)&&rows.length===1&&!conflicted.has(c)&&associated.get(rows[0]).every(x=>approved.has(x))&&strictlyBound(c,rows[0]))removed.add(rows[0]);
 // All unresolved OCR touching a proved region remains visible. If it also
 // touches any unproved claim, keep the conservative untranslated-source
 // state rather than relabeling a genuinely unknown source as OCR noise.
 for(const [x,nearby] of associated)if(!removed.has(x)&&nearby.every(c=>approved.has(c)))observations.add(x);
 for(const c of claims)if(approved.has(c)){
  const e=Object.freeze({text:c.source,kind:'label',readingOnly:true,confidence:0,publicBulkImageSource:true});
  entryProofs.set(e,{token,c});entries.push(e);
 }
 const originalRemaining=labels.filter(x=>!removed.has(x));
 const remaining=protectUnverifiedBulkImageLabels(originalRemaining,edition,page,rotation).map((x,i)=>observations.has(originalRemaining[i])?{...x,readingOnly:true,confidence:0,bulkImageSourceHeld:true,bulkImageObservationHeld:true}:x);
 const diagnostics=decisions.map(d=>Object.freeze({page,group:d.group[0].group??d.group[0].sourceSHA,state:d.state,expected:d.expected,native:d.native,overrides:d.overrides,canonical:d.state==='source-proof'?d.group.length:0,ocrObservations:[...associated].filter(([x,nearby])=>!removed.has(x)&&nearby.some(c=>d.group.includes(c))).length}));
 return Object.freeze({labels:[...remaining,...entries],entries:Object.freeze(entries),held:held.length,diagnostics:Object.freeze(diagnostics)});
}
export function bulkPublicImageReading(token,entry){
 const p=entryProofs.get(entry),c=p?.c;
 if(!c||p.token!==token||!catalog.includes(c)||!readVerifiedPublicImageOwner(token,c)||entry.text!==c.source||!entry.readingOnly||entry.box||entry.figure)return null;
 return Object.freeze({target:currentReviewedPublicGraphicTarget(c),marker:sourceMarker(c)});
}
// Shared exact saved-source admission for revalidation and linked reading.
// Every overlapping row must map to one reviewed group member. A same-text
// row outside this group is not evidence of the reviewed occurrence; only
// one independently placed, geometrically disjoint row may coexist.
function disjointSavedPlacement(group,i,markers,boxes){
  const placements=boxes.filter(q=>q.i===i);
  if(placements.length!==1||markers.some(m=>m.i===i))return false;
  const {box,figure}=placements[0];
  return rectangle(box)&&rectangle(figure)&&box[0]>=figure[0]&&box[1]>=figure[1]&&box[2]<=figure[2]&&box[3]<=figure[3]&&!group.some(c=>overlap(box,c.sourceReadingBox));
}
function savedGroupStage(group,lines,result,flags,markers,boxes,observations,retainedReading=null,allowHistorical=false){
 const validIndex=i=>Number.isSafeInteger(i)&&i>=0&&i<lines.length;
 const touches=b=>group.some(c=>overlap(b,c.sourceReadingBox));
 const insideMarkers=markers.filter(m=>touches(m.box)),insideBoxes=boxes.filter(b=>touches(b.box));
 const markerMap=new Map(),physicalMap=new Map(),stage=[];
 for(const m of insideMarkers){
  const match=group.filter(c=>validIndex(m.i)&&m.owner===c.rgbaSHA&&same(m.box,c.sourceReadingBox)&&lines[m.i]===c.source&&(result[m.i]===currentReviewedPublicGraphicTarget(c)||allowHistorical&&result[m.i]===c.target)&&!flags[m.i]);
  if(match.length!==1||markerMap.has(match[0])||markers.filter(q=>q.i===m.i).length!==1)return null;
  markerMap.set(match[0],m);
 }
 for(const b of insideBoxes){
  const match=group.filter(c=>validIndex(b.i)&&sourceMatches(c,lines[b.i],b.box)&&same(b.figure,c.anchor));
  if(match.length!==1||physicalMap.has(match[0])||boxes.filter(q=>q.i===b.i).length!==1)return null;
  physicalMap.set(match[0],b);
 }

 for(const c of group){
  const m=markerMap.get(c),physical=physicalMap.get(c);
  // An exact installed prior row has no placement token. The current
  // complete native group proof can nevertheless recover its unique
  // source-only occurrence and use the current reviewed target.
  const prior=!m&&!physical&&retainedReading?lines.flatMap((source,index)=>source===c.source&&!observations.includes(index)&&!markers.some(q=>q.i===index)&&!boxes.some(q=>q.i===index)&&retainedReading(c,index,source,result[index],flags[index])?[index]:[]):[];
  // A verified current owner can emit its independently known reading
  // once while retaining ambiguous extra archival OCR rows as observations.
  // Do not classify an arbitrary workspace duplicate or a second placed
  // occurrence as an observation. Exact current target selects at most one.
  const exact=prior.filter(n=>result[n]===currentReviewedPublicGraphicTarget(c)&&!flags[n]);
  const ambiguous=prior.length>1&&exact.length===1&&group.filter(x=>x.source===c.source).length===1?prior.filter(n=>n!==exact[0]):[];
  const i=m?.i??physical?.i??(prior.length===1?prior[0]:ambiguous.length?exact[0]:null);
  // The same source can occur elsewhere on a control panel; do not delete
  // that independently placed occurrence. An unplaced duplicate cannot be
  // silently accepted by either the restored or renderer-only path.
  if(lines.some((source,n)=>sourceMatches(c,source)&&n!==i&&!observations.includes(n)&&!ambiguous.includes(n)&&!disjointSavedPlacement(group,n,markers,boxes)))return null;
  if(m&&!physical&&!boxes.some(b=>b.i===m.i))stage.push({c,i:m.i,retained:result[m.i]===currentReviewedPublicGraphicTarget(c),marker:m});
  else if(!m&&physical&&!markers.some(q=>q.i===physical.i))stage.push({c,i:physical.i,physical});
  else if(!m&&!physical)stage.push({c,i,ambiguous});
  else return null;
 }
 const occupied=stage.filter(x=>x.i!==null);
 return new Set(occupied.map(x=>x.i)).size===occupied.length?stage:null;
}
// Saved markers are hints only: re-read exact original worker proof and
// require every member of each atomic group. A foreign old marker never
// supplies new authority. Current source-only entries may be appended only
// when the old page has no same-text/overlapping physical candidate.
export function revalidateBulkImageSection(token,section,edition,page,rotation,overridden=()=>false,retainedReading=null){
 const claims=pageClaims(edition,page,rotation);
 if(!claims.length&&!graphicSourceUnknownAt(edition,page))return section;
 if(!section||!Array.isArray(section.lines)||!Array.isArray(section.result)||section.lines.length!==section.result.length)return null;
 const lines=section.lines.slice(),result=section.result.slice(),flags=section.unresolved?.slice()??section.lines.map(()=>false);
 const storedObservations=readPublicImageOcrObservations(section);if(storedObservations===null)return null;
 const observations=[...storedObservations];
 const oldMarkers=section.publicImageSourceReadings??[],oldBoxes=section.labelBoxes??[],markers=[],boxes=oldBoxes.slice();
 let held=0,added=0;
 const touched=new Set();
 const validIndex=i=>Number.isSafeInteger(i)&&i>=0&&i<lines.length;
 const holdRow=i=>{if(validIndex(i)){touched.add(i);result[i]=lines[i];flags[i]=true;}};
 const removeProtectedBox=i=>{holdRow(boxes[i].i);boxes.splice(i,1);};
 const knownMarker=m=>claims.some(c=>overlap(m.box,c.sourceReadingBox));
 const protectedBoxes=protectedAt(edition,page,rotation);
 for(const m of oldMarkers){
  if(knownMarker(m))continue;
  if(protectedBoxes.some(b=>overlap(m.box,b))){holdRow(m.i);}
  else markers.push(m);
 }
 for(const group of partition(claims)){
  const stage=completeGroup(token,group,overridden)?savedGroupStage(group,lines,result,flags,oldMarkers,oldBoxes,observations,retainedReading,true)??[]:[];
  if(stage.length!==group.length||new Set(stage.filter(x=>x.i!==null).map(x=>x.i)).size!==stage.filter(x=>x.i!==null).length){
   held+=group.length;
   // An incomplete group or changed authority cannot keep a prior verified
   // marker live. Preserve source and prior snapshot outside this derived
   // section, but remove affected paint authority and show original text.
   for(let i=0;i<lines.length;i++)if(group.some(c=>sourceMatches(c,lines[i]))&&!observations.includes(i)&&!disjointSavedPlacement(group,i,oldMarkers,oldBoxes)){
    holdRow(i);
    for(let j=markers.length-1;j>=0;j--)if(markers[j].i===i)markers.splice(j,1);
   }
   for(const c of group){
    for(const m of oldMarkers.filter(m=>overlap(m.box,c.sourceReadingBox))){
     holdRow(m.i);
    }
    for(let i=boxes.length-1;i>=0;i--)if(overlap(boxes[i].box,c.sourceReadingBox))removeProtectedBox(i);
   }
   continue;
  }
  for(const {c,i,retained,physical,ambiguous=[]} of stage){
   for(const n of ambiguous){holdRow(n);if(!observations.includes(n))observations.push(n);}
   const index=i??lines.length;
   if(i===null){lines.push(c.source);result.push(currentReviewedPublicGraphicTarget(c));flags.push(false);added++;touched.add(index);}
   else if(!retained){touched.add(i);lines[i]=c.source;result[i]=currentReviewedPublicGraphicTarget(c);flags[i]=false;}
   if(physical){const j=boxes.indexOf(physical);if(j>=0)boxes.splice(j,1);}
   markers.push({i:index,...sourceMarker(c)});
  }
 }
 for(let i=boxes.length-1;i>=0;i--)if(protectedBoxes.some(b=>overlap(boxes[i].box,b)))removeProtectedBox(i);
 const review=section.imageReview??{images:0,labels:section.lines.length,uncertain:0,untranslated:0};
 const n=review.labels+added,unknown=graphicSourceUnknownAt(edition,page)+held;
 // Preserve counts for disjoint rows. Account each affected row once from
 // its actual old/new flags, markers and placement, not from group size.
 let oldUntranslated=0,newUntranslated=0,oldUnplaced=0,newUnplaced=0;
 for(const i of touched){
  if(i<section.lines.length){
   const wasUnresolved=section.unresolved?.[i]===true||(!section.unresolved&&section.lines[i]===section.result[i]);
   if(wasUnresolved)oldUntranslated++;
   else if((oldMarkers.some(m=>m.i===i)||retainedReading&&claims.some(c=>retainedReading(c,i,section.lines[i],section.result[i],section.unresolved?.[i])))&&!oldBoxes.some(b=>b.i===i))oldUnplaced++;
  }
  if(flags[i]&&!observations.includes(i))newUntranslated++;
  else if(markers.some(m=>m.i===i)&&!boxes.some(b=>b.i===i))newUnplaced++;
 }
 const countable=n-observations.length;
 const untranslated=Math.min(countable,Math.max(0,review.untranslated-oldUntranslated)+newUntranslated);
 const deferred=Math.min(review.deferred??0,countable-untranslated);
 const unplaced=Math.max(0,Math.min(countable-untranslated-deferred,Math.max(0,(review.unplaced??0)-oldUnplaced)+newUnplaced));
 return {...section,label:section.label.replace(/（\d+ 段）/u,'（'+n+' 段）'),lines,result,review:true,unresolved:flags,labelBoxes:boxes,publicImageSourceReadings:markers,
  ...(observations.length?{publicImageOcrObservations:observations}:{}),imageReview:{...review,labels:n,uncertain:review.uncertain+observations.length-storedObservations.length,untranslated,unplaced,...(review.deferred!==undefined?{deferred}:{}),graphicSourceUnknown:unknown}};
}

// A saved marker is not itself authority. For a linked reading note the
// renderer independently rechecks the actual source token and every group
// member. This returns only reading records; never a placement permission.
function verifiedBulkSavedMembers(token,section,edition,page,rotation,overridden){
 const markers=section?.publicImageSourceReadings??[],boxes=section?.labelBoxes??[];
 if(!Array.isArray(markers)||!Array.isArray(boxes)||!Array.isArray(section?.lines)||!Array.isArray(section?.result))return [];
 const observations=readPublicImageOcrObservations(section);if(observations===null)return [];
 const approved=[];
 for(const group of partition(pageClaims(edition,page,rotation))){
  if(!completeGroup(token,group,overridden))continue;
  const staged=savedGroupStage(group,section.lines,section.result,section.unresolved??section.lines.map(()=>false),markers,boxes,observations);
  if(staged?.every(x=>x.retained))approved.push(...staged);
 }
 return approved;
}
export function verifiedBulkSavedMarkers(token,section,edition,page,rotation,overridden=()=>true){
 return verifiedBulkSavedMembers(token,section,edition,page,rotation,overridden).map(({marker})=>marker);
}
export function verifiedBulkSavedReadings(token,section,edition,page,rotation){
 return verifiedBulkSavedMembers(token,section,edition,page,rotation,()=>false).map(({c})=>({page,state:'image-caption-unplaced',blocker:'reviewed-bulk-source-reading-only',source:c.source,translation:currentReviewedPublicGraphicTarget(c),sourceBox:c.sourceReadingBox,anchor:c.anchor,reason:'已核對原圖文字；繁中保留於閱讀對照，原圖不覆蓋。'}));
}

// A independently visually reviewed original photograph's label may use a
// nearby blank-paper reading only after exact source-owner revalidation.
// Never use this route for grouped controls, diagrams, or guessed OCR.
export function verifiedBulkAdjacentPhotoReadings(token,section,edition,page,rotation){
 const claims=pageClaims(edition,page,rotation);
 return verifiedBulkSavedMembers(token,section,edition,page,rotation,()=>false).filter(({c,i})=>
  c.photoAdjacentReading===true&&(!c.group||groupSizes[c.group]===1&&claims.filter(q=>q.group===c.group).length===1)&&!c.proofKind&&rotation===0&&claims.filter(q=>same(q.anchor,c.anchor)).length===1&&
  section.lines[i]===c.source&&section.result[i]===currentReviewedPublicGraphicTarget(c)&&section.unresolved?.[i]===false&&
  !(section.labelBoxes??[]).some(q=>q.i===i)
 ).map(({c,i})=>Object.freeze({page,ordinal:i,source:c.source,translation:currentReviewedPublicGraphicTarget(c),sourceBox:c.sourceReadingBox,anchor:c.anchor}));
}

// These catalogue groups are independently reviewed screenshot fields or
// menu/status labels, not warning diagrams or inferred physical procedures.
// Keep their original controls visible. The bilingual notes may be drawn in
// a separately proven adjacent blank region; this is not native Save proof.
const adjacentControlGroups=new Set(['uic-form-fields','p3-status-and-selector','p1-monitor','pecvd-full-menu','pecvd-control-status','pecvd-atomic-table']);
export function verifiedBulkAdjacentControlReadings(token,section,edition,page,rotation){
 if(rotation!==0)return [];
 const claims=pageClaims(edition,page,rotation),members=verifiedBulkSavedMembers(token,section,edition,page,rotation,()=>false),out=[];
 for(const group of partition(claims)){
  const root=group[0];if(!root)continue;
  // Explicitly reviewed standalone native control (not every clear
  // source crop or technical photograph). The actual crop and full
  // original raster owner were independently authenticated above.
  const standalone=root.nativeControlAdjacentReading===true&&root.nativeRegionClear===true&&!root.group&&group.length===1&&claims.filter(c=>same(c.anchor,root.anchor)).length===1;
  if(!standalone&&(!adjacentControlGroups.has(root.group)||group.length!==groupSizes[root.group])||group.some(c=>c.proofKind||!same(c.anchor,root.anchor)||c.rgbaSHA!==root.rgbaSHA||c.operatorIndex!==root.operatorIndex))continue;
  const staged=group.map(c=>members.find(m=>m.c===c));
  if(staged.some(m=>!m||!Number.isInteger(m.i)||section.lines[m.i]!==m.c.source||section.result[m.i]!==currentReviewedPublicGraphicTarget(m.c)||section.unresolved?.[m.i]!==false||section.lines.filter(v=>v===m.c.source).length!==1))continue;
  const rows=staged.map(({c,i})=>Object.freeze({page,ordinal:i,source:c.source,translation:currentReviewedPublicGraphicTarget(c),sourceBox:c.sourceReadingBox,anchor:c.anchor}));
  out.push(Object.freeze({id:standalone?root.sourceSHA:root.group,anchor:root.anchor,members:Object.freeze(rows)}));
 }
 return Object.freeze(out);
}

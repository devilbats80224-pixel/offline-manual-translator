// Exact current retained ordinary reading -> independent raw SHOW custody.
// The recovered semantic source is *not* the joined damaged raw fragments.
// All overlapping original SHOWs remain selected for a later genuine local
// omission/optical transaction. No native/Save/paint authority is minted.
import {readCurrentRetainedOrdinaryGroups} from './retained-reading-alignment.mjs';
import {nativeOwnedPrimaryLineIndicesForDocument,readNativeOwnedMultilineLineIndicesAndOwner,nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
import {acquireAdaptivePreviewSourcePage,currentOrdinaryVisualOperatorScene} from './adaptive-preview-source-session.mjs';
import {ordinaryVisualTracePaintModesAllowed,captureOrdinaryVisualLogicalSourceTranscript} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows} from './native-recovered-line-matching.mjs';
import {readOrdinaryWhiteRenderedShowRoles} from './native-adaptive-authored-font.mjs';
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),compact=s=>s.normalize('NFC').replace(/\s/gu,''),freeze=a=>Object.freeze(a.slice()),receipts=new WeakMap();
const fields=b=>['text','orig','x','y','w','h','noOverlay'].map(k=>b[k]);
const finiteBox=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const oneShowSHA=(list,OPS,i)=>{if(list.fnArray[i]!==OPS.showText)return null;const snap=adjacentOperatorSnapshot({fnArray:[list.fnArray[i]],argsArray:[list.argsArray[i]]});return snap?.seal?sha(snap.seal):null;};
// Duplicate source reconstruction is conservative: exact repeated SHOW
// glyph operands, bounding geometry, rendered font and style only. Keep
// all original SHOWs in the selected ledger, discard only the duplicate's
// semantic contribution. No inferred missing letters or approximate unions.
export function reconstructExactSingleBaselineRetainedSource(rows,canonical){
 try{
  if(typeof canonical!=='string'||!canonical||!Array.isArray(rows)||rows.length<2||rows.length>192||new Set(rows.map(r=>r.index)).size!==rows.length||rows.some(r=>typeof r.text!=='string'||!r.text||!finiteBox(r.bounds)||!(/^[a-f0-9]{64}$/u.test(r.rawSHA))||typeof r.font!=='string'||typeof r.ink!=='string'||typeof r.bold!=='boolean'||typeof r.italic!=='boolean'))return null;
  const base=rows[0].bounds,style=[rows[0].font,rows[0].ink,rows[0].bold,rows[0].italic];
  if(rows.some(r=>!same([r.font,r.ink,r.bold,r.italic],style)||r.bounds[1]!==base[1]||r.bounds[3]!==base[3]))return null;
  const sorted=rows.slice().sort((a,b)=>a.bounds[0]-b.bounds[0]||a.index-b.index),kept=[],duplicates=[];
  for(const r of sorted){
   const prior=kept.find(x=>same(x.bounds,r.bounds));
   if(prior){if(prior.rawSHA!==r.rawSHA||prior.text!==r.text)return null;duplicates.push([prior.index,r.index]);continue;}
   // Real same-baseline adjacent font metrics may touch/overlap fractionally;
   // never collapse a different glyph based on proximity.
   if(kept.length&&r.bounds[0]<kept.at(-1).bounds[0]||kept.length&&r.bounds[2]<=kept.at(-1).bounds[2])return null;
   kept.push(r);
  }
  if(kept.map(r=>r.text).join('')!==canonical)return null;
  return Object.freeze({canonical,selectedShows:freeze(rows.map(r=>r.index)),semanticShows:freeze(kept.map(r=>r.index)),duplicateShows:Object.freeze(duplicates.map(freeze))});
 }catch{return null;}
}
export async function prepareOrdinaryRetainedReconstructedSource({doc,section,body,ordinals,target,source,edition,sourceSession,OPS,current,blocked=()=>false}={}){
 try{
  if(typeof current!=='function'||!current()||typeof blocked!=='function'||doc?.fileDigest!==edition||section?.view?.rotation!==0||doc.sections?.[section.p-1]!==section||!Array.isArray(ordinals)||ordinals.length<2||ordinals.length>20||new Set(ordinals).size!==ordinals.length||!sourceSession)return null;
  const page=section.p,found=readCurrentRetainedOrdinaryGroups({doc,page,body,current,blocked}).filter(g=>g.disposition==='reading-complete'&&g.kind==='existing-recovered-group'&&same(g.indices,ordinals)&&g.target===target);
  if(found.length!==1)return null;const group=found[0],members=group.indices,units=members.map(n=>section.units[n]),unitTargets=units.map(u=>u.tr);
  let valid=true;const logicalCurrent=()=>{try{return valid=Boolean(valid&&current()&&group.current()&&members.every((n,i)=>section.units[n]===units[i]&&units[i].tr===unitTargets[i]));}catch{return valid=false;}};
  const a=await acquireAdaptivePreviewSourcePage(sourceSession,{doc,source,page,edition});
  if(!logicalCurrent()||!currentOrdinaryVisualOperatorScene(a,{page:a?.page,list:a?.list}))return null;
  const trace=captureOrdinaryVisualLogicalSourceTranscript(a.page,a.list,OPS,a);if(!ordinaryVisualTracePaintModesAllowed(trace,true))return null;
  const custody=nativeItemOwnershipForDocument(doc,page),memberships=members.map(n=>nativeOwnedPrimaryLineIndicesForDocument(doc,page,n)),physical=[],selected=[];
  for(const [i,n]of members.entries()){
   const u=units[i],other=a.independent.units[n],m=memberships[i],owner=readNativeOwnedMultilineLineIndicesAndOwner(m,{doc,page,ordinal:n})?.owner,independent=a.proofRows[n];
   if(!owner||!independent||owner.role!=='native-extraction-source-items-only'||!same([owner.sourceSHA,owner.geometrySHA,owner.indices],[independent.sourceSHA,independent.geometrySHA,independent.indices])||u.orig!==other.orig||u.boxes.length!==1||other.boxes.length!==1||!same(m.lines.flatMap(l=>l.indices),owner.indices))return null;
   const b=other.boxes[0],indices=m.lines[0].indices;
   if(b.noOverlay||!same(fields(b),fields(u.boxes[0]))||!indices.length||indices.some(k=>selected.includes(k))||compact(indices.map(k=>a.raw.items[k].str).join(''))!==compact(b.text))return null;
   const scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],matched=matchBoundedNativeLineShows(trace.out,scope,b.text,{microIdentity:true});
   if(matched?.length!==1)return null;
   physical.push(Object.freeze({scope:freeze(scope),original:b.text,indices:freeze(indices),shows:freeze(matched[0].map(k=>trace.out[k].i)),h:b.h,y:b.y}));selected.push(...indices);
  }
  if(!custody||custody.rows.some((o,n)=>!members.includes(n)&&o?.indices?.some(k=>selected.includes(k))))return null;
  const shows=physical.flatMap(r=>r.shows);if(!shows.length||new Set(shows).size!==shows.length||!logicalCurrent())return null;
  const authored=await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:page,page:a.page,list:a.list,OPS,indices:shows,edition,sourceSession,current:logicalCurrent,ordinaryAuthoredInk:true});
  if(!authored?.current()||authored.roles.length!==shows.length)return null;
  const style=authored.roles[0],facts=shows.map((index,i)=>{const r=trace.out.find(t=>t.i===index),s=authored.roles[i];return r&&s?.index===index&&r.eligible?{index,text:r.text,bounds:r.bounds,rawSHA:oneShowSHA(a.list,OPS,index),font:s.renderedFont,ink:s.ink,bold:s.bold,italic:s.italic}:null;});
  if(facts.some(x=>!x)||!style)return null;const reconstruction=reconstructExactSingleBaselineRetainedSource(facts,group.source);if(!reconstruction)return null;
  const live=()=>{try{return valid=Boolean(logicalCurrent()&&a.current()&&memberships.every(m=>m.current())&&authored.current());}catch{return valid=false;}};
  const token=Object.freeze({}),data=Object.freeze({token,members,rows:freeze(physical),source:group.source,sourceSHA:group.sourceSHA,target:group.target,rawMemberSource:group.memberSources.join(' '),memberSources:group.memberSources,memberTargets:null,selectedRawIndices:freeze(selected),selectedShows:freeze(shows),selectedShowHashes:freeze(facts.map(x=>x.rawSHA)),reconstruction,stylePlan:Object.freeze({baseStyle:Object.freeze({ink:style.ink,bold:style.bold,italic:style.italic}),styles:Object.freeze([])}),authoredInkPolicy:null,current:live,mountedLogicalCurrent:logicalCurrent,sourceOnly:true,paintAuthority:false,saveAuthority:false});
  if(!live())return null;receipts.set(token,data);return data;
 }catch{return null;}
}
export function readOrdinaryRetainedReconstructedSource(token){const r=receipts.get(token);return r?.current()?r:null;}

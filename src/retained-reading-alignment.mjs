// Exact source-only projection of existing translated contiguous source rows
// across a historical extraction boundary. No per-row inferred target,
// no learning pair, no native ink, and no Save authority.
import catalog from './public-retained-reading-alignment.json' with {type:'json'};
import historical from './public-historical-draft-catalog.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
const norm=x=>typeof x==='string'?x.replace(/\s+/gu,' ').trim():'';
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const byEditionPage=new Map(),existingByPage=new Map(),directByPage=new Map(),currentRetainedMarkers=new WeakSet();
const push=(map,r)=>{const k=r.edition+':'+r.page,a=map.get(k)??[];a.push(r);map.set(k,a);};
const needsReview=(source,target,prior=false,conditionEvidence=null)=>{
 const conditionMatched=conditionEvidence?.reviewOnly===true&&conditionEvidence.sourceSHA===sha(source)&&conditionEvidence.targetSHA===sha(target)&&typeof conditionEvidence.source==='string'&&typeof conditionEvidence.target==='string'&&source.includes(conditionEvidence.source)&&target.includes(conditionEvidence.target);
 return prior||!printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length>0||!admitsDomainSentence(source,target)||!conditionScreen(source,target)&&!conditionMatched||!exactBrandOrder(source,target)||!acceptsApprovedEtchText(source,target)||!acceptsApprovedBrandText(source,target);
};
if(catalog.schema==='public-exact-retained-source-alignment-v1'&&catalog.sourceOnly===true&&catalog.semanticApproved===false&&catalog.automaticStore===false&&catalog.paintAuthority===false&&hex(catalog.sourceIndexSHA)){
 for(const r of catalog.rows)push(byEditionPage,r);for(const r of catalog.existingRecoveredGroups??[])push(existingByPage,r);for(const r of catalog.directRows??[])push(directByPage,r);
}
export function readRetainedSourceAlignment({edition,page,sources}={}){
 try{
  if(typeof __LITE__!=='undefined'&&__LITE__||!hex(edition)||!Number.isSafeInteger(page)||page<1||!Array.isArray(sources)||!sources.length||sources.some(x=>typeof x!=='string'))return [];
  const rows=byEditionPage.get(edition+':'+page);if(!rows?.length)return [];
  const pageSHA=sha(JSON.stringify(sources)),out=[];
  for(const r of rows){
   if(r.legacyPageSHA!==pageSHA||r.sourceOnly!==true||r.semanticApproved!==false||r.automaticStore!==false||r.paintAuthority!==false||!Array.isArray(r.legacyMembers)||!r.legacyMembers.length||!Array.isArray(r.bulkMembers)||r.bulkMembers.length<2||!r.bulkMembers.every((m,i)=>Number.isSafeInteger(m.ordinal)&&hex(m.sourceSHA)&&hex(m.targetSHA)&&(!i||m.ordinal===r.bulkMembers[i-1].ordinal+1))||!hex(r.bulkPageSHA)||sha(r.source)!==r.sourceSHA||sha(norm(r.source))!==r.normalizedSourceSHA||sha(r.target)!==r.targetSHA||!/\p{Script=Han}/u.test(r.target)||!printedNumericInvariant(r.source,r.target).exact)continue;
   const indices=r.legacyMembers.map(m=>m.ordinal);
   if(indices.some((i,n)=>!Number.isSafeInteger(i)||i<0||i>=sources.length||n&&i!==indices[n-1]+1||sha(sources[i])!==r.legacyMembers[n].sourceSHA)||indices.map(i=>sources[i]).join(' ')!==r.source)continue;
   out.push(Object.freeze({source:r.source,target:r.target,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,indices:Object.freeze(indices),kind:'aligned-group',needsReview:needsReview(r.source,r.target,false,r.conditionEvidence),sourceOnly:true,review:true,semanticApproved:false,automaticStore:false,paintAuthority:false}));
  }
  const counts=new Map();for(const r of out)for(const i of r.indices)counts.set(i,(counts.get(i)??0)+1);
  return Object.freeze(out.filter(r=>r.indices.every(i=>counts.get(i)===1)));
 }catch{return [];}
}
function readExistingRecoveredAlignment({edition,page,sources}){
 const rows=existingByPage.get(edition+':'+page);if(!rows?.length)return [];
 const pageSHA=sha(JSON.stringify(sources)),out=[];
 for(const r of rows){
  if(r.legacyPageSHA!==pageSHA||r.sourceOnly!==true||r.semanticApproved!==false||r.automaticStore!==false||r.paintAuthority!==false)continue;
  const matches=historical.recoveredGroups.filter(g=>g.edition===edition&&g.page===page&&g.sourceSHA===r.recoveredSourceSHA&&g.targetSHA===r.recoveredTargetSHA&&g.sourceOnly===true);
  if(matches.length!==1)continue;const g=matches[0],indices=r.legacyMembers.map(m=>m.ordinal);
  if(indices.length!==g.members.length||new Set(indices).size!==indices.length||indices.some((i,k)=>!Number.isSafeInteger(i)||i<0||i>=sources.length||sha(sources[i])!==r.legacyMembers[k].sourceSHA||r.legacyMembers[k].sourceSHA!==g.members[k].sourceSHA)||sha(g.source)!==g.sourceSHA||sha(g.target)!==g.targetSHA)continue;
  const numeric=printedNumericInvariant(g.source,g.target),literal=g.literalGroup===true&&g.source===g.target&&/^www\.[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/u.test(g.source);
  if(!literal&&(!/\p{Script=Han}/u.test(g.target)||!numeric.exact&&!(g.manualReadingOnly===true&&g.reviewOnly===true&&numeric.valuesMatch&&numeric.identifiersMatch&&numeric.operatorsMatch&&numeric.rawOrderMatch)))continue;
  out.push(Object.freeze({source:g.source,target:g.target,sourceSHA:g.sourceSHA,targetSHA:g.targetSHA,indices:Object.freeze(indices),kind:literal?'literal-group':'existing-recovered-group',needsReview:!literal&&needsReview(g.source,g.target,g.reviewOnly===true),sourceOnly:true,review:!literal,semanticApproved:false,automaticStore:false,paintAuthority:false}));
 }return out;
}
function readDirectRetainedAlignment({edition,page,sources,result}){
 const rows=directByPage.get(edition+':'+page);if(!rows?.length||!Array.isArray(result))return [];
 const pageSHA=sha(JSON.stringify(sources)),out=[];
 for(const r of rows){
  const i=r.ordinal,source=sources[i],emptyPrintedFragment=r.status==='literal'&&r.targetSHA===sha('')&&r.previousTargetSHA===sha('')&&typeof source==='string'&&/^[A-Za-z°®™]$/u.test(source);
  if(r.legacyPageSHA!==pageSHA||r.sourceOnly!==true||r.semanticApproved!==false||r.automaticStore!==false||r.paintAuthority!==false||!Number.isSafeInteger(i)||i<0||i>=sources.length||sha(source)!==r.sourceSHA||typeof result[i]!=='string'||![r.previousTargetSHA,r.targetSHA,...(emptyPrintedFragment?[r.sourceSHA]:[])].includes(sha(result[i])))continue;
  // Single printed glyph fragments were intentionally left blank by the
  // original terminal literal disposition. Retain the exact original glyph
  // as such; do not present an empty target as a completed translation.
  const target=emptyPrintedFragment?source:r.target??result[i],targetSHA=emptyPrintedFragment?r.sourceSHA:r.targetSHA;if(sha(target)!==targetSHA)continue;
  const literal=r.status==='literal'&&target===source,numeric=printedNumericInvariant(source,target);
  if(!literal&&(r.status!=='draft'||!/\p{Script=Han}/u.test(target)||!numeric.exact&&!(numeric.valuesMatch&&numeric.identifiersMatch&&numeric.operatorsMatch&&numeric.rawOrderMatch)))continue;
  out.push(Object.freeze({source,target,sourceSHA:r.sourceSHA,targetSHA,indices:Object.freeze([i]),kind:literal?'literal':'direct-draft',needsReview:!literal&&needsReview(source,target,r.reviewOnly===true),sourceOnly:true,review:!literal,semanticApproved:false,automaticStore:false,paintAuthority:false}));
 }return out;
}
function groupsForRow(edition,page,row){
 if(typeof __LITE__!=='undefined'&&__LITE__||!hex(edition)||!Array.isArray(row?.lines)||!Array.isArray(row?.result)||!Array.isArray(row?.unresolved)||row.lines.length!==row.result.length||row.lines.length!==row.unresolved.length)return [];
 const sources=row.lines,groups=[...readRetainedSourceAlignment({edition,page,sources}),...readExistingRecoveredAlignment({edition,page,sources}),...readDirectRetainedAlignment({edition,page,sources,result:row.result})],counts=new Map();
 for(const g of groups)for(const k of g.indices)counts.set(k,(counts.get(k)??0)+1);
 return groups.filter(g=>g.indices.every(k=>counts.get(k)===1&&row.unresolved[k]===true));
}
export function projectRetainedDraftAlignmentPage({edition,page,row,blocked=()=>false}={}){
 if(typeof blocked!=='function')return row;
 const allowed=groupsForRow(edition,page,row).filter(g=>g.indices.every(k=>!blocked(page,k)));
 if(!allowed.length)return row;
 const result=row.result.slice(),unresolved=row.unresolved.slice();
 for(const g of allowed){const anchor=Math.min(...g.indices);result[anchor]=g.target;for(const k of g.indices)if(k!==anchor)result[k]='';}
 // Keep physical unresolved/Save gating intact; expose reading completion
 // separately. It is exact re-usable material, never semantic approval.
 const retainedReadingAlignment=Object.freeze({schema:'retained-source-only-reading-coverage-v1',edition,page,groups:Object.freeze(allowed.map(g=>Object.freeze({indices:g.indices,sourceSHA:g.sourceSHA,targetSHA:g.targetSHA,kind:g.kind,needsReview:g.needsReview})))});
 currentRetainedMarkers.add(retainedReadingAlignment);
 return {...row,result,unresolved,review:true,retainedReadingAlignment};
}
// A live independently reviewed native group or a newer exact lexical
// decision may replace a preliminary retained reading. Revoke only that
// obsolete transient coverage marker; never rewrite the new source/target,
// unresolved flags or rebind from untrusted/serialized marker data.
export function carryCurrentRetainedDraftAlignmentPage({edition,page,row,blocked=()=>false}={}){
 const meta=row?.retainedReadingAlignment;
 if(!meta||typeof blocked!=='function'||!currentRetainedMarkers.has(meta)||meta.edition!==edition||meta.page!==page)return row;
 const current=groupsForRow(edition,page,row).filter(g=>g.indices.every(i=>!blocked(page,i))&&sha(row.result[Math.min(...g.indices)])===g.targetSHA&&g.indices.every(i=>i===Math.min(...g.indices)||row.result[i]===''));
 const groups=meta.groups.filter(m=>current.some(g=>sameRetainedGroup(m,g)));
 if(groups.length===meta.groups.length)return row;
 if(!groups.length){const {retainedReadingAlignment,...plain}=row;return plain;}
 const retainedReadingAlignment=Object.freeze({...meta,groups:Object.freeze(groups)});currentRetainedMarkers.add(retainedReadingAlignment);
 return {...row,retainedReadingAlignment};
}
function sameRetainedGroup(m,g){return m.sourceSHA===g.sourceSHA&&m.targetSHA===g.targetSHA&&JSON.stringify(m.indices)===JSON.stringify(g.indices)&&m.kind===g.kind&&m.needsReview===g.needsReview;}
// A workspace stores only the actual source/target and unresolved flags.
// Re-derive the reading-only marker from the exact installed source group,
// never from a serialized marker and never across a current changed owner.
export function restoreRetainedDraftAlignmentPage({edition,page,stored,row,blocked=()=>false}={}){
 if(typeof blocked!=='function'||!Array.isArray(stored?.lines)||!Array.isArray(row?.lines)||stored.lines.length!==row.lines.length||stored.lines.some((s,i)=>s!==row.lines[i])||!Array.isArray(row.result)||!Array.isArray(row.unresolved))return row;
 const proposed=projectRetainedDraftAlignmentPage({edition,page,row:stored,blocked});
 const groups=proposed.retainedReadingAlignment?.groups??[];
 const allowed=new Set(groups.filter(g=>g.indices.every(i=>row.unresolved[i]===true&&stored.result[i]===proposed.result[i]&&[stored.result[i],row.lines[i],''].includes(row.result[i]))).flatMap(g=>g.indices));
 if(!allowed.size)return row;
 const valid=projectRetainedDraftAlignmentPage({edition,page,row:stored,blocked:(_p,i)=>!allowed.has(i)||blocked(page,i)});
 if(!valid.retainedReadingAlignment)return row;
 const result=row.result.slice();for(const group of valid.retainedReadingAlignment.groups)for(const i of group.indices)result[i]=valid.result[i];
 return {...row,result,review:true,retainedReadingAlignment:valid.retainedReadingAlignment};
}
export function projectRetainedDraftAlignment({edition,body,blocked=()=>false}={}){
 if(!Array.isArray(body)||typeof blocked!=='function')return body;
 return body.map((row,i)=>projectRetainedDraftAlignmentPage({edition,page:i+1,row,blocked}));
}
// Independently recheck exact current reading bytes/indices. Callers may
// exclude these rows from a translation-missing counter only. The original
// unresolved flags remain true; this object never changes native/Save.
export function readRetainedReadingCoverage({edition,body}={}){
 const state={groups:0,members:0,readingComplete:0,readingNeedsReview:0,literal:0,exclusions:[]};
 if(!Array.isArray(body))return state;
 for(const [i,row] of body.entries()){
  const meta=row.retainedReadingAlignment;
  if(meta?.schema!=='retained-source-only-reading-coverage-v1'||meta.edition!==edition||meta.page!==i+1||!Array.isArray(meta.groups))continue;
  for(const g of groupsForRow(edition,i+1,row)){
   const anchor=Math.min(...g.indices),m=meta.groups.find(x=>sameRetainedGroup(x,g));
   if(!m||sha(row.result[anchor])!==g.targetSHA||g.indices.some(k=>k!==anchor&&row.result[k]!==''))continue;
   state.groups++;state.members+=g.indices.length;const literal=g.kind==='literal'||g.kind==='literal-group';
   if(literal)state.literal+=g.indices.length;else if(g.needsReview)state.readingNeedsReview+=g.indices.length;else state.readingComplete+=g.indices.length;
   for(const ordinal of g.indices)state.exclusions.push({section:i+1,unit:ordinal+1,kind:literal?'literal':g.needsReview?'reading-needs-review':'reading-complete'});
  }
 }return state;
}

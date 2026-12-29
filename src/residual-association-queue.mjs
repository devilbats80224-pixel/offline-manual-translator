// Local, metadata-only next-action queue; never correction-store, semantic,
// visual or paint authority. Reuse the existing screen and source-bound
// reviewed group/approved domain readers rather than approving clear output.
import {pageCoverage,captureDocumentSourceContext,captureImageCoverageContext,pageSourceContextCurrent,captureOutputCoverageContext,outputCoverageCurrent} from './upload-coverage.mjs';
import {nativeSourceGraph,denseOwnDataArray} from './source-graphic-inventory.mjs';
import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {reviewedPdfCompleteGroups} from './reviewed-pdf-reuse.mjs';
import {primaryNativeGroupAssociations} from './primary-native-group-association.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
const sha=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))),b=>b.toString(16).padStart(2,'0')).join('');
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const arr=a=>denseOwnDataArray(a)&&Object.getPrototypeOf(a)===Array.prototype;
const data=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const plain=o=>o&&[Object.prototype,null].includes(Object.getPrototypeOf(o));
const coordinate=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=16384;
const footprint=u=>{
 const boxes=data(u,'boxes');if(!arr(boxes)||!boxes.length||boxes.length>64)return null;
 const out=[];for(const b of boxes){
  const [x,y,w,h]=['x','y','w','h'].map(k=>data(b,k));
  if(!plain(b)||![x,y,w,h,x+w,y+h].every(coordinate)||w<=0||h<=0)return null;
  out.push([x,y,x+w,y+h]);
 }return out;
};
const supported=o=>!Object.hasOwn(o,'noOverlay')||data(o,'noOverlay')===false||data(o,'noOverlay')===undefined&&!!Object.getOwnPropertyDescriptor(o,'noOverlay')&&Object.hasOwn(Object.getOwnPropertyDescriptor(o,'noOverlay'),'value');
const geometry=u=>!!footprint(u)&&supported(u)&&u.boxes.every(supported);
// Physical uniqueness is independent of the recognized text. Intersecting
// semantic groups are still held: existing reading proof is not paint proof.
function footprintCollisions(units){
 const boxes=units.flatMap((u,n)=>(footprint(u)??[]).map(b=>({n,b}))).sort((a,b)=>a.b[0]-b.b[0]||a.b[2]-b.b[2]);
 const overlap=new Set(),active=[];let comparisons=0;
 for(const row of boxes){
  for(let i=active.length-1;i>=0;i--)if(active[i].b[2]<=row.b[0])active.splice(i,1);
  for(const other of active){
   if(++comparisons>200000)return new Set(boxes.map(x=>x.n)); // bounded ambiguity: hold, not accept.
   if(other.n!==row.n&&Math.min(other.b[3],row.b[3])>Math.max(other.b[1],row.b[1])){overlap.add(other.n);overlap.add(row.n);}
  }
  active.push(row);
 }return overlap;
}
const sourceStage=s=>['source-unknown','foreign-output-row'].includes(s);
const targetStage=s=>['missing-target','unresolved-target','unchanged-needs-role-review','target-needs-role-review','quality-screen'].includes(s);
const eligible=(row,u,t)=>row.state==='reading-screen-clear'&&geometry(u)&&typeof t==='string'&&u.text!==t&&admitsDomainSentence(u.text,t)&&printedNumericInvariant(u.text,t).exact;
const revisionStamp=a=>JSON.stringify(a,(_k,v)=>v instanceof Map?{map:[...v]}:v instanceof Set?{set:[...v]}:v);
const outputStamp=s=>s?JSON.stringify([s.lines,s.result,s.unresolved]):null;
const primaryReportGuards=new WeakMap();
export async function buildResidualAssociationQueue({doc,sections,revision,readRevision,current,maintenance=false}={}){
 try{
  if(!hash(doc?.fileDigest)||!arr(doc.sections)||doc.sections.length>400||!arr(sections)||sections.length>400||!arr(revision)||typeof current!=='function'||typeof readRevision!=='function'||current()!==true)return null;
  const snapshot=doc.sections.slice(),resultRefs=sections.slice(),rev=revision.slice(),revStamp=revisionStamp(revision),edition=doc.fileDigest,whole=captureDocumentSourceContext(doc);
  if(!whole||snapshot.reduce((n,s)=>n+s.units.length,0)>25000||resultRefs.reduce((n,s)=>n+Math.max(s?.lines?.length??0,s?.result?.length??0),0)>25000)return null;
  const stamps=resultRefs.map(outputStamp),tokens=snapshot.map(s=>captureImageCoverageContext(doc,s.p,revision,whole));
  if(tokens.some(t=>!t))return null;
  const revisionCurrent=()=>{const now=readRevision();return arr(now)&&now.length===rev.length&&now.every((v,i)=>v===rev[i])&&revisionStamp(now)===revStamp;};
  const live=()=>current()===true&&doc.fileDigest===edition&&revisionCurrent()&&arr(revision)&&revisionStamp(revision)===revStamp&&arr(sections)&&sections.length===resultRefs.length&&resultRefs.every((s,i)=>sections[i]===s&&outputStamp(s)===stamps[i])&&snapshot.length===doc.sections.length&&snapshot.every((s,i)=>doc.sections[i]===s)&&(!tokens.length||pageSourceContextCurrent(tokens[0],doc,1,revision));
  const rows=[],batches=[],primaryCurrent=[],revisionSHA=await sha(revStamp);
  if(!live())return null;
  for(const [i,native] of snapshot.entries()){
   const result=resultRefs[i],coverage=pageCoverage(doc,i,result,{maintenance});
   if(!coverage)return null;
   const units=native.units,lines=units.map(u=>u.text),pageSHA=await sha(JSON.stringify(nativeSourceGraph(native)));
   const reviewed=await reviewedPdfCompleteGroups(edition,i+1,units);
   if(!live())return null;
   const groupMap=new Map(),overlap=footprintCollisions(units);
   const addGroup=indices=>{
    const normalized=indices.slice().sort((a,b)=>a-b),key=JSON.stringify(normalized);
    for(const n of normalized){const previous=groupMap.get(n);if(previous&&previous.key!==key){for(const j of [...normalized,...previous.indices])overlap.add(j);}else groupMap.set(n,{indices:normalized,key});}
   };
   for(const g of reviewed)addGroup(g.indices);
   const primary=primaryNativeGroupAssociations({doc,native,result,coverage,overlap,eligible,footprint});primaryCurrent.push(primary.current);
   for(const ordinals of primary.memberships)addGroup(ordinals);
   for(const row of coverage.rows)if(row.sourceGroupMemberOrdinals)addGroup(row.sourceGroupMemberOrdinals);
   const approved=new Map();
   for(const {matched:g} of reviewed)if(g&&g.every(x=>coverage.rows[x.index]&&eligible(coverage.rows[x.index],units[x.index],result?.result?.[x.index])&&result.result[x.index]===x.target))for(const x of g)approved.set(x.index,'exact-reviewed-complete-group');
   for(const g of primary.accepted)if(g.current())for(const n of g.ordinals)approved.set(n,'exact-primary-native-group-reproof');
   const pageRows=[];
   for(const row of coverage.rows){
    const n=row.ordinal,u=units[n],t=result?.result?.[n],bound=!!u&&result?.lines?.[n]===u.text&&!sourceStage(row.state),member=groupMap.get(n)?.indices??[n];
    let authority=null;
    if(bound&&eligible(row,u,t)&&!overlap.has(n)){
     if(approved.has(n))authority=approved.get(n);
     else if(member.length===1&&readApprovedDomainRelation(u.text,lines,{documentDigest:edition,sourcePage:i+1,nativeAdjacentPageLines:{prev:snapshot[i-1]?{page:i,lines:snapshot[i-1].units.map(x=>x.text)}:null,next:snapshot[i+1]?{page:i+2,lines:snapshot[i+1].units.map(x=>x.text)}:null}})===t)authority='exact-approved-contextual-reproof';
    }
    const sourceSHA=u?await sha(u.text):null,targetSHA=typeof t==='string'?await sha(t):null;
    const anchorSHA=u&&geometry(u)?await sha(JSON.stringify([edition,i+1,n,pageSHA,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])])):null;
    const groupSHA=await sha(JSON.stringify([edition,i+1,pageSHA,member]));
    const stage=!bound?'source':!anchorSHA||overlap.has(n)?'explicit-hold':targetStage(row.state)?'semantic':row.state==='exact-printed-literal'?'explicit-hold':authority?'physical':'semantic';
    pageRows.push({edition,page:i+1,ordinal:n,sourceSHA,targetSHA,anchorSHA,groupSHA,member,stage,screen:row.state,placement:row.placement,authority,route:stage==='source'?'source-reproof':!anchorSHA?'unsupported-native-footprint':overlap.has(n)?'physical-identity-collision':stage==='physical'?'verify-preview-save-reopen':stage==='explicit-hold'?'protected-literal-no-association':'contextual-review'});
   }
   // A partial or conflicting group cannot enter a batch even when one
   // member is independently readable. One batch retains every occurrence.
   const indexed=new Map(pageRows.map(r=>[r.ordinal,r]));
   const emitted=new Set();
   for(const r of pageRows){
    if(emitted.has(r.groupSHA))continue;emitted.add(r.groupSHA);
    const members=r.member.map(n=>indexed.get(n));
    const complete=members.every(x=>x&&x.authority&&x.anchorSHA&&x.sourceSHA&&x.targetSHA&&!overlap.has(x.ordinal)&&x.groupSHA===r.groupSHA);
    if(complete)batches.push({groupSHA:r.groupSHA,edition,page:i+1,revisionSHA,members:members.map(x=>({ordinal:x.ordinal,sourceSHA:x.sourceSHA,targetSHA:x.targetSHA,anchorSHA:x.anchorSHA,authority:x.authority}))});
    else for(const x of members)if(x&&x.authority||x&&r.member.length>1&&x.stage!=='source'&&x.route!=='physical-identity-collision'&&x.route!=='unsupported-native-footprint'){x.authority=null;x.stage='explicit-hold';x.route='complete-group-reproof';}
   }
   rows.push(...pageRows.map(({member,...r})=>({...r,actionState:r.stage==='physical'?'reproof-complete-physical-pending':r.stage==='source'?'source-reproof-pending':r.stage==='semantic'?'contextual-review-pending':'explicitly-held'})));
   if(!live())return null;
  }
  // Extra output pages remain explicit source unknown, never silently lost.
  for(let i=snapshot.length;i<resultRefs.length;i++)for(let n=0;n<Math.max(resultRefs[i]?.lines?.length??0,resultRefs[i]?.result?.length??0);n++)rows.push({edition,page:i+1,ordinal:n,sourceSHA:null,targetSHA:null,anchorSHA:null,groupSHA:null,stage:'source',screen:'foreign-output-row',placement:'not-assessed',authority:null,route:'source-reproof',actionState:'source-reproof-pending'});
  if(!live()||primaryCurrent.some(current=>!current()))return null;
  const counts={};for(const r of rows)counts[r.stage]=(counts[r.stage]??0)+1;
  const report={edition,revisionSHA,counts,rows,batches,physicalOwnerProven:false,activeApproval:false,automaticStore:false,paintAuthority:false,visualAccepted:false};
  primaryReportGuards.set(report,()=>primaryCurrent.every(current=>current()));return report;
 }catch{return null;}
}


// Post-upload/Save reporting coordinator. The semantic ledger depends on
// exact current source, target, placement draft, revision and selection,
// not on whether a later Save receipt exists. Current Save metadata is
// independently verified on publication and never cached as semantic proof.
function placementSnapshot(doc){
 try{
  if(!arr(doc?.sections))return null;
  const rows=doc.sections.map(page=>{if(!arr(page.units))throw Error();return page.units.map(unit=>{
   const d=Object.getOwnPropertyDescriptor(unit,'tr');
   if(!d){if('tr' in unit)throw Error();return undefined;}
   if(!Object.hasOwn(d,'value')||!(d.value===undefined||d.value===null||typeof d.value==='string'))throw Error();
   return d.value;
  });});
  return rows;
 }catch{return null;}
}
const placementCurrent=(before,doc)=>{
 const after=placementSnapshot(doc);return !!after&&before.length===after.length&&before.every((page,i)=>page.length===after[i].length&&page.every((v,j)=>v===after[i][j]));
};
const freezeReport=value=>{if(value&&typeof value==='object'){for(const child of Object.values(value))freezeReport(child);Object.freeze(value);}return value;};
export function createResidualAssociationAudit(){
 const records=new WeakMap();
 return function request({job,read,readOutput,current,publish}={}){
  if(!job||typeof read!=='function'||typeof current!=='function'||typeof publish!=='function'||readOutput!==undefined&&typeof readOutput!=='function')return;
  let state,stamp;try{state=read();if(!Number.isSafeInteger(state.selectionEpoch)||state.selectionEpoch<0){publish(null);return;}stamp=revisionStamp(state.revision);}catch{publish(null);return;}
  const valid=(r,v)=>{try{v??=read();return records.get(job)===r&&current()===true&&v.doc===r.doc&&v.selectionEpoch===r.selectionEpoch&&v.maintenance===r.maintenance&&(!r.reportGuard||r.reportGuard())&&revisionStamp(v.revision)===r.stamp&&outputCoverageCurrent(r.context,v.doc,v.sections,v.images,v.revision)&&placementCurrent(r.placements,v.doc);}catch{return false;}};
  const outputReport=r=>{
   try{
    if(!r.report||!valid(r))return null;
    // The app supplies its independently guarded output receipt only now,
    // not on every intermediate semantic-row/hash freshness check.
    const v=read(),output=readOutput?readOutput():v.output;
    const epoch=data(output,'selectionEpoch'),overflow=data(output,'overflow'),layoutRows=data(output,'layoutRows');
    if(!valid(r))return null;
    return Object.freeze({...r.report,selectionEpoch:r.selectionEpoch,actualOutput:epoch===r.selectionEpoch&&[overflow,layoutRows].every(n=>Number.isSafeInteger(n)&&n>=0)?Object.freeze({overflow,layoutRows}):null});
   }catch{return null;}
  };
  const old=records.get(job);
  if(old&&valid(old,state)){
   if(old.report){const report=outputReport(old);publish(report);return Promise.resolve(report);}
   publish(null);return old.promise;
  }
  const context=captureOutputCoverageContext(state.doc,state.sections,state.images,state.revision),placements=placementSnapshot(state.doc);
  if(!context||!placements){publish(null);return;}
  const record={doc:state.doc,selectionEpoch:state.selectionEpoch,maintenance:state.maintenance,context,placements,stamp,report:null,promise:null};
  records.set(job,record);publish(null);
  const live=()=>records.get(job)===record&&valid(record);
  record.promise=buildResidualAssociationQueue({doc:state.doc,sections:state.sections,revision:state.revision,readRevision:()=>read().revision,current:live,maintenance:state.maintenance}).then(report=>{
   if(!live())return null;
   record.reportGuard=report?primaryReportGuards.get(report):null;
   if(!live())return null;
   record.report=report?freezeReport(report):null;
   const latest=outputReport(record);publish(latest);return latest;
  });
  return record.promise;
 };
}

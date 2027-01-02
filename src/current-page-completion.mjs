import {hasTranslationAssociationPageReceipt} from './translation-time-association.mjs';
import {readAcceptedPageAssociation} from './reviewed-accepted-page-associations.mjs';
import {readNativeRunInCelsiusPhysicalRows,readNativeRunInCelsiusPhysicalGroup} from './native-run-in-celsius-source.mjs';
// One page's actual in-product source/read/association/Preview evidence.
// Output is diagnostic state only, never translation, placement or storage authority.
import {boundedSourceSHA256 as sha,exactSourceSHA256} from './bounded-source-sha.mjs';
import {previewRepairVisualFigure} from './pdf-preview-scope.mjs';
import {atomicPrimaryHostRasterEvidence} from './pdf-native-atomic-primary-wire.mjs';
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const han=/\p{Script=Han}/u;
const order=[ 'source-held','translation-held','association-held','placement-held','verified-preview' ];
const nextAction=state=>({ 'source-held':'reprove-current-owner','translation-held':'whole-reading-required','association-held':'reprove-current-association','placement-held':'await-current-placement-proof','verified-preview':'none','protected-literal':'preserve-original' })[state];
const validPlacement=r=>r?.previewOnly===true&&r.saveVerified===false&&hex(r.geometrySha)&&hex(r.beforeRegionSha)&&hex(r.afterRegionSha)&&r.beforeRegionSha!==r.afterRegionSha&&Number.isSafeInteger(r.changedPixels)&&r.changedPixels>0;
function matchingPlacement(receipt,edition,page,kind,members,sourceSHA,targetSHA,recovered=null){
 try{
  if(receipt?.edition!==edition||receipt.page!==page)return false;
  const group=kind==='whole',expected=group?'adaptive-reviewed-paragraph-preview-placement-v1':'adaptive-owner-preview-placement-v1';
  if(receipt.schema!==expected)return false;
  const rows=group?receipt.groups:receipt.rows;if(!Array.isArray(rows))return false;
  const found=rows.filter(r=>group?eq(r.members,members):members.length===1&&r.ordinal===members[0]);
  return found.length===1&&validPlacement(found[0])&&(group?found[0].kind==='adaptive-reviewed-paragraph-region'&&found[0].sourceSHA===sourceSHA&&found[0].targetSHA===targetSHA&&(recovered?recovered.current()&&found[0].role===recovered.role&&found[0].anchorSha===recovered.anchorSHA:found[0].role!=='native-run-in-celsius-complete-source'):
   found[0].kind==='adaptive-owner-region'&&hex(found[0].anchorSha)&&found[0].sourceSha===sourceSHA&&found[0].targetSha===targetSHA&&(recovered?recovered.current()&&found[0].sourceRole===recovered.role&&found[0].anchorSha===recovered.anchorSHA:!found[0].sourceRole));
 }catch{return false;}
}
function prepareCurrentNativePageObservation({doc,entry,page,current}={}){
 try{
  const edition=doc?.fileDigest,section=doc?.sections?.[page-1],units=section?.units;
  if(!hex(edition)||!section||section.p!==page||!Array.isArray(units)||!units.length||!entry||!Array.isArray(entry.lines)||!Array.isArray(entry.result)||entry.lines.length!==units.length||entry.result.length!==units.length||typeof current!=='function')return null;
  const refs=units.slice(),lines=entry.lines,targets=entry.result,old=JSON.stringify([lines,targets,entry.unresolved]),sources=refs.map(u=>u.text),originals=refs.map(u=>u.orig);
  const stable=()=>doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&units.length===refs.length&&units.every((u,k)=>u===refs[k]&&u.text===sources[k]&&u.orig===originals[k]&&entry.lines[k]===sources[k])&&entry.lines===lines&&entry.result===targets&&JSON.stringify([lines,targets,entry.unresolved])===old;
  let valid=true;const live=()=>{try{return valid=valid&&stable()&&current()===true&&stable();}catch{return valid=false;}};if(!live())return null;
  const finish=(coverage,association,paragraphs,placement)=>{
  if(!live()||!Array.isArray(coverage?.rows)||coverage.rows.length!==units.length||!coverage.rows.every((r,i)=>r.ordinal===i&&r.page===page))return null;
  const assoc=association?.edition===edition&&association.page===page&&Array.isArray(association.rows)&&association.rows.length===units.length?association:null;
  const native=coverage.rows.map((r,i)=>{const sourceSHA=sha(sources[i]),declared=r.nativeSourceItems;
   const recovered=declared?.role==='native-run-in-celsius-complete-source'?readNativeRunInCelsiusPhysicalRows(section,i):null;
   const owned=originals[i]===sources[i]&&declared?.sourceSHA===sourceSHA&&(declared.role==='native-extraction-source-items-only'||recovered?.current()&&recovered.sourceSHA===sourceSHA&&declared.anchorSHA===recovered.anchorSHA&&declared.sourceOnly===true&&declared.paintAuthority===false);
   return {r,sourceSHA,targetSHA:sha(targets[i]),owned,recovered:owned?recovered:null};});
  const grouped=new Map(),groups=[];
  for(const observed of Array.isArray(paragraphs)?paragraphs:[]){
   if(observed?.status!=='whole-reading-screened'||typeof observed.source!=='string'||typeof observed.target!=='string'||observed.target===observed.source||!han.test(observed.target)||!Array.isArray(observed.members)||!observed.members.length||observed.members.some(m=>m.page!==page))continue;
   const members=observed.members.map(m=>m.ordinal-1),sourceSHA=sha(observed.source),targetSHA=sha(observed.target);
   if(!hex(sourceSHA)||!hex(targetSHA)||members.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=units.length||i&&n<=members[i-1])||members.map(n=>sources[n]).join(' ')!==observed.source )continue;
   if(members.some(n=>grouped.has(n)))return null;
   const groupAssoc=assoc?.whole?.filter(g=>g.state==='approved-current-whole-reading'&&g.sourceSHA===sourceSHA&&g.targetSHA===targetSHA&&eq(g.members,members.map(n=>({ordinal:n,sourceSHA:native[n].sourceSHA}))));
   const owned=members.every(n=>native[n].owned&&targets[n]===sources[n]&&entry.unresolved?.[n]===true);
   const associationState=owned&&groupAssoc?.length===1?'verified-current':'held',placementState=owned&&matchingPlacement(placement?.group,edition,page,'whole',members,sourceSHA,targetSHA)?'verified-preview':'held';
   const readingState=owned?'whole-reading-screened':'held',state=!owned?'source-held':associationState!=='verified-current'?'association-held':placementState==='verified-preview'?'verified-preview':'placement-held';
   const row={kind:'whole',members,sourceSHA,targetSHA,readingState,associationState,placementState,state,nextAction:nextAction(state)};
   for(const n of members)grouped.set(n,row);groups.push(row);
  }
  for(const [i,{r,sourceSHA,targetSHA,owned,recovered}] of native.entries()){
   if(grouped.has(i))continue;
   const literal=owned&&r.state==='exact-printed-literal'&&sources[i]===targets[i]&&!entry.unresolved?.[i];
   const exactRecoveredGroup=recovered&&readNativeRunInCelsiusPhysicalGroup(section,i);
   const recoveredPlaced=exactRecoveredGroup?.current()&&exactRecoveredGroup.members.every(n=>native[n].owned&&native[n].recovered?.current()&&native[n].r.state==='reading-screen-clear'&&!entry.unresolved?.[n]&&han.test(targets[n]??'')&&targets[n]!==sources[n])&&matchingPlacement(placement?.group,edition,page,'whole',exactRecoveredGroup.members,exactRecoveredGroup.sourceSHA,sha(exactRecoveredGroup.members.map(n=>targets[n]).join(' ')),exactRecoveredGroup);
   const wholePending=!recoveredPlaced&&((r.sourceSemanticGroupMembers??[]).length>1&&r.sourceSemanticGroupReading!=='whole-reading-screened'||(r.sourceGroupMemberOrdinals??[]).length>1&&r.sourceGroupReading!=='whole-reading-screened');
   const translated=r.state==='reading-screen-clear'&&!entry.unresolved?.[i]&&!wholePending&&han.test(targets[i]??'')&&sourceSHA!==targetSHA;
   const a=assoc?.rows[i],associated=a?.ordinal===i&&a.sourceSHA===sourceSHA&&a.targetSHA===targetSHA&&(['verified-current-relation','existing-reviewed-context'].includes(a.state)||a.state==='existing-reviewed-seed-context'&&!!a.reviewedContext);
   // Restored current archived readings do not run the fresh translation
   // sealer. The already accepted exact source-origin association is still
   // independently observable on a genuinely current native-owned row.
   // This is read-only evidence: no new receipt, placement or Store. An
   // explicit missing/held/malformed live row is not superseded.
   const archived=association===null&&!hasTranslationAssociationPageReceipt(entry)&&owned&&translated?readAcceptedPageAssociation({edition,page,kind:'body',source:sources[i]}):null;
   const acceptedArchived=archived?.sourceSHA===sourceSHA&&archived?.targetSHA===targetSHA&&archived?.translation===targets[i]&&archived?.edition===edition&&archived?.page===page;
   const readingState=owned&&(literal||translated)?literal?'protected-literal':'reading-screen-clear':'held',associationState=owned&&translated&&(associated||acceptedArchived)?'verified-current':'held',
    placementState=owned&&translated&&(matchingPlacement(placement?.ordinary,edition,page,'row',[i],sourceSHA,targetSHA,recovered)||recoveredPlaced)?'verified-preview':'held';
   const state=!owned||!hex(sourceSHA)||!hex(targetSHA)?'source-held':literal?'protected-literal':!translated?'translation-held':associationState!=='verified-current'?'association-held':placementState==='verified-preview'?'verified-preview':'placement-held';
   groups.push({kind:'row',members:[i],sourceSHA,targetSHA,readingState,associationState,placementState,state,nextAction:nextAction(state)});
  }
  groups.sort((a,b)=>a.members[0]-b.members[0]);if(!live())return null;
  const unknownNative=!coverage.nativeItemScope||coverage.nativeItemScope.unboundItemCount!==0;
  const pending=groups.filter(g=>g.state!=='verified-preview'&&g.state!=='protected-literal');
  const state=unknownNative?'source-held':pending.length?order.find(x=>pending.some(g=>g.state===x)):'native-reading-and-preview-proof-observed';
  return {schema:'current-native-page-completion-v1',edition,page,state,groups,graphicAcceptance:'unknown',saveVerified:false,automaticPromotion:false};
  };
  return Object.freeze({live,finish});
 }catch{return null;}
}
export function observeCurrentNativePage(args={}){
 try{const p=prepareCurrentNativePageObservation(args);if(!p)return null;return p.finish(args.readCoverage(),args.readAssociation(),args.readParagraphs(),args.readPlacement());}catch{return null;}
}
// Interactive read-only completion observation only. Preserve the exact
// source/target/placement evaluation and bracket every real task yield or
// async callback by the same sticky private live source/frame identity.
export async function observeCurrentNativePageYielding(args={},checkpoint){
 try{
  const p=prepareCurrentNativePageObservation(args);if(!p||typeof checkpoint!=='function')return null;
  const values=[], note=phase=>{try{args.onPhase?.(phase);}catch{/* informational only */}};
  for(const [phase,read] of [['coverage',args.readCoverage],['association',args.readAssociation],['paragraphs',args.readParagraphs],['placement',args.readPlacement]]){
   if(typeof read!=='function'||!p.live()||await checkpoint(true)!==true||!p.live())return null;
   note(phase+'-entered');const value=await read(p.live,checkpoint);if(!p.live())return null;note(phase+'-returned');if(phase==='coverage'&&value===null)return null;values.push(value);
  }
  if(await checkpoint(true)!==true||!p.live())return null;
  note('finish-entered');const result=p.finish(...values);if(p.live())note('finish-returned');return result;
 }catch{return null;}
}

// A real strict atomic carrier already passed independent source, target and
// mounted region proof. The legacy passive adaptive audit cannot read that
// carrier and must not repeat it during the next user action. This merely
// omits duplicate informational work; it grants neither complete-page nor
// Save quality or source/paint authority to any other visible owner.
export function redundantMountedAtomicAudit({pdf,page,current}={}){
 try{
  if(pdf?.direct!==true||pdf.nativeRegion?.page!==page||typeof current!=='function'||current()!==true||!Array.isArray(pdf.layout)||!Array.isArray(pdf.nativeRegion.placements))return false;
  const diag=pdf.layout.filter(r=>r.page===page&&r.kind==='native-atomic-primary-boundary'),rows=pdf.layout.filter(r=>r.page===page&&r.kind==='native-searchable-atomic-primary'&&r.state==='adjusted');
  if(diag.length!==1||rows.length<2||rows.length>4)return false;
  const d=diag[0],raster=atomicPrimaryHostRasterEvidence(d.rasterEvidence);
  if(d.stage!=='atomic-primary-host-proved'||d.hostStage!=='host-proved'||d.workerStage!=='worker-receipt-verified'||d.fallback===true||d.members!==rows.length||!raster||raster.length!==2||!raster.every((r,i)=>r.defaultCandidate.shared===0&&(r.defaultCandidate.state==='pass'&&r.defaultCandidate.outside===0||r.sourceRemoval?.unexplainedExterior===0&&r.defaultCandidate.outside===r.sourceRemoval.fringe.reduce((a,b)=>a+b,0)&&(i===0||r.defaultCandidate.outside===0))))return false;
  const matched=new Set();let scopes=0;
  for(const r of rows){
   if(r.previewOnly===true||!Number.isSafeInteger(r.physicalMasks)||r.physicalMasks<1||r.physicalMasks>3)return false;
   const owners=pdf.nativeRegion.placements.filter(p=>p.source===r.source&&p.translation===r.translation&&p.previewOnly!==true&&p.saveVerified!==false&&Array.isArray(p.boxes)&&p.boxes.length===r.physicalMasks&&Number.isSafeInteger(p.rowId));
   if(owners.length!==1||matched.has(owners[0].rowId))return false;matched.add(owners[0].rowId);scopes+=r.physicalMasks;
  }
  return scopes===d.scopes&&current()===true;
 }catch{return false;}
}
// A changed source/target/figure/cover is a distinct retry input. Merely
// reopening the same held frame, cloning a cover or rerendering the same
// candidate never authorizes another automatic request.
const refreshes=new WeakMap();
function scope(job,page,cover,figureRevision){
 try{
  const doc=job.doc,body=job.sections[page-1],figure=previewRepairVisualFigure(job,page,figureRevision);
  if(!body||body.lines?.length!==body.result?.length||doc.sections[page-1]?.p!==page)return null;
  const coverRows=cover?.rows??[];
  if(!Array.isArray(coverRows))return null;
  const compact=value=>exactSourceSHA256(JSON.stringify(value));
  const content=compact([body.lines,body.result,body.unresolved,figure]),coverStamp=compact(coverRows.map(r=>[r.ordinal,r.source,r.target,r.group?.role??null,r.group?.ordinals??null]));
  if(!hex(content)||!hex(coverStamp))return null;const stamp=sha(JSON.stringify([content,coverStamp]));
  return hex(stamp)?{doc,stamp,content,hasCover:coverRows.length>0}:null;
 }catch{return null;}
}
export function noteCurrentPreviewAttempt(job,page,cover,figureRevision){
 const q=scope(job,page,cover,figureRevision);if(!q)return false;
 let map=refreshes.get(job);if(!map){map=new Map();refreshes.set(job,map);}
 let row=map.get(page);if(!row||row.doc!==q.doc){row={doc:q.doc,last:q.stamp,content:q.content,seen:new Set([q.stamp])};map.set(page,row);}
 else{row.last=q.stamp;row.content=q.content;row.seen.add(q.stamp);}
 return true;
}
export function claimChangedPreviewRepair(job,page,cover,current,figureRevision){
 const q=scope(job,page,cover,figureRevision),row=refreshes.get(job)?.get(page);
 if(!q||!row||row.doc!==q.doc||row.last===q.stamp||row.seen.has(q.stamp)||!q.hasCover&&q.content===row.content||typeof current!=='function')return false;
 try{if(current()!==true)return false;const fresh=scope(job,page,cover,figureRevision);if(fresh?.doc!==q.doc||fresh.stamp!==q.stamp)return false;}catch{return false;}
 row.seen.add(q.stamp);row.last=q.stamp;row.content=q.content;return true;
}


// Only a genuinely current approved renderer cover whose complete source
// and target match the observed owner may enter the detached queue. A
// still-held association never gets promoted by the physical observation.
export function hasCurrentPlacementWork(report,cover){
 try{return Array.isArray(cover?.rows)&&cover.rows.length>0&&cover.current()===true&&Array.isArray(report?.groups)&&cover.rows.some(r=>{
  const members=r.group?.ordinals??[r.ordinal],sourceSHA=sha(r.source),targetSHA=sha(r.target);
  return report.groups.some(g=>g.placementState==='held'&&['reading-screen-clear','whole-reading-screened'].includes(g.readingState)&&eq(g.members,members)&&g.sourceSHA===sourceSHA&&g.targetSHA===targetSHA);
 })&&cover.current()===true;}catch{return false;}
}
export function claimBackgroundPlacementAttempt(job,page,cover,current){
 const q=scope(job,page,cover);if(!q?.hasCover||typeof current!=='function')return false;
 const old=refreshes.get(job)?.get(page);if(old&&old.doc===q.doc)return claimChangedPreviewRepair(job,page,cover,current);
 try{if(current()!==true)return false;const again=scope(job,page,cover);if(again?.doc!==q.doc||again.stamp!==q.stamp)return false;}catch{return false;}
 if(!noteCurrentPreviewAttempt(job,page,cover))return false;
 return true;
}


// The mounted informational audit must not compete with an active reading
// or figure job. One current token is replaced by a newer mounted frame;
// drain only on the existing lifecycle settle hook, never poll.
export function createMountedCompletionAuditQueue(){
 let pending=null;
 return Object.freeze({
  retain(live,run){if(typeof live!=='function'||typeof run!=='function')return false;pending={live,run};return true;},
  drain(idle){if(!pending||idle!==true)return false;const item=pending;pending=null;try{if(item.live()!==true)return false;void Promise.resolve(item.run()).catch(()=>{});return true;}catch{return false;}}
 });
}

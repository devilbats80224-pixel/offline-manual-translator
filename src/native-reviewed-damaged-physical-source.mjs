// Current reviewed damaged singleton source -> independent native geometry
// witness. This does not make an omission, a painted target, or a Save result.
// No raw/target/geometry caller substitution or per-manual physical pin is
// admitted. Existing numeric omission, hidden source, style, fit and pixel
// preservation must still be proved separately.
import {readNativeMainBodyProjection} from './native-main-body-projection.mjs';
import {nativeItemOwnershipForDocument,nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {recoverNativeDamagedLigatureSource} from './native-damaged-ligature-source.mjs';
import {reviewedLogicalRoleGeometryCensus} from './native-logical-role-clip-geometry.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {denseOwnDataArray} from './source-graphic-inventory.mjs';
const exactArray=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&denseOwnDataArray(a)&&Reflect.ownKeys(a).length===a.length+1;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
import {reviewedFixedBytes as plainBytes,copyReviewedFixedBytes,equalReviewedFixedBytes as equalBytes} from './native-reviewed-fixed-bytes.mjs';
const MAX_SOURCE=16*1024*1024,intents=new WeakMap(),proofs=new WeakMap();
const pageSHA=s=>sha(JSON.stringify(s.units.map(u=>[u.text,u.boxes.map(b=>[b.x,b.y,b.w,b.h].map(n=>Math.round(n*1000))),u.boxes.map(b=>b.noOverlay===true)])));
const exactBoxes=u=>u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true]);
export function captureNativeReviewedDamagedPhysicalIntent({doc,body,view,ordinals,current=()=>false,onHold}={}){
 const hold=(stage,ordinal)=>{try{onHold?.(stage,ordinal);}catch{}return null;};
 try{
  if(typeof current!=='function'||current()!==true||readNativeMainBodyProjection(view,doc,body)!==view||!exactArray(ordinals)||!ordinals.length||ordinals.length>4||
    ordinals.some((n,i)=>!Number.isSafeInteger(n)||n<0||i&&n<=ordinals[i-1])||!view.splitGroups?.length||!/^[a-f0-9]{64}$/u.test(doc.fileDigest))return hold('intent-input');
  const pages=doc.sections.filter(s=>s.label===body.label);if(pages.length!==1)return hold('intent-page');
  const section=pages[0],page=section.p,units=section.units,sourceSha=doc.fileDigest,capturedPageSHA=pageSHA(section),owners=nativeItemOwnershipForDocument(doc,page);
  if(!owners||!capturedPageSHA||doc.sections[page-1]!==section||section.view.rotation!==0)return hold('intent-owner-page');
  const rows=[],used=new Set();
  for(const i of ordinals){
   const matches=view.splitGroups.filter(g=>g.members.length===1&&g.members[0].page===page&&g.members[0].ordinal===i+1);
   if(matches.length!==1)return hold('intent-group',i);const g=matches[0],m=g.members[0],u=units[i],owner=owners.rows[i],target=view.result[i];
   if(!u||u.tr||u.orig!==u.text||!u.orig.includes('�')||body.lines[i]!==u.orig||body.result[i]!==u.orig||body.unresolved?.[i]!==true||
    owner?.role!=='native-extraction-source-items-only'||owner.sourceSHA!==m.originalSourceSHA||sha(u.orig)!==m.originalSourceSHA||g.sourceSHA!==m.logicalSourceSHA||sha(target)!==g.targetSHA||
    owner.indices.some(n=>used.has(n))||!owner.indices.length||!u.boxes.length||u.boxes.length>20||u.boxes.some(b=>b.noOverlay!==false))return hold('intent-raw-owner',i);
   for(const n of owner.indices)used.add(n);
   rows.push({ordinal:i,u,ownerStamp:JSON.stringify(owner),originalSourceSHA:m.originalSourceSHA,logicalSourceSHA:m.logicalSourceSHA,targetSHA:g.targetSHA,target,geometrySHA:owner.geometrySHA,rawIndices:owner.indices.slice(),boxes:exactBoxes(u)});
  }
  const selected=ordinals.slice();let valid=true;const live=()=>{if(!valid)return false;try{
   const now=nativeItemOwnershipForDocument(doc,page);
   return valid=current()===true&&readNativeMainBodyProjection(view,doc,body)===view&&doc.fileDigest===sourceSha&&doc.sections[page-1]===section&&section.units===units&&section.view.rotation===0&&pageSHA(section)===capturedPageSHA&&
    exactArray(ordinals)&&same(ordinals,selected)&&!!now&&rows.every(r=>units[r.ordinal]===r.u&&JSON.stringify(now.rows[r.ordinal])===r.ownerStamp&&same(exactBoxes(r.u),r.boxes)&&sha(view.result[r.ordinal])===r.targetSHA&&body.result[r.ordinal]===r.u.orig&&body.unresolved[r.ordinal]===true&&!r.u.tr);
  }catch{return valid=false;}};
  if(!live())return hold('intent-current');
  const token=Object.freeze({sourceSha,page,ordinals:Object.freeze(selected),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});intents.set(token,{doc,body,view,rows,capturedPageSHA,live,hostCurrent:current});return token;
 }catch{return hold('intent-exception');}
}
export async function prepareNativeReviewedDamagedPhysicalSource({intent,source,open,OPS,current=()=>false,onHold}={}){
 let task;
 const hold=(stage,ordinal)=>{try{onHold?.(stage,ordinal);}catch{}return null;};
 try{
  const r=intents.get(intent);if(!r||typeof current!=='function'||typeof open!=='function'||!OPS||!plainBytes(source)||!source.length||source.length>MAX_SOURCE)return hold('source-input');
  const sealed=copyReviewedFixedBytes(source),sameHost=r.hostCurrent===current;let valid=true;
  // Both policies remain represented. Only private literal callback
  // identity can avoid invoking the very same host policy twice at a
  // single checkpoint. Each independent native/source fence still runs.
  const live=()=>{if(!valid)return false;try{return valid=equalBytes(source,sealed)&&(sameHost||current()===true&&equalBytes(source,sealed))&&r.live()&&equalBytes(source,sealed);}catch{return valid=false;}};
  if(!live())return hold('source-input');
  if(!live()||await hash(sealed)!==intent.sourceSha||!live())return hold('source-seal');
  task=open(sealed.slice(),{disableFontFace:true,fontExtraProperties:true});const pdf=await task.promise;if(!live()||pdf.numPages!==r.doc.sections.length||pdf.numPages>24)return hold('source-document');
  const page=await pdf.getPage(intent.page);if(!live()||page.rotate!==0)return hold('source-page');
  const list=await page.getOperatorList();if(!live()||list.fnArray.length>6000)return hold('source-operators');
  const raw=await page.getTextContent();if(!live()||raw.items.length>1500)return hold('source-raw-items');
  const annotations=await page.getAnnotations({intent:'any'});if(!live()||!Array.isArray(annotations)||annotations.length)return hold('source-annotations');
  const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:intent.page,OPS});if(!live()||pageSHA(section)!==r.capturedPageSHA)return hold('source-page-identity');
  const owners=nativeItemOwnershipForPage(section)?.rows;if(!owners)return hold('source-owner-page');
  const targets=[],selectedOperators=new Set();
  for(const prior of r.rows){
   const u=section.units[prior.ordinal],o=owners[prior.ordinal];
   if(!u||o?.role!=='native-extraction-source-items-only'||u.orig!==u.text||sha(u.orig)!==prior.originalSourceSHA||o.geometrySHA!==prior.geometrySHA||!same(o.indices,prior.rawIndices)||!same(exactBoxes(u),prior.boxes))return hold('source-owner',prior.ordinal);
   const recovered=recoverNativeDamagedLigatureSource({section,unit:u,raw,list,OPS,resolveFont:id=>page.commonObjs.get(id),resolvePath:(f,c)=>page.commonObjs.get(f.loadedName+'_path_'+c)?.path});
   if(!recovered||sha(recovered.source)!==prior.logicalSourceSHA||!live())return hold('source-reconstruction',prior.ordinal);
   const proofRawIndices=[...new Set(recovered.occurrences.map(x=>x.rawIndex))],operators=[...new Set(recovered.occurrences.map(x=>x.operator))];
   if(!proofRawIndices.length||!operators.length||proofRawIndices.some(n=>!o.indices.includes(n))||operators.some(n=>!Number.isSafeInteger(n)||n<0||n>=list.fnArray.length||selectedOperators.has(n)))return hold('source-operator-owner',prior.ordinal);
   for(const n of operators)selectedOperators.add(n);
   const geometry=reviewedLogicalRoleGeometryCensus({section,raw,list,OPS,memberOrdinals:[prior.ordinal],annotationCount:annotations.length,selectedOperators:operators});
   if(!geometry)return hold('source-geometry-unavailable',prior.ordinal);if(geometry.conflicts.length)return hold('source-geometry-protected-conflict',prior.ordinal);if(geometry.scopes.length!==u.boxes.length)return hold('source-geometry-correspondence',prior.ordinal);if(!live())return hold('source-geometry-current',prior.ordinal);
   targets.push(Object.freeze({ordinal:prior.ordinal,originalSourceSHA:prior.originalSourceSHA,logicalSourceSHA:prior.logicalSourceSHA,targetSHA:prior.targetSHA,target:prior.target,geometrySHA:prior.geometrySHA,rawIndices:Object.freeze(prior.rawIndices.slice()),boxes:Object.freeze(prior.boxes.map(b=>Object.freeze(b.slice()))),proofRawIndices:Object.freeze(proofRawIndices),operators:Object.freeze(operators),scopes:Object.freeze(geometry.scopes.map(b=>Object.freeze(b.slice()))),...(geometry.background?{background:geometry.background}:{}),protectedSource:Object.freeze(geometry.protectedSource.map(b=>Object.freeze(b.slice())))}));
  }
  if(!live())return hold('source-current');
  const proof=Object.freeze({sourceSha:intent.sourceSha,page:intent.page,pageSHA:r.capturedPageSHA,targets:Object.freeze(targets),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});await task.destroy();task=null;if(!live())return hold('source-final-current');proofs.set(proof,{intent,source,live,hostCurrent:current});return proof;
 }catch{return hold('source-exception');}finally{await task?.destroy().catch(()=>{});}
}
export function readNativeReviewedDamagedPhysicalSource(proof,{intent,source}={}){
 try{const r=proofs.get(proof);return r?.intent===intent&&r.source===source&&r.live()?proof:null;}catch{return null;}
}

 // Identity only: this function neither validates nor returns the source
 // proof. The caller must still independently call the private reader at
 // every checkpoint; foreign/copied proof, source or callback never share.
export function reviewedDamagedSourceSharesCurrent(proof,{intent,source,current}={}){
 try{const r=proofs.get(proof);return !!r&&r.intent===intent&&r.source===source&&typeof current==='function'&&r.hostCurrent===current;}catch{return false;}
}

// A current exact source census may be reused for a strict subset when
// one independently identified style owner must remain original. This
// does not copy an omission or authorize paint; the subset must still
// independently rebuild and verify its own native omission graph.
export function deriveNativeReviewedDamagedPhysicalSubset({proof,intent,source,ordinals}={}){
 try{
  const p=proofs.get(proof),i=intents.get(intent);if(!p||!i||p.intent!==intent||p.source!==source||!exactArray(ordinals)||!ordinals.length||ordinals.length>=intent.ordinals.length||ordinals.some((n,j)=>!intent.ordinals.includes(n)||j>0&&n<=ordinals[j-1]))return null;
  const selected=ordinals.slice(),rows=i.rows.filter(r=>selected.includes(r.ordinal)),targets=proof.targets.filter(r=>selected.includes(r.ordinal));
  if(!same(rows.map(r=>r.ordinal),selected)||!same(targets.map(r=>r.ordinal),selected)||!p.live()||!same(ordinals,selected))return null;
  const nextIntent=Object.freeze({...intent,ordinals:Object.freeze(selected.slice())}),nextProof=Object.freeze({...proof,targets:Object.freeze(targets.slice())});
  if(!p.live()||!same(ordinals,selected)||proofs.get(proof)!==p||intents.get(intent)!==i)return null;
  intents.set(nextIntent,{...i,rows});proofs.set(nextProof,{...p,intent:nextIntent});return Object.freeze({intent:nextIntent,proof:nextProof,heldOrdinals:Object.freeze(intent.ordinals.filter(n=>!selected.includes(n))),sourceOnly:true,paintAuthority:false});
 }catch{return null;}
}

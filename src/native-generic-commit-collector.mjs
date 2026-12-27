import {fastExactPhysicalSourceBytesEqual} from './native-paragraph-physical-source.mjs';
import {readReviewedWorkerJoinParts} from './native-reviewed-singleton-carrier.mjs';
// Exact commit-only collector for the existing native owner transaction.
// A tile token is not a placement grant. Only genuine deferred commands
// that finish committed may contribute; final five-scale target/physical
// verification is still mandatory before any application Save can accept.
import {PDFDocument} from 'pdf-lib';
import {beginProtectedOwnerPdf,stageProtectedOwnerPdfCommit,protectedOwnerPdfCommitState} from './pdf-native-scoped-layout.mjs';
import {readReviewedGenericNativeTargetTile,reviewedGenericNativeTargetTileMatchesOwner,reviewedGenericNativeTileBounds,reviewedGenericNativeTargetGroupCurrent} from './native-generic-target-tile.mjs';
import {captureReviewedGenericNativeStamp,reviewedGenericNativeStampCurrent,captureReviewedGenericNativeTransactionOwner,prepareReviewedGenericFullOwnerSource,readReviewedGenericFullOwnerSource,readReviewedGenericFullOwnerVisibilityForTile,verifyReviewedGenericFullOwnerPage,readReviewedGenericFullOwnerPart,composeReviewedGenericDisjointOwnerPages,prepareReviewedGenericSamePageSource,readReviewedGenericSamePageSource,verifyReviewedGenericSamePageOutput,readReviewedGenericSamePageOutput,composeReviewedGenericMixedOwnerPages,readReviewedGenericMixedOwnerOutput} from './native-generic-stamped-page-verification.mjs';
import {appendOwnedGenericPagePaint,sealOwnedGenericPagePaint,readOwnedGenericPagePaint} from './native-generic-page-paint.mjs';
const max=512,hex=/^[a-f0-9]{64}$/u;
const plainBytes=b=>b instanceof Uint8Array&&Object.getPrototypeOf(b)===Uint8Array.prototype&&b.buffer instanceof ArrayBuffer&&b.buffer.resizable!==true&&!['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(b,k));
const sameBytes=(a,b)=>plainBytes(a)&&a.length===b.length&&(fastExactPhysicalSourceBytesEqual(a,b)??Uint8Array.prototype.every.call(b,(v,i)=>a[i]===v));
const box=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length===4&&Reflect.ownKeys(a).length===5&&[0,1,2,3].every(i=>Number.isFinite(Object.getOwnPropertyDescriptor(a,String(i))?.value))&&a[0]<a[2]&&a[1]<a[3];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const data=(v,k)=>Object.getOwnPropertyDescriptor(v,k)?.value;
const dense=(a,n)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length<=n&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(a,String(i))??{},'value')).every(Boolean);
function expectedPages(input){
 if(!dense(input,24)||!input.length)return null;
 let previous=0,total=0;const out=[];
 for(const p of input){
  if(!p||Reflect.ownKeys(p).length!==2||!['page','scopes'].every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(p,k)??{},'value')))return null;
  const page=data(p,'page'),scopes=data(p,'scopes');
  if(!Number.isSafeInteger(page)||page<=previous||page>24||!dense(scopes,max)||!scopes.length||!scopes.every(box)||(total+=scopes.length)>max)return null;
  previous=page;out.push({page,scopes:scopes.map(q=>q.slice())});
 }
 return out;
}
// Exact complete private part set. The caller cannot take a page subset or
// present a copied token as a full batch. No private part/target token or
// PDF bytes are exposed by this read interface.
const fullOwnerBatches=new WeakMap();
export function readReviewedGenericCommittedFullOwnerPages(token){
 const r=fullOwnerBatches.get(token);return r?.live()?Object.freeze({pages:r.pages,proofs:r.proofs,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held',current:r.live}):null;
}
export async function composeReviewedGenericCommittedFullOwnerPages({batch,host,source,open,createCanvas,signal,current=()=>false}={}){
 const r=fullOwnerBatches.get(batch);if(!r?.live()||r.started||r.source!==source||typeof current!=='function')return null;r.started=true;let success=false;
 try{
  const live=()=>r.live()&&!signal?.aborted&&current()===true;
  if(!live())return null;
  const joined=await composeReviewedGenericDisjointOwnerPages({host,parts:r.parts,source,open,createCanvas,signal,current:live});
  if(!joined||!live())return null;success=true;return joined;
 }catch{return null;}finally{if(!success)r.invalidate();}
}
// Complete mixed batch capability exists only after the collector freezes
// every actual committed owner and independently verifies every page part.
// The same-page verifier reads this static capability, never caller arrays.
const mixedOwnerBatches=new WeakMap();
export function readReviewedGenericMixedBatch(token){
 const r=mixedOwnerBatches.get(token);return r?.live()?r.view:null;
}
// Exact current worker carrier candidate and its existing PDFDocument.
// No caller-supplied reader, arbitrary commit callback or operation scope.
export function createReviewedGenericCommitCollector({doc,sourceSha,candidate,candidateSha,current=()=>false,onStage}={}){
 const stages=new Set(['generic-collector-freeze','generic-source-prepare','generic-materialize','generic-physical-verify','generic-ledger-seal','generic-join-entered']);
 const note=stage=>{if(stages.has(stage))try{onStage?.(stage);}catch{/* diagnostic only */}};
 try{
  if(!(doc instanceof PDFDocument)||typeof sourceSha!=='string'||typeof candidateSha!=='string'||!hex.test(sourceSha)||!hex.test(candidateSha)||!plainBytes(candidate)||candidate.length<1||candidate.length>16*1024*1024||typeof current!=='function'||current()!==true)return null;
  const source=candidate.slice(),staged=[],committed=[],seen=new WeakSet(),transactions=new Set(),owners=new WeakMap(),ownerKeys=new Set();
  let good=true,started=false,sourceDoc=null,acceptedLedger=null;
  const live=()=>{if(!good)return false;try{return good=current()===true&&sameBytes(candidate,source);}catch{return good=false;}};
  const invalid=()=>{good=false;return false;};
  // Only the collector can mint a bound transaction. A genuine but unrelated
  // ordinary transaction cannot be registered retroactively or substituted.
  const beginOwner=({pageToken,ordinal,protectedScopes,viewports,current:ownerCurrent=()=>false}={})=>{
   try{
    if(started||!live()||typeof ownerCurrent!=='function'||ownerCurrent()!==true||!dense(protectedScopes,1024)||!protectedScopes.length||!protectedScopes.every(box)||!dense(viewports,2)||viewports.length!==2)return null;
    const owner=captureReviewedGenericNativeTransactionOwner(pageToken,ordinal);
    if(!owner||owner.edition!==sourceSha||(sourceDoc&&sourceDoc!==owner.doc))return null;
    const ownerKey=owner.page+':'+owner.ordinal;if(ownerKeys.has(ownerKey)){invalid();return null;}
    const refs=protectedScopes.slice(),scopes=refs.map(q=>q.slice()),views=viewports.slice(),methods=views.map(v=>v?.convertToViewportPoint);
    if(methods.some(fn=>typeof fn!=='function')||typeof owner.view.clone!=='function')return null;
    const privateViews=[1,1.5].map(scale=>owner.view.clone({scale,rotation:0,offsetX:0,offsetY:0,dontFlip:false}));
    const transform=v=>[v.viewBox,v.rotation,v.userUnit,v.scale,v.transform];
    const viewStates=privateViews.map(v=>JSON.stringify(transform(v)));
    if(privateViews.some((v,i)=>!Array.isArray(v.transform)||v.transform.length!==6||!v.transform.every(Number.isFinite)||JSON.stringify(transform(views[i]))!==viewStates[i]))return null;
    // The protected queue uses independently copied, exact source viewport
    // transforms, not the caller's mutable view method.
    const fixedViews=privateViews.map(v=>{const [a,b,c,d,e,f]=v.transform;return {convertToViewportPoint:(x,y)=>[a*x+c*y+e,b*x+d*y+f]};});

    let valid=true;const still=()=>{try{return valid=valid&&live()&&owner.current()&&ownerCurrent()===true&&same(protectedScopes,scopes)&&protectedScopes.length===refs.length&&refs.every((q,i)=>protectedScopes[i]===q)&&viewports.length===views.length&&views.every((v,i)=>viewports[i]===v&&v.convertToViewportPoint===methods[i]&&JSON.stringify(transform(v))===viewStates[i]);}catch{return valid=false;}};
    if(!still())return null;
    const tx=beginProtectedOwnerPdf({protectedScopes:scopes,viewports:fixedViews,current:still});
    if(!tx)return null;sourceDoc=owner.doc;owners.set(tx,{owner,pageToken,still,finish:tx.finish});ownerKeys.add(ownerKey);transactions.add(tx);return tx;
   }catch{return null;}
  };
  // A deliberately unsupported tile is a candidate rejection, not by itself
  // a stale source. Close the exact private queue before invalidating the
  // collector, with fresh complete owner/source custody on both sides.
  // Never admit a failed/foreign/stale transaction, or execute any command.
  const rejectUnsupportedOwner=tx=>{
   try{
    const o=owners.get(tx);if(!o||started)return 'stale';
    const wasCurrent=live()&&o.still()&&protectedOwnerPdfCommitState(tx)==='pending';
    const cancelled=o.finish({cancel:true})==='stale';
    return wasCurrent&&cancelled&&o.still()&&protectedOwnerPdfCommitState(tx)==='stale'?'rejected':'stale';
   }catch{return 'stale';}finally{invalid();}
  };
  const tileCurrent=r=>{
   const t=readReviewedGenericNativeTargetTile(r.token);
   const o=owners.get(r.tx);
   return !!o&&o.still()&&o.pageToken===r.pageToken&&reviewedGenericNativeTargetTileMatchesOwner(r.token,o.owner.doc,o.owner.unit)&&!!t&&t.current()===true&&t.edition===sourceSha&&t.page===r.page&&t.ordinal===r.ordinal&&t.tile===r.tile&&t.groupToken===r.groupToken&&t.used===r.used&&!!t.sourceFringePending===r.sourceFringePending&&t.fragmentSHA===r.fragmentSHA&&t.lineItemSHA===r.lineItemSHA&&t.stableLineSHA===r.stableLineSHA&&(!r.groupToken||reviewedGenericNativeTargetGroupCurrent(r.groupToken))&&t.width===r.width&&t.height===r.height&&same(t.bounds,r.bounds)&&same(t.scope,r.scope)&&same(t.clip,r.clip)?t:null;
  };
  const stage=(tx,pageToken,token)=>{
   try{
    if(started||!live()||protectedOwnerPdfCommitState(tx)!=='pending'||!pageToken||typeof pageToken!=='object'||!token||typeof token!=='object'||seen.has(token)||staged.length>=max)return invalid();
    const o=owners.get(tx),t=readReviewedGenericNativeTargetTile(token);
    if(!o||!o.still()||o.pageToken!==pageToken||!reviewedGenericNativeTargetTileMatchesOwner(token,o.owner.doc,o.owner.unit)||!t||o.owner.page!==t.page||o.owner.ordinal!==t.ordinal||t.current()!==true||t.edition!==sourceSha||!Number.isSafeInteger(t.page)||t.page<1||t.page>24||!Number.isSafeInteger(t.ordinal)||t.ordinal<0||!Number.isSafeInteger(t.tile)||t.tile<0||t.tile>=o.owner.unit.boxes.length||typeof t.used!=='boolean'||(o.owner.unit.boxes.length===1?(t.tile!==0||t.groupToken!==null||!t.used):!reviewedGenericNativeTargetGroupCurrent(t.groupToken))||!Number.isSafeInteger(t.width)||!Number.isSafeInteger(t.height)||t.width<1||t.height<1||!box(t.bounds)||!box(t.scope)||!same(t.bounds,t.scope)||t.clip!==null)return invalid();
    const r={tx,pageToken,token,page:t.page,ordinal:t.ordinal,tile:t.tile,groupToken:t.groupToken,used:t.used,sourceFringePending:!!t.sourceFringePending,fragmentSHA:t.fragmentSHA,lineItemSHA:t.lineItemSHA,stableLineSHA:t.stableLineSHA,width:t.width,height:t.height,bounds:t.bounds.slice(),scope:t.scope.slice(),clip:null,applied:false};
    // Nothing is embedded or copied from the PNG at this point. The genuine
    // transaction applies this callback only through its existing finish;
    // rewind/held owner never calls it. Finalize also checks actual state.
    if(!stageProtectedOwnerPdfCommit(tx,r.scope,()=>{
     if(started||!live()||r.applied||!tileCurrent(r))throw Error('held generic target owner');
     r.applied=true;committed.push(r);
    }))return invalid();
    staged.push(r);transactions.add(tx);seen.add(token);return true;
   }catch{return invalid();}
  };
  const freezeCommitted=expected=>{
   note('generic-collector-freeze');
   if(started||!live())return null;started=true;
   try{
    const want=expectedPages(expected);
    if(!want)return null;
    const expectedRefs=expected.map(p=>({p,scopes:p.scopes,refs:p.scopes.slice()}));
    let expectedLive=true;
    const wantCurrent=()=>{if(!expectedLive)return false;try{return expectedLive=same(expectedPages(expected),want)&&expectedRefs.every((r,i)=>expected[i]===r.p&&r.p.scopes===r.scopes&&r.refs.every((q,j)=>r.scopes[j]===q));}catch{return expectedLive=false;}};
    const states=[...transactions].map(tx=>({tx,state:protectedOwnerPdfCommitState(tx)}));
    if(!wantCurrent()||!committed.length||states.some(({state})=>!['committed','held'].includes(state))||
       staged.some(r=>r.applied&&protectedOwnerPdfCommitState(r.tx)!=='committed')||!committed.every(r=>!!tileCurrent(r)))return null;
    const grouped=new Map();for(const r of committed){const a=grouped.get(r.page)??[];a.push(r);grouped.set(r.page,a);}
    const order=[...grouped.keys()].sort((a,b)=>a-b);
    if(!same(want,order.map(page=>({page,scopes:grouped.get(page).map(r=>r.scope)})))||!live()||!wantCurrent())return null;
    // Once frozen, all observed original transaction states and exact ordered
    // target members remain current, including deliberately excluded held/rewound
    // owners. Nothing outside this ledger can later become an operation.
    const members=committed.slice();
    const allCurrent=()=>live()&&wantCurrent()&&states.every(r=>protectedOwnerPdfCommitState(r.tx)===r.state)&&committed.length===members.length&&members.every((r,i)=>committed[i]===r&&protectedOwnerPdfCommitState(r.tx)==='committed'&&!!tileCurrent(r));
    // Every actual committed multi-line source owner is atomic: the
    // complete ordered original tile set belongs to the same live row,
    // transaction and whole-target group. A partial/duplicate tile holds.
    const pageRows=[];
    for(const page of order){const byOwner=new Map();
     for(const r of grouped.get(page)){const entry=byOwner.get(r.ordinal)??[];entry.push(r);byOwner.set(r.ordinal,entry);}
     for(const rows of byOwner.values()){const first=rows[0],owner=owners.get(first.tx)?.owner;
      if(!owner||rows.length!==owner.unit.boxes.length||rows.some((r,i)=>r.tile!==i||r.tx!==first.tx||r.groupToken!==first.groupToken)||!rows.some(r=>r.used))return null;
     }
     const ordinals=[...byOwner.keys()];if(ordinals.some((v,i)=>i>0&&v<=ordinals[i-1]))return null;
     pageRows.push(Object.freeze({page,ordinals:Object.freeze(ordinals)}));
    }
    Object.freeze(pageRows);
    return allCurrent()?{grouped,order,allCurrent,pageRows}:null;
   }catch{return null;}
  };
  // Closed diagnostic projection from the exact current owner identities,
  // never caller text/scope. It is not a placement grant or an acceptance
  // input; the independent hosted audit reconstructs these identities.
  const sealLedger=async(f,current)=>{
   note('generic-ledger-seal');
   try{
    const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),v=>v.toString(16).padStart(2,'0')).join('');
    const pages=[];
    for(const page of f.order){const rows=[],byOwner=new Map();
     for(const r of f.grouped.get(page)){const entry=byOwner.get(r.ordinal)??[];entry.push(r);byOwner.set(r.ordinal,entry);}
     for(const members of byOwner.values()){const first=members[0],owner=owners.get(first.tx)?.owner;
      if(!current()||!owner?.current())return false;
      const source=owner.unit.orig,target=owner.unit.tr,sourceSHA=await hash(source),targetSHA=await hash(target),tiles=[];
      if(!current()||!owner.current()||owner.unit.orig!==source||owner.unit.tr!==target)return false;
      for(const r of members){const g=reviewedGenericNativeTileBounds(owner.unit.boxes[r.tile]);if(!g||!same(g.bounds,r.bounds))return false;
       if(members.length>1&&(!tileCurrent(r)||!(/^[a-f0-9]{64}$/u.test(r.fragmentSHA)&&/^[a-f0-9]{64}$/u.test(r.lineItemSHA)&&/^[a-f0-9]{64}$/u.test(r.stableLineSHA))))return false;
       tiles.push(Object.freeze({tile:r.tile,used:r.used,fragmentSHA:r.fragmentSHA,stableLineSHA:r.stableLineSHA,bounds:Object.freeze(r.bounds.slice()),scope:Object.freeze(g.allowed.slice())}));
      }
      rows.push(Object.freeze(tiles.length===1?{ordinal:first.ordinal,sourceSHA,targetSHA,bounds:tiles[0].bounds,scope:tiles[0].scope}:{ordinal:first.ordinal,sourceSHA,targetSHA,tiles:Object.freeze(tiles)}));
     }
     pages.push(Object.freeze({page,ordinals:Object.freeze(rows.map(r=>r.ordinal)),rows:Object.freeze(rows)}));
    }
    if(!current())return false;acceptedLedger={pages:Object.freeze(pages),current};return true;
   }catch{return false;}
  };
  const materialize=async (f,order,doc,candidate,candidateSha,extraCurrent=()=>true,fullOwnerSourceToken=null)=>{
   try{
    const {grouped,allCurrent}=f,exactCurrent=()=>allCurrent()&&extraCurrent()===true;
    if(!exactCurrent())return null;
    const pages=[],stamps=[];
    // Materialize only committed PNGs. An orphan from a rejected owner is
    // impossible: neither embedPng nor readPng has run on rejected commands.
    for(const page of order){
     const operations=[];
     for(const r of grouped.get(page)){
      const t=tileCurrent(r);if(!exactCurrent()||!t||protectedOwnerPdfCommitState(r.tx)!=='committed')return null;
      const visibility=t.sourceFringePending===true?readReviewedGenericFullOwnerVisibilityForTile(fullOwnerSourceToken,r.token):null;if(t.sourceFringePending===true&&!visibility)return null;
      const png=t.readPng(visibility);if(!plainBytes(png)||png.length<1||png.length>4*1024*1024||!exactCurrent()||!tileCurrent(r))return null;
      const image=await PDFDocument.prototype.embedPng.call(doc,png.slice());if(!exactCurrent()||!tileCurrent(r))return null;
      const operation={kind:'image',bounds:r.bounds.slice(),scope:r.scope.slice(),clip:null,image,ownerReceipt:null,operationIdentity:Object.freeze({})};
      const ownerReceipt=captureReviewedGenericNativeStamp({pageToken:r.pageToken,ordinal:r.ordinal,tile:r.tile,operation,targetToken:r.token,fullOwnerSourceToken,current:()=>exactCurrent()&&protectedOwnerPdfCommitState(r.tx)==='committed'&&!!tileCurrent(r)});
      if(!ownerReceipt)return null;operation.ownerReceipt=ownerReceipt;if(!reviewedGenericNativeStampCurrent(ownerReceipt)||!exactCurrent())return null;
      stamps.push(ownerReceipt);operations.push(operation);
     }
     pages.push({page,operations});
    }
    const sealedCurrent=()=>exactCurrent()&&stamps.every(reviewedGenericNativeStampCurrent);
    if(!sealedCurrent())return null;
    const assembly=appendOwnedGenericPagePaint(doc,pages);if(!assembly||!sealedCurrent())return null;
    return await sealOwnedGenericPagePaint({assembly,candidate,candidateSha,current:sealedCurrent});
   }catch{return null;}
  };
  const materializeFullPart=async ({f,page,source:original,host,open,OPS,createCanvas,signal,current,samePage=false})=>{
   const rows=f.grouped.get(page),pageToken=rows?.[0]?.pageToken,targetTokens=Object.freeze((rows??[]).map(r=>r.token));
   if(!rows?.length||rows.some(r=>r.pageToken!==pageToken)||!current())return null;
   const prepare=samePage?prepareReviewedGenericSamePageSource:prepareReviewedGenericFullOwnerSource,readSource=samePage?readReviewedGenericSamePageSource:readReviewedGenericFullOwnerSource,
     verify=samePage?verifyReviewedGenericSamePageOutput:verifyReviewedGenericFullOwnerPage,readPart=samePage?readReviewedGenericSamePageOutput:readReviewedGenericFullOwnerPart;
   note('generic-source-prepare');
   const sourceToken=await prepare({...(samePage?{host}:{}),pageToken,targetTokens,source:original,open,OPS,signal,current}),proof=readSource(sourceToken);
   if(!proof||proof.page!==page||proof.sourceSHA!==sourceSha||!current())return null;
   const clean=proof.readClean();if(!plainBytes(clean)||!current())return null;
   const cleanDoc=await PDFDocument.load(clean.slice(),{updateMetadata:false,throwOnInvalidObject:true}),exact=()=>current()&&proof.current();
   if(!exact())return null;
   note('generic-materialize');
   const assembly=await materialize(f,[page],cleanDoc,clean,proof.cleanSHA,exact,sourceToken),sealed=readOwnedGenericPagePaint(assembly),output=sealed?.readOutput();
   if(!plainBytes(output)||!exact())return null;
   note('generic-physical-verify');
   const result=await verify({sourceToken,assembly,output,open,createCanvas,signal,current:exact}),verified=readPart(result);
   return verified?.page===page&&verified.sourceSHA===sourceSha&&(samePage||verified.cleanSHA===proof.cleanSHA)&&exact()?result:null;
  };
  const finalize=async expected=>{
   const f=freezeCommitted(expected);return f&&!f.order.some(page=>f.grouped.get(page).some(r=>r.sourceFringePending))?materialize(f,f.order,doc,candidate,candidateSha):null;
  };
  // Full source omission route. Never first embed against a worker candidate
  // then rebind the same target token to different clean bytes. The private
  // frozen ledger derives the only admissible page-local omission, and
  // embeds the exact target once there. All parts are withheld until the
  // entire expected set is independently proved and remains current.
  const finalizeFullOwnerPages=async (expected,{source:original,open,OPS,createCanvas,signal}={})=>{
   const f=freezeCommitted(expected);if(!f)return null;let success=false;
   try{
    if(!plainBytes(original)||original.length<1||original.length>8*1024*1024||typeof open!=='function'||!OPS||typeof createCanvas!=='function'||signal?.aborted||f.order.length>4)return null;
    const originalSeal=original.slice(),parts=[];let valid=true;
    const current=()=>{try{return valid=valid&&!signal?.aborted&&f.allCurrent()&&sameBytes(original,originalSeal);}catch{return valid=false;}};
    if(!current())return null;
    for(const page of f.order){
     const part=await materializeFullPart({f,page,source:original,open,OPS,createCanvas,signal,current});
     if(!part||!current())return null;
     parts.push(part);
    }
    if(!current()||parts.length!==f.order.length||parts.some(p=>!readReviewedGenericFullOwnerPart(p)))return null;
    const partRefs=Object.freeze(parts.slice()),views=partRefs.map(readReviewedGenericFullOwnerPart);
    const live=()=>{try{return valid=valid&&current()&&partRefs.every(p=>!!readReviewedGenericFullOwnerPart(p));}catch{return valid=false;}};
    if(!live())return null;
    const props=Object.freeze(views.map(v=>Object.freeze({page:v.page,sourceSHA:v.sourceSHA,cleanSHA:v.cleanSHA,finalSHA:v.finalSHA,proofs:v.proofs,paintAuthority:false})));
    const token=Object.freeze({});fullOwnerBatches.set(token,{source:original,parts:partRefs,pages:Object.freeze(f.order.slice()),proofs:props,live,started:false,invalidate:()=>{valid=false;}});
    if(!await sealLedger(f,live))return null;success=true;return token;
   }catch{return null;}finally{if(!success)invalid();}
  };
  // Only one actual selected worker page here. Mixed page sets must use a
  // separate independently verified join, never silently omit other parts.
  const finalizeSamePage=async (expected,{host,source:original,open,OPS,createCanvas,signal}={})=>{
   const f=freezeCommitted(expected);if(!f)return null;let success=false;
   try{
    if(f.order.length!==1||!plainBytes(original)||original.length<1||original.length>8*1024*1024||typeof open!=='function'||!OPS||typeof createCanvas!=='function'||signal?.aborted)return null;
    const originalSeal=original.slice();let valid=true;const current=()=>{try{return valid=valid&&!signal?.aborted&&f.allCurrent()&&sameBytes(original,originalSeal);}catch{return valid=false;}};
    const result=await materializeFullPart({f,page:f.order[0],source:original,host,open,OPS,createCanvas,signal,current,samePage:true});
    if(!result||!current())return null;
    if(!await sealLedger(f,()=>current()&&!!readReviewedGenericSamePageOutput(result)))return null;success=true;return result;
   }catch{return null;}finally{if(!success)invalid();}
  };
  const finalizeMixedOwnerPages=async(expected,{host,source:original,open,OPS,createCanvas,signal}={})=>{
   const f=freezeCommitted(expected);if(!f)return null;let success=false;
   try{
    if(!plainBytes(original)||original.length<1||original.length>8*1024*1024||typeof open!=='function'||!OPS||typeof createCanvas!=='function'||signal?.aborted||f.order.length<2||f.order.length>4)return null;
    const worker=readReviewedWorkerJoinParts(host,original);
    if(!worker||worker.pages.length!==1||!f.order.includes(worker.pages[0]))return null;
    const samePage=worker.pages[0],originalSeal=original.slice();let valid=true;
    const current=()=>{try{return valid=valid&&!signal?.aborted&&f.allCurrent()&&worker.current()&&sameBytes(original,originalSeal);}catch{return valid=false;}};
    const samePageToken=await materializeFullPart({f,page:samePage,source:original,host,open,OPS,createCanvas,signal,current,samePage:true});
    if(!samePageToken||!current())return null;
    const parts=[];
    for(const page of f.order.filter(p=>p!==samePage)){
     const part=await materializeFullPart({f,page,source:original,open,OPS,createCanvas,signal,current});if(!part||!current())return null;parts.push(part);
    }
    const refs=Object.freeze(parts.slice()),expectedPages=Object.freeze(f.order.slice()),live=()=>{try{return valid=valid&&current()&&!!readReviewedGenericSamePageOutput(samePageToken)&&refs.every(p=>!!readReviewedGenericFullOwnerPart(p));}catch{return valid=false;}};
    if(!live()||refs.length!==expectedPages.length-1)return null;
    const token=Object.freeze({}),view=Object.freeze({samePageToken,parts:refs,expectedPages,source:original,current:live});mixedOwnerBatches.set(token,{view,live});
    // Static private batch reader is the only input to the mixed verifier.
    // No caller-supplied part list, and no substitute if that proof is absent.
    if(typeof composeReviewedGenericMixedOwnerPages!=='function'||typeof readReviewedGenericMixedOwnerOutput!=='function'||!live())return null;
    note('generic-join-entered');
    const result=await composeReviewedGenericMixedOwnerPages({batchToken:token,source:original,open,createCanvas,signal,current:live}),verified=readReviewedGenericMixedOwnerOutput(result);
    if(!verified||!same(verified.pages,expectedPages)||!live())return null;
    if(!await sealLedger(f,()=>live()&&!!readReviewedGenericMixedOwnerOutput(result)))return null;success=true;return result;
   }catch{return null;}finally{if(!success)invalid();}
  };
  const readFinalizedLedger=()=>acceptedLedger?.current()?Object.freeze({pages:acceptedLedger.pages,current:acceptedLedger.current}):null;
  return Object.freeze({beginOwner,stage,rejectUnsupportedOwner,holdUnsupported:invalid,finalize,finalizeFullOwnerPages,finalizeSamePage,finalizeMixedOwnerPages,readFinalizedLedger});
 }catch{return null;}
}

import {exactSourceSHA256} from './bounded-source-sha.mjs';
import {readLocalNativeActionSnapshot,localNativeActionKey} from './local-native-action-format.mjs';
import{bindNativeRetainedEquipmentState}from './trained-mozilla-native-equipment-state.mjs';
import {bindVerifiedPublicNativeTerms} from './trained-mozilla-public-term-actions.mjs';
import {createTrainedMozillaProductSelection,nativeSourceTokenIdentityValid} from './trained-mozilla-action-selection.mjs';
import {sourceBoundNativeQuantityActions} from './operation-bindings.mjs';
import {bindExactPairedNativeReferents} from './trained-mozilla-native-paired-role.mjs';
import {bindVerifiedPublicOpticalRole} from './trained-mozilla-public-optical-role.mjs';
import {readNativePositiveRelationWitness} from './trained-mozilla-positive-relation-ir.mjs';
// Same native representation policy as exact approved product references.
// Layout whitespace remains in the source-authorized canonical target/hash;
// the tokenizer only sees its exact normalized semantic surface.
const nativeRelationSurface=target=>target.normalize('NFKC').replace(/\s+/gu,' ').trim();
const equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const fail=(reason,completedOwners=[])=>Object.assign(Error('來源語意尚無完整原生譯文。'),{code:'MOZILLA_NATIVE_SOURCE_HELD',reason,completedOwners});
const bytes=new TextEncoder(),decode=new TextDecoder('utf-8',{fatal:true});
// Literal owner is identified on the original exact source bytes, not on
// model output or approximate character alignment. Each native target
// sequence must round-trip the source literal without a changed character.
export function bindNativeLiteralActions(source,native,model,semantics=[]){
 const raw=bytes.encode(source),actions=[],owned=new Set(semantics.flatMap(x=>x.sourceTokenIndices));
 const pattern=/(?<![\p{L}\p{N}_])(?:[A-Z]{2,}[A-Z0-9]*[-–][A-Z0-9]+(?:[-–][A-Z0-9]+)*|(?:[-+−±][ \t]*)?(?:\d+(?:[.,]\d+)*|\.\d+)(?:[Ee][-+−]?\d+)?(?:[ \t]*(?:nm|mm|cm²|cm|µm|μm|mL|ml|L|kg|mg|g|s|min|h|Hz|kHz|MHz|V|mV|A|mA|Pa|kPa|Torr|mTorr|ppm|ppb|%))?)(?![\p{L}\p{N}_])/gu;
 const explicit=sourceBoundNativeQuantityActions(source);const fallback=[...source.matchAll(pattern)].map(m=>({start:m.index,end:m.index+m[0].length,target:m[0],role:'printed-value-or-identifier'})).filter(x=>!explicit.some(y=>y.start<=x.start&&y.end>=x.end));
 for(const m of [...explicit,...fallback].sort((a,b)=>a.start-b.start)){const sourceLiteral=source.slice(m.start,m.end),start=bytes.encode(source.slice(0,m.start)).length,end=start+bytes.encode(sourceLiteral).length,ids=native.spans.flatMap((p,i)=>p.end>start&&p.start<end?[i]:[]);if(!ids.length)throw fail('literal-owner-missing');if(ids.every(i=>owned.has(i)))continue;if(ids.some(i=>owned.has(i)))throw fail('literal-owner-overlaps-semantic');const lo=Math.min(...ids.map(i=>native.spans[i].start)),hi=Math.max(...ids.map(i=>native.spans[i].end));if(decode.decode(raw.subarray(lo,hi)).trim()!==sourceLiteral)throw fail('literal-owner-not-exact');const target=model.encodeNativeTarget(m.target);if(!Array.isArray(target)||!target.length||model.decodeNativeTarget(target)!==m.target)throw fail('literal-native-target-not-exact');ids.forEach(i=>owned.add(i));actions.push({sourceTokenIndices:ids,targetTokenVariants:[target],semantic:false,literal:sourceLiteral,role:m.role});}
 return actions;
}
export function createTrainedMozillaNativeSession({model,index,ordinary}){
 const selector=createTrainedMozillaProductSelection(index);
 let localInventory=null,localRevision=null;
 const installLocalNativeActions=snapshot=>{const next=readLocalNativeActionSnapshot(snapshot);if(!next)throw fail('local-native-inventory-invalid');localInventory=next;localRevision=snapshot.revision;return localRevision;};
 const localChoice=(source,native,scope)=>{const request=scope?.localNativeAction;if(!request)return null;
  if(request.state==='held')throw fail('local-native-source-context-held');
  if(request.schema!=='local-native-approved-request-v1'||request.revision!==localRevision||!localInventory)throw fail('local-native-inventory-stale');
  const key=localNativeActionKey(request.owner),row=localInventory.get(key);
  if(!row||request.owner.sourceSHA!==exactSourceSHA256(source))throw fail('local-native-source-owner-invalid');
  if(row.blocked)throw fail('local-native-source-conflicting-approved-meaning');
  const surface=nativeRelationSurface(row.target),ids=model.encodeNativeTarget(surface);
  if(!Array.isArray(ids)||!ids.length||model.decodeNativeTarget(ids)!==surface)throw fail('local-native-target-unrepresentable');
  return {key,revision:localRevision,row,surface,ids};
 };
 const planBody=async(source,scope)=>{if(typeof source!=='string'||/QZXMNAB\d+CDXZQ/u.test(source)||/^\s*>>[^<>]+<</u.test(source))throw fail('synthetic-wire-is-not-native-source');if(scope?.publicNativeTermWitness?.state==='held')throw fail('public-source-term-current-override-held');const native=model.encodeNativeSourceSpans(source),local=localChoice(source,native,scope);
 if(local){if(!native.ids.length||!nativeSourceTokenIdentityValid(source,native))throw fail('local-native-source-token-invalid');return {source,local,sourceIds:[...native.ids,0],slots:[{sourceTokenIndices:native.ids.map((_,i)=>i),targetTokenVariants:[local.ids],semantic:true}]};}
 const choice=await selector.decide(source,native,scope);if(choice.status==='exact-approved-source'){return {source,choice,sourceIds:[...native.ids,0],slots:[{sourceTokenIndices:native.ids.map((_,i)=>i),targetTokenVariants:[choice.targetTokenIds],semantic:true}]};}const witness=scope?.protectedRelationWitness;
 // A verified entire positive source relation may resolve partial glossary
 // ambiguity, never an exact-source/native-identity or wrong-scope failure.
 const publicPlan=bindVerifiedPublicNativeTerms(source,native,model,scope,choice.approvedActions??[],choice.rejected??[]);
 const equipmentPlan=bindNativeRetainedEquipmentState(source,native,model,publicPlan.actions,publicPlan.rejected);
 if(choice.status==='unresolved'&&choice.reason!=='no-approved-source-relation'&&!(choice.reason==='source-context-not-uniquely-approved'&&(witness||(scope?.publicNativeTermWitness||equipmentPlan.changed)&&!equipmentPlan.rejected.length)))throw fail(choice.reason);if(witness){
 const relation=readNativePositiveRelationWitness(source,witness,scope);if(!relation)throw fail('native-positive-relation-source-invalid');
 const target=nativeRelationSurface(relation.target),ids=model.encodeNativeTarget(target);
 if(!Array.isArray(ids)||!ids.length||model.decodeNativeTarget(ids)!==target)throw fail('native-positive-relation-target-unrepresentable');
 return {source,choice:null,relation,sourceIds:[...native.ids,0],slots:[{sourceTokenIndices:native.ids.map((_,i)=>i),targetTokenVariants:[ids],semantic:true}]};
 }const semantic=bindVerifiedPublicOpticalRole(source,native,model,scope,bindExactPairedNativeReferents(source,native,model,equipmentPlan.actions)),literals=bindNativeLiteralActions(source,native,model,semantic);if(!semantic.length&&!literals.length)return {source,choice:null};const ordered=[...semantic,...literals].sort((a,b)=>a.sourceTokenIndices[0]-b.sourceTokenIndices[0]);let priorLiteral=null;const slots=ordered.map((a,i)=>{const predecessors=[];if(!a.semantic){if(priorLiteral!==null)predecessors.push(priorLiteral);priorLiteral=i;}return {...a,predecessors};});return {source,choice:null,sourceIds:[...native.ids,0],slots};};
 const revisionCurrent=p=>p.inventoryRevision===undefined||p.inventoryRevision===localRevision;
 const plan=async(source,scope)=>{
  const inventoryRevision=scope?.localInventoryRevision;
  if(inventoryRevision!==undefined&&inventoryRevision!==localRevision)throw fail('local-native-inventory-stale');
  const p=await planBody(source,scope);if(inventoryRevision!==undefined&&inventoryRevision!==localRevision)throw fail('local-native-inventory-stale');
  return {...p,inventoryRevision};
 };
 const finish=(p,r)=>{if(!revisionCurrent(p)||p.local&&p.local.revision!==localRevision)throw fail('local-native-inventory-stale');const traces=Array.isArray(r?.traces)?r.traces:[],completedOwners=traces.filter(t=>Number.isSafeInteger(t.actionIndex)&&t.actionIndex>=0&&t.actionIndex<p.slots.length&&t.end>t.begin).map(t=>({actionIndex:t.actionIndex,sourceTokenIndices:p.slots[t.actionIndex].sourceTokenIndices,semantic:p.slots[t.actionIndex].semantic}));if(!r?.complete||!r.candidateCoverage||!Array.isArray(r.targetIds)||r.targetIds.at(-1)!==0||traces.length!==p.slots.length)throw fail(r?.reason??'native-source-incomplete',completedOwners);const seen=new Set();for(const t of traces){const s=p.slots[t.actionIndex];if(!s||seen.has(t.actionIndex)||!(s.predecessors??[]).every(i=>seen.has(i))||!s.targetTokenVariants.some(ids=>equal(ids,r.targetIds.slice(t.begin,t.end))))throw fail('native-source-action-path-mismatch');seen.add(t.actionIndex);}if(p.relation&&(!equal(r.targetIds,[...p.slots[0].targetTokenVariants[0],0])||r.traces[0].begin!==0||r.traces[0].end!==p.slots[0].targetTokenVariants[0].length))throw fail('native-positive-relation-not-exact');const text=model.decodeNativeTarget(r.targetIds);if(!text)throw fail('native-target-decoding');if(p.local){if(text!==p.local.surface||!equal(r.targetIds,[...p.local.ids,0])||r.traces[0].begin!==0||r.traces[0].end!==p.local.ids.length)throw fail('local-native-entire-action-not-exact');return {text,exactNativeAction:true,targetSHA:p.local.row.targetSHA,targetRef:{kind:'local-approved-native',sourceSHA:p.local.row.owner.sourceSHA,ownerKey:p.local.key,revision:p.local.revision,targetSHA:p.local.row.targetSHA},nativeSteps:r.neuralSteps,nativeActionProof:{sourceTokenSHA:exactSourceSHA256(JSON.stringify(p.sourceIds)),targetTokenSHA:exactSourceSHA256(JSON.stringify(r.targetIds)),sourceTokens:p.sourceIds.length-1,targetTokens:r.targetIds.length-1,allowedMeaningCount:p.slots[0].targetTokenVariants.length}};}
 if(p.relation){if(text!==nativeRelationSurface(p.relation.target))throw fail('native-positive-relation-surface-mismatch');return {text:p.relation.target,exactNativeAction:false,provisional:true,completedPositiveRelation:true,relationKind:p.relation.kind,nativeSteps:r.neuralSteps,completedOwners};}if(p.choice){if(!equal(r.targetIds,[...p.choice.targetTokenIds,0])||r.traces[0].begin!==0||r.traces[0].end!==p.choice.targetTokenIds.length)throw fail('native-entire-action-not-exact');return {text,sourceOrdinal:p.choice.sourceOrdinal,targetSHA:p.choice.targetSHA,targetRef:p.choice.targetRef,exactNativeAction:true,nativeSteps:r.neuralSteps};}return {text,exactNativeAction:false,provisional:true,nativeSteps:r.neuralSteps,maxLiveCoverageStates:r.maxLiveCoverageStates,completedOwners};};
 return {installLocalNativeActions,async translate(source,scope){const p=await plan(source,scope);if(!revisionCurrent(p)||p.local&&p.local.revision!==localRevision)throw fail('local-native-inventory-stale');if(!p.slots)return {text:await ordinary(source),exactNativeAction:false,provisional:true};return finish(p,model.translateNativeSourceActions([source],[{sourceIds:p.sourceIds,slots:p.slots}])[0]);},async translateBatch(rows){const attempted=await Promise.allSettled(rows.map(x=>plan(x.source,x.scope)));const plans=attempted.map(x=>x.status==='fulfilled'?x.value:null);const result=attempted.map(x=>x.status==='rejected'?{ok:false,code:x.reason?.code==='MOZILLA_NATIVE_SOURCE_HELD'?'MOZILLA_NATIVE_SOURCE_HELD':'MOZILLA_VECTOR_ITEM_HELD',reason:x.reason?.reason}:null);const closed=plans.map((p,i)=>({p,i})).filter(x=>x.p&&revisionCurrent(x.p)&&(x.p.choice||x.p.relation||x.p.local&&x.p.local.revision===localRevision));if(closed.length){const r=model.translateNativeSourceActions(closed.map(x=>x.p.source),closed.map(({p})=>({sourceIds:p.sourceIds,slots:p.slots})));closed.forEach(({p,i},j)=>{try{result[i]=finish(p,r[j]);}catch(e){result[i]={ok:false,code:e?.code==='MOZILLA_NATIVE_SOURCE_HELD'?'MOZILLA_NATIVE_SOURCE_HELD':'MOZILLA_VECTOR_ITEM_HELD',reason:e.reason,completedOwners:e.completedOwners??[]};}});}for(let i=0;i<plans.length;i++){const p=plans[i];if(!p||result[i])continue;try{if(!revisionCurrent(p)||p.local&&p.local.revision!==localRevision)throw fail('local-native-inventory-stale');if(p.slots)result[i]=finish(p,model.translateNativeSourceActions([p.source],[{sourceIds:p.sourceIds,slots:p.slots}])[0]);else result[i]={text:await ordinary(p.source),exactNativeAction:false,provisional:true};}catch(e){result[i]={ok:false,code:e?.code==='MOZILLA_NATIVE_SOURCE_HELD'?'MOZILLA_NATIVE_SOURCE_HELD':'MOZILLA_VECTOR_ITEM_HELD',reason:e.reason,completedOwners:e.completedOwners??[]};}}return result;}};
}

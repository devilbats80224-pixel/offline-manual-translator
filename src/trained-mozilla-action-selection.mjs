// Deterministic input-side model-native semantic action selection.
// No generative fallback is available to a missing/conflicting approved source.
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
const SHA=async bytes=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const scopeProfile=s=>s?.kind==='verified-semiconductor-profile'&&['fab','litho'].includes(s.profile)?s.profile:s?.kind==='verified-source-origin'&&['fab','litho'].includes(s.profile)?s.profile:null;
const originMatches=(scope,ref)=>scope?.kind==='verified-source-origin'&&scope.edition===ref.edition&&scope.page===ref.page&&scope.role===ref.kind&&scope.evidenceSHA===ref.evidenceSHA;
const wordNeighbor=c=>c!==undefined&&/[\p{L}\p{N}_\-‐‑‒–—]/u.test(c);
const exactScope=(entry,scope)=>entry.kind==='approved-whole-source'||entry.kind==='approved-glossary'&&entry.glossaryProfiles.includes(scopeProfile(scope))||['approved-scoped-source','approved-scoped-source-role'].includes(entry.kind)&&entry.sourceEvidenceRefs.some(ref=>originMatches(scope,ref));
function trieAdd(root,path,value){let node=root;for(const id of path){if(!node.children.has(id))node.children.set(id,{children:new Map(),values:[]});node=node.children.get(id);}node.values.push(value);}
const trie=()=>({children:new Map(),values:[]});
function validNative(native,bytes){return Array.isArray(native?.ids)&&Array.isArray(native?.spans)&&native.ids.length===native.spans.length&&native.ids.every((id,i)=>Number.isSafeInteger(id)&&id>=0&&id<32000&&id!==1&&native.spans[i]?.id===id&&Number.isInteger(native.spans[i].start)&&Number.isInteger(native.spans[i].end)&&0<=native.spans[i].start&&native.spans[i].start<=native.spans[i].end&&native.spans[i].end<=bytes.length&&(!i||native.spans[i-1].start<=native.spans[i].start));}
export const nativeSourceTokenIdentityValid=(source,native)=>typeof source==='string'&&validNative(native,encoder.encode(source));
function findExact(root,source,bytes,native){const found=[];for(let i=0;i<native.ids.length;i++){let node=root;for(let j=i;j<native.ids.length;j++){node=node.children.get(native.ids[j]);if(!node)break;if(!node.values.length)continue;const lo=Math.min(...native.spans.slice(i,j+1).map(x=>x.start)),hi=Math.max(...native.spans.slice(i,j+1).map(x=>x.end));if(hi<=lo)continue;let raw;try{raw=decoder.decode(bytes.subarray(lo,hi));}catch{continue;}const left=raw.match(/^\s*/u)[0],right=raw.match(/\s*$/u)[0],trimmed=raw.trim();const start=lo+encoder.encode(left).length,end=hi-encoder.encode(right).length;let before,after;try{before=[...decoder.decode(bytes.subarray(0,start))].at(-1);after=[...decoder.decode(bytes.subarray(end))][0];}catch{continue;}
for(const rule of node.values){if(trimmed!==rule.sourceSpelling)continue;const c=[...trimmed];if(wordNeighbor(c[0])&&wordNeighbor(before)||wordNeighbor(c.at(-1))&&wordNeighbor(after))continue;found.push({rule,start,end,sourceTokenIndices:Array.from({length:j-i+1},(_,k)=>i+k)});}}
}return found;}
const noGenerator=(status,reason,extra={})=>Object.freeze({status,reason,generatorCalls:0,mayUseUnconstrainedGenerator:false,...extra});
// Exact active canonical pairs are independently bound before model decoding.
// Reuse the already-proven native target/source paths, never a second target
// text pack. A new active origin applies to the canonical raw source only;
// historical synthetic scoped aliases cannot inherit that origin.
function currentCanonicalPairs(catalog){
 const authority=catalog.effectiveCanonicalAuthority;if(!authority)return null;
 if(authority.schema!=='current-effective-canonical-native-positive-v1'||!/^([a-f0-9]{64})$/u.test(authority.associationFileSHA)||!/^([a-f0-9]{64})$/u.test(authority.positiveIndexSHA)||!Number.isSafeInteger(authority.usablePairs)||authority.eligiblePairs!==authority.usablePairs+authority.heldDamagedPairs)throw Error('invalid current canonical authority');
 const byOrdinal=new Map(),originKey=o=>JSON.stringify([o.edition,o.page,o.kind,o.evidenceSHA]),scopeRequired=new Set(authority.sourceScopeRequiredOrdinals??[]),held=new Set(authority.heldDamagedSourceHashes??[]);
 const add=(key,e,additional=false)=>{const ref=e.targetRef;if(ref?.kind!=='pair')return;const id=ref.pairOrdinal;if(!Number.isSafeInteger(id)||!/^([a-f0-9]{64})$/u.test(ref.sourceSHA)||ref.targetSHA!==e.targetSHA||!Array.isArray(e.nativeTargetTokenIds)||!e.nativeTargetTokenIds.length)throw Error('invalid current canonical pair path');
  let r=byOrdinal.get(id);if(!r){r={...e,targetRef:{...ref,scopeRequired:scopeRequired.has(id)},sourceTokenIds:null,origins:new Map()};byOrdinal.set(id,r);}else if(r.targetRef.sourceSHA!==ref.sourceSHA||r.targetRef.targetSHA!==ref.targetSHA||!same(r.nativeTargetTokenIds,e.nativeTargetTokenIds))throw Error('conflicting current canonical pair identity');
  const base=key===ref.sourceSHA?e.baseSourceTokenIds??e.sourceTokenIds:e.baseSourceSHA===ref.sourceSHA?e.baseSourceTokenIds:null;if(base){if(r.sourceTokenIds&&!same(r.sourceTokenIds,base))throw Error('conflicting canonical native source identity');r.sourceTokenIds=base;}
  for(const o of e.sourceEvidenceRefs??[])r.origins.set(originKey(o),o);
 };
 for(const [k,e]of Object.entries(catalog.directExactSourceMap))add(k,e);
 if(!Array.isArray(catalog.additionalCanonicalPairActions)||catalog.additionalCanonicalPairActions.length!==authority.newNativePairPathCount)throw Error('current canonical pair inventory extent');
 for(const e of catalog.additionalCanonicalPairActions){if(byOrdinal.has(e.targetRef?.pairOrdinal))throw Error('duplicate additional canonical pair');add(e.baseSourceSHA,e,true);}
 if(byOrdinal.size!==authority.usablePairs||authority.priorNativePairPathCount+authority.newNativePairPathCount!==byOrdinal.size)throw Error('current canonical pair inventory extent');
 for(const extension of catalog.canonicalOriginExtensions??[]){const r=byOrdinal.get(extension.pairOrdinal);if(!r)throw Error('unbound current canonical source origin');for(const o of extension.origins??[])r.origins.set(originKey(o),o);}
 const bySource=new Map();for(const [id,r]of byOrdinal){if(!r.sourceTokenIds||!r.sourceTokenIds.length||!r.origins.size||held.has(r.targetRef.sourceSHA))throw Error('incomplete current canonical source owner');
  const e={...r,sourceEvidenceRefs:[...r.origins.values()]},key=r.targetRef.sourceSHA,all=bySource.get(key)??[];all.push(e);bySource.set(key,all);}
 for(const scoped of scopeRequired)if(!byOrdinal.has(scoped))throw Error('unknown canonical scoped pair ordinal');
 const recovered=new Map(),recoveredOrdinals=new Set();let recoveredScopes=0;
 for(const row of catalog.recoveredCanonicalPairActions??[]){const r=row.targetRef;if(r?.kind!=='recovered-pair'||r.scopeRequired!==true||!held.has(r.originalSourceSHA)||r.targetSHA!==row.targetSHA||byOrdinal.has(r.pairOrdinal)||recoveredOrdinals.has(r.pairOrdinal)||!row.sourceTokenIds?.length||!row.nativeTargetTokenIds?.length||!row.recoveredScopes?.length)throw Error('invalid recovered canonical pair');
  recoveredOrdinals.add(r.pairOrdinal);for(const o of row.recoveredScopes){if(o.kind!=='verified-recovered-source-origin'||o.logicalSourceSHA!==r.sourceSHA||o.originalSourceSHA!==r.originalSourceSHA)throw Error('invalid recovered source owner');const k=JSON.stringify([o.edition,o.page,o.role,o.evidenceSHA,o.originalSourceSHA,o.logicalSourceSHA,o.sourceProofSHA]);if(recovered.has(k))throw Error('duplicate recovered source owner');recovered.set(k,row);recoveredScopes++;}
 }
 if(recoveredOrdinals.size!==(authority.recoveredPairs??0)||recoveredScopes!==(authority.recoveredOrigins??0))throw Error('recovered canonical inventory extent');
 const retired=new Set(authority.retiredOrPendingSourceHashes??[]);if([...retired].some(h=>bySource.has(h)||held.has(h)||!/^([a-f0-9]{64})$/u.test(h)))throw Error('retired source still active');
 const retiredCanonical=new Set(authority.retiredOrPendingCanonicalHashes??[]);if([...retiredCanonical].some(h=>!/^([a-f0-9]{64})$/u.test(h)))throw Error('invalid retired normalized source');
 return {bySource,held,authority,recovered,retired,retiredCanonical};
}
export function createNativeApprovedSourceDecision(catalog,{heldSourceHashes=[],protectedWireSourceHashes=[],nativeIdentityOnly=false}={}){
 if(catalog?.schema!=='mozilla-native-all-current-source-authoritative-positive-selection-v1'||catalog.negativeChoicesEncoded!==0||catalog.final35Unused!==true)throw Error('invalid native approved semantic catalog');
 const direct=new Map(Object.entries(catalog.directExactSourceMap)),base=new Map(),termTrie=trie(),contextTrie=trie();const canonical=nativeIdentityOnly?currentCanonicalPairs(catalog):null;const held=new Set([...heldSourceHashes,...(canonical?.held??[])]),wire=new Set(protectedWireSourceHashes);
 for(const e of direct.values())if(e.baseSourceTokenIds){if(!base.has(e.baseSourceSHA))base.set(e.baseSourceSHA,[]);base.get(e.baseSourceSHA).push(e);}
 const add=(r,authority)=>{const value={...r,authority};for(const ids of r.sourceTokenVariants)trieAdd(termTrie,ids,value);};
 for(const r of catalog.standaloneApprovedTermContextActions)add(r,'exact-approved-standalone-glossary');
 for(const r of catalog.v16ContextualPositiveActions)add(r,'verified-v16-source-context');
 for(const r of catalog.v16EscContextWitnesses)for(const ids of r.sourceTokenVariants)trieAdd(contextTrie,ids,r);
 const selected=async e=>{if(nativeIdentityOnly){if(!/^[a-f0-9]{64}$/u.test(e.targetSHA??''))return noGenerator('unresolved','shared-approved-target-identity-mismatch');return noGenerator('exact-approved-source','single approved source-conditioned choice',{targetSHA:e.targetSHA,targetRef:e.targetRef,targetTokenIds:e.nativeTargetTokenIds,sourceOrdinal:e.ordinal,allowedMeaningCount:1,selectedBeforeGeneration:true});}const target=e.target;if(typeof target!=='string'||e.targetSHA&&await SHA(encoder.encode(target))!==e.targetSHA)return noGenerator('unresolved','shared-approved-target-identity-mismatch');return noGenerator('exact-approved-source','single approved source-conditioned choice',{target,targetTokenIds:e.nativeTargetTokenIds,sourceOrdinal:e.ordinal,allowedMeaningCount:1,selectedBeforeGeneration:true});};
 function actionsFor(source,bytes,native,scope){const profile=scopeProfile(scope);const context=findExact(contextTrie,source,bytes,native).length>0;const candidates=findExact(termTrie,source,bytes,native),accepted=[],rejected=[];const exactBySpan=new Map();for(const c of candidates){const key=c.start+'|'+c.end;let x=exactBySpan.get(key);if(!x){x={start:c.start,end:c.end,options:[],rejected:[]};exactBySpan.set(key,x);}const r=c.rule;let reason=null;if(!profile||!r.requiredProfiles.includes(profile))reason='unverified-source-profile';if(r.requiresEscContext&&!context)reason='missing-approved-esc-context';if(reason){x.rejected.push(reason);continue;}let o=x.options.find(z=>z.approvedTarget===r.approvedTarget);if(!o){o={approvedTarget:r.approvedTarget,targetTokenVariants:[],sourceTokenIndices:c.sourceTokenIndices,authority:new Set()};x.options.push(o);}o.authority.add(r.authority);for(const ids of r.approvedTargetTokenVariants)if(!o.targetTokenVariants.some(x=>same(x,ids)))o.targetTokenVariants.push(ids);}
 for(const x of exactBySpan.values()){if(x.options.length===1){const o=x.options[0];accepted.push({sourceStartByte:x.start,sourceEndByte:x.end,sourceTokenIndices:o.sourceTokenIndices,approvedTarget:o.approvedTarget,targetTokenVariants:o.targetTokenVariants,authority:[...o.authority],semantic:true,allowedMeaningCount:1,selectionBeforeGeneration:true});}else if(x.options.length>1)rejected.push({start:x.start,end:x.end,reason:'multiple-approved-meanings-require-precise-source-scope'});else rejected.push({start:x.start,end:x.end,reason:x.rejected[0]||'no-approved-scope'});}
 // Longest exact *approved* whole occurrence takes precedence over its
 // contained shorter terms. Crossing overlaps remain unresolved, never guessed.
 accepted.sort((a,b)=>(b.sourceEndByte-b.sourceStartByte)-(a.sourceEndByte-a.sourceStartByte)||a.sourceStartByte-b.sourceStartByte);const result=[];for(const a of accepted){if(result.some(b=>b.sourceStartByte<=a.sourceStartByte&&b.sourceEndByte>=a.sourceEndByte))continue;if(result.some(b=>b.sourceStartByte<a.sourceEndByte&&a.sourceStartByte<b.sourceEndByte)){rejected.push({start:a.sourceStartByte,end:a.sourceEndByte,reason:'crossing-approved-source-context'});continue;}result.push(a);}result.sort((a,b)=>a.sourceStartByte-b.sourceStartByte);const remainingRejected=rejected.filter(a=>!result.some(b=>b.sourceStartByte<=a.start&&b.sourceEndByte>=a.end));return {actions:result,rejected:remainingRejected};}
 async function decide(source,native,scope=null){if(typeof source!=='string'||!source.trim())return noGenerator('unresolved','empty-or-invalid-source');const bytes=encoder.encode(source),hash=await SHA(bytes);if(canonical?.retired.has(hash)||canonical?.retiredCanonical.size&&canonical.retiredCanonical.has(await SHA(encoder.encode(source.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim()))))return noGenerator('unresolved','retired-or-pending-exact-source-meaning',{approvedMeaningCount:0});if(held.has(hash)||source.includes('\uFFFD'))return noGenerator('unresolved','original-logical-source-damaged');if(wire.has(hash))return noGenerator('unresolved','synthetic-protected-wire-is-not-semantic-source');if(!validNative(native,bytes))return noGenerator('unresolved','native-source-token-identity-invalid');if(scope?.kind==='invalid-recovered-source-origin')return noGenerator('unresolved','recovered-source-owner-unverified');
 if(scope?.kind==='verified-recovered-source-origin'){
 const expected=await SHA(encoder.encode(JSON.stringify(['native-recovered-source-scope-v1',scope.edition,scope.page,scope.role,scope.originalSourceSHA,scope.logicalSourceSHA,scope.evidenceSHA])));
 const k=JSON.stringify([scope.edition,scope.page,scope.role,scope.evidenceSHA,scope.originalSourceSHA,scope.logicalSourceSHA,scope.sourceProofSHA]),e=canonical?.recovered.get(k);
 if(!e||expected!==scope.sourceProofSHA||hash!==scope.logicalSourceSHA||!same(e.sourceTokenIds,native.ids))return noGenerator('unresolved','recovered-source-owner-unverified');
 return selected(e);
 }const canonicalEntries=canonical?.bySource.get(hash);if(canonicalEntries){
  const valid=canonicalEntries.filter(e=>same(e.sourceTokenIds,native.ids));if(valid.length!==canonicalEntries.length)return noGenerator('unresolved','exact-source-native-token-identity-mismatch',{approvedMeaningCount:0});
  let scoped;if(scope?.kind==='verified-source-origin')scoped=valid.filter(e=>e.sourceEvidenceRefs.some(o=>originMatches(scope,o)));
  else scoped=valid.length===1&&!valid[0].targetRef.scopeRequired?valid:[];
  const meanings=new Map(scoped.map(e=>[e.targetSHA,e]));if(meanings.size!==1)return noGenerator('unresolved','scoped-source-no-unique-approved-meaning',{approvedMeaningCount:meanings.size});
  return selected(meanings.values().next().value);
 }const e=direct.get(hash);if(e){if(!same(e.sourceTokenIds,native.ids))return noGenerator('unresolved','exact-source-native-token-identity-mismatch');if(!exactScope(e,scope))return noGenerator('unresolved','exact-known-source-requires-verified-scope');return selected(e);}
 const scoped=base.get(hash);if(scoped){const choices=scoped.filter(x=>same(x.baseSourceTokenIds,native.ids)&&exactScope(x,scope));const meanings=new Map(choices.map(c=>[nativeIdentityOnly?c.targetSHA:c.target,c]));if(meanings.size===1)return selected(meanings.values().next().value);return noGenerator('unresolved','scoped-source-no-unique-approved-meaning',{approvedMeaningCount:meanings.size});}
 const plan=actionsFor(source,bytes,native,scope);if(plan.rejected.length)return noGenerator('unresolved','source-context-not-uniquely-approved',{approvedActions:plan.actions,rejected:plan.rejected});if(!plan.actions.length)return noGenerator('unresolved','no-approved-source-relation');return noGenerator('native-source-action-plan','approved-source-choices-only; contextual engine required',{sourceSHA:hash,approvedActions:plan.actions,unconstrainedGenerationForbidden:true});}
 function planNovelTerms(source,native,scope){const bytes=encoder.encode(source);if(!validNative(native,bytes))return {actions:[],rejected:[{reason:'invalid-native-source'}]};return actionsFor(source,bytes,native,scope);}
 return Object.freeze({decide,planNovelTerms,catalogSHA:catalog.sourceCorpusSHA,counts:{direct:direct.size,scopedBase:base.size,glossary:catalog.standaloneApprovedTermContextActions.length,v16:catalog.v16ContextualPositiveActions.length}});
}

// The production-shaped index stores only source/action identity and canonical
// record references. The one shared approved source pack remains authoritative;
// no second translated corpus is required. Caller supplies its already-verified
// immutable pack SHA and ordinal resolver, not unverified external text.
export function createNativeApprovedSourceDecisionFromSharedIndex(index,{verifiedSharedCorpusSHA,resolveOrdinal,heldSourceHashes=[],protectedWireSourceHashes=[]}={}){
 if(index?.schema!=='mozilla-native-approved-source-shared-canonical-index-v1'||index.requiresSingleSharedCanonicalSourcePack!==true||verifiedSharedCorpusSHA!==index.sourceCorpusSHA||typeof resolveOrdinal!=='function')throw Error('shared approved canonical source pack identity mismatch');
 const direct={};for(const [key,e] of Object.entries(index.directExactSourceMap)){
  const get=()=>{const x=resolveOrdinal(e.ordinal);if(!x||x.ordinal!==e.ordinal||x.kind!==e.kind)throw Error('shared approved record identity mismatch');return x;};
  const entry={...e};Object.defineProperties(entry,{target:{get:()=>get().target},sourceEvidenceRefs:{get:()=>get().origins}});direct[key]=entry;
 }
 const terms=index.standaloneApprovedTermContextActions.map(e=>{const x=resolveOrdinal(e.ordinal);if(!x||x.ordinal!==e.ordinal||x.kind!=='approved-glossary')throw Error('shared glossary row identity mismatch');return {...e,sourceSpelling:x.source,approvedTarget:x.target};});
 return createNativeApprovedSourceDecision({...index,schema:'mozilla-native-all-current-source-authoritative-positive-selection-v1',directExactSourceMap:direct,standaloneApprovedTermContextActions:terms},{heldSourceHashes,protectedWireSourceHashes});
}

// Product-native index contains authenticated target references and model IDs,
// never a second complete bilingual target pack. The app resolves the exact
// canonical display target from its already installed authoritative registry.
export function createTrainedMozillaProductSelection(index){
 if(index?.schema!=='trained-mozilla-product-native-ref-index-v1'||index.negativeChoicesEncoded!==0)throw Error('invalid trained model product index');
 return createNativeApprovedSourceDecision({...index,schema:'mozilla-native-all-current-source-authoritative-positive-selection-v1'},{nativeIdentityOnly:true});
}

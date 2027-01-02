import{memoSynchronousNativeSourceRead}from './native-synchronous-source-read-fence.mjs';
import {readPublisherShortLabelRelation} from './publisher-short-labels-relations.mjs';
import {readNativeRunInCelsiusPhysicalRows} from './native-run-in-celsius-source.mjs';
import {isRetiredFo13FragmentAssociation,isSupersededFo13Page4Target} from './current-fo13-figure-source.mjs';
import {currentRitExitRevision} from './current-rit-exit-semantic-revision.mjs';
import {currentFo07Step27Revision} from './current-fo07-step27-semantic-revision.mjs';
import {currentFo20BrandWholeRevision} from './current-fo20-brand-whole-semantic-revision.mjs';
import {currentFo22GritRevision,currentUtahFullTitleRecovery,currentUtahDuplicateTitleProof} from './current-r7-known-source-revisions.mjs';
// Exact source-qualified lookup, derived from independently accepted page
// snapshots. One bilingual pair, many source origins. No paint, save, or
// automatic cross-document approval; an unseen context is not a match.
import pack from './reviewed-accepted-page-associations.json' with {type:'json'};
import positive from './positive-approved-semantic-reference-index.json' with {type:'json'};
import {requiresIndependentApprovedSourceRole} from './approved-domain-relations.mjs';
import {captureNativeItemOwnershipRowsForDocument} from './native-item-ownership.mjs';
import {captureFo10TiledCoverSourceOwners} from './fo10-tiled-cover-source.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {currentRequiredReadingEquivalent} from './current-required-reading-equivalence.mjs';
import {exactSourceSHA256} from './bounded-source-sha.mjs';
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const pairKey=(s,t)=>s+':'+t;
const pageKey=(e,p)=>e+':'+p;
let compiled;
function index(){
 if(compiled)return compiled;
 const pairs=new Map(),origins=new Map(),seeds=new Map(),pairIndices=new Map(),wholeByPage=new Map(),inactiveOriginKeys=new Set(),historicalValidation=new Map();
 if(!positiveIndex())throw Error('Missing current approved source authority');
 if(pack.schema!=='accepted-page-associations-v1'||!hex(pack.ledgerSHA))throw Error('Invalid accepted association pack');
 for(const [index,p] of pack.pairs.entries()){
  const k=pairKey(p.sourceSHA,p.targetSHA);
  if(!hex(p.sourceSHA)||!hex(p.targetSHA)||typeof p.translation!=='string'||historicalValidation.has(k))throw Error('Duplicate or invalid accepted pair');
  historicalValidation.set(k,p);
  const active=eligible(index)&&!(index===currentUtahFullTitleRecovery.retiredDuplicatePairOrdinal&&currentUtahDuplicateTitleProof(pack));
  if(active){pairs.set(k,p);pairIndices.set(k,index);}
  for(const o of p.origins){
   if(!hex(o.edition)||!hex(o.evidenceSHA)||!Number.isSafeInteger(o.page)||o.page<1||!['body','body-group','image'].includes(o.kind))throw Error('Invalid source origin');
   const k=pageKey(o.edition,o.page)+':'+o.kind+':'+p.sourceSHA;
   // Private historical records are not active candidates. Retain only the
   // source-scope hash to prevent fallback into a foreign current meaning.
   if(!active){inactiveOriginKeys.add(k);continue;}
   const list=origins.get(k)??[];
   if(list.some(x=>x.p===p))throw Error('Duplicate source origin');
   list.push({p,o});origins.set(k,list);
   if(o.kind==='body-group'){const key=pageKey(o.edition,o.page),groups=wholeByPage.get(key)??[];groups.push({p,o});wholeByPage.set(key,groups);}
  }
 }
 for(const s of pack.seeds){
  const pair=pairKey(s.unitSha,s.targetSha),p=historicalValidation.get(pair),k=pageKey(s.edition,s.page);
  if(!p||!hex(s.pageSha)||!hex(s.reviewSha)||!p.origins.some(o=>o.kind==='body'&&o.edition===s.edition&&o.page===s.page))throw Error('Seed lacks an accepted source origin');
  if(!pairs.has(pair))continue;
  const list=seeds.get(k)??[];if(list.some(x=>x.unitSha===s.unitSha))throw Error('Ambiguous seed');
  list.push(s);seeds.set(k,list);
 }
 return compiled={pairs,origins,seeds,pairIndices,wholeByPage,inactiveOriginKeys};
}
function targetCurrent(p){return exactSourceSHA256(p.translation)===p.targetSHA;}
// Source-semantic revisions supersede the effective installed association,
// not the historical actual frame evidence. The old pair remains readable
// only to historical frame auditors, never as an active semantic candidate.
// This reviewed current correction is text only; a new frame must obtain
// its own visual evidence rather than inherit the older paint.
const semanticCorrectionRows=Object.freeze([Object.freeze({
 edition:'e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3',page:3,kind:'body',
 sourceSHA:'6622d32743b046fcf9087555e80ee6ca84ad0f6f0a12ab5d264635a2fd2aa748',priorTargetSHA:'858444cdfd7d66534dbc78b17d6e859e74424f899815c8b58ac3941b2d9ad124',priorEvidenceSHA:'53fc7e27a9c2c3dbc3a14e465f87f23b7fce174239858d4df49c01b3f1be4003',
 targetSHA:'d0fd091aba7d3e2753587015b935c9a454c066a9877dc6ffc5aaf83b3c6a4366',translation:'圖 7：準備用稍微沾濕的 UltraSOLV® 無塵清潔海綿擦拭腔室內襯。',
 role:'chamber-liner-native-caption',evidenceSHA:'580758e665f98a5b706b698d21e16009395c21cba697961165d3eda2eb14d256'
}),Object.freeze({
 edition:'fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899',page:3,kind:'body',
 sourceSHA:'3dd432d31bc41886cde56bedf5acdc522b7691331ce5dd3955d01fa5664610a9',priorTargetSHA:'2ed191e4250ea5e6995f8649ae9db6029e67afe72782a02f4537bcf021730b61',priorEvidenceSHA:'ca6d1cfee3d40f59e3a8801ebaa4663d3aedf418d6ed69fcf1406407ff1cb08f',
 targetSHA:'10b8ee495be80f16460a3207640a45ab0ba37fcdbb1406f07a9ad00a60e9cf11',translation:'電源線\n訊號線\n歧管',
 role:'fo13-native-three-figure-labels',evidenceSHA:'a7267ea4e9a5bc4d53a49f78fb7f396b085e1824ee3eddd8d7bb58f761ac6235'
}),currentRitExitRevision,currentFo07Step27Revision,currentFo20BrandWholeRevision,currentFo22GritRevision]);
const semanticCorrections=new Map(semanticCorrectionRows.map(r=>[pairKey(r.sourceSHA,r.priorTargetSHA),r]));
function effectivePair(p,o=null,source=null){
 if(isRetiredFo13FragmentAssociation(p))return null;
 const c=semanticCorrections.get(pairKey(p.sourceSHA,p.targetSHA));if(!c)return p;
 const origins=p.origins;
 if(c===currentFo20BrandWholeRevision){
  const term=pack.pairs[c.approvedTermOrdinal],members=c.memberPairOrdinals.map(i=>pack.pairs[i]);
  if(term?.targetSHA!==c.approvedTermSHA||!targetCurrent(term)||term.origins.length!==61||members.some((m,i)=>!m||!targetCurrent(m)||m.targetSHA!==c.memberTargetSHA[i]||!m.origins.some(o=>o.edition===c.edition&&o.page===c.page&&o.kind==='body'))||members.map(m=>m.translation).join('')!==c.translation||!c.translation.includes(term.translation))return null;
 }
 if(!targetCurrent(p)||origins.length!==1||!origins.some(r=>r.edition===c.edition&&r.page===c.page&&r.kind===c.kind&&r.evidenceSHA===c.priorEvidenceSHA)||
    o&&(o.edition!==c.edition||o.page!==c.page||o.kind!==c.kind||o.evidenceSHA!==c.priorEvidenceSHA)||
    exactSourceSHA256(c.translation)!==c.targetSHA||exactSourceSHA256(JSON.stringify(['accepted-native-source-semantic-correction-v1',c.edition,c.page,c.kind,c.sourceSHA,c.priorTargetSHA,c.targetSHA,c.priorEvidenceSHA,c.role]))!==c.evidenceSHA||
    source!==null&&exactSourceSHA256(source)!==c.sourceSHA)return null;
 return Object.freeze({...p,translation:c.translation,targetSHA:c.targetSHA,semanticCorrection:c});
}

// Compile exactly one current approved source relation before any generic
// domain grammar is consulted. This is source text authority only; it never
// creates a native owner, paint/Save receipt or user override.
export function compileCurrentApprovedDomainSource(source,{edition,page,kind}={}){
 try{
  if(typeof source!=='string'||!source.trim()||!positiveIndex())return null;
  const s=exactSourceSHA256(source),ix=index(),kinds=['body','body-group','image'];
  if(hex(edition)&&Number.isSafeInteger(page)&&page>0){
   const wanted=kinds.includes(kind)?[kind]:kinds,choices=new Map();let known=false;
   for(const role of wanted){const key=pageKey(edition,page)+':'+role+':'+s,rows=ix.origins.get(key)??[];
    if(rows.length||ix.inactiveOriginKeys.has(key))known=true;
    if(rows.length>1)return Object.freeze({state:'known-current-held'});
    if(rows.length===1){const {p,o}=rows[0],effective=effectivePair(p,o,source);if(!effective||!targetCurrent(effective))return Object.freeze({state:'known-current-held'});
     choices.set(effective.targetSHA,effective.translation);}
   }
   if(known)return choices.size===1?Object.freeze({state:'approved-current-scope',target:choices.values().next().value}):Object.freeze({state:'known-current-held'});
  }
  return null;
 }catch{return Object.freeze({state:'known-current-held'});}
}
export function hasCurrentApprovedAssociationBinding({edition,page,kind,sourceSHA,targetSHA}={}){
 try{if(!positiveIndex()||!hex(edition)||!hex(sourceSHA)||!hex(targetSHA)||!Number.isSafeInteger(page))return false;const rows=index().origins.get(pageKey(edition,page)+':'+kind+':'+sourceSHA);if(rows?.length!==1)return false;const {p,o}=rows[0],effective=effectivePair(p,o);return !!effective&&targetCurrent(effective)&&effective.targetSHA===targetSHA;}catch{return false;}
}
export function readAcceptedPageAssociation({edition,page,kind,source}={}){
 const s=exactSourceSHA256(source);if(!s||!hex(edition)||!Number.isSafeInteger(page)||!positiveIndex())return null;
 const list=index().origins.get(pageKey(edition,page)+':'+kind+':'+s);
 if(list?.length!==1||!targetCurrent(list[0].p))return null;
 const {p:prior,o}=list[0],p=effectivePair(prior,o,source);if(!p)return null;return Object.freeze({sourceSHA:p.sourceSHA,targetSHA:p.targetSHA,translation:p.translation,evidenceSHA:p.semanticCorrection?.evidenceSHA??o.evidenceSHA,...(p.semanticCorrection?{semanticCorrection:true,priorTargetSHA:prior.targetSHA,priorEvidenceSHA:o.evidenceSHA}:{}),edition,page,kind,paintAuthority:false,saveAuthority:false,automaticStore:false});
}
// Source-bound supersession of one older independently reviewed reading.
// Retain the historical record for audit, never offer its superseded target
// alongside the current positive authority in this exact original scope.
export function isSupersededCurrentNativeBodyTarget({edition,page,source,targetSHA}={}){
 const f=currentFo07Step27Revision;
 if(edition===f.edition&&page===f.page&&exactSourceSHA256(source)===f.sourceSHA&&[f.priorTargetSHA,f.historicalWrongVisibleTargetSHA].includes(targetSHA)){
  const a=readAcceptedPageAssociation({edition,page,kind:'body',source});
  return a?.targetSHA===f.targetSHA&&a.evidenceSHA===f.evidenceSHA;
 }
 if(isSupersededFo13Page4Target({edition,page,sourceSHA:exactSourceSHA256(source),targetSHA}))return true;
 if(edition!=='817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc'||page!==3||exactSourceSHA256(source)!=='05a88cacecc6a24e15d0127b0f9d14c6dabfe8b3373b397026e18e4eeaa127f3'||targetSHA!=='63bccceac3ce049fcf8fdb4e1f524519b1272d06e1427503f9c1c7d2a1a4e258')return false;
 const a=readAcceptedPageAssociation({edition,page,kind:'body',source}),p=readPositiveApprovedSense(source,{edition,page,kind:'body'});
 return a?.targetSHA==='468ff5e111c9d7ecfa663155d13be53b3881f0cc7823fdf6ac0a76f6359346bd'&&p?.scope==='exact-source-origin'&&p.targetSHA===a.targetSHA;
}
// This is an admission decision, not a generated-target filter. A unique
// current exact original source approval may outrank a packaged older reading
// or general publisher rule. The caller still proves current native ownership
// and preserves private/user/source conflicts and stronger native roles.
export function exactCurrentApprovedNativeBodyAuthority(approved,{edition,page,source}={}){
 try{const a=readAcceptedPageAssociation({edition,page,kind:'body',source}),p=readPositiveApprovedSense(source,{edition,page,kind:'body'});return !!a&&p?.scope==='exact-source-origin'&&p.targetSHA===a.targetSHA&&approved?.sourceSHA===a.sourceSHA&&approved.targetSHA===a.targetSHA&&approved.translation===a.translation&&approved.evidenceSHA===a.evidenceSHA&&approved.edition===edition&&approved.page===page&&approved.kind==='body';}catch{return false;}
}
// Page-scoped approved whole target candidates for exact retained native
// owner-vector reconstruction. These are only candidate target prefixes;
// callers still rebind the complete current source SHA and approved origin.
export function acceptedBodyGroupTargetsForPage(edition,page){
 try{if(!hex(edition)||!Number.isSafeInteger(page)||!positiveIndex())return [];
 const ix=index();return Object.freeze((ix.wholeByPage.get(pageKey(edition,page))??[]).flatMap(({p,o})=>{const effective=effectivePair(p,o),n=ix.pairIndices.get(pairKey(p.sourceSHA,p.targetSHA));return effective&&eligible(n)&&targetCurrent(effective)&&(ix.origins.get(pageKey(edition,page)+':body-group:'+p.sourceSHA)?.length===1)?[effective.translation]:[];}));}
 catch{return [];}
}
export function acceptedReviewedContextualSeedsForPage(edition,page){
 if(!positiveIndex())return [];const i=index();return (i.seeds.get(pageKey(edition,page))??[]).flatMap(s=>{const p=i.pairs.get(pairKey(s.unitSha,s.targetSha));return targetCurrent(p)&&!isRetiredFo13FragmentAssociation(p)&&!semanticCorrections.has(pairKey(p.sourceSHA,p.targetSHA))?[Object.freeze({...s,translation:p.translation})]:[];});
}

// Closed positive references are compiled from the existing independently
// approved source pack, never a second bilingual catalogue. The index
// contains only normalized-source digests, pair ordinals and a membership
// bitset, plus source keys requiring scope. No negative sense candidates.
let positiveBits,scopeKeys;
const canonicalKey=s=>exactSourceSHA256(s.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim());
function positiveIndex(){
 if(positiveBits)return true;
 if(positive.schema!=='exact-current-positive-reference-index-v1'||positive.sourceOnly!==true||positive.automaticStore!==false||positive.paintAuthority!==false||positive.saveAuthority!==false||positive.associationLedgerSHA!==pack.ledgerSHA||positive.pairCount!==pack.pairs.length)return false;
 try{
  const bits=atob(positive.eligibleBits);if(bits.length!==Math.ceil(pack.pairs.length/8))return false;
  positiveBits=Uint8Array.from(bits,x=>x.charCodeAt(0));scopeKeys=new Set(positive.scopeRequired);return true;
 }catch{return false;}
}
const eligible=i=>Number.isSafeInteger(i)&&i>=0&&i<pack.pairs.length&&(positiveBits[i>>3]&(1<<(i%8)))!==0;
const answer=(p,scope)=>Object.freeze({status:'approved-sense',translation:p.translation,sourceSHA:p.sourceSHA,targetSHA:p.targetSHA,scope,candidateCount:1,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
export function readPositiveApprovedSense(source,{edition,page,kind}={}){
 if(typeof source!=='string'||!source.trim()||!positiveIndex())return null;
 if(hex(edition)&&Number.isSafeInteger(page)&&kind){
  const key=exactSourceSHA256(source),scopeKey=pageKey(edition,page)+':'+kind+':'+key,ix=index(),rows=ix.origins.get(scopeKey);
  if(!rows?.length&&ix.inactiveOriginKeys.has(scopeKey))return Object.freeze({status:'approved-scope-required',candidateCount:0});
  // Never turn an unresolved exact source occurrence into an unrelated
  // default. This is positive source admission, not a generated filter.
  if(rows?.length>0){
   if(rows.length!==1)return Object.freeze({status:'approved-scope-required',candidateCount:0});
   const prior=rows[0].p,i=index().pairIndices.get(pairKey(prior.sourceSHA,prior.targetSHA)),p=effectivePair(prior,rows[0].o,source);
   return p&&eligible(i)&&targetCurrent(p)?answer(p,'exact-source-origin'):Object.freeze({status:'approved-scope-required',candidateCount:0});
  }
 }
 const key=canonicalKey(source);
 if(scopeKeys.has(key))return Object.freeze({status:'approved-scope-required',candidateCount:0});
 const i=Object.hasOwn(positive.canonicalRefs,key)?positive.canonicalRefs[key]:null;
 if(!eligible(i))return null;const p=effectivePair(pack.pairs[i],null,source);
 return p&&targetCurrent(p)?answer(p,'unique-approved-technical-sense'):null;
}

// The accepted archive has legitimate whole-owner readings as well as
// historical alignment groups. A current single native owner can reuse
// the approved *text* without borrowing the old translated bitmap or any
// inferred prior-snapshot position. This source-only route must run before
// splitting a full caption or yielding to a historical alignment group.
// A closed publisher label joining two printed part identifiers is a
// source semantic relation, not an unchanged printed literal. Retain both
// identifiers exactly, and admit only an existing publisher-table target;
// never infer a new SKU relation from its shape alone.
function closedPublisherPartConjunction(source,context,ordinal,edition,page){
 const m=typeof source==='string'&&source.match(/^([A-Z]{2,}[0-9][A-Z0-9-]*) and ([A-Z]{2,}[0-9][A-Z0-9-]*)$/u);if(!m||m[1]===m[2])return null;
 const lines=context.nativePageLines,translation=readPublisherShortLabelRelation(source,{...context,sourceOrdinal:ordinal,prev:lines[ordinal-1],prev2:lines[ordinal-2],next:lines[ordinal+1],next2:lines[ordinal+2]});
 if(translation!==m[1]+' 及 '+m[2])return null;
 const sourceSHA=exactSourceSHA256(source),targetSHA=exactSourceSHA256(translation);if(!sourceSHA||!targetSHA)return null;
 return Object.freeze({sourceSHA,targetSHA,translation,edition,page,kind:'body',closedSourceRelation:'publisher-part-conjunction',relationProofSHA:exactSourceSHA256(JSON.stringify(['publisher-part-conjunction',sourceSHA,targetSHA,edition,page])),sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
}
const issuedAcceptedNativeOccurrences=new WeakMap();
export function readAcceptedNativeBodyOccurrence(entry,{doc,section}={}){
 try{const r=issuedAcceptedNativeOccurrences.get(entry);return r&&(!doc||r.doc===doc)&&(!section||r.section===section)&&entry.current()===true?entry:null;}catch{return null;}
}
export function prepareAcceptedNativeBodyPage({doc,section,terms,context,current=()=>false,blocked=()=>true,ordinals=null,sourceReadFence=null}={}){
 const out=new Map();try{
  const edition=doc?.fileDigest,page=section?.p,units=section?.units,lines=context?.nativePageLines;
  if(!Array.isArray(units)||!Array.isArray(lines)||lines.length!==units.length||doc.sections?.[page-1]!==section||
    context.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.nativePageUnits!==units||context.nativePageView!==section.view||
    context.nativePageRotation!==section.view?.rotation||context.documentDigest!==edition||context.sourcePage!==page||
    !(terms instanceof Map)||Object.getPrototypeOf(terms)!==Map.prototype||typeof current!=='function'||typeof blocked!=='function'||!current())return out;
  const source=units.map(u=>u.orig),refs=units.slice(),lineRef=lines,termsStamp=JSON.stringify([...Map.prototype.entries.call(terms)]);
  const policyStamp=()=>JSON.stringify([...[terms.userKeys??[],terms.conflicts??[]].map(keys=>[...keys])]),initialPolicy=policyStamp();
  let valid=true;const fullLive=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&context.nativePageLines===lineRef&&
    units.length===refs.length&&lines.length===source.length&&refs.every((u,i)=>units[i]===u&&u.orig===source[i]&&u.text===source[i]&&lines[i]===source[i])&&
    JSON.stringify([...Map.prototype.entries.call(terms)])===termsStamp&&policyStamp()===initialPolicy;}catch{return valid=false;}};const live=()=>memoSynchronousNativeSourceRead(sourceReadFence,fullLive);
  const selected=ordinals??source.map((_,i)=>i),candidates=[],occurrences=new Map();for(const [i,s] of source.entries()){const ns=occurrences.get(s)??[];ns.push(i);occurrences.set(s,ns);}
  if(!Array.isArray(selected)||new Set(selected).size!==selected.length||!selected.every(i=>Number.isSafeInteger(i)&&i>=0&&i<source.length)||!live())return out;
  for(const i of selected){
   const s=source[i],u=units[i];if(requiresIndependentApprovedSourceRole(s))continue;
   const relevant=k=>typeof k!=='string'||!k.trim()||new RegExp('(?<![A-Za-z0-9])'+k.replace(/[.*+?^\x24{}()|[\]\\]/gu,'\\$&')+'(?![A-Za-z0-9])','iu').test(s);
   if([...(terms.userKeys??[]),...(terms.conflicts??[])].some(relevant))continue;
   const approved=readAcceptedPageAssociation({edition,page,kind:'body',source:s}),positive=readPositiveApprovedSense(s,{edition,page,kind:'body'}),conjunction=closedPublisherPartConjunction(s,context,i,edition,page),r=approved?(conjunction?.targetSHA===approved.targetSHA&&positive?.scope==='exact-source-origin'&&positive.targetSHA===approved.targetSHA?Object.freeze({...approved,closedSourceRelation:conjunction.closedSourceRelation,relationProofSHA:conjunction.relationProofSHA}):approved):(!positive||positive.status!=='approved-sense'?conjunction:null),t=r?.translation;
   if(!r||(!r.closedSourceRelation&&(positive?.scope!=='exact-source-origin'||positive.targetSHA!==r.targetSHA))||blocked(u,r)||!live()||!/[\p{Script=Han}]/u.test(t)||s===t||
    !printedNumericInvariant(s,t).exact||translationIssues(s,t,true).length||!admitsDomainSentence(s,t)||!conditionScreen(s,t)||!exactBrandOrder(s,t)||
    !acceptsApprovedEtchText(s,t)||!acceptsApprovedBrandText(s,t)||!currentRequiredReadingEquivalent(s,t,projectRequiredTerminology(s,t,terms),terms))continue;
   candidates.push([i,r]);
  }
  if(!candidates.length||!live())return out;
  const positions=[...new Set(candidates.flatMap(([i])=>occurrences.get(source[i])))],owners=captureNativeItemOwnershipRowsForDocument(doc,page,positions);
  const missing=positions.filter(i=>!owners?.has(i)&&occurrences.get(source[i]).length===1),tiled=missing.length?captureFo10TiledCoverSourceOwners(doc,page,missing):null;
  if(!owners&&!tiled||!live())return out;
  // Identical approved source words may genuinely appear at multiple
  // positions. Exact scoped meaning is shared, physical ownership is not:
  // require every repeated occurrence to have an independently current
  // exclusive native item/geometry roster. No tiled or inferred duplicate.
  const repeated=new Map();
  for(const [i,r] of candidates){
   const indices=occurrences.get(source[i]);if(indices.length<2||repeated.has(source[i]))continue;
   const proofs=indices.map(n=>owners?.get(n)),used=new Set(),geometries=new Set();
   const exact=proofs.every(p=>{const o=p?.owner;if(!o||o.role!=='native-extraction-source-items-only'||o.sourceSHA!==r.sourceSHA||!o.indices?.length||!hex(o.geometrySHA)||geometries.has(o.geometrySHA)||o.indices.some(n=>!Number.isSafeInteger(n)||used.has(n))||!p.current())return false;geometries.add(o.geometrySHA);o.indices.forEach(n=>used.add(n));return true;});
   let witness=exact;const check=()=>{try{return witness=witness&&live()&&proofs.every(p=>p.current());}catch{return witness=false;}};
   repeated.set(source[i],()=>memoSynchronousNativeSourceRead(sourceReadFence,check));
  }
  for(const [i,r] of candidates){
   const u=units[i],repeat=occurrences.get(source[i]).length>1,repeatCurrent=repeated.get(source[i]);
   let owner=owners?.get(i)??(!repeat?tiled?.get(i):null),nativePhysical=null;
   // Recovered run-in Celsius source is a separate genuine source role,
   // not an ordinary native line. Use its existing individually owned
   // physical raw rows (including raised printed glyphs) without inferring
   // generic geometry or changing the approved semantic source.
   if(!owner&&!repeat){const p=readNativeRunInCelsiusPhysicalRows(section,i);
    if(p?.current()&&p.ordinal===i&&p.members.length===1&&p.sourceSHA===r.sourceSHA&&p.source===u.orig&&p.indices?.length){nativePhysical=p;owner=Object.freeze({owner:Object.freeze({ordinal:i,sourceSHA:p.sourceSHA,geometrySHA:p.anchorSHA,indices:p.indices,role:'native-run-in-celsius-physical-source-only'}),current:p.current});}}
   if(!owner||owner.owner.sourceSHA!==r.sourceSHA||!owner.owner.indices?.length||repeat&&!repeatCurrent?.())continue;
   const exactTiled=owner.owner.role==='native-tiled-cover-source-items-only',targetCurrent=()=>{if(!exactTiled)return true;const d=Object.getOwnPropertyDescriptor(u,'tr');return !!d&&Object.hasOwn(d,'value')&&(d.value===null||d.value===r.translation);};
   let rowValid=true;const rowCurrent=()=>{try{return rowValid=rowValid&&targetCurrent()&&live()&&owner.current()&&(!repeat||repeatCurrent())&&(!r.closedSourceRelation||closedPublisherPartConjunction(source[i],context,i,edition,page)?.targetSHA===r.targetSHA)&&!blocked(u,r)&&live()&&owner.current()&&(!repeat||repeatCurrent())&&targetCurrent();}catch{return rowValid=false;}};
   if(rowCurrent()){const entry=Object.freeze({...r,ordinal:i,unit:u,source:source[i],target:r.translation,text:r.translation,nativeOwner:owner.owner,...(nativePhysical?{nativePhysical}:{}),current:rowCurrent,sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false});issuedAcceptedNativeOccurrences.set(entry,{doc,section});out.set(u,entry);}
  }
  return live()?out:new Map();
 }catch{return new Map();}
}

// Native model references reuse the current effective target, never a second
// bilingual pack. A stale ordinal/hash cannot restore a superseded target.
export function readTrainedNativeCanonicalTarget({pairOrdinal,sourceSHA,targetSHA}={}){
 if(!positiveIndex()||!eligible(pairOrdinal))return null;
 const row=pack.pairs[pairOrdinal];if(!row||row.sourceSHA!==sourceSHA)return null;
 const effective=effectivePair(row);return effective&&targetCurrent(effective)&&effective.targetSHA===targetSHA?effective.translation:null;
}

// Source hashes are exact and the current approved origin must bind the same pair.
export function readTrainedNativeCanonicalOrigin({pairOrdinal,sourceSHA,targetSHA,edition,page,role,evidenceSHA}={}){
 if(!readTrainedNativeCanonicalTarget({pairOrdinal,sourceSHA,targetSHA}))return null;
 const row=pack.pairs[pairOrdinal],p=effectivePair(row);
 return row.origins.some(o=>o.edition===edition&&o.page===page&&o.kind===role&&(p.semanticCorrection?.evidenceSHA??o.evidenceSHA)===evidenceSHA)?p.translation:null;
}

// Source-role-only rescue for independently reviewed intact native
// extraction owners. The actual immutable original edition and complete
// live page source roster are verified separately from glyph placement.
// This receipt intentionally cannot pass readAcceptedNativeBodyOccurrence:
// no native physical item, paint, save, or learning custody is minted.
import approvedNativeRosterBodySource from './current-approved-native-roster-body-source.json' with {type:'json'};
const issuedApprovedRosterBodyReadings=new WeakMap();
export function readApprovedNativeRosterBodyReading(entry,{doc,section}={}){
 try{const r=issuedApprovedRosterBodyReadings.get(entry);return r&&r.doc===doc&&r.section===section&&entry.current()===true?entry:null;}catch{return null;}
}
export function prepareApprovedNativeRosterBodyReadings({doc,section,bytes,terms,context,current=()=>false,blocked=()=>true,sourceReadFence=null}={}){
 const out=new Map();
 try{
  const data=approvedNativeRosterBodySource,edition=doc?.fileDigest,page=section?.p,units=section?.units,lines=context?.nativePageLines;
  if(data.schema!=='current-approved-native-roster-body-source-v1'||data.sourceOnly!==true||data.paintAuthority!==false||data.saveAuthority!==false||data.automaticStore!==false||
     !Array.isArray(units)||!Array.isArray(lines)||lines.length!==units.length||doc.sections?.[page-1]!==section||context.nativeDocumentRef!==doc||context.nativeSectionRef!==section||
     context.nativePageUnits!==units||context.nativePageView!==section.view||context.nativePageRotation!==section.view?.rotation||context.documentDigest!==edition||context.sourcePage!==page||
     !(terms instanceof Map)||Object.getPrototypeOf(terms)!==Map.prototype||typeof blocked!=='function'||typeof current!=='function'||current()!==true)return out;
  const matches=data.entries.filter(x=>x.edition===edition&&x.page===page&&x.sourceBytes===bytes&&x.documentPages===doc.sections.length);
  if(matches.length!==1)return out;
  const pin=matches[0],source=units.map(u=>[u.orig,u.text]),refs=units.slice(),view=section.view,geometry=()=>JSON.stringify(units.map(u=>u.boxes)),geometryStamp=geometry();
  if(!hex(pin.currentActualSourceCaptureSHA)||!hex(pin.sourceFrameSHA)||source.some(([a,b],i)=>typeof a!=='string'||a!==b||a!==lines[i])||
     exactSourceSHA256(JSON.stringify(source))!==pin.sourceRosterSHA||
     new Set(pin.rows.map(r=>r.ordinal)).size!==pin.rows.length)return out;
  let valid=true;const fullLive=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections?.[page-1]===section&&doc.sections.length===pin.documentPages&&
   section.units===units&&section.view===view&&context.nativePageLines===lines&&lines.length===refs.length&&units.length===refs.length&&
   refs.every((u,i)=>units[i]===u&&u.orig===source[i][0]&&u.text===source[i][1]&&lines[i]===source[i][0])&&geometry()===geometryStamp;}catch{return valid=false;}};
  const live=()=>memoSynchronousNativeSourceRead(sourceReadFence,fullLive);
  if(!live())return out;
  for(const row of pin.rows){
   const i=row.ordinal,u=units[i],s=source[i]?.[0];if(!u||!hex(row.priorCaptureSHA)||!hex(row.priorIndependentProofSHA)||exactSourceSHA256(s)!==row.sourceSHA||requiresIndependentApprovedSourceRole(s))continue;
   const approved=readAcceptedPageAssociation({edition,page,kind:'body',source:s}),positive=readPositiveApprovedSense(s,{edition,page,kind:'body'}),t=approved?.translation;
   if(!approved||approved.sourceSHA!==row.sourceSHA||approved.targetSHA!==row.targetSHA||approved.evidenceSHA!==row.evidenceSHA||positive?.scope!=='exact-source-origin'||positive.targetSHA!==row.targetSHA||
      typeof t!=='string'||!/[\p{Script=Han}]/u.test(t)||t===s||!printedNumericInvariant(s,t).exact||translationIssues(s,t,true).length||!admitsDomainSentence(s,t)||!conditionScreen(s,t)||!exactBrandOrder(s,t)||!acceptsApprovedEtchText(s,t)||!acceptsApprovedBrandText(s,t))continue;
   const relevant=k=>typeof k!=='string'||!k.trim()||new RegExp('(?<![A-Za-z0-9])'+k.replace(/[.*+?^\x24{}()|[\]\\]/gu,'\\$&')+'(?![A-Za-z0-9])','iu').test(s);
   let ownerLive=true;const rowCurrent=()=>{try{return ownerLive=ownerLive&&live()&&!blocked(u,approved)&&![...(terms.userKeys??[]),...(terms.conflicts??[])].some(relevant)&&currentRequiredReadingEquivalent(s,t,projectRequiredTerminology(s,t,terms),terms)&&live();}catch{return ownerLive=false;}};
   if(!rowCurrent())continue;
   const entry=Object.freeze({...approved,ordinal:i,unit:u,source:s,target:t,text:t,current:rowCurrent,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false,physicalAuthority:false,sourceRole:'independently-reviewed-intact-native-roster-owner'});
   issuedApprovedRosterBodyReadings.set(entry,{doc,section});out.set(u,entry);
  }
  return live()?out:new Map();
 }catch{return new Map();}
}

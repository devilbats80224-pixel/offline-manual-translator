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
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const pairKey=(s,t)=>s+':'+t;
const pageKey=(e,p)=>e+':'+p;
let compiled;
function index(){
 if(compiled)return compiled;
 const pairs=new Map(),origins=new Map(),seeds=new Map(),pairIndices=new Map(),wholeByPage=new Map();
 if(pack.schema!=='accepted-page-associations-v1'||!hex(pack.ledgerSHA))throw Error('Invalid accepted association pack');
 for(const [index,p] of pack.pairs.entries()){
  const k=pairKey(p.sourceSHA,p.targetSHA);
  if(!hex(p.sourceSHA)||!hex(p.targetSHA)||typeof p.translation!=='string'||pairs.has(k))throw Error('Duplicate or invalid accepted pair');
  pairs.set(k,p);pairIndices.set(k,index);
  for(const o of p.origins){
   if(!hex(o.edition)||!hex(o.evidenceSHA)||!Number.isSafeInteger(o.page)||o.page<1||!['body','body-group','image'].includes(o.kind))throw Error('Invalid source origin');
   const k=pageKey(o.edition,o.page)+':'+o.kind+':'+p.sourceSHA, list=origins.get(k)??[];
   if(list.some(x=>x.p===p))throw Error('Duplicate source origin');
   list.push({p,o});origins.set(k,list);
   if(o.kind==='body-group'){const key=pageKey(o.edition,o.page),groups=wholeByPage.get(key)??[];groups.push({p,o});wholeByPage.set(key,groups);}
  }
 }
 for(const s of pack.seeds){
  const p=pairs.get(pairKey(s.unitSha,s.targetSha)), k=pageKey(s.edition,s.page);
  if(!p||!hex(s.pageSha)||!hex(s.reviewSha)||!p.origins.some(o=>o.kind==='body'&&o.edition===s.edition&&o.page===s.page))throw Error('Seed lacks an accepted source origin');
  const list=seeds.get(k)??[];if(list.some(x=>x.unitSha===s.unitSha))throw Error('Ambiguous seed');
  list.push(s);seeds.set(k,list);
 }
 return compiled={pairs,origins,seeds,pairIndices,wholeByPage};
}
function targetCurrent(p){return boundedSourceSHA256(p.translation)===p.targetSHA;}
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
})]);
const semanticCorrections=new Map(semanticCorrectionRows.map(r=>[pairKey(r.sourceSHA,r.priorTargetSHA),r]));
function effectivePair(p,o=null,source=null){
 const c=semanticCorrections.get(pairKey(p.sourceSHA,p.targetSHA));if(!c)return p;
 const origins=p.origins;
 if(!targetCurrent(p)||origins.length!==1||!origins.some(r=>r.edition===c.edition&&r.page===c.page&&r.kind===c.kind&&r.evidenceSHA===c.priorEvidenceSHA)||
    o&&(o.edition!==c.edition||o.page!==c.page||o.kind!==c.kind||o.evidenceSHA!==c.priorEvidenceSHA)||
    boundedSourceSHA256(c.translation)!==c.targetSHA||boundedSourceSHA256(JSON.stringify(['accepted-native-source-semantic-correction-v1',c.edition,c.page,c.kind,c.sourceSHA,c.priorTargetSHA,c.targetSHA,c.priorEvidenceSHA,c.role]))!==c.evidenceSHA||
    source!==null&&boundedSourceSHA256(source)!==c.sourceSHA)return null;
 return Object.freeze({...p,translation:c.translation,targetSHA:c.targetSHA,semanticCorrection:c});
}

export function readAcceptedPageAssociation({edition,page,kind,source}={}){
 const s=boundedSourceSHA256(source);if(!s||!hex(edition)||!Number.isSafeInteger(page))return null;
 const list=index().origins.get(pageKey(edition,page)+':'+kind+':'+s);
 if(list?.length!==1||!targetCurrent(list[0].p))return null;
 const {p:prior,o}=list[0],p=effectivePair(prior,o,source);if(!p)return null;return Object.freeze({sourceSHA:p.sourceSHA,targetSHA:p.targetSHA,translation:p.translation,evidenceSHA:p.semanticCorrection?.evidenceSHA??o.evidenceSHA,...(p.semanticCorrection?{semanticCorrection:true,priorTargetSHA:prior.targetSHA,priorEvidenceSHA:o.evidenceSHA}:{}),edition,page,kind,paintAuthority:false,saveAuthority:false,automaticStore:false});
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
 const i=index();return (i.seeds.get(pageKey(edition,page))??[]).flatMap(s=>{const p=i.pairs.get(pairKey(s.unitSha,s.targetSha));return targetCurrent(p)&&!semanticCorrections.has(pairKey(p.sourceSHA,p.targetSHA))?[Object.freeze({...s,translation:p.translation})]:[];});
}

// Closed positive references are compiled from the existing independently
// approved source pack, never a second bilingual catalogue. The index
// contains only normalized-source digests, pair ordinals and a membership
// bitset, plus source keys requiring scope. No negative sense candidates.
let positiveBits,scopeKeys;
const canonicalKey=s=>boundedSourceSHA256(s.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim());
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
  const key=boundedSourceSHA256(source),rows=index().origins.get(pageKey(edition,page)+':'+kind+':'+key);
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
export function prepareAcceptedNativeBodyPage({doc,section,terms,context,current=()=>false,blocked=()=>true,ordinals=null}={}){
 const out=new Map();try{
  const edition=doc?.fileDigest,page=section?.p,units=section?.units,lines=context?.nativePageLines;
  if(!Array.isArray(units)||!Array.isArray(lines)||lines.length!==units.length||doc.sections?.[page-1]!==section||
    context.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.nativePageUnits!==units||context.nativePageView!==section.view||
    context.nativePageRotation!==section.view?.rotation||context.documentDigest!==edition||context.sourcePage!==page||
    !(terms instanceof Map)||Object.getPrototypeOf(terms)!==Map.prototype||typeof current!=='function'||typeof blocked!=='function'||!current())return out;
  const source=units.map(u=>u.orig),refs=units.slice(),lineRef=lines,termsStamp=JSON.stringify([...Map.prototype.entries.call(terms)]);
  const policyStamp=()=>JSON.stringify([...[terms.userKeys??[],terms.conflicts??[]].map(keys=>[...keys])]),initialPolicy=policyStamp();
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&context.nativePageLines===lineRef&&
    units.length===refs.length&&lines.length===source.length&&refs.every((u,i)=>units[i]===u&&u.orig===source[i]&&u.text===source[i]&&lines[i]===source[i])&&
    JSON.stringify([...Map.prototype.entries.call(terms)])===termsStamp&&policyStamp()===initialPolicy;}catch{return valid=false;}};
  const selected=ordinals??source.map((_,i)=>i),candidates=[],counts=new Map();for(const s of source)counts.set(s,(counts.get(s)??0)+1);
  if(!Array.isArray(selected)||new Set(selected).size!==selected.length||!selected.every(i=>Number.isSafeInteger(i)&&i>=0&&i<source.length)||!live())return out;
  for(const i of selected){
   const s=source[i],u=units[i];if(counts.get(s)!==1||requiresIndependentApprovedSourceRole(s))continue;
   const relevant=k=>typeof k!=='string'||!k.trim()||new RegExp('(?<![A-Za-z0-9])'+k.replace(/[.*+?^\x24{}()|[\]\\]/gu,'\\$&')+'(?![A-Za-z0-9])','iu').test(s);
   if([...(terms.userKeys??[]),...(terms.conflicts??[])].some(relevant))continue;
   const r=readAcceptedPageAssociation({edition,page,kind:'body',source:s}),positive=r&&readPositiveApprovedSense(s,{edition,page,kind:'body'}),t=r?.translation;
   if(!r||positive?.scope!=='exact-source-origin'||positive.targetSHA!==r.targetSHA||blocked(u,r)||!live()||!/[\p{Script=Han}]/u.test(t)||s===t||
    !printedNumericInvariant(s,t).exact||translationIssues(s,t,true).length||!admitsDomainSentence(s,t)||!conditionScreen(s,t)||!exactBrandOrder(s,t)||
    !acceptsApprovedEtchText(s,t)||!acceptsApprovedBrandText(s,t)||projectRequiredTerminology(s,t,terms)!==t)continue;
   candidates.push([i,r]);
  }
  if(!candidates.length||!live())return out;
  const positions=candidates.map(([i])=>i),owners=captureNativeItemOwnershipRowsForDocument(doc,page,positions);
  const missing=positions.filter(i=>!owners?.has(i)),tiled=missing.length?captureFo10TiledCoverSourceOwners(doc,page,missing):null;
  if(!owners&&!tiled||!live())return out;
  for(const [i,r] of candidates){
   const u=units[i],owner=owners?.get(i)??tiled?.get(i);if(!owner||owner.owner.sourceSHA!==r.sourceSHA||!owner.owner.indices?.length)continue;
   const exactTiled=owner.owner.role==='native-tiled-cover-source-items-only',targetCurrent=()=>{if(!exactTiled)return true;const d=Object.getOwnPropertyDescriptor(u,'tr');return !!d&&Object.hasOwn(d,'value')&&(d.value===null||d.value===r.translation);};
   let rowValid=true;const rowCurrent=()=>{try{return rowValid=rowValid&&targetCurrent()&&live()&&owner.current()&&!blocked(u,r)&&live()&&owner.current()&&targetCurrent();}catch{return rowValid=false;}};
   if(rowCurrent())out.set(u,Object.freeze({...r,text:r.translation,current:rowCurrent,sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false}));
  }
  return live()?out:new Map();
 }catch{return new Map();}
}

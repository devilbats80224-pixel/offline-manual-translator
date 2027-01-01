// Exact source-qualified lookup, derived from independently accepted page
// snapshots. One bilingual pair, many source origins. No paint, save, or
// automatic cross-document approval; an unseen context is not a match.
import pack from './reviewed-accepted-page-associations.json' with {type:'json'};
import positive from './positive-approved-semantic-reference-index.json' with {type:'json'};
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const pairKey=(s,t)=>s+':'+t;
const pageKey=(e,p)=>e+':'+p;
let compiled;
function index(){
 if(compiled)return compiled;
 const pairs=new Map(),origins=new Map(),seeds=new Map(),pairIndices=new Map();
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
  }
 }
 for(const s of pack.seeds){
  const p=pairs.get(pairKey(s.unitSha,s.targetSha)), k=pageKey(s.edition,s.page);
  if(!p||!hex(s.pageSha)||!hex(s.reviewSha)||!p.origins.some(o=>o.kind==='body'&&o.edition===s.edition&&o.page===s.page))throw Error('Seed lacks an accepted source origin');
  const list=seeds.get(k)??[];if(list.some(x=>x.unitSha===s.unitSha))throw Error('Ambiguous seed');
  list.push(s);seeds.set(k,list);
 }
 return compiled={pairs,origins,seeds,pairIndices};
}
function targetCurrent(p){return boundedSourceSHA256(p.translation)===p.targetSHA;}
export function readAcceptedPageAssociation({edition,page,kind,source}={}){
 const s=boundedSourceSHA256(source);if(!s||!hex(edition)||!Number.isSafeInteger(page))return null;
 const list=index().origins.get(pageKey(edition,page)+':'+kind+':'+s);
 if(list?.length!==1||!targetCurrent(list[0].p))return null;
 const {p,o}=list[0];return Object.freeze({sourceSHA:p.sourceSHA,targetSHA:p.targetSHA,translation:p.translation,evidenceSHA:o.evidenceSHA,edition,page,kind,paintAuthority:false,saveAuthority:false,automaticStore:false});
}
export function acceptedReviewedContextualSeedsForPage(edition,page){
 const i=index();return (i.seeds.get(pageKey(edition,page))??[]).flatMap(s=>{const p=i.pairs.get(pairKey(s.unitSha,s.targetSha));return targetCurrent(p)?[Object.freeze({...s,translation:p.translation})]:[];});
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
   const p=rows[0].p,i=index().pairIndices.get(pairKey(p.sourceSHA,p.targetSHA));
   return eligible(i)&&targetCurrent(p)?answer(p,'exact-source-origin'):Object.freeze({status:'approved-scope-required',candidateCount:0});
  }
 }
 const key=canonicalKey(source);
 if(scopeKeys.has(key))return Object.freeze({status:'approved-scope-required',candidateCount:0});
 const i=Object.hasOwn(positive.canonicalRefs,key)?positive.canonicalRefs[key]:null;
 if(!eligible(i))return null;const p=pack.pairs[i];
 return targetCurrent(p)?answer(p,'unique-approved-technical-sense'):null;
}

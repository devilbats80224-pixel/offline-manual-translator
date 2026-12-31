// Exact source-qualified lookup, derived from independently accepted page
// snapshots. One bilingual pair, many source origins. No paint, save, or
// automatic cross-document approval; an unseen context is not a match.
import pack from './reviewed-accepted-page-associations.json' with {type:'json'};
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const pairKey=(s,t)=>s+':'+t;
const pageKey=(e,p)=>e+':'+p;
let compiled;
function index(){
 if(compiled)return compiled;
 const pairs=new Map(),origins=new Map(),seeds=new Map();
 if(pack.schema!=='accepted-page-associations-v1'||!hex(pack.ledgerSHA))throw Error('Invalid accepted association pack');
 for(const p of pack.pairs){
  const k=pairKey(p.sourceSHA,p.targetSHA);
  if(!hex(p.sourceSHA)||!hex(p.targetSHA)||typeof p.translation!=='string'||pairs.has(k))throw Error('Duplicate or invalid accepted pair');
  pairs.set(k,p);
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
 return compiled={pairs,origins,seeds};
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

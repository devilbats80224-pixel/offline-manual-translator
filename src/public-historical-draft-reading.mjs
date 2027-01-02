import {readRetainedSourceAlignment} from './retained-reading-alignment.mjs';
// Public historical drafts are reading hints, never reviewed association,
// learning, original-paint or Save authority. The current document must
// independently reproduce the source and occurrence before model reuse.
import catalog from './public-historical-draft-catalog.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {isSupersededCurrentNativeBodyTarget} from './reviewed-accepted-page-associations.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {readNativeSeedLegacyOwnerMap} from './native-page-text.mjs';
import {nativeSemanticGroupCurrent} from './source-semantic-group.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const json=x=>JSON.stringify(x);
const onlyChinese=s=>typeof s==='string'&&/\p{Script=Han}/u.test(s);
let byPage,groupByPage;
function bundledPage(edition,page){
 if(typeof __LITE__!=='undefined'&&__LITE__)return [];
 if(!byPage){byPage=new Map();if(catalog.schema==='public-exact-historical-draft-v1'&&catalog.approval==='unapproved-draft'&&catalog.automaticStore===false&&catalog.paintAuthority===false)for(const row of catalog.rows){const k=row.edition+':'+row.page,rows=byPage.get(k)??[];rows.push(Object.freeze(row));byPage.set(k,rows);}}
 return byPage.get(edition+':'+page)??[];
}
// Pure occurrence matching is shareable and regression tested separately.
// Full body/owner custody is still required by the product reader below.
export function matchHistoricalDraftOccurrence(rows,sources,ordinal,pageSHA){
 if(!Array.isArray(rows)||!Array.isArray(sources)||!Number.isSafeInteger(ordinal)||ordinal<0||ordinal>=sources.length)return null;
 const source=sources[ordinal],sourceSHA=sha(source),sameSource=sources.filter(s=>s===source).length;
 const matches=rows.filter(r=>r.kind==='unit'&&r.sourceSHA===sourceSHA&&hex(r.targetSHA)&&sha(r.target)===r.targetSHA&&onlyChinese(r.target)&&r.target!==source&&(
  r.pageSHA===pageSHA&&r.ordinal===ordinal||sameSource===1&&r.previousSHA&&r.nextSHA&&sha(sources[ordinal-1])===r.previousSHA&&sha(sources[ordinal+1])===r.nextSHA));
 return matches.length===1?matches[0]:null;
}
export function prepareBundledHistoricalDraftPage({doc,section,terms,current,blocked=()=>false,maintenance=false}={}){
 try{
  if(!doc||doc.sections?.[section?.p-1]!==section||typeof current!=='function'||!current())return null;
  const edition=doc.fileDigest,page=section.p,rows=bundledPage(edition,page);
  const units=section.units,refs=units.slice(),sources=units.map(u=>u.orig),pageSHA=sha(json(sources)),owners=nativeItemOwnershipForPage(section)?.rows,aligned=readRetainedSourceAlignment({edition,page,sources});if(!owners||!pageSHA||!current()||!rows.length&&!aligned.length)return null;
  const legacyMap=readNativeSeedLegacyOwnerMap(section),oldSources=legacyMap?.current()?legacyMap.legacy.units.map(u=>u.orig):null,oldSHA=oldSources&&sha(json(oldSources)),legacyMatches=new Map();
  if(oldSHA&&oldSHA!==pageSHA){
   for(let n=0;n<oldSources.length;n++){
    const old=matchHistoricalDraftOccurrence(rows,oldSources,n,oldSHA);if(!old)continue;
    const low=Math.max(0,n-1),high=Math.min(oldSources.length-1,n+1),range=Array.from({length:high-low+1},(_,i)=>low+i),mapped=legacyMap.map(range);
    if(!mapped)continue;const i=mapped[n-low];if(sources[i]!==oldSources[n]||sources.filter(x=>x===sources[i]).length!==1||(n===0)!==(i===0)||(n===oldSources.length-1)!==(i===sources.length-1)||oldSources[n-1]!==sources[i-1]||oldSources[n+1]!==sources[i+1])continue;
    if(!legacyMatches.has(i))legacyMatches.set(i,old);else if(legacyMatches.get(i)?.targetSHA!==old.targetSHA)legacyMatches.set(i,null);
   }
  }
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units===units&&units.length===refs.length&&units.every((u,i)=>u===refs[i]&&u.orig===sources[i]&&u.text===sources[i]);}catch{return valid=false;}};
  const quality=(source,r)=>{if(!onlyChinese(r.target)||sha(r.target)!==r.targetSHA||isSupersededCurrentNativeBodyTarget({edition,page,source,targetSHA:r.targetSHA}))return null;const text=projectRequiredTerminology(source,r.target,terms,{retainHeldReading:r.sourceOnly===true});
   const narrow=onlyChinese(text)&&text!==source&&printedNumericInvariant(source,text).exact&&!translationIssues(source,text,maintenance).length&&admitsDomainSentence(source,text)&&acceptsApprovedEtchText(source,text)&&acceptsApprovedBrandText(source,text);
   // Individually checked, immutable exact-edition draft records may
   // remain readable despite a conservative lexical classifier; they
   // never supply translated ink, a learning pair, or Save authority.
   // Any actual printed identifier/value/operator/order mismatch still
   // rejects. A manually confirmed reading is not semantic approval.
   if(!narrow){
    const n=printedNumericInvariant(source,text);
    return r.manualReadingOnly===true&&r.reviewOnly===true&&r.sourceOnly===true&&onlyChinese(text)&&text!==source&&n.valuesMatch&&n.identifiersMatch&&n.operatorsMatch&&n.rawOrderMatch?text:null;
   }
   // A prior actually translated but not fully screened source reading
   // remains explicitly review-only. It is not a native-paint or learning
   // target; do not run the model again solely because a same-source
   // condition/brand-order screen requests human review.
   return conditionScreen(source,text)&&exactBrandOrder(source,text)||r.reviewOnly===true&&r.sourceOnly===true?text:null;
  };
  const unitCurrent=(ordinal)=>{const u=units[ordinal],owner=owners[ordinal];return !!u&&owner?.role==='native-extraction-source-items-only'&&owner.sourceSHA===sha(sources[ordinal])&&owner.indices?.length>0&&!blocked(u);};
  return Object.freeze({readUnit(u){try{if(!live())return null;const i=units.indexOf(u);if(!unitCurrent(i))return null;const direct=matchHistoricalDraftOccurrence(rows,sources,i,pageSHA),r=direct??(legacyMap?.current()?legacyMatches.get(i):null),text=r&&quality(sources[i],r);if(!text)return null;const current=()=>live()&&unitCurrent(i)&&u===units[i]&&u.orig===sources[i]&&(direct||legacyMap?.current())&&live();return current()?Object.freeze({text,current,sourceOnly:r.sourceOnly===true,review:true,automaticStore:false,paintAuthority:false}):null;}catch{return null;}},
   readRecoveredGroups(){try{
    if(!live())return [];
    if(!groupByPage){groupByPage=new Map();for(const g of catalog.recoveredGroups??[]){const k=g.edition+':'+g.page,a=groupByPage.get(k)??[];a.push(g);groupByPage.set(k,a);}}
    const admitted=[];
    for(const r of groupByPage.get(edition+':'+page)??[]){
     if(r.sourceOnly!==true||sha(r.source)!==r.sourceSHA||sha(r.target)!==r.targetSHA||!Array.isArray(r.members)||r.members.length<2||r.members.length>80)continue;
     const directPage=r.pageSHA===pageSHA,legacyPage=!directPage&&oldSHA===r.pageSHA&&legacyMap?.current();
     if(!directPage&&!legacyPage)continue;const indices=[];
     for(const m of r.members){const n=m.ordinal-1,i=directPage?n:legacyMap.map([n])?.[0];if(!Number.isSafeInteger(i)||!unitCurrent(i)||sha(sources[i])!==m.sourceSHA)break;indices.push(i);}
     if(indices.length!==r.members.length||new Set(indices).size!==indices.length)continue;
     const text=r.literalGroup===true&&r.source===r.target&&/^www\.[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/u.test(r.source)?r.target:quality(r.source,{...r,reviewOnly:true,sourceOnly:true});
     if(!text)continue;const current=()=>live()&&indices.every(i=>unitCurrent(i))&&(directPage||legacyMap?.current())&&live();
     if(current())admitted.push(Object.freeze({source:r.source,text,indices:Object.freeze(indices),sourceSHA:r.sourceSHA,current,sourceOnly:true,review:true,automaticStore:false,paintAuthority:false}));
    }
    // A legacy complete source row/group may be the exact concatenation of
    // current translated rows with different segmentation. The data adapter
    // binds the exact whole source/target; current extracted ownership is
    // still required on every member. No model or inferred segment target.
    for(const r of aligned){
     if(r.indices.some(i=>!unitCurrent(i)))continue;
     const text=projectRequiredTerminology(r.source,r.target,terms,{retainHeldReading:true});
     if(!onlyChinese(text)||!printedNumericInvariant(r.source,text).exact)continue;
     const current=()=>live()&&r.indices.every(unitCurrent)&&live();
     if(current())admitted.push(Object.freeze({source:r.source,text,indices:r.indices,sourceSHA:r.sourceSHA,current,sourceOnly:true,review:true,automaticStore:false,paintAuthority:false}));
    }
    const unique=new Set(),overlap=new Set();for(const g of admitted)for(const i of g.indices){if(unique.has(i))overlap.add(i);unique.add(i);}return admitted.filter(g=>!g.indices.some(i=>overlap.has(i))&&g.current());
   }catch{return [];}},
   readGroup(group,groupLive){try{if(!live()||typeof groupLive!=='function'||!groupLive()||group?.role!=='native-continued-paragraph'||group.sourceProvenance!=='native-item-bound'||!nativeSemanticGroupCurrent(group,doc)||group.members.some(m=>m.page!==page))return null;
    const ordinals=group.members.map(m=>m.ordinal);if(ordinals.some(i=>!unitCurrent(i)))return null;const memberSHAs=ordinals.map(i=>sha(sources[i]));
    const matches=rows.filter(r=>r.kind==='group'&&r.sourceSHA===sha(group.source)&&r.pageSHA===pageSHA&&json(memberSHAs)===json(r.memberSHAs)&&(!r.memberOrdinals||json(ordinals)===json(r.memberOrdinals))&&(r.anchor===null||ordinals.includes(r.anchor)));if(matches.length!==1)return null;
    const r=matches[0],text=quality(group.source,r);if(!text)return null;const current=()=>live()&&groupLive()&&nativeSemanticGroupCurrent(group,doc)&&ordinals.every(unitCurrent)&&live();return current()?Object.freeze({text,current,sourceOnly:true,review:true,automaticStore:false,paintAuthority:false}):null;
   }catch{return null;}}});
 }catch{return null;}
}

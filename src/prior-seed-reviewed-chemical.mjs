// Prior reviewed source-only context: exact current IPA chemical reading.
// Never a whole-document approval, target generator or store/paint grant.
import {parseGlossary} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {captureScopedLexicalResultCurrent} from './scoped-lexical-resolution.mjs';
import {reviewedCorpusTerms,verifiedReviewedCorpusLexicalOccurrence} from './verified-corpus-terms.mjs';
import manifest from './public-manual-source-manifest.json' with {type:'json'};
import {verifiedPublicSource} from './verified-public-query.mjs';
const hasIPA=s=>[...s.matchAll(/(?<![A-Za-z0-9-])IPA(?![A-Za-z0-9-])/gu)].length;
export function capturePriorSeedReviewedChemicalGlossary(source,target,terms,profile,doc){
 try{
  if(typeof source!=='string'||typeof target!=='string'||!['fab','litho'].includes(profile)||(source.match(/[A-Za-z]{2,}/gu)??[]).length<3||hasIPA(source)!==1||hasIPA(target)!==1||target.split('異丙醇（IPA）').length!==2||!verifiedPublicSource(doc?.fileDigest))return null;
  const baseline=parseGlossary(defaultTerms(profile)),value='異丙醇（IPA）',edition=doc.fileDigest,sections=doc.sections;
  if(baseline.get('ipa')!=='異丙醇'||terms.get('ipa')!==value||reviewedCorpusTerms(sections,edition).get('ipa')!==value)return null;
  const users=Object.getOwnPropertyDescriptor(terms,'userKeys');if(!users||!Object.hasOwn(users,'value')||Object.getPrototypeOf(users.value)!==Set.prototype)return null;
  const seal=captureScopedLexicalResultCurrent(terms);if(!seal||!seal())return null;
  const relevant=k=>typeof k!=='string'||!k.trim()||source.toLowerCase().includes(k.toLowerCase());
  if([...Set.prototype.values.call(users.value)].some(relevant))return null;
  for(const k of new Set([...baseline.keys(),...terms.keys()]))if(k!=='ipa'&&relevant(k)&&baseline.get(k)!==terms.get(k))return null;
  let valid=true;return ()=>valid=valid&&doc.fileDigest===edition&&doc.sections===sections&&seal();
 }catch{return null;}
}

// Explicit non-SKU lexical roles from independently reviewed exact edition
// occurrences. This complements (never broadens) the IPA-only lane. The
// ordinary seed reader already binds its current source/target/owner and
// rechecks that sticky context plus user/catalog policy around this lease.
const mitRainbowEdition='27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b';
const mitRole=(value,aliases=[])=>Object.freeze({baseline:undefined,value,aliases:Object.freeze(aliases),edition:mitRainbowEdition,repeat:true});
const reviewedScopedRoles=Object.freeze({
 'transfer arm':mitRole('傳送手臂'),
 'entrance load lock':mitRole('入口裝載室',['入口端真空裝載室']),
 'transfer pressure':mitRole('傳送壓力'),
 'rf power':mitRole('射頻電源'),
 'exit load lock':mitRole('出口裝載室',['出口端真空裝載室','出口端（電漿）真空裝載室']),
 'rinse station':mitRole('沖洗站'),
 'wet passivation':mitRole('濕式鈍化'),
 'spin-dried':mitRole('離心甩乾',['旋轉甩乾']),
 'exit storage cassette':mitRole('出口晶圓匣',['出口端的儲存晶圓匣']),
 'hard alarm':mitRole('重大警報',['硬性警報']),
 'soft alarm':mitRole('非重大警報',['軟性警報']),

 'ipa':Object.freeze({baseline:'異丙醇',value:'異丙醇（IPA）'}),
 'edge exclusion':Object.freeze({baseline:undefined,value:'晶圓邊緣排除區'}),
 'final wipe':Object.freeze({baseline:undefined,value:'最後一道擦拭'}),
 'hazmat bag':Object.freeze({baseline:undefined,value:'有害物質專用袋'}),
 'tool recovery':Object.freeze({baseline:undefined,value:'機台恢復運轉'}),
 'baffle':Object.freeze({baseline:undefined,value:'擋板',repeat:true}),
});
export function capturePriorSeedReviewedScopedGlossary(source,target,terms,profile,doc,page){
 try{
  if(typeof source!=='string'||typeof target!=='string'||!['fab','litho'].includes(profile)||!(terms instanceof Map)||!verifiedPublicSource(doc?.fileDigest)||!Number.isSafeInteger(page)||page<1)return null;
  const edition=doc.fileDigest,sections=doc.sections,record=manifest.rows.find(r=>r.sha256===edition);
  if(!record||!Array.isArray(sections)||sections.length!==record.pages||page>record.pages)return null;
  const section=sections[page-1],units=section?.units,found=Array.isArray(units)?units.filter(u=>u?.text===source&&u?.orig===source):[];
  if(section.p!==page||found.length!==1)return null;const unit=found[0],index=units.indexOf(unit);
  const baseline=parseGlossary(defaultTerms(profile)),reviewed=reviewedCorpusTerms(sections,edition),users=Object.getOwnPropertyDescriptor(terms,'userKeys');
  if(!users||!Object.hasOwn(users,'value')||Object.getPrototypeOf(users.value)!==Set.prototype)return null;
  const seal=captureScopedLexicalResultCurrent(terms);if(!seal||!seal())return null;
  const relevant=k=>typeof k!=='string'||!k.trim()||source.toLowerCase().includes(k.toLowerCase());
  if([...Set.prototype.values.call(users.value)].some(relevant))return null;
  const matches=[];
  for(const key of new Set([...baseline.keys(),...terms.keys()])){
   if(!relevant(key)||baseline.get(key)===terms.get(key))continue;
   const role=Object.hasOwn(reviewedScopedRoles,key)?reviewedScopedRoles[key]:null;
   if(!role||role.edition&&edition!==role.edition||baseline.get(key)!==role.baseline||terms.get(key)!==role.value||reviewed.get(key)!==role.value||
      !verifiedReviewedCorpusLexicalOccurrence(sections,edition,page,key,role.value))return null;
   // Only the finite literal ASCII keys above reach this expression.
   const hits=[...source.matchAll(new RegExp('(?<![A-Za-z0-9-])'+key+'(?![A-Za-z0-9-])','giu'))];
   const targetHits=[];
   for(const spelling of [role.value,...(role.aliases??[])])for(let at=target.indexOf(spelling);at>=0;at=target.indexOf(spelling,at+spelling.length)){
    // “非重大警報” is the opposite soft-alarm role, not an embedded hard
    // alarm occurrence. No substring may cross this exact meaning boundary.
    if(key==='hard alarm'&&spelling==='重大警報'&&target[at-1]==='非')continue;
    targetHits.push(at);
   }
   targetHits.sort((a,b)=>a-b);if(new Set(targetHits).size!==targetHits.length)return null;
   if(!hits.length||(!role.repeat&&hits.length!==1)||hits.length!==targetHits.length||key==='ipa'&&(hasIPA(source)!==1||hasIPA(target)!==1))return null;
   for(let i=0;i<hits.length;i++)matches.push({key,sourceAt:hits[i].index,targetAt:targetHits[i]});
  }
  if(!matches.some(m=>m.key!=='ipa'))return null;
  matches.sort((a,b)=>a.sourceAt-b.sourceAt);
  if(matches.some((m,i)=>i>0&&(m.sourceAt<=matches[i-1].sourceAt||m.targetAt<=matches[i-1].targetAt)))return null;
  let valid=true;return ()=>valid=valid&&doc.fileDigest===edition&&doc.sections===sections&&sections[page-1]===section&&section.units===units&&units[index]===unit&&unit.orig===source&&unit.text===source&&seal();
 }catch{return null;}
}

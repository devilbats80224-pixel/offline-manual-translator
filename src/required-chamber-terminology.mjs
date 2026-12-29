// Deterministic user-approved lexical projection of a *current* reading.
// Historical target bytes/receipts are not changed. No source replacement,
// model inference, authority over identifiers or arbitrary English rewriting.
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {readNativeDowntimeObjectiveModel} from './native-contextual-heading.mjs';
import {knownPrintedEquipmentModel} from './domain-source-sense.mjs';

const normal=s=>s.toLowerCase().replace(/\s+/gu,' ').trim();
const compounds=new Map([['process chamber','製程腔室'],['vacuum chamber','真空腔室'],['load lock chamber','真空裝載室'],['transfer chamber','傳送腔室'],['degas chamber','除氣腔室'],['buffer chamber','緩衝腔室'],['preclean chamber','預清洗腔室'],['pre-clean chamber','預清洗腔室']]);
const sourceChamber=/(?<![A-Za-z0-9_./+\-])chambers?(?![A-Za-z0-9_/+\-]|\.[A-Za-z0-9])/giu;
const targetChamber=/(?<![A-Za-z0-9_./+\-])(?:(?:process|vacuum|load lock|transfer|degas|buffer|preclean|pre-clean)\s+)?chambers?(?![A-Za-z0-9_/+\-]|\.[A-Za-z0-9])/giu;
const isIdentifier=(text,start,end)=>/[®™]/u.test(text[end]??'')||/^[ \t]+(?:[A-Z]?\d+(?:[.-]\d+)*|[A-Z])(?=$|[\s,:;).])/u.test(text.slice(end))||/^[ \t]*#\d+/u.test(text.slice(end))||/^[’']s\b/u.test(text.slice(end));
const ranges=(text,literal)=>{const out=[];if(typeof literal!=='string'||!literal)return out;for(let i=text.indexOf(literal);i>=0;i=text.indexOf(literal,i+literal.length))out.push([i,i+literal.length]);return out;};
const overlaps=(start,end,list)=>list.some(([a,b])=>start<b&&end>a);

export function projectRequiredChamberTerminology(source,target,terms=null){
 try{
  if(typeof source!=='string'||typeof target!=='string'||source===target||source.length>16000||target.length>16000||!/\p{Script=Han}/u.test(target)||knownPrintedEquipmentModel(source))return target;
  // Do not reinterpret a user-authored glossary override. Ordinary exact
  // displayed translations use the explicit global default Chamber=腔室.
  if(terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&/\bchambers?\b/iu.test(k)))return target;
  const printed=readNativeDowntimeObjectiveModel(source),quoted=[...source.matchAll(/["“‘']chambers?["”’']/giu)].map(m=>m[0]),sourceProtected=[...ranges(source,printed),...quoted.flatMap(l=>ranges(source,l))],targetProtected=[...ranges(target,printed),...quoted.flatMap(l=>ranges(target,l))];
  const sourceHits=[...source.matchAll(sourceChamber)].filter(m=>!isIdentifier(source,m.index,m.index+m[0].length)&&!overlaps(m.index,m.index+m[0].length,sourceProtected));
  if(!sourceHits.length)return target;
  const genericSource=normal(source),edits=[];
  for(const m of target.matchAll(targetChamber)){
   const start=m.index,end=start+m[0].length,key=normal(m[0]).replace(/chambers$/u,'chamber');
   if(overlaps(start,end,targetProtected)||isIdentifier(target,start,end))continue;
   // Longer English compounds require the actual same source expression.
   // Compact Chinese+English spellings (製程 Chamber) use the generic noun.
   const compound=compounds.get(key);
   if(compound&&!genericSource.includes(key)&&!genericSource.includes(key+'s'))continue;
   if(!compound&&key!=='chamber')continue;
   // Do not change adjacent English model/brand tokens. Only the
   // generic noun or the exact source-supported compound is replaced.
   const before=target.slice(0,start),after=target.slice(end);
   let a=start,b=end;
   const left=before.match(/\p{Script=Han}([ \t]+)$/u),right=after.match(/^([ \t]+)\p{Script=Han}/u);
   if(left)a-=left[1].length;if(right)b+=right[1].length;
   edits.push({start:a,end:b,text:compound??'腔室'});
  }
  if(!edits.length||edits.length>sourceHits.length||edits.some((x,i)=>i&&x.start<edits[i-1].end))return target;
  let result=target;for(const e of [...edits].reverse())result=result.slice(0,e.start)+e.text+result.slice(e.end);
  // Exact numerical/measurement invariants and original domain screening
  // remain mandatory; the edit grants no semantic or physical authority.
  if(!printedNumericInvariant(source,result).exact||!admitsDomainSentence(source,result))return target;
  const beforeIssues=new Set(translationIssues(source,target,true));
  if(translationIssues(source,result,true).some(issue=>!beforeIssues.has(issue)))return target;
  return result;
 }catch{return target;}
}

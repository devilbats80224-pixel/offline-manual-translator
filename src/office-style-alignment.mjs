// Complete-source style alignment only. The independently accepted complete
// target is immutable. Marker transport may only locate its authored spans;
// it may not replace the target, regenerate content or grant learning.
import {tokens} from './core.mjs';
import {translationIssues} from './translation-quality.mjs';
import {printedLiteralPolicy,printedNumericInvariant} from './printed-literal-policy.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
const han=/\p{Script=Han}/u,latin=/[A-Za-z]/u;
const markerRoot=/Q[ \-]*Z[ \-]*X|C[ \-]*D[ \-]*X[ \-]*Z|X[ \-]*Z[ \-]*Q/iu;
const exactWhole=(source,target,maintenance)=>typeof target==='string'&&target.trim()&&target!==source&&han.test(target)&&!markerRoot.test(target)&&
 printedNumericInvariant(source,target).exact&&!translationIssues(source,target,maintenance).length&&admitsDomainSentence(source,target);
function groupsOf(runs){
 if(!Array.isArray(runs)||runs.length<2||runs.length>64)return null;
 const groups=[];let end=0;
 for(const r of runs){
  if(typeof r?.text!=='string'||typeof r.style!=='string')return null;
  if(groups.at(-1)?.style===r.style){groups.at(-1).text+=r.text;groups.at(-1).count++;groups.at(-1).end+=r.text.length;}
  else groups.push({text:r.text,style:r.style,count:1,start:end,end:end+r.text.length});
  end+=r.text.length;
 }
 return groups.length>=2&&groups.length<=8&&groups.every(g=>g.text.trim())?groups:null;
}
const flatten=(groups,parts)=>groups.flatMap((g,i)=>Array.from({length:g.count},(_,n)=>n===0?parts[i]:''));
const exactSpan=(source,target,maintenance)=>{
 if(!source.trim()||!target.trim())return false;
 if(!latin.test(source))return source===target;
 if(source===target)return printedLiteralPolicy(source,{maintenanceContext:maintenance}).approved;
 return han.test(target)&&printedNumericInvariant(source,target).exact&&!translationIssues(source,target,maintenance).length&&admitsDomainSentence(source,target);
};
function sourcePlan(runs,target,terms,maintenance){
 const groups=groupsOf(runs);if(!groups)return null;
 const source=groups.map(g=>g.text).join('');
 if(typeof target!=='string'||source.length>550||target.length>1100||markerRoot.test(source)||!exactWhole(source,target,maintenance))return null;
 // A style boundary inside a lexical atom or protected term is not a
 // semantic boundary. Retain original native text instead.
 if(groups.slice(1).some(g=>/[\p{L}\p{N}]/u.test(source[g.start-1]??'')&&/[\p{L}\p{N}]/u.test(source[g.start]??'')||/[\uD800-\uDBFF\u200D]/u.test(source[g.start-1]??'')||/[\uDC00-\uDFFF\p{M}\u200D]/u.test(source[g.start]??'')))return null;
 const spans=tokens(source,terms);
 if(spans.some(s=>groups.some(g=>s.start<g.start&&s.end>g.start)))return null;
 return {source,target,groups,spans};
}
const unique=(text,needle)=>{const at=text.indexOf(needle);return at>=0&&text.lastIndexOf(needle)===at?at:-1;};
// Source-authenticated term spans permit genuinely translated emphasis
// without a second inference. Every other prose segment shares its original
// style and the unique approved anchors remain in source order.
export function alignOfficeGlossaryRuns(runs,target,terms,maintenance=false){
 const p=sourcePlan(runs,target,terms,maintenance);if(!p)return null;
 const {source,groups,spans}=p;
 const anchors=groups.map(g=>{const s=spans.find(t=>t.start===g.start&&t.end===g.end);return s&&s.value!==s.old?{old:s.old,value:s.value}:null;});
 const prose=groups.filter((_g,i)=>!anchors[i]);if(!anchors.some(Boolean)||!prose.length||prose.some(g=>g.style!==prose[0].style)||groups.some((g,i)=>anchors[i]&&g.style===prose[0].style))return null;
 let at=0;const parts=[];
 for(let i=0;i<groups.length;i++){
  const a=anchors[i],g=groups[i];let part;
  if(a){if(unique(source,a.old)<0||unique(target,a.value)!==at)return null;part=a.value;}
  else {const next=anchors[i+1],end=i===groups.length-1?target.length:next?unique(target,next.value):-1;if(end<at)return null;part=target.slice(at,end);}
  if(!exactSpan(g.text,part,maintenance))return null;parts.push(part);at+=part.length;
 }
 return at===target.length?flatten(groups,parts):null;
}
export function prepareOfficeStyleMarkerPlan(runs,target,terms,maintenance=false){
 const p=sourcePlan(runs,target,terms,maintenance);if(!p)return null;
 const {source,groups,spans}=p,seq=[];let wire='';
 const marker=(kind,value)=>{const id='QZXMNAB'+String(seq.length).padStart(4,'0')+'CDXZQ';seq.push(Object.freeze({id,kind,value}));wire+=id;};
 for(const [i,g] of groups.entries()){
  let pos=g.start;
  for(const token of spans.filter(t=>t.start>=g.start&&t.end<=g.end)){
   wire+=source.slice(pos,token.start);marker('term',token.value);pos=token.end;
  }
  wire+=source.slice(pos,g.end);if(i<groups.length-1)marker('boundary','');
 }
 if(seq.length<1||seq.length>24||wire.length>1600)return null;
 return Object.freeze({wire,source,target,groups:Object.freeze(groups.map(Object.freeze)),seq:Object.freeze(seq),maintenance});
}
export function restoreOfficeStyleMarkers(plan,raw){
 if(!plan||typeof raw!=='string'||raw.length>2200)return null;
 const rx=/QZXMN {0,3}AB {0,3}\d{4} {0,3}CDXZQ/gu,matches=[...raw.matchAll(rx)];
 if(matches.length!==plan.seq.length||matches.some((m,i)=>m[0].replace(/ /gu,'')!==plan.seq[i].id))return null;
 // No fuzzy marker repair or prose normalization.
 const rest=raw.replace(rx,'');if(markerRoot.test(rest)||/\bAB[ \-]*\d{3,}\b/iu.test(rest))return null;
 let offset=0,part='';const parts=[];
 for(const [i,m] of matches.entries()){
  part+=raw.slice(offset,m.index);const token=plan.seq[i];offset=m.index+m[0].length;
  if(token.kind==='term')part+=token.value;else{parts.push(part);part='';}
 }
 parts.push(part+raw.slice(offset));
 if(parts.length!==plan.groups.length||parts.join('')!==plan.target||!exactWhole(plan.source,plan.target,plan.maintenance)||
  parts.some((v,i)=>!exactSpan(plan.groups[i].text,v,plan.maintenance)))return null;
 // The exact same complete target was already screened. This is a
 // provisional style-bound local draft, not independent semantic approval.
 return flatten(plan.groups,parts);
}

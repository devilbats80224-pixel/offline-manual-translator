import {ordinaryExcerptRole,acceptsOrdinaryExcerptRoleTarget} from './ordinary-excerpt-roles.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {captureAutomaticImageOwner} from './automatic-image-excerpt-owner.mjs';
import {textDisallowsEgress} from './document-egress-scope.mjs';
import {tokens,preserveInstruction} from './core.mjs';
import {translationIssues} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
const digestPattern=/^[a-f0-9]{64}$/u;
const norm=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ');
const sha=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value)))),b=>b.toString(16).padStart(2,'0')).join('');
const validScope=s=>typeof s==='string'&&s.length<=160&&/^[a-z0-9:_-]+$/u.test(s);
// Stored draft validation is deliberately local and provider-independent, so
// the same bounded data survives import into the offline Lite product.
const privateClue=/\b(?:serial|identifier|access|login|pass(?:word|code)|credentials?|secret|token|auth(?:entication|orization)|key(?:s|ing)?|account|customer|supplier|vendor|employee|operator name|site|location|facility|floor|building|contact|call|email|address|signature|badge|birthday|credit|medical|personal|internal|report|inciden[ct]|project|network|host(?:name)?|recipe|wafer id|work order|batches?|lot|tickets?|supervisor|submi(?:t|ted|ssion)|personnel|form|staff|approved by|hired|works at|born|i|me|my|you|your|he|she|his|her|they|their)\b/iu;
const risk=/\b(?:not|never|no|without|unless|only|must|shall|stop|warning|caution|before|after|until|left|right|upward|downward|clockwise|counterclockwise|onto|into|above|below|disconnect|energize|interlock|acid|hazardous)\b/iu;
const proofText=s=>s.replace(/\b(?:MiraWIPE|PFA)\b/gu,'term').replace(/(?<![\w.-])(?:0|[1-9]\d{0,3})(?:\.\d{1,3})? s\b/gu,'seconds');
function eligibleAutomaticExcerptSource(source){
 if(typeof source!=='string'||source.length>320||/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/u.test(source)||privateClue.test(source)||/@|https?:|www\./iu.test(source))return false;
 if(ordinaryExcerptRole(source))return true;
 if(risk.test(source)||preserveInstruction(source))return false;
 const text=proofText(source);
 return /^[A-Za-z][a-z ',’-]{12,200}\.?$/u.test(text)&&text.split(/ +/u).length>=4&&!/\b(?:[a-z]+-){2,}[a-z]+\b/u.test(text);
}
function checkedAutomaticExcerptDraft(source,target){
 if(!eligibleAutomaticExcerptSource(source)||typeof target!=='string'||target.length>400||!/\p{Script=Han}/u.test(target)||
 /[<>\u0000-\u001f\u202a-\u202e]|https?:|@|請勿|不可|不得|不要|禁止|嚴禁|務必|立即|必須|向上|向下|逆時針|順時針|向左|向右|啟動|開機/u.test(target)||
 /\b[a-z]{2,}\s+[a-z]{2,}\s+[a-z]{2,}\b/iu.test(target)||!printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length)return null;
 if(ordinaryExcerptRole(source)&&(!acceptsOrdinaryExcerptRoleTarget(source,target)||!conditionScreen(source,target)||!exactBrandOrder(source,target)))return null;
 const match=(s,re)=>(s.match(re)??[]).sort().join('|');
 for(const re of [/\b(?:MiraWIPE|PFA)\b/gu,/(?<![\w.-])(?:0|[1-9]\d{0,3})(?:\.\d{1,3})? s\b/gu])if(match(source,re)!==match(target,re))return null;
 return target;
}
const limit=1000;
export function readOnlineDraftMemory(raw){
 if(!raw)return [];
 if(typeof raw!=='string'||raw.length>1_000_000)throw Error('Online draft data too large');
 const parsed=JSON.parse(raw);
 if(parsed?.version!==1||!Array.isArray(parsed.rows)||parsed.rows.length>limit)throw Error('Online draft data invalid');
 const out=[],seen=new Set();
 for(const r of parsed.rows){
  if(!r||!digestPattern.test(r.key)||!digestPattern.test(r.context)||!validScope(r.scope)||!['fab','litho'].includes(r.profile)||
    typeof r.source!=='string'||r.source!==norm(r.source)||!eligibleAutomaticExcerptSource(r.source)||typeof r.target!=='string'||checkedAutomaticExcerptDraft(r.source,r.target)!==r.target||
    r.provider!=='MyMemory'||r.status!=='draft'||seen.has(r.key))throw Error('Online draft record invalid');
  seen.add(r.key);out.push({key:r.key,context:r.context,scope:r.scope,profile:r.profile,source:r.source,target:r.target,provider:'MyMemory',status:'draft'});
 }
 return out;
}
export const serializeOnlineDraftMemory=rows=>JSON.stringify({version:1,rows});
export async function captureOnlineDraftContext({doc,section,ordinal,unit,imageOwner,scope,profile}){
 if(imageOwner){
  const image=captureAutomaticImageOwner(doc,imageOwner);
  if(!image||!validScope(scope)||!['fab','litho'].includes(profile)||!eligibleAutomaticExcerptSource(image.source)||image.labels.some(textDisallowsEgress)||!globalThis.crypto?.subtle)return null;
  // The source reading and the actual surrounding OCR labels and native page
  // context are bound independently of body owners and file names. Only hashes
  // of neighboring readings are retained in the same existing draft schema.
  const source=norm(image.source),context=await sha(['online-image-draft-context-v1',profile,scope,...image.adjacent.map(norm),image.pageText.map(norm)]),key=await sha(['online-draft-slot-v1',context,source]);
  return image.current()?{key,context,scope,profile,source,current:image.current}:null;
 }
 if(!validScope(scope)||!['fab','litho'].includes(profile)||doc?.sections?.[section]?.units?.[ordinal]!==unit||!eligibleAutomaticExcerptSource(unit?.text)||!globalThis.crypto?.subtle)return null;
 const flat=doc.sections.flatMap(s=>s.units),at=flat.indexOf(unit);
 if(at<0||flat.length<2)return null;
 const source=norm(unit.text),adjacent=[flat[at-1]?.text??'',flat[at+1]?.text??''].map(norm);
 const context=await sha(['online-draft-context-v1',profile,scope,...adjacent]);
 const key=await sha(['online-draft-slot-v1',context,source]);
 const current=()=>doc.sections?.[section]?.units?.[ordinal]===unit&&norm(unit.text)===source&&
  (()=>{const now=doc.sections.flatMap(s=>s.units),index=now.indexOf(unit);return index>=0&&norm(now[index-1]?.text??'')===adjacent[0]&&norm(now[index+1]?.text??'')===adjacent[1];})();
 return current()?{key,context,scope,profile,source,current}:null;
}
function anchorsPreserved(source,target,terms){
 return tokens(source,terms).every(a=>target.toLowerCase().includes(a.value.split(/[（(]/u)[0].toLowerCase()));
}
export function reusableOnlineDraft(rows,context,terms){
 if(!context?.current())return null;
 const r=rows.find(x=>x.key===context.key&&x.context===context.context&&x.scope===context.scope&&x.profile===context.profile&&x.source===context.source);
 return r&&checkedAutomaticExcerptDraft(r.source,r.target)===r.target&&anchorsPreserved(r.source,r.target,terms)?r.target:null;
}
export function makeOnlineDraft(context,target,terms){
 if(!context?.current()||checkedAutomaticExcerptDraft(context.source,target)!==target||!anchorsPreserved(context.source,target,terms))return null;
 const {key,scope,profile,source,context:contextHash}=context;
 return {key,context:contextHash,scope,profile,source,target,provider:'MyMemory',status:'draft'};
}
export function mergeOnlineDrafts(base,proposals){
 const map=new Map(base.map(x=>[x.key,x]));
 for(const r of proposals)if(!map.has(r.key)&&map.size<limit)map.set(r.key,r);
 return [...map.values()];
}

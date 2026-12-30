import {pageSourceContextCurrent,screenReading,imageCoverage} from './upload-coverage.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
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
  if(r?.kind==='local-observed-v1'){
   const local=checkedLocalRecord(r);if(!local||seen.has(local.key))throw Error('Local observed draft record invalid');
   seen.add(local.key);out.push(local);continue;
  }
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
 const r=rows.find(x=>x.provider==='MyMemory'&&x.kind===undefined&&x.key===context.key&&x.context===context.context&&x.scope===context.scope&&x.profile===context.profile&&x.source===context.source);
 return r&&checkedAutomaticExcerptDraft(r.source,r.target)===r.target&&anchorsPreserved(r.source,r.target,terms)?r.target:null;
}
export function makeOnlineDraft(context,target,terms){
 if(!context?.current()||checkedAutomaticExcerptDraft(context.source,target)!==target||!anchorsPreserved(context.source,target,terms))return null;
 const {key,scope,profile,source,context:contextHash}=context;
 return {key,context:contextHash,scope,profile,source,target,provider:'MyMemory',status:'draft'};
}
export function mergeOnlineDrafts(base,proposals){
 const map=new Map(base.map(x=>[x.key,x]));
 let length=serializeOnlineDraftMemory([...map.values()]).length;
 for(const r of proposals)if(!map.has(r.key)&&map.size<limit&&(r.kind!==localKind||localObservedDraftProposalCurrent(r))){
  try{
   const [checked]=readOnlineDraftMemory(serializeOnlineDraftMemory([r]));
   const added=JSON.stringify(checked).length+Number(map.size>0);
   if(length+added<=1_000_000){map.set(checked.key,r);length+=added;}
  }catch{/* Preserve existing records and deletion fences at capacity. */}
 }
 return [...map.values()];
}

// Local model observations are deliberately independent of external-query
// eligibility. Only local memory stores them. They are never vetted memory,
// never returned by reusableOnlineDraft and never grant paint/Save authority.
const observedContexts=new WeakMap(),observedProposals=new WeakMap(),localKind='local-observed-v1';
const exactString=x=>typeof x==='string'&&x.trim().length>0&&x.length<=4000&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(x);
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const rect=x=>Array.isArray(x)&&x.length===4&&x.every(Number.isFinite)&&x[2]>x[0]&&x[3]>x[1];
const shaValue=x=>typeof x==='string'&&digestPattern.test(x);
const hashText=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
const localProfile=x=>['fab','litho'].includes(x);
function checkedLocalRecord(r){
 if(!r||r.kind!==localKind||!shaValue(r.key)||!validScope(r.scope)||!localProfile(r.profile)||!shaValue(r.context)||!['body','figure'].includes(r.area)||r.sourceOnly!==true)return null;
 const base={kind:localKind,key:r.key,context:r.context,scope:r.scope,profile:r.profile,area:r.area,sourceOnly:true};
 if(r.status==='removed')return {...base,status:'removed'};
 if(r.status!=='draft'||!exactString(r.source)||!exactString(r.target)||r.source===r.target||!shaValue(r.sourceSHA)||!shaValue(r.targetSHA)||!['screen-clear','held'].includes(r.quality)||
    !shaValue(r.edition)||!integer(r.occurrence?.page)||r.occurrence.page<1||!integer(r.occurrence?.ordinal)||!shaValue(r.observedTargetSHA)||!['model','edited'].includes(r.origin))return null;
 const {page,ordinal,outputOrdinal,box,figure,confidence}=r.occurrence;
 if(r.area==='figure'&&(!integer(outputOrdinal)||!rect(box)||!rect(figure)||!Number.isFinite(confidence)||confidence<85||confidence>100||figure[0]>box[0]+1||figure[1]>box[1]+1||figure[2]<box[2]-1||figure[3]<box[3]-1))return null;
 return {...base,status:'draft',source:r.source,target:r.target,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,observedTargetSHA:r.observedTargetSHA,edition:r.edition,
  occurrence:r.area==='figure'?{page,ordinal,outputOrdinal,box:box.slice(),figure:figure.slice(),confidence}:{page,ordinal,...(integer(outputOrdinal)?{outputOrdinal}:{})},origin:r.origin,quality:r.quality};
}
const qualityFor=(source,target,terms,maintenance)=>screenReading(source,target,{maintenance}).state==='reading-screen-clear'&&admitsDomainSentence(source,target)&&anchorsPreserved(source,target,terms)?'screen-clear':'held';
const localKey=({context,source,scope,profile,area})=>sha(['local-observed-draft-slot-v1',context,scope,profile,area,source]);
export const localObservedDraftRecordCurrent=async r=>r?.status==='draft'&&await hashText(r.source)===r.sourceSHA&&await hashText(r.target)===r.targetSHA&&await localKey(r)===r.key;
export async function captureLocalObservedDraftContext({doc,section,ordinal,unit,imageOwner,scope,profile,sourceProof,readRevision,current}={}){
 if(!validScope(scope)||!localProfile(profile)||!digestPattern.test(doc?.fileDigest??'')||typeof current!=='function'||typeof readRevision!=='function')return null;
 const edition=doc.fileDigest,area=imageOwner?'figure':'body',page=imageOwner?.page??section+1;
 if(!integer(page)||page<1||!integer(ordinal=imageOwner?.ordinal??ordinal))return null;
 const sourcePage=doc.sections?.[page-1];
 const image=imageOwner?captureAutomaticImageOwner(doc,imageOwner):null;
 if(!sourcePage||imageOwner&&!image||!imageOwner&&(sourcePage.units?.[ordinal]!==unit||sourcePage.units.filter(x=>x===unit).length!==1))return null;
 const source=image?.source??unit?.text;
 if(!exactString(source))return null;
 const adjacent=image?image.adjacent:[sourcePage.units[ordinal-1]?.text??'',sourcePage.units[ordinal+1]?.text??''];
 const context=await sha(['local-observed-draft-context-v1',area,scope,profile,...adjacent,...(image?image.pageText:[])]);
 const key=await localKey({context,source,scope,profile,area});
 let valid=true;
 const live=()=>{if(!valid)return false;try{return valid=current()===true&&doc.fileDigest===edition&&doc.sections?.[page-1]===sourcePage&&pageSourceContextCurrent(sourceProof,doc,page,readRevision())&&(image?image.current()===true:sourcePage.units?.[ordinal]===unit&&unit.text===source);}catch{return valid=false;}};
 if(!live())return null;
 const token=Object.freeze({key,context,scope,profile,area,source,current:live});
 observedContexts.set(token,{doc,sourcePage,unit,imageOwner,edition,page,ordinal,live,readRevision});
 return token;
}
// Only call after actual model-invoked body/figure reading has committed;
// body must own the live translation, and figure must own exact committed
// image section rows, with explicit output ordinal (not raw OCR ordinal).
export async function makeLocalObservedDraft(token,target,terms,{current,outputSection,outputOrdinal,maintenance=false}={}){
 const r=observedContexts.get(token);
 if(!r||typeof current!=='function'||!exactString(target)||target===token.source||!/\p{Script=Han}/u.test(target)||!(terms instanceof Map))return null;
 const image=r.imageOwner?.unit;
 const exactOutput=()=>integer(outputOrdinal)&&outputSection?.lines?.[outputOrdinal]===token.source&&outputSection?.result?.[outputOrdinal]===target&&outputSection?.unresolved?.[outputOrdinal]===false;
 const committed=()=>current()===true&&r.live()&&(image?exactOutput()&&imageCoverage(r.doc,r.page,outputSection,r.readRevision())?.[outputOrdinal]?.ownerBound===true:outputSection?exactOutput()&&(!r.unit?.tr||r.unit.tr===target):r.unit?.tr===target);
 if(!committed())return null;
 const sourceSHA=await hashText(token.source),targetSHA=await hashText(target);
 const occurrence=image?{page:r.page,ordinal:r.ordinal,outputOrdinal,box:image.box.slice(),figure:image.figure.slice(),confidence:image.confidence}:{page:r.page,ordinal:r.ordinal,...(integer(outputOrdinal)?{outputOrdinal}:{})};
 const record=checkedLocalRecord({...token,kind:localKind,status:'draft',sourceOnly:true,target,sourceSHA,targetSHA,observedTargetSHA:targetSHA,edition:r.edition,occurrence,origin:'model',quality:qualityFor(token.source,target,terms,maintenance)});
 if(!record||!committed())return null;
 observedProposals.set(record,{committed,bytes:JSON.stringify(record)});return record;
}
export function localObservedDraftProposalCurrent(record){
 try{const r=observedProposals.get(record);return !!r&&r.bytes===JSON.stringify(record)&&r.committed();}catch{return false;}
}
// Candidates are user-review suggestions only. Different same-scope contexts
// remain separate; rank exact neighbor context first, never auto-apply one.
export async function localObservedDraftCandidates(rows,token,terms,{current,accept,blocked=()=>false,maintenance=false}={}){
 const r=observedContexts.get(token);
 if(!r||typeof current!=='function'||typeof accept!=='function'||!(terms instanceof Map))return [];
 const live=()=>r.live()&&current()===true&&!blocked(token.source);
 if(!live())return [];
 const result=[];
 for(const item of rows){
  const x=checkedLocalRecord(item);
  if(!x||x.status!=='draft'||x.scope!==token.scope||x.profile!==token.profile||x.area!==token.area||x.source!==token.source||!await localObservedDraftRecordCurrent(x)||qualityFor(x.source,x.target,terms,maintenance)!=='screen-clear'||!accept(x.target))continue;
  if(!live())return [];
  result.push(Object.freeze({...x,exactContext:x.context===token.context,review:true,automatic:false}));
 }
 return live()?result.sort((a,b)=>Number(b.exactContext)-Number(a.exactContext)).slice(0,16):[];
}
// Explicit edit/delete only against the caller's exact current record value.
// A removal strips all text and retains the bounded slot fence for stale backups.
export async function changeLocalObservedDraft(rows,{key,expectedTarget,action,target,terms,maintenance=false}={}){
 const row=rows.find(x=>x.kind===localKind&&x.key===key&&x.status==='draft');
 if(!row||row.target!==expectedTarget||!await localObservedDraftRecordCurrent(row))return null;
 let next;
 if(action==='remove')next=checkedLocalRecord({...row,status:'removed'});
 else if(action==='edit'&&exactString(target)&&target!==row.source&&/\p{Script=Han}/u.test(target)&&terms instanceof Map)next=checkedLocalRecord({...row,target,targetSHA:await hashText(target),origin:'edited',quality:qualityFor(row.source,target,terms,maintenance)});
 if(!next)return null;
 return rows.map(x=>x===row?next:x);
}

// Only locally verified phrases may persist. This format never stores source
// sentences, paths, filenames or original PDF content, and has no network API.
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {equivalentVerifiedRinseOutcome} from './rinse-outcome.mjs';
import {isNamedCorrectionScope,namedCorrectionHeading} from './translation-memory.mjs';
export const automaticMemoryKey='paperflow.verified-automatic-sentences.v1';
// Match the existing local backup envelope (5000 rows / two million
// JSON characters), not its old arbitrary 240-row subset. No eviction.
const limit=5000,serializedLimit=2_000_000, sha=/^[a-f0-9]{64}$/u;
const norm=s=>s.trim().replace(/\s+/gu,' ');
const quality=(source,target)=>admitsDomainSentence(source,target)&&!translationIssues(source,target,true).length;
const acceptable=t=>typeof t==='string'&&t.length<=760&&/\p{Script=Han}/u.test(t);
const sensitive=/\b(?:password|passcode|api[- ]?key|secret token|private key|username|login credentials)\b|(?:https?:\/\/|www\.)/iu;
const extraTitles=[
 ['fab:tel-g5-rie-pc',/^TFT-LCD G5 TEL RIE-PC CHAMBER(?: PLATE (?:&|AND) WALL CLEAN(?: PM PROCEDURE(?:\s*\(CONT[’']?D\))?)?)?[:.]?$/iu],
 ['litho:kla-tencor-p15',/^KLA Tencor P15 (?:Step|Stylus) Profilometer(?: (?:SOP|Operating Procedures?))?[:.]?$/iu],
 ['fab:amat-wxz-wxp',/^AMAT WxZ\s*\/\s*WxP(?: CHAMBER PM PROCEDURE(?:\s*\(CONT[’']?D\))?)?[:.]?$/iu],
 ['litho:asml-pas5500-300-stepper',/^ASML PAS\s*5500\s*\/\s*300 (?:Stepper|Wafer Stepper)(?: (?:SOP|Operating Procedures?))?[:.]?$/iu],
];
const similarTitle=[
 /^KLA Tencor P[- ]?\d+[a-z]? (?:Step |Stylus )?Profilometer(?: (?:SOP|Operating Procedures?))?[:.]?$/iu,
 /^ASML PAS\s*5500\s*\/\s*\d+[a-z]? (?:Stepper|Wafer Stepper)(?: (?:SOP|Operating Procedures?))?[:.]?$/iu,
 /^TFT-LCD G\d+ TEL RIE[- ]?[A-Z]{1,5} CHAMBER(?:\s+PLATE (?:&|AND) WALL CLEAN(?: PM PROCEDURE(?:\s*\(CONT[’']?D\))?)?)?[:.]?$/iu,
];
const recognized=s=>isNamedCorrectionScope(s)||extraTitles.some(([scope])=>scope===s);
const scopeOfTitle=title=>namedCorrectionHeading(title)??extraTitles.find(([,pattern])=>pattern.test(title))?.[0];
export function detectAutomaticMemoryScope(sections){
 if(!Array.isArray(sections)||!sections.length||sections.length>1200)return null;
 let front=null, seen=null, count=0;
 for(const [page,section] of sections.entries()){
  const units=section?.units;
  if(!Array.isArray(units))return null;
  for(const [unit,item] of units.entries()){
   // Do not silently certify a document if its scan could not finish.
   const text=item?.text;
   if(typeof text!=='string'||text.length>120000)return null;
   for(const chunk of text.split(/\r?\n/u)){
    if(++count>180000)return null;
    if(chunk.length>180)continue;
    const title=norm(chunk.normalize('NFKC'));
    const scope=scopeOfTitle(title);
    if(!scope){if(similarTitle.some(pattern=>pattern.test(title)))return null;continue;}
    if(seen&&seen!==scope)return null;
    seen=scope;
    if(page<3&&unit<35)front=scope;
   }
  }
 }
 return front;
}
// Shared source custody fence for both durable promotion and reuse of a
// stored relation. Exact current ordered source graph and the recognized
// equipment scope are rechecked; a pre-existing discrepancy fails closed.
export function captureAutomaticSourceGraph(document,scope){
 try{
  const sections=document?.sections,renderer=document?.renderComparison,edition=document?.fileDigest,native=typeof renderer==='function';
  if(!Array.isArray(sections)||!sections.length||(!native&&renderer!==undefined)||(native&&!/^[a-f0-9]{64}$/u.test(edition??'')))return null;
  const identity=u=>typeof u?.text==='string'&&(native?typeof u.orig==='string'&&u.orig===u.text:u.orig===undefined||u.orig===u.text);
  if(!sections.every(s=>Array.isArray(s?.units)&&s.units.every(identity))||detectAutomaticMemoryScope(sections)!==scope)return null;
  const graph=sections.map(s=>({s,p:s.p,units:s.units,rows:s.units.map(u=>({u,text:u.text,orig:u.orig}))}));
  return ()=>{try{return document.fileDigest===edition&&document.renderComparison===renderer&&document.sections===sections&&sections.length===graph.length&&
    graph.every(({s,p,units,rows},i)=>sections[i]===s&&s.p===p&&s.units===units&&units.length===rows.length&&rows.every(({u,text,orig},n)=>units[n]===u&&identity(u)&&u.text===text&&u.orig===orig))&&detectAutomaticMemoryScope(sections)===scope;}catch{return false;}};
 }catch{return null;}
}
// Identical button labels can trigger navigation or equipment motion even
// within one model. Require a complete role in the source, never a bare UI name.
function disambiguatedHome(source){
 const s=norm(source.normalize('NFKC'));
 if(!/\bhome\b/iu.test(s))return true;
 const navigation=/\b(?:open|go to|return to|navigate to) (?:the )?home (?:page|screen|tab)\b/iu.test(s)
   &&/\b(?:main menu|navigation|website|browser|toolbar)\b/iu.test(s);
 const motion=/\bhome (?:all )?(?:(?:the )?(?:robot|loader) axes|(?:the )?[XYZ] axis|the robot)\b/iu.test(s);
 if(navigation===motion)return false;
 return navigation?!/\b(?:axis|axes|robot|loader|motion|stage)\b/iu.test(s):
   !/\b(?:home (?:page|screen|tab)|website|browser)\b/iu.test(s);
}
const admissible=(scope,source)=>recognized(scope)&&typeof source==='string'&&source.length<=420&&!sensitive.test(source)&&!scopeOfTitle(norm(source.normalize('NFKC')))&&disambiguatedHome(source)&&
 (source.match(/[A-Za-z]+/gu)??[]).length>=4;
export const automaticReuseSourceEligible=(scope,source)=>admissible(scope,source);
const completeQueues=new WeakSet();
export const newAutomaticProposals=()=>({rows:[],seen:new Set()});
export function newAutomaticBatchProposals(){const q=newAutomaticProposals();completeQueues.add(q);return q;}
export function offerAutomaticProposal(queue,row){
 if(queue.rows.length>=(completeQueues.has(queue)?25000:80)||!admissible(row?.scope,row?.source)||!acceptable(row?.translation)||!quality(row.source,row.translation))return;
 const signature=JSON.stringify([row.scope,norm(row.source),row.translation]);
 if(queue.seen.has(signature))return;
 queue.seen.add(signature);
 queue.rows.push(Object.freeze({...row}));
}
export function automaticMemoryStatus(memory){
 const blocked=memory.filter(x=>x.blocked).length;
 return {eligible:memory.length-blocked,blocked,remaining:Math.max(0,limit-memory.length),full:memory.length>=limit||serializeAutomaticMemory(memory).length>=serializedLimit};
}
async function keyFor(scope,source){
 if(!admissible(scope,source)||!globalThis.crypto?.subtle)return null;
 const bytes=new TextEncoder().encode(JSON.stringify(['verified-automatic-phrase-v1',scope,norm(source)]));
 const hash=new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes));
 return Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('');
}
// Capture just the durable keys relevant to this exact source scope. The
// caller separately checks native source and terms/correction revision.
export async function captureAutomaticMemberMemory(memory,scope,sources){
 if(!Array.isArray(memory)||!Array.isArray(sources)||!sources.length)return null;
 const keys=new Set();
 for(const source of sources){
  if(!admissible(scope,source))continue;
  const key=await keyFor(scope,source);if(key===null)return null;keys.add(key);
 }
 const projection=rows=>JSON.stringify(rows.filter(r=>keys.has(r.key)));
 const before=projection(memory);
 return rows=>{try{return Array.isArray(rows)&&projection(rows)===before;}catch{return false;}};
}
export function readAutomaticMemory(json){
 try{
  if(typeof json!=='string'||json.length>serializedLimit)return [];
  const {version,rows}=JSON.parse(json);
  if(version!==1||!Array.isArray(rows)||rows.length>limit)return [];
  const entries=[],seen=new Set();
  for(const row of rows){
   if(!sha.test(row?.key??'')||seen.has(row.key))return [];seen.add(row.key);
   if(row.blocked===true&&Object.keys(row).length===2){entries.push({key:row.key,blocked:true});continue;}
   if(Object.keys(row).length!==2||!acceptable(row.translation))return [];
   entries.push({key:row.key,translation:row.translation});
  }
  return entries;
 }catch{return [];}
}
export const serializeAutomaticMemory=rows=>JSON.stringify({version:1,rows});
export async function learnFinishedTranslations(base,proposals,{completed,verify,allowed=()=>true,completeBatch=false,onReport}){
 if(!completed||!allowed()||typeof verify!=='function'||!proposals?.length)return base;
 if(completeBatch&&(!Array.isArray(proposals)||proposals.length>25000))return base;
 let memory=base;
 const index=new Map(base.map((r,i)=>[r.key,i]));
 let used=serializeAutomaticMemory(base).length;
 const queue=completeBatch?newAutomaticBatchProposals():newAutomaticProposals();
 const report={input:proposals.length,eligible:0,alreadyBound:0,duplicateOrHeld:0,reproofRejected:0,capacityHeld:0,newPairs:0,conflictBlocked:0};
 for(const row of proposals){if(!completeBatch&&queue.rows.length>=80)break;offerAutomaticProposal(queue,row);}
 report.eligible=queue.rows.length;report.duplicateOrHeld=report.input-report.eligible;
 for(const row of queue.rows){
  if(!acceptable(row.translation))continue;
  const key=await keyFor(row.scope,row.source);
  if(!allowed())return base;
  if(key===null)continue;
  const position=index.get(key),old=position===undefined?undefined:memory[position];
  if(old?.blocked){report.duplicateOrHeld++;continue;}
  if(old?.translation===row.translation){report.alreadyBound++;continue;}
  // Full storage does not grant eviction rights or skip conflict handling.
  // Only existing keys may still be re-proved after the fixed capacity.
  const addition={key,translation:row.translation},addedSize=JSON.stringify(addition).length+(memory.length?1:0);
  if(!old&&(memory.length>=limit||used+addedSize>serializedLimit)){report.capacityHeld++;continue;}
  let verified=false;try{verified=await verify(row.source,row.translation,row)===true;}catch{}
  if(!allowed())return base;
  if(!verified){report.reproofRejected++;continue;}
  if(old&&equivalentVerifiedRinseOutcome(row.source,old.translation,row.translation)){report.alreadyBound++;continue;}
  if(old){const blocked={key,blocked:true};if(memory===base)memory=base.slice();memory[position]=blocked;used+=JSON.stringify(blocked).length-JSON.stringify(old).length;report.conflictBlocked++;continue;}
  if(memory.length>=limit||used+addedSize>serializedLimit){report.capacityHeld++;continue;}
  if(memory===base)memory=base.slice();index.set(key,memory.length);memory.push(addition);used+=addedSize;report.newPairs++;
 }
 if(completeBatch&&allowed()&&typeof onReport==='function'){const oldKeys=new Set(base.map(r=>r.key));report.newPairs=memory.filter(r=>!r.blocked&&!oldKeys.has(r.key)).length;onReport(Object.freeze(report));}
 return memory;
}
export async function getAutomaticTranslation(memory,scope,source,verify){
 if(!memory.length||typeof verify!=='function')return null;
 const key=await keyFor(scope,source);
 if(key===null)return null;
 const translation=memory.find(x=>x.key===key&&!x.blocked)?.translation;
 if(!acceptable(translation)||!quality(source,translation))return null;
 try{return await verify(source,translation)===true?translation:null;}catch{return null;}
}

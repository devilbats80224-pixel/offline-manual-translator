// Public-source technical phrase readings, independently reviewed against the
// exact publicly obtainable PDF editions. The pack contains only source
// fingerprints and Chinese technical readings; no private correction record,
// native placement grant, or user data. Keep geometry and group proof intact.
import pack from './public-technical-phrase-pack.json' with {type:'json'};
import {readPublicReconstructedPrimaryGroups} from './public-reconstructed-body-reading.mjs';
import {contextualPageDigest} from './private-contextual-reviewed-batch.mjs';
import {translationIssues} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
freeze(pack);
const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),v=>v.toString(16).padStart(2,'0')).join('');
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const own=(x,k)=>{const d=Object.getOwnPropertyDescriptor(x,k);return !!d&&Object.hasOwn(d,'value');};
function dense(a,max){if(!Array.isArray(a)||a.length>max||Reflect.ownKeys(a).length!==a.length+1)return false;for(let i=0;i<a.length;i++)if(!own(a,String(i)))return false;return true;}
// Only the independently source-bound raised-degree group may contain these
// literal glyphs. The regular row validator/quality gate still applies.
function exactRaisedDegree(g){
 const r=g.rows;
 if(g.raisedDegree!==true||![3,5].includes(r.length)||!r.every((v,i)=>i===0||v.index===r[i-1].index+1))return false;
 if(r.length===3)return r[0].target==='6.4.1 確認熱箱溫度為 55'&&r[1].target==='°'&&r[2].target==='C。';
 return r[0].target==='將蝕刻腔室加熱器設定降至 35'&&r[1].target==='°'&&r[2].target==='C 至 40'&&r[3].target==='°'&&r[4].target==='C。';
}
// Reviewed complete clauses may use a printed part descriptor, but cannot
// inherit unprinted grit or repeat a magnitude already present in the source.
// This extra invariant does not authorize any source outside its exact group.
export function completePublicProcedureCandidate(source,target){
 if(typeof source!=='string'||typeof target!=='string'||!/\p{Script=Han}/u.test(target))return false;
 // A conservative supplemental screen for the explicit negative end
 // conditions and pressure limit in these reviewed clauses. It only
 // rejects missing qualifiers; exact source and reviewed target digests
 // remain mandatory and this is not a general semantic approval test.
 if(/\buntil\s+no\b|\buntil\b[^.;]{0,180}\bno longer\b/iu.test(source)&&
    !/直到[^。；]{0,100}(?:不再|不見|不看|看不見|無法|沒有|再也不|再也看不見)/u.test(target))return false;
 if(/\bmay not\b/iu.test(source)&&!/可能[^。；]{0,50}(?:不|無法)/u.test(target))return false;
 if(/\bwithout damaging\b/iu.test(source)&&!/不損傷/u.test(target))return false;
 if(/\bonly light pressure\b/iu.test(source)&&!/(?:僅|只)[^。；]{0,30}輕微壓力/u.test(target))return false;
 return printedNumericInvariant(source,target).exact&&!translationIssues(source,target,true).length&&
  acceptsApprovedEtchText(source,target)&&acceptsApprovedBrandText(source,target);
}
const byEdition=new Map();
for(const group of pack){
 if(!hex(group.edition)||!hex(group.pageSHA)||group.rotation!==0||!Number.isSafeInteger(group.pageCount)||!Number.isSafeInteger(group.page)||group.page<1||group.page>group.pageCount||typeof group.group!=='string'||!dense(group.rows,30)||!group.rows.length||group.rows.some(r=>!Number.isSafeInteger(r.index)||r.index<0||!hex(r.sourceSHA)||!hex(r.targetSHA)||typeof r.target!=='string'))throw Error('invalid public technical phrase pack');
 const edition=byEdition.get(group.edition)??new Map(),groups=edition.get(group.page)??[];
 if(groups.some(g=>g.pageCount!==group.pageCount||g.pageSHA!==group.pageSHA||g.group===group.group||g.rows.some(r=>group.rows.some(s=>s.index===r.index))))throw Error('ambiguous public technical phrase group');
 if(new Set(group.rows.map(r=>r.index)).size!==group.rows.length)throw Error('duplicate source member');
 if(Object.hasOwn(group,'completeProcedure')&&(group.completeProcedure!==true||Object.hasOwn(group,'raisedDegree')||group.rows.some((r,i)=>i&&r.index!==group.rows[i-1].index+1)))throw Error('invalid complete procedure group');
 if(Object.hasOwn(group,'raisedDegree')?!exactRaisedDegree(group):group.rows.some(r=>!(/\p{Script=Han}/u.test(r.target))))throw Error('invalid technical reading glyph group');
 groups.push(group);edition.set(group.page,groups);byEdition.set(group.edition,edition);
}
export const publicTechnicalPhraseStats=Object.freeze({editions:byEdition.size,groups:pack.length,positions:pack.reduce((n,g)=>n+g.rows.length,0)});
export function hasPublicTechnicalPhrasePage(edition,page){return byEdition.get(edition)?.has(page)===true;}
function pageSnapshot(doc,section){
 if(!doc||!own(doc,'fileDigest')||!own(doc,'sections')||!hex(doc.fileDigest)||!dense(doc.sections,400)||!section||!own(section,'p')||!own(section,'view')||!own(section,'units')||!Number.isSafeInteger(section.p)||!section.view||!own(section.view,'rotation')||section.view.rotation!==0||doc.sections[section.p-1]!==section||!dense(section.units,1500)||!section.units.length)return null;
 const units=section.units,rows=units.slice(),boxes=[];
 const snapshot=[];
 for(const u of rows){
  if(!u||!['text','orig','boxes'].every(k=>own(u,k))||typeof u.text!=='string'||u.orig!==u.text||!dense(u.boxes,8)||!u.boxes.length)return null;
  boxes.push(u.boxes);const b=[];
  for(const v of u.boxes){
   if(!v||!['x','y','w','h'].every(k=>own(v,k)&&typeof v[k]==='number'&&Number.isFinite(v[k]))||v.w<=0||v.h<=0||Object.hasOwn(v,'noOverlay')&&(!own(v,'noOverlay')||typeof v.noOverlay!=='boolean'))return null;
   b.push({x:v.x,y:v.y,w:v.w,h:v.h,noOverlay:v.noOverlay===true});
  }
  snapshot.push({text:u.text,orig:u.orig,boxes:b});
 }
 return {doc,section,edition:doc.fileDigest,sections:doc.sections,pageCount:doc.sections.length,p:section.p,rotation:section.view.rotation,view:section.view,units,rows,boxes,boxRefs:boxes.map(b=>b.slice()),snapshot,shape:JSON.stringify(snapshot)};
}
function live(state){
 try{const now=pageSnapshot(state.doc,state.section);return !!now&&now.edition===state.edition&&now.sections===state.sections&&now.pageCount===state.pageCount&&now.p===state.p&&now.view===state.view&&now.units===state.units&&now.shape===state.shape&&now.rows.every((u,i)=>u===state.rows[i]&&now.boxes[i]===state.boxes[i]&&now.boxRefs[i].every((b,j)=>b===state.boxRefs[i][j]));}catch{return false;}
}
const tokens=new WeakMap();
// No work for unrelated editions/pages. Digest the detached complete native
// page exactly once, then verify each whole source group before furnishing
// any member, including the retained companions of atomic groups.
export async function preparePublicTechnicalPhrasePage(doc,section,{overridden=()=>false}={}){
 try{
  const groups=byEdition.get(doc?.fileDigest)?.get(section?.p)??[];
  const readPrimary=()=>readPublicReconstructedPrimaryGroups(doc?.publicReconstructedBodyReadingAt?.(section?.p),{edition:doc?.fileDigest,section,sections:doc?.sections});
  const primary=readPrimary(),primaryCurrent=()=>readPrimary()===primary;
  if((!groups.length&&!primary?.length)||!globalThis.crypto?.subtle||typeof overridden!=='function')return null;
  const state=pageSnapshot(doc,section);
  if(!state||groups.some(g=>g.pageCount!==state.pageCount))return null;
  const pageSHA=await contextualPageDigest({p:state.p,view:{rotation:state.rotation},units:state.snapshot});
  if(!pageSHA||groups.some(g=>g.pageSHA!==pageSHA)||!live(state))return null;
  const readings=new Map(),groupsByUnit=new Map(),primaryUnits=new Set();
  for(const g of groups){
   const members=g.rows.map(r=>state.rows[r.index]);if(members.some(u=>!u||overridden(u)))continue;
   const collected=[];
   for(const r of g.rows){
    const unit=state.snapshot[r.index];
    if(!unit||unit.boxes.some(b=>b.noOverlay)||await digest(unit.text)!==r.sourceSHA||!live(state)||await digest(r.target)!==r.targetSHA||!live(state)||translationIssues(unit.text,r.target,true).length||!acceptsApprovedEtchText(unit.text,r.target)||!acceptsApprovedBrandText(unit.text,r.target)||g.completeProcedure===true&&!completePublicProcedureCandidate(unit.text,r.target)){collected.length=0;break;}
    collected.push([state.rows[r.index],Object.freeze({text:r.target,group:g.group,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false})]);
   }
   if(collected.length===g.rows.length&&!members.some(overridden)&&live(state))for(const [u,r] of collected){readings.set(u,r);groupsByUnit.set(u,members);}
  }
  for(const g of primary??[]){
   const members=g.rows.map(r=>state.rows[r.index]);
   if(members.some(u=>!u||readings.has(u)||overridden(u)))continue;
   const collected=[];
   for(const r of g.rows){
    const u=state.snapshot[r.index];
    if(!u||u.boxes.some(b=>b.noOverlay)||await digest(u.text)!==r.sourceSHA||!live(state)||await digest(r.target)!==r.targetSHA||!live(state)||translationIssues(u.text,r.target,true).length||!acceptsApprovedEtchText(u.text,r.target)||!acceptsApprovedBrandText(u.text,r.target))break;
    collected.push([state.rows[r.index],Object.freeze({text:r.target,group:g.group,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,primaryOnly:true,literal:r.literal,...(g.nativeOnly===true?{nativeOnly:true}:{})})]);
   }
   if(collected.length===g.rows.length&&primaryCurrent()&&!members.some(overridden)&&live(state))for(const [u,r] of collected){readings.set(u,r);groupsByUnit.set(u,members);primaryUnits.add(u);}
  }
  if(!readings.size||!live(state))return null;
  const token=Object.freeze({});tokens.set(token,{state,readings,groupsByUnit,overridden,primaryUnits,primaryCurrent});return token;
 }catch{return null;}
}
export function publicTechnicalPhraseReading(token,unit){
 try{const t=tokens.get(token);return t&&live(t.state)&&t.groupsByUnit.has(unit)&&(!t.primaryUnits.has(unit)||t.primaryCurrent())&&!t.groupsByUnit.get(unit).some(t.overridden)&&live(t.state)?t.readings.get(unit)??null:null;}catch{return null;}
}
export function publicTechnicalPhraseForSource(token,source,context={}){
 try{
  const t=tokens.get(token);if(!t||!live(t.state)||typeof source!=='string'||context.documentDigest!==t.state.edition||context.sourcePage!==t.state.p||!dense(context.nativePageLines,1500)||context.nativePageLines.length!==t.state.rows.length||context.nativePageLines.some((s,i)=>s!==t.state.rows[i].text))return null;
  const units=t.state.rows.filter(u=>u.text===source);if(units.length!==1)return null;
  const reading=publicTechnicalPhraseReading(token,units[0]);
  return reading?.nativeOnly===true?null:reading;
 }catch{return null;}
}

// This marker certifies canonical reading only, never native paint or learning.
const primaryMarks=new WeakMap();
export function clearPublicPrimaryBodyReading(unit){
 const group=primaryMarks.get(unit);
 if(group)for(const member of group.members)if(primaryMarks.get(member)===group)primaryMarks.delete(member);
}
export function readPublicPrimaryBodyReading(unit){
 try{const m=primaryMarks.get(unit);return m&&m.members.every((u,i)=>primaryMarks.get(u)===m&&!u.tr&&publicTechnicalPhraseReading(m.token,u)===m.readings[i])?m.readings[m.members.indexOf(unit)]??null:null;}catch{return null;}
}
export function commitPublicPrimaryBodyReadings(token,entries){
 try{
  const t=tokens.get(token);if(!t||!dense(entries,1500)||entries.length!==t.primaryUnits.size||!entries.length||new Set(entries.map(e=>e.u)).size!==entries.length||entries.some(({u,reading})=>!t.primaryUnits.has(u)||publicTechnicalPhraseReading(token,u)!==reading||typeof u.put!=='function'))return false;
  for(const {u} of entries){clearPublicPrimaryBodyReading(u);u.put(null);}
  if(entries.some(({u,reading})=>!!u.tr||publicTechnicalPhraseReading(token,u)!==reading))return false;
  const marked=new Set(),staged=[];
  for(const {u} of entries){
   if(marked.has(u))continue;
   const members=Object.freeze(t.groupsByUnit.get(u).slice()),readings=Object.freeze(members.map(v=>publicTechnicalPhraseReading(token,v)));
   if(readings.some(r=>!r?.primaryOnly)||members.some(v=>!t.primaryUnits.has(v)))return false;
   const group=Object.freeze({token,members,readings});
   staged.push(group);for(const member of members)marked.add(member);
  }
  for(const group of staged)for(const member of group.members)primaryMarks.set(member,group);
  return true;
 }catch{return false;}
}

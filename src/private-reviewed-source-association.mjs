import {contextualSlotBinding,contextualPageDigest,verifyContextualSlot} from './private-contextual-reviewed-batch.mjs';
import {renderText} from './core.mjs';
import {readComparisonFigureCaption} from './supply-labels.mjs';
import {readMaintenanceHeading} from './maintenance-headings.mjs';

const tag=/^[a-f0-9]{64}$/u;
const matchedContextual=new WeakMap(),activeNativeContextual=new WeakMap();
export function markReviewedContextualNative(unit,translation){
 activeNativeContextual.delete(unit);const match=matchedContextual.get(unit);
 if(match&&match.entry.translation===translation&&unit.tr===translation)activeNativeContextual.set(unit,match);
}
export function clearReviewedContextualNative(unit){activeNativeContextual.delete(unit);}
export function readReviewedContextualNative(unit,{section,edition}={}){
 const match=activeNativeContextual.get(unit);return match&&match.section===section&&match.entry.association.edition===edition&&match.entry.source===unit.orig&&match.entry.translation===unit.tr?structuredClone(match.entry):null;
}
const roles=new Set(['figure','heading','operation']);
const coordinate=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=16384;
const box=a=>Array.isArray(a)&&a.length===4&&a.every(coordinate)&&a[2]>0&&a[3]>0;
const signature=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
const own=(o,k)=>Object.hasOwn(o,k);
const keys=['version','state','edition','page','rotation','role','unitSha','approvalSha','boxes','neighbors'];
export const sourceSlotBinding=(value,scope)=>{
 if(value?.version===2)return contextualSlotBinding(value,scope);
 if(!value||Object.keys(value).length!==keys.length||!keys.every(k=>own(value,k)))return null;
 const {version,state,edition,page,rotation,role,unitSha,approvalSha,boxes,neighbors}=value;
 if(version!==1||state!=='owner-approved'||![edition,unitSha,approvalSha].every(x=>typeof x==='string'&&tag.test(x))||
  !Number.isSafeInteger(page)||page<1||page>400||rotation!==0||!roles.has(role)||!Array.isArray(boxes)||!boxes.length||boxes.length>8||
  !boxes.every(box)||!Array.isArray(neighbors)||neighbors.length!==2||!neighbors.some(x=>typeof x==='string')||
  !neighbors.every(x=>x===null||typeof x==='string'&&tag.test(x))||
  (scope!=='fab:document-'+edition&&scope!=='litho:document-'+edition))return null;
 return {version,state,edition,page,rotation,role,unitSha,approvalSha,boxes:boxes.map(a=>a.slice()),neighbors:neighbors.slice()};
};
const rounded=x=>Math.round(x*1000);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const figure=/^fig(?:ure)?[.]?\s+\d{1,3}[a-z]?\s*:\s*(.+)$/iu;
async function canonicalReading(row,source,terms,options){
 const fig=source.match(figure),heading=readMaintenanceHeading(source);
 if(row.role==='figure'&&(!fig||!readComparisonFigureCaption(fig[1]))||
    row.role==='heading'&&!heading||row.role==='operation'&&(fig||heading))return null;
 try{
  const result=await renderText(source,terms,()=>{throw Error('A private slot cannot invoke inference');},options);
  return !result.review&&!result.untranslated&&typeof result.text==='string'&&/[\p{Script=Han}]/u.test(result.text)&&
   (row.role!=='operation'||result.verifiedProcedure===true)?result.text:null;
 }catch{return null;}
}

// From a locally imported, explicitly owner-approved slot list. The original
// bytes are bound by the app's loader, never by the filename or by the pack.
// No model, source download, implicit admission or weaker text-only route.
export async function resolveReviewedSourcePage({entries,doc,section,scope,terms,options,overridden=()=>false}={}){
 const out=new Map();
 if(!Array.isArray(entries)||entries.length>500||!tag.test(doc?.fileDigest??'')||!Array.isArray(doc.sections)||
  section?.view?.rotation!==0||!Number.isSafeInteger(section?.p)||doc.sections[section.p-1]!==section||
  !section.units?.length||!globalThis.crypto?.subtle)return out;
 const eligible=entries.filter(e=>e?.scope===scope&&e.association?.edition===doc.fileDigest&&e.association.page===section.p);
 if(!eligible.length)return out;
 const table=new Map();
 const contextual=eligible.some(e=>e.association?.version===2);
 const pageSha=contextual?await contextualPageDigest(section):null;
 for(const entry of eligible){
  const bind=sourceSlotBinding(entry.association,entry.scope);
  if(!bind||bind.rotation!==section.view.rotation||typeof entry.source!=='string'||!entry.source||entry.source.length>1400||typeof entry.translation!=='string'||entry.translation.length>2200)continue;
  const found=table.get(entry.source)??[];found.push([entry,bind]);table.set(entry.source,found);
 }
 const matches=new Map();
 for(const s of doc.sections)for(const unit of s.units??[])if(table.has(unit.text))
  matches.set(unit.text,(matches.get(unit.text)??0)+1);
 for(const [i,u] of section.units.entries()){
  const choices=table.get(u.text);
  if(choices?.length!==1||overridden(u)||!Array.isArray(u.boxes)||u.boxes.some(b=>b.noOverlay))continue;
  const [[entry,bind]]=choices;
  if(bind.version===2?section.units.filter(v=>v.text===u.text).length!==1:matches.get(u.text)!==1)continue;
  const geometry=u.boxes.map(({x,y,w,h})=>[x,y,w,h]);
  if(geometry.length!==bind.boxes.length||geometry.some((b,j)=>!box(b)||!same(b.map(rounded),bind.boxes[j].map(rounded))))continue;
  const before=section.units[i-1]?.text??null,after=section.units[i+1]?.text??null;
  const digests=await Promise.all([u.text,before,after].map(t=>t===null?null:signature(t)));
  if(digests[0]!==bind.unitSha||bind.version!==2&&!same(digests.slice(1),bind.neighbors))continue;
  if(bind.version===2){
   if(!pageSha||!await verifyContextualSlot(entry,{scope,doc,section,unit:u,index:i,pageSha}))continue;
   // The current verified domain rules remain authoritative over an older
   // local contextual review. A no-model probe cannot generate a new draft.
   let current=null;try{current=await renderText(u.text,terms,()=>{throw Error('A contextual slot cannot invoke inference');},options);}catch{}
   if(current?.verifiedProcedure===true&&!current.review&&!current.untranslated&&current.text!==entry.translation)continue;
   matchedContextual.set(u,{section,entry:structuredClone(entry)});out.set(u,entry.translation);
  }else if(await canonicalReading(bind,u.text,terms,options)===entry.translation)out.set(u,entry.translation);
 }
 return out;
}

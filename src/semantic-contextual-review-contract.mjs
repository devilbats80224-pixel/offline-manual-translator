// V3 reviewer draft source contract from already-public 756926c; deliberately
// not imported by the existing app, correction store, native worker or SOP.
// No owner-approved admission, storage, transport or paint capability.
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
const tag=/^[a-f0-9]{64}$/u,hash=x=>typeof x==='string'&&tag.test(x),own=(x,k)=>Object.hasOwn(x,k);
const dataKey=(x,k)=>{const d=Object.getOwnPropertyDescriptor(x,k);return !!d&&own(d,'value');};
const exactKeys=(x,k)=>x&&typeof x==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(x))&&Reflect.ownKeys(x).length===k.length&&k.every(v=>dataKey(x,v));
function dense(a){if(!Array.isArray(a)||a.length>25000||Reflect.ownKeys(a).length!==a.length+1)return false;for(let i=0;i<a.length;i++){const d=Object.getOwnPropertyDescriptor(a,i);if(!d||!Object.hasOwn(d,'value'))return false;}return true;}
const coordinate=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=16384;
const box=b=>dense(b)&&b.length===4&&b.every(coordinate)&&b[2]>0&&b[3]>0;
const quant=b=>b.map(x=>Math.round(x*1000));
const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),v=>v.toString(16).padStart(2,'0')).join('');
export const contextualPackSchema='paperflow-contextual-reviewed-pack-v1';
const keys=['version','state','role','edition','page','rotation','unitSha','targetSha','pageSha','reviewSha','boxes','neighbors'];
const semanticKeys=[...keys,'sourceReviewSha','group'];
const validRotation=v=>[0,90,180,270].includes(v);
const validGroup=(g,unitSha,targetSha)=>g===null||dense(g)&&g.length>=2&&g.length<=8&&g.every(x=>dense(x)&&x.length===2&&x.every(hash))&&new Set(g.map(x=>x[0])).size===g.length&&g.some(x=>x[0]===unitSha&&x[1]===targetSha);
const geometry=u=>dense(u?.boxes)&&u.boxes.length>0&&u.boxes.length<=8&&u.boxes.every(b=>b&&['x','y','w','h'].every(k=>dataKey(b,k))&&(!own(b,'noOverlay')||dataKey(b,'noOverlay')))?u.boxes.map(({x,y,w,h})=>[x,y,w,h]):null;
// All page rows are included, not just the selected targets. Geometry is
// quantized identically to existing reviewed slots, never a filename key.
export async function contextualSemanticPageDigest(section){
 if(!dense(section?.units)||!section.units.length||section.units.length>1500||!validRotation(section.view?.rotation))return null;
 const parts=[];for(const u of section.units){const g=geometry(u);if(typeof u.text!=='string'||u.text.length>2000||!g||!g.every(box))return null;parts.push([u.text,g.map(quant),u.boxes.map(b=>b.noOverlay===true)]);}
 return digest(JSON.stringify([3,section.view.rotation,parts]));
}
const rawAssociationKeys=['edition','page','rotation','pageSha','boxes','neighbors','sourceReviewSha','group'];
const associationArrays=a=>dense(a?.boxes)&&a.boxes.length>0&&a.boxes.length<=8&&a.boxes.every(box)&&dense(a.neighbors)&&a.neighbors.length===2&&(a.group===null||dense(a.group)&&a.group.length>=2&&a.group.length<=8&&a.group.every(x=>dense(x)&&x.length===2));
const draftInput=e=>exactKeys(e,['scope','source','translation','association'])&&exactKeys(e.association,semanticKeys)&&associationArrays(e.association);
function contextualSlotBinding(value,scope){
 if(!exactKeys(value,semanticKeys)||!associationArrays(value))return null;
 const {version,state,role,edition,page,rotation,unitSha,targetSha,pageSha,reviewSha,boxes,neighbors,sourceReviewSha,group}=value;
 if(version!==3||state!=='reviewer-confirmed'||role!=='semantic-contextual'||!validRotation(rotation)||!hash(sourceReviewSha)||!validGroup(group,unitSha,targetSha)||![edition,unitSha,targetSha,pageSha,reviewSha].every(hash)||
    !Number.isSafeInteger(page)||page<1||page>400||!dense(boxes)||!boxes.length||boxes.length>8||!boxes.every(box)||!dense(neighbors)||neighbors.length!==2||
    !neighbors.some(hash)||!neighbors.every(x=>x===null||hash(x))||!['fab:document-','litho:document-'].some(p=>scope===p+edition))return null;
 return {version,state,role,edition,page,rotation,unitSha,targetSha,pageSha,reviewSha,boxes:boxes.map(v=>v.slice()),neighbors:neighbors.slice(),sourceReviewSha,group:group===null?null:group.map(x=>x.slice())};
}
function exactDraft(source,target){return typeof source==='string'&&source.length>0&&source.length<=1400&&typeof target==='string'&&target.length<=2200&&target===target.trim().replace(/\s+/gu,' ')&&
 /\p{Script=Han}/u.test(target)&&source!==target&&!translationIssues(source,target,true).length&&admitsDomainSentence(source,target);}
const bindingData=(scope,b)=>[scope,b.edition,b.page,b.rotation,b.unitSha,b.targetSha,b.pageSha,b.boxes.map(quant),b.neighbors,3,b.role,b.sourceReviewSha,b.group];
const rowKey=e=>JSON.stringify([e.scope,e.association.page,e.source]);
// SHA proves integrity only. These reviewer drafts never enter current stored slots.
export async function createSemanticContextualReviewEntry({scope,source,translation,association}={}){
 if(!exactDraft(source,translation)||!exactKeys(association,rawAssociationKeys)||!associationArrays(association))return null;
 try{association=structuredClone(association);}catch{return null;}
 const entry={...association,version:3,state:'reviewer-confirmed',role:'semantic-contextual',unitSha:await digest(source),targetSha:await digest(translation),reviewSha:'0'.repeat(64)};
 let b=contextualSlotBinding(entry,scope);if(!b)return null;
 b.reviewSha=await digest(JSON.stringify(bindingData(scope,b)));
 return {scope,source,translation,association:b};
}
export async function semanticContextualReviewPack(entries){
 if(!dense(entries)||!entries.length||entries.length>500||!entries.every(draftInput))return null;
 try{entries=structuredClone(entries);}catch{return null;}
 const clean=[];for(const e of entries){if(!exactKeys(e,['scope','source','translation','association']))return null;const b=contextualSlotBinding(e.association,e.scope);if(!b||!exactDraft(e.source,e.translation)||await digest(e.source)!==b.unitSha||await digest(e.translation)!==b.targetSha||await digest(JSON.stringify(bindingData(e.scope,b)))!==b.reviewSha)return null;clean.push({scope:e.scope,source:e.source,translation:e.translation,association:b});}
 if(new Set(clean.map(rowKey)).size!==clean.length)return null;
 for(const e of clean)if(e.association.version===3&&e.association.group){const b=e.association;for(const [unitSha,targetSha] of b.group){const hits=clean.filter(x=>{const a=x.association;return x.scope===e.scope&&a.version===3&&a.edition===b.edition&&a.page===b.page&&a.pageSha===b.pageSha&&a.rotation===b.rotation&&a.sourceReviewSha===b.sourceReviewSha&&a.unitSha===unitSha&&a.targetSha===targetSha&&JSON.stringify(a.group)===JSON.stringify(b.group);});if(hits.length!==1)return null;}}
 return {schema:contextualPackSchema,batchSha:await digest(JSON.stringify(clean)),entries:clean};
}
export async function contextualUnitNeighbors(doc,section,index){
 if(doc?.sections?.[section?.p-1]!==section||!Number.isSafeInteger(index)||!section.units?.[index])return null;
 const before=section.units[index-1]??(index===0?doc.sections[section.p-2]?.units?.at(-1):null);
 const after=section.units[index+1]??(index===section.units.length-1?doc.sections[section.p]?.units?.[0]:null);
 if([before,after].some(u=>u&&typeof u.text!=='string'))return null;
 return Promise.all([before,after].map(u=>u?digest(u.text):null));
}

// Revalidate an entire current source page, including unselected neighbors.
// A reviewed draft is still only source-linked reading, never an owner grant.
const exactEqual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function liveGraph(doc){
 if(!hash(doc?.fileDigest)||!dense(doc.sections)||!doc.sections.length||doc.sections.length>400)return null;
 let count=0;const records=[],shape=[];
 for(const [i,s] of doc.sections.entries()){
  if(s?.p!==i+1||!validRotation(s.view?.rotation)||!dense(s.units)||!s.units.length||s.units.length>1500||(count+=s.units.length)>25000)return null;
  const rows=s.units.slice(),parts=[],boxRefs=[];
  for(const u of rows){
   const g=geometry(u);if(typeof u?.text!=='string'||u.text.length>2000||u.orig!==u.text||!g||!g.every(box))return null;
   parts.push([u.text,u.orig,g,u.boxes.map(b=>b.noOverlay===true)]);boxRefs.push({array:u.boxes,rows:u.boxes.slice()});
  }
  records.push({section:s,view:s.view,units:s.units,rows,boxRefs});shape.push([s.p,s.view.rotation,parts]);
 }
 return {sections:doc.sections,records,shape:JSON.stringify([doc.fileDigest,shape])};
}
function sameGraph(doc,prior){
 const now=liveGraph(doc);return now&&now.sections===prior.sections&&now.shape===prior.shape&&now.records.every((r,i)=>r.section===prior.records[i].section&&r.view===prior.records[i].view&&r.units===prior.records[i].units&&r.rows.every((u,j)=>u===prior.records[i].rows[j]&&r.boxRefs[j].array===prior.records[i].boxRefs[j].array&&r.boxRefs[j].rows.every((b,k)=>b===prior.records[i].boxRefs[j].rows[k])));
}
export async function verifySemanticContextualDraftPage({doc,section,pack,scope}={}){
 try{
  const graph=liveGraph(doc);if(!graph||doc.sections[section?.p-1]!==section||!exactKeys(pack,['schema','batchSha','entries'])||pack.schema!==contextualPackSchema||!hash(pack.batchSha))return null;
  if(!dense(pack.entries)||!pack.entries.length||pack.entries.length>500||!pack.entries.every(draftInput))return null;
  const raw=JSON.stringify(pack);if(raw.length>2_000_000)return null;
  const draft=structuredClone(pack),packArray=pack.entries,packRows=pack.entries.slice(),live=()=>sameGraph(doc,graph)&&exactKeys(pack,['schema','batchSha','entries'])&&pack.entries===packArray&&dense(pack.entries)&&pack.entries.length===packRows.length&&pack.entries.every(draftInput)&&packRows.every((r,i)=>pack.entries[i]===r)&&JSON.stringify(pack)===raw;
  const checked=await semanticContextualReviewPack(draft.entries);if(!checked||!exactEqual(checked,draft)||!live())return null;
  const pageSha=await contextualSemanticPageDigest(section);if(!pageSha||!live())return null;
  const selected=draft.entries.filter(e=>e.scope===scope&&e.association.edition===doc.fileDigest&&e.association.page===section.p);
  if(!selected.length)return null;
  const results=[];
  for(const e of selected){
   const a=e.association,hits=section.units.map((u,i)=>[u,i]).filter(([u])=>u.text===e.source);
   if(hits.length!==1||a.pageSha!==pageSha||a.rotation!==section.view.rotation)return null;
   const [u,index]=hits[0],g=geometry(u);
   if(!g||!g.every(box)||!exactEqual(g.map(quant),a.boxes.map(quant))||!exactEqual(await contextualUnitNeighbors(doc,section,index),a.neighbors)||!live())return null;
   results.push({index,source:e.source,target:e.translation,semanticOnly:true,reviewSha:a.reviewSha,sourceReviewSha:a.sourceReviewSha,group:a.group});
  }
  results.sort((a,b)=>a.index-b.index);
  for(const row of results)if(row.group){
   const selected=results.filter(x=>x.sourceReviewSha===row.sourceReviewSha&&exactEqual(x.group,row.group));
   if(selected.length!==row.group.length)return null;
   for(let i=0;i<selected.length;i++)if(i&&selected[i].index!==selected[i-1].index+1||await digest(selected[i].source)!==row.group[i][0]||await digest(selected[i].target)!==row.group[i][1]||!live())return null;
  }
  if(!live())return null;return Object.freeze(results.map(({group,...row})=>Object.freeze(row)));
 }catch{return null;}
}

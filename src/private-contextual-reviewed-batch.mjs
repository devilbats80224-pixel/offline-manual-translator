import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
const tag=/^[a-f0-9]{64}$/u,hash=x=>typeof x==='string'&&tag.test(x),own=(x,k)=>Object.hasOwn(x,k);
const exactKeys=(x,k)=>x&&typeof x==='object'&&Object.keys(x).length===k.length&&k.every(v=>own(x,v));
const coordinate=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=16384;
const box=b=>Array.isArray(b)&&b.length===4&&b.every(coordinate)&&b[2]>0&&b[3]>0;
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const quant=b=>b.map(x=>Math.round(x*1000));
const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),v=>v.toString(16).padStart(2,'0')).join('');
export const contextualPackSchema='paperflow-contextual-reviewed-pack-v1';
const keys=['version','state','role','edition','page','rotation','unitSha','targetSha','pageSha','reviewSha','boxes','neighbors'];
const storedKeys=[...keys,'batchSha','approvalSha'];
const semanticKeys=[...keys,'sourceReviewSha','group'];
const semanticStoredKeys=[...semanticKeys,'batchSha','approvalSha'];
export const isContextualAssociation=v=>v?.version===2||v?.version===3;
const validRotation=v=>[0,90,180,270].includes(v);
const validGroup=(g,unitSha,targetSha)=>g===null||Array.isArray(g)&&g.length>=2&&g.length<=8&&g.every(x=>Array.isArray(x)&&x.length===2&&x.every(hash))&&new Set(g.map(x=>x[0])).size===g.length&&g.some(x=>x[0]===unitSha&&x[1]===targetSha);
const geometry=(u,target=true)=>Array.isArray(u?.boxes)&&u.boxes.length>0&&u.boxes.length<=8&&(!target||!u.boxes.some(b=>b.noOverlay))?u.boxes.map(({x,y,w,h})=>[x,y,w,h]):null;
// All page rows are included, not just the selected targets. Geometry is
// quantized identically to existing reviewed slots, never a filename key.
export async function contextualPageDigest(section,version=2){
 const semantic=version===3;if(!semantic&&version!==2||!Array.isArray(section?.units)||!section.units.length||section.units.length>1500||(semantic?!validRotation(section.view?.rotation):section.view?.rotation!==0))return null;
 const parts=[];for(const u of section.units){const g=geometry(u,false);if(typeof u.text!=='string'||u.text.length>2000||!g||!g.every(box))return null;parts.push([u.text,g.map(quant),u.boxes.map(b=>b.noOverlay===true)]);}
 return digest(JSON.stringify(semantic?[3,section.view.rotation,parts]:parts));
}
export function contextualSlotBinding(value,scope,state='owner-approved'){
 const owner=state==='owner-approved',semantic=value?.version===3;if(!exactKeys(value,semantic?(owner?semanticStoredKeys:semanticKeys):(owner?storedKeys:keys)))return null;
 const {version,role,edition,page,rotation,unitSha,targetSha,pageSha,reviewSha,boxes,neighbors}=value;
 if((semantic?role!=='semantic-contextual'||!validRotation(rotation)||!hash(value.sourceReviewSha)||!validGroup(value.group,unitSha,targetSha):version!==2||role!=='contextual'||rotation!==0)||value.state!==state||![edition,unitSha,targetSha,pageSha,reviewSha].every(hash)||
    owner&&![value.batchSha,value.approvalSha].every(hash)||!Number.isSafeInteger(page)||page<1||page>400||
    !Array.isArray(boxes)||!boxes.length||boxes.length>8||!boxes.every(box)||!Array.isArray(neighbors)||neighbors.length!==2||
    !neighbors.some(hash)||!neighbors.every(x=>x===null||hash(x))||!['fab:document-','litho:document-'].some(p=>scope===p+edition))return null;
 return {version,state,role,edition,page,rotation,unitSha,targetSha,pageSha,reviewSha,boxes:boxes.map(v=>v.slice()),neighbors:neighbors.slice(),
  ...(semantic?{sourceReviewSha:value.sourceReviewSha,group:value.group===null?null:value.group.map(x=>x.slice())}:{}),...(owner?{batchSha:value.batchSha,approvalSha:value.approvalSha}:{})};
}
function exactDraft(source,target){return typeof source==='string'&&source.length>0&&source.length<=1400&&typeof target==='string'&&target.length<=2200&&target===target.trim().replace(/\s+/gu,' ')&&
 /\p{Script=Han}/u.test(target)&&source!==target&&!translationIssues(source,target,true).length&&admitsDomainSentence(source,target);}
const bindingData=(scope,b)=>[scope,b.edition,b.page,b.rotation,b.unitSha,b.targetSha,b.pageSha,b.boxes.map(quant),b.neighbors,...(b.version===3?[3,b.role,b.sourceReviewSha,b.group]:[])];
const approvalData=(scope,b)=>[contextualPackSchema,b.batchSha,b.reviewSha,...bindingData(scope,b)];
const rowKey=e=>JSON.stringify([e.scope,e.association.page,e.source]);
// SHA is integrity, not a signature of who reviewed. The approved state
// can only be issued after the separate application confirmation callback
// accepts the exact validated batch. Draft packs never enter stored slots.
export async function createContextualReviewEntry({scope,source,translation,association,semanticOnly=false}={}){
 if(!exactDraft(source,translation))return null;
 const entry={...association,version:semanticOnly?3:2,state:'reviewer-confirmed',role:semanticOnly?'semantic-contextual':'contextual',unitSha:await digest(source),targetSha:await digest(translation),reviewSha:'0'.repeat(64)};
 let b=contextualSlotBinding(entry,scope,'reviewer-confirmed');if(!b)return null;
 b.reviewSha=await digest(JSON.stringify(bindingData(scope,b)));
 return {scope,source,translation,association:b};
}
export async function contextualReviewPack(entries){
 if(!Array.isArray(entries)||!entries.length||entries.length>500)return null;
 const clean=[];for(const e of entries){if(!exactKeys(e,['scope','source','translation','association']))return null;const b=contextualSlotBinding(e.association,e.scope,'reviewer-confirmed');if(!b||!exactDraft(e.source,e.translation)||await digest(e.source)!==b.unitSha||await digest(e.translation)!==b.targetSha||await digest(JSON.stringify(bindingData(e.scope,b)))!==b.reviewSha)return null;clean.push({scope:e.scope,source:e.source,translation:e.translation,association:b});}
 if(new Set(clean.map(rowKey)).size!==clean.length)return null;
 for(const e of clean)if(e.association.version===3&&e.association.group){const b=e.association;for(const [unitSha,targetSha] of b.group){const hits=clean.filter(x=>{const a=x.association;return x.scope===e.scope&&a.version===3&&a.edition===b.edition&&a.page===b.page&&a.pageSha===b.pageSha&&a.rotation===b.rotation&&a.sourceReviewSha===b.sourceReviewSha&&a.unitSha===unitSha&&a.targetSha===targetSha&&JSON.stringify(a.group)===JSON.stringify(b.group);});if(hits.length!==1)return null;}}
 return {schema:contextualPackSchema,batchSha:await digest(JSON.stringify(clean)),entries:clean};
}
export async function admitContextualReviewPack({raw,existing,confirm}={}){
 if(typeof raw!=='string'||raw.length>2_000_000||!Array.isArray(existing)||typeof confirm!=='function')return null;
 let value;try{value=JSON.parse(raw);}catch{return null;}
 if(!exactKeys(value,['schema','batchSha','entries'])||value.schema!==contextualPackSchema||!hash(value.batchSha))return null;
 const pack=await contextualReviewPack(value.entries);if(!pack||pack.batchSha!==value.batchSha)return null;
 const owner=[];for(const e of pack.entries){const association={...e.association,state:'owner-approved',batchSha:pack.batchSha};association.approvalSha=await digest(JSON.stringify(approvalData(e.scope,association)));owner.push({...e,association});}
 const oldSlots=existing.filter(e=>e?.association),existingMap=new Map(oldSlots.map(e=>[rowKey(e),e]));const additions=[];
 if(existingMap.size!==oldSlots.length)return null;
 for(const e of owner){if(existing.some(v=>!v?.association&&v?.scope===e.scope&&v?.source===e.source))return null;const old=existingMap.get(rowKey(e));if(old){
  const prior=contextualSlotBinding(old.association,old.scope);
  if(!prior||old.source!==e.source||old.translation!==e.translation||prior.reviewSha!==e.association.reviewSha||JSON.stringify(bindingData(old.scope,prior))!==JSON.stringify(bindingData(e.scope,e.association))||prior.approvalSha!==await digest(JSON.stringify(approvalData(old.scope,prior))))return null;
 }else additions.push(e);}
 if(existing.length+additions.length>500)return null;
 const summary=Object.freeze({count:pack.entries.length,newCount:additions.length,documents:new Set(pack.entries.map(e=>e.association.edition)).size,batchSha:pack.batchSha});
 if(await confirm(summary)!==true)return null;
 // Return fresh copies only; mutable input/review state is never stored.
 return additions.map(e=>structuredClone(e));
}
// Source continuation may cross the page boundary. Bind the exact immediate
// preceding/following native row on adjoining pages rather than guessing.
export async function contextualUnitNeighbors(doc,section,index){
 if(doc?.sections?.[section?.p-1]!==section||!Number.isSafeInteger(index)||!section.units?.[index])return null;
 const before=section.units[index-1]??(index===0?doc.sections[section.p-2]?.units?.at(-1):null);
 const after=section.units[index+1]??(index===section.units.length-1?doc.sections[section.p]?.units?.[0]:null);
 if([before,after].some(u=>u&&typeof u.text!=='string'))return null;
 return Promise.all([before,after].map(u=>u?digest(u.text):null));
}
export async function verifyContextualSlot(entry,{scope,doc,section,unit,index,pageSha,terms,options}={}){
 const b=contextualSlotBinding(entry?.association,scope);
 if(!b||doc?.fileDigest!==b.edition||section?.p!==b.page||section.view?.rotation!==b.rotation||doc.sections?.[b.page-1]!==section||section.units?.[index]!==unit||unit.text!==entry.source||!exactDraft(entry.source,entry.translation))return false;
 const g=geometry(unit,b.version===2);if(!g||g.length!==b.boxes.length||!g.every(box)||g.some((v,i)=>!equal(quant(v),quant(b.boxes[i]))))return false;
 const neighbors=await contextualUnitNeighbors(doc,section,index);
 return !!neighbors&&equal(neighbors,b.neighbors)&&pageSha===b.pageSha&&await digest(entry.source)===b.unitSha&&await digest(entry.translation)===b.targetSha&&
  await digest(JSON.stringify(bindingData(scope,b)))===b.reviewSha&&await digest(JSON.stringify(approvalData(scope,b)))===b.approvalSha;
}

// A transport file has no authority to assert owner approval. Reconstruct
// its exact reviewed entry payload and obtain one new batch confirmation.
export async function reconfirmStoredContextualRows({entries,existing,confirm}={}){
 if(!Array.isArray(entries)||!entries.length||!Array.isArray(existing))return null;
 const drafts=[];
 for(const e of entries){const b=contextualSlotBinding(e?.association,e?.scope);if(!b||!exactDraft(e.source,e.translation)||await digest(e.source)!==b.unitSha||await digest(e.translation)!==b.targetSha||await digest(JSON.stringify(bindingData(e.scope,b)))!==b.reviewSha||await digest(JSON.stringify(approvalData(e.scope,b)))!==b.approvalSha)return null;
  const {batchSha,approvalSha,...rest}=b;drafts.push({scope:e.scope,source:e.source,translation:e.translation,association:{...rest,state:'reviewer-confirmed'}});
 }
 const pack=await contextualReviewPack(drafts);return pack?admitContextualReviewPack({raw:JSON.stringify(pack),existing,confirm}):null;
}
// Only this one-use in-memory capability permits external folder restore to
// install contextual entries. No self-written JSON property is an approval.
const restoreReceipts=new WeakMap();
export function hasContextualStoredRows(raw){
 if(typeof raw!=='string'||!raw)return false;
 try{return JSON.parse(raw)?.reviewedSlots?.some?.(x=>isContextualAssociation(x?.association))===true;}catch{return true;}
}
export async function authorizeContextualFolderRestore(record,{entries,ordinary,serialize,confirm}={}){
 if(!record?.data||!Array.isArray(entries)||!Array.isArray(ordinary)||typeof serialize!=='function'||!entries.length||ordinary.some(e=>isContextualAssociation(e?.association)))return null;
 try{
  const wire=JSON.parse(record.data.corrections);
  if(wire.schema!=='paperflow-corrections-v1'||!Array.isArray(wire.items)||!Array.isArray(wire.reviewedSlots))return null;
  const canonical=list=>{const clean=JSON.parse(serialize(list));return [...clean.items,...(clean.reviewedSlots??[])].map(e=>JSON.stringify(e)).sort();};
  const a=canonical([...wire.items,...wire.reviewedSlots]),b=canonical([...ordinary,...entries]);
  if(new Set(a).size!==a.length||!equal(a,b))return null;
 }catch{return null;}
 const accepted=await reconfirmStoredContextualRows({entries,existing:ordinary,confirm});if(accepted===null)return null;
 const approved=structuredClone(record);approved.data.corrections=serialize([...ordinary,...accepted]);
 if(!hasContextualStoredRows(approved.data.corrections))return null;
 const capability=Object.freeze({});restoreReceipts.set(capability,JSON.stringify(approved));return {record:approved,capability};
}
export function consumeContextualFolderRestore(record,capability){
 if(!hasContextualStoredRows(record?.data?.corrections))return true;
 const exact=restoreReceipts.get(capability);if(!exact)return false;
 restoreReceipts.delete(capability);return exact===JSON.stringify(record);
}

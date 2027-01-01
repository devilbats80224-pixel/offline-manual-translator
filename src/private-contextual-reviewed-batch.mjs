import {readNativeSeedLegacyOwnerMap} from './native-page-text.mjs';
import {translationIssues} from './translation-quality.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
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
const geometry=(u,target=true)=>Array.isArray(u?.boxes)&&u.boxes.length>0&&(!target||!u.boxes.some(b=>b.noOverlay))?u.boxes.map(({x,y,w,h})=>[x,y,w,h]):null;
// Actual authored paragraphs may own any number of verified native lines.
// All page rows are included, not just the selected targets. Geometry is
// quantized identically to existing reviewed slots, never a filename key.
export async function contextualPageDigest(section){
 if(!Array.isArray(section?.units)||!section.units.length||section.units.length>1500||section.view?.rotation!==0)return null;
 const parts=[];for(const u of section.units){const g=geometry(u,false);if(typeof u.text!=='string'||u.text.length>2000||!g||!g.every(box))return null;parts.push([u.text,g.map(quant),u.boxes.map(b=>b.noOverlay===true)]);}
 return digest(JSON.stringify(parts));
}
export function contextualSlotBinding(value,scope,state='owner-approved'){
 const owner=state==='owner-approved';if(!exactKeys(value,owner?storedKeys:keys))return null;
 const {version,role,edition,page,rotation,unitSha,targetSha,pageSha,reviewSha,boxes,neighbors}=value;
 if(version!==2||value.state!==state||role!=='contextual'||rotation!==0||![edition,unitSha,targetSha,pageSha,reviewSha].every(hash)||
    owner&&![value.batchSha,value.approvalSha].every(hash)||!Number.isSafeInteger(page)||page<1||page>400||
    !Array.isArray(boxes)||!boxes.length||!boxes.every(box)||!Array.isArray(neighbors)||neighbors.length!==2||
    !neighbors.some(hash)||!neighbors.every(x=>x===null||hash(x))||!['fab:document-','litho:document-'].some(p=>scope===p+edition))return null;
 return {version,state,role,edition,page,rotation,unitSha,targetSha,pageSha,reviewSha,boxes:boxes.map(v=>v.slice()),neighbors:neighbors.slice(),
  ...(owner?{batchSha:value.batchSha,approvalSha:value.approvalSha}:{})};
}
function exactDraft(source,target){return typeof source==='string'&&source.length>0&&source.length<=1400&&typeof target==='string'&&target.length<=2200&&target===target.trim().replace(/\s+/gu,' ')&&
 /\p{Script=Han}/u.test(target)&&source!==target&&!translationIssues(source,target,true).length&&acceptsApprovedEtchText(source,target)&&acceptsApprovedBrandText(source,target);}
const bindingData=(scope,b)=>[scope,b.edition,b.page,b.rotation,b.unitSha,b.targetSha,b.pageSha,b.boxes.map(quant),b.neighbors];
const approvalData=(scope,b)=>[contextualPackSchema,b.batchSha,b.reviewSha,...bindingData(scope,b)];
const rowKey=e=>JSON.stringify([e.scope,e.association.page,e.source]);
// SHA is integrity, not a signature of who reviewed. The approved state
// can only be issued after the separate application confirmation callback
// accepts the exact validated batch. Draft packs never enter stored slots.
export async function createContextualReviewEntry({scope,source,translation,association}={}){
 if(!exactDraft(source,translation))return null;
 const entry={...association,version:2,state:'reviewer-confirmed',role:'contextual',unitSha:await digest(source),targetSha:await digest(translation),reviewSha:'0'.repeat(64)};
 let b=contextualSlotBinding(entry,scope,'reviewer-confirmed');if(!b)return null;
 b.reviewSha=await digest(JSON.stringify(bindingData(scope,b)));
 return {scope,source,translation,association:b};
}
export async function contextualReviewPack(entries){
 if(!Array.isArray(entries)||!entries.length||entries.length>500)return null;
 const clean=[];for(const e of entries){if(!exactKeys(e,['scope','source','translation','association']))return null;const b=contextualSlotBinding(e.association,e.scope,'reviewer-confirmed');if(!b||!exactDraft(e.source,e.translation)||await digest(e.source)!==b.unitSha||await digest(e.translation)!==b.targetSha||await digest(JSON.stringify(bindingData(e.scope,b)))!==b.reviewSha)return null;clean.push({scope:e.scope,source:e.source,translation:e.translation,association:b});}
 if(new Set(clean.map(rowKey)).size!==clean.length)return null;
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
 if(!b||doc?.fileDigest!==b.edition||section?.p!==b.page||section.view?.rotation!==0||doc.sections?.[b.page-1]!==section||section.units?.[index]!==unit||unit.text!==entry.source||!exactDraft(entry.source,entry.translation))return false;
 const g=geometry(unit);if(!g||g.length!==b.boxes.length||!g.every(box)||g.some((v,i)=>!equal(quant(v),quant(b.boxes[i]))))return false;
 const neighbors=await contextualUnitNeighbors(doc,section,index);
 return !!neighbors&&equal(neighbors,b.neighbors)&&pageSha===b.pageSha&&await digest(entry.source)===b.unitSha&&await digest(entry.translation)===b.targetSha&&
  await digest(JSON.stringify(bindingData(scope,b)))===b.reviewSha&&await digest(JSON.stringify(approvalData(scope,b)))===b.approvalSha;
}

// A bundled prior-public review seed contains only target Chinese and exact
// integrity digests. Reconstruct the original reviewer binding from the live
// native source (including geometry and adjacent context). This predicate
// grants neither private owner approval, storage, painting nor Save.
export async function verifyReviewedContextualSeedBinding(row,{doc,section,unit,index,pageSha}={}){
 try{
  if(!row||doc?.fileDigest!==row.edition||!['fab:document-','litho:document-'].some(p=>row.scope===p+row.edition)||section?.p!==row.page||section.view?.rotation!==0||doc.sections?.[row.page-1]!==section||section.units?.[index]!==unit||unit.orig!==unit.text||!exactDraft(unit.text,row.translation)||pageSha!==row.pageSha)return false;
  const g=geometry(unit);if(!g||!g.every(box)||section.units.filter(u=>u.text===unit.text).length!==1)return false;
  const neighbors=await contextualUnitNeighbors(doc,section,index);
  if(!neighbors||!neighbors.some(hash))return false;
  const b={edition:row.edition,page:row.page,rotation:0,unitSha:row.unitSha,targetSha:row.targetSha,pageSha:row.pageSha,boxes:g,neighbors};
  return await digest(unit.text)===row.unitSha&&await digest(row.translation)===row.targetSha&&await digest(JSON.stringify(bindingData(row.scope,b)))===row.reviewSha;
 }catch{return false;}
}

// One source-only artifact for each current parsed document/page. No target
// or approval is cached. Native owner and policy checks remain at the reader.
// Capture all literal source/geometry and boundary rows before async digests;
// an observed mutation is sticky. Unsupported shapes hold, never remint.
const contextualSeedPages=new WeakMap();
function captureSeedSourcePage(doc,section){
 const data=(o,k)=>Object.getOwnPropertyDescriptor(o??{},k)?.value;
 const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&own(d,'value'));
 const page=data(section,'p'),edition=data(doc,'fileDigest'),sections=data(doc,'sections'),units=data(section,'units'),view=data(section,'view');
 if(!hash(edition)||!Number.isSafeInteger(page)||page<1||!dense(sections)||sections[page-1]!==section||!dense(units)||!units.length||units.length>1500||data(view,'rotation')!==0)return null;
 const records=[];
 function row(u){
  const text=data(u,'text'),orig=data(u,'orig'),boxes=data(u,'boxes');
  if(typeof text!=='string'||text.length>2000||!dense(boxes)||!boxes.length)return null;
  const b=boxes.map(x=>({ref:x,v:['x','y','w','h','noOverlay'].map(k=>Object.getOwnPropertyDescriptor(x,k))}));
  if(b.some(x=>x.v.some((d,i)=>i<4?!d||!own(d,'value'):d&&!own(d,'value'))))return null;
  const rect=b.map(x=>x.v.slice(0,4).map(d=>d.value));if(!rect.every(box))return null;
  return {u,text,orig,boxes,b,rect,flags:b.map(x=>x.v[4]?.value===true),target:!b.some(x=>x.v[4]?.value)};
 }
 for(const u of units){const v=row(u);if(!v)return null;records.push(v);}
 const boundary=(s,last)=>{if(!s)return null;const us=data(s,'units');if(!dense(us)||!us.length)return null;const u=us[last?us.length-1:0],text=data(u,'text');return typeof text==='string'?{s,us,u,text,last}:null;};
 const prev=boundary(sections[page-2],true),next=boundary(sections[page],false);
 if(sections[page-2]&&!prev||sections[page]&&!next)return null;
 const refs=sections.slice(),fixedBoundary=x=>!x||data(x.s,'units')===x.us&&dense(x.us)&&x.us[x.last?x.us.length-1:0]===x.u&&data(x.u,'text')===x.text;
 let valid=true;
 const fixed=()=>{if(!valid)return false;try{
  return valid=data(doc,'fileDigest')===edition&&data(doc,'sections')===sections&&dense(sections)&&equal(refs,sections)&&data(section,'p')===page&&data(section,'view')===view&&data(view,'rotation')===0&&data(section,'units')===units&&dense(units)&&units.length===records.length&&records.every((r,i)=>units[i]===r.u&&data(r.u,'text')===r.text&&data(r.u,'orig')===r.orig&&data(r.u,'boxes')===r.boxes&&dense(r.boxes)&&r.boxes.length===r.b.length&&r.b.every((b,k)=>r.boxes[k]===b.ref&&b.v.every((d,j)=>{const now=Object.getOwnPropertyDescriptor(b.ref,['x','y','w','h','noOverlay'][j]);return !!now===!!d&&(!d||own(now,'value')&&Object.is(now.value,d.value));})))&&fixedBoundary(prev)&&fixedBoundary(next);
 }catch{return valid=false;}};
 if(!fixed())return null;
 const counts=new Map(),digests=new Map();for(const r of records)counts.set(r.text,(counts.get(r.text)??0)+1);
 const hashText=t=>{if(!digests.has(t))digests.set(t,digest(t));return digests.get(t);};
 const pageDigest=digest(JSON.stringify(records.map(r=>[r.text,r.rect.map(quant),r.flags])));
 return {edition,page,section,records,prev,next,counts,hashText,pageDigest,fixed};
}
export async function verifyReviewedContextualSeedPageBindings(rows,{doc,section,ordinals}={}){
 const out=new Map();try{
  if(!Array.isArray(rows)||!rows.length||rows.length>500||!doc||typeof doc!=='object')return out;
  let pages=contextualSeedPages.get(doc);if(!pages){pages=new Map();contextualSeedPages.set(doc,pages);}
  const key=section?.p;if(!pages.has(key))pages.set(key,captureSeedSourcePage(doc,section));
  const a=pages.get(key);if(!a||a.section!==section||!a.fixed())return out;
  const pageSha=await a.pageDigest;if(!a.fixed())return out;
  const candidates=new Map(),duplicates=new Set();
  for(const r of rows){if(!r||r.edition!==a.edition||r.page!==a.page||r.pageSha!==pageSha||!['fab:document-','litho:document-'].some(p=>r.scope===p+a.edition))continue;
   if(candidates.has(r.unitSha))duplicates.add(r.unitSha);else candidates.set(r.unitSha,r);}
  const selected=ordinals===undefined?a.records.map((_,i)=>i):ordinals;
  if(!Array.isArray(selected)||selected.length>a.records.length||selected.some(i=>!Number.isSafeInteger(i)||i<0||i>=a.records.length)||new Set(selected).size!==selected.length)return out;
  for(const i of selected){
   const u=a.records[i];if(u.orig!==u.text||!u.target||a.counts.get(u.text)!==1)continue;
   const unitSha=await a.hashText(u.text);if(!a.fixed())return new Map();
   const supplied=candidates.get(unitSha);if(!supplied||duplicates.has(unitSha))continue;const r={...supplied};if(!exactDraft(u.text,r.translation))continue;
   const before=a.records[i-1]?.text??a.prev?.text,after=a.records[i+1]?.text??a.next?.text;
   const neighbors=await Promise.all([before,after].map(t=>typeof t==='string'?a.hashText(t):null));
   const b={edition:a.edition,page:a.page,rotation:0,unitSha,targetSha:r.targetSha,pageSha,boxes:u.rect,neighbors};
   if(neighbors.some(hash)&&await digest(r.translation)===r.targetSha&&await digest(JSON.stringify(bindingData(r.scope,b)))===r.reviewSha&&a.fixed()&&Object.keys(r).every(k=>Object.is(r[k],supplied[k])))out.set(u.u,supplied);
  }
  // A native grouping correction can change the whole logical page digest
  // although another owner's actual raw lines, geometry and immediate
  // context are untouched. Reprove the exact earlier digest and approval
  // against the private extraction projection, then map only intact owners
  // and both same-page neighbors using the existing raw-line identity map.
  // Current-page direct proofs still win; this is no fresh approval or paint.
  if(rows.some(r=>r?.pageSha!==pageSha)){
   const map=readNativeSeedLegacyOwnerMap(section);
   if(map?.current()&&a.fixed()){
    const legacyDoc={fileDigest:a.edition,sections:doc.sections.map((s,i)=>i===key-1?map.legacy:s)};
    const old=captureSeedSourcePage(legacyDoc,map.legacy);
    if(old?.fixed()&&map.current()){
     const legacySha=await old.pageDigest;
     if(!old.fixed()||!map.current()||!a.fixed())return new Map();
     if(legacySha!==pageSha){
      const oldRows=rows.filter(r=>r?.pageSha===legacySha);
      const legacyBindings=await verifyReviewedContextualSeedPageBindings(oldRows,{doc:legacyDoc,section:map.legacy});
      if(!old.fixed()||!map.current()||!a.fixed())return new Map();
      const wanted=new Set(selected);
      for(const [i,u] of old.records.entries()){
       const r=legacyBindings.get(u.u);if(!r)continue;
       const lo=Math.max(0,i-1),hi=Math.min(i+1,old.records.length-1);
       const range=Array.from({length:hi-lo+1},(_,n)=>lo+n),mapped=map.map(range);
       if(!mapped)continue;
       const n=mapped[i-lo],fresh=a.records[n];
       if(!wanted.has(n)||!fresh||out.has(fresh.u)||!fresh.target||fresh.orig!==fresh.text||fresh.text!==u.text||a.counts.get(fresh.text)!==1||
        (i===0)!==(n===0)||(i===old.records.length-1)!==(n===a.records.length-1)||
        !equal((u.rect??[]).flat(),(fresh.rect??[]).flat())||!equal(u.flags,fresh.flags)||
        (old.records[i-1]?.text??old.prev?.text)!==(a.records[n-1]?.text??a.prev?.text)||
        (old.records[i+1]?.text??old.next?.text)!==(a.records[n+1]?.text??a.next?.text))continue;
       if(!old.fixed()||!map.current()||!a.fixed())return new Map();
       out.set(fresh.u,r);
      }
      if(!old.fixed()||!map.current()||!a.fixed())return new Map();
     }
    }
   }
  }
  return a.fixed()?out:new Map();
 }catch{return new Map();}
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
 try{return JSON.parse(raw)?.reviewedSlots?.some?.(x=>x?.association?.version===2)===true;}catch{return true;}
}
export async function authorizeContextualFolderRestore(record,{entries,ordinary,serialize,confirm}={}){
 if(!record?.data||!Array.isArray(entries)||!Array.isArray(ordinary)||typeof serialize!=='function'||!entries.length||ordinary.some(e=>e?.association?.version===2))return null;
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

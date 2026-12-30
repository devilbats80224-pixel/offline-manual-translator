import {readReceipt,exportBodyReceipt,exportImageReceipt} from './workspace.mjs';
import {repairNotes} from './region-repair.mjs';
import {denseOwnDataArray,validNativeSource,nativeSourceGraph} from './source-graphic-inventory.mjs';
import {verifySavedProcedure} from './core.mjs';
import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {renderUnscopedRobotAxisHomeDraft} from './operation-bindings.mjs';
import {printedLiteralPolicy} from './printed-literal-policy.mjs';
export const repeatKey='paperflow.private-repeat.v1';
export const repeatClearEpochKey='paperflow.private-repeat-cleared.v1';
const repeatStorageLock='paperflow-private-repeat-cache-v1';
const epochPattern=/^(?:locked|isolated):[A-Za-z0-9-]{1,80}$/u;
const tokenPattern=/^[A-Za-z0-9-]{1,80}$/u;
function epochOf(storage){
 const value=storage.getItem(repeatClearEpochKey);
 if(value!==null&&!epochPattern.test(value))throw Error('Invalid repeat clear epoch');
 return value;
}
function payloadKey(epoch){
 return epoch?repeatKey+':'+epoch:repeatKey;
}
export function repeatStoragePayloadKey(storage){
 try{return payloadKey(epochOf(storage));}catch{return null;}
}
function availableLocks(){
 try{return globalThis.navigator?.locks;}catch{return null;}
}
function withRepeatLock(locks,work){
 return typeof locks?.request==='function'?locks.request(repeatStorageLock,work):Promise.resolve().then(work);
}
function repeatToken(){
 return Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
}
export function readRepeatStorage(storage){
 try{
  const epoch=epochOf(storage), candidate=storage.getItem(payloadKey(epoch));
  if(epoch!==epochOf(storage))return null;
  if(!candidate||candidate.length>maxChars)return {epoch,raw:null};
  try{
   const envelope=JSON.parse(candidate);
   return {epoch,raw:envelope?.schema===schema&&(envelope?.epoch??null)===epoch?candidate:null};
  }catch{return {epoch,raw:null};}
 }catch{return null;}
}
export function isRepeatStorageCurrent(storage,snapshot){
 try{return snapshot!==null&&snapshot!==undefined&&snapshot.epoch===epochOf(storage);}
 catch{return false;}
}
// A detached partial receipt must remain the exact readable generation and
// payload from which it came. Do not parse/rehash the whole cache on every
// native row: exact raw bytes and a before/after epoch check are sufficient.
export function isRepeatReuseCurrent(storage,started){
 try{
  return typeof started?.raw==='string'&&isRepeatStorageCurrent(storage,started)&&
   storage.getItem(payloadKey(started.epoch))===started.raw&&isRepeatStorageCurrent(storage,started);
 }catch{return false;}
}
export function clearRepeatStorage(storage,{locks=availableLocks(),token=repeatToken}={}){
 return withRepeatLock(locks,()=>{
  const previous=epochOf(storage), value=token();
  if(!tokenPattern.test(value))throw Error('Invalid repeat clear token');
  const next=(typeof locks?.request==='function'?'locked:':'isolated:')+value;
  if(next===previous)throw Error('Repeat clear token must change');
  const prefix=repeatKey+':',retired=new Set([repeatKey,payloadKey(previous)]);
  // Get names only; never read or clear another site's keys. Snapshot before
  // rotating so an interrupted older generation can be reclaimed without ever
  // selecting a payload belonging to a genuinely later clear.
  const keyCount=storage.length;
  for(let i=0;i<keyCount;i++){
   const key=storage.key(i);
   if(key?.startsWith(prefix)&&epochPattern.test(key.slice(prefix.length)))retired.add(key);
  }
  // Mark first: a writer left over from an earlier tab cannot make that epoch readable.
  storage.setItem(repeatClearEpochKey,next);
  for(const oldKey of retired){
   if(oldKey!==payloadKey(epochOf(storage)))storage.removeItem(oldKey);
  }
 });
}
// Retire the exact recycled identity (including its alias row) while keeping
// unrelated receipts. Publish a new epoch even when the selected row was not
// present: an in-flight old-generation writer must never recreate it.
export function removeRepeatStorage(storage,keys,{locks=availableLocks(),token=repeatToken}={}){
 if(!Array.isArray(keys)||!keys.length||!keys.every(validKey))throw Error('Invalid receipt key');
 return withRepeatLock(locks,()=>{
  const started=readRepeatStorage(storage),value=token();
  if(!started||!tokenPattern.test(value)||started.epoch?.startsWith('locked:')&&typeof locks?.request!=='function')throw Error('Repeat storage unavailable');
  const next=(typeof locks?.request==='function'?'locked:':'isolated:')+value;
  if(next===started.epoch)throw Error('Repeat removal token must change');
  const target=payloadKey(next),previous=payloadKey(started.epoch),wanted=new Set(keys);
  const kept=rows(started.raw).filter(row=>!wanted.has(row.key)&&!aliasesOf(row).some(k=>wanted.has(k)));
  const raw=JSON.stringify({schema,epoch:next,rows:kept});
  if(raw.length>maxChars)throw Error('Retained repeat storage exceeds capacity');
  try{
   // Write the validated successor before changing the pointer. If quota or
   // verification fails, the original active generation is not overwritten.
   if(storage.getItem(target)!==null)throw Error('Repeat removal token collision');
   storage.setItem(target,raw);
   if(storage.getItem(target)!==raw||!isRepeatStorageCurrent(storage,started)||readRepeatStorage(storage)?.raw!==started.raw)throw Error('Repeat storage changed');
   storage.setItem(repeatClearEpochKey,next);
   const current=readRepeatStorage(storage);if(current?.epoch!==next||current.raw!==raw)throw Error('Repeat removal not verified');
   if(previous!==target&&payloadKey(epochOf(storage))!==previous)storage.removeItem(previous);
   return true;
  }catch(error){
   // Never erase a successor another browser context has made active.
   try{if(payloadKey(epochOf(storage))!==target&&storage.getItem(target)===raw)storage.removeItem(target);}catch{}
   throw error;
  }
 });
}
export function commitRepeatStorage(storage,started,key,value,{aliases=[],pageProof=null,requireSameRaw=false,locks=availableLocks()}={}){
 if(!started)return Promise.resolve(false);
 return withRepeatLock(locks,()=>{
  const current=readRepeatStorage(storage);
  if(!current||current.epoch!==started.epoch||current.epoch?.startsWith('locked:')&&typeof locks?.request!=='function'||requireSameRaw&&current.raw!==started.raw)return false;
  const requested=JSON.stringify(value);
  if(typeof requested!=='string')return false;
  const old=current.raw??'',next=writeRepeatCache(old,key,value,{aliases,pageProof,epoch:current.epoch});
  if(!isRepeatStorageCurrent(storage,current))return false;
  const target=payloadKey(current.epoch);
  if(next!==old)storage.setItem(target,next);
  if(!isRepeatStorageCurrent(storage,current)){
   // A no-lock storage process may have finished after a different clear. Never
   // address its new generation; retire only the exact orphan whose bytes we wrote.
   try{
    if(next!==old&&target!==payloadKey(epochOf(storage))&&storage.getItem(target)===next)storage.removeItem(target);
   }catch{}
   return false;
  }
  // A bounded write may return the old envelope unchanged; neither a
  // previous exact-key value nor a compatible alias proves this receipt was
  // written. Confirm the actual storage readback in the same epoch.
  const confirmed=readRepeatStorage(storage);
  if(!confirmed||confirmed.epoch!==current.epoch)return false;
  const valueRead=readRepeatCache(confirmed.raw,key,{exact:true});
  return valueRead!==null&&JSON.stringify(valueRead)===requested;
 });
}

const auditedEndura='bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67';
export const legacyRepeatRevisions=Object.freeze([
 '396ff389ac766d8cd5e512bfec642d76adf22c230fc33254ef8bba7104cc6ce8',
 '136fdee43fc6e5a8eb266ab027fd4d54a31d3cd3a7bba2eb7bf558a0f5fc501f'
]);
export async function repeatKeyCandidates({recipe,fileDigest,scope,glossary,catalog,corrections,reviewed,sourceLayout,liteAgent},{legacyRecipe=''}={}){
 const digest=async key=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(key)))),x=>x.toString(16).padStart(2,'0')).join('');
 const legacyValues=[fileDigest,scope,glossary,catalog,corrections,liteAgent];
 const keys=[[recipe,'semantic-v2',...legacyValues,reviewed,sourceLayout]];
 if(!liteAgent&&recipe===legacyRecipe&&fileDigest===auditedEndura)
  keys.push(...legacyRepeatRevisions.map(revision=>[revision,...legacyValues]));
 return Promise.all(keys.map(digest));
}

const maxRows=3,maxChars=1_500_000;
const schema='paperflow-repeat-v1';
const validKey=k=>typeof k==='string'&&/^[a-f0-9]{64}$/u.test(k);
function rows(raw){
 if(typeof raw!=='string'||raw.length>maxChars)return [];
 try{const e=JSON.parse(raw);return e?.schema===schema&&Array.isArray(e.rows)?e.rows.slice(0,maxRows).filter(x=>validKey(x?.key)):[];}
 catch{return [];}
}
export function packRepeat(body,images,repairs=[]){
 return {body:exportBodyReceipt(body).map(({lines,...result})=>result),images:exportImageReceipt(images),...(repairs.length?{repairs:repairNotes(repairs,Math.max(body.length,images.length))}:{})};
}
export function inflateRepeat(entry,sections){
 try{
  if(!Array.isArray(entry?.body)||entry.body.length!==sections.length&&entry.body.length!==0)return null;
  const body=readReceipt(entry.body.map((x,i)=>{
    const current=sections[i];
    if(!current||current.label!==x.label)throw Error('Page changed');
    return {...x,lines:current.units.map(u=>u.text)};
  }));
  const images=readReceipt(entry.images);
  const repairs=repairNotes(entry.repairs??[],sections.length);
  return {body,images,...(repairs.length?{repairs}:{})};
 }catch{return null;}
}
const aliasesOf=row=>Array.isArray(row?.aliases)?row.aliases.slice(0,2).filter(validKey):[];
export const hasRepeatAliases=raw=>rows(raw).some(x=>aliasesOf(x).length);
export function readRepeatCache(raw,key,{exact=false}={}){
 if(!validKey(key))return null;
 const entries=rows(raw);
 return (entries.find(x=>x.key===key)??(!exact?entries.find(x=>aliasesOf(x).includes(key)):null))?.value??null;
}
// The whole translation context consumes the native document text/geometry.
// Per-page pixels and graphics vary independently. PDF.js font names contain
// transient document IDs; the exact visible pixels prove their appearance,
// while stable source runs retain everything except those transient IDs.
function repeatNativeGraph(section){
 const graph=nativeSourceGraph(section);
 const stableRuns=runs=>Array.isArray(runs)?runs.map(({fontName,...run})=>run):runs;
 for(const row of graph[3]){
  row[7]=stableRuns(row[7]);
  for(const box of row[12]??[])box[7]=stableRuns(box[7]);
 }
 return graph;
}
function repeatGraphicPlan(plan){
 if(typeof plan?.scanned!=='boolean')return null;
 if(plan.inventory==='ocr-disabled')return [plan.scanned,'ocr-disabled'];
 const x=plan.inventory;
 if(!x||!['vector','annotation','annotationUnknown','unboundRaster','needsQuickScan'].every(k=>typeof x[k]==='boolean')||
  !['rasterCount','tiny'].every(k=>Number.isSafeInteger(x[k])&&x[k]>=0)||x.tiny>x.rasterCount||
  (x.annotationUnknown?x.annotationCount!==null:!Number.isSafeInteger(x.annotationCount)||x.annotationCount<0)||
  x.needsQuickScan!==(x.vector||x.annotation||x.annotationUnknown||x.unboundRaster||x.rasterCount>0))return null;
 if(x.annotationUnknown||x.unboundRaster)return null;
 return [plan.scanned,x.vector,x.annotation,x.annotationCount,x.annotationUnknown,x.rasterCount,x.tiny,x.unboundRaster,x.needsQuickScan];
}
// An unknown equipment manual's verified automatic associations are scoped
// to its exact original edition. A related visual page is still discoverable
// for ordinary deterministic revalidation, never an inherited automatic
// relation. Distinguish matching scope from the exact revalidation identity.
export function repeatAutomaticScope(scope,edition){
 const match=typeof scope==='string'?/^(fab|litho):edition-local-([a-f0-9]{64})$/u.exec(scope):null;
 return match&&match[2]===edition?{matchScope:['edition-local-candidate-v1',match[1]],exactEditionScope:scope}:{matchScope:scope,exactEditionScope:null};
}
export async function repeatPageProofs(context,pages,sections,plans,{exactEditionScope=null}={}){
 if(exactEditionScope!==null&&(typeof exactEditionScope!=='string'||!/^(?:fab|litho):edition-local-[a-f0-9]{64}$/u.test(exactEditionScope))||!denseOwnDataArray(pages)||!denseOwnDataArray(sections)||!denseOwnDataArray(plans)||!pages.length||pages.length>120||
  pages.length!==sections.length||pages.length!==plans.length||
  !sections.every((s,i)=>s.p===i+1&&validNativeSource(s,true))||
  !pages.every(p=>denseOwnDataArray(p)&&p.length===4&&p.slice(0,3).every(Number.isFinite)&&p[0]>0&&p[1]>0&&validKey(p[3])))return null;
 try{
  const graphics=plans.map(repeatGraphicPlan);
  // Snapshot all inputs synchronously before hashing, not after the first await.
  const graph=sections.map(repeatNativeGraph);
  const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('');
  const shared=JSON.stringify(['page-content-v3',context]);
  const documentGraph=JSON.stringify(exactEditionScope===null?graph:['edition-revalidate-v1',exactEditionScope,graph]);
  // Missing/unbound/unknown inventory is an explicit non-match slot. It
  // cannot match itself or a later known page, but other exact pages remain
  // eligible under the original page-count threshold.
  const local=pages.map((page,i)=>graphics[i]===null?null:JSON.stringify([i+1,page,graph[i],graphics[i]]));
  const scope=await digest(shared),keys=await Promise.all(local.map(x=>x===null?null:digest(x)));
  return {scope,keys,documentGraph:await digest(documentGraph)};
 }catch{return null;}
}
const checkedProof=p=>p&&validKey(p.scope)&&denseOwnDataArray(p.keys)&&p.keys.length>0&&p.keys.length<=120&&p.keys.every(k=>k===null||validKey(k))&&(p.documentGraph===undefined||validKey(p.documentGraph))?{scope:p.scope,keys:p.keys,documentGraph:p.documentGraph}:null;
export function findRepeatPages(raw,proof){
 const current=checkedProof(proof);
 if(!current)return null;
 let best=null;
 for(const row of rows(raw)){
  const prior=checkedProof(row.pageProof);
  if(!prior||prior.scope!==current.scope||prior.keys.length!==current.keys.length||
     !Array.isArray(row.value?.images)||!Array.isArray(row.value?.body))continue;
  const match=current.keys.flatMap((key,i)=>validKey(key)&&prior.keys[i]===key?[i]:[]);
  // Don't infer related editions from a single common cover or blank page.
  if(match.length<Math.max(2,Math.ceil(current.keys.length*.70)))continue;
  if(!best||best.match.length<match.length)best={match,value:row.value,contextChanged:prior.documentGraph!==current.documentGraph};
 }
 return best;
}
// A source edit elsewhere can change the meaning of a byte-identical page.
// Its cached body is only a candidate. Revalidate every row against the
// actual current document context; no model, generic fallback, or learning.
// If any row lacks current deterministic evidence, use ordinary translation
// for the complete page. Only a tightly formatted identifier left as its own
// original source is a reading hold (never an approved translation or paint).
const bareHeldIdentifier=source=>/^[A-Z]{2,8}-[0-9]{3,}(?:-[A-Z0-9]+){0,2}$/u.test(source);
export async function revalidateChangedRepeatBody({section,cached,terms,context,current,hasConflict}={}){
 if(!current?.()||typeof hasConflict!=='function'||!validNativeSource(section,true)||
  !denseOwnDataArray(cached?.lines)||!denseOwnDataArray(cached?.result)||cached.lines.length!==section.units.length||
  cached.result.length!==section.units.length||cached.label!==section.label||cached.lines.some((v,i)=>v!==section.units[i].text)||
  cached.unresolved!==undefined&&(!denseOwnDataArray(cached.unresolved)||cached.unresolved.length!==section.units.length||cached.unresolved.some(v=>typeof v!=='boolean')))return null;
 try{
  const result=[],unresolved=[],foreignReview=[];
  for(const [i,u] of section.units.entries()){
   if(!current()||hasConflict(u)||typeof cached.result[i]!=='string')return null;
   const source=u.text,candidate=cached.result[i];
   const relation=readApprovedDomainRelation(source,context.nativePageLines,context);
   const foreign=relation===null?renderUnscopedRobotAxisHomeDraft(source,context):null;
   if(foreign){result.push(foreign.text);unresolved.push(false);foreignReview.push(i);continue;}
   if(relation!==null&&relation!==candidate)return null;
   if(source===candidate&&bareHeldIdentifier(source)){
    result.push(source);unresolved.push(true);continue;
   }
   const literal=printedLiteralPolicy(source,{...context,sourceOrdinal:i,nativePageUnits:section.units,nativePageRotation:section.view?.rotation,nativePageView:section.view});
   if(['verified-institution-header','verified-public-filename-footer'].includes(literal.role)&&source!==candidate)return null;
   if(source===candidate&&literal.preserve){
    result.push(source);unresolved.push(!literal.approved);continue;
   }
   if(!await verifySavedProcedure(source,candidate,terms,context)||!current())return null;
   result.push(candidate);unresolved.push(false);
  }
  return current()?{...cached,result,unresolved,caution:cached.caution||foreignReview.length>0,review:cached.review||foreignReview.length>0}:null;
 }catch{return null;}
}
export function writeRepeatCache(raw,key,value,{aliases=[],pageProof=null,epoch=null}={}){
 if(!validKey(key))throw Error('Invalid receipt key');
 const compatible=[...new Set(aliases.filter(x=>validKey(x)&&x!==key))].slice(0,2);
 const proof=checkedProof(pageProof);
 const entries=[{key,value,...(compatible.length?{aliases:compatible}:{}),...(proof?{pageProof:proof}:{})},...rows(raw).filter(x=>
  x.key!==key&&!compatible.some(a=>a===x.key||aliasesOf(x).includes(a))
 )].slice(0,maxRows);
 while(entries.length){
   const out=JSON.stringify({schema,...(epoch?{epoch}:{}),rows:entries});
   if(out.length<=maxChars)return out;
   entries.pop();
 }
 return raw;
}

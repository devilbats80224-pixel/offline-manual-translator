// A reading can be correct while its old preview/Save still contains the
// prior target. Bind the actual renderer to the exact current generation,
// independently of the source/semantic quality screen. Never grant paint,
// semantic acceptance, memory approval or permission to change a PDF.
import {nativeSourceGraph,denseOwnDataArray} from './source-graphic-inventory.mjs';
import {captureOutputCoverageContext,outputCoverageCurrent,imageCoverage} from './upload-coverage.mjs';
import {readPublicPrimaryBodyReading} from './public-technical-phrases.mjs';
import {readReviewedContextualNative} from './private-reviewed-source-association.mjs';

import {renderUnitRevision} from './render-unit-revision.mjs';
const exactRefs=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const encode=v=>JSON.stringify(v);
function nativePaintGeneration(native,doc){
 if(!native)return null;
 const units=native.units??[];
 if(!denseOwnDataArray(units))throw Error('invalid native paint generation');
 const refs=units.slice(),revisions=refs.map(renderUnitRevision);
 const state=()=>encode([nativeSourceGraph(native),refs.map(u=>{
   const d=Object.getOwnPropertyDescriptor(u,'tr');
   if(d&&!Object.hasOwn(d,'value'))throw Error('invalid native paint target');
   return [d?.value??null,readPublicPrimaryBodyReading(u),readReviewedContextualNative(u,{section:native,edition:doc.fileDigest})];
 })]);
 const bytes=state();
 return ()=>exactRefs(refs,native.units??[])&&refs.every((u,i)=>renderUnitRevision(u)===revisions[i])&&state()===bytes;
}
function latch(check){
 let live=true;
 return ()=>{if(!live)return false;try{live=Boolean(check());}catch{live=false;}return live;};
}

// Only the chosen page and the effective figure reading belong to its
// progressive preview generation. Changes on later pages must not
// invalidate an otherwise current first-page image.
// A ready ahead page may independently expose its exact completed figure
// section to page Preview only. The ordered authoritative imageSections and
// document Save remain unchanged. Never trust a detached or plain candidate.
const stagedPreviewFigures=new WeakMap(),retiredStagedFigureSections=new WeakSet();
function stagedFigure(job,page){
 const pages=stagedPreviewFigures.get(job),slot=pages?.get(page);
 if(!slot)return undefined;
 if(job.imageSections?.[page-1]!==undefined){pages.delete(page);return undefined;}
 if(!slot.current()){retiredStagedFigureSections.add(slot.section);pages.delete(page);return undefined;}
 return slot.section;
}
export function stagedFigurePreviewCurrent(job,page){return stagedFigure(job,page)!==undefined;}
export function clearStagedFigurePreviews(job){for(const slot of stagedPreviewFigures.get(job)?.values()??[])retiredStagedFigureSections.add(slot.section);stagedPreviewFigures.delete(job);}
export function retainStagedFigurePreview(job,page,section,{current,revision}={}){
 try{
  if(!job?.doc||!Number.isSafeInteger(page)||page<=job.imageSections.length+1||job.doc.sections?.[page-1]?.p!==page||
     typeof current!=='function'||typeof revision!=='function'||!section||typeof section!=='object'||retiredStagedFigureSections.has(section)||job.imageSections[page-1]!==undefined)return false;
  const doc=job.doc,source=doc.sections[page-1],seal=captureDerivedFigure(section);
  const live=latch(()=>current()===true&&job.doc===doc&&doc.sections[page-1]===source&&
   job.imageSections[page-1]===undefined&&seal()&&imageCoverage(doc,page,section,revision())!==null&&seal());
  if(!live())return false;
  let pages=stagedPreviewFigures.get(job);if(!pages)stagedPreviewFigures.set(job,pages=new Map());
  for(const [p,slot] of pages)if(job.imageSections[p-1]!==undefined){pages.delete(p);}else if(!slot.current()){retiredStagedFigureSections.add(slot.section);pages.delete(p);}
  if(retiredStagedFigureSections.has(section)||pages.has(page)||pages.size>=8)return false;
  pages.set(page,{section,current:live});return true;
 }catch{return false;}
}
export const effectiveFigureInput=(job,page)=>job.verifiedFigurePreview?.get(page)??job.imageSections?.[page-1]??stagedFigure(job,page);
// The reviewed result is a detached derived object. Its custody is not
// transferable to a newer input, correction or document.
const reviewedFigures=new WeakMap(),derivedFigures=new WeakMap();
// Retain exact own-data graph at completion, not only the detached top-level
// object. Mutating/replacing a child cannot mint a new proof for that object.
export function captureDerivedFigure(value){
 if(value===null||value===undefined)return ()=>true;
 const old=derivedFigures.get(value);if(old)return old;
 const seen=new Set(),entries=[];
 function visit(v){
  if(v===null||typeof v==='string'||typeof v==='boolean'||typeof v==='undefined'||typeof v==='number'&&Number.isFinite(v))return;
  if(typeof v!=='object'||(!Array.isArray(v)&&Object.getPrototypeOf(v)!==Object.prototype)||Array.isArray(v)&&Object.getPrototypeOf(v)!==Array.prototype)throw Error('invalid derived figure graph');
  if(seen.has(v))return;seen.add(v);
  const keys=Reflect.ownKeys(v),values=keys.map(k=>{
   const d=Object.getOwnPropertyDescriptor(v,k);if(!d||!Object.hasOwn(d,'value')||typeof k!=='string')throw Error('invalid derived figure data');return d.value;
  });
  entries.push({v,keys,values,proto:Object.getPrototypeOf(v)});
  for(const child of values)visit(child);
 }
 visit(value);
 const current=latch(()=>entries.every(({v,keys,values,proto})=>Object.getPrototypeOf(v)===proto&&exactRefs(keys,Reflect.ownKeys(v))&&keys.every((k,i)=>{
  const d=Object.getOwnPropertyDescriptor(v,k);return d&&Object.hasOwn(d,'value')&&Object.is(d.value,values[i]);
 })));
 derivedFigures.set(value,current);return current;
}
export function captureReviewedFigureInput(job,page,base,revision){
 const doc=job.doc,edition=doc.fileDigest,native=doc.sections?.[page-1],source=encode(nativeSourceGraph(native)),stamp=encode(base),value=revision();
 return latch(()=>job.doc===doc&&doc.fileDigest===edition&&doc.sections?.[page-1]===native&&encode(nativeSourceGraph(native))===source&&effectiveFigureInput(job,page)===base&&encode(base)===stamp&&revision()===value);
}
export function retainReviewedFigure(job,page,figure,current){
 if(!current())throw new StaleRenderGenerationError();
 let pages=reviewedFigures.get(job);
 if(!pages)reviewedFigures.set(job,pages=new Map());
 if(figure===effectiveFigureInput(job,page))pages.delete(page);
 else {const derivedCurrent=captureDerivedFigure(figure);if(!derivedCurrent())throw new StaleRenderGenerationError();pages.set(page,{figure,current:latch(()=>current()&&derivedCurrent())});}
}
export function currentReviewedFigure(job,page){
 const slot=reviewedFigures.get(job)?.get(page);
 if(slot&&!slot.current())throw new StaleRenderGenerationError();
 return slot?.figure;
}
// Frame custody lasts across asynchronous encoding and SOP warm observation.
const committedFrames=new WeakMap();
export function bindCommittedRenderFrame(canvas,generation){requireCurrentRenderGeneration(generation);committedFrames.set(canvas,generation);}
// Both actual canvases are assigned the same already checked current frame
// synchronously. Checking the same combined source/physical generation on
// each member is not independent proof.
export function bindCommittedRenderFramePair(before,after,generation){if(!before||!after||before===after)throw new StaleRenderGenerationError();requireCurrentRenderGeneration(generation);committedFrames.set(before,generation);committedFrames.set(after,generation);}
export function committedRenderFrameGeneration(canvas){return committedFrames.get(canvas);}
export function committedRenderFrameCurrent(canvas,generation=committedFrames.get(canvas)){return generation!==undefined&&committedFrames.get(canvas)===generation&&generation.current()===true;}
// Binding identity alone is NOT proof of current content or pixels. This
// permits the already mounted informational source audit to yield without
// repeating a physical canvas check before/after every non-pixel source row.
export function committedRenderFramePairBound(before,after,generation,check){
 try{return before!==after&&generation!==undefined&&typeof check==='function'&&generation.current===check&&committedFrames.get(before)===generation&&committedFrames.get(after)===generation;}catch{return false;}
}
// Both mounted canvases share one exact private render generation. At one
// synchronous boundary evaluate that same combined proof once, and validate
// both actual bindings before AND after the callback. No proof is cached
// across a caller, await, mount or source revision.
export function committedRenderFramePairCurrent(before,after,generation){
 try{
  const bound=()=>before!==after&&generation!==undefined&&committedFrames.get(before)===generation&&committedFrames.get(after)===generation;
  if(!bound())return false;const check=generation.current;
  return typeof check==='function'&&check.call(generation)===true&&bound()&&generation.current===check&&bound();
 }catch{return false;}
}
// Exact composition provenance: a mounted pair may already run the same
// physical-frame lease inside its combined page generation. Do not execute
// that nested lease a second time at the same synchronous boundary.
const mountedGenerationComponents=new WeakMap();
export function combineMountedPageRenderGenerations(original,physical){
 if(!original||!physical||typeof original.current!=='function'||typeof physical.current!=='function')throw new StaleRenderGenerationError();
 const outer=original.current,inner=physical.current;let valid=true;
 const structural=()=>original.current===outer&&physical.current===inner;
 const current=()=>{try{return valid=valid&&structural()&&outer.call(original)===true&&structural()&&inner.call(physical)===true&&structural()&&outer.call(original)===true&&structural();}catch{return valid=false;}};
 const combined=Object.freeze({current});
 mountedGenerationComponents.set(combined,{physical,inner});
 return combined;
}
export function mountedGenerationIncludesPhysical(generation,physical){
 if(generation===physical)return true;
 const r=mountedGenerationComponents.get(generation);
 return !!r&&r.physical===physical&&r.inner===physical.current;
}
function capturePageGeneration(job,page,figureFor,imageCurrent,bodyOnly=false,underlyingFor=effectiveFigureInput,visualSourceCurrent,readVisual){
 try{
  const doc=job?.doc,native=(doc?.sections??job?.sections)?.[page-1],body=job?.sections?.[page-1],visual=!bodyOnly&&readVisual?readVisual(job,page):undefined;
  if(!bodyOnly&&readVisual&&!visual)return null;
  const figure=bodyOnly?undefined:visual?visual.figure:figureFor(job,page),underlying=bodyOnly?undefined:visual?visual.underlying:underlyingFor(job,page),repairs=job?.repairs,glossary=job?.glossary,edition=doc?.fileDigest;
  const sameVisual=()=>{if(readVisual){const now=readVisual(job,page);return !!now&&now.figure===figure&&now.underlying===underlying;}return underlyingFor(job,page)===underlying&&figureFor(job,page)===figure&&(!visualSourceCurrent||visualSourceCurrent()===true);};
  if(!doc||!native||!body&&bodyOnly||bodyOnly&&(doc.hasEnglish===false||typeof doc.renderComparison!=='function'||imageCurrent!==undefined)||!bodyOnly&&typeof figureFor!=='function'||imageCurrent!==undefined&&typeof imageCurrent!=='function')return null;
  const paint=nativePaintGeneration(native,doc),reading=doc.captureNativeSingletonRenderState?.([page]);
  const state=()=>encode([body,figure,underlying,repairs]);
  const bytes=state();
  const current=latch(()=>job.doc===doc&&doc.fileDigest===edition&&(doc.sections??job.sections)[page-1]===native&&
   job.sections?.[page-1]===body&&(bodyOnly||sameVisual())&&job.repairs===repairs&&job.glossary===glossary&&
   state()===bytes&&paint()&&(!reading||reading()===true)&&(imageCurrent===undefined||imageCurrent(job,page)===true));
  return current()?Object.freeze({current}):null;
 }catch{return null;}
}

export function capturePageRenderGeneration(job,page,figureFor,imageCurrent,underlyingFor,visualSourceCurrent,readVisual){return capturePageGeneration(job,page,figureFor,imageCurrent,false,underlyingFor,visualSourceCurrent,readVisual);}
// A visible native text-only Preview explicitly carries no current image
// overlay. Arrival of an independently processed image cannot revoke that
// already verified native body. All original source, native paint targets,
// body, corrections and terms retain the exact same sticky generation.
export function captureBodyOnlyPageRenderGeneration(job,page){return capturePageGeneration(job,page,null,undefined,true);}

// A lazy bundle's already authenticated page rows can remain visually
// current while unrelated native geometry is hydrated. The caller has
// just checked the exact source, glossary/correction revision and plan.
// Only the known prepared page references qualify: never retain a frame
// across a changed selected row, figure, repair, or ordinary fresh load.
export function publishLazyPreparedDraftRows(job,plans,images,priorPrepared){
 const body=job.sections,figures=job.imageSections,repairs=job.repairs;
 const continuing=priorPrepared instanceof Set&&Array.isArray(body)&&Array.isArray(figures)&&Array.isArray(plans)&&Array.isArray(images)&&
   body.length===plans.length&&figures.length===plans.length&&images.length===plans.length&&
   plans.every((p,i)=>p.already===true?priorPrepared.has(i+1)&&p.row===body[i]&&images[i]===figures[i]:!priorPrepared.has(i+1));
 if(continuing){
  for(let i=0;i<plans.length;i++)if(!plans[i].already){body[i]=plans[i].row;figures[i]=images[i];}
 }else{job.sections=plans.map(p=>p.row);job.imageSections=images;}
 // The original path resets repair state. Retain the exact empty array
 // only when there is no repair data to reset; a nonempty previous array
 // still loses its identity and revokes prior page generation.
 if(!continuing||!Array.isArray(repairs)||repairs.length!==0)job.repairs=[];
 return continuing;
}

// Ordinary visual scheduling is not native Save. The file, document and
// exact lexical/repair revision own the queue; each delivered page retains
// its own independent capturePageRenderGeneration source/target/figure seal.
// Do not reserialize all other pages at every selected owner's boundary.
export function captureOrdinaryVisualQueueGeneration(job,readRevision){
 try{
  const doc=job?.doc,file=job?.file,edition=doc?.fileDigest,sections=doc?.sections,repairs=job?.repairs,glossary=job?.glossary;
  if(!doc||!Array.isArray(sections)||typeof readRevision!=='function')return null;
  const count=sections.length,revision=readRevision(job),repairStamp=encode(repairs);
  if(!Array.isArray(revision))return null;
  const current=latch(()=>job.doc===doc&&job.file===file&&doc.fileDigest===edition&&doc.sections===sections&&sections.length===count&&job.repairs===repairs&&encode(repairs)===repairStamp&&job.glossary===glossary&&exactRefs(revision,readRevision(job)));
  return current()?Object.freeze({doc,current}):null;
 }catch{return null;}
}

// Whole-document Save uses all source/reading pages, live native placement
// targets, current correction/term revision and exact repair metadata.
export function captureDocumentRenderGeneration(job,readRevision){
 try{
  const doc=job?.doc,body=job?.sections,images=job?.imageSections,repairs=job?.repairs;
  if(!doc||typeof readRevision!=='function'||!denseOwnDataArray(doc.sections))return null;
  const revision=readRevision(job),context=captureOutputCoverageContext(doc,body,images,revision);
  if(!context)return null;
  const paint=doc.renderComparison?doc.sections.map(p=>nativePaintGeneration(p,doc)):[];
  const reading=doc.captureNativeSingletonRenderState?.(doc.sections.map(p=>p.p));
  const repairBytes=encode(repairs);
  const current=latch(()=>job.doc===doc&&job.repairs===repairs&&encode(repairs)===repairBytes&&
    outputCoverageCurrent(context,doc,job.sections,job.imageSections,readRevision(job))&&paint.every(p=>p?.())&&(!reading||reading()===true));
  return current()?Object.freeze({current,context,doc}):null;
 }catch{return null;}
}
export class StaleRenderGenerationError extends Error{
 constructor(){super('翻譯內容或來源已更新；舊預覽／匯出不會使用。');this.name='StaleRenderGenerationError';}
}
export function requireCurrentRenderGeneration(generation){
 if(!generation?.current())throw new StaleRenderGenerationError();
}

// Same immutable current generation may reuse its one in-flight/result
// promise. A correction on the same arrays invalidates it; stale work is
// never returned or relabelled as the current Save.
export async function currentDocumentExport(job,generation,prepare){
 requireCurrentRenderGeneration(generation);
 const previous=job.compareExport;
 if(previous?.generation?.current()){
  const result=await previous.promise;
  requireCurrentRenderGeneration(previous.generation);requireCurrentRenderGeneration(generation);
  return result;
 }
 const slot={generation,promise:null};
 slot.promise=Promise.resolve().then(async()=>{
  requireCurrentRenderGeneration(generation);
  const result=await prepare(generation.current);
  requireCurrentRenderGeneration(generation);
  if(!result)throw Error('未取得目前版本的匯出檔');
  return result;
 });
 job.compareExport=slot;
 try{return await slot.promise;}
 catch(e){if(job.compareExport===slot)job.compareExport=null;throw e;}
}

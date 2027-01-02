import {readNativeSharedShowOwnerSource} from './native-shared-show-owner-source.mjs';
import {readCurrentProfilometerDefaultRecipeReference} from './publisher-profilometer-ui-relations.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {readNativeRunInCelsiusPhysicalGroup} from './native-run-in-celsius-source.mjs';
import {matchRecoveredPhysicalLineShows,matchBoundedNativeLineShows} from './native-recovered-line-matching.mjs';
// Source-only authored font proof for adaptive ordinary paragraph layout.
// Raw font resources and actual rendered show identity are independent
// evidence; missingFile alone never authorizes a font or a paint operation.
import {PDFDocument,PDFDict,PDFName,PDFRef,PDFNumber} from 'pdf-lib';
import {fo13NativeEdition} from './public-fo13-native-binding.mjs';
import {readNativePageResourceWitness,attestHorizontalFont} from './pdf-native-resource-witness.mjs';
import {tokenize,quotedShowOps} from './pdf-native-row-span-pilot.mjs';
import {ordinaryVisualTracePaintModesAllowed,ordinaryVisualSelectedModeZeroShowsDisjoint,captureBoundedNativeLogicalOmissionTranscript,captureOrdinaryVisualLogicalSourceTranscript,readOrdinaryAffineVisualSource} from './pdf-native-scoped-omission.mjs';
import {pdfFontTraits} from './pdf-style.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {sourceInkFont} from './native-artwork-source.mjs';
import {readAdaptivePreviewSourceForRender,currentOrdinaryVisualOperatorScene} from './adaptive-preview-source-session.mjs';
import {adjacentOperatorSnapshot,captureAdjacentOperatorCurrent} from './rotated-native-frame.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {readPublisherEquipmentUiRelation,publisherEquipmentUiAuthoredTerm} from './publisher-equipment-ui-relations.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {guardDomainSenseDraft,admitsDomainSentence} from './domain-candidate-admission.mjs';
import {translationIssues} from './translation-quality.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
const N=PDFName.of,s=x=>x?.toString();
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const authoredSoleScopes=new WeakMap(),authoredOriginalWitnesses=new WeakMap(),recoveredAuthoredColorRoles=new WeakMap(),uniformAuthoredColorRoles=new WeakMap(),exactAuthoredColorRoles=new WeakMap();
// One private read-only raw parser/resource inventory per genuine current
// selected source session, not per translated owner. Never expose its PDFDict
// or mutable byte buffers; independent derivative and optical proofs remain.
const authoredPageContexts=new WeakMap();
// Only the already existing strict sole page overprint-mode proof may
// rescue the authored source-font read. The exact dictionary precheck
// avoids another parse for unrelated resource refusals; it does NOT attest
// the content, operators, annotations, or graphics state itself.
function soleAuthoredOverprintCandidate(document,pageNumber){
 try{
  const page=document.getPage(pageNumber-1),resources=page.node.Resources(),table=resources?.lookup(N('ExtGState'));
  if(!(resources instanceof PDFDict)||!same(resources.keys().map(s).sort(),['/ExtGState','/Font','/ProcSet'])||!(table instanceof PDFDict)||table.keys().length!==1)return false;
  const [key]=table.keys(),d=table.lookup(key),mode=d?.get(N('OPM'));
  return table.get(key) instanceof PDFRef&&d instanceof PDFDict&&same(d.keys().map(s).sort(),['/OPM','/Type'])&&s(d.get(N('Type')))==='/ExtGState'&&mode instanceof PDFNumber&&mode.asNumber()===1;
 }catch{return false;}
}
async function readAuthoredResourceMode({document,pageNumber,scopedOriginalSha,adaptiveDecorationResources},current){
 if(typeof adaptiveDecorationResources!=='boolean'||!current())return null;
 const primary=await readNativePageResourceWitness({document,pageNumber,ordered:true,scopedOriginalSha,adaptiveDecorationResources});
 if(!current())return null;
 if(primary||!soleAuthoredOverprintCandidate(document,pageNumber))return primary;
 const sourceOnly=await readNativePageResourceWitness({document,pageNumber,ordered:true,scopedOriginalSha,soleOverprintModeResources:true,preservedSymbolicFonts:true});
 return current()&&sourceOnly?.soleOverprintModeResourceClosure?sourceOnly:null;
}

async function sharedAuthoredPageContext(token,{source,sealed,sourceSha,pageNumber,page,list}){
 const artifact=await readAdaptivePreviewSourceForRender(token,{source,page:pageNumber,edition:sourceSha});
 if(!artifact||artifact.page!==page||artifact.list!==list||!artifact.current())return null;
 let r=authoredPageContexts.get(token);
 if(!r){
  const bytes=copyReviewedFixedBytes(sealed),pending=PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
  r={artifact,bytes,sourceSha,pageNumber,pending,modes:new Map()};authoredPageContexts.set(token,r);
 }
 const fixed=()=>r.artifact===artifact&&r.sourceSha===sourceSha&&r.pageNumber===pageNumber&&equalReviewedFixedBytes(source,r.bytes)&&artifact.current();
 if(!fixed())return null;
 const doc=await r.pending;if(!fixed()||doc.getPageCount()>24||pageNumber>doc.getPageCount())return null;
 async function mode(adaptiveDecorationResources){
  if(typeof adaptiveDecorationResources!=='boolean'||!fixed())return null;
  if(!r.modes.has(adaptiveDecorationResources))r.modes.set(adaptiveDecorationResources,(async()=>{
   const witness=await readAuthoredResourceMode({document:doc,pageNumber,scopedOriginalSha:sourceSha,adaptiveDecorationResources},fixed);
   if(!witness||!fixed())return null;
   const rawShows=adaptiveRawFontShows(witness.decodedBytes,witness.fonts,{soleBlankNextLine:!!witness.soleOverprintModeResourceClosure});
   return rawShows?{witness,rawShows}:null;
  })());
  const result=await r.modes.get(adaptiveDecorationResources);return fixed()?result:null;
 }
 return {doc,mode,fixed,raw:artifact.raw,view:artifact.view};
}
// The downstream one-use omission receipt must never share the source cache's
// mutable arrays or byte data. Reconstitute precisely the ordered stream map.
function detachAuthoredResourceWitness(witness){
 const {ownerOf,...plain}=witness,copy=structuredClone(plain),streams=Object.freeze(copy.streams.map(Object.freeze)),at=copy.decodedBytes.length;
 copy.streams=streams;
 copy.ownerOf=(offset,length)=>{
  if(!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(length)||length<1||offset+length>at)return null;
  const owner=streams.find(v=>offset>=v.offset&&offset+length<=v.offset+v.length);
  return owner?{ref:owner.ref,offset:offset-owner.offset,length,decodedSha:owner.decodedSha}:null;
 };
 return copy;
}
// Only the completed actual authored-font proof can supply a color role.
// Exact selected native SHOW membership is independently re-established from
// the same original physical rows, and the current committed targets are fixed.
export function readAdaptiveRecoveredAuthoredColorRoles(proof,physical,targets){
 const p=recoveredAuthoredColorRoles.get(proof);
 if(!p||p.physical!==physical||!Array.isArray(targets)||!same(targets,p.targets))return null;
 try{p.valid=Boolean(p.valid&&p.fixed()&&p.live()&&p.fixed());return p.valid?p.rows:null;}catch{p.valid=false;return null;}
}
// In the strict recovered carrier the policy and independently authored
// proof use the same original source-current callback. The private role
// already brackets that callback with exact original operator/owner checks.
// This predicate alone is not currentness or any authority.
export function adaptiveRecoveredAuthoredRolesShareCurrent(proof,physical,targets,current){
 const p=recoveredAuthoredColorRoles.get(proof);
 return !!p&&p.physical===physical&&Array.isArray(targets)&&same(targets,p.targets)&&typeof current==='function'&&p.sourceCurrent===current;
}
// A continuation always executes the exact original callback between its
// independent fences. Only the strict carrier's own private issued-source
// binding opts into this; arbitrary callback identity is not a substitute.
const recoveredCurrentContinuations=new WeakMap();
export function bindRecoveredAuthoredCurrentContinuation(sourceCurrent,fixed){
 if(typeof sourceCurrent!=='function'||typeof fixed!=='function')return null;
 let valid=true;const current=()=>{try{return valid=valid&&fixed()===true&&sourceCurrent()===true&&fixed()===true;}catch{return valid=false;}};
 recoveredCurrentContinuations.set(current,sourceCurrent);return current;
}
export function readAdaptiveRecoveredAuthoredRolesAtContinuation(proof,physical,targets,sourceCurrent,continuation){
 const p=recoveredAuthoredColorRoles.get(proof);
 if(!p||p.physical!==physical||!Array.isArray(targets)||!same(targets,p.targets)||p.sourceCurrent!==sourceCurrent||recoveredCurrentContinuations.get(continuation)!==sourceCurrent||typeof p.liveWithContinuation!=='function')return undefined;
 try{p.valid=Boolean(p.valid&&p.fixed()&&p.liveWithContinuation(continuation)&&p.fixed());return p.valid?p.rows:null;}catch{p.valid=false;return null;}
}
// Uniform source color may only originate from the completed actual raw/SHOW
// proof, with the exact selected line membership and sticky underlying lease.
// It does not establish target semantics or paint authority.
export function readAdaptiveUniformAuthoredColorRoles(proof){
 const p=uniformAuthoredColorRoles.get(proof);if(!p)return null;
 try{p.valid=Boolean(p.valid&&p.fixed()&&p.live()&&p.fixed());return p.valid?p.rows:null;}catch{p.valid=false;return null;}
}
// Actual raw SHOW roles with exact current source line membership. The
// additional literal projection is source-only; it does not approve a target.
export function readAdaptiveExactAuthoredColorRoles(proof){
 const p=exactAuthoredColorRoles.get(proof);if(!p)return null;
 try{p.valid=Boolean(p.valid&&p.fixed()&&p.live()&&p.fixed());return p.valid?p.rows:null;}catch{p.valid=false;return null;}
}
// The two exact edition-specific omission routes retain their independent
// original parser and historical selected-resource closure unchanged.
export function adaptiveAuthoredOriginalWitnessEligible(sourceSha,pageNumber){
 return typeof sourceSha==='string'&&/^[a-f0-9]{64}$/u.test(sourceSha)&&Number.isSafeInteger(pageNumber)&&pageNumber>=1&&pageNumber<=24&&!(sourceSha===fo13NativeEdition&&[4,5].includes(pageNumber));
}
function authoredOriginalTargetsStamp(targets){
 try{
  const own=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);if(!d||!Object.hasOwn(d,'value'))throw Error('target-data');return d.value;};
  const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1;
  if(!dense(targets)||targets.length<1||targets.length>24)return null;
  const rows=Array.from({length:targets.length},(_,i)=>{
   const r=own(targets,String(i));if(!r||Object.getPrototypeOf(r)!==Object.prototype||Reflect.ownKeys(r).length!==2)throw Error('target-row');
   const text=own(r,'original'),scope=own(r,'scope');if(typeof text!=='string'||!text||text.length>300||!dense(scope)||scope.length!==4)throw Error('target-scope');
   const q=Array.from({length:4},(_,j)=>own(scope,String(j)));if(!q.every(Number.isFinite)||q[0]>=q[2]||q[1]>=q[3])throw Error('target-box');
   return [text,q];
  });
  return JSON.stringify(rows);
 }catch{return null;}
}
// Only the actual independently proved authored-font receipt can supply
// this one-use immutable raw resource IR. It never exposes the PDF-lib
// original document or changes the derivative/native/physical proof.
export function hasAdaptiveAuthoredOriginalWitness(proof,mode){
 return typeof mode==='boolean'&&authoredOriginalWitnesses.get(proof)?.mode===mode;
}
export function takeAdaptiveAuthoredOriginalWitness(proof,{source,sourceSha,pageNumber,mode,targets,current}={}){
 try{
  const r=authoredOriginalWitnesses.get(proof);
  if(!r||r.mode!==mode||r.sourceSha!==sourceSha||r.pageNumber!==pageNumber||typeof current!=='function'||!reviewedFixedBytes(source))return null;
  const targetStamp=authoredOriginalTargetsStamp(targets);if(!targetStamp||targetStamp!==r.targetStamp)return null;
  const exact=()=>equalReviewedFixedBytes(source,r.sealed)&&equalReviewedFixedBytes(r.source,r.sealed)&&authoredOriginalTargetsStamp(targets)===targetStamp&&authoredOriginalTargetsStamp(r.targets)===targetStamp;
  // Refusal after actual byte/lease drift is terminal, not a reparsing fallback.
  authoredOriginalWitnesses.delete(proof);
  if(!exact()||!r.live()||!exact()||current()!==true||!exact()||!r.live()||!exact())return null;
  return r.witness;
 }catch{return null;}
}
// Private independently established source-only exact sole-OPM scope. A
// combined owner and its individual source lines may each reopen the same
// graph, but cannot borrow a different target, page, source or stale lease.
export function readAdaptiveAuthoredSoleOverprintScope(proof,{source,sourceSha,pageNumber,targets,current}={}){
 try{
  const r=authoredSoleScopes.get(proof),stamp=authoredOriginalTargetsStamp(targets);
  if(!r||!r.valid||!stamp||r.sourceSha!==sourceSha||r.pageNumber!==pageNumber||typeof current!=='function'||!reviewedFixedBytes(source))return null;
  const originalExact=()=>equalReviewedFixedBytes(r.source,r.sealed)&&authoredOriginalTargetsStamp(r.targets)===r.stamp;
  const ownerLive=()=>{try{return r.valid=r.valid&&originalExact()&&r.live()&&originalExact();}catch{return r.valid=false;}};
  if(!ownerLive())return null;
  const rows=JSON.parse(stamp),full=JSON.parse(r.stamp);
  if(stamp!==r.stamp&&!(rows.length===1&&full.filter(q=>same(q,rows[0])).length===1))return null;
  const exact=()=>equalReviewedFixedBytes(source,r.sealed)&&authoredOriginalTargetsStamp(targets)===stamp;
  if(!exact())return null;
  let callerOk=false;try{callerOk=current()===true;}catch{}
  const after=ownerLive();if(!callerOk||!after||!exact())return null;
  return r.scope;
 }catch{return null;}
}
function protectedForeignSymbolicShows({witness,rawShows,transcript,page,list,OPS,chosen,targets,raw,view,current}){
 try{
  const entries=Object.entries(witness.fonts).filter(([,f])=>f.foreignPreservedSymbolic===true);
  if(!entries.length)return true;
  if(!witness.soleOverprintModeResourceClosure||!Array.isArray(raw?.items)||!authoredOriginalTargetsStamp(targets)||!current())return false;
  const vector=atomicSourceProtectedGeometry(raw,new Set(raw.items.map((_,i)=>i)),list,view?.viewBox,OPS,{fillGeometry:true,records:true});
  if(!vector)return false;
  const within=(q,p)=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3]&&q[0]>=p[0]&&q[1]>=p[1]&&q[2]<=p[2]&&q[3]<=p[3],cross=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],strip=x=>x.replace(/^[A-Z]{6}\+/u,'');
  const enclosing=q=>vector.filter(v=>within(q,v.scope)&&targets.every(t=>!cross(v.scope,t.scope)));
  for(const [alias,f] of entries){
   const foreign=rawShows.flatMap((r,i)=>r.alias===alias?[transcript.out[i]]:[]);
   if(!foreign.length||foreign.some(s=>!s?.eligible||chosen.includes(s.i)||typeof s.text!=='string'||[...s.text.trim()].length!==1||!enclosing(s.bounds).length))return false;
   const states=selectedAdaptiveShowStates(list,OPS,foreign.map(s=>s.i));if(!states)return false;
   if(foreign.some(s=>{const font=page.commonObjs.get(states.get(s.i)?.font);return !font||typeof font.name!=='string'||strip(font.name)!==strip(f.base)||font.vertical!==false||font.isType3Font!==false;}))return false;
   const items=raw.items.filter(r=>{if(!r.str?.trim())return false;const font=page.commonObjs.get(r.fontName);return typeof font?.name==='string'&&strip(font.name)===strip(f.base);});
   if(items.length!==foreign.length)return false;
   const used=new Set();
   for(const r of items){
    if(r.dir!=='ltr'||[...r.str.trim()].length!==1||!Array.isArray(r.transform)||r.transform.length!==6||!r.transform.every(Number.isFinite)||!Number.isFinite(r.width)||!Number.isFinite(r.height)||r.width<=0||r.height<=0)return false;
    const [a,b,c,d,x,y]=r.transform;if(a<=0||d<=0||Math.abs(b)>1e-6||Math.abs(c)>1e-6)return false;
    const scope=[x-1,y-r.height,x+r.width+1,y+r.height],containers=enclosing(scope);
    if(!containers.length)return false;
    const matched=foreign.filter(q=>!used.has(q)&&q.text.trim()===r.str.trim()&&cross(q.bounds,scope)&&containers.some(v=>within(q.bounds,v.scope)));
    if(matched.length!==1)return false;used.add(matched[0]);
   }
   if(used.size!==foreign.length||!current())return false;
  }
  return current()===true;
 }catch{return false;}
}
const neutralInk=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/iu.test(x);
const freeze=x=>{if(x&&typeof x==='object'&&!ArrayBuffer.isView(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};

// Bind each lexical raw show to the active raw Tf resource, preserving q/Q.
// Full ordered show count must later match the actual renderer transcript.
// No PDF.js task-local font identifier is treated as a raw resource name.
export function adaptiveRawFontShows(decodedBytes,fonts,{soleBlankNextLine=false}={}){
 try{
  if(!reviewedFixedBytes(decodedBytes)||!decodedBytes.length||!fonts||typeof fonts!=='object')return null;
  if(typeof soleBlankNextLine!=='boolean')return null;
  const source=Array.from(decodedBytes,c=>String.fromCharCode(c)).join(''),tokens=tokenize(source);if(!tokens)return null;
  const slots=quotedShowOps(tokens);if(!slots)return null;
  for(const [i,t] of tokens.entries())if(t.word==="'"){
   const operand=tokens[i-1];if(!soleBlankNextLine||operand?.kind!=='literal'||source.slice(operand.from,operand.to)!=='( )')return null;
   slots.push({from:operand.from,to:t.to,k:'blank-next-line'});
  }
  slots.sort((a,b)=>a.from-b.from);const byEnd=new Map(slots.map(q=>[q.to,q]));
  if(byEnd.size!==slots.length||!slots.length)return null;
  let alias=null,size=null,text=false;const stack=[],shows=[];
  for(const [i,t] of tokens.entries()){
   if(t.word==='q')stack.push({alias,size});
   else if(t.word==='Q'){if(!stack.length)return null;({alias,size}=stack.pop());}
   else if(t.word==='BT'){if(text)return null;text=true;}
   else if(t.word==='ET'){if(!text)return null;text=false;}
   else if(t.word==='Tf'){
    const a=tokens[i-2],n=tokens[i-1];
    if(!text||a?.kind!=='name'||n?.kind!=='number'||!Object.hasOwn(fonts,a.word)||!Number.isFinite(Number(n.word))||Number(n.word)<=0)return null;
    alias=a.word;size=Number(n.word);
   }else if(t.word==='Tj'||t.word==='TJ'||t.word==="'"){
    const slot=byEnd.get(t.to);if(!text||!alias||!slot||t.word==="'"&&slot.k!=='blank-next-line')return null;
    shows.push({ordinal:shows.length,alias,size,from:slot.from,to:slot.to,kind:slot.k});
   }else if(t.word==='"')return null;
  }
  return !text&&!stack.length&&shows.length===slots.length?freeze(shows):null;
 }catch{return null;}
}

// Nonembedded TrueType is accepted ONLY as the exact raw declared face,
// independently rendered with the existing horizontal matrix attestation.
// Reject embedded-but-missing font data, ambiguous subset names, wrong
// descriptor/name/encoding, or a different actual renderer style.
export function attestAdaptiveAuthoredFont({fonts,resources,alias,rendered}={}){
 try{
  const raw=attestHorizontalFont(fonts,alias,rendered);
  if(!raw||typeof rendered?.missingFile!=='boolean')return null;
  const traits=pdfFontTraits(rendered);
  if(rendered.missingFile===false)return freeze({raw,traits,nonembedded:false});
  if(raw.kind!=='/TrueType'||raw.encoding!=='/WinAnsiEncoding'||typeof raw.base!=='string'||
     /^[A-Z]{6}\+/u.test(raw.base)||rendered.name!==raw.base||!(resources instanceof PDFDict))return null;
  const table=resources.lookup(N('Font')),key=N(alias.slice(1)),ref=table?.get(key),font=table?.lookup(key);
  if(!(table instanceof PDFDict)||!(ref instanceof PDFRef)||s(ref)!==raw.ref||!(font instanceof PDFDict)||
     s(font.get(N('Type')))!=='/Font'||s(font.get(N('Subtype')))!=='/TrueType'||s(font.get(N('Encoding')))!=='/WinAnsiEncoding'||
     s(font.get(N('BaseFont')))!=='/'+raw.base||font.has(N('FontMatrix'))||font.has(N('DescendantFonts'))||font.has(N('CharProcs'))||font.has(N('WMode')))return null;
  const descriptor=font.lookup(N('FontDescriptor'));
  if(!(descriptor instanceof PDFDict)||s(descriptor.get(N('Type')))!=='/FontDescriptor'||
     s(descriptor.get(N('FontName')))!=='/'+raw.base||
     ['FontFile','FontFile2','FontFile3'].some(k=>descriptor.has(N(k))))return null;
  // Declared exact face and renderer actual style must agree. Font aliases
  // may reverse between versions; only source resource+face is authoritative.
  if(!same(traits,pdfFontTraits({name:raw.base})))return null;
  return freeze({raw,traits,nonembedded:true,descriptorName:raw.base});
 }catch{return null;}
}

// A selected upright native show already proved its actual transformed
// geometry. The fallback below reads its authored color/font state without
// imposing the unrelated identity-CTM artwork restriction. No form XObject,
// unsupported fill, invisible/stroked rendering mode, or unknown face may
// acquire a role from it. Raw font identity is attested independently.
const ordinaryRenderedShowStateScenes=new WeakMap();
const ordinaryAuthoredInkProofs=new WeakSet();
function selectedAdaptiveShowStates(list,OPS,indices,ordinaryScene=null){
 try{
  if(!Array.isArray(list?.fnArray)||!Array.isArray(list?.argsArray)||list.fnArray.length!==list.argsArray.length||list.fnArray.length>6000&&!ordinaryScene||
     !Array.isArray(indices)||!indices.length||new Set(indices).size!==indices.length)return null;
  const wanted=new Set(indices),found=new Map(),stack=[];
  const prior=ordinaryScene&&ordinaryRenderedShowStateScenes.get(ordinaryScene);
  const select=scene=>{const result=new Map();for(const i of wanted){const state=scene.states.get(i);if(!state)return null;if(!scene.crosschecked.has(i)){const flat=sourceInkFont(list,[i],OPS);if(flat&&!same(flat,{ink:state.ink,font:state.font}))return null;scene.crosschecked.add(i);}result.set(i,state);}return result;};
  if(prior)return prior.OPS===OPS&&prior.list===list?select(prior):null;
  let state={ink:'#000000',font:null,size:null,mode:0,form:false};
  const unknown=new Set([OPS.setFillColor,OPS.setFillColorN,OPS.setFillColorSpace,OPS.setFillCMYKColor].filter(Number.isInteger));
  for(const [i,op] of list.fnArray.entries()){
   const a=list.argsArray[i];
   if(op===OPS.save||Number.isInteger(OPS.paintFormXObjectBegin)&&op===OPS.paintFormXObjectBegin){stack.push({...state});if(op===OPS.paintFormXObjectBegin)state.form=true;}
   else if(op===OPS.restore||Number.isInteger(OPS.paintFormXObjectEnd)&&op===OPS.paintFormXObjectEnd){if(!stack.length)return null;state=stack.pop();}
   else if(op===OPS.setFillRGBColor||Number.isInteger(OPS.setFillGray)&&op===OPS.setFillGray)state.ink=neutralInk(a?.[0])?a[0].toLowerCase():null;
   else if(unknown.has(op))state.ink=null;
   else if(Number.isInteger(OPS.setTextRenderingMode)&&op===OPS.setTextRenderingMode)state.mode=a?.[0];
   else if(op===OPS.setFont){state.font=typeof a?.[0]==='string'&&a[0]&&Number.isFinite(a?.[1])&&a[1]>0?a[0]:null;state.size=state.font?a[1]:null;}
   if(ordinaryScene&&op===OPS.showText||wanted.has(i)){
    if(op!==OPS.showText||state.form||state.mode!==0||!state.font||!state.ink||!Number.isFinite(state.size)){if(!ordinaryScene)return null;continue;}
    if(!ordinaryScene){const flat=sourceInkFont(list,[i],OPS);if(flat&&!same(flat,{ink:state.ink,font:state.font}))return null;}
    found.set(i,Object.freeze({font:state.font,ink:state.ink,size:state.size}));
   }
  }
  if(stack.length)return null;
  if(ordinaryScene){const scene={OPS,list,states:found,crosschecked:new Set()};ordinaryRenderedShowStateScenes.set(ordinaryScene,scene);return select(scene);}
  return found.size===wanted.size?found:null;
 }catch{return null;}
}

// Renderer facts for a separate ordinary white-raster draft. The original
// black/typed-callout policy stays closed by default. A genuine private
// ordinary scene may explicitly read exact nonwhite solid RGB as source
// role facts; no arbitrary color/letter mapping or native, paint or Save
// authority is implied. All original operator/lease guards still apply.
export async function readOrdinaryWhiteRenderedShowRoles({source,pageNumber,page,list,OPS,indices,edition,sourceSession,current,typedCallout=false,ordinaryAuthoredInk=false,sharedShowSources=[],affineSources=[]}={}){
 try{
  if(!sourceSession||!Array.isArray(indices)||!indices.length||!indices.every(Number.isSafeInteger)||new Set(indices).size!==indices.length||typeof current!=='function'||!current())return null;
  const lease=await readAdaptivePreviewSourceForRender(sourceSession,{source,page:pageNumber,edition});
  if(!lease?.current()||lease.page!==page||lease.list!==list||page.rotate!==0||!current())return null;
  const chosen=indices.slice(),ordinaryScene=currentOrdinaryVisualOperatorScene(lease,{page,list}),snapshot=ordinaryScene?null:adjacentOperatorSnapshot(list,{retainCurrent:true}),operatorCurrent=ordinaryScene?lease.current:snapshot&&captureAdjacentOperatorCurrent(list,snapshot);
  if(!operatorCurrent?.()||!ordinaryScene&&chosen.length>192||chosen.length>list.fnArray.length)return null;
  const actual=ordinaryScene?list:snapshot.list;
  const trace=ordinaryScene?captureOrdinaryVisualLogicalSourceTranscript(page,actual,OPS,lease):captureBoundedNativeLogicalOmissionTranscript(page,actual,OPS),states=selectedAdaptiveShowStates(actual,OPS,chosen,ordinaryScene);
  if(!Array.isArray(affineSources)||affineSources.length&&(!ordinaryScene||!ordinaryAuthoredInk||affineSources.some(p=>!readOrdinaryAffineVisualSource(p,{trace,scene:lease})||!chosen.includes(p.show)))||!ordinaryVisualTracePaintModesAllowed(trace,!!ordinaryScene)||!states||!ordinaryVisualSelectedModeZeroShowsDisjoint(trace,chosen,affineSources))return null;
  const affineIds=new Set(affineSources.map(p=>p.show));
  // Style reads from the same actual SHOW, but the shared-owner visual
  // draft may describe only its independently proved raw source slice.
  // A source-only slice cannot manufacture a style or Save authority.
  if(!Array.isArray(sharedShowSources)||sharedShowSources.length&&(!ordinaryScene||!ordinaryAuthoredInk||sharedShowSources.some(p=>!readNativeSharedShowOwnerSource(p,{rows:trace.out,raw:lease.raw.items}))))return null;
  const slices=new Map();for(const p of sharedShowSources)for(const e of p.entries){const q=trace.out[e.rowIndex];if(slices.has(e.operatorIndex)||!chosen.includes(e.operatorIndex)||q?.i!==e.operatorIndex||q?.text!==e.fullText)return null;slices.set(e.operatorIndex,e);}
  const fonts=[],rows=[];
  for(const index of chosen){
   const show=trace.out.find(r=>r.i===index),state=states.get(index),font=state?.font&&page.commonObjs.get(state.font);
   const rgb=state?.ink?.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/u)?.slice(1).map(x=>parseInt(x,16)),blue=typedCallout===true&&rgb&&rgb[2]>rgb[0]+48&&rgb[2]>rgb[1]+20;
   const authored=ordinaryAuthoredInk===true&&!!ordinaryScene&&rgb&&rgb.some(v=>v<255);
   if(!show?.eligible&&!affineIds.has(index)||state?.ink!=='#000000'&&!blue&&!authored||!font||typeof font.name!=='string'||!font.name||typeof font.missingFile!=='boolean')return null;
   const traits=pdfFontTraits(font);if(typeof traits.italic!=='boolean'||typeof traits.bold!=='boolean')return null;
   fonts.push({font,alias:state.font,name:font.name,missingFile:font.missingFile,traits});
   rows.push(Object.freeze({index,text:slices.get(index)?.roleText??show.text,ink:state.ink,...traits,...(affineIds.has(index)?{italic:true}:{}),renderedFont:state.font}));
  }
  let valid=true;const active=()=>{try{return valid=valid&&current()===true&&lease.current()&&operatorCurrent()&&same(chosen,indices)&&affineSources.every(p=>readOrdinaryAffineVisualSource(p,{trace,scene:lease}))&&sharedShowSources.every(p=>readNativeSharedShowOwnerSource(p,{rows:trace.out,raw:lease.raw.items}))&&fonts.every(f=>page.commonObjs.get(f.alias)===f.font&&f.font.name===f.name&&f.font.missingFile===f.missingFile&&same(pdfFontTraits(f.font),f.traits));}catch{return valid=false;}};
  if(!active())return null;
  const proof=Object.freeze({roles:Object.freeze(rows),current:active,sourceOnly:true,visualDraftOnly:true,paintAuthority:false,saveAuthority:false});
  if(ordinaryAuthoredInk===true&&ordinaryScene)ordinaryAuthoredInkProofs.add(proof);
  return proof;
 }catch{return null;}
}

// Only independently selected complete printed SKU tokens carry a different
// authored ink through an ordinary draft. A genuinely authored colored
// prefix of a complete exact unchanged SKU may retain that color, while the
// printed suffix remains black and unbroken. Never infer missing suffixes,
// transfer a borrowed/forged role, or apply arbitrary
// source-word colors to reordered target text. The painter still owns
// actual target glyph, backdrop and foreign-pixel proof.
export function readOrdinaryExactSkuInkSpans({source,target,roleProof}={}){
 try{
  if(!ordinaryAuthoredInkProofs.has(roleProof)||!roleProof.current()||
     typeof source!=='string'||typeof target!=='string'||source.length<1||target.length>3000||
     !/\p{Script=Han}/u.test(target)||!printedNumericInvariant(source,target).exact)return null;
  const roles=roleProof.roles;
  if(!Array.isArray(roles)||!roles.length||roles.some(r=>r.italic||typeof r.text!=='string'||!/^#[0-9a-f]{6}$/u.test(r.ink)))return null;
  // PDF SHOWs may omit spaces that the independently resolved raw text
  // owner supplies through actual glyph positions. Align *every* nonspace
  // code unit in order; never derive the SKU boundary from a concatenation
  // of adjacent SHOWs, nor otherwise normalize or replace any literal.
  const joined=roles.map(r=>r.text).join(''),inkByShow=roles.flatMap(r=>Array.from({length:r.text.length},()=>r.ink)),sourceColors=[],sourceBold=[],boldByShow=roles.flatMap(r=>Array.from({length:r.text.length},()=>r.bold)),covered=new Set(),boldCovered=new Set(),spans=[];
  if(joined.length>3000)return null;
  let at=0;
  for(let i=0;i<source.length;i++){if(/\s/u.test(source[i])){sourceColors.push(null);sourceBold.push(false);continue;}while(at<joined.length&&/\s/u.test(joined[at]))at++;if(joined[at]!==source[i])return null;sourceColors.push(inkByShow[at]);sourceBold.push(boldByShow[at++]);}
  while(at<joined.length&&/\s/u.test(joined[at]))at++;
  if(at!==joined.length)return null;
  // Actual figure identifier/caption and source-authored procedure emphasis
  // can coexist with a colored SKU. Only these complete semantic roles
  // map to their exact current target span; all other bold chars refuse.
  const claimBold=(start,end,targetStart,targetEnd)=>{if([...Array(end-start)].some((_,j)=>!(/\s/u.test(source[start+j]))&&(!sourceBold[start+j]||sourceColors[start+j]!=='#000000'))||targetStart<0||targetEnd<=targetStart)return false;for(let i=start;i<end;i++)if(sourceBold[i])boldCovered.add(i);spans.push(Object.freeze({start:targetStart,end:targetEnd,bold:true,italic:false,ink:'#000000'}));return true;};
  const fig=source.match(/^Fig\s+(\d+[a-z]?):/iu),tf=target.match(/^圖\s*(\d+[a-z]?)[：:]/u);
  if(fig&&sourceBold.slice(0,fig[0].length).some(Boolean)){
   if(!tf||fig[1]!==tf[1])return null;
   const colonBold=sourceBold[fig[0].length-1]===true;
   if(!claimBold(0,fig[0].length-(colonBold?0:1),0,tf[0].length-(colonBold?0:1)))return null;
  }
  const emphasis=[...source.matchAll(/\bLIGHTLY DAMPENED\b/gu)];
  for(const e of emphasis){if(!sourceBold.slice(e.index,e.index+e[0].length).some(Boolean))continue;const targets=[...target.matchAll(/(?:稍微|略微|輕微|輕輕)沾濕|微濕/gu)];if(targets.length!==1||!claimBold(e.index,e.index+e[0].length,targets[0].index,targets[0].index+targets[0][0].length))return null;}
  // These exact recurring procedure roles are physically authored in
  // bold black, including the case with no colored identifier at all.
  // The surrounding complete current text is still checked by the caller.
  // A natural Chinese wipe directive may place its object between the two
  // emphasized phrases; never style the intervening unrelated object.
  let procedureEmphasis=false;
  const safety=source.match(/^Using proper procedures and (safety guidelines)\b/u);
  if(safety){
   const start=safety[0].lastIndexOf(safety[1]),end=start+safety[1].length;
   if(sourceBold.slice(start,end).some(Boolean)){
    const matches=[...target.matchAll(/安全(?:規範|指引|準則|指南)/gu)],first=target.match(/^(?:依|遵循|採用|按)[^，,。]*[，,。]/u);
    if(matches.length!==1||!first||matches[0].index+matches[0][0].length>=first[0].length||
       !/程序/u.test(first[0])||!claimBold(start,end,matches[0].index,matches[0].index+matches[0][0].length))return null;
    procedureEmphasis=true;
   }
  }
  const wipes=[...source.matchAll(/\bTHOROUGH AND EFFECTIVE FINAL WIPE(?:-DOWN)?\b/gu)];
  if(wipes.length>1)return null;
  for(const e of wipes){
   const start=e.index,end=start+e[0].length;
   if(!sourceBold.slice(start,end).some(Boolean))continue;
   const thorough=[...target.matchAll(/徹底且有效地/gu)],finish=[...target.matchAll(/最終擦拭/gu)];
   if(thorough.length!==1||finish.length!==1)return null;
   const x=thorough[0].index,y=finish[0].index,a=x+thorough[0][0].length,b=y+finish[0][0].length;
   if(a===y){if(!claimBold(start,end,x,b))return null;}
   else if(y>a&&/^對\s*[^。；！？]+進行$/u.test(target.slice(a,y))){
    if(!claimBold(start,end,x,a)||!claimBold(start,end,y,b))return null;
   }else return null;
   procedureEmphasis=true;
  }
  if(sourceBold.some((b,i)=>b&&!boldCovered.has(i)))return null;
  const tokens=s=>[...s.matchAll(/(?<![A-Za-z0-9-])[A-Z][A-Z0-9-]{2,31}(?![A-Za-z0-9-])/gu)].filter(m=>/\d/u.test(m[0]));
  const from=tokens(source),to=tokens(target),values=rows=>rows.map(m=>m[0]);
  if(!same(values(from),values(to))||new Set(values(from)).size!==from.length)return null;
  for(const [i,word] of from.entries()){
   const start=word.index,end=start+word[0].length,colors=sourceColors.slice(start,end),ink=colors[0];
   if(colors.every(c=>c==='#000000'))continue;
   if(!ink||ink==='#000000'||ink==='#ffffff')return null;
   let length=colors.findIndex(c=>c!==ink);if(length<0)length=colors.length;
   if(length!==colors.length&&(!/^[A-Z][A-Z0-9]*\d[A-Z0-9]*$/u.test(word[0].slice(0,length))||!/^-[A-Z0-9]+(?:-[A-Z0-9]+)*$/u.test(word[0].slice(length))||colors.slice(length).some(c=>c!=='#000000')))return null;
   for(let j=start;j<start+length;j++)covered.add(j);
   spans.push(Object.freeze({start:to[i].index,end:to[i].index+length,bold:false,italic:false,ink}));
  }
  if((!covered.size&&!procedureEmphasis)||sourceColors.some((c,i)=>c&&c!=='#000000'&&!covered.has(i))||!roleProof.current())return null;
  spans.sort((a,b)=>a.start-b.start);if(spans.some((s,i)=>i&&s.start<spans[i-1].end))return null;
  return Object.freeze({baseStyle:Object.freeze({bold:false,italic:false,ink:'#000000'}),spans:Object.freeze(spans),current:roleProof.current,sourceOnly:true,visualDraftOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}

// Numbered run-in headings can be regular-number / bold-title / regular
// prose. Map only the actual complete authored bold heading to the current
// complete Chinese title before its separator, not the paragraph body.
export function readOrdinaryExactRunInHeadingSpans({source,target,roleProof}={}){
 try{
  if(!ordinaryAuthoredInkProofs.has(roleProof)||!roleProof.current()||typeof source!=='string'||typeof target!=='string'||!printedNumericInvariant(source,target).exact)return null;
  const numbered=source.match(/^(\d+(?:\.\d+)+)\s+([A-Za-z][A-Za-z /&()-]{1,80}?)\s+[-–—]\s+\S/u);
  const a=numbered??source.match(/^([•●])\s+([A-Za-z][A-Za-z0-9®™ /&()-]{1,80}?)\s+[-–—]\s+\S/u),b=numbered?target.match(/^(\d+(?:\.\d+)+)\s+([\p{Script=Han} A-Za-z]{1,80}?)[－–—：:]\s*\S/u):target.match(/^([•●])\s+([^－–—：:]{1,150}?)[－–—：:]\s*\S/u);
  if(!a||!b||a[1]!==b[1]||!/\p{Script=Han}/u.test(b[2]))return null;
  // A branded bullet carries its entire independently printed product
  // heading unchanged, followed by its Chinese gloss. The bullet and
  // body remain regular; no bold style for unrelated target words.
  if(!numbered&&(!b[2].startsWith(a[2])||!/^\s*[\p{Script=Han} ]+$/u.test(b[2].slice(a[2].length))))return null;
  const roles=roleProof.roles;if(!roles.length||roles.some(r=>r.italic||r.ink!=='#000000'||typeof r.text!=='string'))return null;
  const joined=roles.map(r=>r.text).join(''),bold=roles.flatMap(r=>Array.from({length:r.text.length},()=>r.bold)),start=a[0].indexOf(a[2]),end=start+a[2].length;let pos=0,heading=0;
  for(let i=0;i<source.length;i++){if(/\s/u.test(source[i]))continue;while(pos<joined.length&&/\s/u.test(joined[pos]))pos++;if(joined[pos]!==source[i]||bold[pos]!== (i>=start&&i<end))return null;if(bold[pos])heading++;pos++;}
  while(pos<joined.length&&/\s/u.test(joined[pos]))pos++;if(pos!==joined.length||heading<2||!roleProof.current())return null;
  const targetStart=b[0].indexOf(b[2]);return Object.freeze({baseStyle:Object.freeze({bold:false,italic:false,ink:'#000000'}),spans:Object.freeze([Object.freeze({start:targetStart,end:targetStart+b[2].length,bold:true,italic:false,ink:'#000000'})]),current:roleProof.current,sourceOnly:true,visualDraftOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
// Numbered procedures may have regular prose and actual bold UI controls.
// The current whole approved relation proves every translated word before
// an independently selected authored bold run can claim its unique target
// span. No arbitrary font reconstruction or generic native authority.
export function projectNumberedProcedureAuthoredStyles({source,target,runs,adjacent=null}={}){
 try{
  if(typeof source!=='string'||typeof target!=='string'||source.length>3000||target.length>3000||
     !Array.isArray(runs)||!runs.length||runs.some(r=>r.ink!=='#000000'||r.italic!==false||typeof r.bold!=='boolean'||typeof r.text!=='string')||
     !printedNumericInvariant(source,target).exact)return null;
  const number=source.match(/^(\d+(?:\.\d+)+|\d+[.)])\s+/u);
  if(!number||!target.startsWith(number[1]+' '))return null;
  const reading=readPublisherEquipmentUiRelation(source,{});
  const split=adjacent&&conditionScreen(source,target,adjacent)&&readPublisherEquipmentUiRelation(source,{next:adjacent.source})===target&&readPublisherEquipmentUiRelation(adjacent.source,{prev:source})===adjacent.target;
  if((!reading||projectRequiredTerminology(source,reading)!==target)&&!split)return null;
  const joined=runs.map(r=>r.text).join(''),bold=runs.flatMap(r=>Array.from({length:r.text.length},()=>r.bold));let at=0,start=-1,end=-1;const ranges=[];
  for(let i=0;i<source.length;i++){
   if(/\s/u.test(source[i]))continue;
   while(at<joined.length&&/\s/u.test(joined[at]))at++;
   if(joined[at]!==source[i])return null;
   if(bold[at]){if(start<0)start=i;end=i+1;}
   else if(start>=0){ranges.push([start,end]);start=-1;}
   at++;
  }
  if(start>=0)ranges.push([start,end]);
  while(at<joined.length&&/\s/u.test(joined[at]))at++;
  if(at!==joined.length||!ranges.length||!bold.some(b=>!b)||ranges.some(([a,b])=>a<number[0].length||a===b))return null;
  const spans=[];
  for(const [a,b] of ranges){
   const word=source.slice(a,b),term=publisherEquipmentUiAuthoredTerm(word);
   if(!term)return null;
   // Deterministic complete-reading projection above also covers current
   // terminology inside a bilingual label. Keep its actual current text,
   // never search for or borrow a different label.
   let focus=term.gloss;
   const offset=target.indexOf(focus);
   if(offset<0||target.indexOf(focus,offset+focus.length)>=0)return null;
   if(term.literal!==null){
    const parenthesis=target.slice(offset+focus.length).match(/^（[^（）]+）/u);
    if(!parenthesis)return null;focus+=parenthesis[0];
   }
   spans.push(Object.freeze({start:offset,end:offset+focus.length,bold:true,italic:false,ink:'#000000'}));
  }
  spans.sort((a,b)=>a.start-b.start);
  if(spans.some((v,i)=>i&&v.start<spans[i-1].end))return null;
  return Object.freeze({baseStyle:Object.freeze({bold:false,italic:false,ink:'#000000'}),spans:Object.freeze(spans)});
 }catch{return null;}
}
export function readOrdinaryNumberedProcedureSpans({source,target,roleProof,adjacent=null}={}){
 try{
  if(!ordinaryAuthoredInkProofs.has(roleProof)||!roleProof.current())return null;
  const plan=projectNumberedProcedureAuthoredStyles({source,target,runs:roleProof.roles,adjacent});
  return plan&&roleProof.current()?Object.freeze({...plan,current:roleProof.current,sourceOnly:true,visualDraftOnly:true,paintAuthority:false,saveAuthority:false}):null;
 }catch{return null;}
}
// Ordinary visual drafts never need an invented exact style map for every
// translated word. Independently validated source SHOW order is mandatory;
// the complete current target remains subject to semantic and literal gates.
// Transfer only exact printed literals and independently identifiable known
// semantic roles. Unmapped source typography uses the genuine dominant
// readable source style; nothing here grants native paint/Save authority.
// Exact source SHOW typography for the two native table references:
// regular instruction, authored italic title. The pure style projection is
// source/target alignment only; the caller must possess the actual current
// opaque authored-ink proof before accepting it for ordinary rendering.
export function projectProfilometerDefaultRecipeAuthoredStyles({source,target,runs,nativePageLines,edition,page}={}){
 try{
  const recipe=readCurrentProfilometerDefaultRecipeReference(source,nativePageLines,{edition,page});
  if(!recipe||target!==recipe.target||!Array.isArray(runs)||!runs.length||runs.some(r=>typeof r.text!=='string'||r.bold!==false||typeof r.italic!=='boolean'||r.ink!=='#000000'))return null;
  const first=source.indexOf(recipe.sourceSpan),joined=runs.map(r=>r.text).join(''),styles=runs.flatMap(r=>Array(r.text.length).fill(r.italic));let pos=0;
  if(first<0||source.lastIndexOf(recipe.sourceSpan)!==first||first+recipe.sourceSpan.length!==source.length)return null;
  for(let i=0;i<source.length;i++){
   if(/\s/u.test(source[i]))continue;while(/\s/u.test(joined[pos]??''))pos++;
   if(joined[pos]!==source[i]||styles[pos]!== (i>=first))return null;pos++;
  }
  while(/\s/u.test(joined[pos]??''))pos++;if(pos!==joined.length)return null;
  const start=target.indexOf(recipe.targetSpan);if(start<0||target.lastIndexOf(recipe.targetSpan)!==start)return null;
  return Object.freeze({baseStyle:Object.freeze({bold:false,italic:false,ink:'#000000'}),spans:Object.freeze([Object.freeze({start,end:start+recipe.targetSpan.length,bold:false,italic:true,ink:'#000000'})])});
 }catch{return null;}
}
export function readOrdinaryFlexibleAuthoredSpans({source,target,roleProof,nativePageLines,edition,page}={}){
 try{
  if(!ordinaryAuthoredInkProofs.has(roleProof)||!roleProof.current()||typeof source!=='string'||typeof target!=='string'||source.length<1||source.length>3000||target.length>3000||
   !/\p{Script=Han}/u.test(target)||!printedNumericInvariant(source,target).exact||guardDomainSenseDraft(source,{text:target}).issue||translationIssues(source,target,true).length||
   !admitsDomainSentence(source,target)||!conditionScreen(source,target)||!exactBrandOrder(source,target)||!acceptsApprovedEtchText(source,target)||!acceptsApprovedBrandText(source,target))return null;
  const roles=roleProof.roles;
  if(!Array.isArray(roles)||!roles.length||roles.some(r=>typeof r.text!=='string'||typeof r.bold!=='boolean'||typeof r.italic!=='boolean'||!/^#[0-9a-f]{6}$/u.test(r.ink)||r.ink==='#ffffff'))return null;
  const joined=roles.map(r=>r.text).join(''),showStyles=roles.flatMap(r=>Array.from({length:r.text.length},()=>({bold:r.bold,italic:r.italic,ink:r.ink}))),styles=[],weights=new Map();
  if(joined.length>3000)return null;
  let pos=0;
  for(let i=0;i<source.length;i++){
   if(/\s/u.test(source[i])){styles.push(null);continue;}
   while(pos<joined.length&&/\s/u.test(joined[pos]))pos++;
   if(joined[pos]!==source[i])return null;
   const style=showStyles[pos++];styles.push(style);const key=JSON.stringify(style),old=weights.get(key);weights.set(key,{style,count:(old?.count??0)+1});
  }
  while(pos<joined.length&&/\s/u.test(joined[pos]))pos++;if(pos!==joined.length||!weights.size)return null;
  const recipe=readCurrentProfilometerDefaultRecipeReference(source,nativePageLines,{edition,page});
  if(recipe){
   const plan=projectProfilometerDefaultRecipeAuthoredStyles({source,target,runs:roles,nativePageLines,edition,page});
   return plan&&roleProof.current()?Object.freeze({...plan,current:roleProof.current,sourceOnly:true,visualDraftOnly:true,paintAuthority:false,saveAuthority:false}):null;
  }
  const specific=readOrdinaryExactSkuInkSpans({source,target,roleProof})??readOrdinaryExactRunInHeadingSpans({source,target,roleProof})??readOrdinaryNumberedProcedureSpans({source,target,roleProof});
  if(specific?.current())return specific;
  const baseStyle=Object.freeze([...weights.values()].sort((a,b)=>b.count-a.count||Number(a.style.bold)-Number(b.style.bold)||Number(a.style.italic)-Number(b.style.italic))[0].style),spans=[];
  const unique=(text,value)=>{const i=text.indexOf(value);return i>=0&&text.indexOf(value,i+value.length)<0?i:-1;};
  const span=(start,end,style)=>{if(start<0||end<=start||end>target.length||same(style,baseStyle)||spans.some(r=>start<r.end&&end>r.start))return;spans.push(Object.freeze({start,end,...style}));};
  const styleAt=(a,b)=>{const st=styles.slice(a,b).filter(Boolean);return st.length&&st.every(c=>same(c,st[0]))?st[0]:null;};
  // Unique exact printed source and target literals preserve the actual
  // source subspans, including a colored SKU prefix with an untouched suffix.
  const tokens=[...source.matchAll(/(?<![A-Za-z0-9-])(?:[A-Za-z][A-Za-z0-9-]*[®™]|[A-Z][A-Z0-9-]*\d[A-Z0-9-]*)(?![A-Za-z0-9-])/gu)];
  for(const m of tokens){
   const text=m[0],a=m.index,b=unique(target,text);if(unique(source,text)!==a||b<0||/[A-Za-z0-9-]/u.test(target[b-1]??'')||/[A-Za-z0-9-]/u.test(target[b+text.length]??''))continue;
   for(let lo=0;lo<text.length;){let hi=lo+1;while(hi<text.length&&same(styles[a+hi],styles[a+lo]))hi++;if(styles[a+lo])span(b+lo,b+hi,styles[a+lo]);lo=hi;}
  }
  const claim=(m,pattern,required=false)=>{
   const st=styleAt(m.index,m.index+m[0].length);if(!st||same(st,baseStyle))return !required||[...target.matchAll(pattern)].length===1;
   const found=[...target.matchAll(pattern)];if(found.length!==1)return !required;
   span(found[0].index,found[0].index+found[0][0].length,st);return true;
  };
  // Safety-critical authored roles cannot silently change degree or
  // instruction meaning merely because a typography fallback is available.
  for(const m of source.matchAll(/\bLIGHTLY DAMPENED\b/giu)){
   if(/(?:完全|充分|徹底|大量)(?:浸濕|浸泡|打濕|濕潤|沾濕)|浸透|泡透/u.test(target))return null;
   if(!/(?:稍|略|微|輕|少量)[\p{Script=Han} ]{0,8}(?:濕|潤|沾)|微濕|沾少量|少許/u.test(target))return null;
   claim(m,/(?:稍微|略微|稍稍|略為|稍加|輕微|輕輕|微微)(?:沾濕|潤濕|濕潤|打濕)|微濕|稍濕|略濕/gu);
  }
  for(const m of source.matchAll(/\bsafety procedures and guidelines\b/giu))if(!claim(m,/安全程序(?:及|與|和)(?:規範|指引|準則|指南|守則|規則)/gu,true))return null;
  for(const m of source.matchAll(/\bsafety guidelines\b/giu))claim(m,/安全(?:規範|指引|準則|指南|守則|規則)/gu);
  for(const m of source.matchAll(/\bHigh Precision PM Technique\b/giu))if(!claim(m,/高精密度預防保養(?:（PM）|\(PM\))技術/gu,true))return null;
  for(const m of source.matchAll(/\bTHOROUGH AND EFFECTIVE FINAL WIPE(?:-DOWN)?\b/giu)){
   const st=styleAt(m.index,m.index+m[0].length),a=[...target.matchAll(/徹底且有效地|徹底有效地|徹底並有效地|徹底而有效地/gu)],b=[...target.matchAll(/最終擦拭|最後一道擦拭|最終一道擦拭/gu)];
   if(a.length===1&&b.length===1&&st){span(a[0].index,a[0].index+a[0][0].length,st);span(b[0].index,b[0].index+b[0][0].length,st);}
  }
  const fig=source.match(/^Fig\s+(\d+[a-z]?):/iu),targetFig=target.match(/^圖\s*(\d+[a-z]?)[：:]/u);
  if(fig&&targetFig&&fig[1]===targetFig[1]){const st=styleAt(0,fig[0].length);if(st)span(0,targetFig[0].length,st);}
  // Established publisher UI term roles may be projected only if exact
  // source span and unique current approved Chinese phrase are both found.
  for(let a=0;a<styles.length;){if(!styles[a]){a++;continue;}const st=styles[a];let b=a+1;while(b<styles.length&&(!styles[b]||same(styles[b],st)))b++;const word=source.slice(a,b).trim(),term=publisherEquipmentUiAuthoredTerm(word);
   if(term&&unique(source,word)>=0){const loc=unique(target,term.gloss);if(loc>=0)span(loc,loc+term.gloss.length,st);}a=b;
  }
  if(!roleProof.current())return null;
  spans.sort((a,b)=>a.start-b.start);
  return Object.freeze({baseStyle,spans:Object.freeze(spans),current:roleProof.current,sourceOnly:true,visualDraftOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}

// The caller owns the actual native source extraction and source/target
// lease. This independently reopens the same original bytes only for raw
// dictionary/operand evidence, not a PDF raster or another source selection.
// Returned roles are source facts, not proof of Chinese visible placement.
export async function proveAdaptiveAuthoredShowFonts({source,sourceSha,pageNumber,page,list,OPS,indices,adaptiveDecorationResources=false,retainOriginalMode,retainOriginalTargets,recoveredOwner=null,sourceSession=null,current=()=>false,onStage}={}){
 try{
  if(!reviewedFixedBytes(source)||source.length<14||source.length>8*1024*1024||typeof sourceSha!=='string'||!/^[0-9a-f]{64}$/u.test(sourceSha)||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||
     !page||page.pageNumber!==pageNumber||page.rotate!==0||!OPS||typeof current!=='function')return null;
  const recoveredCurrent=()=>!recoveredOwner||recoveredOwner.doc?.fileDigest===sourceSha&&recoveredOwner.doc.sections?.[pageNumber-1]===recoveredOwner.section&&recoveredOwner.physical?.role==='native-run-in-celsius-complete-source'&&recoveredOwner.physical.current()===true&&readNativeRunInCelsiusPhysicalGroup(recoveredOwner.section,recoveredOwner.physical.ordinal)===recoveredOwner.physical;
  if(!recoveredCurrent()||!Array.isArray(indices)||!indices.length||indices.length>(recoveredOwner?332:192))return null;
  const chosen=Array.from({length:indices.length},(_,i)=>{const d=Object.getOwnPropertyDescriptor(indices,String(i));return d&&Object.hasOwn(d,'value')?d.value:null;});
  if(chosen.some(i=>!Number.isSafeInteger(i)||i<0)||new Set(chosen).size!==chosen.length)return null;
  const retainTargetStamp=typeof retainOriginalMode==='boolean'&&adaptiveAuthoredOriginalWitnessEligible(sourceSha,pageNumber)?authoredOriginalTargetsStamp(retainOriginalTargets):null;
  const sealed=copyReviewedFixedBytes(source),sameSelection=()=>indices.length===chosen.length&&chosen.every((v,i)=>Object.getOwnPropertyDescriptor(indices,String(i))?.value===v);let valid=true;
  const liveWithContinuation=continuation=>{try{return valid=valid&&sameSelection()&&equalReviewedFixedBytes(source,sealed)&&recoveredCurrent()&&continuation()===true&&sameSelection()&&equalReviewedFixedBytes(source,sealed)&&recoveredCurrent();}catch{return valid=false;}};const live=()=>liveWithContinuation(current);
  const note=phase=>{if(!live())return false;try{onStage?.(phase);}catch{}return live();};const hold=phase=>{note(phase);return null;};
  if(!live()||await hash(sealed)!==sourceSha||!live())return null;
  const snapshot=adjacentOperatorSnapshot(list,{retainCurrent:true}),operatorCurrent=snapshot&&captureAdjacentOperatorCurrent(list,snapshot);if(!operatorCurrent?.()||!live()||!operatorCurrent())return hold("authored-font-operator-snapshot-held");
  const transcript=captureBoundedNativeLogicalOmissionTranscript(page,snapshot.list,OPS),states=selectedAdaptiveShowStates(snapshot.list,OPS,chosen);
  if(!transcript||!states||transcript.modes.length||!live())return hold("authored-font-selected-show-state-held");
  const shared=sourceSession?await sharedAuthoredPageContext(sourceSession,{source,sealed,sourceSha,pageNumber,page,list}):null;
  if(sourceSession&&!shared)return hold("authored-font-resource-witness-held");
  const doc=shared?shared.doc:await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true});if(!live()||doc.getPageCount()>24||pageNumber>doc.getPageCount())return null;
  const sharedMode=shared?await shared.mode(adaptiveDecorationResources):null;
  const witness=shared?sharedMode?.witness:await readAuthoredResourceMode({document:doc,pageNumber,scopedOriginalSha:sourceSha,adaptiveDecorationResources},live);if(!witness||!live())return hold("authored-font-resource-witness-held");
  if(witness.soleOverprintModeResourceClosure&&!note('authored-font-sole-overprint-source-current'))return null;
  const rawShows=shared?sharedMode.rawShows:adaptiveRawFontShows(witness.decodedBytes,witness.fonts,{soleBlankNextLine:!!witness.soleOverprintModeResourceClosure}),resources=doc.getPage(pageNumber-1).node.Resources();
  if(!rawShows||rawShows.length!==transcript.out.length||!live()||!operatorCurrent())return hold("authored-font-raw-show-order-held");
  if(rawShows.some((r,i)=>r.kind==='blank-next-line'&&(transcript.out[i].text!==' '||chosen.includes(transcript.out[i].i))))return hold('authored-font-blank-next-line-held');
  if(witness.foreignPreservedSymbolicFonts===true){
   if(!retainTargetStamp||retainOriginalMode!==false||!protectedForeignSymbolicShows({witness,rawShows,transcript,page,list,OPS,chosen,targets:retainOriginalTargets,raw:shared?.raw??await page.getTextContent(),view:shared?.view??page.getViewport({scale:1}),current:live}))return hold('authored-font-foreign-symbolic-protection-held');
  }
  const roles=[];
  for(const index of chosen){
   const ordinal=transcript.out.findIndex(q=>q.i===index),show=transcript.out[ordinal],raw=rawShows[ordinal],state=states.get(index);
   if(ordinal<0||!show?.eligible||!raw||!state||Math.abs(state.size-raw.size)>.0001)return hold("authored-font-selected-show-size-held");
   const font=page.commonObjs.get(state.font);if(typeof font?.name!=="string"||typeof font?.missingFile!=="boolean")return hold("authored-font-renderer-facts-missing");
   const facts=attestAdaptiveAuthoredFont({fonts:witness.fonts,resources,alias:raw.alias,rendered:font});
   if(!facts||!live())return hold("authored-font-resource-face-held");
   roles.push({index,text:show.text,ink:state.ink,...facts.traits,renderedFont:state.font,rawAlias:raw.alias,rawBase:facts.raw.base,nonembedded:facts.nonembedded});
  }
  const originalRefs=doc.context.enumerateIndirectObjects().length;
  // For the exact reviewed complete-group route the omission may require a
  // stricter decoration closure even when no authored underline is selected.
  // Derive it from the same actual original parser, never translate that mode
  // into a weaker witness. Unsupported modes simply retain the old read path.
  let retained=null;
  if(retainTargetStamp&&authoredOriginalTargetsStamp(retainOriginalTargets)===retainTargetStamp&&originalRefs<=512){
   retained=retainOriginalMode===adaptiveDecorationResources?witness:shared?(await shared.mode(retainOriginalMode))?.witness:await readNativePageResourceWitness({document:doc,pageNumber,ordered:true,scopedOriginalSha:sourceSha,adaptiveDecorationResources:retainOriginalMode});
  }
  if(!live()||shared&&!shared.fixed()||!operatorCurrent()||!note("authored-font-role-current")||!operatorCurrent()||shared&&!shared.fixed())return null;
  const proof=freeze({roles,sourceSha,pageNumber,originalRefs,sourceOnly:true,paintAuthority:false});
  if(!recoveredOwner&&retainTargetStamp&&authoredOriginalTargetsStamp(retainOriginalTargets)===retainTargetStamp&&roles.some(r=>r.ink!=='#000000')){
   const groups=retainOriginalTargets.map(r=>matchBoundedNativeLineShows(transcript.out,r.scope,r.original,{microIdentity:true}));
   if(groups.every(g=>g?.length===1)&&same(groups.flatMap(g=>g[0].map(i=>transcript.out[i].i)),chosen)){
    const rows=freeze(groups.map(g=>g[0].map(i=>{const role=roles.find(r=>r.index===transcript.out[i].i);return {text:role.text,ink:role.ink,bold:role.bold,italic:role.italic};})));
    const fixed=()=>authoredOriginalTargetsStamp(retainOriginalTargets)===retainTargetStamp&&operatorCurrent()&&(!shared||shared.fixed());
    if(fixed()&&live()&&fixed()){exactAuthoredColorRoles.set(proof,{rows,fixed,live,valid:true});if(roles[0].ink!=='#000000'&&roles.every(r=>r.ink===roles[0].ink&&r.bold===roles[0].bold&&r.italic===roles[0].italic))uniformAuthoredColorRoles.set(proof,{rows,fixed,live,valid:true});}
   }
  }
  if(recoveredOwner){
   const physical=recoveredOwner.physical,section=recoveredOwner.section,units=physical.members.map(n=>section.units[n]),targets=units.map(u=>u.tr);
   const groups=physical.rows.map(r=>matchRecoveredPhysicalLineShows(transcript.out,r.scope,r.text,{microIdentity:true}));
   if(groups.every(g=>g?.length===1)&&same(groups.flatMap(g=>g[0].map(i=>transcript.out[i].i)),chosen)&&targets.every(t=>typeof t==='string'&&t)){
    const rows=freeze(groups.map(g=>g[0].map(i=>{const role=roles.find(r=>r.index===transcript.out[i].i);return {text:role.text,ink:role.ink,bold:role.bold,italic:role.italic};})));
    const fixed=()=>physical.current()===true&&physical.members.every((n,i)=>section.units[n]===units[i]&&units[i].tr===targets[i])&&operatorCurrent();
    if(fixed()&&live()&&fixed())recoveredAuthoredColorRoles.set(proof,{physical,targets:Object.freeze(targets.slice()),rows,fixed,live,liveWithContinuation,sourceCurrent:current,valid:true});
   }
  }
  if(witness.soleOverprintModeResourceClosure&&retainOriginalMode===false&&retainTargetStamp&&authoredOriginalTargetsStamp(retainOriginalTargets)===retainTargetStamp){
   let scopedLive=true;const sourceLive=()=>{try{return scopedLive=scopedLive&&(!shared||shared.fixed())&&operatorCurrent()&&live()&&operatorCurrent()&&(!shared||shared.fixed());}catch{return scopedLive=false;}};
   if(!sourceLive())return null;
   const scope=freeze({closure:witness.soleOverprintModeResourceClosure,foreignPreservedSymbolicFonts:witness.foreignPreservedSymbolicFonts===true,sourceOnly:true,paintAuthority:false});
   authoredSoleScopes.set(proof,{scope,source,sealed,sourceSha,pageNumber,targets:retainOriginalTargets,stamp:retainTargetStamp,live:sourceLive,valid:true});
  }
  if(retained&&!retained.soleOverprintModeResourceClosure&&authoredOriginalTargetsStamp(retainOriginalTargets)===retainTargetStamp){
   let retainedLive=true;const ownerLive=()=>{try{return retainedLive=retainedLive&&(!shared||shared.fixed())&&operatorCurrent()&&live()&&operatorCurrent()&&(!shared||shared.fixed());}catch{return retainedLive=false;}};
   if(!ownerLive()||authoredOriginalTargetsStamp(retainOriginalTargets)!==retainTargetStamp)return null;
   authoredOriginalWitnesses.set(proof,{source,sealed,sourceSha,pageNumber,mode:retainOriginalMode,targets:retainOriginalTargets,targetStamp:retainTargetStamp,witness:shared?detachAuthoredResourceWitness(retained):retained,live:ownerLive});
  }
  return proof;
 }catch{return null;}
}

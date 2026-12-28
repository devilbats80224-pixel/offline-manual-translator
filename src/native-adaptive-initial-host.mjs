// Fresh initial alpha pair for an already independently admitted simple native
// prior route. This changes only context policy, never creates native/paint authority.
import {readBundledNativeRasterLabelSource} from './native-reviewed-raster-label-source.mjs';
import {prepareReviewedSingletonHostRasterContext} from './pdf-native-display-replacement.mjs';
import {scopedDirectCanvasWitness} from './pdf-native-scoped-layout.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),own=(o,k)=>Object.getOwnPropertyDescriptor(o??{},String(k))?.value;
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const alphaOpaque=p=>reviewedFixedBytes(p)&&p.length%4===0&&p.every((n,i)=>i%4!==3||n===255);
// Existing special native lanes retain their exact old context/readback.
export function simpleNativeTypedInitialHostEligible({scoped,displayRows,displayPage,accepted,fo13Page,compositePage,atomicScale}={}){
 try{return !accepted&&!fo13Page&&!compositePage&&!atomicScale&&Array.isArray(scoped)&&Array.isArray(displayRows)&&scoped.length+displayRows.length>0&&
   !displayPage?.reviewedSingleton&&!displayPage?.legacyPrimaryMulti&&!displayPage?.legacyPrimarySingle&&!displayPage?.atomicPrimary&&!displayPage?.disjointFit&&!displayPage?.composite&&!displayPage?.mixedScopes?.length&&
   displayRows.every(r=>r.preservedRasterHeading===true&&typeof r.current==='function'&&!['legacy-primary-multiline','legacy-primary-single','disjoint-fit','atomic-primary','public-bom','fo17-compact','fo13-two-line','fo13-page4','trailing-url-prefix','trailing-url-companion','reviewed-singleton'].includes(r.kind))&&
   [...scoped,...displayRows].every(r=>r?.unit&&rect(r.scope)&&typeof r.translation==='string'&&r.translation.length>0);
 }catch{return false;}
}
// All renderable source/derived pages and their validated row scopes come from
// the actual pre-existing layout branch. No supplied pixels can replace them.
// The original unrendered host pair remains untouched even on refusal.
async function renderFreshAlphaNativePair({oldBefore,oldAfter,sourcePage,replacementPage,viewport,nextViewport,priorScopes,current,createCanvas,signal}={}){
 let before,after,keep=false,claimed=false;
 const dispose=()=>{for(const c of [before,after])if(c&&c.isConnected===false&&c!==oldBefore&&c!==oldAfter)try{c.width=1;c.height=1;}catch{}};
 try{
  if(!oldBefore||!oldAfter||oldBefore===oldAfter||oldBefore.isConnected!==false||oldAfter.isConnected!==false||typeof current!=='function'||typeof createCanvas!=='function'||signal?.aborted||!Array.isArray(priorScopes)||!priorScopes.length||priorScopes.length>128||!priorScopes.every(rect))return null;
  const w=oldBefore.width,h=oldBefore.height,scale=viewport?.scale,transform=viewport?.transform?.slice(),nextTransform=nextViewport?.transform?.slice(),refs=priorScopes.slice(),scopes=refs.map(q=>q.slice());
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>1440000||oldAfter.width!==w||oldAfter.height!==h||Math.ceil(viewport.width)!==w||Math.ceil(viewport.height)!==h||Math.ceil(nextViewport.width)!==w||Math.ceil(nextViewport.height)!==h||!Number.isFinite(scale)||scale!==nextViewport.scale||transform?.length!==6||!transform.every(Number.isFinite)||!same(transform,nextTransform)||sourcePage?.rotate!==0||replacementPage?.rotate!==0)return null;
  let valid=true;
  const structural=()=>oldBefore.isConnected===false&&oldAfter.isConnected===false&&oldBefore.width===w&&oldAfter.width===w&&oldBefore.height===h&&oldAfter.height===h&&viewport.scale===scale&&nextViewport.scale===scale&&same(viewport.transform,transform)&&same(nextViewport.transform,nextTransform)&&priorScopes.length===refs.length&&refs.every((q,i)=>own(priorScopes,i)===q&&q.length===scopes[i].length&&scopes[i].every((n,j)=>own(q,j)===n));
  const live=()=>{try{return valid=valid&&!signal?.aborted&&structural()&&current()===true&&structural();}catch{return valid=false;}};
  if(!live())return null;
  before=createCanvas(w,h);after=createCanvas(w,h);
  if(!before||!after||before===after||before.isConnected!==false||after.isConnected!==false||[oldBefore,oldAfter].includes(before)||[oldBefore,oldAfter].includes(after)||before.width!==w||after.width!==w||before.height!==h||after.height!==h||!live())return null;
  const a=prepareReviewedSingletonHostRasterContext(before),b=prepareReviewedSingletonHostRasterContext(after);
  if(!a||!b||a===b||!live())return null;
  const context=()=>before.isConnected===false&&after.isConnected===false&&before.width===w&&after.width===w&&before.height===h&&after.height===h&&before.getContext('2d')===a&&after.getContext('2d')===b&&[a,b].every(c=>{const q=c.getContextAttributes();return q.alpha===true&&q.colorSpace==='srgb';});
  const read=c=>copyReviewedFixedBytes(c.getImageData(0,0,w,h).data,true);
  if(!context())return null;
  claimed=true;await sourcePage.render({canvas:before,viewport,background:'white'}).promise;
  if(!context())return null;
  const sourcePixels=read(a);if(!alphaOpaque(sourcePixels)||!live()||!context()||!equalReviewedFixedBytes(read(a),sourcePixels))return null;
  await replacementPage.render({canvas:after,viewport:nextViewport,background:'white'}).promise;
  if(!context()||!equalReviewedFixedBytes(read(a),sourcePixels))return null;
  const candidatePixels=read(b);if(!alphaOpaque(candidatePixels)||!live()||!context()||!equalReviewedFixedBytes(read(a),sourcePixels)||!equalReviewedFixedBytes(read(b),candidatePixels))return null;
  const witness=scopedDirectCanvasWitness(before,after,scopes,viewport);
  if(!witness||!witness.check()||!live()||!context()||!equalReviewedFixedBytes(read(a),sourcePixels)||!equalReviewedFixedBytes(read(b),candidatePixels))return null;
  // One synchronous adoption gate: any current/geometry/image change before
  // taking the fresh pair refuses; no further source/target render is needed.
  let available=true;
  const take=()=>{try{if(!available)return null;available=false;if(!live()||!context()||!witness.check()||!live()||!context()||!equalReviewedFixedBytes(read(a),sourcePixels)||!equalReviewedFixedBytes(read(b),candidatePixels)){dispose();return null;}return Object.freeze({before,after,witness});}catch{dispose();return null;}};
  keep=true;return Object.freeze({take});
 }catch{return null;}finally{if(!keep){dispose();if(claimed)return Object.freeze({held:true,claimed:true});}}
}
// The fresh pair is unavailable to a generic or fabricated label request.
export async function prepareSimpleNativeTypedAlphaHost(args={}){
 try{
  const {token,doc,unit,priorRows,scoped,displayRows,displayPage,accepted,fo13Page,compositePage,atomicScale,current}=args;
  if(!simpleNativeTypedInitialHostEligible({scoped,displayRows,displayPage,accepted,fo13Page,compositePage,atomicScale})||!Array.isArray(priorRows)||priorRows.length!==scoped.length+displayRows.length||!priorRows.every((r,i)=>r===[...scoped,...displayRows][i])||priorRows.some(r=>r.unit===unit)||typeof current!=='function')return null;
  const priorScopes=priorRows.map(r=>r.scope),scopeValues=priorScopes.map(q=>q.slice()),refs=priorRows.slice(),priorUnits=refs.map(r=>r.unit),targets=refs.map(r=>r.translation),priorCurrent=refs.map(r=>r.current);
  let valid=true;const structural=()=>priorRows.length===refs.length&&refs.every((r,i)=>priorRows[i]===r&&r.scope===priorScopes[i]&&r.scope.length===scopeValues[i].length&&scopeValues[i].every((n,j)=>own(r.scope,j)===n)&&r.unit===priorUnits[i]&&r.unit!==unit&&r.translation===targets[i]&&r.unit.tr===targets[i]&&r.current===priorCurrent[i]);
  if(!structural())return null;
  const record=readBundledNativeRasterLabelSource(token,{doc,unit});
  if(!record||record.sourceOnly!==true||record.paintAuthority!==false||record.automaticStore!==false||!structural()||record.current()!==true||!structural()||current()!==true||!structural())return null;
  if(record.page!==args.sourcePage?.pageNumber||record.page!==args.replacementPage?.pageNumber)return null;
  const currentSource=()=>{try{return valid=valid&&structural()&&current()===true&&structural()&&priorCurrent.every(fn=>structural()&&(typeof fn!=='function'||fn()===true)&&structural())&&structural()&&readBundledNativeRasterLabelSource(token,{doc,unit})===record&&structural()&&current()===true&&structural();}catch{return valid=false;}};
  const candidate=await renderFreshAlphaNativePair({...args,priorScopes,current:currentSource});
  if(candidate)return candidate;return currentSource()?null:Object.freeze({held:true,claimed:false});
 }catch{return null;}
}

// Candidate only. Exact reviewed committed reading, source omission and
// effective source style are prerequisites, not native placement permission.
// Existing strict uniform role and normal blue-SKU routes remain separate.
import {reviewedSingletonCarrierInputCurrent,reviewedSingletonJointCarrierInputCurrent,reviewedSingletonCarrierSource,prepareReviewedSingletonCarrierWire,proveReviewedSingletonRenderScale,independentNativeParagraphFrames} from './native-paragraph-physical-runtime.mjs';
import {planReviewedRoleTargetFlow,proveNativeLogicalRoleCarrierSequence} from './native-logical-role-physical-candidate.mjs';
import {paintAppendOnlyNativeLogicalRoleCandidate,appendDisplayScopedPageCarriers} from './pdf-native-chinese-carrier.mjs';
import {proveNativeLogicalRoleCarrierPreservation} from './native-original-resource-preservation.mjs';
import {isNativeWorkerReceipt} from './pdf-native-worker-boundary.mjs';
import {readReviewedSingletonPageAtScale} from './pdf-native-display-replacement.mjs';
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join(''),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const scales=Object.freeze([1,1.8,2.7,4,5]),candidates=new WeakMap();
const freeze=x=>{if(x&&typeof x==='object'&&!ArrayBuffer.isView(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
export function reviewedSingletonNativeCarrierCurrent(candidate){
 const r=candidates.get(candidate);if(!r||!r.valid)return false;
 try{return r.valid=r.live()&&candidate.bytes instanceof Uint8Array&&Object.getPrototypeOf(candidate.bytes)===Uint8Array.prototype&&!['length','byteLength','byteOffset','buffer','slice','constructor'].some(k=>Object.hasOwn(candidate.bytes,k))&&candidate.bytes.length===r.sealed.length&&Uint8Array.prototype.every.call(r.sealed,(v,i)=>candidate.bytes[i]===v);}
 catch{return r.valid=false;}
}
// This is only the exact candidate bytes and held proof; not a normal host
// worker receipt, ordinary translation or a permission to paint/Save.
export function readReviewedSingletonNativeCarrier(candidate){
 if(!reviewedSingletonNativeCarrierCurrent(candidate))return null;
 return {bytes:candidate.bytes.slice(),binding:candidate.binding};
}
export async function prepareReviewedSingletonNativeCarrier(options={}){
 return prepareCarrier(options,false);
}
// Worker proves all five outline scales. This cannot be accepted or
// painted without the separate host default proof of the same bytes.
export async function prepareReviewedSingletonWorkerCarrier(options={}){
 return prepareCarrier(options,true);
}
async function prepareCarrier({input,source,open,createCanvas,signal,onStage,prepareDefaultFonts}={},workerOnly){
 source??=reviewedSingletonCarrierSource(input);
 const stage=s=>{try{onStage?.(s);}catch{}},single=reviewedSingletonCarrierInputCurrent(input,source),joint=!single&&reviewedSingletonJointCarrierInputCurrent(input,source),live=()=>!signal?.aborted&&(single?reviewedSingletonCarrierInputCurrent(input,source):joint&&reviewedSingletonJointCarrierInputCurrent(input,source));
 try{
  if(typeof open!=='function'||typeof createCanvas!=='function'||!workerOnly&&typeof prepareDefaultFonts!=='function'||!live())return null;
  const plan=single?input.plan:input,groups=single?[{ordinal:plan.members[0],target:input.target,lines:plan.lines,scopes:plan.scopes,style:input.style}]:input.groups;
  if(single&&(input.style.sourcePlanSHA!==plan.omitted.binding.sha||plan.members.length!==1||plan.protectedConflicts.length)||groups.some(g=>g.style.effectiveStyle!=='regular-sans-black'||g.style.completeGlyphIdentity!==false||g.style.paintAuthority!==false))return null;
  const pageNumber=plan.page,clean=plan.omitted.bytes,sourceSha=plan.edition,cleanSha=plan.omitted.binding.sha;
  if(await hash(source)!==sourceSha||await hash(clean)!==cleanSha||!live())return null;
  stage('target-fit');let c,flow;
  try{
   c=createCanvas(8,8);const ctx=c.getContext('2d');
   const rows=groups.map(g=>({ordinal:g.ordinal,target:g.target,lines:g.lines.map((l,i)=>({scope:g.scopes[i],placement:{x:l.x,y:l.y,size:l.h},ink:'#000000',traits:{bold:false,italic:false}}))}));
   flow=planReviewedRoleTargetFlow(rows,(text,size,traits)=>{
    if(traits.bold||traits.italic)return null;
    ctx.font=size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
    const m=ctx.measureText(text),carrier=[...text].reduce((n,ch)=>n+Math.round(ctx.measureText(ch).width/size*1000),0)*size/1000;
    return {width:m.width,left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent,carrier};
   });
  }finally{if(c)c.width=c.height=1;}
  if(!flow||groups.some(g=>flow.rows.filter(r=>r.ordinal===g.ordinal).map(r=>r.localized).join('')!==g.target)||!live())return null;
  stage('visible');const visible=await paintAppendOnlyNativeLogicalRoleCandidate({omissionPdf:clean,omissionSha:cleanSha,pageNumber,displayRotation:0,rows:flow.rows.map(r=>({...r,createCanvas})),signal});
  if(!visible||visible.rows.length!==flow.rows.length||!live())return null;
  stage('carrier');const visibleSHA=await hash(visible.visiblePdf);if(!live())return null;
  const final=await appendDisplayScopedPageCarriers({visiblePdf:visible.visiblePdf,visibleSha:visibleSHA,pageNumber,displayRotation:0,rows:visible.rows,signal});
  if(!final||!live())return null;
  stage('graph-visible');const visibleGraph=await proveNativeLogicalRoleCarrierPreservation({clean,cleanSha,candidate:visible.visiblePdf,selectedPage:pageNumber,current:live});
  if(!visibleGraph||visibleGraph.candidateSHA!==visibleSHA||!live())return null;
  stage('graph-carrier');const finalGraph=await proveNativeLogicalRoleCarrierPreservation({clean,cleanSha,candidate:final,selectedPage:pageNumber,current:live});
  if(!finalGraph||!live())return null;
  const finalSha=await hash(final),targetSHAs=await Promise.all(groups.map(g=>hash(new TextEncoder().encode(g.target))));
  if(finalGraph.candidateSHA!==finalSha||new Set([sourceSha,cleanSha,visibleSHA,finalSha]).size!==4||!live())return null;
  // Full independent role comparison one scale at a time, not reused
  // mutable pixels; legacy default/outline comparison remains mandatory.
  const proofs=[],frames=new WeakSet(),buffers=new WeakSet();
  for(const [mode,disableFontFace] of workerOnly?[['outline',true]]:[['default',false],['outline',true]]){
   for(const scale of scales){
    if(!live())return null;
    const prefix='independent-'+mode+'-'+String(scale).replace('.','-');
    const opener=data=>open(data,{disableFontFace,...(!disableFontFace?{fontExtraProperties:true}:{})});
    const read=async(data,role)=>{
     stage(prefix+'-'+role);
     const prep=disableFontFace?undefined:async page=>prepareDefaultFonts(page,reason=>stage(prefix+'-'+role+'-'+reason));
     const observed=await readReviewedSingletonPageAtScale(opener,data,pageNumber,createCanvas,signal,scale,s=>stage(prefix+'-'+role+'-'+s),prep);
     return live()?observed:null;
    };
    const a=await read(source,'original');if(!a)return null;
    const b=await read(clean,'clean');if(!b)return null;
    const v=await read(visible.visiblePdf,'visible');if(!v)return null;
    const f=await read(final,'carrier');if(!f)return null;
    stage(prefix+'-native');
    if(a.rotation!==0||[b,v,f].some(x=>x.rotation!==0||x.pages!==a.pages||!same(x.view,a.view))||!proveNativeLogicalRoleCarrierSequence(b,v,f,visible.rows,r=>stage(prefix+'-'+r)))return null;
    const all=[a,b,v,f].flatMap(r=>r.renders);if(all.length!==4||!independentNativeParagraphFrames(all))return null;
    for(const frame of all){if(frames.has(frame)||buffers.has(frame.pixels.buffer))return null;frames.add(frame);buffers.add(frame.pixels.buffer);}
    stage(prefix+'-pixels');const proof=proveReviewedSingletonRenderScale({original:all[0],clean:all[1],expected:all[2],candidate:all[3],scopes:flow.slots.map(s=>s.scope),used:flow.slots.map(s=>s.used),protectedSource:plan.protectedSource},scale,reason=>stage(prefix+'-pixel-'+reason));
    if(!proof||!live())return null;
    proofs.push({mode,scale,...proof});
   }
  }
  if(proofs.length!==(workerOnly?5:10)||await hash(final)!==finalSha||!live())return null;
  // Held until a separate normal host/Save proof has consumed the exact
  // candidate; no automatic learning, ordinary row put or export here.
  if(workerOnly)return {bytes:final,clean:clean.slice(),visible:visible.visiblePdf.slice(),binding:freeze({sourceSha,cleanSha,visibleSHA,finalSha,...(single?{targetSHA:targetSHAs[0],ordinal:groups[0].ordinal}:{targetSHAs,ordinals:groups.map(g=>g.ordinal)}),pageNumber,scopes:flow.slots.map(s=>s.scope.slice()),used:flow.slots.map(s=>s.used),proofs,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held-until-host-default'})};
  const candidate=freeze({bytes:final,binding:{sourceSha,cleanSha,visibleSHA,finalSha,...(single?{targetSHA:targetSHAs[0],ordinal:groups[0].ordinal}:{targetSHAs,ordinals:groups.map(g=>g.ordinal)}),pageNumber,scopes:flow.slots.map(s=>s.scope.slice()),used:flow.slots.map(s=>s.used),proofs,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held-until-host-save'}});
  candidates.set(candidate,{sealed:final.slice(),live,valid:true});return reviewedSingletonNativeCarrierCurrent(candidate)?candidate:null;
 }catch{return null;}
}

const hostProofs=new WeakMap(),hostDispatches=new WeakMap(),latestHostDispatches=new WeakMap(),consumedWorkerReceipts=new WeakSet();
export function beginReviewedSingletonHostDispatch(input,source,revision){
 try{
  const wire=prepareReviewedSingletonCarrierWire(input,source,revision);if(!wire)return null;
  const previous=latestHostDispatches.get(input),prior=previous&&hostDispatches.get(previous);
  if(prior&&revision<=prior.wire.nativeSingleton.revision)return null;
  const token=Object.freeze({wire,sourceOnly:true,paintAuthority:false});
  hostDispatches.set(token,{input,source,wire,used:false});latestHostDispatches.set(input,token);return token;
 }catch{return null;}
}
export function reviewedSingletonHostCurrent(result){
 const r=hostProofs.get(result);if(!r||!r.valid)return false;
 try{return r.valid=r.live();}catch{return r.valid=false;}
}
// The host independently makes expected target ink from its own current
// exact approved reading and font measurement, then checks the same worker
// clean/visible/final bytes at all five normal default-renderer scales.
// No worker proof alone grants this role.
export async function verifyReviewedSingletonHostCarrier({dispatch,input,source,receipt,open,createCanvas,signal,onStage}={}){
 const stage=s=>{try{onStage?.(s);}catch{}},single=reviewedSingletonCarrierInputCurrent(input,source),joint=!single&&reviewedSingletonJointCarrierInputCurrent(input,source),live=()=>!signal?.aborted&&latestHostDispatches.get(input)===dispatch&&(single?reviewedSingletonCarrierInputCurrent(input,source):joint&&reviewedSingletonJointCarrierInputCurrent(input,source));
 try{
  const bound=hostDispatches.get(dispatch);
  if(!bound||bound.used||bound.input!==input||bound.source!==source||!live()||typeof open!=='function'||typeof createCanvas!=='function'||!isNativeWorkerReceipt(receipt)||!receipt.nativeSingleton||!receipt.nativeSingletonIntent||typeof receipt.readSingletonLayers!=='function'||consumedWorkerReceipts.has(receipt))return null;
  const intent=prepareReviewedSingletonCarrierWire(input,source,bound.wire.nativeSingleton.revision),b=receipt.nativeSingleton;
  if(!intent||!same(intent,bound.wire)||!same(intent,receipt.nativeSingletonIntent)||b.physicalAcceptance!=='held-until-host-default'||b.paintAuthority!==false)return null;
  // One exact dispatch/receipt, consumed before any host renderer await;
  // a failed or stale proof cannot be replayed into another generation.
  bound.used=true;consumedWorkerReceipts.add(receipt);
  const plan=single?input.plan:input,groups=single?[{ordinal:plan.members[0],target:input.target,lines:plan.lines,scopes:plan.scopes}]:input.groups;
  const {clean,visible}=receipt.readSingletonLayers(),final=receipt.read(),pageNumber=plan.page;
  if(await hash(source)!==plan.edition||await hash(clean)!==plan.omitted.binding.sha||await hash(visible)!==b.visibleSHA||await hash(final)!==receipt.finalSha||!live())return null;
  stage('host-target-fit');let c,flow;
  try{
   c=createCanvas(8,8);const ctx=c.getContext('2d');
   flow=planReviewedRoleTargetFlow(groups.map(g=>({ordinal:g.ordinal,target:g.target,lines:g.lines.map((l,i)=>({scope:g.scopes[i],placement:{x:l.x,y:l.y,size:l.h},ink:'#000000',traits:{bold:false,italic:false}}))})),(text,size,traits)=>{
    if(traits.bold||traits.italic)return null;ctx.font=size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
    const m=ctx.measureText(text),carrier=[...text].reduce((n,ch)=>n+Math.round(ctx.measureText(ch).width/size*1000),0)*size/1000;
    return {width:m.width,left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent,carrier};
   });
  }finally{if(c)c.width=c.height=1;}
  if(!flow||!same(flow.slots.map(s=>s.scope),b.scopes)||!same(flow.slots.map(s=>s.used),b.used)||groups.some(g=>flow.rows.filter(r=>r.ordinal===g.ordinal).map(r=>r.localized).join('')!==g.target)||!live())return null;
  stage('host-expected-visible');
  const expected=await paintAppendOnlyNativeLogicalRoleCandidate({omissionPdf:plan.omitted.bytes,omissionSha:b.cleanSha,pageNumber,displayRotation:0,rows:flow.rows.map(r=>({...r,createCanvas})),signal});if(!expected||!live())return null;
  for(const [role,bytes,sha] of [['visible',visible,b.visibleSHA],['final',final,b.finalSha]]){
   stage('host-graph-'+role);
   const graph=await proveNativeLogicalRoleCarrierPreservation({clean:plan.omitted.bytes,cleanSha:b.cleanSha,candidate:bytes,selectedPage:pageNumber,current:live});
   if(!graph||graph.candidateSHA!==sha||!live())return null;
  }
  const proofs=[],seen=new WeakSet(),buffers=new WeakSet(),opener=data=>open(data,{disableFontFace:false,fontExtraProperties:true});
  for(const scale of scales){
   if(!live())return null;const prefix='host-default-'+String(scale).replace('.','-');
   const read=async(data,role)=>{stage(prefix+'-'+role);const result=await readReviewedSingletonPageAtScale(opener,data,pageNumber,createCanvas,signal,scale,s=>stage(prefix+'-'+role+'-'+s));return live()?result:null;};
   const a=await read(source,'original');if(!a)return null;const cl=await read(clean,'clean');if(!cl)return null;
   const e=await read(expected.visiblePdf,'expected');if(!e)return null;const v=await read(visible,'visible');if(!v)return null;const f=await read(final,'final');if(!f)return null;
   if(a.rotation!==0||[cl,e,v,f].some(x=>x.rotation!==0||x.pages!==a.pages||!same(x.view,a.view))||!proveNativeLogicalRoleCarrierSequence(cl,v,f,expected.rows,r=>stage(prefix+'-'+r)))return null;
   const all=[a,cl,e,v,f].flatMap(x=>x.renders);if(all.length!==5||!independentNativeParagraphFrames(all))return null;
   for(const frame of all){if(seen.has(frame)||buffers.has(frame.pixels.buffer))return null;seen.add(frame);buffers.add(frame.pixels.buffer);}
   // Worker visible cannot hide a different intermediate from the final.
   if(all[3].w!==all[4].w||all[3].h!==all[4].h||all[3].pixels.some((x,i)=>x!==all[4].pixels[i]))return null;
   const proof=proveReviewedSingletonRenderScale({original:all[0],clean:all[1],expected:all[2],candidate:all[4],scopes:b.scopes,used:b.used,protectedSource:plan.protectedSource},scale,r=>stage(prefix+'-pixel-'+r));if(!proof||!live())return null;
   proofs.push({mode:'default',scale,...proof});
  }
  if(proofs.length!==5||await hash(final)!==receipt.finalSha||!live())return null;
  const sealed=final.slice(),result=Object.freeze({binding:freeze({...b,hostProofs:proofs,physicalAcceptance:'host-default-proved'}),read:()=>sealed.slice(),rows:freeze(groups.flatMap(g=>g.scopes.map((scope,line)=>({ordinal:g.ordinal,line,scope:scope.slice(),translation:g.target}))))});
  hostProofs.set(result,{live,valid:true});return reviewedSingletonHostCurrent(result)?result:null;
 }catch{return null;}
}

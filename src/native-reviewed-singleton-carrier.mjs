// Candidate only. Exact reviewed committed reading, source omission and
// effective source style are prerequisites, not native placement permission.
// Existing strict uniform role and normal blue-SKU routes remain separate.
import {reviewedSingletonCarrierInputCurrent,reviewedSingletonCarrierSource,proveReviewedSingletonRenderScale,independentNativeParagraphFrames} from './native-paragraph-physical-runtime.mjs';
import {planReviewedRoleTargetFlow,proveNativeLogicalRoleCarrierSequence} from './native-logical-role-physical-candidate.mjs';
import {paintAppendOnlyNativeLogicalRoleCandidate,appendDisplayScopedPageCarriers} from './pdf-native-chinese-carrier.mjs';
import {proveNativeLogicalRoleCarrierPreservation} from './native-original-resource-preservation.mjs';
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
export async function prepareReviewedSingletonNativeCarrier({input,source,open,createCanvas,signal,onStage,prepareDefaultFonts}={}){
 source??=reviewedSingletonCarrierSource(input);
 const stage=s=>{try{onStage?.(s);}catch{}},live=()=>!signal?.aborted&&reviewedSingletonCarrierInputCurrent(input,source);
 try{
  if(typeof open!=='function'||typeof createCanvas!=='function'||typeof prepareDefaultFonts!=='function'||!live())return null;
  const {plan,style,target}=input;
  if(style.effectiveStyle!=='regular-sans-black'||style.completeGlyphIdentity!==false||style.paintAuthority!==false||style.sourcePlanSHA!==plan.omitted.binding.sha||plan.members.length!==1||plan.protectedConflicts.length)return null;
  const pageNumber=plan.page,clean=plan.omitted.bytes,sourceSha=plan.edition,cleanSha=plan.omitted.binding.sha;
  if(await hash(source)!==sourceSha||await hash(clean)!==cleanSha||!live())return null;
  stage('target-fit');let c,flow;
  try{
   c=createCanvas(8,8);const ctx=c.getContext('2d');
   const groups=[{ordinal:plan.members[0],target,lines:plan.lines.map((l,i)=>({scope:plan.scopes[i],placement:{x:l.x,y:l.y,size:l.h},ink:'#000000',traits:{bold:false,italic:false}}))}];
   flow=planReviewedRoleTargetFlow(groups,(text,size,traits)=>{
    if(traits.bold||traits.italic)return null;
    ctx.font=size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
    const m=ctx.measureText(text),carrier=[...text].reduce((n,ch)=>n+Math.round(ctx.measureText(ch).width/size*1000),0)*size/1000;
    return {width:m.width,left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent,carrier};
   });
  }finally{if(c)c.width=c.height=1;}
  if(!flow||flow.rows.map(r=>r.localized).join('')!==target||!live())return null;
  stage('visible');const visible=await paintAppendOnlyNativeLogicalRoleCandidate({omissionPdf:clean,omissionSha:cleanSha,pageNumber,displayRotation:0,rows:flow.rows.map(r=>({...r,createCanvas})),signal});
  if(!visible||visible.rows.length!==flow.rows.length||!live())return null;
  stage('carrier');const visibleSHA=await hash(visible.visiblePdf);if(!live())return null;
  const final=await appendDisplayScopedPageCarriers({visiblePdf:visible.visiblePdf,visibleSha:visibleSHA,pageNumber,displayRotation:0,rows:visible.rows,signal});
  if(!final||!live())return null;
  stage('graph-visible');const visibleGraph=await proveNativeLogicalRoleCarrierPreservation({clean,cleanSha,candidate:visible.visiblePdf,selectedPage:pageNumber,current:live});
  if(!visibleGraph||visibleGraph.candidateSHA!==visibleSHA||!live())return null;
  stage('graph-carrier');const finalGraph=await proveNativeLogicalRoleCarrierPreservation({clean,cleanSha,candidate:final,selectedPage:pageNumber,current:live});
  if(!finalGraph||!live())return null;
  const finalSha=await hash(final),targetSHA=await hash(new TextEncoder().encode(target));
  if(finalGraph.candidateSHA!==finalSha||new Set([sourceSha,cleanSha,visibleSHA,finalSha]).size!==4||!live())return null;
  // Full independent role comparison one scale at a time, not reused
  // mutable pixels; legacy default/outline comparison remains mandatory.
  const proofs=[],frames=new WeakSet(),buffers=new WeakSet();
  for(const [mode,disableFontFace] of [['default',false],['outline',true]]){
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
  if(proofs.length!==10||await hash(final)!==finalSha||!live())return null;
  // Held until a separate normal host/Save proof has consumed the exact
  // candidate; no automatic learning, ordinary row put or export here.
  const candidate=freeze({bytes:final,binding:{sourceSha,cleanSha,visibleSHA,finalSha,targetSHA,pageNumber,ordinal:plan.members[0],scopes:flow.slots.map(s=>s.scope.slice()),used:flow.slots.map(s=>s.used),proofs,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held-until-host-save'}});
  candidates.set(candidate,{sealed:final.slice(),live,valid:true});return reviewedSingletonNativeCarrierCurrent(candidate)?candidate:null;
 }catch{return null;}
}

// Hosted candidate only: one current exact reviewed role page. No app
// placement, Save or memory promotion. Ordinary workers retain their budgets.
import {readNativeLogicalRolePaintInputs,nativeLogicalRolePageOmissionCurrent} from './native-logical-role-page-omission.mjs';
import {proveBoundedNativeRoleCarrierPreservation} from './native-original-resource-preservation.mjs';
import {paintAppendOnlyNativeLogicalRoleCandidate,appendDisplayScopedPageCarriers,nativeDisplayPointAttempts} from './pdf-native-chinese-carrier.mjs';
import {proveNativeLogicalRoleSourceInkRenderScale,independentNativeParagraphFrames} from './native-paragraph-physical-runtime.mjs';
import {readPage,carrierOwner} from './pdf-native-display-replacement.mjs';
import {pdfWrapAtoms} from './layout-report.mjs';
import {printedEngineeringLiteralRanges} from './operation-bindings.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const box=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
// Fallback when a greedy maximum prefix strands a later whole atom or
// whitespace at the next source line. Preserve old successful plans. Search
// only the original ordered slots, existing 8pt attempts and exact atoms.
// A failed state is memoized; a deterministic measurement budget bounds
// malformed or unusually long inputs without a new rendering or inference.
function recoverReviewedRoleFlow(atoms,lines,measure){
 const failed=new Set();let remaining=24000;
 const fit=(text,size,l)=>{
  if(--remaining<0)throw Error('fit-search-budget');
  const {scope,placement:original,traits}=l,p={...original,x:original.x+.75},m=measure(text,size,traits);
  if(!m||![m.width,m.left,m.right,m.ascent,m.descent,m.carrier].every(Number.isFinite)||m.width<0||m.carrier<0)throw Error('fit-measurement');
  return p.x-m.left>=scope[0]+.5&&p.x+Math.max(m.width,m.right,m.carrier)<=scope[2]-.5&&p.y-m.descent>=scope[1]+.5&&p.y+m.ascent<=scope[3]-.5&&p.y-size*.2>=scope[1]&&p.y+size*.9<=scope[3];
 };
 function solve(slot,at){
  if(at===atoms.length)return Array(lines.length-slot).fill(null);
  if(slot===lines.length)return null;
  const key=slot+':'+at;if(failed.has(key))return null;
  const l=lines[slot],choices=new Map();
  // A later valid boundary must not require trimming an original space.
  // No splitting or synthesizing a protected atom, and no moving anchors.
  for(const size of nativeDisplayPointAttempts(l.placement.size,8)){
   let text='';
   for(let n=at;n<atoms.length;n++){
    text+=atoms[n];
    if(!fit(text,size,l))break;
    if(text.trim()!==text||!(/\p{Script=Han}/u.test(text))||n+1<atoms.length&&atoms[n+1].trimStart()!==atoms[n+1])continue;
    if(!choices.has(n+1))choices.set(n+1,{text,n:n+1,size});
   }
   if(choices.has(atoms.length))break;
  }
  for(const c of [...choices.values()].sort((a,b)=>b.n-a.n)){
   const tail=solve(slot+1,c.n);if(tail)return [c,...tail];
  }
  // An empty original line is legal in the existing physical contract;
  // no target may paint in its inherited scope.
  const tail=solve(slot+1,at);if(tail)return [null,...tail];
  failed.add(key);return null;
 }
 return solve(0,0);
}
// Complete reviewed target flow; line slices are only physical flow, never
// individual source/target associations. No expansion or reduction below 8pt.
export function planReviewedRoleTargetFlow(groups,measure){
 try{
  if(!Array.isArray(groups)||!groups.length||groups.length>4||typeof measure!=='function')return null;
  const slots=[],rows=[];
  for(const g of groups){
   if(typeof g.target!=='string'||!g.target.trim()||g.target.length>300||!Array.isArray(g.lines)||!g.lines.length||g.lines.length>4)return null;
   const atoms=pdfWrapAtoms(g.target);if(atoms.join('')!==g.target||!atoms.length)return null;
   let at=0;const slotStart=slots.length,rowStart=rows.length;
   for(const l of g.lines){
    const {scope,placement:original,traits}=l;
    const p=original&&{...original,x:original.x+.75};
    if(!box(scope)||![p?.x,p?.y,p?.size].every(Number.isFinite)||p.size<8||p.size>18||!/^#[0-9a-f]{6}$/u.test(l.ink??'')||Math.max(...[1,3,5].map(i=>parseInt(l.ink.slice(i,i+2),16)))>200||typeof traits?.bold!=='boolean'||typeof traits?.italic!=='boolean'||slots.some(s=>overlap(s.scope,scope)))return null;
    let chosen=null;
    if(at<atoms.length)for(const size of nativeDisplayPointAttempts(p.size,8)){
     let text='',n=at;
     while(n<atoms.length){const next=text+atoms[n];const m=measure(next,size,traits);
      if(!m||![m.width,m.left,m.right,m.ascent,m.descent,m.carrier].every(Number.isFinite)||m.width<0||m.carrier<0)return null;
      if(p.x-m.left<scope[0]+.5||p.x+Math.max(m.width,m.right,m.carrier)>scope[2]-.5||p.y-m.descent<scope[1]+.5||p.y+m.ascent>scope[3]-.5||p.y-size*.2<scope[1]||p.y+size*.9>scope[3])break;
      text=next;n++;
      if(text.trim()===text&&/\p{Script=Han}/u.test(text)&&(!chosen||n>chosen.n))chosen={text,n,size};
     }
     if(n===atoms.length&&chosen)break;
    }
    slots.push({scope:scope.slice(),used:!!chosen,ink:l.ink});
    if(chosen){rows.push({box:scope.slice(),localized:chosen.text,placement:{x:p.x,y:p.y,size:chosen.size},ink:l.ink,traits:{...traits},ordinal:g.ordinal});at=chosen.n;}
   }
   if(at!==atoms.length){
    const recovered=recoverReviewedRoleFlow(atoms,g.lines,measure);if(!recovered)return null;
    rows.length=rowStart;slots.length=slotStart;
    for(const [i,l] of g.lines.entries()){
     const c=recovered[i],{scope,placement:p,traits}=l;
     slots.push({scope:scope.slice(),used:!!c,ink:l.ink});
     if(c)rows.push({box:scope.slice(),localized:c.text,placement:{x:p.x+.75,y:p.y,size:c.size},ink:l.ink,traits:{...traits},ordinal:g.ordinal});
    }
   }
   if(rows.filter(r=>r.ordinal===g.ordinal).map(r=>r.localized).join('')!==g.target)return null;
  }
  return {rows,slots};
 }catch{return null;}
}
// Source-only planning for a native row with printed literal operators.
// An independently verified complete source/target, original operator ownership,
// actual styles, and exact pixel/graph witnesses are still required to paint.
// Retained literal operators stay untouched; no color or font approximation.
export function planRetainedNativeLiteralGroups({source,target,runs,placement,rightLimit,measure,neighborScopes=[]}={}){
 try{
  const normal=x=>x.normalize('NFC').replace(/\s/gu,''),literal=x=>/^(?:[•●]|\(\d+(?:[-–]\d+)?\)|[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20})$/u.test(x);
  if(typeof source!=='string'||typeof target!=='string'||source.length>300||target.length>300||!Array.isArray(runs)||runs.length<3||runs.length>24||runs.some((r,i)=>!r?.eligible||!box(r.bounds)||typeof r.text!=='string'||!r.text.trim()||!Number.isSafeInteger(r.i)||i&&r.i<=runs[i-1].i)||normal(runs.map(r=>r.text).join(''))!==normal(source)||typeof measure!=='function'||!Number.isFinite(rightLimit)||!Number.isFinite(placement?.y)||!Number.isFinite(placement?.size))return null;
  const protectedLiteralSequence=x=>[x.match(/\d+(?:[.,]\d+)*/gu)??[],x.match(/[®™]/gu)??[],printedEngineeringLiteralRanges(x).map(([a,b])=>normal(x.slice(a,b)))];
  if(!same(protectedLiteralSequence(source),protectedLiteralSequence(target)))return null;
  const retained=runs.filter(r=>literal(r.text.trim()));if(retained.length<2||!retained.some(r=>/^[A-Z]/u.test(r.text.trim())))return null;
  // Unique, exact printed anchors in source and target, ordered without
  // crossing any other literal. Standalone quantities and bullets remain native.
  let cursor=0,prior=0,editing=[],groups=[],ordered=[];
  const flush=end=>{
   if(!editing.length){if(target.slice(prior,end).trim())return false;return true;}
   const translated=target.slice(prior,end).trim();if(!translated||!/\p{Script=Han}/u.test(translated))return false;
   const q=editing.map(r=>r.bounds),scope=[Math.min(...q.map(v=>v[0])),Math.min(...q.map(v=>v[1])),Math.max(...q.map(v=>v[2])),Math.max(...q.map(v=>v[3]))];
   groups.push({ordinal:groups.length,sourceOperators:editing.map(r=>r.i),target:translated,scope});ordered.push(translated);editing=[];return true;
  };
  for(const r of runs){
   const a=r.text.trim();if(!literal(a)){editing.push(r);continue;}
   // Never align a substring of a different printed identifier.
   const at=target.indexOf(a,cursor);if(at<0||target.indexOf(a,at+a.length)>=0||target.indexOf(a)!==at||normal(source).split(normal(a)).length!==2||
      /[A-Z0-9]/u.test(a[0])&&(at>0&&/[A-Z0-9_-]/u.test(target[at-1])||/[A-Z0-9_-]/u.test(target[at+a.length]??'')))return null;
   if(!flush(at))return null;ordered.push(a);cursor=prior=at+a.length;
  }
  if(!flush(target.length)||!groups.length||normal(ordered.join(''))!==normal(target))return null;
  const protectedScopes=retained.map(r=>r.bounds.slice()),toFlow=g=>({ordinal:g.ordinal,target:g.target,lines:[{scope:g.scope,placement:{...placement,x:g.scope[0]},ink:'#000000',traits:{bold:false,italic:false}}]});
  // A single translated connector between two original printed SKU
  // owners may occupy the measured native inter-owner whitespace corridor.
  // Keep the original baseline and never exceed the source font size. Any
  // actual retained ink or nonwhite backing in it still vetoes physical proof.
  if(Array.isArray(neighborScopes)&&neighborScopes.length&&neighborScopes.every(box)){
   for(const g of groups){
    if(g.sourceOperators.length!==1||!/^\p{Script=Han}$/u.test(g.target))continue;
    const at=runs.findIndex(r=>r.i===g.sourceOperators[0]),a=runs[at-1],b=runs[at+1];
    if(!a||!b||!retained.includes(a)||!retained.includes(b)||!(/^[A-Z]/u.test(a.text.trim())&&/^[A-Z]/u.test(b.text.trim())))continue;
    const left=a.bounds[2]+.75,right=b.bounds[0]-.75;if(left>=g.scope[0]||right<=g.scope[2])continue;
    let bottom=g.scope[1],top=g.scope[3];
    const above=neighborScopes.filter(q=>q[0]<right&&q[2]>left&&q[1]>=top),below=neighborScopes.filter(q=>q[0]<right&&q[2]>left&&q[3]<=bottom);
    if(above.length)top=Math.max(top,Math.min(...above.map(q=>q[1]))-.5);
    if(below.length)bottom=Math.min(bottom,Math.max(...below.map(q=>q[3]))+.5);
    const expanded=[left,bottom,right,top];
    if(!neighborScopes.some(q=>overlap(q,expanded))&&box(expanded))g.scope=expanded;
   }
  }
  let flow=planReviewedRoleTargetFlow(groups.map(toFlow),measure),extension=0;
  if(!flow){
   // Only the last edited group at the end of the original row can request
   // a minimal measured right extension. The caller must prove this whole
   // extension is clean and that retained/current neighboring pixels survive.
   const last=groups.at(-1);if(last.sourceOperators.at(-1)!==runs.at(-1).i)return null;
   const m=measure(last.target,8,{bold:false,italic:false});if(!m||![m.width,m.right,m.carrier].every(Number.isFinite))return null;
   extension=Math.ceil(Math.max(0,last.scope[0]+.75+Math.max(m.width,m.right,m.carrier)+.5-last.scope[2])*4)/4;
   if(extension<=0||last.scope[2]+extension>rightLimit||neighborScopes.some(q=>overlap(q,[last.scope[2],last.scope[1],last.scope[2]+extension,last.scope[3]])))return null;
   last.scope[2]+=extension;flow=planReviewedRoleTargetFlow(groups.map(toFlow),measure);
  }
  if(!flow||groups.some(g=>protectedScopes.some(q=>overlap(q,g.scope))))return null;
  return {sourceOnly:true,paintAuthority:false,groups,retainedOperators:retained.map(r=>r.i),protectedScopes,extension,flow:{...flow,rows:flow.rows.map(r=>({...r,retainedNativeLiteral:true}))}};
 }catch{return null;}
}
// PDF.js may emit a distinct, physically measured whitespace item inside
// a Type3 carrier. Retain the real fragment, never synthesize a space or
// normalize a target, and prove the complete original prefix unchanged.
export function proveNativeLogicalRoleCarrierSequence(clean,visible,final,rows,onRefusal){
 const hold=reason=>{try{onRefusal?.(reason);}catch{}return false;};
 try{
  const bound=f=>Array.isArray(f?.items)&&Array.isArray(f.rawItems)&&f.rawItems.every(item=>Array.isArray(item)&&item.length===4&&typeof item[0]==='string'&&item[0].length>0)&&same(f.items,f.rawItems.filter(item=>item[0].trim()));
  if(![clean,visible,final].every(bound)||!Array.isArray(rows)||!rows.length||rows.length>24)return hold('native-shape');
  if(!same(clean.items,visible.items)||!same(clean.rawItems,visible.rawItems))return hold('visible-native-changed');
  if(!same(clean.rawItems,final.rawItems.slice(0,clean.rawItems.length)))return hold('original-native-changed');
  const additions=final.rawItems.slice(clean.rawItems.length);let at=0;
  for(const [i,row] of rows.entries()){
   const {localized,placement:p,measure}=row??{};
   if(typeof localized!=='string'||!localized.trim()||localized.length>96||typeof measure!=='function'||![p?.x,p?.y,p?.size].every(Number.isFinite)||p.size<8)return hold('carrier-row-shape');
   let text='',advance=0,first=null,last=null;
   while(at<additions.length&&text!==localized){
    const item=additions[at++];if(!Array.isArray(item)||item.length!==4)return hold('carrier-fragment-shape');
    const [part,tr,w,h]=item;
    if(typeof part!=='string'||!part.length||!localized.startsWith(text+part))return hold('carrier-text');
    if(!Array.isArray(tr)||tr.length!==6||!tr.every(Number.isFinite)||![w,h].every(Number.isFinite)||w<=0||
       [p.size,0,0,p.size,p.x+advance,p.y].some((n,j)=>Math.abs(tr[j]-n)>.08))return hold('carrier-fragment-position');
    const widths=Array.from(part,ch=>Math.round(measure(ch)*1000));
    if(widths.some(n=>!Number.isFinite(n)||n<110||n>1800))return hold('carrier-fragment-advance');
    const expected=widths.reduce((n,v)=>n+v,0)*p.size/1000;
    if(Math.abs(w-expected)>.08)return hold('carrier-fragment-advance');
    first??=item;last=item;text+=part;advance+=expected;
   }
   if(!first||text!==localized)return hold('carrier-text-incomplete');
   // Entire concatenated group must still have one and only one actual
   // candidate owner using the previous strict scope/transform verifier.
   const actualAdvance=last[1][4]+last[2]-first[1][4];
   if(Math.abs(actualAdvance-advance)>.16||carrierOwner([text,first[1],actualAdvance,first[3]],rows,0)!==i)return hold('carrier-owner');
  }
  if(at!==additions.length)return hold('carrier-extra');
  return true;
 }catch{return hold('carrier-exception');}
}
// The actual source omission must be branded. Both full-document graph
// preservation and native target transcript are checked independently of
// the visible painter. Any failure stays held, including unsupported fonts.
export async function prepareReviewedLogicalRolePhysicalCandidate({source,omission,open,OPS,createCanvas,signal,onStage,prepareDefaultFonts}={}){
 const stage=(s,detail)=>{try{onStage?.(s,detail);}catch{}},live=async()=>!signal?.aborted&&await nativeLogicalRolePageOmissionCurrent(omission,source);
 try{
  if(typeof createCanvas!=='function'||typeof open!=='function'||typeof prepareDefaultFonts!=='function'||!await live())return null;
  stage('source-style');
  const groups=await readNativeLogicalRolePaintInputs(omission,source,(b,extra={})=>open(b,{...extra,disableFontFace:true}),OPS);
  if(!groups||groups.some(g=>g.lines.some(l=>l.traits.italic))||!await live())return null;
  stage('target-fit');let measureCanvas;
  let plan;
  try{
   measureCanvas=createCanvas(8,8);const ctx=measureCanvas.getContext('2d');
   plan=planReviewedRoleTargetFlow(groups,(text,size,tr)=>{
    ctx.font=(tr.italic?'italic ':'')+(tr.bold?'bold ':'')+size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
    const m=ctx.measureText(text),carrier=[...text].reduce((n,ch)=>n+Math.round(ctx.measureText(ch).width/size*1000),0)*size/1000;
    return {width:m.width,left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent,carrier};
   });
  }finally{if(measureCanvas)measureCanvas.width=measureCanvas.height=1;}
  if(!plan||!await live())return null;
  // Each member independently excludes every protected region including the
  // other selected members. Intersection retains common protected content;
  // selected-member ownership and full exterior are checked separately.
  const protectedSource=groups[0].protectedSource.filter(q=>groups.every(g=>g.protectedSource.some(p=>same(p,q))));
  const pageNumber=omission.binding.pageNumber,clean=omission.bytes;
  stage('visible');
  const visible=await paintAppendOnlyNativeLogicalRoleCandidate({omissionPdf:clean,omissionSha:omission.binding.sha,pageNumber,displayRotation:0,rows:plan.rows.map(r=>({...r,createCanvas})),signal});
  if(!visible||visible.rows.length!==plan.rows.length||!await live())return null;
  stage('carrier');
  const final=await appendDisplayScopedPageCarriers({visiblePdf:visible.visiblePdf,visibleSha:await hash(visible.visiblePdf),pageNumber,displayRotation:0,rows:visible.rows,signal});
  if(!final||!await live())return null;
  stage('graph-visible');
  const beforeVisible=await proveBoundedNativeRoleCarrierPreservation({clean,cleanSha:omission.binding.sha,candidate:visible.visiblePdf,selectedPage:pageNumber,current:()=>!signal?.aborted,onRefusal:reason=>stage('graph-visible-'+reason)});
  if(!beforeVisible||!await live())return null;
  stage('graph-carrier');
  const beforeFinal=await proveBoundedNativeRoleCarrierPreservation({clean,cleanSha:omission.binding.sha,candidate:final,selectedPage:pageNumber,current:()=>!signal?.aborted,onRefusal:reason=>stage('graph-carrier-'+reason)});
  if(!beforeFinal||!await live())return null;
  const result=[],seenFrames=new WeakSet(),seenBuffers=new WeakSet();
  for(const [mode,disableFontFace] of [['default',false],['outline',true]]){
   stage('independent-'+mode);
   const opener=b=>open(b,{disableFontFace,...(!disableFontFace?{fontExtraProperties:true}:{})}),read=async(data,role)=>{
    const prep=disableFontFace?undefined:async page=>prepareDefaultFonts(page,reason=>stage('independent-'+mode+'-'+role+'-'+reason));
    const result=await readPage(opener,data,pageNumber,createCanvas,signal,false,true,s=>stage('independent-'+mode+'-'+role+'-'+s),prep);return result;
   };
   const a=await read(source,'original');if(!a)return null;
   const b=await read(clean,'clean');if(!b)return null;
   const v=await read(visible.visiblePdf,'visible');if(!v)return null;
   const f=await read(final,'carrier');if(!f)return null;
   if(!await live()){stage('independent-'+mode+'-source-current');return null;}
   if(a.rotation!==0||[b,v,f].some(x=>x.rotation!==0||x.pages!==a.pages||!same(x.view,a.view))){stage('independent-'+mode+'-page-geometry');return null;}
   if(!proveNativeLogicalRoleCarrierSequence(b,v,f,visible.rows,reason=>stage('independent-'+mode+'-'+reason)))return null;
   if(!independentNativeParagraphFrames([a,b,v,f].flatMap(x=>x.renders))){stage('independent-'+mode+'-frame-identity');return null;}
   for(const frame of [a,b,v,f].flatMap(x=>x.renders)){
    if(seenFrames.has(frame)||seenBuffers.has(frame.pixels.buffer)){stage('independent-'+mode+'-frame-alias');return null;}
    seenFrames.add(frame);seenBuffers.add(frame.pixels.buffer);
   }
   for(const [i,scale] of [1,1.5].entries()){
    const proof=proveNativeLogicalRoleSourceInkRenderScale({original:a.renders[i],clean:b.renders[i],expected:v.renders[i],candidate:f.renders[i],scopes:plan.slots.map(s=>s.scope),used:plan.slots.map(s=>s.used),protectedSource},plan.slots.map(s=>s.ink),(reason,detail)=>stage('independent-'+mode+'-pixel-'+scale+'-'+reason,detail));
    // Protected regions were independently disjoint in original geometry;
    // every pixel outside the selected exact scopes remains byte-identical.
    if(!proof)return null;result.push({mode,scale,...proof});
   }
  }
  if(!await live()||await hash(final)!==beforeFinal.candidateSHA)return null;
  return {bytes:final,binding:{sourceSha:omission.binding.sourceSha,pageNumber,ordinals:omission.binding.ordinals,sha:beforeFinal.candidateSHA,pixels:result,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held-until-host-save'}};
 }catch{return null;}
}

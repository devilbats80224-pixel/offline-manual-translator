import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {readMixedTrailingUrlPixelFailure} from './pdf-native-mixed-url-contract.mjs';
import {conditionScreen} from './whole-source-operational-screen.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
// Exact public source cohort, no raw source lines. This is a host request
// candidate only, not a worker receipt or permission to mark placement.
const mintedUrlIntents=new WeakSet();
const editions=new Map([
 ['5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630',[4,10]],
 ['fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f',[4,9]],
 ['9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784',[4,9]],
 ['cdbbb2b056c4b96c6743f881d3f8bfde0c1ede949a8d6f70f1948b507b293178',[4,13]],
 ['f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04',[4,9]],
 ['59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a',[4,9]],
 ['e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3',[4,11]],
 ['3b4c5d049ec50a503afe9a433796409d278b45cea4843f46334073a5c8fe1db4',[4,13]],
 ['288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3',[5]],
 ['dc6fb99874c296f7c1da9aec8709c98fc355fa925f63466d8fbe76a14b5aac7b',[4,9]],
 ['91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4',[4,9]],
 ['d91b449cd105527989b10349ce1ebc5486de0777a5581ad6c44d63d6eb163286',[4,11]],
 ['d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3',[4,13]]
]);
const prefixSource='a822d7bdbe4196a2021b219eb1f39c6f2d585607a81f0598116187cdd345e712',prefixTarget='759ec4e5285c7717a3a3f115e2b7905c7846a64085ddd7be90512f39fe6b7cd1';
const ordinarySource='4f47bbe8198b05880409b72ee6a9b26592d1b2380f286b2008b1622389a2587c',ordinaryTarget='1669f70de9a61a7ab136d86e381c818490a37670eefcdcf4a98257ecb32cd82a';
const boundedText=(s,max)=>typeof s==='string'&&s.length>0&&s.length<=max&&!!s.trim();
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const finite=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<16384;
const sha=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('');
const ownData=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return !!d&&Object.hasOwn(d,'value');};
const data=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const exactKeys=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value');});
const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const boxKeys=['x','y','w','h'];
function geometry(b){const v=boxKeys.map(k=>data(b,k));return v.every(finite)&&v[2]>0&&v[3]>0?v:null;}
// Semantic acceptance for the two actual source roles. These checks do not
// authorize painting, archive reuse or export. Bind the printed destination
// and numerical step to the source, not to an older Chinese string.
export function currentTrailingUrlReading(kind,source,target){
 if(typeof source!=='string'||typeof target!=='string'||!printedNumericInvariant(source,target).exact||!conditionScreen(source,target))return false;
 if(kind==='trailing-url-prefix'){
  const m=/^View “How to” instructional videos on (https?:\/\/[^\s]+)$/u.exec(source);if(!m||!target.trimEnd().endsWith(m[1]))return false;
  const prefix=target.trimEnd().slice(0,-m[1].length).trim();
  return /(?:教學|操作說明|指導|指南)/u.test(prefix)&&/(?:影片|視頻|視訊|錄影)/u.test(prefix)&&!/(?:不要|禁止|無需|不必|無須|勿|切勿|不可|不得)/u.test(prefix)&&/\p{Script=Han}/u.test(prefix);
 }
 if(kind==='display'){
  const n=/^Step\s+(\d+)\s*[:：]?$/iu.exec(source);if(!n)return false;
  const v=/^\s*(?:步驟\s*(\d+)|第\s*(\d+)\s*(?:步|個步驟))\s*[:：]?\s*$/u.exec(target);
  return !!v&&(v[1]??v[2])===n[1];
 }
 return false;
}
export function publicTrailingUrlRows(edition){
 const a=editions.get(edition);
 return a?Object.freeze(a.map((rowIndex,i)=>Object.freeze({rowIndex,kind:i?'display':'trailing-url-prefix',sourceSHA:i?ordinarySource:prefixSource,targetSHA:i?ordinaryTarget:prefixTarget}))):null;
}
// The exact installed default reading can still contain a superseded
// source-qualified lexical decision. Project that single owner for display
// before native hydration; the original archive receipt remains untouched.
export function projectEarlyTrailingUrlBody(edition,body){
 const role=publicTrailingUrlRows(edition)?.find(r=>r.kind==='trailing-url-prefix'),row=body?.[1];
 if(!role||!Array.isArray(body)||!Array.isArray(row?.lines)||!Array.isArray(row?.result)||row.lines.length!==row.result.length)return body;
 const matches=row.lines.flatMap((source,i)=>typeof source==='string'&&boundedSourceSHA256(source)===role.sourceSHA?[i]:[]);
 if(matches.length!==1)return body;
 const i=matches[0],source=row.lines[i],target=row.result[i];
 if(row.unresolved?.[i]||typeof target!=='string'||currentTrailingUrlReading(role.kind,source,target))return body;
 const next=projectRequiredTerminology(source,target);
 if(next===target||!currentTrailingUrlReading(role.kind,source,next))return body;
 const result=row.result.slice();result[i]=next;const output=body.slice();output[1]={...row,result};return output;
}
export function hasPublicTrailingUrlPage(edition,section){return editions.has(edition)&&data(section,'p')===2&&data(data(section,'view'),'rotation')===0;}
function graph(section){
 const units=data(section,'units'),view=data(section,'view'),p=data(section,'p'),rotation=data(view,'rotation'),viewBox=data(view,'viewBox');
 if(p!==2||rotation!==0||!dense(viewBox)||viewBox.length!==4||!viewBox.every(finite)||!dense(units)||units.length>1500)return null;
 const rows=[],boxRefs=[];
 for(const u of units){
  const text=data(u,'text'),orig=data(u,'orig'),tr=data(u,'tr'),boxes=data(u,'boxes');if(Object.hasOwn(u,'tr')&&!ownData(u,'tr')||typeof text!=='string'||text!==orig||tr!==undefined&&tr!==null&&typeof tr!=='string'||!dense(boxes)||boxes.length>24)return null;
  const values=boxes.map(b=>{const g=geometry(b);return g&&(!Object.hasOwn(b,'noOverlay')||ownData(b,'noOverlay'))?[...g,data(b,'noOverlay')===true]:null;});
  if(values.some(v=>!v))return null;
  rows.push([text,tr??null,values]);boxRefs.push(boxes);
 }
 return {units,view,viewBox,rows,boxRefs,unitRefs:units.slice(),innerRefs:boxRefs.map(a=>a.slice()),shape:JSON.stringify([p,rotation,viewBox.slice(),rows])};
}
export async function preparePublicTrailingUrlHostIntent({edition,section,sections,current=()=>true}={}){
 try{
  const known=publicTrailingUrlRows(edition);
  if(!known||!hasPublicTrailingUrlPage(edition,section)||!dense(sections)||sections[1]!==section)return null;
  const snapshot=graph(section),sectionRefs=sections.slice();if(!snapshot)return null;
  const live=()=>{
   try{if(!current()||!dense(sections)||sections.length!==sectionRefs.length||sections.some((s,i)=>s!==sectionRefs[i]))return false;
    const now=graph(section);
    return !!now&&now.units===snapshot.units&&now.view===snapshot.view&&now.viewBox===snapshot.viewBox&&now.shape===snapshot.shape&&
      now.unitRefs.every((u,i)=>u===snapshot.unitRefs[i])&&now.boxRefs.every((a,i)=>a===snapshot.boxRefs[i]&&now.innerRefs[i].every((b,j)=>b===snapshot.innerRefs[i][j]));
   }catch{return false;}
  };
  if(!live())return null;
  const rows=[],sourceIndexes=new Map();
  for(const [i,r] of snapshot.rows.entries()){
   if(!boundedText(r[0],240))continue;const key=boundedSourceSHA256(r[0]);
   if(known.some(k=>k.sourceSHA===key))sourceIndexes.set(key,sourceIndexes.has(key)?null:i);
  }
  for(const k of known){
   const rowIndex=sourceIndexes.get(k.sourceSHA),r=Number.isSafeInteger(rowIndex)&&snapshot.rows[rowIndex];
   if(!r||r[2].length!==1||r[2][0][4]||!boundedText(r[1],2048)||!live()||!currentTrailingUrlReading(k.kind,r[0],r[1]))return null;
   const targetSHA=await sha(r[1]);if(!live())return null;
   const [x,y,w,h]=r[2][0];rows.push(Object.freeze({...k,rowIndex,targetSHA,original:r[0],localized:r[1],current:r[1],boxes:Object.freeze([Object.freeze({x,y,w,h})])}));
  }
  const layoutSHA=await sha(snapshot.shape);if(!live())return null;
  const intent=Object.freeze({edition,pageNumber:2,displayRotation:0,layoutSHA,rows:Object.freeze(rows),current:live});mintedUrlIntents.add(intent);return intent;
 }catch{return null;}
}
// A different-page URL transaction may follow an independently verified fit
// candidate. This is ordering compatibility, not any authority to paint.
// Require the real private host intent, original edition and still-current
// graph; fabricated/same-page/expired intents remain incompatible.
export function disjointFitUrlCompatibility(edition,fitPage,urlIntent){
 if(urlIntent==null)return true;
 try{return Number.isSafeInteger(fitPage)&&fitPage>=1&&fitPage<=24&&mintedUrlIntents.has(urlIntent)&&urlIntent.edition===edition&&urlIntent.pageNumber!==fitPage&&urlIntent.current()===true;}catch{return false;}
}
// Wire admission checks only immutable reviewed row descriptors; the real
// worker independently validates source bytes, rows, and physical output.
export function exactPublicTrailingUrlWireRows(edition,rows){
 const expected=publicTrailingUrlRows(edition);
 return !!expected&&dense(rows)&&rows.length===expected.length&&rows.every((r,i)=>exactKeys(r,['kind','rowIndex','sourceSHA','targetSHA','original','localized','current','boxes'])&&['kind','sourceSHA'].every(k=>data(r,k)===expected[i][k])&&Number.isSafeInteger(data(r,'rowIndex'))&&data(r,'rowIndex')>=0&&data(r,'rowIndex')<1500&&rows.filter(q=>data(q,'rowIndex')===data(r,'rowIndex')).length===1&&hash(data(r,'targetSHA'))&&boundedText(data(r,'original'),240)&&boundedText(data(r,'localized'),2048)&&data(r,'current')===data(r,'localized')&&dense(data(r,'boxes'))&&data(r,'boxes').length===1&&exactKeys(data(r,'boxes')[0],boxKeys)&&!!geometry(data(r,'boxes')[0]));
}
export async function verifyPublicTrailingUrlWireText(edition,rows){
 if(!exactPublicTrailingUrlWireRows(edition,rows))return false;
 const snapshot=JSON.stringify(rows),refs=rows.slice(),live=()=>exactPublicTrailingUrlWireRows(edition,rows)&&rows.every((r,i)=>r===refs[i])&&JSON.stringify(rows)===snapshot;
 const fields=rows.map(r=>[r.kind,r.original,r.localized,r.sourceSHA,r.targetSHA]);
 for(const [kind,source,target,sourceSHA,targetSHA] of fields)if(await sha(source)!==sourceSHA||!live()||await sha(target)!==targetSHA||!live()||!currentTrailingUrlReading(kind,source,target))return false;
 return live();
}

// Candidate canvas custody, separate from original-vs-candidate prefix
// pixels. Recheck the entire original URL row and one-pixel halo after all
// ordinary direct-preview stamps; no copying or painting happens here.
export function protectPublicTrailingUrlCanvas(canvas,viewport,scope){
 try{
  if(!canvas||!Array.isArray(scope)||scope.length!==4||!scope.every(finite)||typeof viewport?.convertToViewportPoint!=='function')return null;
  const [l,b,r,t]=scope,points=[[l,b],[l,t],[r,b],[r,t]].map(p=>viewport.convertToViewportPoint(...p));
  const L=Math.max(0,Math.floor(Math.min(...points.map(p=>p[0])))-1),T=Math.max(0,Math.floor(Math.min(...points.map(p=>p[1])))-1),R=Math.min(canvas.width,Math.ceil(Math.max(...points.map(p=>p[0])))+1),B=Math.min(canvas.height,Math.ceil(Math.max(...points.map(p=>p[1])))+1);
  if(![L,T,R,B].every(Number.isSafeInteger)||R<=L||B<=T||(R-L)*(B-T)>200_000)return null;
  const ctx=canvas.getContext('2d'),before=ctx.getImageData(L,T,R-L,B-T).data.slice(),w=canvas.width,h=canvas.height;
  return ()=>{try{if(canvas.width!==w||canvas.height!==h)return false;const after=ctx.getImageData(L,T,R-L,B-T).data;return after.length===before.length&&before.every((v,i)=>v===after[i]);}catch{return false;}};
 }catch{return null;}
}

// Passive typed diagnostics only. No source strings, pixels or authority are
// exposed; this also keeps arbitrary worker/renderer text out of CI logs.
const urlStages=new Set(['intent-ready','intent-held','worker-dispatch','incompatible-owner','worker-held','worker-verified','scope-aborted','no-producer','source-size','unavailable']);
const urlHostStages=new Set(['direct-witness-held','protected-crop-held','post-stamp-witness-held','generic-stamp-overlap','host-composition-exception','direct-tiles-composed','direct-independent-composed']);
const urlWorkerStages=new Set(['request-admission','worker-reply-admission','worker-timeout','worker-request','source-page','source-layout-bind','url-wire-source','trailing-url-source','trailing-url-omission-raster','trailing-url-visible','trailing-url-carrier','trailing-url-reopen','trailing-url-pixel-proof','mixed-source-bind','mixed-joint-omission','mixed-original-clean','mixed-joint-visible','mixed-joint-carrier','mixed-independent-reopen','mixed-joint-transcript','mixed-joint-pixels','visible-source-font-probe','visible-fit-floor','visible-ink-boundary','visible-ink-density','visible-encoding']);
const count=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
export function publicTrailingUrlDiagnostic(value){
 try{
  if(!value||data(value,'page')!==2||!count(data(value,'expected'),2)||value.expected<1||!count(data(value,'intent'),value.expected)||typeof data(value,'enabled')!=='boolean'||!urlStages.has(data(value,'stage'))||!count(data(value,'placed'),value.expected)||typeof data(value,'fallback')!=='boolean')return null;
  const out={page:2,expected:value.expected,intent:value.intent,enabled:value.enabled,stage:value.stage,placed:value.placed,fallback:value.fallback};
  for(const k of ['typed','otherCandidates','verified'])if(count(data(value,k),k==='verified'?value.expected:1500))out[k]=data(value,k);
  if(typeof data(value,'priorSamePage')==='boolean')out.priorSamePage=data(value,'priorSamePage');
  if(urlWorkerStages.has(data(value,'workerStage')))out.workerStage=data(value,'workerStage');else if(data(value,'workerStage')!==undefined)out.workerStage='other-worker-held';
  if(urlHostStages.has(data(value,'host')))out.host=data(value,'host');
  if(out.expected>1&&out.workerStage==='mixed-joint-pixels'){const pixel=readMixedTrailingUrlPixelFailure(data(value,'workerPixel'),out.expected);if(pixel)out.workerPixel=pixel;}
  const tile=readTrailingUrlHostTileDiagnostic(data(value,'hostTile'),out.expected);if(tile)out.hostTile=tile;
  return out;
 }catch{return null;}
}

// Exact URL host recovery at the actual preview viewport. The original
// default-rendered canvas stays untouched. The paired alpha render proves
// the candidate outside the worker scopes, and any default-render drift
// outside must be exactly explained by the independently measured ORIGINAL
// alpha raster at that same pixel, never by a channel tolerance or blending.
// Only complete owned candidate tiles are copied onto the default original.
const hostTileReasons=new Set(['shape','geometry','source-stale','alpha-exterior','foreign-exterior','default-witness-not-explained','row-ink','composite-drift','composed']);
export function readTrailingUrlHostTileDiagnostic(value,expected){
 try{
  if(!exactKeys(value,['reason','rows','defaultOutside','alphaOutside','foreignOutside','defaultChanged','alphaChanged'])||!hostTileReasons.has(value.reason)||!Number.isSafeInteger(expected)||expected<1||expected>2||value.rows!==expected||!['defaultOutside','alphaOutside','foreignOutside'].every(k=>count(value[k],2_000_000))||!['defaultChanged','alphaChanged'].every(k=>dense(value[k])&&value[k].length===expected&&value[k].every(n=>count(n,2_000_000))))return null;
  if(value.foreignOutside>value.defaultOutside)return null;
  if(value.reason==='composed'&&(value.defaultOutside===0||value.alphaOutside||value.foreignOutside||value.defaultChanged.some(n=>n<20)||value.alphaChanged.some(n=>n<20))||value.reason==='alpha-exterior'&&!value.alphaOutside||value.reason==='foreign-exterior'&&!value.foreignOutside||value.reason==='default-witness-not-explained'&&value.defaultOutside!==0||value.reason==='row-ink'&&value.defaultChanged.every(n=>n>=20)&&value.alphaChanged.every(n=>n>=20))return null;
  return {reason:value.reason,rows:expected,defaultOutside:value.defaultOutside,alphaOutside:value.alphaOutside,foreignOutside:value.foreignOutside,defaultChanged:value.defaultChanged.slice(),alphaChanged:value.alphaChanged.slice()};
 }catch{return null;}
}
export function composeTrailingUrlDefaultTiles({before,after,alphaBefore,alphaAfter,scopes,protectedScopes,urlX,viewport,current=()=>true,onDiagnostic}={}){
 const n=Array.isArray(scopes)?scopes.length:0,defaultChanged=Array.from({length:n<=2?n:0},()=>0),alphaChanged=defaultChanged.slice();
 let defaultOutside=0,alphaOutside=0,foreignOutside=0;
 const report=reason=>{try{const d=readTrailingUrlHostTileDiagnostic({reason,rows:n,defaultOutside,alphaOutside,foreignOutside,defaultChanged,alphaChanged},n);if(d)onDiagnostic?.(d);}catch{}return null;};
 try{
  if(!current())return report('source-stale');
  const canvases=[before,after,alphaBefore,alphaAfter],w=before?.width,h=before?.height;
  if(n<1||n>2||!dense(scopes)||!dense(protectedScopes)||protectedScopes.length!==n||new Set(canvases).size!==4||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>2_000_000||canvases.some(c=>!c||c.width!==w||c.height!==h)||!finite(urlX)||!viewport||w!==Math.ceil(viewport.width)||h!==Math.ceil(viewport.height)||!dense(viewport.transform)||viewport.transform.length!==6||!viewport.transform.every(finite)||!finite(viewport.scale)||viewport.scale<=0)return report('shape');
  const [a,b,c,d,x,y]=viewport.transform;
  if(a!==viewport.scale||d!==-viewport.scale||b!==0||c!==0||typeof viewport.convertToViewportPoint!=='function')return report('geometry');
  const rect=q=>{
   if(!dense(q)||q.length!==4||!q.every(finite)||q[0]>=q[2]||q[1]>=q[3])return null;
   const [l,bot,r,t]=q,expected=(X,Y)=>[x+a*X,y+d*Y];
   for(const pt of [[l,bot],[l,t],[r,bot],[r,t]]){const measured=viewport.convertToViewportPoint(...pt),want=expected(...pt);if(!dense(measured)||measured.length!==2||measured.some((v,i)=>!finite(v)||Math.abs(v-want[i])>1e-8))return null;}
   const z=[Math.floor(x+a*l),Math.floor(y+d*t),Math.ceil(x+a*r),Math.ceil(y+d*bot)];
   return z[0]>=0&&z[1]>=0&&z[2]<=w&&z[3]<=h&&z[0]<z[2]&&z[1]<z[3]?z:null;
  };
  const ranges=scopes.map(rect),protectedRanges=protectedScopes.map(rect),overlap=(r,s)=>r[0]<s[2]&&r[2]>s[0]&&r[1]<s[3]&&r[3]>s[1],halo=r=>[r[0]-1,r[1]-1,r[2]+1,r[3]+1];
  if([...ranges,...protectedRanges].some(r=>!r)||scopes[0][2]>=urlX||urlX>=protectedScopes[0][2]||ranges[0][2]>=Math.floor(x+a*urlX)||protectedScopes[0][0]!==scopes[0][0]||protectedScopes[0][1]!==scopes[0][1]||protectedScopes[0][3]!==scopes[0][3]||protectedScopes[0][2]<=scopes[0][2]||scopes.slice(1).some((r,i)=>r.some((v,j)=>v!==protectedScopes[i+1][j]))||protectedRanges.some((r,i)=>protectedRanges.some((s,j)=>i!==j&&overlap(halo(r),halo(s)))))return report('geometry');
  const ctx=canvases.map(c=>c.getContext('2d',{willReadFrequently:true}));
  if(new Set(ctx).size!==4||ctx.some(v=>!v))return report('shape');const attrs=ctx.map(v=>v.getContextAttributes?.());
  if(attrs.some(v=>!v||v.colorSpace!=='srgb'||typeof v.alpha!=='boolean')||attrs[0].alpha!==attrs[1].alpha||attrs.slice(2).some(v=>!v.alpha))return report('shape');
  const images=ctx.map(c=>c.getImageData(0,0,w,h)),pixels=images.map(i=>i.data);
  if(pixels.some(p=>!(p instanceof Uint8ClampedArray)||p.length!==w*h*4))return report('shape');
  const [base,defaultResult,alphaOriginal,alphaCandidate]=pixels;
  const same=(u,v,k)=>u[k]===v[k]&&u[k+1]===v[k+1]&&u[k+2]===v[k+2]&&u[k+3]===v[k+3];
  const ownerOf=(X,Y)=>ranges.findIndex(([l,t,r,b])=>X>=l&&X<r&&Y>=t&&Y<b);
  for(let k=0;k<base.length;k+=4){
   if(pixels.some(p=>p[k+3]!==255))return report('shape');
   const owner=ownerOf(k/4%w,Math.floor(k/4/w)),def=!same(base,defaultResult,k),alpha=!same(alphaOriginal,alphaCandidate,k);
   if(owner>=0){if(def)defaultChanged[owner]++;if(alpha)alphaChanged[owner]++;continue;}
   if(alpha)alphaOutside++;
   if(def){defaultOutside++;if(!same(defaultResult,alphaOriginal,k))foreignOutside++;}
  }
  if(alphaOutside)return report('alpha-exterior');if(foreignOutside)return report('foreign-exterior');if(defaultOutside===0)return report('default-witness-not-explained');
  if(defaultChanged.some(v=>v<20)||alphaChanged.some(v=>v<20))return report('row-ink');
  // Build a private complete ImageData, never a sequence of writes to the
  // actual candidate. No callbacks receive this buffer. Verify every byte
  // and source custody, including the final live check AFTER diagnostics.
  if(!current())return report('source-stale');
  const detached=ctx[1].createImageData(w,h),composed=detached?.data;
  if(!(composed instanceof Uint8ClampedArray)||composed.length!==base.length||detached.width!==w||detached.height!==h||pixels.some(p=>p.buffer===composed.buffer))return report('shape');
  composed.set(base);
  for(const [l,t,r,b] of ranges)for(let Y=t;Y<b;Y++){
   const start=(Y*w+l)*4,end=(Y*w+r)*4;composed.set(alphaCandidate.subarray(start,end),start);
  }
  for(let k=0;k<base.length;k+=4)if(!same(composed,ownerOf(k/4%w,Math.floor(k/4/w))>=0?alphaCandidate:base,k))return report('composite-drift');
  report('composed');
  if(!current())return report('source-stale');
  const originalNow=ctx[0].getImageData(0,0,w,h).data,candidateNow=ctx[1].getImageData(0,0,w,h).data;
  if(originalNow.length!==base.length||candidateNow.length!==base.length)return report('composite-drift');
  for(let k=0;k<base.length;k+=4)if(!same(originalNow,base,k)||!same(candidateNow,defaultResult,k))return report('composite-drift');
  // One synchronous publication only. There is no callback, await, or
  // intermediate candidate mutation between the final live check and commit.
  ctx[1].putImageData(detached,0,0);
  const actual=ctx[1].getImageData(0,0,w,h).data;
  if(actual.length!==composed.length)return null;
  for(let k=0;k<actual.length;k+=4)if(!same(actual,composed,k))return null;
  return {ranges,sourceOnly:true,paintAuthority:false};
 }catch{return report('shape');}
}

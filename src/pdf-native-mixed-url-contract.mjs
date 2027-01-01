// Pure joint worker contract, not an admission or a worker reply token.
// A caller still needs independently source-bound raw omission, exact
// rendered frames and the existing authenticated worker + host live guards.
// No runtime import, paint, memory or authority is granted by this module.
const finite=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<16384;
const dense=(a,n)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length===n&&Reflect.ownKeys(a).length===n+1&&Array.from({length:n},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const box=b=>dense(b,4)&&b.every(finite)&&b[0]<b[2]&&b[1]<b[3];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const overlap=(a,b)=>Math.max(a[0],b[0])<Math.min(a[2],b[2])&&Math.max(a[1],b[1])<Math.min(a[3],b[3]);
const inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];
const txt=s=>typeof s==='string'&&s.length>0&&s.length<=300;
const dataKeys=(o,keys)=>{
 if(!o||Object.getPrototypeOf(o)!==Object.prototype||Reflect.ownKeys(o).length!==keys.length)return false;
 return keys.every(k=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value');});
};
const rowKeys=['kind','rowIndex','nativeIndex','original','target','scope','sourceSHA','targetSHA','carrier'];
const prefixKeys=['protectedScope','url','urlX','urlEnd','prefixTarget'];
function rowsContract(rows){
 if(!Array.isArray(rows)||!dense(rows,rows.length)||rows.length<2||rows.length>192)return false;
 const indexes=new Set();let prefixes=0;
 for(const r of rows){
  const d=r&&Object.getOwnPropertyDescriptor(r,'kind');
  if(!d||!Object.hasOwn(d,'value')||!['trailing-url-prefix','display'].includes(d.value)||
     !dataKeys(r,d.value==='trailing-url-prefix'?[...rowKeys,...prefixKeys]:rowKeys))return false;
  if(d.value==='trailing-url-prefix')prefixes++;
  if(!Number.isSafeInteger(r.nativeIndex)||r.nativeIndex<0||r.nativeIndex>1499||!itemOK(r.carrier)||!hash(r.sourceSHA)||!hash(r.targetSHA)||!Number.isSafeInteger(r.rowIndex)||r.rowIndex<0||r.rowIndex>249||indexes.has(r.rowIndex)||!box(r.scope)||!txt(r.original)||!txt(r.target)||r.original===r.target||!/[\p{Script=Han}]/u.test(r.target))return false;
  indexes.add(r.rowIndex);
  if(r.kind==='trailing-url-prefix'){
   if(!box(r.protectedScope)||!inside(r.scope,r.protectedScope)||r.protectedScope[0]!==r.scope[0]||r.protectedScope[1]!==r.scope[1]||r.protectedScope[3]!==r.scope[3]||
      !finite(r.urlX)||!finite(r.urlEnd)||r.scope[2]>=r.urlX||r.urlEnd!==r.protectedScope[2]||r.urlEnd<=r.urlX||
      !txt(r.url)||!/^https?:\/\/[^\s]+$/u.test(r.url)||!r.original.endsWith(r.url)||!r.target.endsWith(r.url)||
      r.original.indexOf(r.url)!==r.original.lastIndexOf(r.url)||r.target.indexOf(r.url)!==r.target.lastIndexOf(r.url)||
      !txt(r.prefixTarget)||r.prefixTarget!==r.target.slice(0,-r.url.length).trimEnd())return false;
  }else if(r.kind!=='display'||r.protectedScope!==undefined||r.url!==undefined||r.urlX!==undefined||r.urlEnd!==undefined||r.prefixTarget!==undefined)return false;
 }
 // No ordinary edit can overlap the full retained URL row, not just the
 // prefix mask. Rounded pixel overlap is checked again at both scales.
 return prefixes===1&&rows.every((r,i)=>rows.every((s,j)=>i===j||!overlap(r.protectedScope??r.scope,s.protectedScope??s.scope)));
}
function rect(origin,scale,b){
 const [l,bot,r,t]=b;
 return [Math.floor(origin[0]+l*scale),Math.floor(origin[1]-t*scale),Math.ceil(origin[0]+r*scale),Math.ceil(origin[1]-bot*scale)];
}
const hit=(r,x,y)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3];
const white=(p,k)=>p[k]===255&&p[k+1]===255&&p[k+2]===255&&p[k+3]===255;
const neutral=(p,k)=>p[k+3]===255&&Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])<=2;
const strong=(p,k)=>Math.max(p[k],p[k+1],p[k+2])<=35;
const changed=(a,b,k)=>[0,1,2,3].some(j=>a[k+j]!==b[k+j]);
const earlyReasons=new Set(['rows-shape','scales-shape','proof-exception']);
const frameReasons=new Set(['frame-shape','affine-origin','affine-geometry','scope-bounds','url-gap','halo-overlap','scope-owner-overlap']);
const physicalReasons=new Map([['visible-final-change','visibleFinalChanged'],['clean-not-white','nonWhiteClean'],['original-not-neutral','nonNeutralOriginal'],['visible-not-neutral','nonNeutralVisible'],['exterior-change','exteriorChanged'],['ink-count',null]]);
const counterKeys=['visibleFinalChanged','nonWhiteClean','nonNeutralOriginal','nonNeutralVisible','exteriorChanged'];
const countKeys=['removed','written','finalDelta','darkRemoved','darkWritten'];
const validCount=n=>Number.isSafeInteger(n)&&n>=0&&n<=2_000_000;
// No raw pixels, source text, or coordinates are transported. Counts are
// passive diagnostics only and never authorize a failed candidate. A mixed
// request's cardinality and the reason-specific measurement shape must agree.
export function readMixedTrailingUrlPixelFailure(value,expectedRows){
 try{
  if(expectedRows!==undefined&&(!Number.isSafeInteger(expectedRows)||expectedRows<2||expectedRows>192))return null;
  if(!dataKeys(value,['reason','scale','rows','counts','delta'])||!Number.isSafeInteger(value.rows)||value.rows<0||value.rows>192)return null;
  const minimal=()=>({reason:value.reason,scale:value.scale,rows:value.rows,counts:null,delta:null});
  if(earlyReasons.has(value.reason))return value.rows===0&&value.scale===null&&value.counts===null&&value.delta===null?minimal():null;
  if(value.rows<2||expectedRows!==undefined&&value.rows!==expectedRows)return null;
  if(value.reason==='live-stale')return value.scale===null&&value.counts===null&&value.delta===null?minimal():null;
  if(![1,1.5].includes(value.scale))return null;
  if(frameReasons.has(value.reason))return value.counts===null&&value.delta===null?minimal():null;
  if(!physicalReasons.has(value.reason)||!dataKeys(value.counts,counterKeys)||!counterKeys.every(k=>validCount(value.counts[k]))||!dataKeys(value.delta,countKeys)||!countKeys.every(k=>dense(value.delta[k],value.rows)&&value.delta[k].every(validCount)))return null;
  const key=physicalReasons.get(value.reason);
  if(key?value.counts[key]<1:counterKeys.some(k=>value.counts[k]!==0)||!value.delta.removed.some(n=>n<20)&&!value.delta.written.some(n=>n<20)&&!value.delta.finalDelta.some(n=>n<20)&&!value.delta.darkRemoved.some(n=>n<8)&&!value.delta.darkWritten.some(n=>n===0))return null;
  if(value.delta.darkRemoved.some((n,i)=>n>value.delta.removed[i])||value.delta.darkWritten.some((n,i)=>n>value.delta.written[i]))return null;
  return {reason:value.reason,scale:value.scale,rows:value.rows,counts:Object.fromEntries(counterKeys.map(k=>[k,value.counts[k]])),delta:Object.fromEntries(countKeys.map(k=>[k,value.delta[k].slice()]))};
 }catch{return null;}
}
function scaleProof(frames,rows,scale,report){
 const reject=(reason,counts=null,delta=null)=>{report({reason,scale,rows:rows.length,counts,delta});return null;};
 const [a,c,v,f]=frames;
 if(frames.some(x=>!x||!Number.isSafeInteger(x.w)||!Number.isSafeInteger(x.h)||x.w<1||x.h<1||!Number.isSafeInteger(x.w*x.h*4)||
   !(x.pixels instanceof Uint8Array||x.pixels instanceof Uint8ClampedArray)||x.pixels.length!==x.w*x.h*4||typeof x.point!=='function'||x.w!==a.w||x.h!==a.h))return reject('frame-shape');
 // Every scope corner and retained URL coordinate must match the
 // exact upright affine transform; agreement between nonlinear callbacks
 // is insufficient. Derive all raster rectangles from that transform.
 const origin=a.point(0,0),dx=a.point(1,0),dy=a.point(0,1);
 if(![origin,dx,dy].every(p=>dense(p,2)&&p.every(Number.isFinite)))return reject('affine-origin');
 const expected=(x,y)=>[origin[0]+scale*x,origin[1]-scale*y];
 const affine=(f,xy)=>{const q=f.point(...xy),e=expected(...xy);return dense(q,2)&&q.every((v,i)=>Number.isFinite(v)&&Math.abs(v-e[i])<=1e-8);};
 const corners=b=>[[b[0],b[1]],[b[0],b[3]],[b[2],b[1]],[b[2],b[3]]];
 const prefix=rows.findIndex(r=>r.kind==='trailing-url-prefix'),p=rows[prefix];
 const checks=[[0,0],[1,0],[0,1],...rows.flatMap(r=>[...corners(r.scope),...corners(r.protectedScope??r.scope)]),
  [p.urlX,p.scope[1]],[p.urlX,p.scope[3]],[p.urlEnd,p.scope[1]],[p.urlEnd,p.scope[3]]];
 if(!frames.every(f=>checks.every(xy=>affine(f,xy))))return reject('affine-geometry');
 const masks=rows.map(r=>rect(origin,scale,r.scope)),protectedMasks=rows.map(r=>rect(origin,scale,r.protectedScope??r.scope));
 if([...masks,...protectedMasks].some(r=>!box(r)||r[0]<0||r[1]<0||r[2]>a.w||r[3]>a.h))return reject('scope-bounds');
 const urlPixel=expected(p.urlX,p.scope[1])[0];
 if(!Number.isFinite(urlPixel)||masks[prefix][2]>=Math.floor(urlPixel))return reject('url-gap');
 const halo=r=>[r[0]-1,r[1]-1,r[2]+1,r[3]+1];
 if(protectedMasks.some((r,i)=>protectedMasks.some((s,j)=>i!==j&&overlap(halo(r),halo(s)))))return reject('halo-overlap');
 const removed=rows.map(()=>0),written=rows.map(()=>0),finalDelta=rows.map(()=>0);
 const darkRemoved=rows.map(()=>0),darkWritten=rows.map(()=>0);
 const counts={visibleFinalChanged:0,nonWhiteClean:0,nonNeutralOriginal:0,nonNeutralVisible:0,exteriorChanged:0};
 const delta={removed,written,finalDelta,darkRemoved,darkWritten};let first=null;
 const held=(reason,key)=>{first??=reason;counts[key]++;};
 // Joint exterior proof: every changed pixel belongs to exactly one
 // selected scope, never a retained URL or another protected row.
 for(let k=0;k<a.pixels.length;k+=4){
  const x=k/4%a.w,y=Math.floor(k/4/a.w),omit=changed(a.pixels,c.pixels,k),write=changed(c.pixels,v.pixels,k),fin=changed(a.pixels,f.pixels,k);
  if(changed(v.pixels,f.pixels,k))held('visible-final-change','visibleFinalChanged');
  // Explicitly narrow all rows to independently clean white backing
  // and neutral opaque black ink. Other ordinary styles stay held.
  let owner=-1;
  for(let i=0;i<masks.length;i++)if(hit(masks[i],x,y)){if(owner!==-1)return reject('scope-owner-overlap');owner=i;}
  if(owner>=0){
   if(!white(c.pixels,k))held('clean-not-white','nonWhiteClean');
   if(omit){if(!neutral(a.pixels,k))held('original-not-neutral','nonNeutralOriginal');if(strong(a.pixels,k))darkRemoved[owner]++;}
   if(write){if(!neutral(v.pixels,k))held('visible-not-neutral','nonNeutralVisible');if(strong(v.pixels,k))darkWritten[owner]++;}
  }
  if(!omit&&!write&&!fin)continue;
  if(owner<0){held('exterior-change','exteriorChanged');continue;}
  if(omit)removed[owner]++;if(write)written[owner]++;if(fin)finalDelta[owner]++;
 }
 if(first)return reject(first,counts,delta);
 if(darkRemoved.some(n=>n<8)||darkWritten.some(n=>!n)||[removed,written,finalDelta].some(a=>a.some(x=>x<20)))return reject('ink-count',counts,delta);
 return {scale,removed,written,finalDelta};
}
// Frames must be the original, single joint omission, single visible painter
// output and single independently reopened final CJK-carrier output.
export function proveMixedTrailingUrlPixels({rows,scales}={},onFailure){
 const report=value=>{try{const typed=readMixedTrailingUrlPixelFailure(value);if(typed)onFailure?.(typed);}catch{}};
 const reject=reason=>{report({reason,scale:null,rows:0,counts:null,delta:null});return null;};
 try{
  if(!rowsContract(rows))return reject('rows-shape');if(!dense(scales,2))return reject('scales-shape');
  const proofs=[];
  for(const [i,s] of scales.entries()){
   if(s?.scale!==[1,1.5][i])return reject('scales-shape');
   const proof=scaleProof([s.original,s.clean,s.visible,s.final],rows,s.scale,report);if(!proof)return null;proofs.push(proof);
  }
  return {proofs,sourceOnly:true,hostAdmitted:false,paintAuthority:false};
 }catch{return reject('proof-exception');}
}
export function mixedTrailingUrlScopeContract(rows){try{return rowsContract(rows);}catch{return false;}}

// The exact searchable native transcript must be drawn from the independent
// original / omitted / visible / reopened pages. This intentionally admits
// only one uniquely bound ordinary native item per row; typed projected,
// multi-glyph and privileged special owners need their own joint proof.
const itemOK=i=>dense(i,5)&&txt(i[0])&&i[1]==='ltr'&&dense(i[2],6)&&i[2].every(finite)&&finite(i[3])&&i[3]>0&&finite(i[4])&&i[4]>0;
const close=(a,b)=>Math.abs(a-b)<.05;
export function verifyMixedTrailingUrlTranscript({rows,before,clean,visible,final}={}){
 try{
  if(!rowsContract(rows)||![before,clean,visible,final].every(a=>Array.isArray(a)&&a.length<=1500&&dense(a,a.length)&&a.every(itemOK)))return false;
  const selected=new Map(),carriers=[];
  for(const r of rows){
   const ix=r.nativeIndex;
   if(!Number.isSafeInteger(ix)||ix<0||ix>=before.length||selected.has(ix)||before[ix][0]!==r.original||before.filter(i=>i[0]===r.original).length!==1)return false;
   const item=before[ix],tr=item[2];
   if(tr[1]!==0||tr[2]!==0||tr[0]<=0||tr[3]<=0)return false;
   const expect=r.kind==='trailing-url-prefix'?r.prefixTarget:r.target;
   const k=r.carrier;
   if(!itemOK(k)||k[0]!==expect||k[2][1]!==0||k[2][2]!==0||k[2][0]<8||k[2][3]<8||
     !inside([k[2][4],k[2][5]-k[4]*.2,k[2][4]+k[3],k[2][5]+k[4]*.9],r.scope))return false;
   carriers.push(k);
   if(r.kind==='trailing-url-prefix'){
    if(!close(tr[4],r.protectedScope[0])||!close(tr[4]+item[3],r.urlEnd)||before.some(i=>i!==item&&i[0]===r.url))return false;
    const url=[r.url,item[1],[...tr.slice(0,4),r.urlX,tr[5]],r.urlEnd-r.urlX,item[4]];
    selected.set(ix,url);
   }else{
    if(!inside([tr[4],tr[5]-item[4]*.22,tr[4]+item[3],tr[5]+item[4]*.88],r.scope))return false;
    selected.set(ix,null);
   }
  }
  const expected=before.flatMap((item,i)=>selected.has(i)?selected.get(i)?[selected.get(i)]:[]:[item]);
  // Only the independently proven literal URL coordinate/width may have
  // the existing bounded PDF.js floating arithmetic tolerance. No other
  // source item, raw text, transform, order or ordinary target may drift.
  const prefix=rows.find(r=>r.kind==='trailing-url-prefix');
  const match=(a,b)=>same(a,b)||(a[0]===prefix.url&&b[0]===prefix.url&&a[1]===b[1]&&a[2].slice(0,4).every((n,i)=>close(n,b[2][i]))&&close(a[2][4],b[2][4])&&close(a[2][5],b[2][5])&&close(a[3],b[3])&&close(a[4],b[4]));
  if(clean.length!==expected.length||!clean.every((r,i)=>match(r,expected[i]))||!same(clean,visible))return false;
  const added=[];let next=0;
  for(const item of final){if(next<clean.length&&same(item,clean[next]))next++;else added.push(item);}
  if(next!==clean.length||added.length!==carriers.length)return false;
  // One carrier per ordered row in the single carrier append transaction.
  // Do not accept a different target or a repeated/stale searchable carrier.
  return added.every((r,i)=>same(r,carriers[i]))&&new Set(carriers.map(S)).size===carriers.length;
 }catch{return false;}
}
const S=JSON.stringify;
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const nonce=x=>typeof x==='string'&&/^[a-f0-9]{32}$/u.test(x);
// Only a structural contract for the eventual authenticated host message.
// It deliberately never pins/returns a durable worker receipt. Actual
// native source/target/revision and byte digest must still be reverified by
// the existing one-use MessagePort and live document/host checks.
export function matchMixedTrailingUrlTransaction(request,reply){
 try{
  const requestKeys=['rows','sourceSha','edition','layoutSHA','version','nonce','pageNumber','revision','displayRotation'];
  const replyKeys=[...requestKeys,'sourceOnly','hostAdmitted','paintAuthority','finalSha','carrierCount','transactionCount','proofs'];
  if(!dataKeys(request,requestKeys)||!dataKeys(reply,replyKeys)||!rowsContract(request.rows)||!hash(request.sourceSha)||!hash(request.edition)||!hash(request.layoutSHA)||
     !hash(request.version)||!nonce(request.nonce)||!Number.isSafeInteger(request.pageNumber)||request.pageNumber<1||request.pageNumber>24||
     !Number.isSafeInteger(request.revision)||request.revision<0||request.displayRotation!==0||
     request.rows.some(r=>!hash(r.sourceSHA)||!hash(r.targetSHA)))return false;
  if(!['sourceSha','edition','layoutSHA','version','nonce','pageNumber','revision','displayRotation'].every(k=>reply[k]===request[k])||
    reply.sourceOnly!==true||reply.hostAdmitted!==false||reply.paintAuthority!==false||!hash(reply.finalSha)||reply.finalSha===request.sourceSha||
    reply.carrierCount!==request.rows.length||reply.transactionCount!==1||!dense(reply.rows,request.rows.length))return false;
  return reply.rows.every((out,i)=>{
   const r=request.rows[i];
   const keys=['kind','rowIndex','sourceSHA','targetSHA','scope',...(r.kind==='trailing-url-prefix'?['protectedScope']:[])];
   return dataKeys(out,keys)&&box(out.scope)&&(r.kind!=='trailing-url-prefix'||box(out.protectedScope))&&['kind','rowIndex','sourceSHA','targetSHA'].every(k=>out[k]===r[k])&&same(out.scope,r.scope)&&same(out.protectedScope,r.protectedScope);
  })&&dense(reply.proofs,2)&&reply.proofs.every((p,i)=>dataKeys(p,['scale','removed','written','finalDelta'])&&p.scale===[1,1.5][i]&&['removed','written','finalDelta'].every(k=>dense(p[k],request.rows.length)&&p[k].every(n=>Number.isSafeInteger(n)&&n>=20&&n<=2_000_000)));
 }catch{return false;}
}

// Additional byte binding for the future one-use worker/host boundary.
// Layout bytes are the caller's independently captured, exact live graph;
// this helper verifies their digest, not the graph's provenance. The
// caller must still poll its actual live page/terms/target guard after
// every awaited operation and before any paint/use of the output.
const bytesOK=(x,max)=>x instanceof Uint8Array&&Object.getPrototypeOf(x)===Uint8Array.prototype&&x.length>0&&x.length<=max;
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const utf8=s=>new TextEncoder().encode(s);
export async function verifyMixedTrailingUrlBoundBytes({request,reply,source,originalSource,output,layoutBytes,current}={}){
 try{
  if(!matchMixedTrailingUrlTransaction(request,reply)||typeof current!=='function'||
     !bytesOK(source,8*1024*1024)||!bytesOK(output,32*1024*1024)||!bytesOK(layoutBytes,4*1024*1024))return false;
  const sameEdition=request.edition===request.sourceSha;
  if(sameEdition?originalSource!==undefined:!bytesOK(originalSource,8*1024*1024))return false;
  const inputs=[source,output,layoutBytes,...(sameEdition?[]:[originalSource])],sealed=inputs.map(b=>b.slice());
  const snapshots=JSON.stringify([request,reply]);
  const live=()=>current()&&matchMixedTrailingUrlTransaction(request,reply)&&JSON.stringify([request,reply])===snapshots&&inputs.every((b,i)=>b.length===sealed[i].length&&sealed[i].every((v,j)=>v===b[j]));
  const expected=[request.sourceSha,reply.finalSha,request.layoutSHA,...(sameEdition?[]:[request.edition])];
  // The initial callback can synchronously mutate the request/reply or
  // byte graph. Seal first, then recheck closed shape before every read.
  if(!live())return false;
  for(let i=0;i<sealed.length;i++)if(await sha(sealed[i])!==expected[i]||!live())return false;
  for(const r of request.rows){
   if(await sha(utf8(r.original))!==r.sourceSHA||!live()||await sha(utf8(r.target))!==r.targetSHA||!live())return false;
  }
  return live()&&matchMixedTrailingUrlTransaction(request,reply);
 }catch{return false;}
}

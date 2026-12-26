// Hash-only transport for already reviewed singleton source owners.
// No English or Chinese string, private approval, or primary row target is
// emitted. A valid wire is not worker/host physical permission.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v),integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const data=(v,k)=>{const d=v&&Object.getOwnPropertyDescriptor(v,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const keys=(v,w)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Reflect.ownKeys(v).length===w.length&&w.every(k=>{const d=Object.getOwnPropertyDescriptor(v,k);return d&&Object.hasOwn(d,'value');});
const dense=(v,n)=>Array.isArray(v)&&Object.getPrototypeOf(v)===Array.prototype&&data(v,'length')===n&&Reflect.ownKeys(v).length===n+1&&Array.from({length:n},(_,i)=>Object.getOwnPropertyDescriptor(v,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const finite=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=16384;
const box=v=>dense(v,4)&&v.every(finite)&&v[0]<v[2]&&v[1]<v[3];
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
export function reviewedSingletonWireRequest(sourceSha,p){
 try{
  if(!hash(sourceSha)||!keys(p,['pageNumber','view','displayRotation','nativeSingleton'])||!integer(p.pageNumber,1,24)||p.displayRotation!==0||!box(p.view))return null;
  const v=p.nativeSingleton;
  if(!keys(v,['edition','revision','cleanSHA','rows'])||v.edition!==sourceSha||!integer(v.revision,1,Number.MAX_SAFE_INTEGER)||!hash(v.cleanSHA)||v.cleanSHA===sourceSha||!Array.isArray(v.rows)||!integer(data(v.rows,'length'),1,4)||!dense(v.rows,v.rows.length))return null;
  const scopes=[],rows=[];
  for(const row of v.rows){
   if(!keys(row,['ordinal','sourceSHA','targetSHA','styleSHA','rawSHA','scopes'])||!integer(row.ordinal,0,1023)||rows.length&&row.ordinal<=rows.at(-1).ordinal||
     ![row.sourceSHA,row.targetSHA,row.styleSHA,row.rawSHA].every(hash)||row.sourceSHA===row.targetSHA||!Array.isArray(row.scopes)||!integer(data(row.scopes,'length'),1,24)||!dense(row.scopes,row.scopes.length))return null;
   const q=[];for(const scope of row.scopes){if(!box(scope)||scope[0]<p.view[0]||scope[1]<p.view[1]||scope[2]>p.view[2]||scope[3]>p.view[3]||scopes.some(r=>overlap(r,scope)))return null;q.push(scope.slice());scopes.push(scope.slice());}
   rows.push({ordinal:row.ordinal,sourceSHA:row.sourceSHA,targetSHA:row.targetSHA,styleSHA:row.styleSHA,rawSHA:row.rawSHA,scopes:q});
  }
  if(scopes.length>24)return null;
  return {pageNumber:p.pageNumber,view:p.view.slice(),displayRotation:0,nativeSingleton:{edition:sourceSha,revision:v.revision,cleanSHA:v.cleanSHA,rows}};
 }catch{return null;}
}
export function reviewedSingletonWireRawSHA(plan){
 try{return sha(JSON.stringify([plan.omitted.binding.selectedOperatorGroups,plan.omitted.binding.selectedRawSHAs]));}catch{return null;}
}

const pdfBytes=v=>{
 try{
  if(!(v instanceof Uint8Array)||Object.getPrototypeOf(v)!==Uint8Array.prototype||['length','buffer','byteLength','byteOffset','slice','constructor',Symbol.iterator].some(k=>Object.hasOwn(v,k)))return false;
  return v.length>=14&&v.length<=32*1024*1024&&v.buffer instanceof ArrayBuffer&&Object.getPrototypeOf(v.buffer)===ArrayBuffer.prototype&&Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable').get.call(v.buffer)===false&&[37,80,68,70,45].every((n,i)=>v[i]===n);
 }catch{return false;}
};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function reviewedSingletonWorkerReply(data,request,nonce,version){
 try{
  const p=reviewedSingletonWireRequest(request.sourceSha,request.scopedPage),v=p?.nativeSingleton;
  if(!p||!keys(data,['kind','version','nonce','sourceSha','pageNumber','bytes','clean','visible','binding'])||data.kind!=='singleton-scoped-reviewed'||data.version!==version||data.nonce!==nonce||data.sourceSha!==v.edition||data.pageNumber!==p.pageNumber||
   ![data.bytes,data.clean,data.visible].every(pdfBytes)||new Set([data.bytes.buffer,data.clean.buffer,data.visible.buffer]).size!==3||data.bytes.length+data.clean.length+data.visible.length>32*1024*1024)return null;
  const b=data.binding,one=v.rows.length===1,fields=['sourceSha','cleanSha','visibleSHA','finalSha','pageNumber','scopes','used','proofs','sourceOnly','paintAuthority','physicalAcceptance',...(one?['ordinal','targetSHA']:['ordinals','targetSHAs'])];
  if(!keys(b,fields)||b.sourceSha!==v.edition||b.cleanSha!==v.cleanSHA||!hash(b.visibleSHA)||!hash(b.finalSha)||new Set([b.sourceSha,b.cleanSha,b.visibleSHA,b.finalSha]).size!==4||b.pageNumber!==p.pageNumber||
   b.sourceOnly!==true||b.paintAuthority!==false||b.physicalAcceptance!=='held-until-host-default')return null;
  const ordinals=v.rows.map(r=>r.ordinal),targets=v.rows.map(r=>r.targetSHA),scopes=v.rows.flatMap(r=>r.scopes),n=scopes.length,scales=[1,1.8,2.7,4,5];
  if(one?(b.ordinal!==ordinals[0]||b.targetSHA!==targets[0]):(!dense(b.ordinals,ordinals.length)||!dense(b.targetSHAs,targets.length)||!equal(b.ordinals,ordinals)||!equal(b.targetSHAs,targets)))return null;
  if(!dense(b.scopes,n)||!b.scopes.every(box)||!equal(b.scopes,scopes)||!dense(b.used,n)||b.used.some(x=>typeof x!=='boolean')||!b.used.some(Boolean)||!dense(b.proofs,5))return null;
  let at=0;for(const row of v.rows){if(!b.used.slice(at,at+row.scopes.length).some(Boolean))return null;at+=row.scopes.length;}
  for(const [i,q] of b.proofs.entries()){
   if(!keys(q,['mode','scale','removed','added','omitted','written','unused','exteriorChanged','protectedChanged'])||q.mode!=='outline'||q.scale!==scales[i]||q.exteriorChanged!==0||q.protectedChanged!==0||q.unused!==b.used.filter(x=>!x).length||
    !['removed','added','omitted','written'].every(k=>dense(q[k],n)&&q[k].every(x=>integer(x,0,13_000_000))))return null;
   if(q.removed.some((x,j)=>x<8||q.omitted[j]<20||x>q.omitted[j]||q.added[j]>q.written[j]||(b.used[j]?(q.added[j]<8||q.written[j]<20):(q.added[j]!==0||q.written[j]!==0))))return null;
  }
  return JSON.parse(JSON.stringify(b));
 }catch{return null;}
}

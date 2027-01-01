// Source-bound packet for the independently verified single-row fit path.
// Shape is necessary, never a semantic or paint grant. Both worker and host
// must rederive the exact source authority and physical proof from bytes.
import {hasPublicTechnicalPhrasePage} from './public-technical-phrases.mjs';
import {boundedSourceSHA256 as textSHA} from './bounded-source-sha.mjs';
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d:null;};
const data=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>own(o,k));
const arr=(a,n)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length===n&&Reflect.ownKeys(a).length===n+1&&Array.from({length:n},(_,i)=>i).every(i=>own(a,String(i)));
const num=x=>Number.isFinite(x)&&Math.abs(x)<16384;
const rect=a=>arr(a,4)&&a.every(num)&&a[0]<a[2]&&a[1]<a[3];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const hash=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x);
export function disjointFitWireRequest(edition,value){
 try{
  if(!hash(edition)||!data(value,['pageNumber','view','displayRotation','nativeFit','rows'])||!integer(value.pageNumber,1,24)||value.displayRotation!==0||!rect(value.view)||
   !hasPublicTechnicalPhrasePage(edition,value.pageNumber)||!data(value.nativeFit,['revision'])||!integer(value.nativeFit.revision,1,Number.MAX_SAFE_INTEGER)||!arr(value.rows,1))return null;
  const r=value.rows[0];
  if(!data(r,['rowIndex','original','localized','boxes'])||!integer(r.rowIndex,0,249)||typeof r.original!=='string'||r.original.length<2||r.original.length>85||
   typeof r.localized!=='string'||r.localized.length<2||r.localized.length>96||!/[\p{Script=Han}]/u.test(r.localized)||!arr(r.boxes,1)||!data(r.boxes[0],['x','y','w','h']))return null;
  const b=r.boxes[0];if(![b.x,b.y,b.w,b.h].every(num)||b.w<=0||b.h<=0||!contains(value.view,[b.x,b.y,b.x+b.w,b.y+b.h]))return null;
  const sourceSHA=textSHA(r.original),targetSHA=textSHA(r.localized);if(!hash(sourceSHA)||!hash(targetSHA)||sourceSHA===targetSHA)return null;
  return {pageNumber:value.pageNumber,view:value.view.slice(),displayRotation:0,nativeFit:{revision:value.nativeFit.revision},rows:[{rowIndex:r.rowIndex,original:r.original,localized:r.localized,boxes:[{x:b.x,y:b.y,w:b.w,h:b.h}]}]};
 }catch{return null;}
}
export function disjointFitWireProof(request,edition,scopes,proofs,p){
 try{
  const r=disjointFitWireRequest(edition,request);if(!r||!data(p,['revision','rowIndex','sourceSHA','targetSHA','sourceScope','placementScope','placement','advances','requiredPx','measuredFenceUsed','sourceOnly','hostAdmitted','paintAuthority'])||
   p.revision!==r.nativeFit.revision||p.rowIndex!==r.rows[0].rowIndex||p.sourceSHA!==textSHA(r.rows[0].original)||p.targetSHA!==textSHA(r.rows[0].localized)||
   !rect(p.sourceScope)||!rect(p.placementScope)||!contains(r.view,p.placementScope)||!contains(p.placementScope,p.sourceScope)||!arr(scopes,1)||!rect(scopes[0])||!same(scopes[0],p.placementScope)||
   !data(p.placement,['x','y','size'])||![p.placement.x,p.placement.y,p.placement.size].every(num)||p.placement.x!==r.rows[0].boxes[0].x||p.placement.y!==r.rows[0].boxes[0].y||
   p.placement.size<=0||p.placement.size>r.rows[0].boxes[0].h||p.placement.y-p.placement.size*.2<p.placementScope[1]||p.placement.y+p.placement.size*.9>p.placementScope[3]||!arr(p.advances,Array.from(r.rows[0].localized).length)||p.advances.some(n=>!integer(n,110,1800))||
   p.placement.x<p.placementScope[0]||p.placement.x+p.advances.reduce((n,a)=>n+a,0)*p.placement.size/1000>p.placementScope[2]||!num(p.requiredPx)||p.requiredPx<=0||typeof p.measuredFenceUsed!=='boolean'||p.sourceOnly!==true||p.hostAdmitted!==false||p.paintAuthority!==false||
   !arr(proofs,2)||proofs.some((q,i)=>!data(q,['scale','removed','written','finalDelta'])||q.scale!==[1,1.5][i]||['removed','written','finalDelta'].some(k=>!arr(q[k],1)||!integer(q[k][0],20,2_000_000))))return null;
  return {...p,sourceScope:p.sourceScope.slice(),placementScope:p.placementScope.slice(),placement:{...p.placement},advances:p.advances.slice()};
 }catch{return null;}
}
export function freezeDisjointFitProof(p){return Object.freeze({...p,sourceScope:Object.freeze(p.sourceScope),placementScope:Object.freeze(p.placementScope),placement:Object.freeze(p.placement),advances:Object.freeze(p.advances)});}

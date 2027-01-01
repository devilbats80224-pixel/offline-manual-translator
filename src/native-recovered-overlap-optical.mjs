// Exact independently rendered per-row optical attribution. Coarse authored
// line envelopes may overlap; no changed cell is assigned by geometry alone.
import {adaptivePreviewMeasuredSourceMatches} from './native-ordinary-primary-adaptive-source.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const array=(v,n)=>Array.isArray(v)&&Object.getPrototypeOf(v)===Array.prototype&&v.length===n&&Reflect.ownKeys(v).length===n+1&&Array.from({length:n},(_,i)=>own(v,String(i))).every(Number.isFinite);
const rect=q=>array(q,4)&&q[0]<q[2]&&q[1]<q[3];
const overlap=(a,b)=>Math.max(a[0],b[0])<Math.min(a[2],b[2])&&Math.max(a[1],b[1])<Math.min(a[3],b[3]);
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const pixel=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
const bytes=p=>new Uint8Array(p.buffer,p.byteOffset,p.byteLength);
const recoveredSourceRows=new WeakMap();
export function recoveredOpticalSourceRowsCurrent(receipt,{original,clean,sourceScopes,ordinaryDraftSourceToken=null}={}){
 try{const p=recoveredSourceRows.get(receipt);if(!p||!p.valid||original!==p.original||p.ordinaryDraftSourceToken!==ordinaryDraftSourceToken)return false;if(!Array.isArray(sourceScopes)||sourceScopes.length!==p.scopes.length||sourceScopes.some((q,i)=>!rect(q)||!equal(q,p.scopes[i])))return p.valid=false;
  const frame=own(clean,'pixels'),point=own(clean,'point');const fixed=()=>own(clean,'w')===p.w&&own(clean,'h')===p.h&&own(clean,'pixels')===frame&&own(clean,'point')===point&&(point===p.cleanPoint||point===p.originalPoint)&&reviewedFixedBytes(frame,true)&&equalReviewedFixedBytes(bytes(frame),p.cleanBytes);
  return p.valid=Boolean(fixed()&&p.live()&&fixed());
 }catch{return false;}
}
export async function proveRecoveredOverlappingSourceRows({original,clean,sourceScopes,protectedScopes,read,current,ordinaryDraftSourceToken=null,ordinaryDraftTarget=null}={}){
 try{
  const w=own(original,'w'),h=own(original,'h'),a=own(original,'pixels'),b=own(clean,'pixels'),point=own(original,'point'),cleanPoint=own(clean,'point'),tx=own(original,'viewportTransform'),cx=own(clean,'viewportTransform');
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||own(clean,'w')!==w||own(clean,'h')!==h||![a,b].every(p=>reviewedFixedBytes(p,true)&&p.length===w*h*4)||a.buffer===b.buffer||typeof point!=='function'||typeof cleanPoint!=='function'||!array(tx,6)||!array(cx,6)||!equal(tx,cx)||typeof read!=='function'||typeof current!=='function'||!Array.isArray(sourceScopes)||!Array.isArray(protectedScopes)||!Object.isFrozen(sourceScopes)||!Object.isFrozen(protectedScopes)||sourceScopes.length<(ordinaryDraftSourceToken?1:2)||sourceScopes.length>24||![...sourceScopes,...protectedScopes].every(q=>Object.isFrozen(q)&&rect(q)))return null;
  const [sx,shx,shy,sy,dx,dy]=tx,transform=tx.slice();if(!(sx>0&&sy<0&&shx===0&&shy===0))return null;
  const aa=copyReviewedFixedBytes(a,true),bb=copyReviewedFixedBytes(b,true);let valid=true;
  const ordinaryCurrent=()=>!ordinaryDraftSourceToken||adaptivePreviewMeasuredSourceMatches(ordinaryDraftSourceToken,ordinaryDraftTarget,sourceScopes.length);
  const fixed=()=>own(original,'pixels')===a&&own(clean,'pixels')===b&&own(original,'point')===point&&own(clean,'point')===cleanPoint&&own(original,'w')===w&&own(original,'h')===h&&own(clean,'w')===w&&own(clean,'h')===h&&own(original,'viewportTransform')===tx&&own(clean,'viewportTransform')===cx&&array(tx,6)&&array(cx,6)&&equal(tx,transform)&&equal(cx,transform)&&reviewedFixedBytes(a,true)&&reviewedFixedBytes(b,true)&&equalReviewedFixedBytes(bytes(a),aa)&&equalReviewedFixedBytes(bytes(b),bb);
  const live=()=>{try{return valid=valid&&fixed()&&ordinaryCurrent()&&current()===true&&ordinaryCurrent()&&fixed();}catch{return valid=false;}};
  if(!live())return null;
  const project=q=>[Math.floor(q[0]*sx+dx),Math.floor(q[3]*sy+dy),Math.ceil(q[2]*sx+dx),Math.ceil(q[1]*sy+dy)];
  const source=sourceScopes.map(project),protect=protectedScopes.map(project);
  if(source.some(q=>!rect(q)||q[0]<0||q[1]<0||q[2]>w||q[3]>h))return null;
  const inside=(q,x,y)=>x>=q[0]&&y>=q[1]&&x<q[2]&&y<q[3],marker=new Uint8Array(w*h),rows=[],scopes=[],seen=new WeakSet([a.buffer,b.buffer]);
  for(const [i,q] of source.entries()){
   if(!live())return null;const frame=await read(i),p=own(frame,'pixels');
   if(!live()||own(frame,'w')!==w||own(frame,'h')!==h||!reviewedFixedBytes(p,true)||p.length!==aa.length||seen.has(p.buffer)||own(frame,'point')!==point)return null;
   seen.add(p.buffer);const copy=copyReviewedFixedBytes(p,true),indices=[];let bounds=null;
   for(let cell=0;cell<marker.length;cell++){
    const k=cell*4;if(pixel(aa,copy,k))continue;const x=cell%w,y=Math.floor(cell/w);
    if(marker[cell]||!inside(q,x,y)||protect.some(r=>inside(r,x,y))||!pixel(bb,copy,k)||aa[k+3]!==255||bb[k+3]!==255)return null;
    marker[cell]=1;indices.push(cell);bounds=bounds?[Math.min(bounds[0],x),Math.min(bounds[1],y),Math.max(bounds[2],x+1),Math.max(bounds[3],y+1)]:[x,y,x+1,y+1];
   }
   if(!bounds||!live()||own(frame,'pixels')!==p||!equalReviewedFixedBytes(bytes(p),copy))return null;
   const measured=Object.freeze([(bounds[0]-dx)/sx,(bounds[3]-dy)/sy,(bounds[2]-dx)/sx,(bounds[1]-dy)/sy]),mapped=project(measured);
   if(!rect(measured)||mapped[0]>bounds[0]||mapped[1]>bounds[1]||mapped[2]<bounds[2]||mapped[3]<bounds[3]||protect.some(r=>overlap(mapped,r)))return null;
   scopes.push(measured);rows.push(Uint32Array.from(indices));
  }
  for(let cell=0;cell<marker.length;cell++)if(Boolean(marker[cell])!==!pixel(aa,bb,cell*4))return null;
  if(scopes.some((q,i)=>scopes.some((r,j)=>j!==i&&overlap(project(q),project(r))))||!live())return null;
  // An exact private sparse readback of independently rendered original
  // row bytes; no unobserved rendering or pixel can be manufactured.
  const readRow=i=>{if(!Number.isSafeInteger(i)||i<0||i>=rows.length||!live())return null;const pixels=new Uint8ClampedArray(aa);for(const cell of rows[i])pixels.set(bb.subarray(cell*4,cell*4+4),cell*4);return live()?{w,h,pixels,point}:null;};
  const receipt=Object.freeze({scopes:Object.freeze(scopes),read:readRow,current:live,sourceOnly:true,paintAuthority:false});recoveredSourceRows.set(receipt,{original,originalPoint:point,cleanPoint,w,h,scopes:receipt.scopes,cleanBytes:bb,live,valid:true,ordinaryDraftSourceToken});return receipt;
 }catch{return null;}
}

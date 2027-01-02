// Private renderer alpha receipt. Each factory has a separate non-exported map;
// product instance is owned by the already verified optical image session.
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const pixels=f=>{const p=own(f,'pixels');return reviewedFixedBytes(p,true)?p:null;};
const points=(f,q)=>[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(v=>own(f,'point')(...v));
const equal=(p,b)=>!!p&&equalReviewedFixedBytes(copyReviewedFixedBytes(p,true),b);
export function createAdaptiveTransparentRendererReceipts(){
 const bindings=new WeakMap();
 const read=(f)=>{const r=bindings.get(f);try{return r&&r.live()&&own(f,'pixels')===r.p&&equal(r.p,r.sealed)&&same(points(f,r.scope),r.points)?r:null;}catch{return null;}};
 // Only the owning optical session may call mint after verifying the graph,
 // raw image/SMask, same renderer page/task and exact full white replay.
 const mint=({frame,baseline,white,transparent,replayed,scope,background,owner,policy,target,row,current})=>{
  try{
   const w=own(frame,'w'),h=own(frame,'h'),p=pixels(frame),base=pixels(baseline),q=scope.slice(),b=background.slice(),pp=points(frame,q);
   if(!owner||!policy||!Number.isSafeInteger(row)||row<0||typeof current!=='function'||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||own(baseline,'w')!==w||own(baseline,'h')!==h||!p||!base||![p,base,white,transparent,replayed].every(x=>reviewedFixedBytes(x,true)&&x.length===w*h*4)||!same(pp,points(baseline,q))||b.length!==4||b[3]!==255)return false;
   const [l,t,r,d]=[Math.floor(Math.min(...pp.map(v=>v[0]))),Math.floor(Math.min(...pp.map(v=>v[1]))),Math.ceil(Math.max(...pp.map(v=>v[0]))),Math.ceil(Math.max(...pp.map(v=>v[1])))];
   if(![l,t,r,d].every(Number.isSafeInteger)||l<0||t<0||r>w||d>h||l>=r||t>=d)return false;
   const sealed=copyReviewedFixedBytes(p,true),initial=copyReviewedFixedBytes(base,true),ww=copyReviewedFixedBytes(white,true),tt=copyReviewedFixedBytes(transparent,true),rr=copyReviewedFixedBytes(replayed,true);
   if(!equalReviewedFixedBytes(ww,rr))return false;
   const alphas=new Uint8Array(w*h);let changed=0,dark=0;
   for(let i=0;i<alphas.length;i++){const k=i*4,x=i%w,y=Math.floor(i/w),a=tt[k+3],ink=b.some((z,j)=>ww[k+j]!==z),delta=[0,1,2,3].some(j=>sealed[k+j]!==initial[k+j]);if(Boolean(a)!==ink||ink!==delta||ww[k+3]!==255)return false;
    if(a){if(x<l||x>=r||y<t||y>=d||b.some((z,j)=>initial[k+j]!==z)||[0,1,2,3].some(j=>sealed[k+j]!==ww[k+j]))return false;changed++;if(a>=192)dark++;alphas[i]=a;}}
   if(changed===0||dark===0)return false;let valid=true;
   const fixed=()=>own(frame,'w')===w&&own(frame,'h')===h&&own(baseline,'w')===w&&own(baseline,'h')===h&&own(frame,'pixels')===p&&own(baseline,'pixels')===base&&equal(p,sealed)&&equal(base,initial)&&same(points(frame,q),pp)&&same(points(baseline,q),pp);
   const live=()=>{try{return valid=valid&&fixed()&&current()===true&&fixed();}catch{return valid=false;}};
   if(!live()||!equal(white,ww)||!equal(transparent,tt)||!equal(replayed,rr))return false;
   bindings.set(frame,{p,sealed,baseFrame:baseline,scope:q,points:pp,alphas,background:b,owner,policy,target,row,w,h,live});return true;
  }catch{return false;}
 };
 const bindClip=({raw,frame,baseline,scope})=>{
  try{const r=read(raw);if(!r||!same(scope,r.scope)||!frame||frame===raw||!baseline||own(frame,'w')!==r.w||own(frame,'h')!==r.h||own(baseline,'w')!==r.w||own(baseline,'h')!==r.h||!same(points(frame,scope),r.points)||!same(points(baseline,scope),r.points))return false;
   const p=pixels(frame),base=pixels(baseline);if(!p||!base||p.length!==r.sealed.length||base.length!==p.length)return false;
   const sealed=copyReviewedFixedBytes(p,true),initial=copyReviewedFixedBytes(base,true);
   for(let i=0;i<r.alphas.length;i++){const k=i*4,a=r.alphas[i],delta=[0,1,2,3].some(j=>sealed[k+j]!==initial[k+j]);if(Boolean(a)!==delta||a&&([0,1,2,3].some(j=>sealed[k+j]!==r.sealed[k+j])||r.background.some((z,j)=>initial[k+j]!==z)))return false;}
   let valid=true;const fixed=()=>own(frame,'w')===r.w&&own(frame,'h')===r.h&&own(baseline,'w')===r.w&&own(baseline,'h')===r.h&&own(frame,'pixels')===p&&own(baseline,'pixels')===base&&equal(p,sealed)&&equal(base,initial)&&same(points(frame,scope),r.points)&&same(points(baseline,scope),r.points);
   const live=()=>{try{return valid=valid&&fixed()&&r.live()&&fixed();}catch{return valid=false;}};
   if(!live())return false;bindings.set(frame,{...r,p,sealed,baseFrame:baseline,live});return true;
  }catch{return false;}
 };
 const consume=({frame,baseline,scope,owner,policy,target,row,background})=>{
  const r=read(frame);if(!r||r.baseFrame!==baseline||r.owner!==owner||r.policy!==policy||r.target!==target||r.row!==row||!same(r.scope,scope)||!same(r.background,background))return null;
  return Object.freeze({alphaAt:i=>Number.isSafeInteger(i)&&i>=0&&i<r.alphas.length?r.alphas[i]/255:0,current:()=>!!read(frame)});
 };
 return Object.freeze({mint,bindClip,consume});
}

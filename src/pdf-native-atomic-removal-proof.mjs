// Host-only independent proof for default font-face subpixel removal.
// The source visibility derivatives are independently reopened by the host;
// this pure comparison never grants target paint outside the original scopes.
import {pdfVectorMarks} from './pdf-style.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
export function atomicSourceProtectedGeometry(raw,selected,list,view,OPS){
 try{
  const native=[];
  for(const [i,r] of raw.items.entries()){
   if(selected.has(i)||typeof r.str!=='string'||!r.str.trim())continue;
   const t=r.transform;if(!Array.isArray(t)||t.length!==6||!t.every(Number.isFinite)||t[0]<=0||t[3]<=0||Math.abs(t[1])>1e-6||Math.abs(t[2])>1e-6)return null;
   const q=[t[4],t[5]-r.height*.22,t[4]+r.width,t[5]+r.height*.88];if(!valid(q))return null;native.push(q);
  }
  const white=new Set(pdfVectorMarks(list,OPS).filter(r=>r.ink==='#ffffff'&&same(r.box,view)).map(r=>r.pathIndex));
  const stack=[],vector=[];let m=[1,0,0,1,0,0],width=1,miter=10;
  for(const [i,k] of list.fnArray.entries()){
   const a=list.argsArray[i];
   if(k===OPS.save){stack.push({m:m.slice(),width,miter});continue;}
   if(k===OPS.restore){const v=stack.pop();if(!v)return null;({m,width,miter}=v);continue;}
   if(k===OPS.transform){if(!Array.isArray(a)||a.length!==6||!a.every(Number.isFinite))return null;const [s,b,c,d,e,f]=m,[g,h,j,l,x,y]=a;m=[s*g+c*h,b*g+d*h,s*j+c*l,b*j+d*l,s*x+c*y+e,b*x+d*y+f];continue;}
   if(k===OPS.setLineWidth){if(!Number.isFinite(a?.[0])||a[0]<0)return null;width=a[0];continue;}
   if(k===OPS.setMiterLimit){if(!Number.isFinite(a?.[0])||a[0]<1||a[0]>100)return null;miter=a[0];continue;}
   if(k!==OPS.constructPath||white.has(i))continue;
   const bounds=a?.[2];if(!bounds||bounds.length!==4||!Array.from(bounds).every(Number.isFinite))return null;
   const [L,B,R,T]=bounds,pts=[[L,B],[L,T],[R,B],[R,T]].map(([x,y])=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]);
   const pad=Math.max(Math.hypot(m[0],m[1]),Math.hypot(m[2],m[3]))*width*Math.max(2,miter)+1;
   const q=[Math.min(...pts.map(p=>p[0]))-pad,Math.min(...pts.map(p=>p[1]))-pad,Math.max(...pts.map(p=>p[0]))+pad,Math.max(...pts.map(p=>p[1]))+pad];if(!valid(q))return null;vector.push(q);
  }
  return stack.length?null:[...native,...vector];
 }catch{return null;}
}
const eq=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
const hi=(p,k)=>Math.max(p[k],p[k+1],p[k+2]),lo=(p,k)=>Math.min(p[k],p[k+1],p[k+2]);
const has=([l,t,r,b],x,y)=>x>=l&&x<r&&y>=t&&y<b;
export function proveAtomicDefaultSourceRemoval({original:a,clean:b,candidate:c,isolated,scopes,protectedSource,allowFringe}={}){
 try{
  if(!a||!Number.isSafeInteger(a.w)||!Number.isSafeInteger(a.h)||a.w<1||a.h<1||a.w*a.h>2_000_000||!Array.isArray(scopes)||scopes.length<2||scopes.length>12||!Array.isArray(isolated)||isolated.length!==scopes.length||!Array.isArray(protectedSource)||typeof allowFringe!=='boolean')return null;
  const all=[a,b,c,...isolated];if(all.some(r=>!r||r.w!==a.w||r.h!==a.h||!(r.pixels instanceof Uint8ClampedArray)||r.pixels.length!==a.w*a.h*4))return null;
  const project=q=>{if(!valid(q))throw Error();const points=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>a.point(...p));return [Math.floor(Math.min(...points.map(p=>p[0]))),Math.floor(Math.min(...points.map(p=>p[1]))),Math.ceil(Math.max(...points.map(p=>p[0]))),Math.ceil(Math.max(...points.map(p=>p[1])))];};
  const regions=scopes.map(project),protectedRegions=protectedSource.map(project);if([...regions,...protectedRegions].some(q=>!valid(q)||!q.every(Number.isSafeInteger))||regions.some(([l,t,r,b])=>l<0||t<0||r>a.w||b>a.h))return null;
  // Each independent render must use the exact same viewport projection.
  for(const r of all)for(const q of [...scopes,...protectedSource])for(const p of [[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]])if(!same(r.point(...p),a.point(...p)))return null;
  const old=a.pixels,clean=b.pixels,final=c.pixels,ip=isolated.map(r=>r.pixels);
  const fringe=regions.map(()=>0),removed=regions.map(()=>0),added=regions.map(()=>0),omitted=regions.map(()=>0),written=regions.map(()=>0),changed=regions.map(()=>0);let sourceChroma=0;
  for(let k=0;k<old.length;k+=4){
   const oc=!eq(old,clean,k),cf=!eq(clean,final,k),of=!eq(old,final,k),iso=ip.flatMap((p,i)=>eq(old,p,k)?[]:[i]);if(!oc&&!cf&&!of&&!iso.length)continue;
   const x=k/4%a.w,y=Math.floor(k/4/a.w),owners=regions.flatMap((r,i)=>has(r,x,y)?[i]:[]);
   if(owners.length>1||old[k+3]!==255||clean[k+3]!==255||final[k+3]!==255)return null;
   if(oc){
    if(iso.length!==1||!eq(ip[iso[0]],clean,k)||hi(clean,k)-lo(clean,k)>2||lo(clean,k)<244||[0,1,2].some(j=>old[k+j]>clean[k+j]))return null;
    if(hi(old,k)-lo(old,k)>2)sourceChroma++;
    if(!owners.length){const i=iso[0],r=regions[i];if(!allowFringe||x!==r[0]-1||y<r[1]||y>=r[3]||cf||protectedRegions.some(q=>has(q,x,y)))return null;fringe[i]++;continue;}
    if(owners[0]!==iso[0])return null;
    omitted[owners[0]]++;if(hi(old,k)<128)removed[owners[0]]++;
   }else if(iso.length)return null;
   if(!owners.length)return null;
   const i=owners[0];if(of)changed[i]++;
   if(cf){
    if(hi(clean,k)-lo(clean,k)>2||lo(clean,k)<244||hi(final,k)-lo(final,k)>2||[0,1,2].some(j=>clean[k+j]<final[k+j]))return null;
    written[i]++;if(hi(final,k)<128)added[i]++;
   }
  }
  if(regions.some((_,i)=>removed[i]<8||added[i]<8||omitted[i]<20||written[i]<20||changed[i]<20))return null;
  return {fringe,sourceChroma,unexplainedExterior:0};
 }catch{return null;}
}

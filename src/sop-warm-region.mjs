// Only for the already authenticated, existing full-page job port. Untrusted
// transport can request, but can never register/authorize a canonical frame.
import {planNativePreviewRegion} from './standalone-native-region.mjs';
const hex=(s,n)=>typeof s==='string'&&s.length===n&&/^[a-f0-9]+$/u.test(s);
const rectangle=r=>r&&Object.keys(r).sort().join()==='h,w,x,y'&&
 ['x','y','w','h'].every(k=>Number.isFinite(r[k]))&&r.x>=0&&r.y>=0&&r.w>0&&r.h>0&&r.x+r.w<=1&&r.y+r.h<=1;
export function createSopWarmRegion({digest,revision,id,current,clip}){
 if(!hex(digest,64)||!hex(id,32)||!revision)throw new TypeError('Invalid local canonical session');
 const seen=new Set();
 return async m=>{
  if(!m||Object.keys(m).sort().join()!=='digest,id,page,rect,request,revision,type'||m.type!=='sop:canonical-region:v1'||
     m.id!==id||!hex(m.request,32)||m.digest!==digest||m.revision!==revision||
     !Number.isSafeInteger(m.page)||m.page<1||!rectangle(m.rect)||seen.has(m.request)||seen.size>=256)return null;
  seen.add(m.request);
  const result={type:'sop:canonical-region-result:v1',id,digest,revision,request:m.request,page:m.page,rect:{...m.rect}};
  const hold=()=>({...result,state:'canonical-unavailable'});
  const frame=current(m.page);
  if(!frame||frame.digest!==digest||frame.revision!==revision||frame.native?.page!==m.page||typeof frame.approves!=='function')return hold();
  const plan=planNativePreviewRegion(frame.native,m.rect,frame.readSourcePixels);
  // Placement is not translation verification. Only independently approved native
  // units for this exact frame may be copied; no draft note can grant access.
  if(plan.state!=='placed'||!plan.units.every(u=>frame.approves(u)))return hold();
  const blob=await clip(frame,m.rect,plan.boxes);
  if(current(m.page)!==frame||!(blob instanceof Blob)||blob.type!=='image/png'||!blob.size||blob.size>8*1024*1024)return hold();
  return {...result,state:'verified-region-render',tile:blob};
 };
}

// Copy approved canvas tiles only; never copy the rest of the draft rectangle.
export async function clipSopWarmRegion(frame,rect,boxes){
 const {width,height}=frame.native;
 const x=Math.floor(rect.x*width),y=Math.floor(rect.y*height);
 const w=Math.ceil((rect.x+rect.w)*width)-x,h=Math.ceil((rect.y+rect.h)*height)-y;
 if(w*h>3_000_000||boxes.some(b=>!b.every(Number.isInteger)))return null;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 try{
  const ctx=c.getContext('2d');
  for(const [l,t,r,b] of boxes)ctx.drawImage(frame.after,l,t,r-l,b-t,l-x,t-y,r-l,b-t);
  return await new Promise(done=>c.toBlob(done,'image/png'));
 }finally{c.width=c.height=0;}
}

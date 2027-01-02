// A distinct, bounded native text-row proof, never a permission to erase a
// raster. Every removed paint must belong to the same independently extracted
// row; the backing and all pixels outside the row are independently checked.
const eq=(a,b,t=.15)=>Number.isFinite(a)&&Math.abs(a-b)<=t;
const normalize=s=>s.trim().replace(/\s+/gu,' ');
const flat=m=>m?.length===6&&eq(m[0],1,.00001)&&eq(m[1],0,.00001)&&eq(m[2],0,.00001)&&eq(m[3],1,.00001);
const identity=m=>flat(m)&&eq(m[4],0,.00001)&&eq(m[5],0,.00001);
export function nativeWhiteProcedureRowPlan({source,box,items,opList,ops}={}){
 if(typeof source!=='string'||!source.length||/[\r\n]/u.test(source)||!box||box.noOverlay||
    ![box.x,box.y,box.w,box.h].every(Number.isFinite)||box.w<=0||box.h<=0||
    !Array.isArray(items)||!ops||!opList)return null;
 const native=items.filter(i=>i.str===source&&i.dir==='ltr'&&i.transform?.length===6&&eq(i.transform[0],box.h,.25)&&
   eq(i.transform[1],0,.00001)&&eq(i.transform[2],0,.00001)&&eq(i.transform[3],box.h,.25)&&
   eq(i.transform[4],box.x,.15)&&eq(i.transform[5],box.y,.15)&&eq(i.width,box.w,.25)&&eq(i.height,box.h,.25));
 if(native.length!==1)return null;
 const {fnArray:f,argsArray:a}=opList;
 if(!f||!a||f.length!==a.length)return null;
 let top=true,fill=true,matrix=null;const stack=[],rows=[];
 for(let i=0;i<f.length;i++){
  const n=f[i],v=a[i]?.[0];
  if(n===ops.save||n===ops.paintFormXObjectBegin){stack.push([top,fill]);if(n===ops.paintFormXObjectBegin)top=false;}
  else if(n===ops.restore||n===ops.paintFormXObjectEnd){[top,fill]=stack.pop()??[false,false];}
  else if(n===ops.transform)top&&=identity(a[i]);
  else if(n===ops.setTextRenderingMode)fill=v===0;
  else if(n===ops.setTextMatrix)matrix=v;
  else if(n===ops.endText)matrix=null;
  else if(n===ops.showText&&matrix&&eq(matrix[5],box.y,.15)&&matrix[4]>=box.x-.15&&matrix[4]<=box.x+box.w+.15){
   let k=i-1;
   if(f[k]===ops.setCharSpacing){if(!Number.isFinite(a[k]?.[0]))return null;k--;}
   if(f[k]!==ops.setStrokeRGBColor||a[k]?.[0]!=='#000000'||f[k-1]!==ops.setFillRGBColor||a[k-1]?.[0]!=='#000000'||
      f[k-2]!==ops.setTextMatrix||f[k-3]!==ops.setFont||
      !(f[k-4]===ops.beginText||f[k-4]===ops.dependency&&a[k-4]?.length===1&&a[k-4][0]===a[k-3]?.[0]&&f[k-5]===ops.beginText)||f[i+1]!==ops.endText||
      !top||!fill||!flat(matrix)||typeof a[k-3]?.[0]!=='string'||!eq(a[k-3]?.[1],box.h,.25)||
      !Array.isArray(v)||v.some(g=>typeof g==='number'?!Number.isFinite(g):typeof g?.unicode!=='string'))return null;
   const text=v.map(g=>g?.unicode??'').join('');
   if(!text)return null;
   rows.push({index:i,x:matrix[4],font:a[k-3][0],size:a[k-3][1],text});
  }
 }
 if(!rows.length||!eq(rows[0].x,box.x,.15)||
    rows.some((r,i)=>r.font!==rows[0].font||!eq(r.size,rows[0].size,.001)||i&&r.x-rows[i-1].x<=.1)||
    normalize(rows.map(r=>r.text).join(''))!==normalize(source))return null;
 return rows.map(({index,x,size,text,font})=>({index,x,size,text,font}));
}
export function sameNativeWhiteProcedureRow(a,b){
 return !!a&&!!b&&a.length===b.length&&a.every((r,i)=>r.index===b[i].index&&eq(r.x,b[i].x,.00001)&&eq(r.size,b[i].size,.00001)&&r.text===b[i].text&&r.font===b[i].font);
}
// Validate every actual source/exterior pixel with bounded streaming
// readbacks rather than a full image buffer or fixed admitted pixel count.
// The caller's independently selected SHOW proof still owns the omission.
export function nativeWhiteProcedureCropProofRows(W,H,{x,y,w,h}={},readOriginal,readFiltered,current=()=>true){
 if(![W,H,x,y,w,h].every(Number.isSafeInteger)||W<1||H<1||x<0||y<0||x+w>W||y+h>H||w<1||h<1||
   !Number.isSafeInteger(W*H*4)||typeof readOriginal!=='function'||typeof readFiltered!=='function'||typeof current!=='function')return false;
 let ink=0;
 try{
  // This is a working-buffer target, not an admission limit. Every row
  // participates even on a much larger valid source, and a wide row can
  // itself be scanned in column chunks.
  const columns=Math.min(W,Math.max(1,Math.floor(512*1024/4))),rows=Math.max(1,Math.floor(512*1024/(columns*4)));
  for(let top=0;top<H;top+=rows)for(let left=0;left<W;left+=columns){
   if(!current())return false;
   const count=Math.min(rows,H-top),span=Math.min(columns,W-left),normal=readOriginal(left,top,span,count),filtered=readFiltered(left,top,span,count);
   if(normal?.length!==span*count*4||filtered?.length!==normal.length)return false;
   for(let dy=0;dy<count;dy++)for(let dx=0;dx<span;dx++){
    const xx=left+dx,yy=top+dy,p=(dy*span+dx)*4,inside=xx>=x&&xx<x+w&&yy>=y&&yy<y+h;
    if(!inside){if(normal[p]!==filtered[p]||normal[p+1]!==filtered[p+1]||normal[p+2]!==filtered[p+2]||normal[p+3]!==filtered[p+3])return false;continue;}
    if(filtered[p]!==255||filtered[p+1]!==255||filtered[p+2]!==255||filtered[p+3]!==255||normal[p+3]!==255)return false;
    if(normal[p]===255&&normal[p+1]===255&&normal[p+2]===255)continue;
    // A visible mark on the actual crop boundary can represent a clipped
    // target/source. Do not demand arbitrary margins or ink density.
    if(xx===x||xx===x+w-1||yy===y||yy===y+h-1)return false;
    ink++;
   }
  }
  return ink>0&&current();
 }catch{return false;}
}
export function nativeWhiteProcedureCropProof(normal,filtered,W,H,scope){
 if(!Number.isSafeInteger(W*H*4)||normal?.length!==W*H*4||filtered?.length!==normal.length)return false;
 const read=plane=>(left,top,w,h)=>{
  if(left===0&&w===W)return plane.subarray(top*W*4,(top+h)*W*4);
  const out=new Uint8Array(w*h*4);for(let i=0;i<h;i++)out.set(plane.subarray(((top+i)*W+left)*4,((top+i)*W+left+w)*4),i*w*4);return out;
 };
 return nativeWhiteProcedureCropProofRows(W,H,scope,read(normal),read(filtered));
}

// Bind the immutable approved source/target and exact physical row to each
// asynchronous paint. No mutable row properties are used to draw a tile.
export function bindNativeWhiteProcedureRow(unit,isCurrent){
 if(!unit||typeof isCurrent!=='function'||!isCurrent()||typeof unit.orig!=='string'||typeof unit.tr!=='string'||
    !Array.isArray(unit.boxes)||unit.boxes.length!==1)return null;
 const boxes=unit.boxes,ref=boxes[0];
 if(!ref||![ref.x,ref.y,ref.w,ref.h].every(Number.isFinite)||ref.noOverlay)return null;
 const box=Object.freeze({x:ref.x,y:ref.y,w:ref.w,h:ref.h,noOverlay:ref.noOverlay});
 const source=unit.orig,target=unit.tr;
 const current=()=>isCurrent()&&unit.orig===source&&unit.tr===target&&unit.boxes===boxes&&boxes.length===1&&boxes[0]===ref&&
   Object.keys(box).every(k=>ref[k]===box[k]);
 return Object.freeze({source,target,box,current});
}
export function nativeWhiteProcedureAnnotationBoxes(value){
 if(!Array.isArray(value))return null;
 const own=(o,k)=>o&&Object.getOwnPropertyDescriptor(o,k);
 const data=d=>d&&Object.hasOwn(d,'value');
 const result=[];
 for(let i=0;i<value.length;i++){
  const item=own(value,String(i));if(!data(item))return null;
  const claim=own(item.value,'rect');
  if(!data(claim)||!Array.isArray(claim.value)||claim.value.length!==4)return null;
  const rect=[];
  for(let j=0;j<4;j++){
   const v=own(claim.value,String(j));if(!data(v)||!Number.isFinite(v.value))return null;
   rect.push(v.value);
  }
  if(rect[0]>=rect[2]||rect[1]>=rect[3])return null;
  result.push(rect);
 }
 return result;
}

// Preserve supersession even when another asynchronous verifier rejects or
// cleanup throws. A stale result must not reach the ordinary review retry.
export async function settleNativeWhiteProcedureAttempt(run,guards,stale){
 try{return await run();}
 finally{if(guards.some(current=>!current()))return stale;}
}

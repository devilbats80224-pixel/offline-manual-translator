import {geometryFitSizes} from './geometry-fit-sizes.mjs';
// Only a single native black label, emitted by one directly bound PDF text
// operation. The raster's bounding rectangle is never sufficient evidence.
export function nativeBlackLabelOp(source,box,items,list,ops,{reading}={}){
 if(!/^[A-Za-z]{3,24}$/u.test(source)||![box.x,box.y,box.w,box.h].every(Number.isFinite))return null;
 const eq=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<.05;
 const same=items.filter(i=>i.str===source&&i.dir==='ltr'&&i.transform?.length===6&&
   eq(i.width,box.w)&&eq(i.height,box.h)&&eq(i.transform[4],box.x)&&eq(i.transform[5],box.y));
 if(same.length!==1)return null;
 const found=[],{fnArray:f,argsArray:a}=list;
 const safety=isNativePaperSafetyLabel(source,reading);
 let topLevel=true,fillMode=true;const saved=[];
 const matches=(matrix,size)=>{
  const t=same[0].transform;
  return matrix?.length===6&&size>0&&eq(matrix[1],0)&&eq(matrix[2],0)&&matrix[0]>0&&matrix[3]>0&&
   eq(matrix[0]*size,t[0])&&eq(t[1],0)&&eq(t[2],0)&&eq(matrix[3]*size,t[3])&&
   eq(matrix[4],t[4])&&eq(matrix[5],t[5]);
 };
 for(let i=0;i<f.length;i++){
  if(safety){
   if(f[i]===ops.save||f[i]===ops.paintFormXObjectBegin){saved.push([topLevel,fillMode]);if(f[i]===ops.paintFormXObjectBegin)topLevel=false;}
   else if(f[i]===ops.restore||f[i]===ops.paintFormXObjectEnd){[topLevel,fillMode]=saved.pop()??[false,false];}
   else if(f[i]===ops.transform)topLevel=false;
   else if(f[i]===ops.setTextRenderingMode)fillMode=a[i]?.[0]===0;
  }
  if(f[i]!==ops.showText||!Array.isArray(a[i]?.[0])||a[i][0].map(g=>g?.unicode??'').join('')!==source)continue;
  // Some generators wrap a single visible safety heading in an Artifact.
  // Bind this exact black-fill form only. The writer still requires a
  // full-page no-collateral delta and a fully blank opaque backing.
  if(safety&&topLevel&&fillMode&&f[i-7]===ops.beginText&&f[i-6]===ops.beginMarkedContentProps&&
     a[i-6]?.[0]==='Artifact'&&a[i-6]?.[1]==null&&f[i-5]===ops.setFillRGBColor&&a[i-5]?.[0]==='#000000'&&
     f[i-4]===ops.dependency&&a[i-4]?.length===1&&a[i-4][0]===a[i-3]?.[0]&&typeof a[i-3]?.[0]==='string'&&
     f[i-3]===ops.setFont&&a[i-3]?.[1]===1&&f[i-2]===ops.setCharSpacing&&
     Number.isFinite(a[i-2]?.[0])&&Math.abs(a[i-2][0])<=.001&&f[i-1]===ops.setTextMatrix&&
     f[i+1]===ops.endMarkedContent&&f[i+2]===ops.endText&&matches(a[i-1]?.[0],1)){
   found.push(i);continue;
  }
  if(f[i+1]!==ops.endText)continue;
  let j=i-1,black=false,valid=true;
  for(;j>=i-5&&[ops.setFillRGBColor,ops.setStrokeRGBColor].includes(f[j]);j--){
   if(a[j]?.[0]!=='#000000'){valid=false;break;}
   if(f[j]===ops.setFillRGBColor)black=true;
  }
  if(!valid||!black||f[j]!==ops.setTextMatrix||f[j-1]!==ops.setFont||f[j-2]!==ops.beginText)continue;
  if(!matches(a[j]?.[0],a[j-1]?.[1]))continue;
  found.push(i);
 }
 return found.length===1?found[0]:null;
}
export function opaquePaperAfterGlyphRemoval(normal,base,width,height,{boundBlackPdfOp=false}={}){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||
    normal?.length!==width*height*4||base?.length!==normal.length||!base.every(v=>v===255))return false;
 let ink=0;
 for(let i=0;i<normal.length;i+=4){
  const a=normal[i];
  if(normal[i+3]!==255||!boundBlackPdfOp&&(normal[i+1]!==a||normal[i+2]!==a))return false;
  // Source LCD subpixel fringes are rendering artifacts only when the
  // caller independently removed the unique black PDF text operation.
  if(a===255&&normal[i+1]===255&&normal[i+2]===255)continue;
  const x=(i/4)%width,y=Math.floor(i/(4*width));
  if(x<2||x>=width-2||y<2||y>=height-2)return false;
  ink++;
 }
 return ink>=12&&ink<width*height*.55;
}

const labelPattern=/^fig(?:ure)?\.?\s+(\d{1,3}[a-z]?)\s*[:,]\s+([a-z][a-z\s-]{2,58})$/iu;
const targetPattern=/^圖\s*(\d{1,3}[a-z]?)\s*[:：]\s*(.+)$/iu;
const squash=s=>s.normalize('NFKC').replace(/\s+/gu,'');
const eq=(a,b,tol=.12)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tol;
const flat=m=>m?.length===6&&eq(m[0],1,.00001)&&eq(m[1],0,.00001)&&eq(m[2],0,.00001)&&eq(m[3],1,.00001);
const identity=m=>flat(m)&&eq(m[4],0,.00001)&&eq(m[5],0,.00001);

// A different class from the single-word island: PDF may paint each caption
// word separately. It stays a single same-column, single-baseline caption,
// matched against extracted native geometry and its full figure identifier.
export function nativeFigureCaptionPlan({source,target,box,items,opList,ops}={}){
 const src=labelPattern.exec(source?.trim()??''),tr=targetPattern.exec(target?.trim()??'');
 if(!src||!tr||src[1].toLowerCase()!==tr[1].toLowerCase()||!/[\p{Script=Han}]/u.test(tr[2])||
    /\d|[\r\n]/u.test(tr[2])||target.length>75||
    !Array.isArray(items)||!opList||!ops||!box||box.noOverlay||![box.x,box.y,box.w,box.h].every(Number.isFinite)||
    box.w<=0||box.h<=0)return null;
 // Preserve short printed controller acronyms such as XY rather than treating
 // them as license to invent or remove a body label.
 const acronyms=src[2].match(/\b[A-Z]{2,3}\b/gu)??[];
 if(acronyms.some(token=>!new RegExp('(?:^|[^A-Za-z])'+token+'(?:$|[^A-Za-z])','u').test(tr[2])))return null;
 const native=items.filter(i=>typeof i.str==='string'&&i.dir==='ltr'&&flat([
   i.transform?.[0]/box.h,i.transform?.[1],i.transform?.[2],i.transform?.[3]/box.h,i.transform?.[4],i.transform?.[5],
 ])&&eq(i.transform[4],box.x,.2)&&eq(i.transform[5],box.y,.2)&&eq(i.height,box.h,.24)&&eq(i.width,box.w,.5)&&squash(i.str)===squash(source));
 if(native.length!==1)return null;
 if(items.some(i=>{
   const x=i.transform?.[4],y=i.transform?.[5],down=box.y-y;
   return i!==native[0]&&i.str?.trim()&&eq(x,box.x,2)&&Number.isFinite(i.width)&&
     i.width>5&&i.width<=box.w*1.12&&down>=box.h*.65&&down<=box.h*1.6;
 }))return null; // possible wrapped tail; never erase an incomplete caption
 const matched=[],stack=[];
 let transform=true,object=null;
 const {fnArray:f,argsArray:a}=opList;
 if(!f||!a||f.length!==a.length||f.length>60000)return null;
 for(let i=0;i<f.length;i++){
   const op=f[i],args=a[i],v=args?.[0];
   if(op===ops.save||op===ops.paintFormXObjectBegin){stack.push(transform);
     if(op===ops.paintFormXObjectBegin)transform=false;
   }else if(op===ops.restore||op===ops.paintFormXObjectEnd)transform=stack.pop()??false;
   else if(op===ops.transform)transform&&=identity(args);
   if(op===ops.beginText){object={valid:transform,chosen:null,shown:false};continue;}
   if(!object)continue;
   if(op===ops.endText){
     if(object.valid&&object.chosen)matched.push(object.chosen);
     object=null;continue;
   }
   if(op===ops.setTextMatrix){
     if(object.shown||object.matrix)object.valid=false;
     object.matrix=v;
   }else if(op===ops.setFont){
     if(object.shown||object.font||typeof v!=='string'||!Number.isFinite(args[1]))object.valid=false;
     object.font=v;object.size=args[1];
   }else if(op===ops.setFillRGBColor){
     if(object.shown||v!=='#000000')object.valid=false;
     object.black=true;
   }else if(op===ops.setStrokeRGBColor){
     if(v!=='#000000')object.valid=false;
   }else if(op===ops.showText){
     const m=object.matrix;
     if(object.shown){object.valid=false;continue;}
     object.shown=true;
     if(!object.valid||!object.black||!object.font||!flat(m)||!eq(object.size,box.h,.23)||
        !eq(m[5],box.y,.18)||!Number.isFinite(m[4])||m[4]<box.x-.2||m[4]>box.x+box.w+.25||
        !Array.isArray(v)||v.some(g=>typeof g==='number'?!Number.isFinite(g):typeof g?.unicode!=='string'))continue;
     const text=v.map(g=>g?.unicode??'').join('');
     if(text.trim())object.chosen={index:i,x:m[4],font:object.font,text};
   }else if([ops.setCharSpacing,ops.setWordSpacing].includes(op)){
     if(!Number.isFinite(v)||object.shown)object.valid=false;
   }else if(![ops.dependency,ops.beginMarkedContent,ops.beginMarkedContentProps,ops.endMarkedContent].includes(op))object.valid=false;
 }
 const sorted=matched.sort((a,b)=>a.x-b.x);
 if(!sorted.length||sorted.length>18||!eq(sorted[0].x,box.x,.3)||
    sorted.some((row,i)=>row.font!==sorted[0].font||i&&(row.x-sorted[i-1].x<.24||row.index<=sorted[i-1].index))||
    squash(sorted.map(x=>x.text).join(''))!==squash(source))return null;
 return {indices:sorted.map(x=>x.index),label:src[1],source,box};
}

// An exact row omission must remove only this bounded area of the same frame.
// A blank raster guess is insufficient: the original must show ink there and
// every painted source pixel outside the strip must be byte-identical.
export function nativeCaptionCropProof(normal,filtered,W,H,{x,y,w,h}={}){
 if(![W,H,x,y,w,h].every(Number.isSafeInteger)||W<1||H<1||x<0||y<0||x+w>W||y+h>H||
    w<1||h<1||!Number.isSafeInteger(w*h*4)||normal?.length!==W*H*4||filtered?.length!==normal.length)return false;
 const cropA=new Uint8ClampedArray(w*h*4),cropB=new Uint8ClampedArray(w*h*4);
 for(let i=0;i<H;i++){
   const inside=i>=y&&i<y+h,start=i*W*4,first=start+(inside?x:W)*4,final=first+(inside?w:0)*4,end=start+W*4;
   for(let p=start;p<first;p++)if(normal[p]!==filtered[p])return false;
   for(let p=final;p<end;p++)if(normal[p]!==filtered[p])return false;
   if(inside){cropA.set(normal.subarray(first,final),(i-y)*w*4);cropB.set(filtered.subarray(first,final),(i-y)*w*4);}
 }
 return opaquePaperAfterGlyphRemoval(cropA,cropB,w,h,{boundBlackPdfOp:true});
}

export function nativeFigureCaptionFit({width,height,left,baseline,pointSize,scale}={},measure){
 if(![width,height,left,baseline,pointSize,scale].every(Number.isFinite)||scale<=0||pointSize<=0||
    left<2||baseline<2||left>=width-2||baseline>=height-2)return null;
 for(const points of geometryFitSizes(pointSize,{preferred:8,absoluteGrid:false,coordinateExtent:Math.max(width,height)/scale})){
   const px=points*scale,m=measure(px);
   if(!m||![m.width,m.left,m.right,m.ascent,m.descent].every(Number.isFinite)||m.width<=0||m.ascent+m.descent<=0)continue;
   if(left-m.left>=2&&left+Math.max(m.width,m.right)<=width-2&&
      baseline-m.ascent>=2&&baseline+m.descent<=height-2)return px;
 }
 return null;
}

// Render only the exact current CAUTION translation, also accepting the
// legacy duplicate English gloss; never
// strengthen it to WARNING or strip meaningful English/IDs from prose.
export function nativePaperSafetyLabel({source,reading,boundOpaquePaper=false}={}){
 return boundOpaquePaper===true&&isNativePaperSafetyLabel(source,reading)?'注意':null;
}

export function isNativePaperSafetyLabel(source,reading){
 return source==='CAUTION'&&(reading==='注意'||reading==='注意（CAUTION）');
}

// Provisional handoff only; the writer still verifies white paper and glyph ownership.
export function proposeNativePaperSafetyLabel(unit,reading,{nativePdf=false,rejected=false}={}){
 if(nativePdf!==true||rejected||unit?.orig!==unit?.text||!isNativePaperSafetyLabel(unit?.orig,reading)||
    unit.boxes?.length!==1||unit.boxes[0]?.noOverlay||typeof unit.put!=='function')return false;
 unit.put(reading);
 return true;
}

// Per page: keep the existing generic probe cap and one separate slot for
// the exact safety title. Neither lane can borrow the other's proof budget.
export function nativeWhiteIslandBudget(){
 let generic=5,safety=1;
 const canTry=isSafety=>isSafety===true?safety>0:generic>0;
 return {canTry,take(isSafety){
  if(!canTry(isSafety))return false;
  if(isSafety===true)safety--;else generic--;
  return true;
 }};
}

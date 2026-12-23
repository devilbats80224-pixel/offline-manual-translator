// PDF Td moves the text-line matrix, not the current advanced glyph cursor.
// Reconstruct only the observed bounded text-state dialect. Unknown state
// operations fail closed; source matrix tolerance is unchanged.
function nativeLineMatrix(fn,args,ops,index,upright=false){
 let start=index-1;
 while(start>=0&&fn[start]!==ops.beginText&&index-start<=256)start--;
 if(start<0||fn[start]!==ops.beginText)return null;
 let matrix=null,fontSize=null,leading=null,fresh=false;
 const allowed=new Set([ops.showText,ops.setCharSpacing,ops.setWordSpacing].filter(Number.isInteger));
 for(let i=start+1;i<index;i++){
  if(fn[i]===ops.setTextMatrix){
   const raw=args[i]?.[0];if(raw?.length!==6||!Array.from(raw).every(Number.isFinite))return null;
   matrix=Array.from(raw);fresh=true;
  }else if(Number.isInteger(ops.moveText)&&fn[i]===ops.moveText||
           upright&&Number.isInteger(ops.setLeadingMoveText)&&fn[i]===ops.setLeadingMoveText||
           upright&&Number.isInteger(ops.nextLine)&&fn[i]===ops.nextLine){
   const nextLine=upright&&fn[i]===ops.nextLine;
   const raw=nextLine?(leading===null?null:[0,-leading]):args[i];
   if(!matrix||raw?.length!==2||!Array.from(raw).every(Number.isFinite))return null;
   const [a,b,c,d,x,y]=matrix,[dx,dy]=raw;
   if(upright&&fn[i]===ops.setLeadingMoveText)leading=-dy;
   matrix=[a,b,c,d,x+a*dx+c*dy,y+b*dx+d*dy];fresh=true;
  }else if(upright&&Number.isInteger(ops.setLeading)&&fn[i]===ops.setLeading){
   if(!Number.isFinite(args[i]?.[0]))return null;
   leading=args[i][0];
  }else if(upright&&[ops.setFillRGBColor,ops.setStrokeRGBColor,ops.setFillGray].filter(Number.isInteger).includes(fn[i])){
   if(!/^#[\da-f]{6}$/iu.test(args[i]?.[0]??''))return null;
  }else if(upright&&Number.isInteger(ops.setTextRenderingMode)&&fn[i]===ops.setTextRenderingMode){
   if(args[i]?.[0]!==0)return null;
  }else if(Number.isInteger(ops.setFont)&&fn[i]===ops.setFont){
   const [font,size]=args[i]??[];
   if(typeof font!=='string'||!font||!Number.isFinite(size)||size<=0||size>100)return null;
   fontSize=size;
  }else if(Number.isInteger(ops.dependency)&&fn[i]===ops.dependency){
   // PDF.js dependency waits for named font/object data; it does not execute
   // a CanvasGraphics positioning command.
   if(!Array.isArray(args[i])||!args[i].length||!args[i].every(x=>typeof x==='string'&&x.length))return null;
  }else if(!allowed.has(fn[i]))return null;
  else if(fn[i]===ops.showText)fresh=false;
  else if(upright&&!Number.isFinite(args[i]?.[0]))return null;
 }
 return matrix&&(!upright||fresh)?{matrix,fontSize}:null;
}
// Display-space geometry for a single complete native glyph operation. No
// geometry is recovered from OCR or from a user-supplied PDF name.
export function rotatedNativeFrame(source,items,list,ops,viewport,rotation){
 return nativeTextFrame(source,items,list,ops,viewport,rotation,false);
}
export function uprightNativeFrame(source,items,list,ops,viewport){
 return nativeTextFrame(source,items,list,ops,viewport,0,true);
}
function nativeTextFrame(source,items,list,ops,viewport,rotation,upright){
 if(!(upright?rotation===0:[90,180,270].includes(rotation))||!source||source.length>85)return null;
 const found=items.filter(x=>x.str?.trim()===source&&x.dir==='ltr');
 if(found.length!==1)return null;
 const {transform,width}=found[0], [a,b,c,d,e,f]=viewport.transform,[g,h,i,j,k,l]=transform;
 const [xv,yv,xw,yw,x,y]=[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];
 if(![xv,yv,xw,yw,x,y,width].every(Number.isFinite)||xv<=0||yw>=0||Math.abs(yv)>.01||Math.abs(xw)>.01)return null;
 const {fnArray:fn,argsArray:args}=list, indices=[];
 const resets=new Set([ops.setTextMatrix,ops.moveText].filter(Number.isInteger));
 const nextAllowed=new Set([ops.endText,ops.moveText,ops.setFont,ops.setCharSpacing,ops.setWordSpacing,
  ...(upright?[ops.setLeading,ops.nextLine,ops.setLeadingMoveText,ops.setFillRGBColor,ops.setStrokeRGBColor]:[])].filter(Number.isInteger));
 for(let n=1;n<fn.length-1;n++){
  if(fn[n]!==ops.showText||!Array.isArray(args[n]?.[0])||args[n][0].map(v=>v?.unicode??'').join('').trim()!==source)continue;
  // Count all matching glyph groups, not merely the syntactically eligible one.
  const legacy=fn[n-1]===ops.setTextMatrix&&fn[n+1]===ops.endText;
  const exact=raw=>raw?.length===6&&transform.every((v,i)=>Math.abs(v-raw[i])<.05);
  const legacyMatch=legacy&&exact(args[n-1]?.[0]);
  const state=!legacyMatch&&(upright||resets.has(fn[n-1]))&&nextAllowed.has(fn[n+1])?nativeLineMatrix(fn,args,ops,n,upright):null;
  const scaled=state?.fontSize?state.matrix.map((v,i)=>i<4?v*state.fontSize:v):null;
  const matched=legacyMatch||exact(state?.matrix)||exact(scaled);
  indices.push({n,matched,legacy:legacyMatch});
 }
 let selected=indices.length===1&&indices[0].matched?indices[0]:null;
 // A PDF.js native text item can straddle adjacent glyph operations. Count
 // every raw exact group regardless of its matrix, including a duplicate
 // beside one standalone showText. No state admissibility can hide it.
 const between=new Set([ops.showText,ops.setCharSpacing,ops.setWordSpacing,ops.moveText].filter(Number.isInteger));
 const glyphText=n=>Array.isArray(args[n]?.[0])?args[n][0].map(v=>v?.unicode??'').join(''):null;
 let rawMatches=0;
 for(let n=1;n<fn.length-1;n++){
  if(fn[n]!==ops.showText)continue;
  const parts=[];
  for(let j=n;j<Math.min(fn.length-1,n+13);j++){
   if(!between.has(fn[j]))break;
   if(fn[j]!==ops.showText)continue;
   const text=glyphText(j);if(text===null)break;
   parts.push(text);if(parts.length>3)break;
   if(parts.length>=2&&(parts.join('').trim()===source||parts.join(' ').trim()===source))rawMatches++;
  }
 }
 if(selected&&rawMatches!==0)return null;
 // The actual paint stage removes every member together and proves the entire
 // source rectangle became blank while all outside pixels stayed unchanged.
 if(!selected&&!indices.length){
  if(rawMatches!==1)return null;
  const groups=[];
  const exact=raw=>raw?.length===6&&transform.every((v,i)=>Math.abs(v-raw[i])<.05);
  const exactState=state=>exact(state?.matrix)||Boolean(state?.fontSize&&exact(state.matrix.map((v,i)=>i<4?v*state.fontSize:v)));
  for(let n=1;n<fn.length-1;n++){
   if(fn[n]!==ops.showText||!upright&&!resets.has(fn[n-1]))continue;
   const state=nativeLineMatrix(fn,args,ops,n,upright);
   if(!exactState(state))continue;
   const parts=[],glyphOps=[];
   for(let j=n;j<Math.min(fn.length-1,n+13);j++){
    if(!between.has(fn[j]))break;
    if(fn[j]===ops.showText){
     const text=glyphText(j);if(text===null)break;
     if(j>n&&Number.isInteger(ops.moveText)&&fn[j-1]===ops.moveText){
      const next=nativeLineMatrix(fn,args,ops,j,upright);
      if(!next||next.matrix.slice(0,4).some((v,i)=>Math.abs(v-state.matrix[i])>=.05))break;
      const [xx,yy]=viewport.convertToViewportPoint(next.matrix[4],next.matrix[5]);
      if(Math.abs(yy-y)>=.1||xx<x-.1||xx>x+width*viewport.scale+.1)break;
     }
     parts.push(text);glyphOps.push(j);
     if(parts.length>3)break;
     if(parts.length>=2&&(parts.join('').trim()===source||parts.join(' ').trim()===source)&&nextAllowed.has(fn[j+1]))
      groups.push({n,group:glyphOps.slice(),matched:true,legacy:false});
    }
   }
  }
  if(groups.length===1)selected=groups[0];
 }
 if(!selected)return null;
 const rect=[Math.floor(x),Math.floor(y+yw),Math.ceil(x+width*viewport.scale),Math.ceil(y-yw*.22)];
 const [L,T,R,B]=rect;
 if(L<0||T<0||R>viewport.width||B>viewport.height||R-L<8||B-T<10)return null;
 return {only:selected.n,...(selected.group?{group:selected.group}:{}),rect,displayHeight:-yw,stampOrigin:viewport.convertToPdfPoint(L,B),...(!selected.legacy?{stateBound:true}:{})};
}

export function splitNativeFromWhitePage(before,clean,width,rect,{blackInk=false}={}){
 if(before.length!==clean.length||before.length%4||!Number.isSafeInteger(width)||width<1)return false;
 const [L,T,R,B]=rect;let removed=0,strong=0;
 for(let k=0;k<before.length;k+=4){
  const x=k/4%width,y=Math.floor(k/4/width),inside=x>=L&&x<R&&y>=T&&y<B;
  if(inside&&(clean[k]!==255||clean[k+1]!==255||clean[k+2]!==255||clean[k+3]!==255))return false;
  if(before[k]===clean[k]&&before[k+1]===clean[k+1]&&before[k+2]===clean[k+2]&&before[k+3]===clean[k+3])continue;
  if(!inside)return false;
  if(blackInk){
   const r=before[k],g=before[k+1],b=before[k+2];
   if(before[k+3]!==255||Math.max(r,g,b)-Math.min(r,g,b)>2)return false;
   if(Math.max(r,g,b)<=35)strong++;
  }
  removed++;
 }
 return removed>=12&&(!blackInk||strong>0);
}

// Per-page work is divided into bounded, sequential batches. Yield before the
// fifth attempt, including failed proofs. Never omit an eligible row merely
// because four previous rows were visited. Ownership remains one task only.
export function createRotatedNativeBatches({stopped=()=>false,yieldBatch=()=>new Promise(resolve=>setTimeout(resolve,0))}={}){
 let attempted=0,active=false;
 return {async run(task){
  if(active||stopped()||typeof task!=='function')return false;
  active=true;
  try{
   if(attempted===4){await yieldBatch();attempted=0;}
   if(stopped())return false;
   attempted++;
   const result=await task();
   return !stopped()&&result===true;
  }finally{active=false;}
 }};
}

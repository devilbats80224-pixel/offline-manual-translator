const exactText=s=>s.trim().normalize('NFKC').replace(/\s+/gu,' ');
const glyphText=raw=>Array.isArray(raw?.[0])?raw[0].map(g=>g?.unicode||'').join(''):'';
// The only additional binding allowed is an initial, unrotated text row
// with a single split punctuation mark. No guessed position after painting,
// arbitrary concatenation, or omission of a glyph that advances a later run.
function initialPunctuationPair(list,ops,item){
 const stateOnly=new Set([ops.beginMarkedContentProps,ops.endMarkedContent,ops.dependency,
  ops.setFillRGBColor,ops.setFont,ops.setCharSpacing,ops.setWordSpacing]);
 const matches=[];
 for(const [start,op] of list.fnArray.entries()){
  if(op!==ops.moveText)continue;
  const move=list.argsArray[start];
  if(!move||move.length!==2||!Array.from(move).every(Number.isFinite)||
    Math.abs(move[0]-item.transform[4])>.05||Math.abs(move[1]-item.transform[5])>.05)continue;
  let opened=false,scale=0;
  for(let i=start-1;i>=Math.max(0,start-24);i--){
   const at=list.fnArray[i];
   if(at===ops.beginText){opened=true;break;}
   if(!stateOnly.has(at))break;
   if(at===ops.setFont&&!scale)scale=list.argsArray[i]?.[1];
  }
  if(!opened||!Number.isFinite(scale)||scale<=0||
     Math.abs(scale-item.transform[0])>.05||Math.abs(scale-item.transform[3])>.05)continue;
  const indexes=[];let text='',reset=false;
  for(let i=start+1;i<Math.min(list.fnArray.length,start+12);i++){
   const at=list.fnArray[i];
   if(at===ops.showText){
    const glyphs=glyphText(list.argsArray[i]);
    if(!glyphs||indexes.length>=2||(!indexes.length&&!/[A-Za-z]/u.test(glyphs))||
       (indexes.length===1&&!/^[.:;!?]$/u.test(exactText(glyphs))))break;
    indexes.push(i);text+=glyphs;
   }else if(at===ops.setCharSpacing||at===ops.setWordSpacing||(indexes.length===2&&at===ops.setFont))continue;
   else {
    reset=at===ops.endText||at===ops.moveText||at===ops.setTextMatrix;
    break;
   }
  }
  if(reset&&indexes.length===2&&exactText(text)===exactText(item.str))matches.push(indexes);
 }
 return matches.length===1?matches[0]:null;
}
// A PDF line move resets the glyph cursor from its independent line origin.
// Follow only one local, axis-aligned BT scope; unsupported state invalidates it.
function relativeNativeRow(list,ops,item){
 const pass=new Set([ops.dependency,ops.setCharSpacing,ops.setWordSpacing,
  ops.setFillRGBColor,ops.setStrokeRGBColor,ops.beginMarkedContentProps,ops.endMarkedContent]);
 const position=new Set([ops.moveText,ops.setLeadingMoveText,ops.setTextMatrix,ops.endText]);
 const matches=[];let matrix,dx=0,dy=0,font=null,size=0,relative=false,inText=false;
 for(const [i,op] of list.fnArray.entries()){
  const args=list.argsArray[i];
  if(op===ops.beginText){inText=true;matrix=null;dx=dy=0;font=null;size=0;relative=false;continue;}
  if(!inText)continue;
  if(op===ops.endText){inText=false;continue;}
  if(op===ops.setFont){[font,size]=args??[];continue;}
  if(op===ops.setTextMatrix){
   const m=args?.[0];
   matrix=m?.length===6&&Array.from(m).every(Number.isFinite)&&m[0]>0&&m[3]>0&&m[1]===0&&m[2]===0?m:null;
   dx=dy=0;relative=false;continue;
  }
  if(op===ops.moveText||op===ops.setLeadingMoveText){
   if(args?.length!==2||!Array.from(args).every(Number.isFinite)){inText=false;continue;}
   dx+=args[0];dy+=args[1];relative=true;continue;
  }
  if(op===ops.showText){
   if(matrix&&relative&&font===item.fontName&&Number.isFinite(size)&&size>0&&exactText(glyphText(args))===exactText(item.str)){
    const [sx,,,sy,ox,oy]=matrix,geometric=[sx*size,0,0,sy*size,ox+sx*dx,oy+sy*dy];
    if(geometric.every((value,j)=>Math.abs(value-item.transform[j])<.05)){
     let reset=false;
     for(let j=i+1;j<Math.min(i+20,list.fnArray.length);j++){
      const at=list.fnArray[j];
      if(position.has(at)){reset=true;break;}
      if(at!==ops.setFont&&!pass.has(at))break;
     }
     if(reset)matches.push([i]);
    }
   }
   // A second paint on this line consumes glyph advances, which are not inferred.
   relative=false;continue;
  }
  if(!pass.has(op))inText=false;
 }
 return matches.length===1?matches[0]:null;
}
function knownVisibleMembership(oc,row){
 if(!row||row.type!=='OCMD'||row.expression!==null||
    ![null,'AnyOn','AllOn','AnyOff','AllOff'].includes(row.policy)||
    !Array.isArray(row.ids)||!row.ids.length||row.ids.length>16||
    new Set(row.ids).size!==row.ids.length||typeof oc?.getGroup!=='function'||typeof oc?.isVisible!=='function')return false;
 return row.ids.every(id=>typeof id==='string'&&/^\d+R$/u.test(id)&&Boolean(oc.getGroup(id)))&&oc.isVisible(row)===true;
}

// Experimental bounded fallback. Operator ownership is independently corroborated by
// the full unfiltered page, complement masks, and exact pixel reconstruction.
export async function provePdfRegionLayers(page,{list,items,v,box,OPS,makeCanvas,annotationMode,optionalContentConfigPromise}) {
 const {x:fx,y:fy,w:fw,h:fh}=box,x=Math.floor(fx),y=Math.floor(fy);
 const w=Math.ceil(fx+fw)-x,h=Math.ceil(fy+fh)-y;
 if(typeof page.render!=='function'||!optionalContentConfigPromise||v.width*v.height>4_000_000||
    !Number.isSafeInteger(w*h*4)||x+w>v.width||y+h>v.height)return null;
 const names=['dependency','save','restore','transform','beginText','endText','setFont','setCharSpacing',
  'setWordSpacing','setTextMatrix','moveText','setLeadingMoveText','setFillRGBColor','setStrokeRGBColor',
  'setLineWidth','setLineCap','setMiterLimit','setLineJoin','setFlatness','beginMarkedContentProps','endMarkedContent',
  'setDash','closePath','setLeading','nextLine','clip'];
 const state=new Set(names.map(k=>OPS[k]).filter(Number.isSafeInteger));
 const textOp=OPS.showText,paint=new Set([OPS.constructPath,OPS.paintImageXObject]);
 const deconstructed=new Set([OPS.fill,OPS.stroke,OPS.endPath]);
 let optionalContent=null,nested=0,paintDepth=0;
 for(const [i,op] of list.fnArray.entries()){
  const args=list.argsArray[i];
  if(op===OPS.beginMarkedContentProps){
   if(typeof args?.[0]!=='string')return null;
   if(args[0]==='OC'){
    optionalContent??=await optionalContentConfigPromise;
    if(!knownVisibleMembership(optionalContent,args[1]))return null;
   }
   nested++;
  }
  else if(op===OPS.endMarkedContent){if(--nested<0)return null;}
  else if(op===OPS.save)paintDepth++;
  else if(op===OPS.restore&&--paintDepth<0)return null;
  if(op===OPS.setLineCap&&(args?.length!==1||![0,1,2].includes(args[0])))return null;
  if(op===OPS.constructPath&&!deconstructed.has(args?.[0]))return null;
  if(op!==textOp&&!state.has(op)&&!paint.has(op))return null;
 }
 if(nested||paintDepth)return null;
 const selected=[];
 for(const a of items){
  if(typeof a.str!=='string'||!a.str.trim())continue;
  const m=a.transform;
  if(m?.length!==6||!Array.from(m).every(Number.isFinite)||a.dir!=='ltr'||m[1]!==0||m[2]!==0||
     m[0]<=0||m[3]<=0||!(a.width>0&&a.height>0))continue;
  const [left,base]=v.convertToViewportPoint(m[4],m[5]),right=left+a.width*v.scale;
  const top=base-a.height*v.scale,bottom=base+a.height*.3*v.scale;
  if(left>x&&right<x+w&&top>y&&bottom<y+h)selected.push({a,left,right,base,top,bottom});
 }
 if(!selected.length||selected.length>12||!selected.some(({a})=>/\p{Letter}/u.test(a.str)))return null;
 selected.sort((a,b)=>a.left-b.left);
 for(const [i,a] of selected.entries()){
  if(Math.abs(a.base-selected[0].base)>.5||
     (i&&((a.left-selected[i-1].right)<-.5||(a.left-selected[i-1].right)>a.a.height*v.scale*.6)))return null;
 }
 const key=exactText;
 const chosen=new Set();
 for(const {a} of selected){
  const indexes=[];
  for(const [i,op] of list.fnArray.entries()){
   if(op!==textOp||!Array.isArray(list.argsArray[i]?.[0]))continue;
   if(key(list.argsArray[i][0].map(g=>g?.unicode||'').join(''))!==key(a.str))continue;
   const mat=list.fnArray[i-1]===OPS.setTextMatrix&&list.argsArray[i-1]?.[0];
   if(mat?.length!==6)continue;
   const matches=scale=>Array.from(mat).every((q,j)=>Math.abs(q*(j<4?scale:1)-a.transform[j])<.05);
   let fontSize=0;
   for(let j=i-2;j>=0&&list.fnArray[j]!==OPS.beginText;j--){
    if(list.fnArray[j]===OPS.setFont){fontSize=list.argsArray[j]?.[1];break;}
    if(list.fnArray[j]===OPS.transform||list.fnArray[j]===OPS.restore||list.fnArray[j]===OPS.save)break;
   }
   if(matches(1)||(Number.isFinite(fontSize)&&fontSize>0&&matches(fontSize)))indexes.push(i);
  }
  const bound=indexes.length===1?indexes:indexes.length===0?(initialPunctuationPair(list,OPS,a)??relativeNativeRow(list,OPS,a)):null;
  if(!bound||bound.some(i=>chosen.has(i)))return null;
  for(const i of bound)chosen.add(i);
 }
 const paper=makeCanvas(w,h),full=makeCanvas(Math.ceil(v.width),Math.ceil(v.height));
 const render=async(canvas,background,operationsFilter,offset=true)=>{
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.clearRect(0,0,canvas.width,canvas.height);

  await page.render({canvas,background,viewport:v,annotationMode,optionalContentConfigPromise,
   transform:offset?[1,0,0,1,-x,-y]:null,operationsFilter}).promise;
  return ctx.getImageData(offset?0:x,offset?0:y,w,h);
 };
 const transparent='rgba(0,0,0,0)',otherFilter=i=>!chosen.has(i);
 const targetFilter=(i,ops)=>chosen.has(i)||(ops.fnArray[i]!==textOp&&
   (!paint.has(ops.fnArray[i])||ops.fnArray[i]===OPS.constructPath&&ops.argsArray[i]?.[0]===OPS.endPath));
 let ok=false;
 try{
  const independent=await render(full,'white',null,false);
  full.width=full.height=0;
  const original=await render(paper,'white');
  const equal=(a,b)=>a.every((v,i)=>v===b[i]);
  if(!equal(original.data,independent.data))return null;
  const base=await render(paper,'white',otherFilter),occupied=await render(paper,transparent,otherFilter);
  const target=await render(paper,transparent,targetFilter);
  // A second offscreen canvas repeats browser source-over math. Compare all channels exactly.
  const separate=makeCanvas(w,h);
  try{
   const ctx=paper.getContext('2d'),other=separate.getContext('2d');
   ctx.putImageData(base,0,0);other.putImageData(target,0,0);ctx.drawImage(separate,0,0);
   if(!equal(ctx.getImageData(0,0,w,h).data,original.data))return null;
   let ink=0,changed=0;
   for(let i=0;i<target.data.length;i+=4){
    const diff=original.data[i]!==base.data[i]||original.data[i+1]!==base.data[i+1]||
     original.data[i+2]!==base.data[i+2]||original.data[i+3]!==base.data[i+3];
    if(diff)changed++;
    if(target.data[i+3]){if(occupied.data[i+3])return null;ink++;}
    else if(diff)return null;
   }
   if(!ink||!changed)return null;
   ctx.putImageData(original,0,0);
  }finally{separate.width=separate.height=0;}
  const nativeText=selected.map((s,i)=>i&&!s.a.str.match(/^\s*[\p{Punctuation}]/u)&&
    s.left-selected[i-1].right>.6?' '+s.a.str:s.a.str).join('').trim();
  ok=true;
  return {canvas:paper,nativeText,layers:{original,base,occupied:occupied.data,target:target.data,
    band:{left:selected[0].left-x,top:Math.min(...selected.map(s=>s.top))-y,
     right:selected.at(-1).right-x,baseline:selected[0].base-y,bottom:Math.max(...selected.map(s=>s.bottom))-y}}};
 }finally{full.width=full.height=0;if(!ok)paper.width=paper.height=0;}
}

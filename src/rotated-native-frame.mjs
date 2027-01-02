// PDF Td moves the text-line matrix, not the current advanced glyph cursor.
// Reconstruct only the observed bounded text-state dialect. Unknown state
// operations fail closed; source matrix tolerance is unchanged.
export function nativeLineMatrix(fn,args,ops,index,upright=false){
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
           // TD uses the text-line matrix just like Td. Rotated proof only
           // admits the observed immediate reset before its exact glyph op.
           (upright||i===index-1)&&Number.isInteger(ops.setLeadingMoveText)&&fn[i]===ops.setLeadingMoveText||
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
   if(typeof font!=='string'||!font||!Number.isFinite(size)||size<=0)return null;
   fontSize=size;
  }else if(Number.isInteger(ops.dependency)&&fn[i]===ops.dependency){
   // PDF.js dependency waits for named font/object data; it does not execute
   // a CanvasGraphics positioning command.
   if(!Array.isArray(args[i])||!args[i].length||!args[i].every(x=>typeof x==='string'&&x.length))return null;
  }else if(!upright&&Number.isInteger(ops.setFlatness)&&fn[i]===ops.setFlatness){
   // PDF.js CanvasGraphics.setFlatness is a positioning-neutral no-op in
   // the pinned renderer. Admit only its actual bounded numeric operand;
   // unknown graphics/text state and positioning mismatches still refuse.
   if(!Array.isArray(args[i])||args[i].length!==1||!Number.isFinite(args[i][0])||args[i][0]<0||args[i][0]>100)return null;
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
// Exact lexical source normalization only. A printed ASCII space may carry
// an actual glyph (including PDF.js isSpace=false); every such operation is
// retained in the selected counterfactual and must pass the unchanged full
// pixel/neighbor proof. No Unicode-empty glyph or extra word may be inferred.
const asciiSpaceBindings=new WeakMap();
const collapseAsciiSpaces=t=>typeof t==='string'&&!/[^\S ]/u.test(t)?t.replace(/^ +| +$/gu,'').replace(/ {2,}/gu,' '):null;
const normalizedAsciiSource=(raw,source)=>typeof raw==='string'&&/ {2,}/u.test(raw)&&raw.trim()!==source&&collapseAsciiSpaces(raw)===source;
export function rotatedNativeAsciiSpaceFrame(source,items,list,ops,viewport,rotation){
 if(typeof source!=='string'||!source.includes(' ')||collapseAsciiSpaces(source)!==source)return null;
 const snapshot=adjacentOperatorSnapshot(list);if(!snapshot||rotatedNativeFrame(source,items,snapshot.list,ops,viewport,rotation))return null;
 const frame=nativeTextFrame(source,items,snapshot.list,ops,viewport,rotation,false,false,null,true);
 if(!frame?.stateBound)return null;
 const group=frame.group??[frame.only],{fnArray:fn,argsArray:args}=snapshot.list;
 // No skipped visible glyph, empty decoded Unicode or changed operand is
 // treated as spacing. The group is a unique consecutive raw show sequence.
 const text=i=>{const a=args[i];if(fn[i]!==ops.showText||!Array.isArray(a)||a.length!==1||!Array.isArray(a[0])||!a[0].length||a[0].length>1024||!a[0].every(v=>Number.isFinite(v)||v&&typeof v.unicode==='string'&&v.unicode.length>0&&Number.isFinite(v.width)&&v.width>=0))return null;return a[0].map(v=>typeof v==='number'?'':v.unicode).join('');};
 const pieces=group.map(text);if(pieces.some(v=>v===null)||!normalizedAsciiSource(pieces.join(''),source))return null;
 const shows=fn.flatMap((op,i)=>op===ops.showText?[i]:[]),matches=[];
 for(let a=0;a<shows.length;a++){
  let raw='';for(let b=a;b<Math.min(a+3,shows.length);b++){
   const q=text(shows[b]);if(q===null)break;raw+=q;
   const normalized=collapseAsciiSpaces(raw);
   if(normalized===null||!source.startsWith(normalized))break;
   if(normalized===source)matches.push(shows.slice(a,b+1));
  }
 }
 if(matches.length!==1||JSON.stringify(matches[0])!==JSON.stringify(group))return null;
 // The grouped path may include a space-only show, but each later raw show
 // must start at its independently reset text-line matrix, same font scale,
 // and in monotonically ordered advance bounds. No skipped cursor effects.
 if(group.length>1){let last=null,first=null;
  for(const n of group){
   if(fn[n-1]!==ops.moveText&&fn[n-1]!==ops.setTextMatrix)return null;
   const state=nativeLineMatrix(fn,args,ops,n,false);if(!state)return null;
   const point=viewport.convertToViewportPoint(...state.matrix.slice(4));
   if(!point?.every(Number.isFinite)||first&&(state.fontSize!==first.fontSize||state.matrix.slice(0,4).some((v,i)=>Math.abs(v-first.matrix[i])>=.05)||point[0]<=last[0]||Math.abs(point[1]-last[1])>=.1)||point[0]<frame.rect[0]-.1||point[0]>frame.rect[2]+.1)return null;
   first??=state;last=point;
  }
 }
 const normalized=Object.freeze({...frame,rect:Object.freeze(frame.rect.slice()),stampOrigin:Object.freeze(frame.stampOrigin.slice()),...(frame.group?{group:Object.freeze(frame.group.slice())}:{}),normalizedAsciiSpaces:true});asciiSpaceBindings.set(normalized,snapshot.seal);return normalized;
}
export function sameRotatedAsciiSpaceSource(frame,first,second){
 const sealed=asciiSpaceBindings.get(frame);return !!sealed&&adjacentOperatorSnapshot(first)?.seal===sealed&&adjacentOperatorSnapshot(second)?.seal===sealed;
}

// A final showText may start at the *advanced* glyph cursor, rather than
// the text-line matrix. Strictly bind only the observed horizontal standard
// font dialect; omitting a terminal show cannot move a later glyph in this BT.
const terminalBindings=new WeakMap();
export function rotatedTerminalNativeFrame(source,items,list,ops,viewport,rotation,resolveFont){
 const snapshot=adjacentOperatorSnapshot(list);
 if(!snapshot||typeof resolveFont!=='function')return null;
 const frame=nativeTextFrame(source,items,snapshot.list,ops,viewport,rotation,false,false,resolveFont);
 if(!frame?.terminalCursor)return null;
 terminalBindings.set(frame,snapshot.seal);
 return frame;
}
export function sameRotatedTerminalCursor(frame,first,second){
 const sealed=terminalBindings.get(frame);
 return !!sealed&&adjacentOperatorSnapshot(first)?.seal===sealed&&adjacentOperatorSnapshot(second)?.seal===sealed;
}
function terminalCursorMatrix(fn,args,ops,index,resolveFont,source,nativeWidth){
 if(fn[index+1]!==ops.endText||!(args[index+1]===null||Array.isArray(args[index+1])&&args[index+1].length===0))return null;
 const earlierUnsupported=new Set([ops.setHScale,ops.setTextRise,ops.setTextRenderingMode,ops.setGState,
  ops.paintFormXObjectBegin,ops.paintFormXObjectEnd,ops.beginGroup,ops.endGroup].filter(Number.isInteger));
 if(fn.slice(0,index).some(op=>earlierUnsupported.has(op)))return null;
 const state=nativeLineMatrix(fn,args,ops,index,false);
 if(!state?.fontSize)return null;
 let start=index-1;while(start>=0&&fn[start]!==ops.beginText&&index-start<=256)start--;
 if(start<0||fn[start]!==ops.beginText)return null;
 let fontSize,fontID,cs,ws,advance=0,valid=false,shown=0,knownFont=false;
 const priorGlyphs=[];
 const finiteArg=a=>Array.isArray(a)&&a.length===1&&Number.isFinite(a[0])&&Math.abs(a[0])<=1000;
 for(let i=start+1;i<index;i++){
  const op=fn[i],a=args[i];
  if(op===ops.setFont){
   if(!Array.isArray(a)||a.length!==2||typeof a[0]!=='string'||!a[0]||
      !Number.isFinite(a[1])||a[1]<=0)return null;
   let font;try{font=resolveFont(a[0]);}catch{return null;}
   const matrix=font?.fontMatrix;
   if(font?.vertical!==false||font?.isType3Font!==false||!Array.isArray(matrix)||matrix.length!==6||
      !matrix.every((v,j)=>v===[.001,0,0,.001,0,0][j]))return null;
   fontID=a[0];fontSize=a[1];knownFont=true;
  }else if(op===ops.setCharSpacing||op===ops.setWordSpacing){
   if(!finiteArg(a))return null;
   if(op===ops.setCharSpacing)cs=a[0];else ws=a[0];
  }else if(op===ops.setTextMatrix||op===ops.moveText){
   advance=0;valid=true;shown=0;
  }else if(Number.isInteger(ops.setLeadingMoveText)&&op===ops.setLeadingMoveText){
   return null; // Existing immediate TD dialect remains separate.
  }else if(op===ops.showText){
   // Record earlier glyph/font identities independently of the cursor reset.
   // Selected output may not introduce an unseen or contradictory mapping.
   const previous=a?.[0];
   if(knownFont&&Array.isArray(a)&&a.length===1&&Array.isArray(previous)&&previous.length<=512)
    for(const glyph of previous)if(glyph&&typeof glyph==='object')priorGlyphs.push([fontID,glyph]);
   if(priorGlyphs.length>8192)return null;
   if(!valid)continue;
   if(!knownFont||!Number.isFinite(cs)||!Number.isFinite(ws)){valid=false;continue;}
   const glyphs=a?.[0];
   if(!Array.isArray(a)||a.length!==1||!Array.isArray(glyphs)||!glyphs.length||glyphs.length>512||++shown>16)return null;
   for(const glyph of glyphs){
    if(!glyph||typeof glyph!=='object'||!Number.isFinite(glyph.width)||glyph.width<0||
       typeof glyph.isSpace!=='boolean'||glyph.isRotated!==false||glyph.accent||glyph.vmetric)return null;
    advance+=glyph.width*fontSize*.001+(glyph.isSpace?ws:0)+cs;
    if(!Number.isFinite(advance))return null;
   }
  }
  // The separate exact line-matrix parser has already refused every other
  // operation except finite dependency/flatness and known positioning state.
 }
 if(!valid||!shown||!knownFont||fontSize!==state.fontSize||!Number.isFinite(cs)||!Number.isFinite(ws)||advance===0)return null;
 // The selected show is itself a complete, independently observed native
 // item. Its glyphs have no whitespace/TJ/exotic state and match the
 // already-observed same-font mapping. For this narrow plain alphabet,
 // PDF.js native width ends at the final glyph (not trailing char spacing).
 const selected=args[index],glyphs=selected?.[0],simple=g=>g&&typeof g==='object'&&
  typeof g.unicode==='string'&&/^[!-~]$/u.test(g.unicode)&&typeof g.fontChar==='string'&&
  Array.from(g.fontChar).length===1&&g.fontChar.trim()!==''&&g.isInFont===true&&g.isSpace===false&&
  g.isRotated===false&&!g.accent&&!g.vmetric&&g.operatorListId===undefined&&
  Number.isFinite(g.width)&&g.width>0;
 if(!Array.isArray(selected)||selected.length!==1||!Array.isArray(glyphs)||!glyphs.length||
    !glyphs.every(simple)||glyphs.map(g=>g.unicode).join('')!==source||Math.abs(cs)>.05||ws!==0)return null;
 for(const glyph of glyphs){
  const prior=priorGlyphs.filter(([id,g])=>id===fontID&&g.unicode===glyph.unicode);
  if(!prior.length||prior.some(([,g])=>!simple(g)||g.fontChar!==glyph.fontChar||g.width!==glyph.width))return null;
 }
 const [a,b,c,d,x,y]=state.matrix;
 if(Math.abs(Math.hypot(a,b)-1)>.00001||Math.abs(Math.hypot(c,d)-1)>.00001||Math.abs(a*c+b*d)>.00001)return null;
 const width=glyphs.reduce((sum,g)=>sum+g.width*fontSize*.001,0)+(glyphs.length-1)*cs;
 if(!Number.isFinite(nativeWidth)||!Number.isFinite(width)||Math.abs(nativeWidth-width)>.0001)return null;
 return [a*fontSize,b*fontSize,c*fontSize,d*fontSize,x+a*advance,y+b*advance];
}
// Full selected source text with a font inherited across earlier BT/ET and
// balanced q/Q. This is a separate source-only dialect: no guessed blank
// glyph, no partial operator, no cursor advance in a following line.
const inheritedFontFrames=new WeakMap();
function inheritedTextState(list,ops,index){
 const {fnArray:fn,argsArray:args}=list,stack=[];
 let state={font:null,size:null,cs:null,ws:null},bt=false;
 const noArgs=a=>a===null||Array.isArray(a)&&a.length===0;
 const finite=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
 const neutral=new Set([ops.dependency,ops.setFillRGBColor,ops.constructPath,ops.setTextMatrix,ops.moveText,ops.setFlatness,ops.showText].filter(Number.isInteger));
 for(let i=0;i<index;i++){
  const op=fn[i],a=args[i];
  if(op===ops.save){if(bt||!noArgs(a)||stack.length>=32)return null;stack.push({...state});}
  else if(op===ops.restore){if(bt||!noArgs(a)||!stack.length)return null;state=stack.pop();}
  else if(op===ops.beginText){if(bt||!noArgs(a))return null;bt=true;}
  else if(op===ops.endText){if(!bt||!noArgs(a))return null;bt=false;}
  else if(op===ops.setFont){if(!bt||!Array.isArray(a)||a.length!==2||typeof a[0]!=='string'||!a[0]||!Number.isFinite(a[1])||a[1]<=0)return null;state.font=a[0];state.size=a[1];}
  else if(op===ops.setCharSpacing||op===ops.setWordSpacing){if(!bt||!finite(a,1)||Math.abs(a[0])>1000)return null;state[op===ops.setCharSpacing?'cs':'ws']=a[0];}
  else if(op===ops.transform){if(bt||!stack.length||!finite(a,6))return null;}
  else if([ops.clip,ops.eoClip,ops.paintImageXObject].includes(op)){if(bt||!stack.length)return null;}
  else if(!neutral.has(op))return null;
  else if([ops.setTextMatrix,ops.moveText,ops.showText].includes(op)&&!bt)return null;
  else if(op===ops.setFlatness&&(!finite(a,1)||a[0]<0||a[0]>100))return null;
  else if(op===ops.dependency&&(!Array.isArray(a)||!a.length||!a.every(v=>typeof v==='string'&&v.length)))return null;
 }
 return bt&&stack.length===0&&state.font&&Number.isFinite(state.size)&&Number.isFinite(state.cs)&&Number.isFinite(state.ws)?state:null;
}
export function rotatedInheritedNativeFrame(source,items,list,ops,viewport,rotation,resolveFont){
 try{
  if(typeof resolveFont!=='function'||typeof source!=='string'||!source||source.trim()!==source)return null;
  const snap=adjacentOperatorSnapshot(list);if(!snap)return null;
  const {fnArray:fn,argsArray:args}=snap.list,owners=items.filter(q=>q.str===source&&q.dir==='ltr');if(owners.length!==1)return null;
  const item=owners[0],matches=[];for(let n=1;n<fn.length-4;n++){if(fn[n]===ops.showText&&Array.isArray(args[n]?.[0])&&args[n][0].map(g=>g?.unicode??'').join('')===source)matches.push(n);}
  if(matches.length!==1)return null;const n=matches[0],glyphs=args[n][0],state=inheritedTextState(snap.list,ops,n);
  if(!state||state.font!==item.fontName||!nativeLineMatrix(fn,args,ops,n,false)||nativeLineMatrix(fn,args,ops,n,false).fontSize!==null||fn[n-1]!==ops.setTextMatrix||fn[n+1]!==ops.setFont||fn[n+2]!==ops.setLeadingMoveText||fn[n+3]!==ops.showText||fn[n+4]!==ops.endText||args[n+4]!==null)return null;
  const font=resolveFont(state.font),matrix=font?.fontMatrix;if(font?.vertical!==false||font?.isType3Font!==false||!Array.isArray(matrix)||!matrix.every((v,i)=>v===[.001,0,0,.001,0,0][i])||matrix.length!==6)return null;
  const expectedMatrix=matrix.slice();let fontLive=true;
  const fontCurrent=()=>{try{return fontLive=fontLive&&resolveFont(state.font)===font&&font.vertical===false&&font.isType3Font===false&&font.fontMatrix===matrix&&matrix.length===expectedMatrix.length&&expectedMatrix.every((v,i)=>matrix[i]===v);}catch{return fontLive=false;}};
  if(!Array.isArray(args[n])||args[n].length!==1||glyphs.length<1||!glyphs.every(g=>g&&typeof g==='object'&&typeof g.unicode==='string'&&/^[ -~®]$/u.test(g.unicode)&&typeof g.fontChar==='string'&&Array.from(g.fontChar).length===1&&typeof g.isSpace==='boolean'&&g.isRotated===false&&!g.accent&&!g.vmetric&&Number.isFinite(g.width)&&g.width>0&&(g.isInFont===true||g.isInFont===false&&g.unicode===' ')))return null;
  const width=glyphs.reduce((sum,g)=>sum+g.width*state.size*.001+(g.isSpace?state.ws:0),0)+(glyphs.length-1)*state.cs;if(!Number.isFinite(item.width)||!Number.isFinite(width)||Math.abs(width-item.width)>.0001)return null;
  // The successor has a real independently extracted item and reset frame.
  // Removing this complete show cannot feed the cursor into its TD reset.
  const next=args[n+3]?.[0];if(!Array.isArray(next)||!next.length)return null;const nextText=next.map(g=>g?.unicode??'').join('').trim();
  const following=rotatedNativeFrame(nextText,items,snap.list,ops,viewport,rotation);if(!following?.stateBound||following.only!==n+3||following.group||nextText===source)return null;
  const frame=nativeTextFrame(source,items,snap.list,ops,viewport,rotation,false,false,null,false,{n,size:state.size});if(!frame?.inheritedFont||!frame.stateBound||frame.only!==n||frame.group||!fontCurrent())return null;
  const frozen=Object.freeze({...frame,rect:Object.freeze(frame.rect.slice()),stampOrigin:Object.freeze(frame.stampOrigin.slice())});
  inheritedFontFrames.set(frozen,{seal:snap.seal,font:state.font,size:state.size,resolveFont,fontCurrent,source,items,item,transform:Array.from(item.transform),width:item.width,height:item.height,unknownSpaces:glyphs.filter(g=>g.isInFont!==true).length});
  return frozen;
 }catch{return null;}
}
export function sameRotatedInheritedNativeFrame(frame,first,second){
 try{const r=inheritedFontFrames.get(frame);if(!r||!r.fontCurrent()||r.item.str!==r.source||r.item.dir!=='ltr'||r.item.fontName!==r.font||r.item.width!==r.width||r.item.height!==r.height||r.item.transform?.length!==r.transform.length||!r.transform.every((v,i)=>r.item.transform[i]===v))return false;
 const owners=r.items.filter(i=>i.str===r.source&&i.dir==='ltr');return owners.length===1&&owners[0]===r.item&&adjacentOperatorSnapshot(first)?.seal===r.seal&&(first===second||adjacentOperatorSnapshot(second)?.seal===r.seal);}catch{return false;}
}

// Bind the actual completed unfiltered page display, rather than trying to
// equate the analysis image IDs to the separately numbered display IDs.
export function rotatedInheritedDisplayList({page,renderTask,canvas,viewport,current}={}){
 try{
  const r=renderTask?._internalRenderTask,list=r?.operatorList;
  const actualViewport=page.getViewport({scale:2.7});
  const valid=()=>current()===true&&[90,180,270].includes(page.rotate)&&viewport.rotation===page.rotate&&viewport.transform.length===actualViewport.transform.length&&viewport.transform.every((v,i)=>v===actualViewport.transform[i])&&renderTask._internalRenderTask===r&&r.commonObjs===page.commonObjs&&r.objs===page.objs&&r._pageIndex===page.pageNumber-1&&r.params.canvas===canvas&&r.params.viewport===viewport&&r.params.background==='white'&&r.params.transform===null&&r._operationsFilter===null&&r.running===false&&r.cancelled===false&&r.graphicsReady===true&&r.operatorList===list&&list.lastChunk===true&&r.operatorListIdx===list.fnArray.length&&list.fnArray.length===list.argsArray.length&&viewport.scale===2.7;
  const fullCanvas=()=>canvas.width===Math.ceil(viewport.width)&&canvas.height===Math.ceil(viewport.height);
  if(!valid()||!fullCanvas())return null;const sealed=adjacentOperatorSnapshot(list)?.seal;if(!sealed)return null;
  let live=true,retiredAllowed=false,retiredObserved=false;
  const check=()=>{try{
   const zero=canvas.width===0&&canvas.height===0;
   if(zero&&retiredAllowed)retiredObserved=true;
   return live=live&&valid()&&(retiredObserved?zero:fullCanvas())&&adjacentOperatorSnapshot(list)?.seal===sealed;
  }catch{return live=false;}};
  return Object.freeze({list,current:check,sealForOutput(){if(retiredAllowed||!check()||!fullCanvas())return false;retiredAllowed=true;return true;}});

 }catch{return null;}
}
const inheritedCropProofs=new WeakMap();
// No whole-page rerender: compare the complete selected show and its halo
// against a separately re-opened exact numeric omission on bounded crops.
// A proof of source ownership alone never authorizes placement.
export async function verifyRotatedInheritedNumericSource({frame,source,sourceSha,page,items,list,ops,open,createCanvas,current,resolveFont}={}){
 let task=null;
 try{
  const memo=inheritedFontFrames.get(frame);let valid=true;const live=()=>{try{return valid=valid&&current()===true&&sameRotatedInheritedNativeFrame(frame,list,list);}catch{return valid=false;}};
  if(!memo||memo.resolveFont!==resolveFont||!live()||typeof open!=='function'||typeof createCanvas!=='function'||!Number.isSafeInteger(page.pageNumber)||![90,180,270].includes(page.rotate)||!(source instanceof Uint8Array)||!/^[a-f0-9]{64}$/u.test(sourceSha??''))return null;
  const text=items.filter(i=>i.fontName===memo.font&&i.str===memo.source&&i.dir==='ltr');
  if(text.length!==1||!live())return null;const item=text[0],v=page.getViewport({scale:1}),[a,b,c,d,e,f]=v.transform,[g,h,i,j,k,l]=item.transform;
  const [x,y,yw]=[a*k+c*l+e,b*k+d*l+f,b*i+d*j],p=v.convertToPdfPoint(x,y+yw),q=v.convertToPdfPoint(x+item.width,y-yw*.22),scope=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];
  if(!scope.every(Number.isFinite))return null;
  const {prepareSourceBoundPageOmission}=await import('./pdf-native-scoped-omission.mjs');if(!live())return null;
  const omitted=await prepareSourceBoundPageOmission({source,sourceSha,pageNumber:page.pageNumber,targets:[{scope,original:item.str}],open,OPS:ops,displayRotation:page.rotate});
  if(!live()||omitted?.binding?.operators!==1||omitted.binding.changedStreams!==1||!/^[a-f0-9]{64}$/u.test(omitted.binding.sha??'')||omitted.binding.sourceSha!==sourceSha||omitted.binding.pageNumber!==page.pageNumber||omitted.binding.displayRotation!==page.rotate||JSON.stringify(omitted.binding.scope)!==JSON.stringify(scope))return null;
  task=open(omitted.bytes.slice());const derivative=await (await task.promise).getPage(page.pageNumber);if(!live()||derivative.rotate!==page.rotate||JSON.stringify(derivative.view)!==JSON.stringify(page.view))return null;
  const scales=[1,1.8,2.7,4,5];let pixels=0;
  for(const scale of scales){
   const viewport=page.getViewport({scale}),candidate=rotatedInheritedNativeFrame(item.str,items,list,ops,viewport,page.rotate,resolveFont);
   if(!candidate||candidate.only!==frame.only||!live())return null;
   const [l,t,r,b]=candidate.rect,pad=Math.ceil(scale*2.05)+2,left=Math.max(0,l-pad),top=Math.max(0,t-pad),right=Math.min(Math.ceil(viewport.width),r+pad),bottom=Math.min(Math.ceil(viewport.height),b+pad),w=right-left,h=bottom-top,rect=[l-left,t-top,r-left,b-top];
   if(w<1||h<1||!Number.isSafeInteger(w*h*4)||!Number.isSafeInteger((pixels+=w*h)*4))return null;
   const canvases=[];let removed=0;
   try{
    const render=async(p,kind)=>{
     if(!live())return null;const canvas=createCanvas(w,h);if(!canvas||canvas.width!==w||canvas.height!==h||canvases.includes(canvas))return null;canvases.push(canvas);
     let matches=0;await p.render({canvas,viewport:p.getViewport({scale}),transform:[1,0,0,1,-left,-top],background:'white',...(kind==='numeric'?{}:{operationsFilter:(n,actual)=>{
      if(n!==frame.only)return true;if(!sameRotatedInheritedNativeFrame(frame,list,actual)||!live())return true;matches++;if(kind==='hidden'){removed++;return false;}return true;
     }})}).promise;
     if(!live()||kind!=='numeric'&&matches!==1)return null;
     return canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
    };
    const before=await render(page,'baseline'),hidden=await render(page,'hidden'),numeric=await render(derivative,'numeric');
    if(!before||!hidden||!numeric||removed!==1||before.buffer===hidden.buffer||hidden.buffer===numeric.buffer||before.buffer===numeric.buffer||hidden.length!==numeric.length||hidden.some((v,i)=>v!==numeric[i])||!splitNativeFromWhitePage(before,hidden,w,rect,{blackInk:true})||before.some((v,i)=>i%4===3&&v!==255)||numeric.some((v,i)=>i%4===3&&v!==255))return null;
   }finally{for(const c of canvases)c.width=c.height=0;}
  }
  if(!live())return null;const receipt=Object.freeze({sourceSHA:sourceSha,page:page.pageNumber,scales:Object.freeze(scales),numericSHA:omitted.binding.sha,sourceOnly:true,paintAuthority:false});inheritedCropProofs.set(receipt,{frame,list,current:live});return receipt;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
export function rotatedInheritedNumericSourceCurrent(receipt,frame,list){
 try{const r=inheritedCropProofs.get(receipt);return !!r&&r.frame===frame&&r.list===list&&r.current()===true;}catch{return false;}
}

// Separate candidate only: the caller must render and prove the preceding
// glyph's actual ink is disjoint before the ordinary selected-only omission.
const adjacentBindings=new WeakMap();
export function rotatedNativeAdjacentGlyphCandidate(source,items,list,ops,viewport,rotation){
 const snapshot=adjacentOperatorSnapshot(list);
 if(!snapshot)return null;
 const frame=nativeTextFrame(source,items,snapshot.list,ops,viewport,rotation,false,true);
 if(!frame)return null;
 adjacentBindings.set(frame,snapshot.seal);return frame;
}
export function uprightNativeFrame(source,items,list,ops,viewport){
 return nativeTextFrame(source,items,list,ops,viewport,0,true);
}
// Contextual review has a separately authenticated, bounded upright wire.
// This is still geometry only: caller must prove the original exact context
// and independent omission, visible and native readback before acceptance.
export function uprightContextualNativeFrame(source,items,list,ops,viewport){
 return nativeTextFrame(source,items,list,ops,viewport,0,true);
}
function nativeTextFrame(source,items,list,ops,viewport,rotation,upright,allowAdjacent=false,terminalFont=null,normalizeSpaces=false,inheritedState=null){
 if(!(upright?rotation===0:[90,180,270].includes(rotation))||typeof source!=='string'||!source)return null;
 const found=items.filter(x=>x.str?.trim()===source&&x.dir==='ltr');
 if(found.length!==1)return null;
 const {transform,width}=found[0], [a,b,c,d,e,f]=viewport.transform,[g,h,i,j,k,l]=transform;
 const [xv,yv,xw,yw,x,y]=[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];
 if(![xv,yv,xw,yw,x,y,width].every(Number.isFinite)||xv<=0||yw>=0||Math.abs(yv)>.01||Math.abs(xw)>.01)return null;
 const {fnArray:fn,argsArray:args}=list, indices=[];
 const matchesText=t=>t.trim()===source||normalizeSpaces&&normalizedAsciiSource(t,source);
 const matchesGroup=parts=>matchesText(parts.join(''))||parts.join(' ').trim()===source;
 const resets=new Set([ops.setTextMatrix,ops.moveText].filter(Number.isInteger));
 // The new TD dialect proves a single complete showText only. The grouped
 // fallback must retain its preexisting Tm/Td reset boundary.
 const singleReset=n=>resets.has(fn[n])||Number.isInteger(ops.setLeadingMoveText)&&fn[n]===ops.setLeadingMoveText;
 const nextAllowed=new Set([ops.endText,ops.moveText,ops.setFont,ops.setCharSpacing,ops.setWordSpacing,
  ...(upright?[ops.setLeading,ops.nextLine,ops.setLeadingMoveText,ops.setFillRGBColor,ops.setStrokeRGBColor]:[ops.setFlatness])].filter(Number.isInteger));
 const validNext=n=>nextAllowed.has(fn[n])&&(fn[n]!==ops.setFlatness||Array.isArray(args[n])&&args[n].length===1&&Number.isFinite(args[n][0])&&args[n][0]>=0&&args[n][0]<=100);
 for(let n=1;n<fn.length-1;n++){
  if(fn[n]!==ops.showText||!Array.isArray(args[n]?.[0])||!matchesText(args[n][0].map(v=>v?.unicode??'').join('')))continue;
  // Count all matching glyph groups, not merely the syntactically eligible one.
  const legacy=fn[n-1]===ops.setTextMatrix&&fn[n+1]===ops.endText;
  const exact=raw=>raw?.length===6&&transform.every((v,i)=>Math.abs(v-raw[i])<.05);
  const legacyMatch=legacy&&exact(args[n-1]?.[0]);
  const state=!legacyMatch&&(upright||singleReset(n-1))&&validNext(n+1)?nativeLineMatrix(fn,args,ops,n,upright):null;
  const scaled=state?.fontSize?state.matrix.map((v,i)=>i<4?v*state.fontSize:v):null;
  const terminalCursor=terminalFont&&!upright&&!allowAdjacent&&!legacyMatch&&!exact(state?.matrix)&&!exact(scaled)&&
   exact(terminalCursorMatrix(fn,args,ops,n,terminalFont,source,width));
  const inheritedFont=!!(inheritedState&&inheritedState.n===n&&state?.fontSize===null&&exact(state.matrix.map((v,i)=>i<4?v*inheritedState.size:v)));
  const matched=legacyMatch||exact(state?.matrix)||exact(scaled)||terminalCursor||inheritedFont;
  indices.push({n,matched,legacy:legacyMatch,terminalCursor,inheritedFont});
 }
 let selected=indices.length===1&&indices[0].matched?indices[0]:null;
 // A PDF.js native text item can straddle adjacent glyph operations. Count
 // every raw exact group regardless of its matrix, including a duplicate
 // beside one standalone showText. No state admissibility can hide it.
 const between=new Set([ops.showText,ops.setCharSpacing,ops.setWordSpacing,ops.moveText].filter(Number.isInteger));
 const glyphText=n=>Array.isArray(args[n]?.[0])?args[n][0].map(v=>v?.unicode??'').join(''):null;
 let rawMatches=0,alias=null;
 for(let n=1;n<fn.length-1;n++){
  if(fn[n]!==ops.showText)continue;
  const parts=[],members=[];
  for(let j=n;j<Math.min(fn.length-1,n+13);j++){
   if(!between.has(fn[j]))break;
   if(fn[j]!==ops.showText)continue;
   const text=glyphText(j);if(text===null)break;
   parts.push(text);members.push(j);if(parts.length>3)break;
   if(parts.length>=2&&matchesGroup(parts)){rawMatches++;alias=members.slice();}

  }
 }
 let adjacentGlyph;
 if(selected&&rawMatches!==0){
  // A Unicode-empty glyph is not whitespace. The only candidate exception
  // is the same exact direct owner with a preceding individually reset
  // glyph on a different display line. Never omit that predecessor.
  if(!allowAdjacent||upright||selected.legacy||source.length<2||rawMatches!==1||
     alias?.length!==2||alias[1]!==selected.n||fn[selected.n-1]!==ops.moveText||
     !resets.has(fn[alias[0]-1])||alias[0]>=selected.n-1||
     !fn.slice(alias[0]+1,selected.n-1).every((v,j)=>
       (v===ops.setCharSpacing||v===ops.setWordSpacing)&&Array.isArray(args[alias[0]+1+j])&&
       args[alias[0]+1+j].length===1&&Number.isFinite(args[alias[0]+1+j][0])))return null;
  const prev=args[alias[0]]?.[0],glyph=Array.isArray(prev)&&prev.length===1?prev[0]:null;
  if(!glyph||typeof glyph.unicode!=='string'||glyph.unicode.trim()!==''||
     typeof glyph.fontChar!=='string'||!glyph.fontChar.trim()||glyph.isSpace!==false||glyph.isInFont!==false||glyph.isRotated!==false||glyph.accent||
     !Number.isFinite(glyph.width)||glyph.width<=0)return null;
  const prior=nativeLineMatrix(fn,args,ops,alias[0],false),current=nativeLineMatrix(fn,args,ops,selected.n,false);
  if(!prior||!current||prior.fontSize!==current.fontSize||
     prior.matrix.slice(0,4).some((v,i)=>Math.abs(v-current.matrix[i])>=.05))return null;
  const priorPoint=viewport.convertToViewportPoint?.(...prior.matrix.slice(4));
  if(priorPoint?.length!==2||!priorPoint.every(Number.isFinite)||y-priorPoint[1]<-yw)return null;
  adjacentGlyph=alias[0];
 }
 if(allowAdjacent&&adjacentGlyph===undefined)return null;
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
     if(parts.length>=2&&matchesGroup(parts)&&validNext(j+1))
      groups.push({n,group:glyphOps.slice(),matched:true,legacy:false});
    }
   }
  }
  if(groups.length===1)selected=groups[0];
 }
 if(!selected||normalizeSpaces&&selected.legacy)return null;
 const rect=[Math.floor(x),Math.floor(y+yw),Math.ceil(x+width*viewport.scale),Math.ceil(y-yw*.22)];
 const [L,T,R,B]=rect;
 if(L<0||T<0||R>viewport.width||B>viewport.height||R-L<8||B-T<10)return null;
 return {only:selected.n,...(selected.group?{group:selected.group}:{}),rect,displayHeight:-yw,stampOrigin:viewport.convertToPdfPoint(L,B),...(!selected.legacy?{stateBound:true}:{}),...(adjacentGlyph===undefined?{}:{adjacentGlyph}),...(selected.terminalCursor?{terminalCursor:true}:{}),...(selected.inheritedFont?{inheritedFont:true}:{})};
}


// This is a counterfactual witness, not paint authority. Require a real
// visible predecessor change on opaque paper, wholly beyond even the already
// bounded glyph fringe. Its pixels never enter the selected stamp.
// Seal the complete bounded operator graph, including paint/clip/graphics
// state inherited before BT and any following draw operations. A scoped
// counterfactual must differ only in its filter, not another graph. Unknown
// or oversized source state stays held. The seal is never a log payload.
const retainedAdjacentOperatorSnapshots=new WeakMap();
export function adjacentOperatorSnapshot(list,{retainCurrent=false,genericOwned=false,completeCurrentGraph=false}={}){
 try{
  // Copy own data descriptors before any source geometry reads. In
  // particular Array.from/map would invoke an accessor in a nested array.
  const own=(v,k)=>{const q=Object.getOwnPropertyDescriptor(v,k);if(!q||!Object.hasOwn(q,'value'))throw Error('state-data');return q.value;};
  if(!list||(Object.getPrototypeOf(list)!==Object.prototype&&Object.getPrototypeOf(list)!==null))return null;
  const fn=own(list,'fnArray'),args=own(list,'argsArray');
  if(!Array.isArray(fn)||!Array.isArray(args)||!genericOwned&&own(fn,'length')>30000||own(fn,'length')!==own(args,'length'))return null;
  let nodes=0,chars=0;
  const typed=[Float32Array,Float64Array,Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array];
  const typedLength=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),'length').get;
  const copy=(v,d=0)=>{
   if(!Number.isSafeInteger(++nodes)||!genericOwned&&(nodes>65536||d>8))throw Error('state-cap');
   if(v===undefined)return [v,['undefined']];
   if(v===null||typeof v==='boolean')return [v,v];
   if(typeof v==='string'){chars+=v.length;if(!Number.isSafeInteger(chars)||!genericOwned&&chars>262144)throw Error('state-cap');return [v,v];}
   if(typeof v==='number'&&Number.isFinite(v))return [v,Object.is(v,-0)?['negative-zero']:v];
   if(Array.isArray(v)){
    const n=own(v,'length');
    if(Object.getPrototypeOf(v)!==Array.prototype||!Number.isSafeInteger(n)||n<0||!genericOwned&&n>65536||Reflect.ownKeys(v).length!==n+1)throw Error('state-array');
    const values=[],encoded=[];
    for(let i=0;i<n;i++){const [x,c]=copy(own(v,String(i)),d+1);values.push(x);encoded.push(c);}
    return [values,['array',encoded]];
   }
   if(ArrayBuffer.isView(v)){
    const type=typed.find(T=>Object.getPrototypeOf(v)===T.prototype);
    if(!type)throw Error('state-type');
    const n=typedLength.call(v);
    if(!genericOwned&&n>65536||Reflect.ownKeys(v).length!==n)throw Error('state-cap');
    const values=[],encoded=[];
    for(let i=0;i<n;i++){const [x,c]=copy(own(v,String(i)),d+1);values.push(x);encoded.push(c);}
    return [new type(values),[type.name,encoded]];
   }
   if(typeof v==='object'&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null)){
    const keys=Reflect.ownKeys(v);
    if(keys.some(k=>typeof k!=='string'))throw Error('state-object');
    const values=Object.create(null),encoded=[];
    for(const k of keys.sort()){
     chars+=k.length;if(!Number.isSafeInteger(chars)||!genericOwned&&chars>262144)throw Error('state-cap');
     const q=Object.getOwnPropertyDescriptor(v,k);if(!q?.enumerable||!Object.hasOwn(q,'value'))throw Error('state-object');
     const [x,c]=copy(q.value,d+1);values[k]=x;encoded.push([k,c]);
    }
    return [values,['object',encoded]];
   }
   throw Error('state-type');
  };
  const [f,fc]=copy(fn),[a,ac]=copy(args);
  if(!Array.isArray(f)||!Array.isArray(a)||f.length!==a.length||!genericOwned&&f.length>30000||!f.every(Number.isSafeInteger))return null;
  const snapshot={list:{fnArray:f,argsArray:a},seal:JSON.stringify([fc,ac])};
  // Only the explicitly retained exact source operator artifact holds the
  // already constructed private canonical graph. The public detached copy
  // is not the currentness witness and cannot mutate this private encoding.
  if(retainCurrent===true)retainedAdjacentOperatorSnapshots.set(snapshot,{source:list,fn,args,fc,ac,seal:snapshot.seal,claimed:false,completeCurrentGraph:genericOwned===true&&completeCurrentGraph===true});
  return snapshot;
 }catch{return null;}
}
// Recheck the actual complete source operator artifact against its private
// canonical own-data graph. No second detached list or encoded JSON is
// allocated. Any observed mutation is sticky; no foreign/copy supplied
// snapshot can certify a different actual source list. Reading only.
export function captureAdjacentOperatorCurrent(list,snapshot){
 try{
  const saved=retainedAdjacentOperatorSnapshots.get(snapshot);
  if(!saved||saved.source!==list||saved.claimed)return null;
  // One initial retained token has one current lease. A failed/observed
  // source guard cannot be replaced by a fresh lease after restoration.
  saved.claimed=true;
  if(Object.getOwnPropertyDescriptor(snapshot,'seal')?.value!==saved.seal)return null;
  const own=(v,k)=>{const q=Object.getOwnPropertyDescriptor(v,k);if(!q||!Object.hasOwn(q,'value'))throw Error('state-data');return q.value;};
  const typed=[Float32Array,Float64Array,Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array],types=new Map(typed.map(T=>[T.name,T.prototype]));
  const typedLength=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),'length').get;
  const intrinsicKeys=Reflect.ownKeys;
  let valid=true;
  const current=()=>{
   if(!valid)return false;
   try{
    if((Object.getPrototypeOf(list)!==Object.prototype&&Object.getPrototypeOf(list)!==null)||own(list,'fnArray')!==saved.fn||own(list,'argsArray')!==saved.args)return valid=false;
    let nodes=0,chars=0;
    const equal=(value,encoded,depth=0)=>{
     if(!Number.isSafeInteger(++nodes)||!saved.completeCurrentGraph&&(nodes>65536||depth>8))return false;
     if(encoded===null||typeof encoded==='boolean')return value===encoded;
     if(typeof encoded==='string'){chars+=encoded.length;return Number.isSafeInteger(chars)&&(saved.completeCurrentGraph||chars<=262144)&&value===encoded;}
     if(typeof encoded==='number')return Object.is(value,encoded);
     const tag=encoded[0],entries=encoded[1];
     if(tag==='undefined')return value===undefined;
     if(tag==='negative-zero')return Object.is(value,-0);
     if(tag==='array'){
      if(!Array.isArray(value)||Object.getPrototypeOf(value)!==Array.prototype)return false;
      const n=own(value,'length');if(!Number.isSafeInteger(n)||n<0||!saved.completeCurrentGraph&&n>65536||n!==entries.length||intrinsicKeys(value).length!==n+1)return false;
      for(let i=0;i<n;i++)if(!equal(own(value,String(i)),entries[i],depth+1))return false;
      return true;
     }
     if(types.has(tag)){
      if(!ArrayBuffer.isView(value)||Object.getPrototypeOf(value)!==types.get(tag))return false;
      const n=typedLength.call(value);if(!saved.completeCurrentGraph&&n>65536||n!==entries.length||intrinsicKeys(value).length!==n)return false;
      for(let i=0;i<n;i++)if(!equal(own(value,String(i)),entries[i],depth+1))return false;
      return true;
     }
     if(tag==='object'){
      if(!value||typeof value!=='object'||(Object.getPrototypeOf(value)!==Object.prototype&&Object.getPrototypeOf(value)!==null)||intrinsicKeys(value).length!==entries.length)return false;
      // The original canonical object keys were sorted and string-only.
      // Compare the exact descriptors directly; insertion order was never
      // semantic, and equal own-key count excludes every unknown key.
      for(const [key,entry] of entries){chars+=key.length;const q=Object.getOwnPropertyDescriptor(value,key);if(!Number.isSafeInteger(chars)||!saved.completeCurrentGraph&&chars>262144||!q?.enumerable||!Object.hasOwn(q,'value')||!equal(q.value,entry,depth+1))return false;}
      return true;
     }
     return false;
    };
    return valid=equal(saved.fn,saved.fc)&&equal(saved.args,saved.ac);
   }catch{return valid=false;}
  };
  return current()?current:null;
 }catch{return null;}
}
export function sameRotatedAdjacentGlyph(frame,first,second,ops){
 const sealed=adjacentBindings.get(frame);
 return !!sealed&&adjacentOperatorSnapshot(first)?.seal===sealed&&adjacentOperatorSnapshot(second)?.seal===sealed;
}
export function rotatedPredecessorInkWitness(before,without,width,frame,scale){
 if(frame?.stateBound!==true||frame.group!==undefined||!Number.isSafeInteger(frame.adjacentGlyph)||frame.adjacentGlyph<0||!Number.isSafeInteger(frame.only)||frame.adjacentGlyph>=frame.only||
    !Number.isFinite(scale)||scale<1||!Number.isSafeInteger(width)||width<1||
    !(before instanceof Uint8Array||before instanceof Uint8ClampedArray)||
    !(without instanceof Uint8Array||without instanceof Uint8ClampedArray)||
    before.length!==without.length||before.length%(width*4)!==0||!validPixelRect(frame.rect))return 'unproved';
 const [L,T,R,B]=frame.rect,halo=Math.min(2,Math.floor(scale));
 if(L<0||T<0||R>width||B>before.length/(width*4))return 'unproved';
 let visible=false;
 for(let k=0;k<before.length;k+=4){
  if(before[k]===without[k]&&before[k+1]===without[k+1]&&before[k+2]===without[k+2]&&before[k+3]===without[k+3])continue;
  const x=k/4%width,y=Math.floor(k/4/width);
  if(x>=L-halo&&x<R+halo&&y>=T-halo&&y<B+halo)return 'overlap';
  if(before[k+3]!==255||without[k]!==255||without[k+1]!==255||without[k+2]!==255||without[k+3]!==255)return 'unproved';
  visible=true;
 }
 return visible?'verified':'unproved';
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

// Host generic rotated stamps must not repaint a worker-owned native box or
// its protected verification halo. At 1x, floor/ceil plus one pixel extends
// by strictly less than 2 PDF points. At 1.5x it is smaller. Outward round
// the common guard in the actual rotated display coordinates.
export function displayProtectedRect(scope,viewport){
 if(!Array.isArray(scope)||scope.length!==4||scope.some(v=>!Number.isFinite(v))||scope[0]>=scope[2]||scope[1]>=scope[3]||typeof viewport?.convertToViewportPoint!=='function'||!Number.isFinite(viewport.scale)||viewport.scale<=0)return null;
 const [l,b,r,t]=scope,pad=2.05,points=[[l-pad,b-pad],[l-pad,t+pad],[r+pad,b-pad],[r+pad,t+pad]].map(p=>viewport.convertToViewportPoint(...p));
 if(points.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v))))return null;
 return [Math.floor(Math.min(...points.map(p=>p[0]))),Math.floor(Math.min(...points.map(p=>p[1]))),Math.ceil(Math.max(...points.map(p=>p[0]))),Math.ceil(Math.max(...points.map(p=>p[1])))];
}
const validPixelRect=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]<r[2]&&r[1]<r[3];
const intersects=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const encloses=(r,x)=>r[0]<=x[0]&&r[1]<=x[1]&&r[2]>=x[2]&&r[3]>=x[3];
export function clipRotatedPaperToProtectedNative(before,clean,width,rect,blockers,{blackInk=false}={}){
 if(!(before instanceof Uint8Array||before instanceof Uint8ClampedArray)||!(clean instanceof Uint8Array||clean instanceof Uint8ClampedArray)||!Number.isSafeInteger(width)||width<1||before.length!==clean.length||before.length%(width*4)!==0||!validPixelRect(rect)||rect[0]<0||rect[1]<0||rect[2]>width||rect[3]>before.length/(width*4)||!Array.isArray(blockers)||blockers.some(r=>!validPixelRect(r))||!splitNativeFromWhitePage(before,clean,width,rect,{blackInk}))return null;
 if(!blockers.some(b=>intersects(rect,b)))return rect.slice();
 // All independently removed glyph pixels belong to this exact source op.
 // A crop may cut only proven white margins, never source glyphs or art.
 let ink=[Infinity,Infinity,-Infinity,-Infinity];
 for(let y=rect[1];y<rect[3];y++)for(let x=rect[0];x<rect[2];x++){
  const k=(y*width+x)*4;if([0,1,2,3].every(j=>before[k+j]===clean[k+j]))continue;
  ink=[Math.min(ink[0],x),Math.min(ink[1],y),Math.max(ink[2],x+1),Math.max(ink[3],y+1)];
 }
 if(!validPixelRect(ink)||blockers.some(b=>intersects(ink,b)))return null;
 let kept=rect.slice();for(const b of blockers){if(!intersects(kept,b))continue;const [l,t,r,bot]=kept;
  const candidates=[[l,t,Math.min(r,b[0]),bot],[Math.max(l,b[2]),t,r,bot],[l,t,r,Math.min(bot,b[1])],[l,Math.max(t,b[3]),r,bot]].filter(q=>validPixelRect(q)&&encloses(q,ink)&&!intersects(q,b));
  candidates.sort((a,b)=>(b[2]-b[0])*(b[3]-b[1])-(a[2]-a[0])*(a[3]-a[1]));if(!candidates.length)return null;kept=candidates[0];
 }
 if(blockers.some(b=>intersects(kept,b))||!splitNativeFromWhitePage(before,clean,width,kept,{blackInk}))return null;
 return kept;
}
// Capture the live body row before the first asynchronous paint operation.
// This is not source authority: original worker/PDF.js proof is still required.
export function captureRotatedPaperRow(section,unit,{stopped=()=>false}={}){
 try{
  const units=section.units,order=units.slice(),index=order.indexOf(unit),page=section.p,view=section.view,viewBox=view.viewBox,viewValues=viewBox.slice(),rotation=view.rotation,source=unit.orig,target=unit.tr,boxes=unit.boxes,box=boxes[0];
  if(index<0||!Number.isSafeInteger(page)||![90,180,270].includes(rotation)||viewValues.length!==4||!viewValues.every(Number.isFinite)||typeof source!=='string'||typeof target!=='string'||boxes.length!==1||unit.text!==source||typeof stopped!=='function')return null;
  const shape=[box.x,box.y,box.w,box.h,box.noOverlay];
  if(!shape.slice(0,4).every(Number.isFinite)||shape[2]<=0||shape[3]<=0)return null;
  const current=()=>{try{return !stopped()&&section.p===page&&section.view===view&&view.rotation===rotation&&view.viewBox===viewBox&&viewBox.length===4&&viewValues.every((v,i)=>v===viewBox[i])&&section.units===units&&units.length===order.length&&order.every((u,i)=>u===units[i])&&unit.orig===source&&unit.text===source&&unit.tr===target&&unit.boxes===boxes&&boxes.length===1&&boxes[0]===box&&shape.every((v,i)=>v===[box.x,box.y,box.w,box.h,box.noOverlay][i]);}catch{return false;}};
  return current()?Object.freeze({source,target,current}):null;
 }catch{return null;}
}
// Recover only an independently removed rotated glyph group's measured ink
// overhang. The original proof is not relaxed: the new rectangle must contain
// every changed pixel, become entirely opaque white, and exclude every known
// neighbour/protected region. Never round away a difference outside the mask.
export function recoverRotatedPaperInkOverhang({before,clean,width,frame,source,items,list,ops,viewport,rotation,blockers=[]}={}){
 try{
  if(!frame?.stateBound||!Array.isArray(items)||items.length>1500||!Array.isArray(blockers)||!Number.isFinite(viewport?.scale)||viewport.scale<1||!Number.isSafeInteger(width)||width<1||!(before instanceof Uint8Array||before instanceof Uint8ClampedArray)||!(clean instanceof Uint8Array||clean instanceof Uint8ClampedArray)||before.length!==clean.length||before.length%(width*4)!==0)return null;
  const actual=rotatedNativeFrame(source,items,list,ops,viewport,rotation);
  if(!actual?.stateBound||actual.only!==frame.only||JSON.stringify(actual.rect)!==JSON.stringify(frame.rect)||JSON.stringify(actual.group??[actual.only])!==JSON.stringify(frame.group??[frame.only]))return null;
  const rect=actual.rect,halo=Math.min(2,Math.floor(viewport.scale));
  if(!validPixelRect(rect)||rect[0]<0||rect[1]<0||rect[2]>width||rect[3]>before.length/(width*4)||halo<1)return null;
  let ink=[Infinity,Infinity,-Infinity,-Infinity];
  for(let i=0;i<before.length;i+=4){
   if(before[i]===clean[i]&&before[i+1]===clean[i+1]&&before[i+2]===clean[i+2]&&before[i+3]===clean[i+3])continue;
   const x=i/4%width,y=Math.floor(i/4/width);
   // A single changed pixel beyond the bounded physical glyph fringe is a
   // refusal, never an ignored tolerance or an invitation to enlarge art.
   if(x<rect[0]-halo||x>=rect[2]+halo||y<rect[1]-halo||y>=rect[3]+halo)return null;
   ink=[Math.min(ink[0],x),Math.min(ink[1],y),Math.max(ink[2],x+1),Math.max(ink[3],y+1)];
  }
  if(!validPixelRect(ink)||encloses(rect,ink))return null;
  const expanded=[Math.min(rect[0],ink[0]),Math.min(rect[1],ink[1]),Math.max(rect[2],ink[2]),Math.max(rect[3],ink[3])];
  const owner=items.filter(v=>v.str?.trim()===source&&v.dir==='ltr');if(owner.length!==1)return null;
  const [a,b,c,d,e,f]=viewport.transform,neighbors=[];
  for(const it of items){
   if(it===owner[0]||typeof it.str==='string'&&!it.str.trim())continue;
   if(typeof it.str!=='string'||it.transform?.length!==6||!Array.from(it.transform).every(Number.isFinite)||!Number.isFinite(it.width)||it.width<0)return null;
   const [g,h,i,j,k,l]=it.transform,[xv,yv,xw,yw,x,y]=[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f],length=Math.hypot(xv,yv);
   if(!length)return null;
   const dx=xv/length*it.width*viewport.scale,dy=yv/length*it.width*viewport.scale;
   const xs=[x+xw,x-xw*.22,x+dx+xw,x+dx-xw*.22],ys=[y+yw,y-yw*.22,y+dy+yw,y+dy-yw*.22];
   const n=[Math.floor(Math.min(...xs)),Math.floor(Math.min(...ys)),Math.ceil(Math.max(...xs)),Math.ceil(Math.max(...ys))];
   if(!validPixelRect(n))return null;neighbors.push(n);
  }
  return clipRotatedPaperToProtectedNative(before,clean,width,expanded,[...blockers,...neighbors],{blackInk:true});
 }catch{return null;}
}
export function displayRectPdfBounds(rect,viewport){
 if(!validPixelRect(rect)||typeof viewport?.convertToPdfPoint!=='function')return null;
 const [l,t,r,b]=rect,pts=[[l,t],[l,b],[r,t],[r,b]].map(p=>viewport.convertToPdfPoint(...p));
 if(pts.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v))))return null;
 return [Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))];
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

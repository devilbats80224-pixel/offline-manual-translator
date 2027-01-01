// This module supplies proof inputs only, never an overlay or an authorization.
import {uprightNativeFrame,uprightContextualNativeFrame,rotatedNativeFrame,rotatedNativeAsciiSpaceFrame,nativeLineMatrix} from './rotated-native-frame.mjs';
import {numberUnitConflict,printedEngineeringLiteralRanges} from './operation-bindings.mjs';
const exact=(a,b,tolerance=.12)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tolerance;
const rgb=x=>typeof x==='string'&&/^#[\da-f]{6}$/iu.test(x);
const identity=x=>x?.length===6&&Array.from(x).every((v,i)=>exact(v,[1,0,0,1,0,0][i],.00001));
export function sourceInkFont(list,indices,ops){
 const fn=list?.fnArray,args=list?.argsArray;
 if(!fn||!args||fn.length!==args.length||fn.length>60000)return null;
 let state={ink:'#000000',font:null,mode:0,flat:true},stack=[],found=[];
 const wanted=new Set(indices),begin=new Set([ops.save,ops.paintFormXObjectBegin].filter(Number.isInteger)),end=new Set([ops.restore,ops.paintFormXObjectEnd].filter(Number.isInteger));
 const unknown=new Set([ops.setFillColor,ops.setFillColorN,ops.setFillColorSpace,ops.setFillCMYKColor].filter(Number.isInteger));
 for(let i=0;i<fn.length;i++){
  const op=fn[i],a=args[i];
  if(begin.has(op)){stack.push({...state});if(op===ops.paintFormXObjectBegin)state.flat=false;}
  else if(end.has(op)){state=stack.pop()??{ink:null,font:null,mode:null,flat:false};}
  else if(Number.isInteger(ops.transform)&&op===ops.transform)state.flat&&=identity(a);
  else if(op===ops.setFillRGBColor||Number.isInteger(ops.setFillGray)&&op===ops.setFillGray)state.ink=rgb(a?.[0])?a[0].toLowerCase():null;
  else if(unknown.has(op))state.ink=null;
  else if(Number.isInteger(ops.setTextRenderingMode)&&op===ops.setTextRenderingMode)state.mode=a?.[0];
  else if(op===ops.setFont)state.font=typeof a?.[0]==='string'&&a[0]&&Number.isFinite(a?.[1])&&a[1]>0?a[0]:null;
  if(wanted.has(i)){
   if(op!==ops.showText||!state.flat||state.mode!==0||!state.ink||!state.font)return null;
   found.push({ink:state.ink,font:state.font});
  }
 }
 return found.length===wanted.size&&found.every(v=>v.ink===found[0].ink&&v.font===found[0].font)?found[0]:null;
}
// Closed source identity of all normalized-space glyphs: exact native font,
// same authored black fill/render state. This is not a visual blank test.
export function rotatedNativeAsciiSpaceSource(source,items,list,ops,viewport,rotation){
 const frame=rotatedNativeAsciiSpaceFrame(source,items,list,ops,viewport,rotation);
 if(!frame)return null;
 const owner=items.filter(x=>x.str?.trim()===source&&x.dir==='ltr');
 const state=sourceInkFont(list,frame.group??[frame.only],ops);
 return owner.length===1&&state?.ink==='#000000'&&state.font===owner[0].fontName?frame:null;
}
// Source geometry only: PDF.js may merge differently colored raw text
// shows into a single native item. Recover a terminal printed URL split
// only from the observed, independently positioned two-show dialect.
// Advance bounds are NOT ink bounds; callers still need selected-show
// omission, protected pixels, annotation and final output proof.
export function uprightTrailingUrlSourcePlan({source,target,items,list,ops,rotation,annotations}={}){
 if(rotation!==0||!Array.isArray(annotations)||annotations.length||typeof source!=='string'||typeof target!=='string'||source.length>240||!Array.isArray(items)||!list||!ops)return null;
 const url=source.match(/https?:\/\/[a-z0-9.-]+(?:[:/?#][^\s<>"'，。：；!?]*)?$/iu)?.[0];
 if(!url||!source.endsWith(url)||source.split(url).length!==2||target.split(url).length!==2||!target.endsWith(url))return null;
 const lead=source.slice(0,-url.length),prefixTarget=target.slice(0,-url.length).trimEnd();
 if(!/\S $/u.test(lead)||!lead.trim()||/https?:\/\//iu.test(lead)||/https?:\/\//iu.test(prefixTarget)||!/[\p{Script=Han}]/u.test(prefixTarget))return null;
 const exact=items.filter(x=>x.str===source);
 if(exact.length!==1||exact[0].dir!=='ltr')return null;
 const item=exact[0],t=item.transform;
 if(t?.length!==6||!Array.from(t).every(Number.isFinite)||t[0]<=0||t[3]<=0||Math.abs(t[1])>.01||Math.abs(t[2])>.01||!Number.isFinite(item.width)||item.width<=0||!Number.isFinite(item.height)||item.height<8)return null;
 const {fnArray:fn,argsArray:args}=list;
 if(!Array.isArray(fn)||!Array.isArray(args)||fn.length!==args.length)return null;
 const text=n=>fn[n]===ops.showText&&Array.isArray(args[n]?.[0])?args[n][0].map(v=>v?.unicode??'').join(''):null;
 const matches=(q)=>fn.flatMap((_,i)=>text(i)===q?[i]:[]);
 const first=matches(lead),last=matches(url);
 if(first.length!==1||last.length!==1||matches(source).length)return null;
 const a=first[0],b=last[0],pattern=[ops.setFillRGBColor,ops.setLeadingMoveText,ops.setCharSpacing,ops.setWordSpacing,ops.showText];
 if(pattern.some(v=>!Number.isInteger(v))||a<4||b!==a+5||fn[a-2]!==ops.setCharSpacing||fn[a-1]!==ops.setWordSpacing||!pattern.every((v,i)=>fn[b-4+i]===v)||fn[b+1]!==ops.endText)return null;
 const prefixStyle=sourceInkFont(list,[a],ops),urlStyle=sourceInkFont(list,[b],ops);
 const prefixInk=prefixStyle?.ink,urlInk=urlStyle?.ink;
 if(prefixInk!=='#000000'||urlInk!=='#0070c0'||prefixStyle.font!==urlStyle.font)return null;
 const A=nativeLineMatrix(fn,args,ops,a,true),B=nativeLineMatrix(fn,args,ops,b,true);
 const m=A?.matrix,n=B?.matrix,size=A?.fontSize;
 if(!m||!n||!Number.isFinite(size)||size!==B.fontSize||size<=0||m[0]<=0||m[3]<=0||Math.abs(m[1])>.01||Math.abs(m[2])>.01||
   m.slice(0,4).some((v,i)=>Math.abs(v-n[i])>.001)||Math.abs(m[5]-n[5])>.01||
   t.some((v,i)=>Math.abs(v-(i<4?m[i]*size:m[i]))>=.05))return null;
 const td=args[b-3];if(!Array.isArray(td)||td.length!==2||!Number.isFinite(td[0])||td[0]<=0||td[1]!==0)return null;
 const metric=(index)=>{
  const char=args[index-2]?.[0],word=args[index-1]?.[0];if(!Number.isFinite(char)||!Number.isFinite(word))return null;
  let pos=0,end=0;
  for(const glyph of args[index][0]){
   if(typeof glyph==='number'){if(!Number.isFinite(glyph))return null;pos-=glyph*size/1000;continue;}
   if(!glyph||typeof glyph.unicode!=='string'||!glyph.unicode||!Number.isFinite(glyph.width)||glyph.width<0)return null;
   const width=glyph.width*size/1000;
   if(/\S/u.test(glyph.unicode))end=Math.max(end,pos+width);
   pos+=width+char+(glyph.isSpace===true?word:0);
  }
  return Number.isFinite(pos)&&end>0?{end,pos}:null;
 };
 const p=metric(a),q=metric(b);if(!p||!q)return null;
 const terminal=args[a][0].filter(v=>typeof v!=='number').at(-1);
 if(terminal?.unicode!==' '||terminal.isSpace!==true||terminal.width<=0||terminal.width>1000)return null;
 const urlX=n[4],prefixEnd=m[4]+m[0]*p.end,gap=urlX-prefixEnd,urlEnd=urlX+n[0]*q.end;
 // Separate a terminal space from the actual nonspace advance; actual
 // painted ink may overhang and must be checked by a future pixel proof.
 // The reset must follow the complete prefix advance, not move to a
 // distant column. One literal terminal space is at most one em, and
 // the 0.1pt arithmetic tolerance covers the observed PDF.js float/TJ
 // reconstruction (the original actual 3.49–3.71pt gaps are unchanged).
 const advanced=m[4]+m[0]*p.pos,em=m[0]*size;
 if(gap<1.1||gap>em||Math.abs(urlX-advanced)>.1||prefixEnd-m[4]<20||Math.abs(urlEnd-(t[4]+item.width))>.15)return null;
 return Object.freeze({prefixOperator:a,urlOperator:b,prefixTarget,url,prefixInk,urlInk,prefixX:m[4],prefixEnd,urlX,urlEnd,baseline:m[5],gap,sourceOnly:true,paintAuthority:false});
}

// Bind printed numeric tokens, alphanumeric part/model codes and engineering
// measurements exactly (not converted values). Chinese may sit around them.
export function artworkLiteralsMatch(source,target){
 if(typeof source!=='string'||typeof target!=='string'||numberUnitConflict(source,target))return false;
 const counts=(text,re)=>Object.fromEntries(Object.entries(Object.groupBy(text.match(re)??[],x=>x)).map(([k,v])=>[k,v.length]));
 const same=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.entries(a).every(([k,v])=>b[k]===v);
 const numeric=/\d+(?:[.,]\d+)*/gu,code=/(?<![A-Za-z0-9])[A-Za-z0-9]+(?:[-_./][A-Za-z0-9]+)*(?![A-Za-z0-9])/gu;
 const codes=text=>Object.fromEntries(Object.entries(Object.groupBy((text.match(code)??[]).filter(token=>
   /[A-Za-z]/u.test(token)&&/\d/u.test(token)&&! /^(?:fig(?:ure)?|step|no)\.\d+[a-z]?$/iu.test(token)),x=>x)).map(([k,v])=>[k,v.length]));
 return same(counts(source,numeric),counts(target,numeric))&&same(codes(source),codes(target))&&
   printedEngineeringLiteralRanges(source).every(([a,b])=>target.includes(source.slice(a,b)));
}
// Candidate routing is not permission to paint. Legacy rotated/artwork
// noOverlay marks forbid generic overlay, but remain eligible for independent
// native source removal and full pixel proof. Only contextual slots require
// upright, already overlay-safe source geometry before native review.
export function nativeDisplayCandidate({unit:u,rowIndex,typed=false,rotation,hasArtwork=false,contextualEntry=null}={}){
 if(!Number.isSafeInteger(rowIndex)||rowIndex<0||![0,90,180,270].includes(rotation)||typed||u?.boxes?.length!==1||
    contextualEntry&&(rotation!==0||u.boxes[0].noOverlay)||typeof u.orig!=='string'||u.orig.length>(contextualEntry?240:85)||
    typeof u.tr!=='string'||u.tr.length>96||!/[\p{Script=Han}]/u.test(u.tr)||!contextualEntry&&rotation===0&&!hasArtwork)return null;
 return {rowIndex,kind:contextualEntry?'contextual':'display',original:u.orig,localized:u.tr,current:u.tr,boxes:u.boxes.map(({x,y,w,h})=>({x,y,w,h})),...(contextualEntry?{contextualEntry}:{})};
}
export function nativeArtworkFrame(args={}){return nativeDisplayFrame({...args,rotation:0});}
export function nativeDisplayFrame(args={}){return displayFrame(args,false);}
// The long-source frame is only for the separately verified contextual route.
// It supplies geometry, never authority or reusable paint proof.
export function nativeContextualDisplayFrame(args={}){return displayFrame(args,true);}
function displayFrame({source,target,box,items,list,ops,viewport,rotation}={},contextual){
 if(contextual&&rotation!==0||![0,90,180,270].includes(rotation)||typeof source!=='string'||typeof target!=='string'||!/[\p{Script=Han}]/u.test(target)||/[\r\n]/u.test(target)||
    !box||box.noOverlay||![box.x,box.y,box.w,box.h].every(Number.isFinite)||box.w<8||box.h<6||
    !Array.isArray(items)||!list?.fnArray||!list?.argsArray||!ops||!viewport||!Array.isArray(viewport.transform)||
    viewport.transform.length!==6||typeof viewport.convertToPdfPoint!=='function'||typeof viewport.convertToViewportPoint!=='function'||
    !artworkLiteralsMatch(source,target))return null;
 const native=items.filter(i=>i.str?.trim()===source&&i.dir==='ltr');
 if(native.length!==1)return null;
 const item=native[0],t=item.transform;
 if(t?.length!==6||!exact(t[4],box.x,.2)||!exact(t[5],box.y,.2)||!exact(item.width,box.w,.5)||!exact(item.height,box.h,.24))return null;
 const frame=contextual?uprightContextualNativeFrame(source,items,list,ops,viewport):rotation===0?uprightNativeFrame(source,items,list,ops,viewport):rotatedNativeFrame(source,items,list,ops,viewport,rotation);
 if(!frame)return null;
 const ink=sourceInkFont(list,frame.group??[frame.only],ops);
 return ink?{frame,...ink}:null;
}
// Pixel comparison only; never establishes native source ownership itself.
// The caller must construct clean via the uniquely attested raw glyph omission,
// independently reopen it, and separately bind the nonselected transcript.
// Full-page native omission: arbitrary source artwork is retained in clean.
// Only opaque changed source pixels strictly inside the original glyph scope
// are acceptable. A white mask, bbox overlap alone or a zero-delta is not proof.
export function nativeArtworkOmissionProof(before,clean,width,height,rect){
 if(!(before instanceof Uint8ClampedArray)||!(clean instanceof Uint8ClampedArray)||!Array.isArray(rect)||rect.length!==4||
   ![width,height,...rect].every(Number.isSafeInteger)||width<1||height<1||!Number.isSafeInteger(width*height)||!Number.isSafeInteger(width*height*4)||before.length!==width*height*4||clean.length!==before.length)return false;
 const [l,t,r,b]=rect,w=r-l,h=b-t,area=w*h;
 if(l<0||t<0||r>width||b>height||w<1||h<1||!Number.isSafeInteger(area*4))return false;
 let changed=0;
 for(let i=0;i<before.length;i+=4){
  const x=i/4%width,y=Math.floor(i/(4*width));
  if(x>=l&&x<r&&y>=t&&y<b&&(before[i+3]!==255||clean[i+3]!==255))return false;
  if(before[i]===clean[i]&&before[i+1]===clean[i+1]&&before[i+2]===clean[i+2]&&before[i+3]===clean[i+3])continue;
  if(x<l+2||x>=r-2||y<t+2||y>=b-2||before[i+3]!==255||clean[i+3]!==255)return false;
  changed++;
 }
 return changed>=12&&changed<area*.55;
}

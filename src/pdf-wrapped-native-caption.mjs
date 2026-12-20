const caption=/^fig(?:ure)?\.?\s+(\d{1,3}[a-z])\s*:\s*(cleaned|dirty) actuator$/iu;
const norm=s=>(s??'').trim().replace(/\s+/gu,' ').toLowerCase();
const near=(a,b,eps=.15)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=eps;
const glyphs=a=>Array.isArray(a?.[0])?a[0].map(g=>g?.unicode??'').join(''):'';
export function maybeWrappedNativeCaption(a,b){
 const match=caption.exec(a?.text??'');
 if(!match||b?.text!=='piston'||a.noOverlay||b.noOverlay||!a.eol||
    a.styleRuns?.at(-1)?.fontName!==b.styleRuns?.[0]?.fontName||
    !a.styleRuns?.at(-1)?.fontName||!near(a.h,b.h,.3)||a.h<8||a.h>14||
    !near(a.x,b.x,a.h*.15)||a.y-b.y<a.h*1.05||a.y-b.y>a.h*1.35||b.w>4*a.h)return null;
 return match;
}

// Reading proof only. Locate the independent figure identifier and its same
// baseline body, then require the wrap within one native BT / marked P.
// No geometry, vector decoration, or overlay permission is rewritten here.
export function proveWrappedNativeCaption(a,b,list,ops){
 const match=maybeWrappedNativeCaption(a,b);
 if(!match||!Array.isArray(list?.fnArray)||!ops)return null;
 const {fnArray:f,argsArray:d}=list, id=match[1], headText=a.text.split(':')[0];
 const exactText=norm(a.text.slice(a.text.indexOf(':'))), matches=[];
 const permitted=new Set([ops.setCharSpacing,ops.setWordSpacing,ops.setFont,ops.moveText,ops.showText]);
 const matrix=(m,y)=>m?.length===6&&near(m[0],a.h)&&near(m[3],a.h)&&near(m[1],0,.001)&&near(m[2],0,.001)&&near(m[5],y);
 for(let i=1;i<f.length;i++){
  if(f[i]!==ops.showText||norm(glyphs(d[i]))!==norm(headText)||f[i-1]!==ops.setTextMatrix||
     !matrix(d[i-1]?.[0],a.y)||!near(d[i-1][0][4],a.x))continue;
  const prefix=a.styleRuns[0];
  if(!near(prefix.x,a.x)||!near(prefix.y,a.y))continue;
  // The prefix is a separate glyph run. Only an optional vector path and
  // text closure may separate it from the immediately following caption P.
  let start=i+1;
  while(start<Math.min(i+6,f.length)&&[ops.endMarkedContent,ops.endText,ops.constructPath].includes(f[start]))start++;
  const marks=f.slice(i+1,start).flatMap((op,k)=>op===ops.constructPath?[i+1+k]:[]);
  if(f[start]!==ops.beginText||f[start+1]!==ops.beginMarkedContentProps||d[start+1]?.[0]!=='P'||d[start+1]?.[1]==null)continue;
  let j=start+2;
  while(j<start+6&&[ops.setCharSpacing,ops.setWordSpacing,ops.setFont].includes(f[j]))j++;
  const m=d[j]?.[0];
  if(f[j]!==ops.setTextMatrix||!matrix(m,a.y)||!near(m[4],a.x+prefix.w,.25))continue;
  const textOps=[i];
  let x=m[4],y=m[5],font='',upper='',lower='',wrapped=false,tailOp=-1,lastBody=-1;
  for(j++;j<Math.min(start+27,f.length)&&permitted.has(f[j]);j++){
   const kind=f[j];
   if(kind===ops.setFont)font=d[j]?.[0];
   if(kind===ops.moveText){
    const [dx,dy]=d[j]??[];
    if(!Number.isFinite(dx)||!Number.isFinite(dy)||(wrapped&&dy!==0))break;
    x+=dx*m[0];y+=dy*m[3];
    if(dy!==0){
     if(!near(x,b.x)||!near(y,b.y)||norm(upper)!==exactText||lastBody<0)break;
     wrapped=true;
    }
   }
   if(kind!==ops.showText)continue;
   textOps.push(j);
   const text=glyphs(d[j]);
   if(wrapped){lower+=text;if(text.trim()){if(font!==b.styleRuns[0].fontName)break;tailOp=j;}}
   else {upper+=text;if(norm(text).endsWith('actuator')&&font===a.styleRuns.at(-1).fontName)lastBody=j;}
  }
  if(f[j]!==ops.endMarkedContent||f[j+1]!==ops.endText||!wrapped||norm(lower)!=='piston'||tailOp<0)continue;
  matches.push({figure:id,headerOp:i,bodyOp:lastBody,tailOp,textOps,underlineOp:marks.length===1?marks[0]:null});
 }
 return matches.length===1?matches[0]:null;
}

export function wrappedNativeCaptionDraft(unit){
 const source=unit?.text;
 if(typeof source!=='string'||!source.endsWith(' piston'))return null;
 const match=caption.exec(source.slice(0,-7));
 if(!match||!unit?.verifiedWrappedCaption||unit.verifiedWrappedCaption.figure!==match[1]||
    unit.boxes?.length!==2||!unit.boxes.every(b=>b.noOverlay))return null;
 return {text:'圖 '+match[1]+'：'+(match[2].toLowerCase()==='cleaned'?'清潔後的':'髒污的')+'致動器活塞',review:false,caution:false};
}

export function wrappedNativeCaptionPaintProof(unit,opList,ops,marks){
 const draft=wrappedNativeCaptionDraft(unit);
 if(!draft||unit.tr!==draft.text)return null;
 const [a,b]=unit.boxes;
 // Read parser boxes carry the deliberate paint lock; native binding still
 // has to be repeated against the actual display stream before any paint.
 const proof=proveWrappedNativeCaption({...a,noOverlay:false,eol:true},{...b,noOverlay:false},opList,ops);
 if(!proof||JSON.stringify(proof)!==JSON.stringify(unit.verifiedWrappedCaption)||proof.underlineOp===null)return null;
 const actual=marks.filter(mark=>{
  const [left,bottom,right,top]=mark.box,prefix=a.styleRuns[0];
  return near(left,a.x,.3)&&near(right,prefix.x+prefix.w,.75)&&
   top<=a.y+.1&&top>=a.y-a.h*.22&&bottom>=a.y-a.h*.3&&top-bottom<=a.h*.2;
 });
 if(actual.length!==1||actual[0].pathIndex!==proof.underlineOp)return null;
 const status=a.styleRuns.find(r=>/^(?:cleaned|dirty)$/iu.test(r.text.trim()));
 const body=a.styleRuns.at(-1);
 if(!status||!body||!/^actuator$/iu.test(body.text.trim()))return null;
 const state=/^cleaned$/iu.test(status.text.trim())?'清潔後的':'髒污的';
 return {proof,underline:actual[0].box,style:[a.styleRuns[0],status,body,b.styleRuns[0]],
  rows:[[{value:'圖 '+proof.figure,style:0},{value:'：',style:2},{value:state,style:1},{value:'致動器',style:2}],[{value:'活塞',style:3}]]};
}

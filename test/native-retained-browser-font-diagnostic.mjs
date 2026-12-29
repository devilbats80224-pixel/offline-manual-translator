// Passive, version-pinned PDF.js actual existing render operator list.
// A missing internal observation is explicitly unavailable; never request
// another list, render, font registration or font load to obtain it.
import {sfntGlyphAdvance} from './sfnt-glyph-advance.mjs';
const finiteDistance=n=>Number.isFinite(n)&&n>=0&&n<=10000?Math.round(n*1000)/1000:null;
const zero=()=>({status:'unavailable',faces:0,embedded:0,loaded:0,unloaded:0,outline:0,unknown:0,glyphs:0,sfntMeasured:0,sfntMismatch:0,sourceMismatch:0,maxSfntError:null,maxSourceError:null});
export function retainedExteriorDiagnostic(value){
 if(!value||typeof value!=='object')return null;
 const out={};for(const k of ['source','target','carrier']){
  const r=value[k];if(!r||!['exterior','protectedPixels','maxDistance'].every(n=>Number.isSafeInteger(r[n])&&r[n]>=0&&r[n]<=2_000_000))return null;
  out[k]={exterior:r.exterior,protectedPixels:r.protectedPixels,maxDistance:r.maxDistance};
 }return out;
}
export function retainedRenderedFontDiagnostic({page,renderTask,OPS,canvas,fontSet}={}){
 const report=zero();try{
  const list=renderTask?._internalRenderTask?.operatorList;
  if(!list?.lastChunk||!Array.isArray(list.fnArray)||!Array.isArray(list.argsArray)||list.fnArray.length!==list.argsArray.length||list.fnArray.length>6000||!fontSet)return report;
  const faces=new Map(),stack=[];let id=null;
  for(const [i,op] of list.fnArray.entries()){
   const a=list.argsArray[i];
   if(op===OPS.save)stack.push(id);
   else if(op===OPS.restore){if(!stack.length)return report;id=stack.pop();}
   else if(op===OPS.setFont){id=a?.[0];if(typeof id!=='string'||!/^g_d\d+_f\d+$/u.test(id))return report;if(!faces.has(id))faces.set(id,{font:page.commonObjs.get(id),glyphs:new Map()});}
   else if(op===OPS.setGState||op===OPS.paintFormXObjectBegin||op===OPS.paintFormXObjectEnd)return report;
   else if(op===OPS.showText){
    const face=faces.get(id);if(!face||!Array.isArray(a?.[0]))return report;
    for(const g of a[0]){
     if(typeof g==='number')continue;
     if(g?.isInFont===false&&face.font?.missingFile===false)continue;
     if(!g||g.isInFont!==true||g.accent||g.vmetric||g.isRotated||typeof g.fontChar!=='string'||Array.from(g.fontChar).length!==1||!Number.isFinite(g.width))return report;
     const widths=face.glyphs.get(g.fontChar)??new Set();widths.add(g.width);face.glyphs.set(g.fontChar,widths);
    }
   }
  }
  if(stack.length||!faces.size||faces.size>32)return report;
  report.faces=faces.size;const ctx=canvas.getContext('2d'),fontBefore=ctx.font;
  let maxSfnt=0,maxSource=0;
  try{for(const [id,{font,glyphs}] of faces){
   if(font?.loadedName!==id||font.missingFile!==false||font.isType3Font===true||font.systemFontInfo||!(font.data instanceof Uint8Array)||font.data.length<1||font.data.length>512*1024||glyphs.size>256){report.unknown++;continue;}
   report.embedded++;
   if(font.disableFontFace===true){report.outline++;continue;}
   const matches=[...fontSet].filter(f=>f.family===id||f.family==='"'+id+'"');
   if(matches.length!==1||matches[0].status!=='loaded'){report.unloaded++;continue;}
   report.loaded++;
   const prefix=(font.italic?'italic':'normal')+' '+(font.black?'900':font.bold?'bold':'normal')+' 32px ';
   ctx.font=prefix+'"'+id+'", '+font.fallbackName;
   for(const [ch,widths] of glyphs){
    report.glyphs++;
    const expected=sfntGlyphAdvance(font.data,ch),actual=ctx.measureText(ch).width;
    if(!Number.isFinite(expected)||!Number.isFinite(actual))continue;
    report.sfntMeasured++;const err=Math.abs(actual-32*expected);maxSfnt=Math.max(maxSfnt,err);if(err>=.03)report.sfntMismatch++;
    const fromSource=Math.max(...[...widths].map(w=>Math.abs(actual-32*w/1000)));maxSource=Math.max(maxSource,fromSource);if(fromSource>=.03)report.sourceMismatch++;
   }
  }}finally{ctx.font=fontBefore;}
  report.maxSfntError=report.sfntMeasured?finiteDistance(maxSfnt):null;report.maxSourceError=report.sfntMeasured?finiteDistance(maxSource):null;
  report.status=report.unloaded?'unloaded':report.outline?'outline':report.unknown||!report.glyphs||report.sfntMeasured!==report.glyphs?'unavailable':report.sfntMismatch?'metric-mismatch':'fully-bound';
  return report;
 }catch{return zero();}
}

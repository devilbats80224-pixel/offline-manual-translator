// Hosted Node default canvas only. PDF.js's browser FontLoader has no DOM
// in this runner. Register exactly the SFNT bytes PDF.js itself derives
// from each actual embedded source font; no installed fallback or source
// mutation. Every alias belongs to the current PDF.js render task and is
// released before the next task. Type3 carriers use their native CharProcs.
import {sfntGlyphAdvance} from './signed-noto-tc-font.mjs';
const maxFonts=32,maxFontBytes=512*1024,maxGlyphs=256;
async function defaultRenderFonts(page,OPS){
 const list=await page.getOperatorList(),rows=new Map(),stack=[];let current=null;
 if(!Array.isArray(list.fnArray)||!Array.isArray(list.argsArray)||list.fnArray.length!==list.argsArray.length||list.fnArray.length>6000)return null;
 const select=id=>{
  if(typeof id!=='string'||!/^g_d\d+_f\d+$/u.test(id))throw Error('font-id');
  if(!rows.has(id)){if(rows.size>=maxFonts)throw Error('font-count');rows.set(id,{font:page.commonObjs.get(id),chars:new Set()});}
  current=id;
 };
 for(const [i,op] of list.fnArray.entries()){
  const a=list.argsArray[i];
  if(op===OPS.save)stack.push(current);
  else if(op===OPS.restore){if(!stack.length)return null;current=stack.pop();}
  else if(op===OPS.paintFormXObjectBegin||op===OPS.paintFormXObjectEnd)return null;
  else if(op===OPS.setFont)select(a?.[0]);
  else if(op===OPS.setGState){
   if(!Array.isArray(a?.[0]))return null;
   for(const pair of a[0])if(pair?.[0]==='Font')select(pair[1]?.[0]);
  }else if(op===OPS.showText){
   const row=rows.get(current);if(!row||!Array.isArray(a?.[0]))return null;
   if(row.font?.isType3Font===true)continue;
   for(const g of a[0]){
    if(typeof g==='number')continue;
    // PDF.js showText advances but never paints an absent glyph of an
    // embedded, non-missing font. Do not invent a replacement glyph.
    if(g?.isInFont===false&&row.font?.missingFile===false)continue;
    if(!g||g.isInFont!==true||g.accent||g.vmetric||g.isRotated||typeof g.fontChar!=='string'||Array.from(g.fontChar).length!==1)return null;
    row.chars.add(g.fontChar);if(row.chars.size>maxGlyphs)return null;
   }
  }
 }
 return stack.length?null:rows;
}
export async function prepareExactEmbeddedNativeFonts({page,OPS,GlobalFonts,canvas,onRefusal}={}){
 const handles=[];let c;
 const release=()=>{
  let valid=true;
  for(const {handle,alias} of handles.splice(0).reverse())try{GlobalFonts.remove(handle);if(GlobalFonts.has(alias))valid=false;}catch{valid=false;}
  return valid;
 };
 const hold=reason=>{try{onRefusal?.(reason);}catch{}if(!release()){try{onRefusal?.('font-release');}catch{}throw Error('embedded-font-release');}return null;};
 try{
  const rows=await defaultRenderFonts(page,OPS);if(!rows)return hold('font-operator-scope');
  c=canvas(8,8);const ctx=c.getContext('2d');
  const stats={registered:0,comparedGlyphs:0,unboundBefore:0};
  for(const [id,{font,chars}] of rows){
   if(font?.isType3Font===true||!chars.size)continue;
   const data=font?.data;
   if(font?.loadedName!==id||font.missingFile!==false||font.disableFontFace!==false||font.systemFontInfo||!(data instanceof Uint8Array)||Object.getPrototypeOf(data)!==Uint8Array.prototype||!data.length||data.length>maxFontBytes||
      !['serif','sans-serif','monospace'].includes(font.fallbackName)||GlobalFonts.has(id))return hold('font-source-identity');
   const bytes=Buffer.from(data),expected=[...chars].map(ch=>sfntGlyphAdvance(bytes,ch));
   if(!expected.length||expected.some(v=>!Number.isFinite(v)||v<0))return hold('font-glyph-map');
   const prefix=(font.italic?'italic':'normal')+' '+(font.black?'900':font.bold?'bold':'normal')+' 32px ';
   const alias='"'+id+'"',stack=alias+', '+font.fallbackName,measure=family=>{ctx.font=prefix+family;return [...chars].map(ch=>ctx.measureText(ch).width);};
   // Baseline demonstrates the unbound Node default path, never accepted.
   const before=measure(stack);stats.unboundBefore+=before.filter((v,i)=>!Number.isFinite(v)||Math.abs(v-32*expected[i])>=.03).length;
   const handle=GlobalFonts.register(bytes,id);
   if(!handle)return hold('font-register');
   handles.push({handle,alias:id});
   if(!GlobalFonts.has(id))return hold('font-register');
   const explicit=measure(alias),actual=measure(stack);
   if(page.commonObjs.get(id)!==font||font.loadedName!==id||!Buffer.from(font.data).equals(bytes)||!GlobalFonts.has(id))return hold('font-source-current');
   if(!expected.every((v,i)=>Number.isFinite(explicit[i])&&Number.isFinite(actual[i])&&Math.abs(explicit[i]-32*v)<.03&&Math.abs(actual[i]-32*v)<.03&&explicit[i]===actual[i]))return hold('font-advance-parity');
   stats.registered++;stats.comparedGlyphs+=expected.length;
  }
  if(!stats.registered)return hold('font-no-embedded');
  return {stats,release};
 }catch{return hold('font-exception');}
 finally{if(c)c.width=c.height=1;}
}

// Render only a fresh private in-process source plan. Every line gets its
// exact source scope and per-occurrence style/advance; no reflow across
// members, no flat-font approximation, no current host publication.
import {PDFDocument,PDFDict,PDFName,PDFArray,PDFRef} from 'pdf-lib';
import {atomicPrimaryNativeSourceCurrent} from './pdf-native-primary-group-source.mjs';
import {fitMixedNativeMember} from './pdf-native-mixed-member-fit.mjs';
import {scopedCjkGlyphCoverage} from './pdf-native-chinese-carrier.mjs';
const N=PDFName.of,scale=4,font='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const hex=(v,n)=>v.toString(16).toUpperCase().padStart(n,'0');
const encode=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const face=(bold,size)=>(bold?'bold ':'')+size*scale+'px '+font;
// Existing carrier's one width per Unicode scalar cannot represent a
// character appearing in two font roles. Encode each unique (scalar,width)
// pair into its own invisible Type3 code and exact ToUnicode mapping.
function attachMixedOccurrenceCarrier(doc,page,line,index){
 const resources=page.node.Resources(),oldFonts=resources.lookup(N('Font')),oldStates=resources.lookup(N('ExtGState'));
 if(!(resources instanceof PDFDict)||!(oldFonts instanceof PDFDict)||!(oldStates instanceof PDFDict))return null;
 const fontKey=N('AtomicPrimaryCjkText'+index),alphaKey=N('AtomicPrimaryCjkAlpha'+index);
 if(oldFonts.has(fontKey)||oldStates.has(alphaKey))return null;
 const byPair=new Map(),ids=[],glyphs=[];
 for(const g of line.glyphs){
  if(!Number.isSafeInteger(g.advance)||g.advance<110||g.advance>1800||typeof g.text!=='string'||g.text.length!==1)return null;
  const key=g.text+':'+g.advance;let code=byPair.get(key);
  if(!code){code=glyphs.length+1;if(code>96)return null;byPair.set(key,code);glyphs.push({text:g.text,width:g.advance});}
  ids.push(code);
 }
 if(!ids.length||line.glyphs.map(g=>g.text).join('')!==line.localized)return null;
 const names=glyphs.map((_,i)=>'g'+(i+1)),widths=glyphs.map(g=>g.width);
 const mapping=glyphs.map((g,i)=>'<'+hex(i+1,2)+'> <'+hex(g.text.codePointAt(0),4)+'>').join('\n');
 const toUnicode=doc.context.register(doc.context.flateStream('/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /AtomicPrimaryCjk def\n/CMapType 2 def\n1 begincodespacerange\n<01> <60>\nendcodespacerange\n'+glyphs.length+' beginbfchar\n'+mapping+'\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n'));
 const charProcs=Object.fromEntries(names.map((name,i)=>[name,doc.context.register(doc.context.flateStream(widths[i]+' 0 0 -200 1000 900 d1 150 100 30 500 re f'))]));
 const ref=doc.context.register(doc.context.obj({Type:'Font',Subtype:'Type3',FontBBox:[0,-200,1000,900],FontMatrix:[.001,0,0,.001,0,0],CharProcs:charProcs,Encoding:{Type:'Encoding',Differences:[1,...names.map(N)]},FirstChar:1,LastChar:names.length,Widths:widths,Resources:{},ToUnicode:toUnicode}));
 const props=resources.clone(doc.context),fonts=oldFonts.clone(doc.context),states=oldStates.clone(doc.context);
 fonts.set(fontKey,ref);states.set(alphaKey,doc.context.register(doc.context.obj({Type:'ExtGState',ca:0,CA:0})));
 props.set(N('Font'),fonts);props.set(N('ExtGState'),states);page.node.set(N('Resources'),props);
 const {x,y,size}=line.placement;
 return 'q '+alphaKey+' gs BT '+fontKey+' '+size.toFixed(5)+' Tf 0 Tc 0 Tw 100 Tz 0 Tr 1 0 0 1 '+x.toFixed(5)+' '+y.toFixed(5)+' Tm <'+ids.map(c=>hex(c,2)).join('')+'> Tj ET Q\n';
}
// This is candidate construction, not approval. The caller independently
// reopens original, omission, visible and searchable final and checks every
// source/target occurrence + all pixels before producing any worker receipt.
export async function paintAtomicPrimaryMixedCandidate({plan,createCanvas,signal,onStage}={}){
 const current=()=>!signal?.aborted&&atomicPrimaryNativeSourceCurrent(plan);
 const note=stage=>{if(!current())throw Error('stale-primary-mixed');try{onStage?.(stage);}catch{}if(!current())throw Error('stale-primary-mixed');};
 let measuring;
 try{
  if(!current()||typeof createCanvas!=='function'||!scopedCjkGlyphCoverage(createCanvas))return null;
  measuring=createCanvas(56,56);const m=measuring.getContext('2d',{willReadFrequently:true});
  const measure=(c,{bold},size)=>{m.font=face(bold,size);const a=m.measureText(c);return {width:a.width/scale,left:a.actualBoundingBoxLeft/scale,right:a.actualBoundingBoxRight/scale,ascent:a.actualBoundingBoxAscent/scale,descent:a.actualBoundingBoxDescent/scale};};
  const fitted=plan.members.map(member=>fitMixedNativeMember({...member,measure}));if(fitted.some(x=>!x)||!current())return null;
  const lines=fitted.flatMap((member,i)=>member.lines.map(r=>({...r,rowIndex:plan.members[i].rowIndex}))),bytes=plan.omitted.bytes;
  if(lines.length!==plan.omitted.binding.scopes.length||!lines.every((r,i)=>JSON.stringify(r.box)===JSON.stringify(plan.omitted.binding.scopes[i]))||await sha(bytes)!==plan.omitted.binding.sha||!current())return null;
  note('mixed-visible-foreground');const doc=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true}),pageNumber=plan.omitted.binding.pageNumber,page=doc.getPage(pageNumber-1),resources=page.node.Resources();
  if(!current()||page.getRotation().angle!==0||!(resources instanceof PDFDict)||resources.has(N('XObject')))return null;
  const props=resources.clone(doc.context);props.set(N('XObject'),doc.context.obj({}));page.node.set(N('Resources'),props);
  for(const line of lines){let canvas;try{
   if(!current())return null;const [L,B,R,T]=line.box,w=Math.floor((R-L)*scale),h=Math.floor((T-B)*scale);
   if(w<12||h<12||w*h>300000)return null;canvas=createCanvas(w,h);const g=canvas.getContext('2d',{willReadFrequently:true});
   g.clearRect(0,0,w,h);g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle='#000000';
   for(const glyph of line.glyphs){g.font=face(glyph.bold,line.placement.size);g.fillText(glyph.text,(glyph.x-L)*scale,(T-line.placement.y)*scale);}
   const pixels=g.getImageData(0,0,w,h).data;let count=0;
   for(let i=3;i<pixels.length;i+=4)if(pixels[i]){const x=(i-3)/4%w,y=Math.floor((i-3)/4/w);if(x<2||x>=w-2||y<2||y>=h-2||pixels[i-3]!==0||pixels[i-2]!==0||pixels[i-1]!==0)return null;count++;}
   if(count<12||count>w*h*.55)return null;
   const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!png||png.size>4*1024*1024||!current())return null;
   const image=await doc.embedPng(await png.arrayBuffer());if(!current())return null;page.drawImage(image,{x:L,y:T-h/scale,width:w/scale,height:h/scale});
  }finally{if(canvas)canvas.width=canvas.height=1;}}
  const visible=await doc.save({useObjectStreams:false});if(!current()||visible.length>32*1024*1024)return null;
  note('mixed-search-carrier');const carrierDoc=await PDFDocument.load(visible,{updateMetadata:false,throwOnInvalidObject:true}),carrierPage=carrierDoc.getPage(pageNumber-1),contents=carrierPage.node.get(N('Contents'));
  const refs=contents instanceof PDFArray?contents.asArray():[contents];if(!refs.length||refs.length>16||refs.some(r=>!(r instanceof PDFRef))||new Set(refs.map(String)).size!==refs.length)return null;
  const codes=[];for(const [i,line] of lines.entries()){const code=attachMixedOccurrenceCarrier(carrierDoc,carrierPage,line,i);if(!code||!current())return null;codes.push(code);}
  carrierPage.node.set(N('Contents'),carrierDoc.context.obj([...refs,carrierDoc.context.register(carrierDoc.context.flateStream(encode(codes.join(''))))]));
  const final=await carrierDoc.save({useObjectStreams:false});if(!current()||final.length>32*1024*1024)return null;
  return {visible,final,lines,sourceOnly:true,paintAuthority:false,visualAccepted:false};
 }catch{return null;}finally{if(measuring)measuring.width=measuring.height=1;}
}

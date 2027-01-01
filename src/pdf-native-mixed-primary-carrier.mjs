// Render only a fresh private in-process source plan. Every line gets its
// exact source scope and per-occurrence style/advance; no reflow across
// members, no flat-font approximation, no current host publication.
import {PDFDocument,PDFDict,PDFName,PDFArray,PDFRef,PDFRawStream,PDFNumber} from 'pdf-lib';
import {atomicPrimaryNativeSourceCurrent} from './pdf-native-primary-group-source.mjs';
import {fitMixedNativeMember,mixedCarrierLineReceipt} from './pdf-native-mixed-member-fit.mjs';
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
// Raw independently reopened proof, not a reproduction of code allocation.
// Resolve each actual Tj byte through its actual Widths and ToUnicode entries;
// the same total width with compensating wrong per-occurrence widths fails.
async function boundedCarrierStream(stream){
 if(!(stream instanceof PDFRawStream)||stream.dict.has(N('DecodeParms'))||stream.dict.has(N('F'))||stream.dict.has(N('FFilter'))||String(stream.dict.get(N('Filter')))!=='/FlateDecode')return null;
 const bytes=stream.getContents(),length=stream.dict.lookup(N('Length'));
 if(!bytes.length||bytes.length>65536||!(length instanceof PDFNumber)||length.asNumber()!==bytes.length||!globalThis.DecompressionStream)return null;
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
 try{const out=new Uint8Array(65536);let at=0;while(true){const v=await reader.read();if(v.done)break;if(at+v.value.length>out.length){await reader.cancel();return null;}out.set(v.value,at);at+=v.value.length;}return Array.from(out.subarray(0,at),c=>String.fromCharCode(c)).join('');}
 finally{reader.releaseLock();}
}
function actualCarrierUnicode(text,last){
 const lead='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /AtomicPrimaryCjk def\n/CMapType 2 def\n1 begincodespacerange\n<01> <60>\nendcodespacerange\n'+last+' beginbfchar\n',end='\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n';
 if(typeof text!=='string'||!text.startsWith(lead)||!text.endsWith(end))return null;
 const rows=text.slice(lead.length,-end.length).split('\n');if(rows.length!==last)return null;
 const map=new Map();for(const row of rows){const m=/^<([0-9A-F]{2})> <([0-9A-F]{4})>$/u.exec(row);if(!m)return null;const code=parseInt(m[1],16),char=parseInt(m[2],16);if(code<1||code>last||map.has(code)||char>=0xd800&&char<=0xdfff)return null;map.set(code,String.fromCharCode(char));}return map;
}
export async function verifyMixedCarrierOccurrenceReadback(bytes,pageNumber,lines){
 try{
  if(!(bytes instanceof Uint8Array)||bytes.length<14||bytes.length>32*1024*1024||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||!Array.isArray(lines)||lines.length<1||lines.length>12||lines.some(r=>!mixedCarrierLineReceipt(r)))return false;
  const doc=await PDFDocument.load(new Uint8Array(bytes),{updateMetadata:false,throwOnInvalidObject:true});if(pageNumber>doc.getPageCount())return false;
  const page=doc.getPage(pageNumber-1),resources=page.node.Resources(),fonts=resources.lookup(N('Font')),states=resources.lookup(N('ExtGState')),contents=page.node.get(N('Contents')),refs=contents instanceof PDFArray?contents.asArray():[contents];
  if(!(fonts instanceof PDFDict)||!(states instanceof PDFDict)||!refs.length||refs.length>32||refs.some(r=>!(r instanceof PDFRef)))return false;
  const raw=await boundedCarrierStream(doc.context.lookup(refs.at(-1)));if(!raw?.endsWith('\n'))return false;
  const rows=raw.slice(0,-1).split('\n');if(rows.length!==lines.length)return false;
  for(const [i,row] of rows.entries()){
   const line=lines[i],match=/^q (\/AtomicPrimaryCjkAlpha\d+) gs BT (\/AtomicPrimaryCjkText\d+) (-?\d+\.\d{5}) Tf 0 Tc 0 Tw 100 Tz 0 Tr 1 0 0 1 (-?\d+\.\d{5}) (-?\d+\.\d{5}) Tm <([0-9A-F]+)> Tj ET Q$/u.exec(row);
   if(!match||match[1]!=='/AtomicPrimaryCjkAlpha'+i||match[2]!=='/AtomicPrimaryCjkText'+i||[line.placement.size,line.placement.x,line.placement.y].some((v,j)=>Math.abs(v-Number(match[j+3]))>0.000006)||match[6].length!==line.glyphs.length*2)return false;
   const f=fonts.lookup(N(match[2].slice(1))),a=states.lookup(N(match[1].slice(1)));
   if(!(f instanceof PDFDict)||String(f.get(N('Type')))!=='/Font'||String(f.get(N('Subtype')))!=='/Type3'||!(a instanceof PDFDict)||String(a.get(N('Type')))!=='/ExtGState'||String(a.get(N('ca')))!=='0'||String(a.get(N('CA')))!=='0')return false;
   const first=f.lookup(N('FirstChar')),last=f.lookup(N('LastChar')),widths=f.lookup(N('Widths')),encoding=f.lookup(N('Encoding')),procs=f.lookup(N('CharProcs'));
   if(!(first instanceof PDFNumber)||first.asNumber()!==1||!(last instanceof PDFNumber)||!Number.isSafeInteger(last.asNumber())||last.asNumber()<1||last.asNumber()>96||!(widths instanceof PDFArray)||widths.size()!==last.asNumber()||!(encoding instanceof PDFDict)||!(procs instanceof PDFDict)||procs.keys().length!==last.asNumber())return false;
   const count=last.asNumber(),map=actualCarrierUnicode(await boundedCarrierStream(f.lookup(N('ToUnicode'))),count),differences=encoding.lookup(N('Differences'));
   if(!map||!(differences instanceof PDFArray)||differences.size()!==count+1||String(differences.get(0))!=='1')return false;
   const units=[];for(let j=0;j<count;j++){
    const width=widths.get(j),name='g'+(j+1);if(!(width instanceof PDFNumber)||!Number.isSafeInteger(width.asNumber())||width.asNumber()<110||width.asNumber()>1800||String(differences.get(j+1))!=='/'+name)return false;
    const rawGlyph=await boundedCarrierStream(procs.lookup(N(name)));if(rawGlyph!==width.asNumber()+' 0 0 -200 1000 900 d1 150 100 30 500 re f')return false;units.push(width.asNumber());
   }
   const used=new Set();for(const [j,glyph] of line.glyphs.entries()){
    const code=parseInt(match[6].slice(j*2,j*2+2),16);if(code<1||code>count||map.get(code)!==glyph.text||units[code-1]!==glyph.advance)return false;used.add(code);
   }
   if(used.size!==count)return false;
  }
  return true;
 }catch{return false;}
}
// Source absence is independently required before any draw. PDF-lib
// generates this direct empty array when normalizing the page.
function restoreGeneratedEmptyAtomicAnnots(page){
 const generated=page.node.get(N('Annots'));
 if(!(generated instanceof PDFArray)||generated.size()!==0)return false;
 page.node.delete(N('Annots'));return true;
}
// This is candidate construction, not approval. The caller independently
// reopens original, omission, visible and searchable final and checks every
// source/target occurrence + all pixels before producing any worker receipt.
// Independent callers measure the exact same source-bound member style
// with their own canvas. No shared worker metrics or paint authority.
export function measureAtomicPrimaryMemberLines(plan,createCanvas){
 let measuring;
 try{
  if(!atomicPrimaryNativeSourceCurrent(plan)||typeof createCanvas!=='function'||!scopedCjkGlyphCoverage(createCanvas))return null;
  measuring=createCanvas(56,56);const m=measuring.getContext('2d',{willReadFrequently:true});
  const measure=(c,{bold},size)=>{m.font=face(bold,size);const a=m.measureText(c);return {width:a.width/scale,left:a.actualBoundingBoxLeft/scale,right:a.actualBoundingBoxRight/scale,ascent:a.actualBoundingBoxAscent/scale,descent:a.actualBoundingBoxDescent/scale};};
  const fitted=plan.members.map(member=>fitMixedNativeMember({...member,measure}));if(fitted.some(x=>!x)||!atomicPrimaryNativeSourceCurrent(plan))return null;
  const lines=fitted.flatMap((member,i)=>member.lines.map(r=>({...r,rowIndex:plan.members[i].rowIndex})));
  return lines.length===plan.omitted.binding.scopes.length&&lines.every((r,i)=>JSON.stringify(r.box)===JSON.stringify(plan.omitted.binding.scopes[i]))?lines:null;
 }catch{return null;}finally{if(measuring)measuring.width=measuring.height=1;}
}
// Rasterize each glyph exactly once in a transparent guard around the
// independently source-owned crop. Actual support outside that crop, not
// an arbitrary interior edge margin or ink density, rejects the candidate.
// The guard is a drawing space sized from the fitted glyph size, never a
// larger admitted output area. The final embedded bitmap is the exact crop.
export function proveAtomicPrimaryForegroundPixels(pixels,width,height,guard){
 try{
  if(!(pixels instanceof Uint8ClampedArray)||![width,height,guard].every(Number.isSafeInteger)||width<1||height<1||guard<1)return false;
  const fullWidth=width+2*guard,fullHeight=height+2*guard,bytes=fullWidth*fullHeight*4;
  if(!Number.isSafeInteger(bytes)||pixels.length!==bytes)return false;
  let count=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
   const x=(i-3)/4%fullWidth-guard,y=Math.floor((i-3)/4/fullWidth)-guard;
   if(x<0||x>=width||y<0||y>=height||pixels[i-3]!==0||pixels[i-2]!==0||pixels[i-1]!==0)return false;
   count++;
  }
  return count>0;
 }catch{return false;}
}
export function paintAtomicPrimaryForegroundLine(line,createCanvas){
 let guarded,crop;
 try{
  if(typeof createCanvas!=='function'||!mixedCarrierLineReceipt(line))return null;
  const [L,B,R,T]=line.box,w=Math.floor((R-L)*scale),h=Math.floor((T-B)*scale),guard=Math.ceil(line.placement.size*scale);
  const W=w+2*guard,H=h+2*guard;
  if(![w,h,guard,W,H,W*H*4].every(v=>Number.isSafeInteger(v)&&v>0))return null;
  guarded=createCanvas(W,H);const g=guarded.getContext('2d',{willReadFrequently:true});
  if(!g||guarded.width!==W||guarded.height!==H)return null;
  g.clearRect(0,0,W,H);g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle='#000000';
  for(const glyph of line.glyphs){g.font=face(glyph.bold,line.placement.size);g.fillText(glyph.text,(glyph.x-L)*scale+guard,(T-line.placement.y)*scale+guard);}
  const support=g.getImageData(0,0,W,H);
  if(!proveAtomicPrimaryForegroundPixels(support.data,w,h,guard))return null;
  crop=createCanvas(w,h);const c=crop.getContext('2d',{willReadFrequently:true});
  if(!c||crop.width!==w||crop.height!==h)return null;
  // Exact integer copy, no scaling or second glyph rendering.
  c.putImageData(support,-guard,-guard,guard,guard,w,h);
  const result={canvas:crop,width:w,height:h};crop=null;return result;
 }catch{return null;}finally{if(guarded)guarded.width=guarded.height=1;if(crop)crop.width=crop.height=1;}
}
export async function paintAtomicPrimaryMixedCandidate({plan,createCanvas,signal,onStage}={}){
 const current=()=>!signal?.aborted&&atomicPrimaryNativeSourceCurrent(plan);
 const note=stage=>{if(!current())throw Error('stale-primary-mixed');try{onStage?.(stage);}catch{}if(!current())throw Error('stale-primary-mixed');};
 try{
  if(!current())return null;
  const lines=measureAtomicPrimaryMemberLines(plan,createCanvas),bytes=plan.omitted.bytes;
  if(!lines||await sha(bytes)!==plan.omitted.binding.sha||!current())return null;
  note('mixed-visible-foreground');const doc=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true}),pageNumber=plan.omitted.binding.pageNumber,page=doc.getPage(pageNumber-1),resources=page.node.Resources();
  if(!current()||page.getRotation().angle!==0||page.node.has(N('Annots'))||!(resources instanceof PDFDict)||resources.has(N('XObject')))return null;
  const props=resources.clone(doc.context);props.set(N('XObject'),doc.context.obj({}));page.node.set(N('Resources'),props);
  for(const line of lines){let canvas;try{
   if(!current())return null;const [L,,,T]=line.box,foreground=paintAtomicPrimaryForegroundLine(line,createCanvas);
   if(!foreground)return null;const {width:w,height:h}=foreground;canvas=foreground.canvas;
   const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!png||png.size>4*1024*1024||!current())return null;
   const image=await doc.embedPng(await png.arrayBuffer());if(!current())return null;page.drawImage(image,{x:L,y:T-h/scale,width:w/scale,height:h/scale});
  }finally{if(canvas)canvas.width=canvas.height=1;}}
  // PDF-lib drawImage normalizes this annotation-free page and creates a
  // direct empty /Annots array. Restore the original absent representation
  // only for that exact generated empty array; no annotation may be removed.
  if(!current()||!restoreGeneratedEmptyAtomicAnnots(page))return null;
  const visible=await doc.save({useObjectStreams:false});if(!current()||visible.length>32*1024*1024)return null;
  note('mixed-search-carrier');const carrierDoc=await PDFDocument.load(visible,{updateMetadata:false,throwOnInvalidObject:true}),carrierPage=carrierDoc.getPage(pageNumber-1),contents=carrierPage.node.get(N('Contents'));
  const refs=contents instanceof PDFArray?contents.asArray():[contents];if(!refs.length||refs.length>16||refs.some(r=>!(r instanceof PDFRef))||new Set(refs.map(String)).size!==refs.length)return null;
  const codes=[];for(const [i,line] of lines.entries()){const code=attachMixedOccurrenceCarrier(carrierDoc,carrierPage,line,i);if(!code||!current())return null;codes.push(code);}
  carrierPage.node.set(N('Contents'),carrierDoc.context.obj([...refs,carrierDoc.context.register(carrierDoc.context.flateStream(encode(codes.join(''))))]));
  const final=await carrierDoc.save({useObjectStreams:false});if(!current()||final.length>32*1024*1024)return null;
  return {visible,final,lines,sourceOnly:true,paintAuthority:false,visualAccepted:false};
 }catch{return null;}
}

import {fo13ProtectedTileGeometryCurrent} from './public-fo13-native-binding.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {readReviewedDamagedAuthoredInkRows,readReviewedDamagedCanvasRowAlpha,reviewedDamagedAuthoredInkRowsCurrent,readReviewedDamagedAuthoredInkSegments,reviewedDamagedAuthoredInkAdaptiveCurrent} from './native-logical-role-page-omission.mjs';
import {encodeNativeStraightAlphaPng} from './native-straight-alpha-png.mjs';
import {legacyPrimaryTrademarkCurrent,legacyPrimaryTrademarkRowCurrent,legacyPrimaryEmphasisCurrent,legacyPrimaryEmphasisSegments} from './native-legacy-primary-multiline.mjs';
import {readAuthenticatedNativeConnectiveOutline} from './native-connective-outline-provider.mjs';
import {prepareTelCompositeOpticalFit,telCompositeWidthFactors} from './public-tel-composite.mjs';
import {PDFArray,PDFDict,PDFDocument,PDFName,PDFRawStream,PDFRef,PDFImage,degrees,drawImage,drawSvgPath,rgb} from 'pdf-lib';
import {tokenize} from './pdf-native-row-span-pilot.mjs';

const N=PDFName.of;
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),a=>a.toString(16).padStart(2,'0')).join('');
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const rect=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
const encode=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const hex=(v,n)=>v.toString(16).toUpperCase().padStart(n,'0');
const word=c=>/^[\p{Script=Han}A-Za-z0-9 ()（）。，、；：®.+/%°-]$/u.test(c);
// Standard literal separator and Traditional Chinese quotation marks can
// occur in an independently approved complete reading. Only the privately
// bound authored logical row path consumes this extra alphabet. All
// ordinary/legacy source gates and exact target bytes remain unchanged.
const reviewedPunctuation=ch=>ch==='|'||ch==='「'||ch==='」';
export const reviewedLogicalVisibleGlyphSupported=(ch,reviewed=false)=>typeof ch==='string'&&ch.length===1&&(word(ch)||/^[•●"”″™，]$/u.test(ch)||reviewed===true&&reviewedPunctuation(ch));
const sameRect=(x,y)=>x.every((v,i)=>v===y[i]);
const fontKey=N('LocalVerifiedCjkText'),alphaKey=N('LocalVerifiedCjkAlpha');
const boundedNumber=x=>Number.isFinite(x)&&Math.abs(x)<16384;
// PDF serialization itself uses five fractional digits; zero-size output
// cannot carry any glyph. No minimum points/ratio or maximum typography is
// inferred from a source font. All actual bounds and ink checks remain.
const positivePdfSize=x=>Number.isFinite(x)&&Number(x.toFixed(5))>0;
const positiveGlyphMetric=x=>Number.isFinite(x)&&Math.round(x*1000)>0&&Number.isSafeInteger(Math.round(x*1000));
// Preferred source-typography attempts first, then keep shrinking only
// toward representable positive geometry. The factors are search spacing,
// not limits; a failed candidate never authorizes clipping or invisible ink.
export function* geometryFontSizeAttempts(size,preferred=[]){
 if(!positivePdfSize(size))return;
 let last=size;yield last;
 for(const value of preferred){if(positivePdfSize(value)&&value<last){last=value;yield last;}}
 // Coarser search once a source row has already exhausted normal sizes;
 // preserve the actual positive glyph/paint proof at every candidate.
 while(positivePdfSize(last)){const next=last*(last>1?.9:.5);if(!positivePdfSize(next)||next>=last)return;last=next;yield last;}
}

async function rawStream(doc,ref,expected){
 const stream=doc.context.lookup(ref);
 if(!(stream instanceof PDFRawStream)||stream.dict.has(N('DecodeParms'))||stream.dict.has(N('F'))||stream.dict.has(N('FFilter')))return null;
 const data=stream.getContents();
 if(!data.length||data.length>65536)return null;
 const filter=stream.dict.get(N('Filter'));
 let out;
 if(!filter)out=new Uint8Array(data);
 else{
  if(String(filter)!=='/FlateDecode'||!globalThis.DecompressionStream)return null;
  const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  try{
   const buf=new Uint8Array(65536);let at=0;
   for(;;){
    const step=await reader.read();if(step.done)break;
    if(at+step.value.length>buf.length){await reader.cancel();return null;}
    buf.set(step.value,at);at+=step.value.length;
   }
   out=buf.slice(0,at);
  }finally{reader.releaseLock();}
 }
 return out.length&&await sha(out)===expected?Array.from(out,c=>String.fromCharCode(c)).join(''):null;
}

function anchorFor(text,underline){
 const t=tokenize(text),matches=[];if(!t)return null;
 let depth=0,inText=false;
 for(const [i,v] of t.entries()){
  if(v.word==='q')depth++;
  if(v.word==='Q')depth--;
  if(v.word==='BT')inText=true;
  if(v.word==='ET')inText=false;
  if(v.word!=='re'||t[i+1]?.word!=='n'||t[i-5]?.word!=='ET'||depth!==0||inText)continue;
  const p=t.slice(i-4,i);
  if(p.length!==4||p.some(x=>x.kind!=='number'))continue;
  const [x,y,w,h]=p.map(x=>Number(x.word));
  if(sameRect([x,y,x+w,y+h],underline))matches.push(t[i-5].to);
 }
 return matches.length===1?matches[0]:null;
}

function attachProperties(doc,page,text,metrics,keys={fontKey,alphaKey}){
 const {fontKey,alphaKey}=keys;
 const resources=page.node.Resources();
 if(!(resources instanceof PDFDict))return null;
 const currentFonts=resources.lookup(N('Font')),currentStates=resources.lookup(N('ExtGState'));
 if(!(currentFonts instanceof PDFDict)||currentStates!==undefined&&!(currentStates instanceof PDFDict)||
    currentFonts.has(fontKey)||currentStates?.has(alphaKey))return null;
 const fonts=currentFonts.clone(doc.context),states=currentStates?.clone(doc.context)??doc.context.obj({});
 const props=resources.clone(doc.context);
 const glyphs=[...new Set(text)],ids=new Map(glyphs.map((c,i)=>[c,i+1]));
 const names=glyphs.map((_,i)=>'g'+(i+1)),widths=glyphs.map(c=>metrics.get(c));
 const entries=glyphs.map(c=>'<'+hex(ids.get(c),2)+'> <'+hex(c.codePointAt(0),4)+'>').join('\n');
 const toUnicode=doc.context.register(doc.context.flateStream(
  '/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /LocalTranslatedCjk def\n/CMapType 2 def\n1 begincodespacerange\n<01> <60>\nendcodespacerange\n'+
  glyphs.length+' beginbfchar\n'+entries+'\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n'));
 const charProcs=Object.fromEntries(names.map((name,i)=>[name,doc.context.register(doc.context.flateStream(widths[i]+' 0 0 -200 1000 900 d1 150 100 30 500 re f'))]));
 const ref=doc.context.register(doc.context.obj({Type:'Font',Subtype:'Type3',FontBBox:[0,-200,1000,900],FontMatrix:[.001,0,0,.001,0,0],
  CharProcs:charProcs,Encoding:{Type:'Encoding',Differences:[1,...names.map(N)]},FirstChar:1,LastChar:names.length,Widths:widths,Resources:{},ToUnicode:toUnicode}));
 fonts.set(fontKey,ref);states.set(alphaKey,doc.context.register(doc.context.obj({Type:'ExtGState',ca:0,CA:0})));
 props.set(N('Font'),fonts);props.set(N('ExtGState'),states);
 page.node.set(N('Resources'),props);
 return Array.from(text,c=>hex(ids.get(c),2)).join('');
}

// This only stages a native searchable carrier on the explicitly approved
// visible rendition. Do not display or save until createIsolatedNativeReplacement
// independently checks changed pixels and native searches on the final bytes.
export async function stageNativeCjkCarrier({visiblePdf,visibleSha,omissionDecodedSha,pageNumber,underline,box,localized,placement,measure}={}){
 if(!(visiblePdf instanceof Uint8Array)||visiblePdf.length<14||visiblePdf.length>32*1024*1024||
    ![visibleSha,omissionDecodedSha].every(hash)||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>2048||
    !rect(underline)||!rect(box)||typeof measure!=='function'||typeof localized!=='string'||
    localized.length>96||!Array.from(localized).every(c=>c.length===1&&word(c))||
    !/\p{Script=Han}/u.test(localized)||localized.trim()!==localized)return null;
 const bytes=visiblePdf.slice(),bounds=box.slice(),mark=underline.slice(),{x,y,size}=placement??{};
 if(![...bounds,...mark,x,y,size].every(boundedNumber)||!positivePdfSize(size)||x<bounds[0]||
    y-size*.2<bounds[1]||y+size*.9>bounds[3])return null;
 try{
  if(await sha(bytes)!==visibleSha)return null;
  const metrics=new Map([...new Set(localized)].map(c=>[c,Math.round(measure(c)*1000)]));
  if([...metrics.values()].some(v=>!Number.isSafeInteger(v)||v<=0)||
     x+Array.from(localized).reduce((n,c)=>n+metrics.get(c),0)*size/1000>bounds[2])return null;
  const doc=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
  if(doc.getPageCount()>2048||pageNumber>doc.getPageCount())return null;
  const page=doc.getPage(pageNumber-1),original=page.node.get(N('Contents'));
  const refs=original instanceof PDFArray?original.asArray():[original];
  if(refs.length<1||refs.length>4||refs.some(r=>!(r instanceof PDFRef))||new Set(refs.map(String)).size!==refs.length)return null;
  const matches=[];
  for(const [i,ref] of refs.entries()){
   const text=await rawStream(doc,ref,omissionDecodedSha);if(text)matches.push({i,text});
  }
  if(matches.length!==1)return null;
  const {i,text}=matches[0],at=anchorFor(text,mark);
  if(!Number.isSafeInteger(at)||at<1)return null;
  const chars=attachProperties(doc,page,localized,metrics);if(!chars)return null;
  const code='\nq '+alphaKey+' gs BT '+fontKey+' '+size.toFixed(5)+' Tf 0 Tc 0 Tw 100 Tz 0 Tr 1 0 0 1 '+
   x.toFixed(5)+' '+y.toFixed(5)+' Tm <'+chars+'> Tj ET Q\n';
  const next=doc.context.register(doc.context.flateStream(encode(text.slice(0,at)+code+text.slice(at))));
  if(original instanceof PDFArray){
   const arr=doc.context.obj(refs.map((r,j)=>j===i?next:r));page.node.set(N('Contents'),arr);
  }else page.node.set(N('Contents'),next);
  return await doc.save({useObjectStreams:false});
 }catch{return null;}
}

const cjkFont='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
const opticalScale=4;
// Reviewed logical planner and painter use the same actual CSS optical
// size and fallback font. Repeated Unicode can have different exact
// advances in bold and regular. Optical-only Preview draws both; the
// separate selectable carrier still refuses an ambiguous width map.
export function measureReviewedLogicalRoleOpticalRow({context,text,points,traits,segments,previewOnly=false}={}){
 try{
  if(!context||typeof context.measureText!=='function'||typeof text!=='string'||!text||!positivePdfSize(points)||typeof traits?.bold!=='boolean'||typeof traits?.italic!=='boolean')return null;
  const mixed=Array.isArray(segments)&&segments.length>0,parts=mixed?segments:[{text,traits}];
  if(parts.map(p=>p.text).join('')!==text||parts.some(p=>typeof p.text!=='string'||!p.text||typeof p.traits?.bold!=='boolean'||typeof p.traits?.italic!=='boolean'))return null;
  const px=points*opticalScale,metrics=new Map(),runs=[];let pen=0,left=Infinity,right=-Infinity,ascent=mixed?0:-Infinity,descent=mixed?0:-Infinity,carrier=0,selectable=true;
  for(const part of parts){
   const font=(part.traits.italic?'italic ':'')+(part.traits.bold?'bold ':'')+px+'px '+cjkFont;context.font=font;
   const m=context.measureText(part.text);if(![m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].every(Number.isFinite)||m.width<0)return null;
   for(const ch of part.text){const v=context.measureText(ch).width/px;if(!positiveGlyphMetric(v))return null;
    if(metrics.has(ch)&&metrics.get(ch)!==v){selectable=false;if(!previewOnly)return null;}else metrics.set(ch,v);
    carrier+=Math.round(v*1000);
   }
   left=Math.min(left,pen-m.actualBoundingBoxLeft);right=Math.max(right,pen+m.actualBoundingBoxRight);ascent=Math.max(ascent,m.actualBoundingBoxAscent);descent=Math.max(descent,m.actualBoundingBoxDescent);
   if(mixed)runs.push({text:part.text,font,ink:part.ink,pen,bold:part.traits.bold,width:m.width});pen+=m.width;
  }
  return {actual:{width:pen,actualBoundingBoxLeft:-left,actualBoundingBoxRight:right,actualBoundingBoxAscent:ascent,actualBoundingBoxDescent:descent},metrics,paintRuns:mixed?runs:null,carrier:carrier*points/1000,selectable};
 }catch{return null;}
}
const paintModes={body:'#171717',markedSku:'#0070c0'};

// Select a source-preferred font whose actual raster ink and future Unicode advances
// both fit. Neither overdraw, cropping, changed scope nor native-only success
// is a fallback. The measured geometry, not a source-relative cutoff, decides.
export function fitNativeCjkRow({context,width,height,left,baseline,size,localized,parts}={}){
 if(!context||typeof context.measureText!=='function'||typeof localized!=='string'||!Array.isArray(parts)||
    ![width,height,left,baseline,size].every(Number.isFinite)||!positivePdfSize(size)||left<0||baseline<=1||baseline>=height-1||width<=left+1)return null;
 const nominal=Array.from({length:12},(_,i)=>size-(i+1)*.2);
 for(const chosen of geometryFontSizeAttempts(size,nominal)){
  const px=chosen*opticalScale;
  context.font=px+'px '+cjkFont;context.textBaseline='alphabetic';
  const metrics=new Map([...new Set(localized)].map(ch=>[ch,context.measureText(ch).width/px]));
  if([...metrics.values()].some(n=>!positiveGlyphMetric(n)))return null;
  const advance=Array.from(localized).reduce((n,ch)=>n+Math.round(metrics.get(ch)*1000),0)*px/1000;
  const line=[];let pen=left,valid=left+advance<=width-1;
  for(const p of parts){
   const m=context.measureText(p.text);
   if(![m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].every(Number.isFinite))return null;
   if((p.text.trim()&&m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=0)||pen-m.actualBoundingBoxLeft<1||pen+Math.max(m.width,m.actualBoundingBoxRight)>width-1||
      baseline-m.actualBoundingBoxAscent<1||baseline+m.actualBoundingBoxDescent>height-1||
      p.role==='markedSku'&&baseline+1.6*opticalScale>height-1){valid=false;break;}
   line.push({text:p.text,role:p.role,left:pen,width:m.width});
   pen+=m.width;
  }
  if(valid)return {line,metrics,size:chosen};
 }
 return null;
}

// Drawing produces a separately reopenable visible PDF; adding the native
// text does not count as visible drawing. Caller supplies an independently
// admitted omission and typed segments already selected by the normal layout.
// It must still run the final-review pixel proof on both returned byte streams.
async function paintCanvasForeground({box,localized,segments,placement,createCanvas}={}){
 if(!rect(box)||
    typeof localized!=='string'||localized.length>96||!Array.from(localized).every(c=>c.length===1&&word(c))||
    !/\p{Script=Han}/u.test(localized)||typeof createCanvas!=='function'||!Array.isArray(segments)||segments.length<1||segments.length>7)return null;
 const scope=box.slice(),{x,y,size}=placement??{};
 let parts;try{parts=structuredClone(segments);}catch{return null;}
 if(!parts.every(p=>typeof p?.text==='string'&&p.text.length&&Object.hasOwn(paintModes,p.role)&&
    (p.role!=='markedSku'||/^[A-Z][A-Z0-9]{2,27}$/u.test(p.text)))||
    parts.map(p=>p.text).join('')!==localized||parts.filter(p=>p.role==='markedSku').length>1||
    ![...scope,x,y,size].every(boundedNumber)||x<scope[0]||y<=scope[1]||y>=scope[3])return null;
 if(!positivePdfSize(size)||scope[2]-scope[0]>800||scope[3]-scope[1]>120)return null;
 const width=Math.floor((scope[2]-scope[0])*opticalScale),height=Math.floor((scope[3]-scope[1])*opticalScale);
 if(width<1||height<1||!Number.isSafeInteger(width*height*4))return null;
 let canvas,kept=false;
 try{
  canvas=createCanvas(width,height);if(canvas.width!==width||canvas.height!==height||typeof canvas.toBlob!=='function')return null;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  const baseline=(scope[3]-y)*opticalScale;
  const fit=fitNativeCjkRow({context:c,width,height,left:(x-scope[0])*opticalScale,baseline,size,localized,parts});
  if(!fit)return null;
  for(const p of fit.line){
   c.fillStyle=paintModes[p.role];c.fillText(p.text,p.left,baseline);
   if(p.role==='markedSku')c.fillRect(p.left,baseline+opticalScale,p.width,.6*opticalScale);
  }
  const pixels=c.getImageData(0,0,width,height).data;
  if(!pixels.some((v,i)=>i%4===3&&v>0))return null;
  kept=true;
  return {canvas,width,height,scope,pixels,measure:ch=>fit.metrics.get(ch),placement:{x,y,size:fit.size}};
 }catch{return null;}
 finally{if(canvas&&!kept)canvas.width=canvas.height=1;}
}
export async function prepareNativeCjkOpaqueForeground(options){
 const rendered=await paintCanvasForeground(options);
 if(!rendered)return null;
 const {canvas,pixels:rgba,width,height,scope,placement,measure}=rendered;
 try{return {foreground:{rgba,width,height,scope,samplesPerPoint:opticalScale},placement,measure};}
 finally{canvas.width=canvas.height=1;}
}

export async function paintNativeCjkCandidate({omissionPdf,omissionSha,pageNumber,box,localized,segments,placement,createCanvas,writeOpaque}={}){
 if(!(omissionPdf instanceof Uint8Array)||omissionPdf.length<14||omissionPdf.length>32*1024*1024||
    !hash(omissionSha)||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>2048)return null;
 const bytes=omissionPdf.slice();let rendered;
 try{
  if(await sha(bytes)!==omissionSha)return null;
  rendered=await paintCanvasForeground({box,localized,segments,placement,createCanvas});
  if(!rendered)return null;
  const {canvas,width,height,scope,pixels,measure,placement:provedPlacement}=rendered;
  if(writeOpaque!==undefined){
   if(typeof writeOpaque!=='function')return null;
   const visiblePdf=await writeOpaque({rgba:pixels,width,height,scope:scope.slice(),samplesPerPoint:opticalScale});
   return visiblePdf?{visiblePdf,measure,placement:provedPlacement}:null;
  }
  const png=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('no browser paint')),'image/png'));
  if(png.size>4*1024*1024)return null;
  const doc=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
  if(doc.getPageCount()>2048||doc.getPageCount()<pageNumber)return null;
  const img=await doc.embedPng(await png.arrayBuffer());
  const page=doc.getPage(pageNumber-1);
  if(page.getRotation().angle!==0)return null;
  page.drawImage(img,{x:scope[0],y:scope[3]-height/opticalScale,width:width/opticalScale,height:height/opticalScale});
  return {visiblePdf:await doc.save({useObjectStreams:false}),measure,placement:provedPlacement};
 }catch{return null;}
 finally{if(rendered)rendered.canvas.width=rendered.canvas.height=1;}
}

// Add a searchable twin to a separately validated visible drawing. This
// alternate path has no SKU underline anchor and does not alter source paint
// streams; a caller must still prove the omission and compare final renders.
export function appendScopedNativeCjkCarrier({visiblePdf,visibleSha,pageNumber,box,...row}={}){
 return appendScopedPageCarriers({visiblePdf,visibleSha,pageNumber,rows:[{box,...row}]});
}

// Display orientation is explicit and must match the unchanged page rotation.
// The existing upright scope path keeps its original admission and keys.
export function appendDisplayScopedPageCarriers({displayRotation,...args}={}){
 if(![0,90,180,270].includes(displayRotation))return null;
 return appendScopedPageCarriers({...args,displayRotation});
}
const displayMatrix=rotation=>({0:[1,0,0,1],90:[0,1,-1,0],180:[-1,0,0,-1],270:[0,-1,1,0]})[rotation];
function displayGlyphInside(scope,line,width,size,matrix){
 const [a,b,c,d]=matrix;
 const corners=[[0,-size*.2],[width,-size*.2],[0,size*.9],[width,size*.9]].map(([u,v])=>[line.x+a*u+c*v,line.y+b*u+d*v]);
 return corners.every(([x,y])=>x>=scope[0]&&x<=scope[2]&&y>=scope[1]&&y<=scope[3]);
}
export async function appendScopedPageCarriers({visiblePdf,visibleSha,pageNumber,rows,displayRotation,signal,typedPageBatch=false,legacyPrimaryTrademarkLease}={}){
 const legacy=legacyPrimaryTrademarkLease!==undefined;if(legacy&&(displayRotation!==0||typedPageBatch||!legacyPrimaryTrademarkCurrent(legacyPrimaryTrademarkLease)))return null;
 if(!(visiblePdf instanceof Uint8Array)||visiblePdf.length<14||visiblePdf.length>32*1024*1024||!hash(visibleSha)||
    !Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||!Array.isArray(rows)||!rows.length||rows.length>(displayRotation===undefined&&!typedPageBatch?4:192)||signal?.aborted)return null;
 const bytes=new Uint8Array(visiblePdf);
 try{
  if(await sha(bytes)!==visibleSha)return null;
  const doc=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
  if(doc.getPageCount()>24||pageNumber>doc.getPageCount())return null;
  const page=doc.getPage(pageNumber-1),original=page.node.get(N('Contents'));
  const matrix=displayRotation===undefined?null:displayMatrix(displayRotation);
  if(displayRotation!==undefined&&(!matrix||page.getRotation().angle!==displayRotation)||typedPageBatch&&(matrix||page.getRotation().angle!==0))return null;
  const refs=original instanceof PDFArray?original.asArray():[original];
  if(!refs.length||refs.length>16||refs.some(ref=>!(ref instanceof PDFRef))||new Set(refs.map(String)).size!==refs.length)return null;
  const codes=[];
  for(const [index,row] of rows.entries()){
   const {box,localized,lines,placement,measure}=row;
   if(signal?.aborted||legacy&&!legacyPrimaryTrademarkRowCurrent(legacyPrimaryTrademarkLease,row))return null;
   if((matrix||typedPageBatch)&&index>0&&index%4===0){await new Promise(resolve=>setTimeout(resolve,0));if(signal?.aborted)return null;}
   if(!rect(box)||typeof measure!=='function'||typeof localized!=='string'||localized.length>96||localized.trim()!==localized||
      !Array.from(localized).every(ch=>ch.length===1&&(word(ch)||/^[•●"”″™，]$/u.test(ch)||legacy&&ch==='*'&&legacyPrimaryTrademarkRowCurrent(legacyPrimaryTrademarkLease,row)))||!/\p{Script=Han}/u.test(localized))return null;
   const scope=box.slice(),{x,y,size}=placement??{},pieces=Array.isArray(lines)?lines:[{text:localized,x,y}];
   if(![...scope,size].every(boundedNumber)||!positivePdfSize(size)||!pieces.length||pieces.length>6||
      pieces.map(line=>line?.text).join('')!==localized||pieces.some(line=>!line?.text||
       ![line.x,line.y].every(boundedNumber)||(!matrix&&(line.x<scope[0]||line.y-size*.2<scope[1]||line.y+size*.9>scope[3]))))return null;
   const metrics=new Map([...new Set(localized)].map(ch=>[ch,Math.round(measure(ch)*1000)]));
   if([...metrics.values()].some(v=>!Number.isSafeInteger(v)||v<=0)||
      pieces.some(line=>{
       const width=Array.from(line.text).reduce((n,c)=>n+metrics.get(c),0)*size/1000;
       return matrix?!displayGlyphInside(scope,line,width,size,matrix):line.x+width>scope[2];
      }))return null;
   let fontKey=N('LocalScopedCjkText'+index),alphaKey=N('LocalScopedCjkAlpha'+index);
   if(matrix||typedPageBatch){
    const resources=page.node.Resources(),fonts=resources?.lookup(N('Font')),states=resources?.lookup(N('ExtGState'));
    const prefix=typedPageBatch?'LocalScopedBatchCjk':'LocalDisplayCjk';
    const key=Array.from({length:192},(_,n)=>[N(prefix+'Text'+n),N(prefix+'Alpha'+n)]).find(([f,a])=>!fonts?.has(f)&&!states?.has(a));
    if(!key)return null;[fontKey,alphaKey]=key;
   }
   const chars=attachProperties(doc,page,localized,metrics,{fontKey,alphaKey});if(!chars)return null;
   let at=0;
   const rows=pieces.map(line=>{
    const stop=at+line.text.length*2,part=chars.slice(at,stop);at=stop;
    return (matrix?matrix.join(' '):'1 0 0 1')+' '+line.x.toFixed(5)+' '+line.y.toFixed(5)+' Tm <'+part+'> Tj';
   });
   codes.push('q '+alphaKey+' gs BT '+fontKey+' '+size.toFixed(5)+' Tf 0 Tc 0 Tw 100 Tz 0 Tr '+rows.join('\n')+' ET Q\n');
  }
  const stream=doc.context.register(doc.context.flateStream(encode(codes.join(''))));
  page.node.set(N('Contents'),doc.context.obj([...refs,stream]));
  const output=await doc.save({useObjectStreams:false});return !legacy||legacyPrimaryTrademarkCurrent(legacyPrimaryTrademarkLease)?output:null;
 }catch{return null;}
}

// A selectable ToUnicode carrier alone does not prove that this host can
// visibly render Han glyphs. Reject both empty masks and one missing-glyph
// box repeated for distinct semiconductor-reading characters.
export function scopedCjkGlyphCoverage(createCanvas){
 let canvas;
 try{
  canvas=createCanvas(56,56);const g=canvas.getContext('2d',{willReadFrequently:true});
  g.font='34px '+cjkFont;g.textBaseline='alphabetic';g.fillStyle='#000';
  const samples=['中','晶','濕','\u0378'].map(text=>{
   g.clearRect(0,0,56,56);g.fillText(text,5,42);
   return g.getImageData(0,0,56,56).data;
  });
  const distance=(a,b)=>a.reduce((n,v,i)=>n+(i%4===3&&Math.abs(v-b[i])>48?1:0),0);
  const glyphs=samples.slice(0,3),missing=samples.at(-1);
  return glyphs.every((a,i)=>a.reduce((n,v,j)=>n+(j%4===3&&v>=128?1:0),0)>=32&&
   distance(a,missing)>=24&&glyphs.slice(0,i).every(b=>distance(a,b)>=24));
 }catch{return false;}
 finally{if(canvas)canvas.width=canvas.height=1;}
}

// Before drawing a newly supported codepoint, exercise the actual CJK
// fallback chain, both weights where a reviewed mixed style can use it.
// A tofu/empty glyph is not authorization to replace the original symbol.
// The final real row still has its independent exact optical witness.
export function scopedReviewedLogicalPunctuationCoverage(createCanvas,chars){
 let canvas;
 try{
  if(!Array.isArray(chars)||chars.length>3||new Set(chars).size!==chars.length||chars.some(ch=>!reviewedPunctuation(ch)))return false;
  if(!chars.length)return true;
  canvas=createCanvas(64,64);const g=canvas.getContext('2d',{willReadFrequently:true});
  g.textBaseline='alphabetic';g.fillStyle='#000';
  const read=text=>{g.clearRect(0,0,64,64);g.fillText(text,8,46);const pixels=g.getImageData(0,0,64,64).data;if(!reviewedFixedBytes(pixels,true)||pixels.length!==64*64*4)throw Error('glyph pixels');return Uint8Array.from({length:64*64},(_,i)=>pixels[i*4+3]);};
  for(const weight of ['', 'bold ']){
   g.font=weight+'34px '+cjkFont;
   const missing=read('\u0378'),samples=chars.map(read);
   if(samples.some((mask,i)=>mask.reduce((n,v)=>n+(v>=128?1:0),0)<8||mask.reduce((n,v,j)=>n+(Math.abs(v-missing[j])>48?1:0),0)<8||samples.slice(0,i).some(other=>mask.every((v,j)=>v===other[j]))))return false;
  }
  return true;
 }catch{return false;}finally{if(canvas)canvas.width=canvas.height=1;}
}
// Use the same glyph geometry for ink and searchable advances. Line breaking
// keeps the actual lexical tokens (IDs, decimals, Latin names) indivisible.
async function prepareScopedNativePaint({box,localized,placement,createCanvas,openPaper,quietPaper,allowCondensedCaption=false}={}){
 if(!rect(box)||typeof createCanvas!=='function'||typeof localized!=='string'||localized.length>96||
    !Array.from(localized).every(ch=>ch.length===1&&(word(ch)||/^[•●"”″™，]$/u.test(ch)))||!/\p{Script=Han}/u.test(localized))return null;
 const scope=box.slice(),{x,y,size}=placement??{};
 if(![...scope,x,y,size].every(boundedNumber)||x<scope[0]||!positivePdfSize(size))return null;
 const width=Math.floor((scope[2]-scope[0])*opticalScale),height=Math.floor((scope[3]-scope[1])*opticalScale);
 if(width<1||height<1||!Number.isSafeInteger(width*height*4))return null;
 const tokens=localized.match(/[A-Za-z0-9][A-Za-z0-9./%°-]*|./gu);
 let canvas;
 try{
  canvas=createCanvas(width,height);
  if(canvas.width!==width||canvas.height!==height||typeof canvas.toBlob!=='function')return null;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  c.fillStyle='#171717';c.textBaseline='alphabetic';
  // Try proportional text at the original width first. A proven damp-pad
  // caption may retain its vertical glyph size and fit exact printed literals
  // with modest width-only typesetting, never a smaller ownership box or font floor.
  const canCondense=allowCondensedCaption===true&&typeof quietPaper==='function'&&typeof openPaper==='function';
  let widthFactor=1;
  const paint=line=>{c.save();c.translate((line.x-scope[0])*opticalScale,(scope[3]-line.y)*opticalScale);c.scale(widthFactor,1);c.fillText(line.text,0,0);c.restore();};
  let layout;
  attempts:for(const point of nativeDisplayPointAttempts(size,8)){
   const px=point*opticalScale;
   c.font=px+'px '+cjkFont;
   const available=(scope[2]-x)*opticalScale-1,measured=c.measureText(localized),advance=measured.width;
   if(!(available>0)||!Number.isFinite(advance)||advance<=0||measured.actualBoundingBoxAscent+measured.actualBoundingBoxDescent<=0)return null;
   const slots=Math.max(1,Math.min(tokens.length,Math.floor((scope[3]-scope[1])/(point*1.07))));
   const factors=canCondense?[...new Set([1,...Array.from({length:slots},(_,i)=>Math.min(1,available*(i+1)/advance))])].filter(f=>f>0).sort((a,b)=>b-a):[1];
   for(const factor of factors){
   widthFactor=factor;
   const metrics=new Map([...new Set(localized)].map(ch=>[ch,c.measureText(ch).width/px*widthFactor]));
   if([...metrics.values()].some(n=>!positiveGlyphMetric(n)))continue;
   for(const leading of typeof openPaper==='function'?[1.07,1.15,1.23]:[1.07]){
   const offsets=typeof quietPaper==='function'?[[0,0],[0,-.5],[0,.5],[0,-1],[0,1],
     [0,-1.5],[0,1.5],[.7,-.7],[.7,.7],[1.15,-1.15],[1.15,1.15]]:[[0,0]];
   for(const [dx,shift] of offsets){
   const origin=x+dx;
   const baseline=Math.min(y+shift,scope[3]-point*.9-.2);
   const rows=[''],starts=[];
   const startFor=index=>{
    const base=baseline-index*point*leading;
    if(starts[index]===undefined)starts[index]=typeof openPaper==='function'?
      openPaper({x:origin,y:base,size:point,scope}):origin;
    return starts[index];
   };
   const fits=(text,index)=>{
    const start=startFor(index);
    if(!boundedNumber(start)||start<x||start-x>36)return false;
    const pos=(start-scope[0])*opticalScale,m=c.measureText(text);
    const advance=Array.from(text).reduce((w,ch)=>w+Math.round(metrics.get(ch)*1000)*px/1000,0);
    return pos>=m.actualBoundingBoxLeft*widthFactor+1&&pos+Math.max(advance,m.actualBoundingBoxRight*widthFactor)<=width-1;
   };
   let failed=false;
   for(const token of tokens){
    const last=rows.length-1;
    if(fits(rows[last]+token,last))rows[last]+=token;
    else if(rows[last]&&rows.length<6&&fits(token,last+1))rows.push(token);
    else{failed=true;break;}
   }
   if(failed)continue;
   const lines=rows.map((text,i)=>({text,x:startFor(i),y:baseline-i*point*leading}));
   if(lines.some(line=>{
    const base=(scope[3]-line.y)*opticalScale,m=c.measureText(line.text);
    return m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=0||base-m.actualBoundingBoxAscent<1||base+m.actualBoundingBoxDescent>height-1||
       line.y-point*.2<scope[1]||line.y+point*.9>scope[3];
   }))continue;
   if(typeof quietPaper==='function'){
    c.clearRect(0,0,width,height);
    for(const line of lines)paint(line);
    if(!quietPaper(canvas,scope,width/opticalScale,height/opticalScale))continue;
   }
   layout={lines,size:point,measure:ch=>metrics.get(ch)};
   break attempts;
   }
   }
  }
  }
  if(!layout)return null;
  c.clearRect(0,0,width,height);
  for(const line of layout.lines)paint(line);
  const pixels=c.getImageData(0,0,width,height).data;
  let l=width,r=-1,t=height,b=-1;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
   const point=(i-3)/4,u=point%width,v=Math.floor(point/width);
   l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v);
  }
  if(r<l||b<t)return null;
  const ink=[scope[0]+l/opticalScale,scope[3]-(b+1)/opticalScale,scope[0]+(r+1)/opticalScale,scope[3]-t/opticalScale];
  const png=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('no scoped paint')),'image/png'));
  if(png.size>4*1024*1024)return null;
  return {png,scope,width,height,ink,lines:layout.lines,measure:layout.measure,localized,
    placement:{x,y:layout.lines[0].y,size:layout.size}};
 }catch{return null;}
 finally{if(canvas)canvas.width=canvas.height=1;}
}

export async function paintScopedNativeCjkCandidate({omissionPdf,omissionSha,pageNumber,...row}={}){
 const result=await paintScopedPageCjkCandidate({omissionPdf,omissionSha,pageNumber,rows:[row]});
 return result?{visiblePdf:result.visiblePdf,...result.rows[0]}:null;
}
export async function paintScopedPageCjkCandidate(args={}){
 return args.typedPageBatch===true?paintBatchedScopedPageCjkCandidate(args):paintOrdinaryScopedPageCjkCandidate(args);
}
async function paintOrdinaryScopedPageCjkCandidate({omissionPdf,omissionSha,pageNumber,rows}={}){
 if(!(omissionPdf instanceof Uint8Array)||omissionPdf.length<14||omissionPdf.length>32*1024*1024||
    !hash(omissionSha)||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||
    !Array.isArray(rows)||!rows.length||rows.length>4)return null;
 try{
  const bytes=new Uint8Array(omissionPdf);
  if(await sha(bytes)!==omissionSha)return null;
  const outputs=[];
  if(!scopedCjkGlyphCoverage(rows[0].createCanvas))return null;
  for(const row of rows){
   const item=await prepareScopedNativePaint(row);
   if(!item||outputs.some(o=>Math.max(o.ink[0],item.ink[0])<Math.min(o.ink[2],item.ink[2])&&
     Math.max(o.ink[1],item.ink[1])<Math.min(o.ink[3],item.ink[3])))return null;
   outputs.push(item);
  }
  const doc=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
  if(doc.getPageCount()>24||pageNumber>doc.getPageCount())return null;
  const page=doc.getPage(pageNumber-1);
  if(page.getRotation().angle!==0)return null;
  // Keep inherited or shared resource references untouched while adding
  // localized images to this page only.
  const props=page.node.Resources();
  if(!(props instanceof PDFDict))return null;
  const local=props.clone(doc.context),images=props.lookup(N('XObject'));
  if(images!==undefined&&!(images instanceof PDFDict))return null;
  local.set(N('XObject'),images?.clone(doc.context)??doc.context.obj({}));
  page.node.set(N('Resources'),local);
  for(const {png,scope,width,height} of outputs){
   const image=await doc.embedPng(await png.arrayBuffer());
   page.drawImage(image,{x:scope[0],y:scope[3]-height/opticalScale,width:width/opticalScale,height:height/opticalScale});
  }
  return {visiblePdf:await doc.save({useObjectStreams:false}),rows:outputs.map(({scope,lines,measure,placement,localized})=>
    ({box:scope,lines,measure,placement,localized}))};
 }catch{return null;}
}

async function paintBatchedScopedPageCjkCandidate({omissionPdf,omissionSha,pageNumber,rows,typedPageBatch=false,signal}={}){
 if(!(omissionPdf instanceof Uint8Array)||omissionPdf.length<14||omissionPdf.length>32*1024*1024||
    !hash(omissionSha)||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||
    !Array.isArray(rows)||!rows.length||rows.length>(typedPageBatch?192:4)||signal?.aborted)return null;
 try{
  const bytes=new Uint8Array(omissionPdf);
  if(await sha(bytes)!==omissionSha)return null;
  const outputs=[];
  if(!scopedCjkGlyphCoverage(rows[0].createCanvas))return null;
  const doc=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
  if(doc.getPageCount()>24||pageNumber>doc.getPageCount())return null;
  const page=doc.getPage(pageNumber-1);
  if(page.getRotation().angle!==0)return null;
  // Keep inherited or shared resource references untouched while adding
  // localized images to this page only.
  const props=page.node.Resources();
  if(!(props instanceof PDFDict))return null;
  const local=props.clone(doc.context),images=props.lookup(N('XObject'));
  if(images!==undefined&&!(images instanceof PDFDict))return null;
  local.set(N('XObject'),images?.clone(doc.context)??doc.context.obj({}));
  page.node.set(N('Resources'),local);
  for(const [index,row] of rows.entries()){
   if(signal?.aborted)return null;
   if(typedPageBatch&&index>0&&index%4===0){await new Promise(resolve=>setTimeout(resolve,0));if(signal?.aborted)return null;}
   const item=await prepareScopedNativePaint(row);
   if(!item||outputs.some(o=>Math.max(o.ink[0],item.ink[0])<Math.min(o.ink[2],item.ink[2])&&
     Math.max(o.ink[1],item.ink[1])<Math.min(o.ink[3],item.ink[3])))return null;
   const {png,scope,width,height,ink,lines,measure,placement,localized}=item;
   const image=await doc.embedPng(await png.arrayBuffer());
   page.drawImage(image,{x:scope[0],y:scope[3]-height/opticalScale,width:width/opticalScale,height:height/opticalScale});
   outputs.push({ink,scope,lines,measure,placement,localized});
  }
  const visiblePdf=await doc.save({useObjectStreams:false});
  if(signal?.aborted||visiblePdf.length>32*1024*1024)return null;
  return {visiblePdf,rows:outputs.map(({scope,lines,measure,placement,localized})=>({box:scope,lines,measure,placement,localized}))};
 }catch{return null;}
}

// Preserve the source-relative quarter-point sequence and its historical
// waypoint, then continue measured geometry fitting below it. A nominal
// source font larger than 18 points starts at its actual source size.
export function* nativeDisplayPointAttempts(size,waypoint){
 if(!positivePdfSize(size))return;
 const preferred=function*(){if(positivePdfSize(waypoint)&&waypoint<size){for(let p=size-Math.max(.25,(size-18)/20);p>waypoint;p-=Math.max(.25,(p-18)/20))yield p;yield waypoint;}};
 yield* geometryFontSizeAttempts(size,preferred());
}

// This visible foreground is drawn only on the physically omitted native PDF.
// No white backing or arbitrary clean pixels are supplied by the caller.
// The independent adapter must compare original, omitted, visible and final.
// PDFPage.drawImage() normalizes the entire PDFPageLeaf, inserting /Annots
// and mutating an old indirect /Contents array. For the separately verified
// logical-role append-only route, use the identical pdf-lib drawImage
// operators without normalizing an existing source object. No general
// painting caller or proof acquires authority from this assembly helper.
export function appendNativeLogicalRoleImageOperators(doc,page,rows){
 try{
  if(!(doc instanceof PDFDocument)||!doc.getPages().includes(page)||page.getRotation().angle!==0||!Array.isArray(rows)||!rows.length||rows.length>24)return false;
  const leaf=page.node,original=leaf.get(N('Contents')),resolved=original instanceof PDFRef?doc.context.lookup(original):original,refs=resolved instanceof PDFArray?resolved.asArray():[original];
  if(!refs.length||refs.length>8||refs.some(r=>!(r instanceof PDFRef)||!(doc.context.lookup(r) instanceof PDFRawStream))||new Set(refs.map(String)).size!==refs.length)return false;
  const props=leaf.Resources(),images=props?.lookup(N('XObject'));
  if(!(props instanceof PDFDict)||images!==undefined&&!(images instanceof PDFDict))return false;
  const local=props.clone(doc.context),objects=images?.clone(doc.context)??doc.context.obj({}),operators=[],used=new Set();
  for(const {image,x,y,width,height} of rows){
   if(!(image instanceof PDFImage)||image.doc!==doc||!(image.ref instanceof PDFRef)||used.has(image.ref)||![x,y,width,height].every(boundedNumber)||width<=0||height<=0)return false;
   used.add(image.ref);
   const name=Array.from({length:192},(_,i)=>N('LocalRoleImage'+i)).find(k=>!objects.has(k));if(!name)return false;
   objects.set(name,image.ref);
   operators.push(...drawImage(name,{x,y,width,height,rotate:degrees(0),xSkew:degrees(0),ySkew:degrees(0)}));
  }
  // Same q/Q isolation as pdf-lib's normalized drawImage, but retain the
  // old refs and old indirect container bytes. Only the selected page gets
  // fresh direct pointers to cloned resources and appended streams.
  const start=doc.context.register(doc.context.flateStream('q\n')),end=doc.context.register(doc.context.flateStream('Q\n'+operators.map(String).join('\n')+'\n'));
  local.set(N('XObject'),objects);leaf.set(N('Resources'),local);leaf.set(N('Contents'),doc.context.obj([start,...refs,end]));
  return true;
 }catch{return false;}
}
const authoredOpticalWitnesses=new WeakMap();
export async function readReviewedDamagedOpticalTiles(result,token){
 const r=authoredOpticalWitnesses.get(result);if(!r?.valid||token!==r.token)return null;
 try{if(!(r.valid=reviewedDamagedAuthoredInkRowsCurrent(token)&&equalReviewedFixedBytes(result.visiblePdf,r.sealedVisible)&&await sha(result.visiblePdf)===r.visibleSha&&reviewedDamagedAuthoredInkRowsCurrent(token)&&equalReviewedFixedBytes(result.visiblePdf,r.sealedVisible)))return null;
  return Object.freeze({visibleSha:r.visibleSha,tiles:Object.freeze(r.tiles.map(t=>Object.freeze({...t,alpha:copyReviewedFixedBytes(t.alpha)})))});
 }catch{r.valid=false;return null;}
}
// Direct Preview consumes authenticated optical glyphs only. This brand
// never returns a PDF, never grants Save or physical acceptance.
const reviewedDamagedCanvasTiles=new WeakMap();
export async function paintReviewedDamagedCanvasTiles(options={}){
 if(options.reviewedDamagedPreviewOnly!==true||!options.reviewedDamagedAuthoredInk||options.displayRotation!==0)return null;
 return paintDisplayNativeCjk({...options,reviewedDamagedCanvasOnly:true},true);
}
export function readReviewedDamagedCanvasTiles(result,token){
 try{const r=reviewedDamagedCanvasTiles.get(result);if(!r||r.token!==token||!reviewedDamagedAuthoredInkRowsCurrent(token))return null;
 return Object.freeze(r.tiles.map(t=>Object.freeze({...t,alpha:copyReviewedFixedBytes(t.alpha)})));}catch{return null;}
}
// Materialize only the exact private direct-preview rows and optical alpha.
// The returned bytes are not accepted until independent raw and reopened proofs.
export async function buildReviewedDamagedDirectSave({result,token,clean,cleanSha,pageNumber,current}={}){
 try{
  const r=reviewedDamagedCanvasTiles.get(result);if(!r||r.token!==token||r.clean!==clean||r.cleanSha!==cleanSha||r.pageNumber!==pageNumber||!await readReviewedDamagedAuthoredInkRows(token,{rows:r.rows,omissionPdf:clean,omissionSha:cleanSha,pageNumber})||typeof current!=='function'||!reviewedFixedBytes(clean)||!hash(cleanSha))return null;
  const sealed=copyReviewedFixedBytes(clean);let valid=true;
  const live=()=>{try{return valid=valid&&reviewedDamagedAuthoredInkRowsCurrent(token)&&equalReviewedFixedBytes(clean,sealed)&&current()===true&&reviewedDamagedAuthoredInkRowsCurrent(token)&&equalReviewedFixedBytes(clean,sealed);}catch{return valid=false;}};
  if(!live()||await sha(sealed)!==cleanSha||!live())return null;
  const doc=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true,parseSpeed:512});
  if(!live()||pageNumber<1||pageNumber>doc.getPageCount()||doc.getPageCount()>24)return null;
  const page=doc.getPage(pageNumber-1),append=[];
  for(const t of r.tiles){
   const rgba=new Uint8ClampedArray(t.width*t.height*4),ink=t.ink.slice(1).match(/../gu).map(v=>parseInt(v,16));
   for(let i=0;i<t.alpha.length;i++){rgba.set(ink,i*4);rgba[i*4+3]=t.alpha[i];}
   const png=await encodeNativeStraightAlphaPng({rgba,width:t.width,height:t.height,ink:t.ink});
   if(!png||!live())return null;
   const image=await doc.embedPng(png);if(!live())return null;
   append.push({image,x:t.x,y:t.y,width:t.drawWidth,height:t.drawHeight});
  }
  if(!appendNativeLogicalRoleImageOperators(doc,page,append)||!live())return null;
  const commands=[];
  for(const [i,row] of result.rows.entries()){
   const {localized,placement:p,advances,box}=row,chars=Array.from(localized);
   if(!chars.length||chars.length>96||!chars.every(ch=>reviewedLogicalVisibleGlyphSupported(ch,true))||!Array.isArray(advances)||advances.length!==chars.length||!displayGlyphInside(box,p,advances.reduce((a,b)=>a+b,0)*p.size/1000,p.size,displayMatrix(0)))return null;
   // Distinct codes preserve each exact actual occurrence advance, even
   // when the same character occurs in different authored styles.
   const resources=page.node.Resources(),oldFonts=resources.lookup(N('Font')),oldStates=resources.lookup(N('ExtGState')),fk=N('LocalReviewedDirectText'+i),ak=N('LocalReviewedDirectAlpha'+i);
   if(!(oldFonts instanceof PDFDict)||oldStates!==undefined&&!(oldStates instanceof PDFDict)||oldFonts.has(fk)||oldStates?.has(ak))return null;
   const fonts=oldFonts.clone(doc.context),states=oldStates?.clone(doc.context)??doc.context.obj({}),props=resources.clone(doc.context),names=chars.map((_,j)=>'g'+(j+1)),procs=new Map();
   const charProcs=Object.fromEntries(names.map((name,j)=>{const w=advances[j];if(!procs.has(w))procs.set(w,doc.context.register(doc.context.flateStream(w+' 0 0 -200 1000 900 d1 150 100 30 500 re f')));return [name,procs.get(w)];}));
   const entries=chars.map((ch,j)=>'<'+hex(j+1,2)+'> <'+hex(ch.codePointAt(0),4)+'>').join('\n');
   const cmap=doc.context.register(doc.context.flateStream('/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /LocalTranslatedCjk def\n/CMapType 2 def\n1 begincodespacerange\n<01> <60>\nendcodespacerange\n'+chars.length+' beginbfchar\n'+entries+'\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n'));
   fonts.set(fk,doc.context.register(doc.context.obj({Type:'Font',Subtype:'Type3',FontBBox:[0,-200,1000,900],FontMatrix:[.001,0,0,.001,0,0],CharProcs:charProcs,Encoding:{Type:'Encoding',Differences:[1,...names.map(N)]},FirstChar:1,LastChar:names.length,Widths:advances,Resources:{},ToUnicode:cmap})));
   states.set(ak,doc.context.register(doc.context.obj({Type:'ExtGState',ca:0,CA:0})));props.set(N('Font'),fonts);props.set(N('ExtGState'),states);page.node.set(N('Resources'),props);
   commands.push('q '+ak+' gs BT '+fk+' '+p.size.toFixed(5)+' Tf 0 Tc 0 Tw 100 Tz 0 Tr 1 0 0 1 '+p.x.toFixed(5)+' '+p.y.toFixed(5)+' Tm <'+chars.map((_,j)=>hex(j+1,2)).join('')+'> Tj ET Q');
  }
  const text=commands.join('\n')+'\n',refs=page.node.get(N('Contents'));if(!(refs instanceof PDFArray)||!live())return null;
  refs.push(doc.context.register(doc.context.flateStream(text)));
  const output=await doc.save({useObjectStreams:false});
  return live()&&reviewedFixedBytes(output)?Object.freeze({output,text,rows:result.rows}):null;
 }catch{return null;}
}
export function paintDisplayNativeCjkCandidate(options={}){return paintDisplayNativeCjk(options,false);}
export function paintAppendOnlyNativeLogicalRoleCandidate(options={}){
 if(options.displayRotation!==0||options.telCompositeTarget!==undefined||!Array.isArray(options.rows)||options.rows.length>24)return null;
 const selected=options.rows.filter(r=>r?.retainedNativeLiteral===true&&planAuthenticatedNativeRetainedTextOutline(r));
 if(options.reviewedDamagedAuthoredInk!==undefined&&selected.length)return null;
 if(!selected.length)return paintDisplayNativeCjk(options,true);
 return paintAuthenticatedRetainedRows(options,selected);
}
async function paintAuthenticatedRetainedRows(options,selected){
 // This is an opt-in exact retained-literal flow only. Other existing
 // reviewed paragraph/worker paths keep their original raster behavior.
 const bitmap=options.rows.filter(r=>!selected.includes(r)),current=()=>!options.signal?.aborted;
 const painted=bitmap.length?await paintDisplayNativeCjk({...options,rows:bitmap},true):{visiblePdf:options.omissionPdf,rows:[]};
 if(!painted||!current())return null;
 const visibleSha=bitmap.length?await sha(painted.visiblePdf):options.omissionSha;
 const vector=await appendAuthenticatedNativeRetainedTextOutlines({visiblePdf:painted.visiblePdf,visibleSha,pageNumber:options.pageNumber,rows:selected,wrapOriginal:bitmap.length===0,current});
 if(!vector||!current())return null;
 const combined=[...painted.rows,...vector.rows],index=r=>options.rows.findIndex(p=>p.localized===r.localized&&sameRect(p.box,r.box));
 if(combined.some(r=>index(r)<0)||new Set(combined.map(index)).size!==options.rows.length)return null;
 return {visiblePdf:vector.bytes,rows:combined.sort((a,b)=>index(a)-index(b))};
}
// Source-protected target tile: position by actual available geometry, not a
// fixed movement allowance or an antialias margin. The padded trial is an
// observation surface only; no ink outside the exact original owner can be
// copied into the PDF. It also proves that boundary ink was not clipped.
function protectedDisplayBaselines({y,points,left,right,ascent,descent,bottom,top,exclusion}){
 const low=bottom+Math.max(descent,points*.2),high=top-Math.max(ascent,points*.9);
 if(![low,high].every(Number.isFinite)||low>high)return [];
 const clamp=v=>Math.max(low,Math.min(high,v)),candidates=[clamp(y),low,high];
 for(const r of exclusion)if(Math.min(r[2],right)>Math.max(r[0],left)){
  // Include exact geometric boundary and its next representable optical
  // cell, because actual paint bearings can differ from measureText.
  candidates.push(clamp(r[3]+descent),clamp(r[3]+descent+1/opticalScale),clamp(r[1]-ascent),clamp(r[1]-ascent-1/opticalScale));
 }
 return [...new Set(candidates)].sort((a,b)=>Math.abs(a-y)-Math.abs(b-y));
}
function proveProtectedDisplayTile({createCanvas,width,height,start,baseline,points,actual,font,localized,ink,L,B,exclusion,output}){
 let trial;
 try{
  // The gutter is an observation area based on actual measured glyph
  // bearings. Its size is not an acceptance threshold or a printed crop.
  const gutter=Math.ceil(Math.max(points*opticalScale,Math.abs(actual.actualBoundingBoxLeft),Math.abs(actual.actualBoundingBoxAscent),Math.abs(actual.actualBoundingBoxDescent),1))+1;
  trial=createCanvas(width+2*gutter,height+2*gutter);const g=trial.getContext('2d',{willReadFrequently:true});
  g.font=font;g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=ink;g.fillText(localized,start+gutter,baseline+gutter);
  const w=trial.width,h=trial.height,full=g.getImageData(0,0,w,h).data;let count=0;
  for(let k=3;k<full.length;k+=4)if(full[k]){
   const i=(k-3)/4,x=i%w-gutter,y=Math.floor(i/w)-gutter;
   if(x<0||x>=width||y<0||y>=height)return null; // measured ink escaped actual owner
   const l=L+x/opticalScale,r=L+(x+1)/opticalScale,b=B+(height-y-1)/opticalScale,t=B+(height-y)/opticalScale;
   if(exclusion.some(q=>Math.min(r,q[2])>Math.max(l,q[0])&&Math.min(t,q[3])>Math.max(b,q[1])))return null;
   count++;
  }
  if(!count)return null;
  const interior=g.getImageData(gutter,gutter,width,height);output.clearRect(0,0,width,height);output.putImageData(interior,0,0);
  const result=output.getImageData(0,0,width,height).data;
  if(result.length!==interior.data.length||result.some((v,i)=>v!==interior.data[i]))return null;
  return result;
 }catch{return null;}finally{if(trial)trial.width=trial.height=1;}
}
async function paintDisplayNativeCjk({omissionPdf,omissionSha,pageNumber,displayRotation,rows,signal,onStage,telCompositeTarget,legacyPrimaryTrademarkLease,legacyPrimaryEmphasisLease,reviewedDamagedAuthoredInk,reviewedDamagedPreviewOnly=false,reviewedDamagedCanvasOnly=false}={},appendOnly=false){
 const legacy=legacyPrimaryTrademarkLease!==undefined,emphasis=legacyPrimaryEmphasisLease!==undefined,damaged=reviewedDamagedAuthoredInk!==undefined;
 const note=stage=>{try{onStage?.(stage);}catch{}};
 const damageCurrent=()=>readReviewedDamagedAuthoredInkRows(reviewedDamagedAuthoredInk,{rows,omissionPdf,omissionSha,pageNumber});
 const adaptive=damaged&&reviewedDamagedAuthoredInkAdaptiveCurrent(reviewedDamagedAuthoredInk);if(adaptive&&reviewedDamagedPreviewOnly!==true)return null;
 if(reviewedDamagedPreviewOnly===true&&!damaged||reviewedDamagedCanvasOnly===true&&(!damaged||reviewedDamagedPreviewOnly!==true||!appendOnly))return null;
 if(damaged&&(!appendOnly||legacy||emphasis||displayRotation!==0||telCompositeTarget!==undefined||!await damageCurrent())){note('visible-damaged-current-held');return null;}
 if(legacy&&(displayRotation!==0||appendOnly||telCompositeTarget!==undefined||!legacyPrimaryTrademarkCurrent(legacyPrimaryTrademarkLease)))return null;
 if(emphasis&&(displayRotation!==0||appendOnly||telCompositeTarget!==undefined||!legacyPrimaryEmphasisCurrent(legacyPrimaryEmphasisLease)))return null;
 if(!(omissionPdf instanceof Uint8Array)||omissionPdf.length<14||omissionPdf.length>32*1024*1024||!hash(omissionSha)||
    !Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||![0,90,180,270].includes(displayRotation)||
    !Array.isArray(rows)||!rows.length||rows.length>192||signal?.aborted)return null;
 const optical=telCompositeTarget!==undefined&&displayRotation===0?prepareTelCompositeOpticalFit(telCompositeTarget,rows,pageNumber):null;
 const canCondenseTel=!!optical;
 if(telCompositeTarget!==undefined&&!optical){note('visible-tel-fit-scope');return null;}
 if(optical)rows=optical.rows;
 const protectedRows=rows.filter(r=>r?.fo13ProtectedTileGeometry!==undefined).map(row=>({row,token:row.fo13ProtectedTileGeometry}));
 const current=()=> protectedRows.every(({row,token})=>rows.includes(row)&&row.fo13ProtectedTileGeometry===token&&fo13ProtectedTileGeometryCurrent(row))&&(!optical||optical.current())&&(!legacy||legacyPrimaryTrademarkCurrent(legacyPrimaryTrademarkLease))&&(!emphasis||legacyPrimaryEmphasisCurrent(legacyPrimaryEmphasisLease));
 try{
  if(!current())return null;
  const actualSha=reviewedDamagedCanvasOnly?omissionSha:await sha(omissionPdf);if(!current()||reviewedDamagedCanvasOnly&&!reviewedDamagedAuthoredInkRowsCurrent(reviewedDamagedAuthoredInk))return null;
  if(actualSha!==omissionSha||!scopedCjkGlyphCoverage(rows[0].createCanvas)){note('visible-source-font-probe');return null;}
  if(damaged){const chars=[...new Set(rows.flatMap(r=>[...r.localized].filter(reviewedPunctuation)))];if(!scopedReviewedLogicalPunctuationCoverage(rows[0].createCanvas,chars)||!await damageCurrent()){note('visible-damaged-punctuation-held');return null;}}
  // One owned PDF page and one live canvas at a time. Embedding each
  // bounded row immediately avoids a PNG heap and repeated document loads.
  const doc=reviewedDamagedCanvasOnly?null:await PDFDocument.load(omissionPdf,{updateMetadata:false,throwOnInvalidObject:true});
  if(!current()||doc&&(doc.getPageCount()>24||pageNumber>doc.getPageCount()))return null;
  const page=doc?.getPage(pageNumber-1);
  if(doc){if(page.getRotation().angle!==displayRotation)return null;
   const props=page.node.Resources();if(!(props instanceof PDFDict))return null;
   const local=props.clone(doc.context),images=props.lookup(N('XObject'));
   if(images!==undefined&&!(images instanceof PDFDict))return null;
   if(!appendOnly){local.set(N('XObject'),images?.clone(doc.context)??doc.context.obj({}));page.node.set(N('Resources'),local);}
  }
  const outputs=[],appendImages=[],authoredTiles=[],matrix=displayMatrix(displayRotation),[a,b,c,d]=matrix;
  for(const [index,row] of rows.entries()){
   if(signal?.aborted||!current()||legacy&&!legacyPrimaryTrademarkRowCurrent(legacyPrimaryTrademarkLease,row))return null;
   if(index>0&&index%4===0){await new Promise(resolve=>setTimeout(resolve,0));if(signal?.aborted||!current()||reviewedDamagedCanvasOnly&&!await damageCurrent())return null;}
   const {box,localized,placement,ink,traits,createCanvas}=row??{};
   const damagedSegments=damaged?readReviewedDamagedAuthoredInkSegments(reviewedDamagedAuthoredInk,row):null;if(damaged&&!damagedSegments){note('visible-damaged-segment-held');return null;}
   const segments=emphasis?legacyPrimaryEmphasisSegments(legacyPrimaryEmphasisLease,row):damagedSegments?.length?damagedSegments:null;if(emphasis&&!segments)return null;
   if(!rect(box)||typeof localized!=='string'||localized.length>96||(!adaptive&&localized.trim()!==localized)||
      !Array.from(localized).every(ch=>reviewedLogicalVisibleGlyphSupported(ch,damaged)||legacy&&ch==='*'&&legacyPrimaryTrademarkRowCurrent(legacyPrimaryTrademarkLease,row))||!adaptive&&!/\p{Script=Han}/u.test(localized)||
      !/^#[\da-f]{6}$/iu.test(ink??'')||typeof traits?.bold!=='boolean'||typeof traits?.italic!=='boolean'||typeof createCanvas!=='function'){if(canCondenseTel)note('visible-tel-member-admission');if(damaged)note('visible-damaged-row-held');return null;}
   const [L,B,R,T]=box,{x,y,size}=placement??{};
   if(![...box,x,y,size].every(boundedNumber)||!positivePdfSize(size)){if(canCondenseTel)note('visible-tel-member-admission');return null;}
   const anchors={0:[L,B],90:[R,B],180:[R,T],270:[L,T]},[ax,ay]=anchors[displayRotation];
   const width=Math.floor((displayRotation===90||displayRotation===270?T-B:R-L)*opticalScale);
   const height=Math.floor((displayRotation===90||displayRotation===270?R-L:T-B)*opticalScale);
   if(width<1||height<1||!Number.isSafeInteger(width*height*4)){if(canCondenseTel)note('visible-tel-member-admission');return null;}
   const start=((x-ax)*a+(y-ay)*b)*opticalScale,baseline=height-((x-ax)*c+(y-ay)*d)*opticalScale;
   let canvas;
   try{
    canvas=createCanvas(width,height);
    const g=canvas.getContext('2d',{willReadFrequently:true});
    let fit,guardedPixels,guardedRasterRefused=false;
    const exclusion=row.inkExclusion;
    if(exclusion&&(displayRotation!==0||!Array.isArray(exclusion)||exclusion.some(r=>!rect(r))))return null;
    if(row.fo13ProtectedTileGeometry!==undefined&&!fo13ProtectedTileGeometryCurrent(row))return null;
    const guarded=Array.isArray(exclusion)&&!segments&&!canCondenseTel&&!damaged&&!legacy&&!emphasis&&displayRotation===0;
    const floor=displayRotation===0?8:6;
    // Preserve the source baseline over every existing font-size attempt.
    // Only an explicit overlapping protected-ink boundary permits a tiny
    // inward alternative derived from actual glyph bearings; scope and
    // independent exact protected pixel checks remain unchanged.
    attempts:for(const move of !guarded&&exclusion?.length?[false,true]:[false])for(const widthFactor of canCondenseTel?telCompositeWidthFactors:[1]){
     for(const points of nativeDisplayPointAttempts(size,floor)){
      // The independently pinned TEL composite proof admits its exact
      // witnessed typography only. Generic rows continue below the old
      // preferred point; no substitute TEL proof is manufactured here.
      if(canCondenseTel&&points<floor)break;
      const px=points*opticalScale;
      g.font=(traits.italic?'italic ':'')+(traits.bold?'bold ':'')+px+'px '+cjkFont;
      let actual,metrics,paintRuns=null,reviewedCarrier=null,selectable=true;
      if(damaged){
       const measured=measureReviewedLogicalRoleOpticalRow({context:g,text:localized,points,traits,segments,previewOnly:reviewedDamagedPreviewOnly===true});
       if(!measured)continue;({actual,metrics,paintRuns,selectable}=measured);reviewedCarrier=measured.carrier;
      }else if(!segments){actual=g.measureText(localized);metrics=new Map([...new Set(localized)].map(ch=>[ch,g.measureText(ch).width/px*widthFactor]));}
      else{
       metrics=new Map();paintRuns=[];let pen=0,left=Infinity,right=-Infinity,ascent=0,descent=0,valid=true;
       for(const part of segments){
        const font=(part.traits.italic?'italic ':'')+(part.traits.bold?'bold ':'')+px+'px '+cjkFont;g.font=font;
        const m=g.measureText(part.text);if(![m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].every(Number.isFinite)){valid=false;break;}
        for(const ch of part.text){const v=g.measureText(ch).width/px;if(metrics.has(ch)&&metrics.get(ch)!==v){valid=false;break;}metrics.set(ch,v);}
        if(!valid)break;
        left=Math.min(left,pen-m.actualBoundingBoxLeft);right=Math.max(right,pen+m.actualBoundingBoxRight);ascent=Math.max(ascent,m.actualBoundingBoxAscent);descent=Math.max(descent,m.actualBoundingBoxDescent);
        paintRuns.push({text:part.text,font,ink:part.ink,pen,bold:part.traits.bold,width:m.width});pen+=m.width;
       }
       if(!valid||!paintRuns.length)continue;
       actual={width:pen,actualBoundingBoxLeft:-left,actualBoundingBoxRight:right,actualBoundingBoxAscent:ascent,actualBoundingBoxDescent:descent};
      }
      if(![actual.width,actual.actualBoundingBoxLeft,actual.actualBoundingBoxRight,actual.actualBoundingBoxAscent,actual.actualBoundingBoxDescent].every(Number.isFinite)||
         [...metrics.values()].some(v=>!positiveGlyphMetric(v)))continue;
      if(localized.trim()&&actual.actualBoundingBoxAscent+actual.actualBoundingBoxDescent<=0)break;
      const total=adaptive?actual.width/opticalScale:reviewedCarrier??Array.from(localized).reduce((n,ch)=>n+Math.round(metrics.get(ch)*1000),0)*points/1000;
      const left=x-actual.actualBoundingBoxLeft/opticalScale,right=x+actual.actualBoundingBoxRight/opticalScale;
      const ascent=actual.actualBoundingBoxAscent/opticalScale,descent=actual.actualBoundingBoxDescent/opticalScale;
      const intersecting=(exclusion??[]).filter(r=>Math.min(r[2],right)>Math.max(r[0],left));
      const candidates=guarded?protectedDisplayBaselines({y,points,left,right,ascent,descent,bottom:B,top:B+height/opticalScale,exclusion}):move?intersecting.filter(r=>Math.min(r[3],y+ascent)>Math.max(r[1],y-descent)).flatMap(r=>[r[3]+descent+.5,r[1]-ascent-.5])
       .filter(v=>Math.abs(v-y)>0&&Math.abs(v-y)<=2).sort((a,b)=>Math.abs(a-y)-Math.abs(b-y)):[y];
      for(const fittedY of candidates){
       if(!guarded&&intersecting.some(r=>Math.min(r[3],fittedY+ascent)>Math.max(r[1],fittedY-descent)))continue;
       const fittedBaseline=baseline-(fittedY-y)*opticalScale;
       if(!displayGlyphInside(box,{x,y:fittedY},total,points,matrix)||!guarded&&(start-actual.actualBoundingBoxLeft*widthFactor<2||start+Math.max(actual.width,actual.actualBoundingBoxRight)*widthFactor>width-2||
          fittedBaseline-actual.actualBoundingBoxAscent<2||fittedBaseline+actual.actualBoundingBoxDescent>height-2))continue;
       if(guarded){
        guardedPixels=proveProtectedDisplayTile({createCanvas,width,height,start,baseline:fittedBaseline,points,actual,font:g.font,localized,ink,L,B,exclusion,output:g});
        if(!guardedPixels){guardedRasterRefused=true;continue;}
       }
       fit={points,metrics,widthFactor,y:fittedY,baseline:fittedBaseline,paintRuns,selectable:!adaptive&&selectable};break attempts;
      }
     }
    }
    if(!fit){/* legacy wire diagnostic enum; generic size has no floor */note(guardedRasterRefused?'visible-ink-boundary':'visible-fit-floor');return null;}
    if(!guarded){g.clearRect(0,0,width,height);g.fillStyle=ink;g.textAlign='left';g.textBaseline='alphabetic';
    if(fit.paintRuns){
     // Independent same-face normal control for the exact emphasized run.
     // A font fallback that visually loses the bold role is not sufficient.
     for(const run of fit.paintRuns.filter(r=>r.bold)){
      let probe;try{probe=createCanvas(Math.ceil(run.width+16),height);const h=probe.getContext('2d',{willReadFrequently:true});h.textAlign='left';h.textBaseline='alphabetic';h.fillStyle=run.ink;h.font=run.font;h.fillText(run.text,8,fit.baseline);const b=h.getImageData(0,0,probe.width,probe.height).data;h.clearRect(0,0,probe.width,probe.height);h.font=fit.points*opticalScale+'px '+cjkFont;h.fillText(run.text,8,fit.baseline);const n=h.getImageData(0,0,probe.width,probe.height).data;if(!b.some((v,i)=>i%4===3&&v>0)||!n.some((v,i)=>i%4===3&&v>0)||!b.some((v,i)=>v!==n[i])){if(damaged)note('visible-damaged-bold-proof-held');return null;}}finally{if(probe)probe.width=probe.height=1;}
     }
     for(const run of fit.paintRuns){g.font=run.font;g.fillStyle=run.ink;g.fillText(run.text,start+run.pen,fit.baseline);}
    }else if(fit.widthFactor===1)g.fillText(localized,start,fit.baseline);
    else {g.save();g.translate(start,fit.baseline);g.scale(fit.widthFactor,1);g.fillText(localized,0,0);g.restore();}}
    const pixels=guardedPixels??g.getImageData(0,0,width,height).data;
    if(damaged&&!reviewedFixedBytes(pixels,true))return null;
    let count=0;
    for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
     const xx=(i-3)/4%width,yy=Math.floor((i-3)/4/width);
     if(!guarded&&(xx<2||xx>=width-2||yy<2||yy>=height-2)){note('visible-ink-boundary');return null;}count++;
    }
    if(count<12||count>width*height*.55){note('visible-ink-density');return null;}
    let pngBytes;
    if(damaged){
     if(reviewedDamagedCanvasOnly){
      const alpha=readReviewedDamagedCanvasRowAlpha(reviewedDamagedAuthoredInk,{rows,omissionPdf,omissionSha,pageNumber},row,pixels,width,height);if(!alpha)return null;
      authoredTiles.push(Object.freeze({width,height,x:ax,y:ay,drawWidth:width/opticalScale,drawHeight:height/opticalScale,ink,alpha}));
      const advances=[];let cumulative=0,prior=0;
      for(const run of fit.paintRuns??[{text:localized,font:g.font}]){
       g.font=run.font;let prefix='';const startAdvance=cumulative;
       for(const ch of Array.from(run.text)){prefix+=ch;cumulative=startAdvance+g.measureText(prefix).width*fit.widthFactor;const rounded=Math.round(cumulative/(fit.points*opticalScale)*1000);advances.push(rounded-prior);prior=rounded;}
      }
      const searchable=advances.length===Array.from(localized).length&&advances.every(v=>Number.isSafeInteger(v)&&v>0);
      outputs.push(Object.freeze({box:Object.freeze(box.slice()),localized,placement:Object.freeze({x,y:fit.y,size:fit.points}),advances:searchable?Object.freeze(advances):null,selectable:false}));continue;
     }
     if(!await damageCurrent())return null;
     const alpha=Uint8Array.from({length:width*height},(_,i)=>pixels[i*4+3]);
     pngBytes=await encodeNativeStraightAlphaPng({rgba:pixels,width,height,ink,signal});
     if(!reviewedFixedBytes(pngBytes)||!pngBytes.length||pngBytes.length>4*1024*1024||!await damageCurrent()||!reviewedFixedBytes(pixels,true)||!alpha.every((v,i)=>pixels[i*4+3]===v))return null;
     authoredTiles.push(Object.freeze({width,height,x:ax,y:ay,drawWidth:width/opticalScale,drawHeight:height/opticalScale,ink,alpha}));
    }else{
     const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
     if(!current())return null;
     if(!png||png.size>4*1024*1024){note('visible-encoding');return null;}
     pngBytes=new Uint8Array(await png.arrayBuffer());if(!current())return null;
    }
    let exactInkWitness,exactInkMaskPdf;
    // Only the private exact semantic emphasis lease can request a
    // colored foreground witness. Derive binary exact authored-RGB
    // opaque cells from the actual optical glyph tile, not a near-color
    // classifier and not caller-supplied geometry.
    if(emphasis&&ink!=='#000000'){
     const rgb=ink.slice(1).match(/../gu).map(v=>parseInt(v,16));if(!segments?.every(r=>r.ink===ink))return null;
     const owned=new Uint8ClampedArray(pixels.length);let exact=0;
     for(let k=0;k<pixels.length;k+=4)if(pixels[k+3]===255&&rgb.every((v,j)=>pixels[k+j]===v)){owned.set(pixels.subarray(k,k+4),k);exact++;}
     if(exact<8||!current())return null;
     exactInkWitness=Object.freeze({ink,width,height,x:ax,y:ay,points:fit.points,baseline:fit.baseline,exact,tileSHA:await sha(new Uint8Array(pixels)),maskSHA:await sha(new Uint8Array(owned)),pngSHA:await sha(pngBytes)});
     if(!current())return null;
     if(rows.length===1){
      let maskCanvas;try{
       maskCanvas=createCanvas(width,height);const mg=maskCanvas.getContext('2d',{willReadFrequently:true}),data=mg.createImageData(width,height);data.data.set(owned);mg.putImageData(data,0,0);
       const actual=mg.getImageData(0,0,width,height).data;if(actual.length!==owned.length||actual.some((v,i)=>v!==owned[i]))return null;
       const maskPNG=await new Promise(resolve=>maskCanvas.toBlob(resolve,'image/png'));if(!maskPNG||maskPNG.size>4*1024*1024||!current())return null;
       const maskDoc=await PDFDocument.load(omissionPdf.slice(),{updateMetadata:false,throwOnInvalidObject:true});if(!current()||maskDoc.getPageCount()!==doc.getPageCount())return null;
       const maskPage=maskDoc.getPage(pageNumber-1);if(maskPage.getRotation().angle!==0)return null;
       const maskImg=await maskDoc.embedPng(await maskPNG.arrayBuffer());if(!current())return null;
       maskPage.drawImage(maskImg,{x:ax,y:ay,width:width/opticalScale,height:height/opticalScale,rotate:degrees(displayRotation)});
       exactInkMaskPdf=await maskDoc.save({useObjectStreams:false});if(!current()||exactInkMaskPdf.length>32*1024*1024)return null;
      }finally{if(maskCanvas)maskCanvas.width=maskCanvas.height=1;}
     }
    }
    const img=await doc.embedPng(pngBytes);if(!current()||damaged&&!await damageCurrent())return null;
    if(appendOnly)appendImages.push({image:img,x:ax,y:ay,width:width/opticalScale,height:height/opticalScale});
    else page.drawImage(img,{x:ax,y:ay,width:width/opticalScale,height:height/opticalScale,rotate:degrees(displayRotation)});
    outputs.push({box,localized,placement:{x,y:fit.y,size:fit.points},measure:ch=>fit.selectable===false?undefined:fit.metrics.get(ch),...(exactInkWitness?{exactInkWitness,...(exactInkMaskPdf?{exactInkMaskPdf}:{})}:{}),...(canCondenseTel?{telFit:{points:fit.points,widthFactor:fit.widthFactor}}:{})});
   }finally{if(canvas)canvas.width=canvas.height=1;}
  }
  if(reviewedDamagedCanvasOnly){
   if(authoredTiles.length!==rows.length||outputs.length!==rows.length||!await damageCurrent())return null;
   const result=Object.freeze({rows:Object.freeze(outputs),sourceOnly:true,paintAuthority:false,saveAuthority:false});
   reviewedDamagedCanvasTiles.set(result,{token:reviewedDamagedAuthoredInk,tiles:authoredTiles,clean:omissionPdf,cleanSha:omissionSha,pageNumber,rows});return result;
  }
  if(appendOnly&&!appendNativeLogicalRoleImageOperators(doc,page,appendImages)){if(damaged)note('visible-damaged-append-held');return null;}
  const visiblePdf=await doc.save({useObjectStreams:false});
  if(!current()||signal?.aborted||damaged&&!await damageCurrent())return null;
  if(visiblePdf.length>32*1024*1024){if(canCondenseTel)note('visible-tel-output-size');return null;}
  const result={visiblePdf,rows:outputs};
  if(damaged){if(!reviewedFixedBytes(visiblePdf))return null;const sealedVisible=copyReviewedFixedBytes(visiblePdf),visibleSha=await sha(sealedVisible);if(authoredTiles.length!==rows.length||!await damageCurrent()||!equalReviewedFixedBytes(visiblePdf,sealedVisible))return null;authoredOpticalWitnesses.set(result,{token:reviewedDamagedAuthoredInk,visibleSha,sealedVisible,tiles:authoredTiles,valid:true});}
  return result;
 }catch{if(canCondenseTel)note('visible-tel-painter-exception');if(damaged)note('visible-damaged-painter-exception');return null;}
}

// Geometry-only vector foreground diagnostic for a single regular Han glyph.
// This accepts a caller-supplied outline, not a signed font or a paint grant.
// The caller must independently attest the glyph/font source, re-open the
// entire candidate, and prove exact source/target/neighbor pixels and graph.
function planBoundedNativeGlyphOutline({glyph,path,basis,advance,box,placement}={}){
 try{
  if(typeof glyph!=='string'||glyph.length!==1||typeof path!=='string'||path.length<8||path.length>16384||!rect(box)||
     ![basis?.x,basis?.y,basis?.size,placement?.x,placement?.y,placement?.size,advance].every(boundedNumber)||basis.size<=0||basis.size>2048||!positivePdfSize(placement.size)||!positiveGlyphMetric(advance))return null;
  const tokens=path.match(/[MCLZ]|[-+]?(?:\d+(?:\.\d*)?|\.\d+)/gu);if(!tokens||tokens.join('')!==path.replace(/\s/gu,'')||tokens.length>1536)return null;
  const scale=placement.size/basis.size,x=placement.x-basis.x*scale,y=placement.y+basis.y*scale;
  if(!displayGlyphInside(box,placement,advance*placement.size,placement.size,displayMatrix(0)))return null;
  let open=false,count=0,segments=0;
  for(let at=0;at<tokens.length;){
   const op=tokens[at++],n=op==='M'||op==='L'?2:op==='C'?6:op==='Z'?0:-1;
   if(n<0||at+n>tokens.length||++count>256)return null;
   if(op==='M'){if(open)return null;open=true;segments=0;}
   else if(!open)return null;
   if(op==='Z'){if(segments<2)return null;open=false;}
   else if(op!=='M')segments++;
   for(let i=0;i<n;i+=2){
    const a=Number(tokens[at+i]),b=Number(tokens[at+i+1]);if(!boundedNumber(a)||!boundedNumber(b))return null;
    const px=x+a*scale,py=y-b*scale;
    // Each cubic lies in its control-point convex hull. This bound is
    // stricter than using the endpoint box or accepting an SVG transform.
    if(px<box[0]+.25||px>box[2]-.25||py<box[1]+.25||py>box[3]-.25)return null;
   }
   at+=n;
  }
  if(open||count<4)return null;
  return Object.freeze({glyph,path,placement:Object.freeze({...placement}),box:Object.freeze(box.slice()),advance,scale,x,y,commands:count,sourceOnly:true,paintAuthority:false});
 }catch{return null;}
}

export function planBoundedNativeHanOutline(outline){return /^\p{Script=Han}$/u.test(outline?.glyph??'')?planBoundedNativeGlyphOutline(outline):null;}

// Append vector fill only, without normalizing page metadata/resources or
// changing any old content ref. Exact append-closure and independent visible
// readback are deliberately outside this primitive.
export async function appendBoundedNativeHanOutline({visiblePdf,visibleSha,pageNumber,outline,current=()=>false}={}){
 try{
  if(!(visiblePdf instanceof Uint8Array)||Object.getPrototypeOf(visiblePdf)!==Uint8Array.prototype||['length','buffer','byteLength','byteOffset','every','slice','constructor'].some(k=>Object.hasOwn(visiblePdf,k))||!(visiblePdf.buffer instanceof ArrayBuffer)||visiblePdf.buffer.resizable===true||visiblePdf.length<14||visiblePdf.length>16*1024*1024||!hash(visibleSha)||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||typeof current!=='function')return null;
  const plan=planBoundedNativeHanOutline(outline);if(!plan||current()!==true)return null;
  const sealed=visiblePdf.slice(),identity=JSON.stringify(plan),live=()=>current()===true&&visiblePdf.length===sealed.length&&Uint8Array.prototype.every.call(visiblePdf,(v,i)=>v===sealed[i])&&JSON.stringify(planBoundedNativeHanOutline(outline))===identity;
  if(await sha(sealed)!==visibleSha||!live())return null;
  const doc=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}),page=doc.getPage(pageNumber-1);
  if(doc.getPageCount()>24||page.getRotation().angle!==0||!live())return null;
  const old=page.node.get(N('Contents')),resolved=old instanceof PDFRef?doc.context.lookup(old):old,refs=resolved instanceof PDFArray?resolved.asArray():[old];
  if(!refs.length||refs.length>=16||refs.some(r=>!(r instanceof PDFRef)||!(doc.context.lookup(r) instanceof PDFRawStream))||new Set(refs.map(String)).size!==refs.length)return null;
  const operators=drawSvgPath(plan.path,{x:plan.x,y:plan.y,scale:plan.scale,color:rgb(0,0,0),borderWidth:0}).map(String).join('\n');
  if(!operators||operators.length>65536||!live())return null;
  const ref=doc.context.register(doc.context.flateStream(operators+'\n'));page.node.set(N('Contents'),doc.context.obj([...refs,ref]));
  const bytes=await doc.save({useObjectStreams:false});if(bytes.length>sealed.length+65536||!live())return null;
  const candidateSHA=await sha(bytes);if(!live())return null;
  return {bytes,binding:{candidateSHA,visibleSha,pageNumber,glyph:plan.glyph,commands:plan.commands,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}};
 }catch{return null;}
}

// Generic verified retained material/connector segment. Only the static
// independently authenticated face can supply outlines; exact source,
// complete target approval and final renderer remain separate gates.
export function planAuthenticatedNativeRetainedTextOutline(row){
 try{
  const {box,localized,placement,ink,traits,retainedNativeLiteral}=row??{};
  if(retainedNativeLiteral!==true||typeof localized!=='string'||localized.length<1||localized.length>96||localized.trim()!==localized||!/\p{Script=Han}/u.test(localized)||
     !rect(box)||ink!=='#000000'||traits?.bold!==false||traits?.italic!==false||![placement?.x,placement?.y,placement?.size].every(boundedNumber)||!positivePdfSize(placement.size))return null;
  const outlines=[],metrics=new Map();let x=placement.x,commands=0;
  for(const glyph of localized){
   const entry=readAuthenticatedNativeConnectiveOutline(glyph);if(!entry)return null;metrics.set(glyph,entry.advance);
   if(glyph!==' '){
    const p=planBoundedNativeGlyphOutline({...entry,box,placement:{...placement,x}});if(!p)return null;outlines.push(p);commands+=p.commands;if(commands>2048)return null;
   }
   x+=entry.advance*placement.size;
  }
  if(!outlines.length||!displayGlyphInside(box,placement,x-placement.x,placement.size,displayMatrix(0)))return null;
  return {outlines,commands,row:{box:box.slice(),localized,placement:{...placement},measure:g=>metrics.get(g)},wire:[localized,box.slice(),{...placement},ink,traits.bold,traits.italic],sourceOnly:true,paintAuthority:false};
 }catch{return null;}
}
export async function appendAuthenticatedNativeRetainedTextOutlines({visiblePdf,visibleSha,pageNumber,rows,wrapOriginal=false,current=()=>false}={}){
 try{
  if(!(visiblePdf instanceof Uint8Array)||Object.getPrototypeOf(visiblePdf)!==Uint8Array.prototype||['length','buffer','byteLength','byteOffset','every','slice','constructor'].some(k=>Object.hasOwn(visiblePdf,k))||!(visiblePdf.buffer instanceof ArrayBuffer)||visiblePdf.buffer.resizable===true||visiblePdf.length<14||visiblePdf.length>16*1024*1024||!hash(visibleSha)||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||typeof current!=='function'||typeof wrapOriginal!=='boolean'||!Array.isArray(rows)||!rows.length||rows.length>24)return null;
  const plans=rows.map(planAuthenticatedNativeRetainedTextOutline);if(plans.some(p=>!p)||plans.reduce((n,p)=>n+p.commands,0)>4096||current()!==true)return null;
  const wires=JSON.stringify(plans.map(p=>p.wire)),sealed=visiblePdf.slice(),live=()=>current()===true&&visiblePdf.length===sealed.length&&Uint8Array.prototype.every.call(visiblePdf,(v,i)=>v===sealed[i])&&JSON.stringify(rows.map(r=>[r.localized,r.box,r.placement,r.ink,r.traits?.bold,r.traits?.italic]))===wires&&rows.every(r=>r.retainedNativeLiteral===true);
  if(await sha(sealed)!==visibleSha||!live())return null;
  const doc=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}),page=doc.getPage(pageNumber-1);if(doc.getPageCount()>24||page.getRotation().angle!==0||!live())return null;
  const old=page.node.get(N('Contents')),resolved=old instanceof PDFRef?doc.context.lookup(old):old,refs=resolved instanceof PDFArray?resolved.asArray():[old];
  if(!refs.length||refs.length+(wrapOriginal?2:1)>16||refs.some(r=>!(r instanceof PDFRef)||!(doc.context.lookup(r) instanceof PDFRawStream))||new Set(refs.map(String)).size!==refs.length)return null;
  const boxes=plans.map(p=>p.row.box);
  if(boxes.some((a,i)=>boxes.some((b,j)=>i!==j&&Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]))))return null;
  const ops=plans.flatMap(p=>p.outlines.flatMap(v=>drawSvgPath(v.path,{x:v.x,y:v.y,scale:v.scale,color:rgb(0,0,0),borderWidth:0}))).map(String).join('\n');
  if(!ops||ops.length>65536||!live())return null;
  const ref=doc.context.register(doc.context.flateStream((wrapOriginal?'Q\n':'')+ops+'\n')),prefix=wrapOriginal?[doc.context.register(doc.context.flateStream('q\n'))]:[];
  page.node.set(N('Contents'),doc.context.obj([...prefix,...refs,ref]));
  const bytes=await doc.save({useObjectStreams:false});if(bytes.length>sealed.length+65536||!live())return null;
  return {bytes,rows:plans.map(p=>p.row),binding:{visibleSha,pageNumber,commands:plans.reduce((n,p)=>n+p.commands,0),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}};
 }catch{return null;}
}

// Preview-only device alignment, never a replacement for exact PDF Save.
// Snap the whole approved row origin+baseline (not individual glyphs), no
// size/weight/advance change. Only upright display and original scope fit.
export function alignAuthenticatedRetainedPreviewRow(row,transform){
 try{
  if(!Array.isArray(transform)||transform.length!==6||!transform.every(Number.isFinite))return null;
  const [a,b,c,d,e,f]=transform;if(a<=0||d!==-a||b!==0||c!==0)return null;
  if(!planAuthenticatedNativeRetainedTextOutline(row))return null;
  const p=row.placement,x=(Math.round(a*p.x+e)-e)/a,y=(Math.round(d*p.y+f)-f)/d;
  if(Math.abs(x-p.x)*a>.500000001||Math.abs(y-p.y)*a>.500000001)return null;
  const aligned={...row,placement:{...p,x,y}};return planAuthenticatedNativeRetainedTextOutline(aligned)?aligned:null;
 }catch{return null;}
}

import {PDFArray,PDFDict,PDFDocument,PDFName,PDFRawStream,PDFRef} from 'pdf-lib';
import {tokenize} from './pdf-native-row-span-pilot.mjs';

const N=PDFName.of;
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),a=>a.toString(16).padStart(2,'0')).join('');
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const rect=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
const encode=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const hex=(v,n)=>v.toString(16).toUpperCase().padStart(n,'0');
const word=c=>/^[\p{Script=Han}A-Za-z0-9 ()（）。，、；：®.+/%°-]$/u.test(c);
const sameRect=(x,y)=>x.every((v,i)=>v===y[i]);
const fontKey=N('LocalVerifiedCjkText'),alphaKey=N('LocalVerifiedCjkAlpha');
const boundedNumber=x=>Number.isFinite(x)&&Math.abs(x)<16384;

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

function attachProperties(doc,page,text,metrics){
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
 if(![...bounds,...mark,x,y,size].every(boundedNumber)||size<5||size>18||x<bounds[0]||
    y-size*.2<bounds[1]||y+size*.9>bounds[3])return null;
 try{
  if(await sha(bytes)!==visibleSha)return null;
  const metrics=new Map([...new Set(localized)].map(c=>[c,Math.round(measure(c)*1000)]));
  if([...metrics.values()].some(v=>!Number.isFinite(v)||v<110||v>1800)||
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
const paintModes={body:'#171717',markedSku:'#0070c0'};

// Select the largest font whose actual raster ink and future Unicode advances
// both fit. Neither overdraw, cropping, changed scope nor native-only success
// is a fallback. The small allowed reduction is relative to source typography.
export function fitNativeCjkRow({context,width,height,left,baseline,size,localized,parts}={}){
 if(!context||typeof context.measureText!=='function'||typeof localized!=='string'||!Array.isArray(parts)||
    ![width,height,left,baseline,size].every(Number.isFinite)||size<8||size>18)return null;
 const min=Math.max(8,size*.88),step=.2;
 for(let k=0;k<=12;k++){
  const chosen=Math.max(min,size-k*step),px=chosen*opticalScale;
  context.font=px+'px '+cjkFont;context.textBaseline='alphabetic';
  const metrics=new Map([...new Set(localized)].map(ch=>[ch,context.measureText(ch).width/px]));
  if([...metrics.values()].some(n=>!Number.isFinite(n)||n<.11||n>1.8))return null;
  const advance=Array.from(localized).reduce((n,ch)=>n+Math.round(metrics.get(ch)*1000),0)*px/1000;
  const line=[];let pen=left,valid=left+advance<=width-1;
  for(const p of parts){
   const m=context.measureText(p.text);
   if(![m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].every(Number.isFinite))return null;
   if(pen-m.actualBoundingBoxLeft<1||pen+Math.max(m.width,m.actualBoundingBoxRight)>width-1||
      baseline-m.actualBoundingBoxAscent<1||baseline+m.actualBoundingBoxDescent>height-1||
      p.role==='markedSku'&&baseline+1.6*opticalScale>height-1){valid=false;break;}
   line.push({text:p.text,role:p.role,left:pen,width:m.width});
   pen+=m.width;
  }
  if(valid)return {line,metrics,size:chosen};
  if(chosen===min)break;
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
    ![...scope,x,y,size].every(boundedNumber)||x<scope[0]||y-size*.3<scope[1]||y+size>scope[3])return null;
 if(size<5||size>18||scope[2]-scope[0]>800||scope[3]-scope[1]>120)return null;
 const width=Math.floor((scope[2]-scope[0])*opticalScale),height=Math.floor((scope[3]-scope[1])*opticalScale);
 if(width<1||height<1||width*height>2_000_000)return null;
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

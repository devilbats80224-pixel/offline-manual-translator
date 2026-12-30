import {openNativePageSource,reopenNativeProbeBytes} from './pdf-native-reopen-bridge.mjs';
import {produceNativeRowProvenance} from './pdf-native-row-provenance.mjs';
import {inspectNativeRawShowScope} from './pdf-native-row-span-pilot.mjs';
import {attestHorizontalFont,deriveNativeUnderlineWitness} from './pdf-native-resource-witness.mjs';
import {pdfVectorMarks} from './pdf-style.mjs';

const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const finite=a=>Array.isArray(a)&&a.every(Number.isFinite);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const maxPixels=1_500_000;

function transcript(page,list,OPS,raw,fonts,marked){
 const names=new Map(Object.entries(OPS).map(([name,value])=>[value,name]));
 const runs=[],stack=[];
 let tm=[1,0,0,1,0,0],cx=0,lx=0,ly=0,leading=0,marker=0,pending=0;
 let props={fontSize:0,charSpacing:0,wordSpacing:0,hScale:100,horizontal:true,fontMatrix:.001};
 for(const [i,o] of list.fnArray.entries()){
  const name=names.get(o),a=list.argsArray[i];
  if(name==='save')stack.push({...props});
  if(name==='restore'){if(!stack.length)return null;props=stack.pop();}
  if(name==='beginText'){tm=[1,0,0,1,0,0];cx=lx=ly=0;}
  if(name==='setTextMatrix'){
   tm=Array.from(a?.[0]??[]);if(tm.length!==6||!finite(tm)||tm[1]!==0||tm[2]!==0||tm[0]<=0||tm[3]<=0)return null;
   cx=lx=ly=0;
  }
  if(name==='moveText'||name==='setLeadingMoveText'){
   if(!finite(a)||a.length!==2)return null;
   lx+=a[0];ly+=a[1];cx=lx;if(name==='setLeadingMoveText')leading=-a[1];
  }
  if(name==='setLeading')leading=a[0];
  if(name==='nextLine'){ly-=leading;cx=lx;}
  if(name==='setTextRenderingMode'){
   if(!marked)return null;
   if(a[0]===3&&pending===0)pending=1;else if(a[0]===0&&pending===1)pending=2;else return null;
  }
  if(name==='setFont'){
   const font=page.commonObjs.get(a[0]);
   props={...props,fontSize:a[1],horizontal:font.vertical===false,fontMatrix:font.fontMatrix[0],matrix:Array.from(font.fontMatrix),
    actualFont:font.name,type3:font.isType3Font};
  }
  if(name==='setCharSpacing')props.charSpacing=a[0];
  if(name==='setWordSpacing')props.wordSpacing=a[0];
  if(name==='setHScale')props.hScale=a[0];
  if(['showSpacedText','nextLineShowText','nextLineSetSpacingShowText'].includes(name))return null;
  if(name!=='showText')continue;
  if(!Array.isArray(a?.[0])||a[0].length<1||a[0].length>256)return null;
  const glyphs=a[0].map(g=>typeof g==='number'?g:{width:g.width,isSpace:g.isSpace===true});
  if(glyphs.some(g=>!Number.isFinite(typeof g==='number'?g:g.width)))return null;
  const text=a[0].flatMap(g=>typeof g==='number'?[]:[g.unicode]).join('');
  const r=raw[runs.length];
  if(!r||!attestHorizontalFont(fonts,r.state.font,{name:props.actualFont,fontMatrix:props.matrix,
    vertical:!props.horizontal,isType3Font:props.type3})||marked&&pending!==2)return null;
  const advance=glyphs.reduce((sum,g)=>sum+(typeof g==='number'?-g*props.fontSize/1000:g.width*props.fontSize/1000+
   props.charSpacing+(g.isSpace?props.wordSpacing:0)),0)*props.hScale/100;
  const x=tm[4]+cx*tm[0]+ly*tm[2],y=tm[5]+cx*tm[1]+ly*tm[3],bounds=[x,y-1,x+advance*tm[0],y+tm[3]*.8];
  if(!finite(bounds)||bounds[0]>=bounds[2]||bounds[1]>=bounds[3])return null;
  const {actualFont,matrix,type3,...state}=props;
  runs.push({text,bounds,state:{...state,font:r.state.font},glyphs,operatorIndex:i,...(marked?{probeMarker:marker++}:{})});
  pending=0;cx+=advance;
 }
 return !pending&&!stack.length&&runs.length===raw.length?runs:null;
}

async function observe({bytes,pageNumber,open,createCanvas,OPS,fonts,raw,marked,note}){
 let task,canvas,page;
 try{
  task=open(bytes.slice(),{fontExtraProperties:true});
  const doc=await task.promise;
  if(doc.numPages<pageNumber||doc.numPages>24)return null;
  page=await doc.getPage(pageNumber);
  if(page.rotate)return null;
  const viewport=page.getViewport({scale:1}),w=Math.ceil(viewport.width),h=Math.ceil(viewport.height);
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>maxPixels)return null;
  const list=await page.getOperatorList();
  note(marked?'source-probe-operators':'source-baseline-operators');
  if(!Array.isArray(list.fnArray)||list.fnArray.length>3600)return null;
  canvas=createCanvas(w,h);
  // PDF.js acquires the first canvas context during render. Opt in before
  // that immutable context is created, identically for original and probe.
  const context=canvas.getContext('2d',{willReadFrequently:true});
  if(!context)return null;
  await page.render({canvas,viewport,background:'white'}).promise;
  note(marked?'source-probe-rendered':'source-baseline-rendered');
  const runs=transcript(page,list,OPS,raw,fonts,marked);
  if(!runs)return null;
  const items=(await page.getTextContent()).items;
  if(items.length>1500)return null;
  note(marked?'source-probe-text':'source-baseline-text');
  note(marked?'source-probe-pixels-start':'source-baseline-pixels-start');
  const px=context.getImageData(0,0,w,h).data;
  note(marked?'source-probe-pixels-end':'source-baseline-pixels-end');
  const result={runs,marks:pdfVectorMarks(list,OPS),items:items.map(v=>[v.str,v.transform,v.width,v.height]),
   dimensions:[w,h,page.view],pageCount:doc.numPages};
  note(marked?'source-probe-hash-start':'source-baseline-hash-start');
  result.ink=await sha(px);
  note(marked?'source-probe-hash-end':'source-baseline-hash-end');
  return result;
 }catch{return null;}
 finally{
  note(marked?'source-probe-cleanup-start':'source-baseline-cleanup-start');
  if(canvas)canvas.width=canvas.height=1;
  page?.cleanup();
  note(marked?'source-probe-cleanup-end':'source-baseline-cleanup-end');
  if(task){note(marked?'source-probe-destroy-start':'source-baseline-destroy-start');await task.destroy().catch(()=>{});note(marked?'source-probe-destroy-end':'source-baseline-destroy-end');}
 }
}

// Tiny raw marker byte staging may overlap the independent baseline render.
// This lease is not provenance: the full original/probe renderer and native
// comparison still must succeed. It never allocates another render canvas.
const typedLength=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),'length').get;
const ownData=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const tinyBytes=b=>b instanceof Uint8Array&&ArrayBuffer.isView(b)&&Object.getPrototypeOf(b)===Uint8Array.prototype&&typedLength.call(b)>=14&&typedLength.call(b)<=64*1024;
const hashString=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
export function prepareTinyNativeMarkerProbe({source,sourceSha,pageNumber,streamRef,decodedSha,rawText,spans,scope,signal,write=reopenNativeProbeBytes}={}){
 try{
  if(signal?.aborted||!tinyBytes(source)||!hashString(sourceSha)||!hashString(decodedSha)||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||
     typeof streamRef!=='string'||!/^\d{1,8} \d{1,5} R$/u.test(streamRef)||typeof rawText!=='string'||rawText.length<1||rawText.length>4096||
     !Array.isArray(spans)||spans.length<1||spans.length>96||!Array.isArray(scope)||scope.length!==4||typeof write!=='function')return null;
  const box=Array.from({length:4},(_,i)=>ownData(scope,String(i)));
  if(!box.every(Number.isFinite)||box[0]>=box[2]||box[1]>=box[3])return null;
  const offsets=Array.from({length:spans.length},(_,i)=>ownData(ownData(spans,String(i)),'from'));
  if(offsets.some((v,i)=>!Number.isSafeInteger(v)||v<0||v>=rawText.length||i>0&&v<=offsets[i-1]))return null;
  const sealed=new Uint8Array(source);
  let probeText=rawText;
  for(const i of offsets.toReversed())probeText=probeText.slice(0,i)+' 3 Tr 0 Tr '+probeText.slice(i);
  const identity=Object.freeze({sourceSha,pageNumber,streamRef,decodedSha});
  const pending=Promise.resolve().then(()=>signal?.aborted?null:write({source:sealed.slice(),...identity,replacement:probeText,region:box.slice()})).catch(()=>null);
  let consumed=false;
  return Object.freeze({
   async take(args){
    if(consumed)return null;consumed=true;
    try{
     const b=ownData(args,'pdfBytes'),region=ownData(args,'scope');
     const current=()=>!signal?.aborted&&ownData(args,'pdfBytes')===b&&ownData(args,'scope')===region&&
        Array.isArray(region)&&region.length===4&&box.every((n,i)=>Object.is(n,ownData(region,String(i))))&&
        tinyBytes(b)&&typedLength.call(b)===sealed.length&&sealed.every((v,i)=>v===b[i])&&
        Object.entries(identity).every(([k,v])=>ownData(args,k)===v)&&ownData(args,'probeText')===probeText;
     if(!current())return null;
     const result=await pending;return current()?result:null;
    }catch{return null;}
   },
   settle:()=>pending.then(()=>undefined)
  });
 }catch{return null;}
}

// All native facts originate in fresh opens of the same source (never the
// user's reading model). The marker rerender independently correlates byte
// ranges, font glyphs, native coordinates and exact opaque original pixels.
export async function deriveBrowserNativeRow({source,sourceSha,plan,allPageUnits,open,createCanvas,OPS,onPhase,signal}={}){
 if(signal?.aborted||!(source instanceof Uint8Array)||!plan||typeof createCanvas!=='function'||typeof open!=='function'||!OPS||
    !Array.isArray(allPageUnits)||allPageUnits.length>1024)return null;
 const bytes=source.slice();
 let markerAhead;
 let intent,units;try{intent=structuredClone(plan);units=structuredClone(allPageUnits);}catch{return null;}
 try{
  const {pageNumber,unit,scope}=intent,first=await openNativePageSource(bytes,pageNumber);
  if(!first||first.sourceSha!==sourceSha)return null;
  const note=phase=>{try{onPhase?.(phase);}catch{}};
  note('source-open');
  const raw=inspectNativeRawShowScope(first.rawText,first.graphics,scope);
  if(!raw?.length||raw.length>96)return null;
  const readArgs={pageNumber,open,createCanvas,OPS,fonts:first.fonts,raw,note};
  markerAhead=prepareTinyNativeMarkerProbe({source:bytes,pageNumber,sourceSha:first.sourceSha,streamRef:first.streamRef,decodedSha:first.decodedSha,rawText:first.rawText,spans:raw,scope,signal});
  const baseline=await observe({...readArgs,bytes,marked:false});
  if(!baseline||baseline.pageCount!==intent.pageCount)return null;
  note('source-provenance-start');
  const proof=await produceNativeRowProvenance({source:bytes,pageNumber,unit,region:scope,adapters:{
   async read({pdfBytes}){
    note('source-provenance-read-start');
    if(await sha(pdfBytes)!==first.sourceSha)return null;
    note('source-provenance-read-end');
    return {...first,pageNumber,decoded:first.decodedBytes,runs:baseline.runs,units};
   },
   async probe({pdfBytes,sourceSha,pageNumber,streamRef,decodedSha,probeText}){
    note('source-marker-await-start');
    const probe=markerAhead?await markerAhead.take({pdfBytes,sourceSha,pageNumber,streamRef,decodedSha,probeText,scope}):
     await reopenNativeProbeBytes({source:pdfBytes,sourceSha,pageNumber,streamRef,decodedSha,replacement:probeText,region:scope});
    note('source-marker-await-end');
    if(!probe)return null;
    note('source-probe-reopened');
    const staged=await observe({...readArgs,bytes:probe.bytes,marked:true});
    if(!staged||staged.ink!==baseline.ink||!equal(staged.dimensions,baseline.dimensions)||
       staged.pageCount!==baseline.pageCount||!equal(staged.items,baseline.items))return null;
    return {sourceSha,pageNumber,streamRef,decodedSha,probeSha:probe.probeSha,runs:staged.runs};
   }
  }});
  if(!proof)return null;
  note('source-provenance-verified');
  const underline=await deriveNativeUnderlineWitness({decodedBytes:first.decodedBytes,provenance:proof,marks:baseline.marks,
   nativeShows:baseline.runs.map((v,ordinal)=>({ordinal,text:v.text,operatorIndex:v.operatorIndex}))});
  if(!underline||baseline.marks.filter(m=>m.pathIndex===intent.markedPath&&m.boundSku?.code===intent.code&&
     equal(m.box,underline.nativeUnderline.rendererBounds)).length!==1)return null;
  return {proof,underline,originalNative:baseline.items,decodedBytes:first.decodedBytes};
 }catch{return null;}finally{await markerAhead?.settle();}
}

// Preparatory, default-off adapter. An omission receipt is not a final save:
// no bytes may be shown or saved until Chinese paint, native text, and
// independent original/outside-region visual comparisons are all proved.
import {PDFArray,PDFDocument,PDFName} from 'pdf-lib';
import {readNativePageResourceWitness} from './pdf-native-resource-witness.mjs';
import {quotedShowOps,tokenize} from './pdf-native-row-span-pilot.mjs';
const N=PDFName.of;
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const raw=b=>Array.from(b,c=>String.fromCharCode(c)).join('');
const bytes=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const bounded=n=>Number.isFinite(n)&&Math.abs(n)<100000;
const box=r=>Array.isArray(r)&&r.length===4&&r.every(bounded)&&r[2]>r[0]&&r[3]>r[1];
const inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;

// Renderer matrix identity is still mandatory. The false-by-default
// exceptional input comes exclusively from the exact typed raw page witness
// and a single actual rendered font ID; it does not authorize omission.
// The packaged renderer enables system fonts. Pinned PDF.js gives its
// exact standard Helvetica substitution a separate same-document sf ID,
// rather than naming the font object after the setFont operator ID.
// This is not authority for another raw font or an explicit matrix.
function pinnedSystemHelvetica(font,fontId){
 const id=/^(g_d\d+)_f\d+$/u.exec(fontId),sub=font.systemFontInfo,generated=/^(g_d\d+)_sf\d+$/u.exec(sub?.loadedName??'');
 return !!id&&!!generated&&id[1]===generated[1]&&font.loadedName==='Helvetica'&&font.missingFile===true&&
  font.disableFontFace===true&&font.mimetype===null&&font.fallbackName==='sans-serif'&&sub.baseFontName==='Helvetica'&&
  sub.css==='"Helvetica",'+sub.loadedName+',sans-serif'&&sub.style?.style==='normal'&&sub.style?.weight==='normal';
}
export function nativeOmissionUsesIdentityMatrix(font,fontId,exactSingleHelvetica=false){
 return font?.vertical===false&&font.isType3Font===false&&(same(Array.from(font.fontMatrix??[]),[.001,0,0,.001,0,0])||
  exactSingleHelvetica===true&&font.fontMatrix===undefined&&typeof fontId==='string'&&(font.loadedName===fontId&&font.systemFontInfo==null||pinnedSystemHelvetica(font,fontId)));
}
function capture(page,list,OPS,displayRotation,allowHelveticaDefault=false){
 const out=[],modes=[],stack=[];
 const display=displayRotation===undefined?null:page.getViewport({scale:1});
 const fontIds=allowHelveticaDefault&&new Set(list.fnArray.flatMap((op,i)=>op===OPS.setFont?[list.argsArray[i]?.[0]]:[]));
 const singleRenderedFont=fontIds&&fontIds.size===1&&typeof [...fontIds][0]==='string';
 let s={ctm:[1,0,0,1,0,0],tm:[1,0,0,1,0,0],cx:0,lx:0,ly:0,leading:0,spacing:0,word:0,scale:100,rise:0,mode:0};
 for(const [i,op] of list.fnArray.entries()){
  const a=list.argsArray[i];
  if(op===OPS.save)stack.push({...s});
  if(op===OPS.restore){if(!stack.length)return null;s=stack.pop();}
  if(op===OPS.transform){
   const A=s.ctm,[x,u,v,y,p,q]=a;
   s.ctm=[A[0]*x+A[2]*u,A[1]*x+A[3]*u,A[0]*v+A[2]*y,A[1]*v+A[3]*y,A[0]*p+A[2]*q+A[4],A[1]*p+A[3]*q+A[5]];
  }
  if(op===OPS.beginText){s.tm=[1,0,0,1,0,0];s.cx=s.lx=s.ly=0;}
  if(op===OPS.setTextMatrix){s.tm=Array.from(a[0]);s.cx=s.lx=s.ly=0;}
  if(op===OPS.moveText||op===OPS.setLeadingMoveText){s.lx+=a[0];s.ly+=a[1];s.cx=s.lx;if(op===OPS.setLeadingMoveText)s.leading=-a[1];}
  if(op===OPS.setLeading)s.leading=a[0];
  if(op===OPS.nextLine){s.ly-=s.leading;s.cx=s.lx;}
  if(op===OPS.setFont){s.font=page.commonObjs.get(a[0]);s.fontId=a[0];s.size=a[1];}
  if(op===OPS.setCharSpacing)s.spacing=a[0];
  if(op===OPS.setWordSpacing)s.word=a[0];
  if(op===OPS.setHScale)s.scale=a[0];
  if(op===OPS.setTextRise)s.rise=a[0];
  if(op===OPS.setTextRenderingMode){s.mode=a[0];modes.push([i,s.mode]);}
  if(op!==OPS.showText)continue;
  const glyph=a?.[0];
  if(!Array.isArray(glyph)||glyph.length>256||glyph.some(v=>typeof v==='number'?!bounded(v):!v||!bounded(v.width)))return null;
  const text=glyph.flatMap(v=>typeof v==='number'?[]:[v.unicode??'']).join('');
  const units=glyph.reduce((sum,v)=>sum+(typeof v==='number'?-v:v.width+(s.spacing+(v.isSpace?s.word:0))*1000/s.size),0);
  const advance=units*s.size*s.scale/100000;
  const [a0,b0,c0,d0,tx,ty]=s.tm,[a1,b1,c1,d1,x1,y1]=s.ctm;
  const x=tx+s.cx*a0+s.ly*c0,y=ty+s.cx*b0+s.ly*d0+s.rise;
  let bounds=[x*a1+y*c1+x1,y*d1+x*b1+y1-s.size*d0*d1*.22,
    (x+advance*a0)*a1+y*c1+x1,y*d1+x*b1+y1+s.size*d0*d1*.88];
  let orientation=b0===0&&c0===0&&b1===0&&c1===0&&a0>0&&d0>0&&a1>0&&d1>0;
  if(display){
   // Use the original native text-space line and actual page viewport.
   // The normal PDF axis-aligned branch remains unchanged.
   const point=(u,v)=>{
    const X=tx+(s.cx+u)*a0+(s.ly+v)*c0,Y=ty+(s.cx+u)*b0+(s.ly+v)*d0;
    return [X*a1+Y*c1+x1,Y*d1+X*b1+y1];
   };
   // Searchable native items trim trailing blank glyphs, but the raw
   // numeric omission must preserve their full advance for the next row.
   // Select using the nonblank glyph extent only. Any actually visible ink
   // outside this scope still vetoes the subsequent independent pixel proof.
   let cursor=0,paintStart=null,paintEnd=null;
   for(const g of glyph){
    if(typeof g==='number'){cursor-=g;continue;}
    if(/\S/u.test(g.unicode??'')){
     if(paintStart===null)paintStart=cursor;
     paintEnd=cursor+g.width;
    }
    cursor+=g.width+(s.spacing+(g.isSpace?s.word:0))*1000/s.size;
   }
   const factor=s.size*s.scale/100000;
   const start=paintStart===null?0:paintStart*factor,end=paintEnd===null?advance:paintEnd*factor;
   const corners=[point(start,-s.size*.22),point(end,-s.size*.22),point(start,s.size*.88),point(end,s.size*.88)];
   const xs=corners.map(r=>r[0]),ys=corners.map(r=>r[1]);bounds=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
   const [p,u,v]=[point(0,0),point(1,0),point(0,1)].map(q=>display.convertToViewportPoint(...q));
   orientation=s.rise===0&&advance>0&&u[0]>p[0]&&v[1]<p[1]&&Math.abs(u[1]-p[1])<.0001&&Math.abs(v[0]-p[0])<.0001;
  }
  const eligible=box(bounds)&&orientation&&
    s.mode===0&&s.size>0&&s.size<=180&&s.scale>0&&s.scale<=200&&bounded(units)&&
    nativeOmissionUsesIdentityMatrix(s.font,s.fontId,singleRenderedFont===true);
  out.push({i,text,eligible,units,bounds});
  s.cx+=advance;
 }
 return !stack.length?{out,modes}:null;
}
async function read(open,OPS,buffer,pageNumber,displayRotation,allowHelveticaDefault=false){
 let task;
 try{
  task=open(new Uint8Array(buffer));const doc=await task.promise,page=await doc.getPage(pageNumber);
  if((displayRotation===undefined?Boolean(page.rotate):page.rotate!==displayRotation)||doc.numPages>24)return null;
  const list=await page.getOperatorList();
  if(list.fnArray.length>6000)return null;
  const transcript=capture(page,list,OPS,displayRotation,allowHelveticaDefault);if(!transcript)return null;
  const items=(await page.getTextContent()).items.filter(v=>typeof v.str==='string').map(v=>[v.str,v.transform,v.width,v.height]);
  return {...transcript,items,view:page.view,rotation:page.rotate,pages:doc.numPages};
 }finally{if(task)await task.destroy().catch(()=>{});}
}
async function stage(source,p,expected,edits){
 const doc=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),page=doc.getPage(p-1);
 const witness=await readNativePageResourceWitness({document:doc,pageNumber:p,expectedDecodedSha:expected,ordered:true});
 if(!witness)return null;
 const content=page.node.get(N('Contents')),refs=content instanceof PDFArray?content.asArray():[content],changed=new Map();
 for(const {offset,length,value} of edits){
  const owned=witness.ownerOf(offset,length);
  if(owned){
   const prior=changed.get(owned.ref)??[];
   prior.push({offset:owned.offset,length,value});changed.set(owned.ref,prior);
   continue;
  }
  // One full lexical Tj/TJ can cross exactly two contiguous page-content
  // references. Each byte has the same independently decoded owner and the
  // associated probe must reproduce the complete original PDF.js readback.
  const pieces=witness.streams.flatMap(part=>{
   const start=Math.max(part.offset,offset),end=Math.min(part.offset+part.length,offset+length);
   return end>start?[{ref:part.ref,offset:start-part.offset,length:end-start}]:[];
  });
  if(pieces.length!==2||pieces[0].length+pieces[1].length!==length)return null;
  for(const [index,piece] of pieces.entries()){
   const prior=changed.get(piece.ref)??[];
   prior.push({offset:piece.offset,length:piece.length,value:index===0?value:''});changed.set(piece.ref,prior);
  }
 }
 for(const [i,ref] of refs.entries()){
  const es=changed.get(String(ref));if(!es)continue;
  const entry=witness.streams[i];let text=raw(witness.decodedBytes.subarray(entry.offset,entry.offset+entry.length));
  let next=text.length;
  for(const e of es.sort((a,b)=>b.offset-a.offset)){
   if(e.offset+e.length>next)return null;
   text=text.slice(0,e.offset)+e.value+text.slice(e.offset+e.length);next=e.offset;
  }
  refs[i]=doc.context.register(doc.context.flateStream(bytes(text)));
 }
 page.node.set(N('Contents'),content instanceof PDFArray?doc.context.obj(refs):refs[0]);
 return {bytes:await doc.save({useObjectStreams:false}),changedStreams:changed.size};
}
export function prepareSourceBoundTextOmission({scope,original,...args}={}){
 return prepareSourceBoundPageOmission({...args,targets:[{scope,original}]});
}
export async function prepareDisplayBoundPageOmission({displayRotation,...args}={}){
 if(![0,90,180,270].includes(displayRotation))return null;
 return prepareSourceBoundPageOmission({...args,displayRotation});
}
export async function prepareSourceBoundPageOmission({source,sourceSha,open,OPS,pageNumber,targets,displayRotation,contextualFontDefaults=false,onStage}={}){
 if(!(source instanceof Uint8Array)||source.length>8*1024*1024||!Array.isArray(targets)||!targets.length||targets.length>(displayRotation===undefined?4:192)||
   targets.some(t=>!box(t?.scope)||typeof t.original!=='string'||t.original.length>300||normal(t.original).length<2)||
   typeof open!=='function'||!OPS||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||
   displayRotation!==undefined&&![0,90,180,270].includes(displayRotation)||typeof contextualFontDefaults!=='boolean'||contextualFontDefaults&&displayRotation!==0)return null;
 const note=stage=>{try{onStage?.(stage);}catch{}};
 const fail=stage=>{note(stage);return null;};
 try{
  note('source-seal');
  const sealed=new Uint8Array(source),sealedSha=await hash(sealed);
  if(sourceSha&&sealedSha!==sourceSha)return null;
  const pdf=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true});
  const witness=await readNativePageResourceWitness({document:pdf,pageNumber,ordered:true});if(!witness)return fail('source-resource');
  // PDF.js CanvasGraphics.setFont uses the pinned identity matrix only
  // when a font omits its matrix. For contextual rows only, a single exact
  // standard Helvetica raw Type1 reference (all aliases same ref) may
  // independently substantiate that default. No custom/embedded font or
  // explicit invalid rendered matrix can borrow this proof.
  const fonts=Object.values(witness.fonts),allowHelveticaDefault=contextualFontDefaults&&fonts.length>0&&fonts.every(f=>f.standardHelveticaDefaultMatrix===true&&f.ref===fonts[0].ref);
  const text=raw(witness.decodedBytes),tokens=tokenize(text),slots=tokens&&quotedShowOps(tokens);
  if(!slots?.length||slots.length>192||tokens.some(x=>["'",'"','Tr'].includes(x.word)))return null;
  note('native-transcript');
  const before=await read(open,OPS,sealed,pageNumber,displayRotation,allowHelveticaDefault);
  if(!before)return fail('native-transcript-unavailable');
  if(before.modes.length)return fail('preexisting-render-mode');
  if(targets.some(t=>!inside(t.scope,before.view)))return fail('scope-outside-page');
  if(before.out.length!==slots.length)return fail('raw-native-slot-count');
  const string=normal(before.items.map(v=>v[0]).join('')),runText=normal(before.out.map(r=>r.text).join(''));
  const selected=[],ranges=[];
  for(const {scope,original} of targets){
   const needle=normal(original),matches=[];
   for(let start=0;start<before.out.length;start++){
    const first=before.out[start];
    if(!normal(first.text)||!first.eligible||!inside(first.bounds,scope,.25))continue;
    let reading='';const group=[];
    for(let index=start;index<Math.min(before.out.length,start+24);index++){
     const run=before.out[index],part=normal(run.text);if(!part)continue;
     if(!run.eligible||!inside(run.bounds,scope,.25))break;
     reading+=part;group.push(index);
     if(reading===needle){matches.push(group);break;}
     if(!needle.startsWith(reading))break;
    }
   }
   if(matches.length!==1)return fail('source-glyph-group');
   const [group]=matches;
   if(group.some(i=>selected.includes(i))||
      before.out.some((r,i)=>!group.includes(i)&&normal(r.text)&&box(r.bounds)&&inside(r.bounds,scope,.25)))return fail('source-neighbor-in-scope');
   const scopedOffset=normal(before.out.slice(0,group[0]).map(r=>r.text).join('')).length;
   // A repeated line may be edited only when actual searchable and paint
   // order agree, so the exact original occurrence is bound.
   const offset=runText===string&&string.slice(scopedOffset,scopedOffset+needle.length)===needle
    ?scopedOffset:string.split(needle).length===2?string.indexOf(needle):-1;
   if(offset<0)return fail('search-source-offset');
   ranges.push([offset,offset+needle.length]);
   selected.push(...group);
  }
  selected.sort((a,b)=>a-b);
  ranges.sort((a,b)=>a[0]-b[0]);
  if(ranges.some((r,i)=>i&&r[0]<ranges[i-1][1]))return null;
  let expectedText=string;
  for(const [a,b] of ranges.toReversed())expectedText=expectedText.slice(0,a)+expectedText.slice(b);
  const edits=selected.map(i=>({...slots[i],offset:slots[i].from,length:slots[i].to-slots[i].from}));
  note('raw-slot-probe');
  const probe=await stage(sealed,pageNumber,witness.decodedSha,edits.map(e=>({...e,length:1,value:' 3 Tr 0 Tr '+text[e.from]})));
  const attested=probe&&await read(open,OPS,probe.bytes,pageNumber,displayRotation,allowHelveticaDefault);
  if(!attested||!same(before.items,attested.items)||!same(before.view,attested.view)||attested.pages!==before.pages||
    !same(attested.out.map(({i,...r})=>r),before.out.map(({i,...r})=>r))||
    !same(attested.modes,selected.flatMap(i=>[[attested.out[i].i-2,3],[attested.out[i].i-1,0]])))return fail('raw-slot-probe-unbound');
  note('numeric-omission');
  const omission=await stage(sealed,pageNumber,witness.decodedSha,edits.map((e,j)=>({...e,
   value:'['+(-before.out[selected[j]].units).toFixed(9)+'] TJ'})));
  const after=omission&&await read(open,OPS,omission.bytes,pageNumber,displayRotation,allowHelveticaDefault);
  if(!after||after.pages!==before.pages||!same(after.view,before.view)||after.rotation!==before.rotation||
    normal(after.items.map(v=>v[0]).join(''))!==expectedText||
    !same(after.out.filter(r=>r.text).map(({i,...r})=>r),before.out.filter((r,i)=>r.text&&!selected.includes(i)).map(({i,...r})=>r)))return fail('native-readback-drift');
  note('native-omission-proved');
  return {bytes:omission.bytes,binding:{sourceSha:sealedSha,pageNumber,sha:await hash(omission.bytes),scopes:targets.map(t=>t.scope.slice()),...(targets.length===1?{scope:targets[0].scope.slice()}:{}),
   ...(displayRotation!==undefined?{displayRotation}:{}),operators:edits.length,changedStreams:omission.changedStreams}};
 }catch{return null;}
}

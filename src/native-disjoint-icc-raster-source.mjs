// Source-only eligibility for native text on a direct page with immutable,
// disjoint RGB ICC raster paint and explicitly disabled overprint. Does not
// substitute resources, infer a target style, or admit paint/Save.
import {PDFDocument,PDFName,PDFDict,PDFArray,PDFRef,PDFRawStream,PDFNumber} from 'pdf-lib';
import {readNativePageResourceWitness,readBoundedNativeContentStream} from './pdf-native-resource-witness.mjs';
import {namedUprightRasterPlacements,rasterBounds} from './pdf-image-bounds.mjs';
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {tokenize} from './pdf-native-row-span-pilot.mjs';
const N=PDFName.of,s=v=>String(v),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const box=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const fixed=b=>b instanceof Uint8Array&&Object.getPrototypeOf(b)===Uint8Array.prototype&&b.buffer instanceof ArrayBuffer&&b.buffer.resizable!==true&&!['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(b,k));
const ownEqual=(b,a)=>fixed(b)&&b.length===a.length&&Uint8Array.prototype.every.call(a,(v,i)=>v===b[i]);
const number=(v,n)=>v instanceof PDFNumber&&v.asNumber()===n;
const keys=v=>v.keys().map(s).sort();
const compose=([a,b,c,d,e,f],[g,h,i,j,k,l])=>[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];
function rawImageLocations(tokens,images){
 let matrix=[1,0,0,1,0,0];const stack=[],out=[];
 for(const [i,t] of tokens.entries()){
  if(t.word==='q'){if(stack.length>=32)return null;stack.push(matrix.slice());}
  else if(t.word==='Q'){if(!stack.length)return null;matrix=stack.pop();}
  else if(t.word==='cm'){
   const args=tokens.slice(i-6,i);if(args.length!==6||args.some(x=>x.kind!=='number'||!Number.isFinite(Number(x.word))))return null;
   matrix=compose(matrix,args.map(x=>Number(x.word)));if(!matrix.every(Number.isFinite))return null;
  }else if(t.word==='Do'){
   const alias=tokens[i-1];if(alias?.kind!=='name'||!Object.hasOwn(images,alias.word))return null;
   const [a,b,c,d,e,f]=matrix;if(!(a>0&&d>0&&b===0&&c===0))return null;out.push({alias:alias.word,bounds:[e,f,e+a,f+d]});
  }
 }
 return !stack.length?out:null;
}
export async function proveDisjointNativeIccRasterSource({source,sourceSha,pageNumber,list,OPS,view,scopes,current=()=>false}={}){
 try{
  if(!fixed(source)||source.length<1||source.length>8*1024*1024||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||!OPS||!box(view)||!Array.isArray(scopes)||!scopes.length||scopes.length>24||!scopes.every(box)||typeof current!=='function')return null;
  const original=source.slice(),snap=adjacentOperatorSnapshot(list),selected=scopes.map(q=>q.slice()),pageView=view.slice();if(!snap||snap.list.fnArray.length>6000)return null;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&ownEqual(source,original)&&same(scopes,selected)&&same(view,pageView)&&adjacentOperatorSnapshot(list)?.seal===snap.seal;}catch{return valid=false;}};
  if(!live()||await hash(original)!==sourceSha||!live())return null;
  const d=await PDFDocument.load(original,{updateMetadata:false,throwOnInvalidObject:true});if(d.getPageCount()>24||pageNumber>d.getPageCount()||!live())return null;
  const page=d.getPage(pageNumber-1),node=page.node,resources=node.Resources(),m=page.getMediaBox(),c=page.getCropBox();
  const actualView=[Math.max(m.x,c.x),Math.max(m.y,c.y),Math.min(m.x+m.width,c.x+c.width),Math.min(m.y+m.height,c.y+c.height)];
  if(page.getRotation().angle!==0||!same(actualView,pageView)||selected.some(q=>q[0]<view[0]||q[1]<view[1]||q[2]>view[2]||q[3]>view[3]))return null;if(!(resources instanceof PDFDict)||(node.get(N('Resources'))!==resources&&(!(node.get(N('Resources')) instanceof PDFRef)||d.context.lookup(node.get(N('Resources')))!==resources))||node.has(N('Annots'))||node.has(N('Group'))||!same(keys(resources),['/ColorSpace','/ExtGState','/Font','/ProcSet','/XObject']))return null;
  const w=await readNativePageResourceWitness({document:d,pageNumber,ordered:true,scopedOriginalSha:sourceSha});if(!w||!live())return null;
  const imageTable=resources.lookup(N('XObject')),colorTable=resources.lookup(N('ColorSpace')),stateTable=resources.lookup(N('ExtGState'));
  if(!(imageTable instanceof PDFDict)||!(colorTable instanceof PDFDict)||!(stateTable instanceof PDFDict)||imageTable.keys().length<1||imageTable.keys().length>24||colorTable.keys().length!==1||stateTable.keys().length!==1)return null;
  const colors=colorTable.lookup(colorTable.keys()[0]);if(!(colors instanceof PDFArray)||colors.size()!==2||s(colors.get(0))!=='/ICCBased'||!(colors.get(1) instanceof PDFRef))return null;
  const icc=colors.lookup(1);if(!(icc instanceof PDFRawStream)||!same(keys(icc.dict),['/Alternate','/Filter','/Length','/N'])||s(icc.dict.get(N('Alternate')))!=='/DeviceRGB'||s(icc.dict.get(N('Filter')))!=='/FlateDecode'||!number(icc.dict.get(N('N')),3)||!number(icc.dict.get(N('Length')),icc.getContents().length)||icc.getContents().length<1||icc.getContents().length>65536)return null;
  const profile=await readBoundedNativeContentStream(icc);if(!profile||profile.length<128||new DataView(profile.buffer,profile.byteOffset,profile.byteLength).getUint32(0)!==profile.length||String.fromCharCode(...profile.subarray(16,20))!=='RGB '||String.fromCharCode(...profile.subarray(36,40))!=='acsp'||!live())return null;
  const images=Object.values(w.graphics.images),states=Object.values(w.graphics.extStates);
  if(images.length!==imageTable.keys().length||states.length!==1||images.some(x=>x.colorSpace!=='ICC3RGB'||x.mask!==false||x.smask!==false||x.imageMask!==false||x.alternate!==false)||!same(states[0],{Type:'ExtGState',OPM:1,OP:false,op:false,SA:false,SM:states[0].SM})||!Number.isFinite(states[0].SM)||states[0].SM<0||states[0].SM>1)return null;
  const imageFacts=[];
  for(const key of imageTable.keys()){
   const ref=imageTable.get(key),image=imageTable.lookup(key);if(!(ref instanceof PDFRef)||!(image instanceof PDFRawStream)||!(image.dict.get(N('ColorSpace')) instanceof PDFRef)||image.dict.lookup(N('ColorSpace'))!==colors||s(image.dict.get(N('Filter')))!=='/DCTDecode'||!number(image.dict.get(N('Length')),image.getContents().length)||image.getContents().length<1||image.getContents().length>512*1024)return null;
   imageFacts.push([s(key),s(ref),await hash(image.getContents())]);
  }
  // Raw direct Do sequence, independently rendered named upright raster
  // placements. Reject Form/group/annotation/inline/mask/repeat pathways or
  // an incomplete transform stack. No geometry inferred from image count.
  const raw=tokenize(Array.from(w.decodedBytes,v=>String.fromCharCode(v)).join(''));
  const directWords=new Set(['BT','CS','Do','ET','J','M','Q','S','SCN','T*','TD','TJ','Tc','Tf','Tj','Tm','Tw','W','cm','cs','d','f','g','gs','h','i','j','l','m','n','q','re','s','scn','w']);
  const colorAliases=new Set(['/DeviceRGB','/DeviceGray',...colorTable.keys().map(s)]);
  if(!raw||raw.some((t,i)=>t.kind==='word'&&(!directWords.has(t.word)||['CS','cs'].includes(t.word)&&!colorAliases.has(raw[i-1]?.word)||['SCN','scn'].includes(t.word)&&raw[i-1]?.kind!=='number')))return null;
  const draws=rawImageLocations(raw,w.graphics.images);if(!draws||draws.length<1||draws.length>64)return null;
  const unsupported=new Set(['paintInlineImageXObject','paintImageMaskXObject','paintSolidColorImageMask','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat','paintFormXObjectBegin','paintFormXObjectEnd','beginGroup','endGroup','beginAnnotation','endAnnotation','shadingFill'].map(k=>OPS[k]).filter(Number.isInteger));let depth=0,drawCount=0;
  for(const [i,op] of snap.list.fnArray.entries()){
   const args=snap.list.argsArray[i];if(unsupported.has(op))return null;
   if(op===OPS.save)depth++;if(op===OPS.restore&&--depth<0)return null;
   if(op===OPS.transform&&(!Array.isArray(args)||args.length!==6||!args.every(Number.isFinite)))return null;
   if(op===OPS.paintImageXObject)drawCount++;
  }
  if(depth||drawCount!==draws.length)return null;
  const receipts=[],bounds=rasterBounds(snap.list,OPS,{onRasterPaint:r=>receipts.push(r)}),named=namedUprightRasterPlacements(snap.list,OPS);
  if(bounds.length!==drawCount||named.length!==drawCount||receipts.length!==drawCount||receipts.some((r,i)=>r.malformed!==false||r.expected!==1||r.bound!==1||r.operatorIndex!==named[i].operatorIndex)||named.some((r,i)=>!same(r.anchor,bounds[i])||!Number.isSafeInteger(r.width)||!Number.isSafeInteger(r.height)||r.width<1||r.height<1||r.width>8192||r.height>8192))return null;
  // One PDF point conservative halo at every required scale; it enlarges
  // the protected raster scope, never the selected text scope.
  if(draws.some((r,i)=>{const image=imageTable.lookup(N(r.alias.slice(1))),view=named[i];return !same(r.bounds,bounds[i])||!number(image.dict.get(N('Width')),view.width)||!number(image.dict.get(N('Height')),view.height);}))return null;
  const protectedRaster=bounds.map(q=>[q[0]-1,q[1]-1,q[2]+1,q[3]+1]);if(protectedRaster.some(q=>!box(q)||selected.some(p=>overlap(p,q)))||!live())return null;
  const resourceSHA=await hash(new TextEncoder().encode(JSON.stringify([sourceSha,pageNumber,w.decodedSha,await hash(icc.getContents()),await hash(profile),imageFacts,states[0],draws,bounds])));if(!live())return null;
  return Object.freeze({sourceSha,pageNumber,rasterCount:drawCount,resourceSHA,protectedRaster:Object.freeze(protectedRaster.map(q=>Object.freeze(q))),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
 }catch{return null;}
}

// Independently authored raw-color and opacity reference. This verifies
// the decoded actual visible image, then builds two separate PDF reference
// streams on the same proven clean page. No paint/Save authority is granted.
import {PDFDocument,PDFName,PDFDict,PDFArray,PDFRef,PDFRawStream,decodePDFRawStream,drawImage,degrees} from 'pdf-lib';
import {proveBoundedNativeRoleCarrierPreservation,prepareReviewedAuthoredRoleGraphSession} from './native-original-resource-preservation.mjs';
import {reviewedFixedBytes as bytes,copyReviewedFixedBytes as copy,equalReviewedFixedBytes as exact,reviewedFixedByteLength as length} from './native-reviewed-fixed-bytes.mjs';
const N=PDFName.of,enc=new TextEncoder(),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const finite=v=>Number.isFinite(v)&&Math.abs(v)<16384;
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const sha=s=>typeof s==='string'&&/^[0-9a-f]{64}$/u.test(s);
// Never dispatch a supplied typed-array accessor/method, including before
// checking descriptors. Intrinsic typed-array getters reject proxies and
// detached views; the copy always allocates fresh non-resizable storage.
const typed=Object.getPrototypeOf(Uint8Array.prototype),bufferGet=Object.getOwnPropertyDescriptor(typed,'buffer').get;
const backing=b=>bufferGet.call(b);
const any=(b,p)=>bytes(b)&&Uint8Array.prototype.some.call(b,p);
const own=(v,keys)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(v,k)??{},'value'));
const dense=(v,n)=>Array.isArray(v)&&Object.getPrototypeOf(v)===Array.prototype&&v.length===n&&Reflect.ownKeys(v).length===n+1&&Array.from({length:n},(_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(v,String(i))??{},'value')).every(Boolean);
const keys=['width','height','x','y','drawWidth','drawHeight','ink','alpha'];
const dictKeys=(d,list)=>d instanceof PDFDict&&same(d.keys().map(String).sort(),[...list].sort());
const refs=page=>{const c=page.node.get(N('Contents')),r=c instanceof PDFRef?page.doc.context.lookup(c):c;return r instanceof PDFArray?r.asArray():[c];};
const imageNames=(objects,prefix,n)=>{const used=new Set(objects?.keys().map(String)??[]),names=[];for(let i=0;i<n;i++){const name=Array.from({length:192},(_,j)=>N(prefix+j)).find(k=>!used.has(String(k)));if(!name)return null;used.add(String(name));names.push(name);}return names;};
const draw=(names,tiles)=>'Q\n'+tiles.flatMap((t,i)=>drawImage(names[i],{x:t.x,y:t.y,width:t.drawWidth,height:t.drawHeight,rotate:degrees(0),xSkew:degrees(0),ySkew:degrees(0)})).map(String).join('\n')+'\n';
const values=t=>keys.slice(0,-1).map(k=>t[k]);
const rgba=t=>t.ink.slice(1).match(/../gu).map(v=>parseInt(v,16));
const streamKeys=['/Type','/Subtype','/BitsPerComponent','/Width','/Height','/ColorSpace','/SMask','/Length','/Filter'];
// Witness-local, exact compressed bytes + expected output size only.
// Independently inspect each new PDF's dictionary/refs/matrix first;
// identical authenticated Flate bytes may reuse the already decoded bytes.
// No hash-only, cross-document, foreign-scope or mutable alias authority.
function createAuthoredDecodeMemo(){
 const entries=[];let cost=0,hits=0;const cap=8*1024*1024;
 return {read(input,size){const row=entries.find(r=>r.size===size&&exact(r.compressed,input));if(!row)return null;hits++;return copy(row.decoded);},
  save(input,size,output){if(!bytes(input)||!bytes(output)||length(output)!==size||entries.some(r=>r.size===size&&exact(r.compressed,input)))return;const n=length(input)+length(output);if(n>cap)return;while(entries.length&&(entries.length>=48||cost+n>cap))cost-=entries.shift().cost;entries.push({compressed:copy(input),decoded:copy(output),size,cost:n});cost+=n;},hits:()=>hits};
}
async function decode(stream,size,live,memo){
 let reader,writer,writing;
 const cancel=()=>{if(reader)void reader.cancel().catch(()=>{});if(writer)void writer.abort().catch(()=>{});};
 try{
  if(!(stream instanceof PDFRawStream)||String(stream.dict.get(N('Filter')))!=='/FlateDecode'||!integer(size,1,900000)||!live()||typeof DecompressionStream!=='function')return null;
  const input=stream.getContents();if(!bytes(input)||length(input)<6||length(input)>size+Math.ceil(size/100)+1024)return null;
  const seal=copy(input),inputCurrent=()=>live()&&exact(input,seal)&&exact(stream.getContents(),seal);
  if(!inputCurrent())return null;const prior=memo?.read(seal,size);if(prior)return inputCurrent()?prior:null;
  const codec=new DecompressionStream('deflate');reader=codec.readable.getReader();writer=codec.writable.getWriter();writing=(async()=>{await writer.write(seal);await writer.close();})();void writing.catch(()=>{});
  const output=new Uint8Array(size);let at=0;
  if(!inputCurrent())return null;
  for(;;){const {value,done}=await reader.read();if(!inputCurrent())return null;if(done)break;if(!bytes(value)||at+length(value)>size)return null;Uint8Array.prototype.set.call(output,value,at);at+=length(value);}
  await writing;if(!inputCurrent()||at!==size)return null;memo?.save(seal,size,output);return inputCurrent()?output:null;
 }catch{return null;}finally{cancel();}
}
function images(page){const res=page.node.Resources(),obj=res?.lookup(N('XObject'));return res instanceof PDFDict&&(obj===undefined||obj instanceof PDFDict)?{res,obj}:null;}
function validRefStream(d,r){return r instanceof PDFRef&&d.context.lookup(r) instanceof PDFRawStream;}
function validImage(d,image,t,mask=false){
 const allowed=mask?streamKeys.filter(k=>k!=='/SMask').concat('/Decode'):streamKeys;
 return image instanceof PDFRawStream&&dictKeys(image.dict,allowed)&&String(image.dict.get(N('Type')))==='/XObject'&&String(image.dict.get(N('Subtype')))==='/Image'&&String(image.dict.get(N('BitsPerComponent')))==='8'&&String(image.dict.get(N('Width')))===String(t.width)&&String(image.dict.get(N('Height')))===String(t.height)&&String(image.dict.get(N('ColorSpace')))===(mask?'/DeviceGray':'/DeviceRGB')&&String(image.dict.get(N('Filter')))==='/FlateDecode'&&(!mask||String(image.dict.get(N('Decode')))==='[ 0 1 ]');
}
// For generated tiny native streams, independently recompute exact compressed
// bytes synchronously. Equality proves the complete known decoded payload;
// differing valid compression still uses the independent bounded decoder.
function exactGeneratedFlate(doc,stream,expected){
 try{return stream instanceof PDFRawStream&&dictKeys(stream.dict,['/Filter','/Length'])&&String(stream.dict.get(N('Filter')))==='/FlateDecode'&&Number(String(stream.dict.get(N('Length'))))===stream.getContents().length&&exact(stream.getContents(),doc.context.flateStream(expected).getContents());}catch{return false;}
}
// Actual final native resource readback: every code has its exact original
// approved Unicode and actual occurrence advance, including layout whitespace
// that PDF.js's text layer trims/collapses. No text is inferred from pixels.
async function verifyDirectNativeFont(doc,page,rows,hiddenText,live,memo){
 const fonts=page.node.Resources()?.lookup(N('Font')),states=page.node.Resources()?.lookup(N('ExtGState'));
 if(!(fonts instanceof PDFDict)||!(states instanceof PDFDict)||!Array.isArray(rows)||!rows.length||rows.length>24)return false;
 const numberArray=(x,expected)=>x instanceof PDFArray&&same(x.asArray().map(v=>Number(String(v))),expected);
 const hex=(v,n)=>v.toString(16).toUpperCase().padStart(n,'0'),commands=[];
 for(const [i,row] of rows.entries()){
  const chars=Array.from(row.localized),widths=row.advances,p=row.placement,names=chars.map((_,j)=>'g'+(j+1)),fk=N('LocalReviewedDirectText'+i),ak=N('LocalReviewedDirectAlpha'+i);
  if(!chars.length||chars.length>96||!Array.isArray(widths)||widths.length!==chars.length||!widths.every(v=>integer(v,110,1800))||![p.x,p.y,p.size].every(finite))return false;
  const font=fonts.lookup(fk),state=states.lookup(ak),encoding=font?.lookup(N('Encoding')),procs=font?.lookup(N('CharProcs')),resources=font?.lookup(N('Resources'));
  if(!dictKeys(font,['/Type','/Subtype','/FontBBox','/FontMatrix','/CharProcs','/Encoding','/FirstChar','/LastChar','/Widths','/Resources','/ToUnicode'])||String(font.get(N('Type')))!=='/Font'||String(font.get(N('Subtype')))!=='/Type3'||String(font.get(N('FirstChar')))!=='1'||Number(String(font.get(N('LastChar'))))!==chars.length||!numberArray(font.lookup(N('FontBBox')),[0,-200,1000,900])||!numberArray(font.lookup(N('FontMatrix')),[.001,0,0,.001,0,0])||!numberArray(font.lookup(N('Widths')),widths)||!dictKeys(resources,[])||!dictKeys(state,['/Type','/ca','/CA'])||String(state.get(N('Type')))!=='/ExtGState'||String(state.get(N('ca')))!=='0'||String(state.get(N('CA')))!=='0'||!dictKeys(encoding,['/Type','/Differences'])||String(encoding.get(N('Type')))!=='/Encoding'||!same(encoding.lookup(N('Differences'))?.asArray().map(String),['1',...names.map(n=>'/'+n)])||!dictKeys(procs,names.map(n=>'/'+n)))return false;
  const entries=chars.map((ch,j)=>'<'+hex(j+1,2)+'> <'+hex(ch.codePointAt(0),4)+'>').join('\n'),expected=enc.encode('/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /LocalTranslatedCjk def\n/CMapType 2 def\n1 begincodespacerange\n<01> <60>\nendcodespacerange\n'+chars.length+' beginbfchar\n'+entries+'\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n');
  const cmapStream=font.lookup(N('ToUnicode'));if(!exactGeneratedFlate(doc,cmapStream,expected)){const cmap=await decode(cmapStream,expected.length,live,memo);if(!cmap||!exact(cmap,expected)||!live())return false;}
  const checked=new Map();
  for(const [j,name] of names.entries()){const ref=procs.get(N(name)),key=String(ref),w=widths[j],expected=enc.encode(w+' 0 0 -200 1000 900 d1 150 100 30 500 re f');if(checked.has(key)){if(checked.get(key)!==w)return false;continue;}if(!validRefStream(doc,ref))return false;const stream=doc.context.lookup(ref);if(!exactGeneratedFlate(doc,stream,expected)){const data=await decode(stream,expected.length,live,memo);if(!data||!exact(data,expected)||!live())return false;}checked.set(key,w);}
  if(!live())return false;commands.push('q '+ak+' gs BT '+fk+' '+p.size.toFixed(5)+' Tf 0 Tc 0 Tw 100 Tz 0 Tr 1 0 0 1 '+p.x.toFixed(5)+' '+p.y.toFixed(5)+' Tm <'+chars.map((_,j)=>hex(j+1,2)).join('')+'> Tj ET Q');
 }
 return commands.join('\n')+'\n'===hiddenText&&live();
}
async function verify(cleanDoc,output,tiles,pageNumber,prefix,black,live,memo,hiddenText=null,searchRows=null){
 const doc=await PDFDocument.load(output,{updateMetadata:false,throwOnInvalidObject:true});if(!live()||doc.getPageCount()!==cleanDoc.getPageCount())return null;
 const old=cleanDoc.getPage(pageNumber-1),page=doc.getPage(pageNumber-1),a=images(old),b=images(page),original=refs(old),now=refs(page);
 if(!a||!b||!(b.obj instanceof PDFDict)||page.getRotation().angle!==0||!same(old.getMediaBox(),page.getMediaBox())||now.length!==original.length+(hiddenText===null?2:3)||!same(original.map(String),now.slice(1,hiddenText===null?-1:-2).map(String))||!validRefStream(doc,now[0])||!validRefStream(doc,now.at(-1)))return null;
 const names=imageNames(a.obj,prefix,tiles.length);if(!names||!same(b.obj.keys().map(String).sort(),[...(a.obj?.keys()??[]),...names].map(String).sort()))return null;
 for(const k of a.obj?.keys()??[])if(String(a.obj.get(k))!==String(b.obj.get(k)))return null;
 const prefixBytes=await decode(doc.context.lookup(now[0]),2,live,memo),expectedDraw=enc.encode(draw(names,tiles)),suffix=await decode(doc.context.lookup(now.at(hiddenText===null?-1:-2)),expectedDraw.length,live,memo);
 if(!prefixBytes||!exact(prefixBytes,enc.encode('q\n'))||!suffix||!exact(suffix,expectedDraw)||!live())return null;
 if(hiddenText!==null){const expected=enc.encode(hiddenText),hidden=await decode(doc.context.lookup(now.at(-1)),expected.length,live,memo);if(!hidden||!exact(hidden,expected)||!live()||searchRows!==null&&!await verifyDirectNativeFont(doc,page,searchRows,hiddenText,live,memo))return null;}
 const seen=new Set(),records=[];
 for(const [i,name] of names.entries()){
  const t=tiles[i],ref=b.obj.get(name),image=doc.context.lookup(ref);if(!validRefStream(doc,ref)||!validImage(doc,image,t)||seen.has(String(ref)))return null;
  seen.add(String(ref));const maskRef=image.dict.get(N('SMask')),mask=doc.context.lookup(maskRef);if(!validRefStream(doc,maskRef)||!validImage(doc,mask,t,true)||seen.has(String(maskRef)))return null;
  seen.add(String(maskRef));const rgb=await decode(image,t.width*t.height*3,live,memo),alpha=await decode(mask,t.width*t.height,live,memo),ink=black?[0,0,0]:rgba(t);
  if(!rgb||!alpha||!exact(alpha,t.alpha)||!Uint8Array.prototype.every.call(rgb,(v,j)=>v===ink[j%3])||!live())return null;
  records.push(Object.freeze({imageRef:String(ref),maskRef:String(maskRef),rgbSHA:await hash(rgb),alphaSHA:await hash(alpha),width:t.width,height:t.height,draw:Object.freeze([t.x,t.y,t.drawWidth,t.drawHeight])}));
  if(!live())return null;
 }
 return Object.freeze(records);
}
async function construct(clean,tiles,pageNumber,prefix,black,live){
 const doc=await PDFDocument.load(copy(clean),{updateMetadata:false,throwOnInvalidObject:true});if(!live())return null;
 const page=doc.getPage(pageNumber-1),old=images(page),original=refs(page);if(!old||!original.length||original.length>8||original.some(r=>!validRefStream(doc,r))||new Set(original.map(String)).size!==original.length)return null;
 const names=imageNames(old.obj,prefix,tiles.length);if(!names)return null;
 const res=old.res.clone(doc.context),objects=old.obj?.clone(doc.context)??doc.context.obj({});
 for(const [i,t] of tiles.entries()){
  const rgb=new Uint8Array(t.width*t.height*3),ink=black?[0,0,0]:rgba(t);for(let k=0;k<rgb.length;k+=3)rgb.set(ink,k);
  const mask=doc.context.register(doc.context.flateStream(copy(t.alpha),{Type:'XObject',Subtype:'Image',BitsPerComponent:8,Width:t.width,Height:t.height,ColorSpace:'DeviceGray',Decode:[0,1]}));
  const image=doc.context.register(doc.context.flateStream(rgb,{Type:'XObject',Subtype:'Image',BitsPerComponent:8,Width:t.width,Height:t.height,ColorSpace:'DeviceRGB',SMask:mask}));
  objects.set(names[i],image);
 }
 if(!live())return null;
 res.set(N('XObject'),objects);page.node.set(N('Resources'),res);
 const before=doc.context.register(doc.context.flateStream('q\n')),after=doc.context.register(doc.context.flateStream(draw(names,tiles)));
 page.node.set(N('Contents'),doc.context.obj([before,...original,after]));
 const output=await doc.save({useObjectStreams:false});return live()?output:null;
}
// Only a caller holding independently authenticated source ink/current
// optical glyph alpha can supply a positive witness. Verify the actual
// visible PDF, then derive independent raw reference PDFs from that alpha;
// never sample the actual rendered colors to construct expected pixels.
export async function prepareNativeAuthoredColorWitness({clean,cleanSha,actualVisible,actualVisibleSha,pageNumber,tiles,current,signal,onStage,reuseSourceGraph=false}={}){
 try{
  if(!bytes(clean)||!bytes(actualVisible)||clean===actualVisible||backing(clean)===backing(actualVisible)||length(clean)<14||length(clean)>32*1024*1024||length(actualVisible)<14||length(actualVisible)>32*1024*1024||!sha(cleanSha)||!sha(actualVisibleSha)||cleanSha===actualVisibleSha||!integer(pageNumber,1,24)||!Array.isArray(tiles)||!integer(tiles.length,1,24)||!dense(tiles,tiles.length)||typeof current!=='function'||signal?.aborted)return null;
  const cs=copy(clean),vs=copy(actualVisible),snapshot=[];let pixels=0;
  for(const t of tiles){
   if(!own(t,keys)||!integer(t.width,1,0xffffffff)||!integer(t.height,1,0xffffffff)||!Number.isSafeInteger(t.width*t.height*4)||!Number.isSafeInteger((pixels+=t.width*t.height)*4)||![t.x,t.y,t.drawWidth,t.drawHeight].every(finite)||t.drawWidth!==t.width/4||t.drawHeight!==t.height/4||typeof t.ink!=='string'||!/^#[0-9a-f]{6}$/u.test(t.ink)||!bytes(t.alpha)||length(t.alpha)!==t.width*t.height||!any(t.alpha,v=>v>0))return null;
   snapshot.push({...t,alpha:copy(t.alpha),ref:t,alphaRef:t.alpha});
  }
  let valid=true;const live=()=>{if(!valid)return false;try{return valid=!signal?.aborted&&current()===true&&exact(clean,cs)&&exact(actualVisible,vs)&&dense(tiles,snapshot.length)&&snapshot.every((t,i)=>tiles[i]===t.ref&&own(t.ref,keys)&&t.ref.alpha===t.alphaRef&&same(values(t.ref),values(t))&&exact(t.alphaRef,t.alpha));}catch{return valid=false;}};
  if(!live()||await hash(cs)!==cleanSha||await hash(vs)!==actualVisibleSha||!live())return null;
  const stage=s=>{try{onStage?.(s);}catch{}return live();};
  const original=await PDFDocument.load(cs,{updateMetadata:false,throwOnInvalidObject:true});if(!live()||pageNumber>original.getPageCount()||original.getPageCount()>24)return null;
  const page=original.getPage(pageNumber-1),box=page.getMediaBox();if(page.getRotation().angle!==0||snapshot.some(t=>t.x<box.x||t.y<box.y||t.x+t.drawWidth>box.x+box.width||t.y+t.drawHeight>box.y+box.height))return null;
  if(!stage('authored-actual-decode'))return null;
  const memo=createAuthoredDecodeMemo(),actual=await verify(original,vs,snapshot,pageNumber,'LocalRoleImage',false,live,memo);
  if(!actual||!stage('authored-actual-graph'))return null;
  const graphSession=reuseSourceGraph===true?await prepareReviewedAuthoredRoleGraphSession({clean:cs,cleanSha,selectedPage:pageNumber,current:live}):null;if(!live())return null;
  const graphProof=candidate=>graphSession?graphSession.prove(candidate):proveBoundedNativeRoleCarrierPreservation({clean:cs,cleanSha,candidate,selectedPage:pageNumber,current:live});
  const actualGraph=await graphProof(vs);
  if(!actualGraph||actualGraph.candidateSHA!==actualVisibleSha||!stage('authored-actual-graph-current'))return null;
  if(!stage('authored-reference-construction'))return null;
  const expected=await construct(cs,snapshot,pageNumber,'AuthoredWitnessColor',false,live),mask=await construct(cs,snapshot,pageNumber,'AuthoredWitnessMask',true,live);
  if(!bytes(expected)||!bytes(mask)||length(expected)>32*1024*1024||length(mask)>32*1024*1024||length(cs)+length(vs)+length(expected)+length(mask)>96*1024*1024||backing(expected)===backing(mask)||backing(expected)===backing(vs)||backing(mask)===backing(vs)||!live())return null;
  if(!stage('authored-reference-decode'))return null;
  const expectedProof=await verify(original,expected,snapshot,pageNumber,'AuthoredWitnessColor',false,live,memo),maskProof=await verify(original,mask,snapshot,pageNumber,'AuthoredWitnessMask',true,live,memo);
  if(!expectedProof||!maskProof||!expectedProof.every((p,i)=>p.rgbSHA===actual[i].rgbSHA&&p.alphaSHA===actual[i].alphaSHA&&maskProof[i].alphaSHA===p.alphaSHA&&same(p.draw,actual[i].draw)&&same(maskProof[i].draw,p.draw))||!live())return null;
  if(!stage('authored-reference-graph'))return null;
  const expectedGraph=await graphProof(expected),maskGraph=await graphProof(mask);
  if(!expectedGraph||!maskGraph||expectedGraph.candidateSHA===actualVisibleSha||maskGraph.candidateSHA===actualVisibleSha||expectedGraph.candidateSHA===maskGraph.candidateSHA||!stage('authored-reference-current'))return null;
  const sealedExpected=copy(expected),sealedMask=copy(mask);let outputCurrent=true;
  const currentOutput=()=>{if(!outputCurrent)return false;try{return outputCurrent=live()&&exact(expected,sealedExpected)&&exact(mask,sealedMask);}catch{return outputCurrent=false;}};
  return currentOutput()?Object.freeze({expected,mask,expectedSha:expectedGraph.candidateSHA,maskSha:maskGraph.candidateSHA,actualSha:actualVisibleSha,actual,expectedProof,maskProof,exactDecodeReuseCount:memo.hits(),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held',current:currentOutput}):null;
 }catch{return null;}
}

// Independent raw readback of a single final PDF. No reference PDF construction.
export async function verifyReviewedDirectSaveImages({clean,output,tiles,pageNumber,hiddenText,searchRows=null,current}={}){
 try{if(!bytes(clean)||!bytes(output)||!Array.isArray(tiles)||!tiles.length||tiles.length>24||typeof hiddenText!=='string'||!hiddenText.length||hiddenText.length>65536||typeof current!=='function')return null;
 const cs=copy(clean),vs=copy(output),snapshot=tiles.map(t=>({...t,alpha:copy(t.alpha)})),native=searchRows===null?null:searchRows.map(r=>({localized:r.localized,advances:r.advances?.slice(),placement:{...r.placement}})),nativeStamp=JSON.stringify(native);let valid=true;const live=()=>{try{return valid=valid&&exact(clean,cs)&&exact(output,vs)&&(searchRows===null||JSON.stringify(searchRows.map(r=>({localized:r.localized,advances:r.advances,placement:r.placement})))===nativeStamp)&&current()===true&&exact(clean,cs)&&exact(output,vs)&&(searchRows===null||JSON.stringify(searchRows.map(r=>({localized:r.localized,advances:r.advances,placement:r.placement})))===nativeStamp);}catch{return valid=false;}};if(!live())return null;
 const original=await PDFDocument.load(cs,{updateMetadata:false,throwOnInvalidObject:true});if(!live()||pageNumber<1||pageNumber>original.getPageCount())return null;
 return await verify(original,vs,snapshot,pageNumber,'LocalRoleImage',false,live,createAuthoredDecodeMemo(),hiddenText,native);
 }catch{return null;}
}

// One tiny PDF carries only independently captured glyph tiles, never any
// original page contents, images, fonts, metadata, or graph. The three
// pages share the exact viewport: first actual color, independent color,
// independent black alpha mask. Actual renderer readback is mandatory.
export async function prepareReviewedDirectGlyphLayerPdf({actualTiles,independentTiles,view,backgrounds=[],current=()=>false,signal,onRefusal,isolatedRows=false}={}){
 let phase="input";const held=()=>{try{onRefusal?.(phase);}catch{}return null;};
 try{
  if(!Array.isArray(view)||view.length!==4||!view.every(finite)||view[0]>=view[2]||view[1]>=view[3]||!Array.isArray(actualTiles)||!Array.isArray(independentTiles)||!integer(actualTiles.length,1,24)||!dense(actualTiles,actualTiles.length)||!dense(independentTiles,actualTiles.length)||typeof current!=='function')return held();
  phase="background";const v=view.slice(),seen=new Set();let total=0;
  if(!Array.isArray(backgrounds)||backgrounds.length>24||!dense(backgrounds,backgrounds.length))return held();
  const bgSource=backgrounds.slice(),bgStamp=JSON.stringify(backgrounds),bg=[];
  for(const r of bgSource){if(!own(r,['box','ink'])||!dense(r.box,4)||!r.box.every(finite)||r.box[0]>=r.box[2]||r.box[1]>=r.box[3]||r.box[0]<v[0]||r.box[1]<v[1]||r.box[2]>v[2]||r.box[3]>v[3]||!/^#[0-9a-f]{6}$/u.test(r.ink)||r.ink==='#ffffff')return held();const q={box:r.box.slice(),ink:r.ink};if(!bg.some(x=>same(x,q)))bg.push(q);}
  if(bg.some((r,i)=>bg.some((q,j)=>i!==j&&Math.min(r.box[2],q.box[2])>Math.max(r.box[0],q.box[0])&&Math.min(r.box[3],q.box[3])>Math.max(r.box[1],q.box[1]))))return held();
  if(typeof isolatedRows!=='boolean'||isolatedRows&&bg.length)return held();
  // Independent blank background content, same exact PDF raster engine
  // as actual color and final export; no original image/path is copied.
  const bgDraw=bg.map(r=>{const c=r.ink.slice(1).match(/../gu).map(x=>parseInt(x,16)/255),[l,b,right,top]=r.box;return 'q '+c.join(' ')+' rg '+[l,b,right-l,top-b].join(' ')+' re f Q\n';}).join('');
  phase="tile";
  // The existing actual 4× painter accepts exact page-bound dimensions
  // with a 300k sample area. A long row is not invalid merely because
  // the old witness carried an unrelated 2000/400 axis cap.
  const maxWidth=Math.floor((v[2]-v[0])*4),maxHeight=Math.floor((v[3]-v[1])*4),reject=reason=>{phase='tile-'+reason;throw Error('glyph-layer-tile');};
  const capture=t=>{
   if(!own(t,keys))reject('shape');
   if(!integer(t.width,1,maxWidth)||!integer(t.height,1,maxHeight))reject('axis');
   const size=t.width*t.height;if(!Number.isSafeInteger(size*4))reject('area');if(!Number.isSafeInteger((total+=size)*4))reject('aggregate');
   if(![t.x,t.y,t.drawWidth,t.drawHeight].every(finite)||t.drawWidth!==t.width/4||t.drawHeight!==t.height/4||t.x<v[0]||t.y<v[1]||t.x+t.drawWidth>v[2]||t.y+t.drawHeight>v[3])reject('geometry');
   if(typeof t.ink!=='string'||!/^#[a-f0-9]{6}$/u.test(t.ink))reject('ink');
   if(!bytes(t.alpha)||length(t.alpha)!==size||!any(t.alpha,n=>n>0)||seen.has(backing(t.alpha)))reject('alpha');
   seen.add(backing(t.alpha));return {...t,ref:t,alphaRef:t.alpha,alpha:copy(t.alpha)};
  };
  const a=actualTiles.map(capture),b=independentTiles.map(capture);phase="independent-alpha";if(a.some((t,i)=>!same(values(t),values(b[i]))||!exact(t.alpha,b[i].alpha)))return held();
  let valid=true;const fixed=()=>valid&&!signal?.aborted&&same(view,v)&&dense(backgrounds,bgSource.length)&&bgSource.every((r,i)=>backgrounds[i]===r)&&JSON.stringify(backgrounds)===bgStamp&&dense(actualTiles,a.length)&&dense(independentTiles,b.length)&&[a,b].every((rows,j)=>rows.every((t,i)=>(j?independentTiles:actualTiles)[i]===t.ref&&own(t.ref,keys)&&t.ref.alpha===t.alphaRef&&same(values(t.ref),values(t))&&exact(t.alphaRef,t.alpha)));
  const live=()=>{try{return valid=fixed()&&current()===true&&fixed();}catch{return valid=false;}};
  phase="current";if(!live())return held();phase="create";const doc=await PDFDocument.create();phase="current";if(!live())return held();
  const rgbOf=(t,black)=>{const rgb=new Uint8Array(t.alpha.length*3);if(black)return rgb;rgb.set(rgba(t));for(let n=3;n<rgb.length;){const k=Math.min(n,rgb.length-n);rgb.copyWithin(n,0,k);n+=k;}return rgb;};
  // Two independent current glyph draws have already proved exact alpha
  // and geometry equality. Compress each distinct target-only plane once;
  // still mint separate references and independently read the actual raw
  // streams after reopening. No source or candidate PDF is shared.
  const encoded=a.map(t=>{
   const deflate=data=>copy(doc.context.flateStream(data).getContents()),alpha=deflate(t.alpha),ink=deflate(rgbOf(t,false)),black=t.ink==='#000000'?ink:deflate(rgbOf(t,true));
   return {alpha,ink,black};
  });
  if(!live())return held();
  const compressedStream=(payload,dict)=>PDFRawStream.of(doc.context.obj({...dict,Filter:'FlateDecode'}),copy(payload));
  phase="write";const pageTiles=bg.length?[a,b,b,[]]:isolatedRows?[a,b,b,...b.map(t=>[t])]:[a,b,b];const blank=index=>bg.length>0&&index===3,encodedAt=(index,i)=>encoded[isolatedRows&&index>=3?index-3:i];for(const [index,tiles] of pageTiles.entries()){
   const page=doc.addPage([v[2]-v[0],v[3]-v[1]]);page.setMediaBox(v[0],v[1],v[2]-v[0],v[3]-v[1]);const objects=doc.context.obj({}),names=tiles.map((_,i)=>N('GlyphLayer'+i));
   for(const [i,t] of tiles.entries()){
    const e=encodedAt(index,i),mask=doc.context.register(compressedStream(e.alpha,{Type:'XObject',Subtype:'Image',BitsPerComponent:8,Width:t.width,Height:t.height,ColorSpace:'DeviceGray',Decode:[0,1]}));
    const image=doc.context.register(compressedStream(index===2?e.black:e.ink,{Type:'XObject',Subtype:'Image',BitsPerComponent:8,Width:t.width,Height:t.height,ColorSpace:'DeviceRGB',SMask:mask}));objects.set(names[i],image);
   }
   page.node.set(N('Resources'),doc.context.obj({XObject:objects}));page.node.set(N('Contents'),doc.context.register(doc.context.flateStream((index===2?'':bgDraw)+(blank(index)?'':'q\n'+draw(names,tiles)))));if(!live())return held();
  }
  phase="output";const output=await doc.save({useObjectStreams:false});if(!live()||!bytes(output)||length(output)>8*1024*1024)return held();
  phase="reopen";const sealed=copy(output),reopened=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true});if(!live()||reopened.getPageCount()!==pageTiles.length)return held();
  const memo=createAuthoredDecodeMemo(),seenRefs=new Set();
  // Only exact locally generated compressed bytes reach the synchronous
  // bounded-by-our-own-input decoder. Each actual reopened stream still has
  // its own ref/dictionary and raw comparison. Memo shares decoded bytes
  // only when the full compressed input and decoded length are identical.
  const rawEqual=(stream,compressed,expected)=>{
   const actual=stream.getContents();if(!exact(actual,compressed)||Number(String(stream.dict.get(N('Length'))))!==length(actual))return false;
   let raw=memo.read(actual,length(expected));
   if(!raw){raw=decodePDFRawStream(stream).decode();if(!bytes(raw)||length(raw)!==length(expected)||!exact(raw,expected))return false;memo.save(actual,length(expected),raw);}
   return exact(raw,expected);
  };
  for(const [index,tiles] of pageTiles.entries()){
   phase="page-shape";const page=reopened.getPage(index),box=page.getMediaBox(),res=page.node.Resources(),objects=res?.lookup(N('XObject')),names=tiles.map((_,i)=>N('GlyphLayer'+i)),content=refs(page);
   if(!same([box.x,box.y,box.x+box.width,box.y+box.height],v)||page.getRotation().angle!==0||!(objects instanceof PDFDict)||!same(objects.keys().map(String).sort(),names.map(String).sort())||content.length!==1||!validRefStream(reopened,content[0])||!exactGeneratedFlate(reopened,reopened.context.lookup(content[0]),enc.encode((index===2?'':bgDraw)+(blank(index)?'':'q\n'+draw(names,tiles)))))return held();
   for(const [i,t] of tiles.entries()){
    phase="image-raw";const ref=objects.get(names[i]),image=reopened.context.lookup(ref),maskRef=image?.dict.get(N('SMask')),mask=reopened.context.lookup(maskRef);
    const e=encodedAt(index,i);
    if(!validRefStream(reopened,ref)||!validRefStream(reopened,maskRef)||ref===maskRef||seenRefs.has(ref)||seenRefs.has(maskRef)||!validImage(reopened,image,t)||!validImage(reopened,mask,t,true)||!rawEqual(image,index===2?e.black:e.ink,rgbOf(t,index===2))||!rawEqual(mask,e.alpha,t.alpha))return held();
    seenRefs.add(ref);seenRefs.add(maskRef);
   }if(!live())return held();
  }
  phase="terminal";const outputCurrent=()=>live()&&exact(output,sealed);return outputCurrent()?Object.freeze({bytes:output,current:outputCurrent,sourceOnly:true,paintAuthority:false,saveAuthority:false}):held();
 }catch{return held();}
}

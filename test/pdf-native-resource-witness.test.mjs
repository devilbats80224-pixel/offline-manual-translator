import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {readNativePageResourceWitness,attestHorizontalFont,deriveNativeUnderlineWitness,preservedForeignFontSlotsClear} from '../src/pdf-native-resource-witness.mjs';
const N=PDFName.of,sha=x=>createHash('sha256').update(x).digest('hex');
const raw='BT /Courier 12 Tf 1 0 0 1 20 80 Tm (ZX4180) Tj ET\n20 78 30 .5 re f\nBT /Courier 12 Tf 1 0 0 1 50 80 Tm ( NEXT) Tj ET\n';
async function inputs(add=''){
 const doc=await PDFDocument.create(),p=doc.addPage([200,140]),f=await doc.embedFont(StandardFonts.Courier);
 p.node.setFontDictionary(N('Courier'),f.ref);
 const text=raw+add,ref=doc.context.register(doc.context.flateStream(text));p.node.addContentStream(ref);
 return {document:await PDFDocument.load(await doc.save({useObjectStreams:false})),pageNumber:1,expectedDecodedSha:sha(text),ref,f,text};
}
test('known supported direct font and encoded page stream produce bounded read witness',async()=>{
 const x=await inputs(), r=await readNativePageResourceWitness(x);
 assert.equal(r?.streamRef,String(x.ref));assert.equal(sha(r?.decodedBytes),x.expectedDecodedSha);
 assert.ok(attestHorizontalFont(r.fonts,'/Courier',{name:'Courier',fontMatrix:[.001,0,0,.001,0,0],vertical:false,isType3Font:false}));
 assert.equal(attestHorizontalFont(r.fonts,'/Courier',{name:'Courier',fontMatrix:[.001,0,0,.001,0,0],vertical:true,isType3Font:false}),null);
 assert.equal(await readNativePageResourceWitness({...x,expectedDecodedSha:'0'.repeat(64)}),null);
});
test('font resources and excluded effects remain fail closed',async()=>{
 const x=await inputs(),f=x.document.context.lookup(x.f.ref);
 f.set(N('Subtype'),N('Type3'));
 assert.equal(await readNativePageResourceWitness(x),null);
 const y=await inputs();const p=y.document.getPage(0);
 p.node.setExtGState(N('Opaque'), y.document.context.register(y.document.context.obj({Type:'ExtGState',OPM:1,OP:false,op:false,SA:false,SM:0,ca:.5})));
 const z=y.document.context.lookup(y.ref);
 const withState=y.text.replace('BT ','BT /Opaque gs ');
 y.document.context.assign(y.ref,y.document.context.flateStream(withState));
 assert.equal(await readNativePageResourceWitness({...y,expectedDecodedSha:sha(withState)}),null);
 assert.ok(z);
});
test('dictionary role supports omitted ExtGState Type but still rejects any untyped effects',async()=>{
 const x=await inputs();
 const text=x.text.replace('BT ','/Neutral gs BT ');
 x.document.context.assign(x.ref,x.document.context.flateStream(text));
 const p=x.document.getPage(0);
 const props={OPM:1,OP:false,op:false,SA:false,SM:1};
 const state=x.document.context.obj(props);
 p.node.Resources().set(N('ExtGState'),x.document.context.obj({Neutral:x.document.context.register(state)}));
 const request={...x,expectedDecodedSha:sha(text)};
 assert.deepEqual((await readNativePageResourceWitness(request))?.graphics.extStates['/Neutral'],
  {...props,Type:'ExtGState'});
 for(const [key,value] of [['Type',N('Font')],['ca',x.document.context.obj(.5)],['OP',x.document.context.obj(true)],['OPM',x.document.context.obj(0)]]){
  state.set(N(key),value);
  assert.equal(await readNativePageResourceWitness(request),null,key);
  if(Object.hasOwn(props,key))state.set(N(key),x.document.context.obj(props[key]));
  else state.delete(N(key));
 }
 state.delete(N('op'));
 assert.equal(await readNativePageResourceWitness(request),null,'all rendering fields remain mandatory');
});

function group(text=raw){return {streamRef:'8 0 R',receipt:{sha256:sha(text),spans:[{offset:text.indexOf('(ZX4180) Tj'),length:'(ZX4180) Tj'.length}],sourceRect:[19,77,140,96]},native:[{operatorOrdinal:0,glyphText:'ZX4180'}]};}
function vector(extra=[]){return {
 marks:[{box:[20,78,50,78.5],ink:'#0070c0',pathIndex:15,boundSku:{pathIndex:15,baseY:80,code:'ZX4180'}},...extra],
 nativeShows:[{ordinal:0,operatorIndex:13,text:'ZX4180'}],
};}
test('vector proof ties exact raw fill to complete owned earlier SKU glyph and renderer path',async()=>{
 const r=await deriveNativeUnderlineWitness({decodedBytes:Buffer.from(raw),provenance:group(),...vector()});
 assert.equal(r?.nativeUnderline.uniqueNativePath,true);
 assert.equal(raw.slice(r.underline.offset,r.underline.offset+r.underline.length),'20 78 30 .5 re f');
 assert.deepEqual(r.underline.bounds,[20,78,50,78.5]);
});
test('duplicate raw vectors, renderer paths, or another owner cannot be guessed',async()=>{
 const twin=raw+'20 78 30 .5 re f\n';
 assert.equal(await deriveNativeUnderlineWitness({decodedBytes:Buffer.from(twin),provenance:group(twin),...vector()}),null);
 assert.equal(await deriveNativeUnderlineWitness({decodedBytes:Buffer.from(raw),provenance:group(),...vector(vector().marks)}),null);
 const other=group();other.native[0].glyphText='WRONG';
 assert.equal(await deriveNativeUnderlineWitness({decodedBytes:Buffer.from(raw),provenance:other,...vector()}),null);
});

test('one declared trailing PDF line ending may be removed but not repeated or binary junk, or bad checksums',async()=>{
 const x=await inputs();
 const encoded=x.document.context.lookup(x.ref).getContents();
 for(const [label,tail,valid] of [['LF',[10],true],['CRLF',[13,10],true],['CR',[13],true],
  ['two line endings',[10,10],false],['embedded non-EOL',[0,10],false],['binary',[255],false]]){
  const stream=x.document.context.stream(Uint8Array.from([...encoded,...tail]),{Filter:'FlateDecode',Length:encoded.length+tail.length});
  x.document.context.assign(x.ref,stream);
  assert.equal(Boolean(await readNativePageResourceWitness(x)),valid,label);
 }
 const damaged=encoded.slice();damaged[damaged.length-1]^=1;
 x.document.context.assign(x.ref,x.document.context.stream(Uint8Array.from([...damaged,10]),{Filter:'FlateDecode',Length:damaged.length+1}));
 assert.equal(await readNativePageResourceWitness(x),null,'the bounded retrial must validate the zlib checksum');
 const badLength=x.document.context.stream(Uint8Array.from([...encoded,10]),{Filter:'FlateDecode'});
 badLength.dict.set(N('Length'),x.document.context.obj(encoded.length));
 x.document.context.assign(x.ref,badLength);
 assert.equal(await readNativePageResourceWitness(x),null,'declared length must cover the actual original bytes');
});

test('ordinary over-budget decoded content is rejected without accepting a partial read',async()=>{
 const x=await inputs();
 const text=' '.repeat(65_537);
 x.document.context.assign(x.ref,x.document.context.flateStream(text));
 assert.equal(await readNativePageResourceWitness({...x,expectedDecodedSha:sha(text)}),null);
});

test('real synthetic renderer only binds the exact blue underline to the preceding native owned SKU show',async()=>{
 const {getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {fileURLToPath}=await import('node:url');
 const {pdfVectorMarks}=await import('../src/pdf-style.mjs');
 const document=await PDFDocument.create(),p=document.addPage([200,140]),f=await document.embedFont(StandardFonts.Courier);
 p.node.setFontDictionary(N('Courier'),f.ref);
 const id='ZX4180',x=20,y=80,r=x+f.widthOfTextAtSize(id,12);
 const text='BT /Courier 1 Tf 0 .439 .753 rg 12 0 0 12 '+x+' '+y+' Tm ('+id+') Tj ET\n'+x+' 78 '+(r-x)+' .5 re f\nBT 0 0 0 rg 0 Tc 12 0 0 12 '+r+' '+y+' Tm (NEIGHBOR) Tj ET\n';
 const ref=document.context.register(document.context.flateStream(text));p.node.addContentStream(ref);
 const bytes=await document.save({useObjectStreams:false}),loaded=await PDFDocument.load(bytes);
 const rsrc=await readNativePageResourceWitness({document:loaded,pageNumber:1,expectedDecodedSha:sha(text)});assert.ok(rsrc);
 const q=getDocument({data:bytes.slice(),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
 try{
  const nativePage=await(await q.promise).getPage(1),list=await nativePage.getOperatorList(),marks=pdfVectorMarks(list,OPS);
  const shows=list.fnArray.flatMap((op,i)=>op===OPS.showText?[{operatorIndex:i,text:list.argsArray[i][0].map(g=>g.unicode??'').join('')}]:[]);
  const nativeShows=shows.map((v,ordinal)=>({...v,ordinal}));
  const provenance=group(text);provenance.streamRef=String(ref);
  const u=await deriveNativeUnderlineWitness({decodedBytes:rsrc.decodedBytes,provenance,marks,nativeShows});
  assert.ok(u?.nativeUnderline.uniqueNativePath);
  assert.equal(text.slice(u.underline.offset,u.underline.offset+u.underline.length),
   x+' 78 '+(r-x)+' .5 re f');
  assert.equal(await deriveNativeUnderlineWitness({decodedBytes:rsrc.decodedBytes,provenance,marks,nativeShows:nativeShows.slice(1)}),null);
 }finally{await q.destroy();}
});

test('opt-in ordered witness pins exact bytes and owners, and rejects cross-stream or shared operations',async()=>{
 const d=await PDFDocument.create(),p=d.addPage([200,140]),f=await d.embedFont(StandardFonts.Courier);
 d.addPage([200,140]);
 p.node.setFontDictionary(N('Courier'),f.ref);
 const chunks=['BT /Courier 12 Tf 1 0 0 1 20 80 Tm ','(TEST) Tj ET\n'];
 const refs=chunks.map(text=>d.context.register(d.context.flateStream(text)));
 p.node.set(N('Contents'),d.context.obj(refs));
 const loaded=await PDFDocument.load(await d.save({useObjectStreams:false})),[reopened,another]=loaded.getPages();
 const args={document:loaded,pageNumber:1,expectedDecodedSha:sha(chunks.join('')),ordered:true};
 const result=await readNativePageResourceWitness(args);
 assert.deepEqual(result?.streams,refs.map((ref,i)=>({ref:String(ref),offset:i?chunks[0].length:0,length:chunks[i].length,decodedSha:sha(chunks[i])})));
 assert.deepEqual(result?.ownerOf(chunks[0].length,'(TEST) Tj'.length),{ref:String(refs[1]),offset:0,length:'(TEST) Tj'.length,decodedSha:sha(chunks[1])});
 assert.equal(result?.ownerOf(chunks[0].length-1,2),null);
 assert.equal(await readNativePageResourceWitness({...args,ordered:false}),null,'legacy single-stream pipeline must not receive a multi-stream result');
 reopened.node.set(N('Contents'),loaded.context.obj(refs.toReversed()));
 assert.equal(await readNativePageResourceWitness(args),null,'changing order invalidates the aggregate digest');
 reopened.node.set(N('Contents'),loaded.context.obj([refs[0],refs[0],refs[1]]));
 assert.equal(await readNativePageResourceWitness({...args,expectedDecodedSha:undefined}),null,'duplicate references are not unique ownership');
 reopened.node.set(N('Contents'),loaded.context.obj(refs));
 another.node.set(N('Contents'),refs[1]);
 assert.equal(await readNativePageResourceWitness(args),null,'operator content shared with a neighbor page is not owned');
});

test('graph-bound absent-encoding embedded foreign font preserves exact original slots but can never be selected',async()=>{
 const x=await inputs('/Foreign 10 Tf BT 1 0 0 1 20 35 Tm (x) Tj ET\n'),ctx=x.document.context,p=x.document.getPage(0);
 const fontFile=ctx.register(ctx.flateStream(new Uint8Array([1,2,3,4]))),descriptor=ctx.obj({Type:'FontDescriptor',FontName:'ForeignFont',Flags:4,FontFile2:fontFile}),dref=ctx.register(descriptor),font=ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'ForeignFont',FontDescriptor:dref}),ref=ctx.register(font);
 p.node.setFontDictionary(N('Foreign'),ref);
 const params={...x,ordered:true,scopedOriginalSha:'a'.repeat(64),adaptiveDecorationResources:true};
 assert.equal(await readNativePageResourceWitness({...params,adaptiveDecorationResources:false}),null);
 const proof=await readNativePageResourceWitness(params);assert.ok(proof?.adaptiveDecorationResourceClosure);assert.equal(proof.fonts['/Foreign']?.preservedForeignEncodingAbsent,true);
 assert.equal(proof.preservedForeignFontSlots.length,1);assert.equal(proof.preservedForeignFontSlots[0].ordinal,2);
 const {tokenize,quotedShowOps}=await import('../src/pdf-native-row-span-pilot.mjs'),slots=quotedShowOps(tokenize(x.text));
 assert.equal(preservedForeignFontSlotsClear(proof,slots,[0,1]),true);
 assert.equal(preservedForeignFontSlotsClear(proof,slots,[2]),false);
 assert.equal(preservedForeignFontSlotsClear(proof,slots.map((q,i)=>i===2?{...q,to:q.to+1}:q),[0]),false);
 assert.equal(attestHorizontalFont(proof.fonts,'/Foreign',{name:'ForeignFont',fontMatrix:[.001,0,0,.001,0,0],vertical:false,isType3Font:false}),null);
 assert.ok(attestHorizontalFont(proof.fonts,'/Courier',{name:'Courier',fontMatrix:[.001,0,0,.001,0,0],vertical:false,isType3Font:false}));
 for(const text of [x.text.replace('/Foreign 10 Tf BT','/Foreign 0 Tf BT'),x.text.replace('/Foreign 10 Tf BT','/Foreign -1 Tf BT'),x.text.replace('/Foreign 10 Tf BT','/Foreign 10 Tf'),x.text.replace('/Foreign 10 Tf BT','/Unknown 10 Tf BT')]){
  ctx.assign(x.ref,ctx.flateStream(text));assert.equal(await readNativePageResourceWitness({...params,expectedDecodedSha:sha(text)}),null);
 }
 ctx.assign(x.ref,ctx.flateStream(x.text));
 for(const bad of [undefined,0,32,36,4.5]){if(bad===undefined)descriptor.delete(N('Flags'));else descriptor.set(N('Flags'),ctx.obj(bad));assert.equal(await readNativePageResourceWitness(params),null);}
 descriptor.set(N('Flags'),ctx.obj(4));
 descriptor.delete(N('FontFile2'));assert.equal(await readNativePageResourceWitness(params),null);descriptor.set(N('FontFile2'),fontFile);
 font.set(N('Encoding'),ctx.obj({Type:'Encoding',Differences:[0,'A']}));assert.equal(await readNativePageResourceWitness(params),null);
});

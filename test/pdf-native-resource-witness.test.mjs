import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {readNativePageResourceWitness,attestHorizontalFont,deriveNativeUnderlineWitness} from '../src/pdf-native-resource-witness.mjs';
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

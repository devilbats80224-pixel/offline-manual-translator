import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from "node:url";
import {planVerifiedNativeRowOmission} from '../src/pdf-native-row-span-pilot.mjs';
const hash=s=>createHash('sha256').update(s,'latin1').digest('hex');
const raw='BT /Courier 12 Tf 0.1 Tc 0.3 Tw 95 Tz 1 0 0 1 30 90 Tm [(AB) -10 ( CD)] TJ (CONTROL) Tj ET\n% (fake) Tj\nBT /Courier 12 Tf 1 0 0 1 30 72 Tm (EF) Tj (NEXT) Tj ET\n';
const show=['[(AB) -10 ( CD)] TJ','(EF) Tj'];
const ref='9 0 R', row=[24,65,88,105];
const state={font:'/Courier',fontSize:12,charSpacing:.1,wordSpacing:.3,hScale:95,horizontal:true,fontMatrix:.001};
const g=(w=600,space=false)=>({width:w,isSpace:space});
const glyph=[[g(),g(),-10,g(600,true),g(),g()],[g(),g()]];
function fixture(stream=raw){
 const spans=show.map((text,i)=>({offset:stream.indexOf(text),length:text.length,showKind:i?'Tj':'TJ',operandSha:hash(text),bounds:i?[30,70,44.4,82]:[30,88,66.4,100]}));
 const native=spans.map((s,i)=>({...s,streamRef:ref,mode:0,textState:state,glyphs:glyph[i]}));
 return {decodedBytes:Buffer.from(stream,'latin1'),streamRef:ref,
  receipt:{streamRef:ref,sha256:hash(stream),sourceRect:row,spans},
  native, nearby:[{bounds:[104,88,160,101]}]};
}
test('authentic-shaped independent witness turns only owned raw shows into equal advances',async()=>{
 const input=fixture(),result=await planVerifiedNativeRowOmission(input);
 assert.ok(result);
 assert.match(result, /\[-3076\.666666667\] TJ \(CONTROL\) Tj/u);
 assert.match(result, /\[-1216\.666666667\] TJ \(NEXT\) Tj/u);
 assert.ok(result.includes('% (fake) Tj'));assert.equal(Buffer.from(raw).equals(input.decodedBytes),true);
});
test('changed stream/ref, stale receipt, duplicate operators, close conflicting geometry all fail closed',async()=>{
 const a=fixture();
 assert.equal(await planVerifiedNativeRowOmission({...a,decodedBytes:Buffer.from(raw.replace('(NEXT)','(ACME)'))}),null);
 assert.equal(await planVerifiedNativeRowOmission({...a,streamRef:'10 0 R'}),null);
 assert.equal(await planVerifiedNativeRowOmission({...a,native:[...a.native,a.native[0]]}),null);
 assert.equal(await planVerifiedNativeRowOmission({...a,native:a.native.map(x=>({...x,operandSha:'0'.repeat(64)}))}),null);
 assert.equal(await planVerifiedNativeRowOmission({...a,nearby:[{bounds:[44,89,56,98]}]}),null);
});
test('unknown fonts/matrix, text modes, ambiguous scope and inline raw tokens are not admitted',async()=>{
 const a=fixture();
 assert.equal(await planVerifiedNativeRowOmission({...a,native:a.native.map(x=>({...x,mode:3}))}),null);
 assert.equal(await planVerifiedNativeRowOmission({...a,native:a.native.map(x=>({...x,textState:{...state,fontMatrix:.002}}))}),null);
 assert.equal(await planVerifiedNativeRowOmission({...a,native:a.native.map(x=>({...x,textState:{...state,font:'/Helvetica'}}))}),null);
 assert.equal(await planVerifiedNativeRowOmission(fixture(raw.replace('95 Tz','95 Tz 2 Tr'))),null);
 assert.equal(await planVerifiedNativeRowOmission(fixture('BI /W 1 ID ignored EI\n'+raw)),null);
});

test('async validation uses sealed source and proof, never mutated caller data',async()=>{
 const a=fixture(),wait=planVerifiedNativeRowOmission(a);
 a.decodedBytes.fill(0);a.receipt.spans[0].offset=1;a.native[1].glyphs[0].width=1;
 assert.match(await wait, /\[-1216\.666666667\] TJ/u);
});

test('real PDF.js reopen keeps both downstream words and their painted pixels at three scales',async()=>{
 const {PDFDocument,PDFName,StandardFonts}=await import('pdf-lib');
 const {getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {createCanvas}=await import('@napi-rs/canvas');
 const source=await PDFDocument.create(),page=source.addPage([240,140]),f=await source.embedFont(StandardFonts.Courier);
 page.node.setFontDictionary(PDFName.of('Courier'),f.ref);
 const controlled=graphicsFixture();
 const decoded=controlled.decodedBytes.toString('latin1');
 const canvas=createCanvas(2,2),g=canvas.getContext('2d');g.fillStyle='#1170b4';g.fillRect(0,0,2,2);
 const image=await source.embedPng(canvas.toBuffer('image/png'));
 page.node.setXObject(PDFName.of('Photo'),image.ref);
 page.node.setExtGState(PDFName.of('Quiet'),source.context.register(source.context.obj({Type:'ExtGState',OPM:1,OP:false,op:false,SA:false,SM:.02})));
 const ref=source.context.register(source.context.flateStream(decoded));page.node.addContentStream(ref);
 const start=await source.save({useObjectStreams:false});
 const original=getDocument({data:start.slice(),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
 const p=await (await original.promise).getPage(1),{fnArray,argsArray}=await p.getOperatorList();
 const shows=fnArray.flatMap((k,i)=>k===OPS.showText?[argsArray[i][0]]:[]);
 assert.equal(shows.length,4);
 const input=controlled;input.streamRef=input.receipt.streamRef=String(ref);
 input.native=input.native.map((a,i)=>({...a,streamRef:String(ref),glyphs:shows[i*2].map(g=>typeof g==='number'?g:{width:g.width,isSpace:g.isSpace===true})}));
 const ended=await planVerifiedNativeRowOmission(input);
 assert.ok(ended);
 async function reopened(str){
  const doc=await PDFDocument.load(start);doc.context.assign(ref,doc.context.flateStream(str));
  return getDocument({data:await doc.save({useObjectStreams:false}),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
 }
 const live=await reopened(ended);
 const visualOracle=await reopened(decoded.replace(show[0],'3 Tr '+show[0]+' 0 Tr').replace(show[1],'3 Tr '+show[1]+' 0 Tr'));
 try {
  const a=await (await live.promise).getPage(1),b=await (await visualOracle.promise).getPage(1);
  assert.deepEqual((await a.getTextContent()).items.map(v=>v.str).filter(Boolean),['CONTROL','NEXT']);
  for(const s of [1,2.7,4]){
   const capture=async p=>{const vp=p.getViewport({scale:s}),c=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height)),g=c.getContext('2d');
    await p.render({canvas:c,canvasContext:g,viewport:vp,background:'white'}).promise;return Buffer.from(g.getImageData(0,0,c.width,c.height).data);};
   assert.equal(Buffer.compare(await capture(a),await capture(b)),0);
  }
 }finally{await Promise.all([original.destroy(),live.destroy(),visualOracle.destroy()]);}
});

function graphicsFixture(imageBlock='q 20 0 0 20 180 10 cm /Photo Do Q\n', neutral='/Quiet gs '){
 const input=fixture(imageBlock+raw.replace('BT /Courier','BT '+neutral+'/Courier'));
 input.graphics={images:{'/Photo':{type:'XObject',subtype:'Image',bitsPerComponent:8,colorSpace:'DeviceRGB',imageMask:false,mask:false,smask:false,alternate:false}},
  extStates:{'/Quiet':{Type:'ExtGState',OPM:1,OP:false,op:false,SA:false,SM:.02}}};
 return input;
}
test('balanced external RGB image and typography-neutral graphics resource permit exact row edit',async()=>{
 const a=graphicsFixture();const out=await planVerifiedNativeRowOmission(a);
 assert.ok(out);assert.ok(out.startsWith('q 20 0 0 20 180 10 cm /Photo Do Q'));
 assert.match(out,/\/Quiet gs.*\[-3076\.666666667\] TJ/u);
});
test('graphics operation affecting this text or nested scope stays rejected',async()=>{
 const samples=[
 graphicsFixture('20 0 0 20 180 10 cm /Photo Do\n'),
 graphicsFixture('q 20 0 0 20 31 71 cm /Photo Do Q\n'),
 graphicsFixture('q q 20 0 0 20 180 10 cm /Photo Do Q Q\n'),
 graphicsFixture('q 1 0 0 1 2 1 cm\n',''),
 graphicsFixture('q 0 0 30 20 re W n 20 0 0 20 180 10 cm /Photo Do Q\n'),
 ];
 const a=graphicsFixture();a.graphics.extStates['/Quiet'].ca=.5;samples.push(a);
 const b=graphicsFixture();b.graphics.images['/Photo'].subtype='Form';samples.push(b);
 const c=graphicsFixture();c.graphics.images['/Photo'].smask=true;samples.push(c);
 const missing=graphicsFixture();delete missing.graphics;samples.push(missing);
 for(const x of samples)assert.equal(await planVerifiedNativeRowOmission(x),null);
});

test('subpoint physical bounds overlap is not rounded away',async()=>{
 const a=graphicsFixture();
 const second=[66.367,91,78,103];
 a.receipt.spans[1].bounds=second;a.native[1].bounds=second;
 assert.equal(await planVerifiedNativeRowOmission(a),null);
});
test('finite unusual glyph metrics and horizontal transform still require exact native span ownership and safely serialized cursor advance',async()=>{
 const input=fixture(raw.replace('95 Tz','250 Tz'));
 input.native=input.native.map((n,i)=>({...n,textState:{...state,hScale:250},glyphs:i?[g(3000),g()]:glyph[0]}));
 // Source witness and selected native spans are immutable and remain in the
 // actual source rectangle. This tests cursor arithmetic, not paint authority.
 const result=await planVerifiedNativeRowOmission(input);
 assert.match(result,/\[-3616\.666666667\] TJ \(NEXT\) Tj/u);
 assert.equal(await planVerifiedNativeRowOmission({...input,native:input.native.map(n=>({...n,textState:{...n.textState,hScale:249}}))}),null);
 assert.equal(await planVerifiedNativeRowOmission({...input,native:input.native.map(n=>({...n,glyphs:[g(Infinity)]}))}),null);
});

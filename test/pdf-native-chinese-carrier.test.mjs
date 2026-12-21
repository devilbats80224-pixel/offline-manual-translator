import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,StandardFonts,rgb} from 'pdf-lib';
import {stageNativeCjkCarrier} from '../src/pdf-native-chinese-carrier.mjs';
const N=PDFName.of,sha=b=>createHash('sha256').update(b).digest('hex');
const raw='BT /Courier 10 Tf 1 0 0 1 10 45 Tm (BEFORE) Tj [-1000] TJ ET\n31 43 10 .5 re n\nBT /Courier 10 Tf 1 0 0 1 10 23 Tm (AFTER) Tj ET\n';
const opts={pageNumber:1,underline:[31,43,41,43.5],box:[30,40,90,58],localized:'中文確認',placement:{x:42,y:45,size:10},measure:()=>1};
async function generate(extra=''){
 const doc=await PDFDocument.create(),p=doc.addPage([120,85]),f=await doc.embedFont(StandardFonts.Courier);
 p.node.setFontDictionary(N('Courier'),f.ref);
 const stream=doc.context.register(doc.context.flateStream(raw+extra));p.node.addContentStream(stream);
 p.drawRectangle({x:42,y:44,width:35,height:10,color:rgb(.25,.5,.6)});
 const visiblePdf=await doc.save({useObjectStreams:false});
 return {...opts,visiblePdf,visibleSha:sha(visiblePdf),omissionDecodedSha:sha(raw+extra)};
}
test('scoped Unicode is extracted in native order from reopened output while the visible rendition is unchanged',async t=>{
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without optional native canvas');return;}
 const {fileURLToPath}=await import('node:url');
 const input=await generate(),out=await stageNativeCjkCarrier(input);assert.ok(out);
 async function read(bytes){
  const doc=getDocument({data:bytes.slice(),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
  try{
   const p=await(await doc.promise).getPage(1),viewport=p.getViewport({scale:2}),c=canvas.createCanvas(viewport.width,viewport.height);
   await p.render({canvas:c,viewport,background:'white'}).promise;
   return {rgb:sha(c.getContext('2d').getImageData(0,0,c.width,c.height).data),
    text:(await p.getTextContent()).items.map(i=>i.str).filter(x=>x.trim()).join(' ')};
  }finally{await doc.destroy();}
 }
 const before=await read(input.visiblePdf),after=await read(out);
 assert.equal(before.rgb,after.rgb);assert.equal(before.text,'BEFORE AFTER');assert.equal(after.text,'BEFORE 中文確認 AFTER');
});
test('nonunique anchor, mismatched stream, displaced or unfit text are rejected',async()=>{
 const ok=await generate(),twice=await generate(raw);
 assert.ok(await stageNativeCjkCarrier(ok));
 assert.equal(await stageNativeCjkCarrier(twice),null);
 assert.equal(await stageNativeCjkCarrier({...ok,omissionDecodedSha:'0'.repeat(64)}),null);
 assert.equal(await stageNativeCjkCarrier({...ok,placement:{x:85,y:45,size:17}}),null);
 assert.equal(await stageNativeCjkCarrier({...ok,measure:()=>0}),null);
});

test('fresh local canvas paints based on typed text, with no extra or irrelevant marked segments',async t=>{
 const {paintNativeCjkCandidate}=await import('../src/pdf-native-chinese-carrier.mjs');
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without optional native canvas');return;}
 const input=await generate(),createCanvas=(w,h)=>{
  const c=canvas.createCanvas(w,h);c.toBlob=f=>void c.encode('png').then(x=>f(new Blob([x],{type:'image/png'})));return c;
 };
 const args={omissionPdf:input.visiblePdf,omissionSha:input.visibleSha,pageNumber:1,box:input.box,localized:input.localized,
  placement:input.placement,segments:[{text:input.localized,role:'body'}],createCanvas};
 const drawn=await paintNativeCjkCandidate(args);assert.ok(drawn);assert.notEqual(sha(drawn.visiblePdf),input.visibleSha);
 assert.equal(await paintNativeCjkCandidate({...args,segments:[{text:input.localized+' HIDDEN',role:'body'}]}),null);
 assert.equal(await paintNativeCjkCandidate({...args,segments:[{text:input.localized,role:'markedSku'}]}),null);
 assert.equal(await paintNativeCjkCandidate({...args,box:[42,42,44,48]}),null);
});

test('a different render font fits the same guarded source box at a bounded measured size or safely refuses',async()=>{
 const {fitNativeCjkRow}=await import('../src/pdf-native-chinese-carrier.mjs');
 const c={font:'',measureText(s){const size=Number(this.font.split('px')[0]);return {width:s.length*size*.96,
  actualBoundingBoxLeft:0,actualBoundingBoxRight:s.length*size*.96,actualBoundingBoxAscent:size*.7,actualBoundingBoxDescent:size*.1};}};
 const input={context:c,width:176,height:80,left:4,baseline:48,size:11.2,localized:'內容短句',
  parts:[{role:'body',text:'內容短句'}]};
 const fit=fitNativeCjkRow(input);
 assert.ok(fit?.size<11.2&&fit.size>=9.856);
 assert.equal(fit.line[0].left,4);
 assert.ok(fit.line[0].left+fit.line[0].width<=175);
 assert.equal(fitNativeCjkRow({...input,width:140}),null);
 assert.equal(fitNativeCjkRow({...input,baseline:8}),null);
});

test('opaque patch opt-in refuses when backing proof fails and never opens the ordinary PNG route',async t=>{
 const {paintNativeCjkCandidate}=await import('../src/pdf-native-chinese-carrier.mjs');
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('PDF.js installed without optional native canvas');return;}
 const input=await generate();let checked=0,pngCalls=0;
 const output=await paintNativeCjkCandidate({omissionPdf:input.visiblePdf,omissionSha:input.visibleSha,
  pageNumber:1,box:input.box,localized:input.localized,placement:input.placement,segments:[{text:input.localized,role:'body'}],
  createCanvas(w,h){const c=canvas.createCanvas(w,h);c.toBlob=()=>{pngCalls++;throw Error('opaque proof decline may not fall back');};return c;},
  async writeOpaque(foreground){assert.ok(foreground.rgba.some(v=>v>0));checked++;return null;}});
 assert.equal(output,null);assert.equal(checked,1);assert.equal(pngCalls,0);
});

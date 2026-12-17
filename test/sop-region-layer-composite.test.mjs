import assert from 'node:assert/strict';
import test from 'node:test';
import {composeLayeredRegion,composeTextTile} from '../src/sop-region-translated-tile-20261217.mjs';
const mask=(...alpha)=>new Uint8ClampedArray(alpha.flatMap(a=>[0,0,0,a]));
const base={width:3,height:1,data:new Uint8ClampedArray([255,255,255,255,10,100,255,255,255,255,255,255])};
test('only target and replacement ink are painted; nearby figure remains untouched',()=>{
 assert.deepEqual([...composeLayeredRegion(base,mask(0,255,0),mask(255,0,0),mask(0,0,255))],
  [255,255,255,255,0,0,0,0,0,0,0,255]);
});
test('rejects translated pixels on figure and rejects existing target/figure overlap',()=>{
 assert.equal(composeLayeredRegion(base,mask(0,255,0),mask(255,0,0),mask(0,255,0)),null);
 assert.equal(composeLayeredRegion(base,mask(255,0,0),mask(255,0,0),mask(0,0,255)),null);
});
test('display antialias fringe can clear only unoccupied neighbors',()=>{
 const b={width:5,height:1,data:new Uint8ClampedArray(Array(20).fill(255))};
 const pixels=composeLayeredRegion(b,mask(0,0,255,0,0),mask(0,255,0,0,0),mask(0,0,0,255,0),1);
 assert.deepEqual([...pixels].filter((_,i)=>i%4===3),[255,255,0,255,0]);
});
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {verifiedPdfRegion} from '../src/sop-region-pdfjs-provider-20261217.mjs';
async function probe(genuineOverlap) {
 const d=await PDFDocument.create(),p=d.addPage([612,792]),font=await d.embedFont(StandardFonts.Helvetica);
 const label='MAINTENANCE:',x=405,y=760,size=12;
 p.drawText(label,{x,y,font,size});
 p.drawRectangle({x,y:y+(genuineOverlap?3:-10),width:140,height:3,color:rgb(0,0.1,.7)});
 const pdf=getDocument({data:await d.save(),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
 try {
  const doc=await pdf.promise;
  const box={x:789/1224,y:25/1584,w:380/1224,h:67/1584};
  return await verifiedPdfRegion(await doc.getPage(1),box,{OPS,makeCanvas:createCanvas,annotationMode:0,optionalContentConfigPromise:doc.getOptionalContentConfig()});
 }finally{await pdf.destroy();}
}
test('packaged PDF engine proves adjacent drawing remains distinct from selected title (and rejects real overlap)',async()=>{
 const candidate=await probe(false);
 assert.equal(candidate?.nativeText,'MAINTENANCE:');
 assert.ok(candidate.layers.occupied.some((a,i)=>i%4===3&&a));
 assert.ok(candidate.layers.target.some((a,i)=>i%4===3&&a));
 assert.equal(await probe(true),null);
});

test('verified text-only alpha-first raster composites onto white without desaturating real colored ink',async()=>{
 const d=await PDFDocument.create(),p=d.addPage([300,100]),font=await d.embedFont(StandardFonts.Helvetica);
 p.drawText('Close the valve.',{x:20,y:45,font,size:17,color:rgb(.14,.21,.25)});
 const pdf=getDocument({data:await d.save(),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
 try{
  const doc=await pdf.promise;
  const r=await verifiedPdfRegion(await doc.getPage(1),{x:.03,y:.32,w:.46,h:.37},
   {OPS,makeCanvas:createCanvas,annotationMode:0,optionalContentConfigPromise:doc.getOptionalContentConfig()});
  assert.equal(r?.graphicsAbsent,true);assert.equal(r.nativeText,'Close the valve.');
  const px=r.canvas.getContext('2d').getImageData(0,0,r.canvas.width,r.canvas.height).data;
  assert.deepEqual([...px.slice(0,4)],[255,255,255,255]);
  assert.ok(px.some((v,i)=>i%4===0&&v<80&&px[i+1]>v&&px[i+2]>px[i+1]),
   'Genuine colored glyph must survive alpha-first raster; do not convert it to grayscale');
 }finally{await pdf.destroy();}
});

test('text-only display fringe clears nearby blank LCD edge but never accepts genuine color or stray ink',()=>{
 const width=40,height=22,offset=(x,y)=>(y*width+x)*4;
 const data=new Uint8ClampedArray(width*height*4).fill(255),crop={width,height,data};
 const translated=new Uint8ClampedArray(data.length);
 const proof={nativeText:'TEST',translationVerified:true,lines:[{text:'TEST',confidence:95,bbox:{x0:9,y0:7,x1:30,y1:14}}]};
 data.set([0,0,0,255],offset(10,7));
 translated.set([0,0,0,255],offset(14,9));
 const tile=composeTextTile(crop,translated,'TEST',proof);
 assert.equal(tile?.data[offset(10,3)+3],255,'Erase only blank fringe a few proof pixels beyond OCR envelope');
 assert.equal(tile.data[offset(10,1)+3],0,'Farther blank keeps transparency');
 data.set([40,50,65,255],offset(10,7));
 assert.equal(composeTextTile(crop,translated,'TEST',proof),null,'Genuine colored glyph must not be erased');
 data.set([0,0,0,255],offset(10,7));data.set([0,0,0,255],offset(10,3));
 assert.equal(composeTextTile(crop,translated,'TEST',proof),null,'Even near-by original stray ink is protected');
});

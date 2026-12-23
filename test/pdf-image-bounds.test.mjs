import test from 'node:test';
import assert from 'node:assert/strict';
import {OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {rasterBounds,hitsRaster} from '../src/pdf-image-bounds.mjs';
const scan=(ops,argsArray)=>rasterBounds({fnArray:ops.map(x=>OPS[x]),argsArray},OPS);

test('tracks transform stack and stamps common PDF raster operators',()=>{
  const images=scan(['save','transform','paintImageXObject','paintFormXObjectBegin','paintInlineImageXObject','paintFormXObjectEnd','restore','paintImageXObjectRepeat'],
    [[],[110,0,0,90,20,50],[],[[.5,0,0,.5,1,0]],[],[],[],['photo',10,20,[300,301,330,331]]]);
  assert.deepEqual(images,[[20,50,130,140],[130,50,185,95],[300,301,310,321],[330,331,340,351]]);
});
test('checks the actual exported box, excluding nearby non-overlapping captions',()=>{
  const photograph=[[20,50,130,140]];
  assert.equal(hitsRaster([{x:21,y:90,w:20,h:10}],photograph,2.5),true);
  assert.equal(hitsRaster([{x:20,y:143,w:20,h:10}],photograph,2.5),false);
  assert.equal(hitsRaster([{x:133,y:90,w:20,h:10}],photograph,2.5),false);
});
test('checked expansion stops before any printed drawing stroke or colored background',async()=>{
 const {verifiedBlankAdvance}=await import('../src/pdf-image-bounds.mjs');
 const w=30,h=6,data=new Uint8ClampedArray(w*h*4).fill(255);
 for(let y=0;y<h;y++){const i=(y*w+18)*4;data[i]=18;data[i+1]=24;data[i+2]=120;}
 assert.equal(verifiedBlankAdvance(data,w,h,2,20),16);
 const colored=new Uint8ClampedArray(w*h*4).fill(255);colored[4*2+2]=239;
 assert.equal(verifiedBlankAdvance(colored,w,h,2,20),0);
 assert.equal(verifiedBlankAdvance(data,w,h,-1,20),0);
 assert.equal(verifiedBlankAdvance(data,w,h,2,2),0);
});

test('a caption near a photo uses a free nearby slot or keeps the original',async()=>{
 const {nearCaptionSlot}=await import('../src/pdf-image-bounds.mjs');
 const anchor=[80,100,130,111], page=[0,0,250,250], photo=[60,100,155,170];
 const slot=nearCaptionSlot(anchor,page,[photo],70,14,()=>true);
 assert.deepEqual(slot,[70,81,140,95]);
 assert.equal(nearCaptionSlot(anchor,page,[photo],70,14,()=>false),null);
 assert.equal(nearCaptionSlot(anchor,page,[[0,0,250,250]],70,14,()=>true),null);
});

test('text paint occlusion requires identical actual pixels, not a bounding box alone',async()=>{
 const {sameRgba}=await import('../src/pdf-image-bounds.mjs');
 assert.equal(sameRgba(Uint8ClampedArray.of(180,90,99,255),Uint8ClampedArray.of(180,90,99,255)),true);
 assert.equal(sameRgba(Uint8ClampedArray.of(180,90,99,255),Uint8ClampedArray.of(180,90,100,255)),false);
 assert.equal(sameRgba([],[]),false);
});

test('recognition and preview reuse source text geometry with their own margins',async()=>{
 const {captureSourceTextGeometry,ocrTextBox,previewTextBox}=await import('../src/pdf-image-bounds.mjs');
 const data=[
   {str:'Printed label',transform:[10,0,0,10,12,80],width:47,height:10},
   {str:'   ',transform:[3,0,0,3,59,89],width:3,height:3},
   {type:'beginMarkedContent'},
 ];
 const geometry=captureSourceTextGeometry(data);
 assert.deepEqual(geometry,[[12,80,47,10]]);
 assert.deepEqual(geometry.map(ocrTextBox),[[12,77.7,59,90]]);
 assert.deepEqual(geometry.map(previewTextBox),[[11,77.6,60,90]]);
});

test('a wider native line can use only a source-bound right fence and stops at any intervening graphic',async()=>{
 const {verifiedRightBlankFence}=await import('../src/pdf-image-bounds.mjs');
 const base={right:60,bottom:15,top:25,pageRight:300,scale:2.5,nativeNeighbors:[[125,15,160,25]],protectedBoxes:[]};
 assert.equal(verifiedRightBlankFence(base),124.6);
 assert.equal(verifiedRightBlankFence({...base,nativeNeighbors:[]}),null);
 assert.equal(verifiedRightBlankFence({...base,nativeNeighbors:[[125,30,160,40]]}),null);
 assert.equal(verifiedRightBlankFence({...base,protectedBoxes:[[91,18,105,22]]}),90.6);
 assert.equal(verifiedRightBlankFence({...base,protectedBoxes:[[59,18,65,22]]}),null);
 assert.equal(verifiedRightBlankFence({...base,protectedBoxes:[[80,15,95,25]]}),79.6); // link rectangle
 assert.equal(verifiedRightBlankFence({...base,nativeNeighbors:[[NaN,15,160,25]]}),null);
 assert.equal(verifiedRightBlankFence({...base,protectedBoxes:[[80,25,95,15]]}),null);
});

test('near-white art is never accepted by the widened source-fence route',async()=>{
 const {verifiedBlankAdvance}=await import('../src/pdf-image-bounds.mjs');
 const pixels=new Uint8ClampedArray(4*3*4).fill(255); pixels[(1*4+2)*4]=253;
 assert.equal(verifiedBlankAdvance(pixels,4,3,0,4),4);
 assert.equal(verifiedBlankAdvance(pixels,4,3,0,4,{strictWhite:true}),2);
 pixels[(1*4+2)*4]=255;assert.equal(verifiedBlankAdvance(pixels,4,3,0,4,{strictWhite:true}),4);
});

test('wider proof rejects malformed pixels and every malformed source blocker before filtering',async()=>{
 const {verifiedBlankAdvance,verifiedSourceFenceBlockers}=await import('../src/pdf-image-bounds.mjs');
 const malformed=new Float64Array(4*3*4).fill(255);malformed[0]=NaN;malformed[1]=256;
 assert.equal(verifiedBlankAdvance(malformed,4,3,0,4,{strictWhite:true}),0);
 assert.equal(verifiedBlankAdvance(Array.from({length:48},()=>255),4,3,0,4,{strictWhite:true}),0);
 const valid={right:60,photoRegions:[],committedCaptions:[],nativeNeighbors:[[125,15,160,25]],
   annotations:[{rect:[90,15,100,25]}],stampedRegions:[[10,0,20,10]],vectorMarks:[{box:[200,15,201,25]}]};
 assert.deepEqual(verifiedSourceFenceBlockers(valid),[[90,15,100,25],[125,15,160,25],[200,15,201,25]]);
 for(const invalid of [{annotations:[{}]},{annotations:[{rect:[10,20,30]}]},{vectorMarks:[{box:[1,2,NaN,4]}]},
   {stampedRegions:[[1,2,NaN,4]]},{photoRegions:[[1,2,3]]},{nativeNeighbors:[[1,2,3,1]]}])
  assert.equal(verifiedSourceFenceBlockers({...valid,...invalid}),null);
});

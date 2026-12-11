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

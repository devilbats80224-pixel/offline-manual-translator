import test from 'node:test';
import assert from 'node:assert/strict';
import * as review from '../src/ocr-flat-label-layout.mjs';

function sample(edit=()=>{},bg=[249,248,240]){
  const w=52,h=20,pixels=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const glyph=y>=5&&y<=14&&[8,15,22,29,37].some(left=>x>=left&&x<=left+2);
    pixels.set([...(glyph?[30,40,150]:bg),255],(y*w+x)*4);
  }
  const set=(x,y,rgb)=>pixels.set([...rgb,255],(y*w+x)*4);
  edit(set);
  return [pixels,w,h];
}
test('boxed monochrome source text on its flat original image background can be replaced in place',()=>{
  assert.deepEqual(review.ocrFlatLabelBackdrop?.(...sample()),{background:[249,248,240],ink:[30,40,150]});
});
test('colored diagram features, lines to the boundary, and unframed glyphs are not erased',()=>{
  for(const edit of [
    set=>{for(let y=5;y<14;y++)set(25,y,[155,40,28]);},
    set=>{for(let x=3;x<49;x++)set(x,16,[30,40,150]);},
    set=>set(0,8,[30,40,150]),
    set=>set(2,8,[30,40,150]),
  ]) assert.equal(review.ocrFlatLabelBackdrop?.(...sample(edit)),null);
});
test('a blank region is not evidence of printed text and dark textured surfaces fail closed',()=>{
  const blank=sample(set=>{for(let y=5;y<=14;y++)for(let x=6;x<41;x++)set(x,y,[249,248,240]);});
  assert.equal(review.ocrFlatLabelBackdrop?.(...blank),null);
  assert.equal(review.ocrFlatLabelBackdrop?.(...sample(()=>{},[60,57,61])),null);
});

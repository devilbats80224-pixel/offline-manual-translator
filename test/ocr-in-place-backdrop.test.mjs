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

test('a detached same-ink arrow inside the OCR rectangle blocks full repaint',()=>{
  const arrow=set=>{
    for(let x=41;x<=47;x++)set(x,10,[30,40,150]);
    for(const [x,y] of [[46,9],[46,11],[45,8],[45,12]])set(x,y,[30,40,150]);
  };
  assert.equal(review.ocrFlatLabelBackdrop(...sample(arrow)),null,'same ink does not make a detached diagram mark a letter');
});
test('a normal detached small dot aligned over its own stem still permits repaint',()=>{
  const letter=set=>{
    for(const y of [7,8])for(let x=22;x<=24;x++)set(x,y,[249,248,240]);
  };
  assert.deepEqual(review.ocrFlatLabelBackdrop(...sample(letter)),{background:[249,248,240],ink:[30,40,150]});
});

test('exact verified bilingual label fits first, otherwise only canonical compact artwork may fit',()=>{
 const full='晶圓（WAFER）';
 const measure=(text,size)=>text.length*size;
 assert.deepEqual(review.fitFlatOcrLabel({source:'WAFER',translation:full,w:100,h:12},measure),{text:full,size:10,compact:false});
 assert.deepEqual(review.fitFlatOcrLabel({source:'WAFER',translation:full,w:20,h:12},measure),{text:'晶圓',size:9,compact:true});
 for(const [source,translation] of [['FOCUS','對焦（FOCUS）'],['WAFER','其他（WAFER）'],['WAFER 2','晶圓（WAFER）'],['MiraWIPE®','高纖無塵布（MiraWIPE®）']])
  assert.equal(review.fitFlatOcrLabel({source,translation,w:20,h:12},measure),null);
 assert.equal(review.fitFlatOcrLabel({source:'WAFER',translation:full,w:20,h:7},measure),null);
 assert.equal(review.fitFlatOcrLabel({source:'WAFER',translation:full,w:20,h:12},()=>NaN),null);
 assert.equal(review.fitFlatOcrLabel({source:'WAFER',translation:full,w:20,h:12},(text,size)=>text===full?NaN:text.length*size),null);
});

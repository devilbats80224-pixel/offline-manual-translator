import test from 'node:test';
import assert from 'node:assert/strict';
import {pptxPart,orderedPptxSlides} from '../src/pptx-paths.mjs';
test('PPTX preserves logical slide order instead of sorting filenames',()=>{
 const m=new Map([['r1','slides/slide1.xml'],['r2','slides/slide2.xml']]);
 assert.deepEqual(orderedPptxSlides(['r2','r1'],m),['ppt/slides/slide2.xml','ppt/slides/slide1.xml']);
 assert.throws(()=>orderedPptxSlides(['r9'],m),/投影片/u);
});
test('PPTX part resolution is local-only and constrained to the expected part directory',()=>{
 assert.equal(pptxPart('ppt/slides/slide2.xml','../notesSlides/notesSlide5.xml','ppt/notesSlides/'),'ppt/notesSlides/notesSlide5.xml');
 assert.equal(pptxPart('ppt/presentation.xml','/ppt/slides/slide9.xml','ppt/slides/'),'ppt/slides/slide9.xml');
 for(const b of ['https://example.invalid/slide1.xml','../word/document.xml','slides/%2e%2e/settings.xml','slides/slide1.xml?x','../../slides/slide.xml'])
  assert.throws(()=>pptxPart('ppt/presentation.xml',b,'ppt/slides/'));
});
test('all actual unique PPTX slides remain ordered beyond old 400 cutoff',()=>{
 const ids=Array.from({length:402},(_,i)=>'r'+(i+1)),m=new Map(ids.map((id,i)=>[id,'slides/slide'+(i+1)+'.xml']));
 const slides=orderedPptxSlides(ids.toReversed(),m);assert.equal(slides.length,402);assert.equal(slides[0],'ppt/slides/slide402.xml');assert.equal(slides.at(-1),'ppt/slides/slide1.xml');
 assert.throws(()=>orderedPptxSlides([...ids,ids[0]],m));
});

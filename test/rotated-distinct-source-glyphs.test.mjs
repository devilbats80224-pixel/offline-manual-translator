import test from 'node:test';import assert from 'node:assert/strict';
import {canonicalDistinctRotatedGlyphs} from '../src/ordinary-rotated-preview-source.mjs';
const glyph=(text,left,right,extra={})=>({text,code:text,left,right,base:10,top:2,bottom:12,...extra});
const show=(...rotatedGlyphs)=>({ordinaryVisualEligible:true,style:{font:'fixture',ink:'#000000'},rotatedGlyphs});
test('only actual identical overlapping glyph identity collapses a repeated extraction; distinct adjacent glyphs survive',()=>{
 const a=show(glyph('A',0,8),glyph('M',8,17)),b=show(glyph('A',.02,8.02),glyph('M',8.01,17.01),glyph('A',17,25),glyph('T',24.5,32));
 assert.equal(canonicalDistinctRotatedGlyphs([a,b],'AMAT'),true);
 assert.equal(canonicalDistinctRotatedGlyphs([a,b],'AMAMAT'),false);
 const changed=show(glyph('B',.02,8.02),glyph('M',8.01,17.01),glyph('A',17,25),glyph('T',24.5,32));
 assert.equal(canonicalDistinctRotatedGlyphs([a,changed],'AMAT'),false);
 const other=show(glyph('A',.02,8.02,{code:'foreign'}),glyph('M',8.01,17.01),glyph('A',17,25),glyph('T',24.5,32));
 assert.equal(canonicalDistinctRotatedGlyphs([a,other],'AMAT'),false);
 assert.equal(canonicalDistinctRotatedGlyphs([a,{...b,style:{font:'other',ink:'#000000'}}],'AMAT'),false);
 assert.equal(canonicalDistinctRotatedGlyphs([a,show(glyph('A',1,9),glyph('M',9,18),glyph('A',18,26),glyph('T',26,33))],'AMAT'),false);
});

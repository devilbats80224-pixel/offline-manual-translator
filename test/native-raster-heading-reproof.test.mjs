import test from 'node:test';
import assert from 'node:assert/strict';
import {opaqueRasterHeadingShow} from '../src/native-raster-heading-reproof.mjs';
const OPS={save:1,restore:2,setGState:3,showText:4,paintFormXObjectBegin:5,paintFormXObjectEnd:6};
const graph=ops=>({fnArray:ops.map(r=>OPS[r[0]]),argsArray:ops.map(r=>r.slice(1))});
test('source visibility cannot admit translucent, blended, masked or malformed native shows',()=>{
 const show=['showText'],normal=[['ca',1],['BM','source-over'],['SMask',false]],check=ops=>opaqueRasterHeadingShow(graph(ops),OPS,ops.length-1);
 assert.equal(check([['setGState',normal],show]),true);
 for(const v of [[['ca',.5]],[['BM','multiply']],[['SMask',{}]],null,[['ca']]])assert.equal(check([['setGState',v],show]),false);
 assert.equal(check([['save'],['setGState',[['ca',0]]],['restore'],show]),true);
 assert.equal(check([['restore'],show]),false);
 assert.equal(check([['paintFormXObjectBegin'],['setGState',[['ca',0]]],['paintFormXObjectEnd'],show]),true);
 assert.equal(check([['paintFormXObjectEnd'],show]),false);
});
import {preservedRasterHeadingPixels} from '../src/pdf-native-display-replacement.mjs';
test('new source-backed tile requires actual old and new dark neutral ink, white backing and opacity',()=>{
 const frame=()=>({w:12,h:12,pixels:new Uint8ClampedArray(12*12*4).fill(255),point:(x,y)=>[x,y]});
 const a=frame(),b=frame(),c=frame(),scope=[0,0,12,12];
 for(let i=0;i<20;i++){a.pixels.fill(0,i*4,i*4+3);c.pixels.fill(0,(30+i)*4,(30+i)*4+3);}
 assert.equal(preservedRasterHeadingPixels(a,b,c,scope),true);
 b.pixels[0]=243;assert.equal(preservedRasterHeadingPixels(a,b,c,scope),false);b.pixels[0]=255;
 c.pixels[120]=200;assert.equal(preservedRasterHeadingPixels(a,b,c,scope),false);c.pixels[120]=0;
 c.pixels[123]=200;assert.equal(preservedRasterHeadingPixels(a,b,c,scope),false);c.pixels[123]=255;
 assert.equal(preservedRasterHeadingPixels(a,b,b,scope),false);
});

test('native raster heading positive source and target ink needs no fixed pixel minimum',()=>{
 const frame=()=>({w:12,h:12,pixels:new Uint8ClampedArray(12*12*4).fill(255),point:(x,y)=>[x,y]});
 const a=frame(),b=frame(),c=frame(),scope=[0,0,12,12];a.pixels.fill(0,0,3);c.pixels.fill(0,40,43);
 assert.equal(preservedRasterHeadingPixels(a,b,c,scope),true);
 assert.equal(preservedRasterHeadingPixels(a,b,b,scope),false);
 c.pixels[40]=200;assert.equal(preservedRasterHeadingPixels(a,b,c,scope),false);
});

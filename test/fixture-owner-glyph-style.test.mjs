import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ownerGlyphStyle,assertSameSourcePixels} from './fixture-owner-glyph-style.mjs';
function fixture(scale,{tail=false,missing=false,color='black',highlight=false}={}){
 const width=60*scale,height=30*scale,rgba=new Uint8ClampedArray(width*height*4).fill(255);
 const put=(l,t,r,b,ink)=>{for(let y=t*scale;y<b*scale;y++)for(let x=l*scale;x<r*scale;x++)rgba.set([...ink,255],(y*width+x)*4);};
 const blue=[0,89,186],black=[0,0,0],ink=color==='blue'?blue:black;
 if(highlight)put(8,6,tail?48:31,16,[255,255,0]);
 for(const x of [8,14,20,26])put(x,7,x+4,15,ink);
 if(!highlight&&!missing)put(8,17,tail?48:31,18,ink);
 return {rgba,width,height,rect:[0,0,width,height],ink:color,underline:!highlight,highlight};
}
test('actual owner underline follows differently scaled glyphs and rejects detached tail or missing line',()=>{
 for(const scale of [1,2,4]){
  assert.equal(ownerGlyphStyle(fixture(scale)).attached,true);
  assert.equal(ownerGlyphStyle(fixture(scale,{tail:true})).attached,false);
  assert.equal(ownerGlyphStyle(fixture(scale,{missing:true})).attached,false);
 }
});
test('yellow emphasis stays attached to actual blue glyphs and rejects obsolete tail',()=>{
 for(const scale of [1,2,4]){
  assert.equal(ownerGlyphStyle(fixture(scale,{color:'blue',highlight:true})).highlights[0].attached,true);
  assert.equal(ownerGlyphStyle(fixture(scale,{color:'blue',highlight:true,tail:true})).highlights[0].attached,false);
 }
 assert.throws(()=>assertSameSourcePixels(assert,[1,2],[1,3],'foreign source'));
});

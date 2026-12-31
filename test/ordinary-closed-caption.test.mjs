import test from 'node:test';
import assert from 'node:assert/strict';
import {closedWhiteCaptionRegion} from '../src/ordinary-closed-caption.mjs';
const W=100,H=70;
function scene(){
 const pixels=new Uint8ClampedArray(W*H*4).fill(255);
 const dot=(x,y,r,g,b)=>pixels.set([r,g,b,255],(y*W+x)*4);
 for(let x=10;x<=80;x++){dot(x,9,220,0,0);dot(x,51,220,0,0);}
 for(let y=9;y<=51;y++){dot(10,y,220,0,0);dot(80,y,220,0,0);}
 for(let y=15;y<25;y++)for(let x=17;x<66;x++)if((x+y)%4===0)dot(x,y,0,0,0);
 return {pixels,dot};
}
const boxes=[[16,14,67,26]];
test('closed actual white caption uses the whole interior, not width of source text',()=>{
 const {pixels}=scene(),p=closedWhiteCaptionRegion({original:pixels,host:pixels,width:W,height:H,boxes,foreign:[]});
 assert.deepEqual(p,[12,11,79,50]);
});
test('preserves prior translated rows, arrows, photos and other text rather than erasing them',()=>{
 const {pixels,dot}=scene();
 assert.equal(closedWhiteCaptionRegion({original:pixels,host:pixels,width:W,height:H,boxes,foreign:[[25,36,45,41]]}),null);
 const host=pixels.slice();host.set([0,0,0,255],(35*W+20)*4);
 assert.equal(closedWhiteCaptionRegion({original:pixels,host,width:W,height:H,boxes,foreign:[]}),null);
 dot(40,42,0,0,0);assert.equal(closedWhiteCaptionRegion({original:pixels,host:pixels,width:W,height:H,boxes,foreign:[]}),null);
 const a=scene();a.dot(25,18,0,0,180);assert.equal(closedWhiteCaptionRegion({original:a.pixels,host:a.pixels,width:W,height:H,boxes,foreign:[]}),null);
});
test('not a closed rectangular caption: no fallback',()=>{
 const {pixels,dot}=scene();for(let x=10;x<=80;x++)dot(x,51,255,255,255);
 assert.equal(closedWhiteCaptionRegion({original:pixels,host:pixels,width:W,height:H,boxes,foreign:[]}),null);
});
test('current unboxed body paragraph can reflow in source-owned white area without line or pixel matching',async()=>{
 const {whiteBodyOwnerRegion}=await import('../src/ordinary-closed-caption.mjs'),{pixels,dot}=scene();
 // Separate blank-page native body, no artwork.
 pixels.fill(255);for(let y=15;y<25;y++)for(let x=17;x<66;x++)if((x+y)%4===0)dot(x,y,0,0,0);
 const make=()=>whiteBodyOwnerRegion({original:pixels,host:pixels,width:W,height:H,boxes,foreign:[],source:'Clean the source component.',target:'清潔來源零件。'});
 assert.deepEqual(make()?.region,[14,12,69,28]);
 dot(40,20,255,0,0);assert.equal(make(),null);
});

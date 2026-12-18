import test from 'node:test';
import assert from 'node:assert/strict';
import {rotatedNativeFrame,splitNativeFromWhitePage} from '../src/rotated-native-frame.mjs';
const ops={beginText:1,setTextMatrix:2,showText:3,endText:4};
const source='Sample label',glyphs=[...source].map(unicode=>({unicode}));
test('alternate rotated viewport normalizes a unique horizontal glyph operation only',()=>{
 const transform=[0,-18,18,0,80,200],items=[{str:source,dir:'ltr',transform,width:54}];
 const viewport={width:300,height:200,scale:1,transform:[0,-1,-1,0,300,200],convertToPdfPoint:(x,y)=>[200-y,300-x]};
 const list={fnArray:[1,2,3,4],argsArray:[[],[new Float32Array(transform)],[glyphs],[]]};
 assert.deepEqual(rotatedNativeFrame(source,items,list,ops,viewport,270),{only:2,rect:[100,102,154,124],displayHeight:18,stampOrigin:[76,200]});
 assert.equal(rotatedNativeFrame(source,[...items,...items],list,ops,viewport,270),null);
 assert.equal(rotatedNativeFrame(source,items,list,ops,{...viewport,transform:[1,0,0,-1,0,300]},270),null);
 assert.equal(rotatedNativeFrame(source,items,list,ops,{...viewport,width:150},270),null);
});
test('only a white counterfactual and exact contained differences qualify',()=>{
 const clean=new Uint8Array(16*16*4).fill(255), source=clean.slice(), A=[4,4,12,12];
 for(let y=6;y<10;y++)for(let x=6;x<10;x++)source[(y*16+x)*4]=0;
 assert.equal(splitNativeFromWhitePage(source,clean,16,A),true);
 const art=clean.slice();art[(5*16+5)*4]=245;assert.equal(splitNativeFromWhitePage(source,art,16,A),false);
 source[4]=0;assert.equal(splitNativeFromWhitePage(source,clean,16,A),false);
});

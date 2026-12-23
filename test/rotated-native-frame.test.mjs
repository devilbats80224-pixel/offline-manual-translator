import test from 'node:test';
import assert from 'node:assert/strict';
import {rotatedNativeFrame,splitNativeFromWhitePage,createRotatedNativeBatches,displayProtectedRect,clipRotatedPaperToProtectedNative,displayRectPdfBounds} from '../src/rotated-native-frame.mjs';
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
test('rotated text-line movement binds source matrix before unique glyph operation',()=>{
 const o={...ops,moveText:5,setCharSpacing:6,setWordSpacing:7,setFont:8};
 const transform=[0,-18,18,0,80,200],items=[{str:source,dir:'ltr',transform,width:54}];
 const viewport={width:300,height:200,scale:1,transform:[0,-1,-1,0,300,200],convertToPdfPoint:(x,y)=>[200-y,300-x]};
 const list={fnArray:[1,2,3,5,3,6,4],argsArray:[[],[new Float32Array([0,-18,18,0,62,200])],[[{unicode:'x'}]],[0,1],[glyphs],[0],[]]};
 const frame=rotatedNativeFrame(source,items,list,o,viewport,270);
 assert.deepEqual(frame,{only:4,rect:[100,102,154,124],displayHeight:18,stampOrigin:[76,200],stateBound:true});
 assert.equal(rotatedNativeFrame(source,[{...items[0],transform:[0,-18,18,0,81,200]}],list,o,viewport,270),null);
 const unsupported={...list,fnArray:[1,2,999,5,3,6,4]};
 assert.equal(rotatedNativeFrame(source,items,unsupported,o,viewport,270),null);
});
test('state-bound proof will not recolor colored source glyphs',()=>{
 const clean=new Uint8Array(16*16*4).fill(255), original=clean.slice(), A=[4,4,12,12];
 for(let y=6;y<10;y++)for(let x=6;x<10;x++){const i=(y*16+x)*4;original[i]=0;original[i+1]=0;original[i+2]=0;}
 assert.equal(splitNativeFromWhitePage(original,clean,16,A,{blackInk:true}),true);
 original[(6*16+6)*4+2]=170;
 assert.equal(splitNativeFromWhitePage(original,clean,16,A,{blackInk:true}),false);
});
test('PDF.js named resource dependency is non-positioning; malformed dependency rejects',()=>{
 const o={...ops,moveText:5,setCharSpacing:6,setWordSpacing:7,setFont:8,dependency:9};
 const transform=[0,-18,18,0,80,200],items=[{str:source,dir:'ltr',transform,width:54}];
 const viewport={width:300,height:200,scale:1,transform:[0,-1,-1,0,300,200],convertToPdfPoint:(x,y)=>[200-y,300-x]};
 const list={fnArray:[1,2,9,5,3,6,4],argsArray:[[],[new Float32Array([0,-18,18,0,62,200])],['g_font'],[0,1],[glyphs],[0],[]]};
 assert.equal(rotatedNativeFrame(source,items,list,o,viewport,270)?.stateBound,true);
 assert.equal(rotatedNativeFrame(source,items,{...list,argsArray:[[],list.argsArray[1],[null],...list.argsArray.slice(3)]},o,viewport,270),null);
});
test('state-bound move preserves the display-space transform for rotations 90 and 180',()=>{
 const o={...ops,moveText:5,setCharSpacing:6,setWordSpacing:7,setFont:8};
 const cases=[
  {rotation:90,first:[0,18,-18,0,80,42],transform:[0,18,-18,0,80,60],
   viewport:{width:300,height:200,scale:1,transform:[0,1,1,0,0,0],convertToPdfPoint:(x,y)=>[y,x]},
   expected:{only:3,rect:[60,62,114,84],displayHeight:18,stampOrigin:[84,60],stateBound:true}},
  {rotation:180,first:[-18,0,0,-18,238,80],transform:[-18,0,0,-18,220,80],
   viewport:{width:300,height:200,scale:1,transform:[-1,0,0,1,300,0],convertToPdfPoint:(x,y)=>[300-x,y]},
   expected:{only:3,rect:[80,62,134,84],displayHeight:18,stampOrigin:[220,84],stateBound:true}}
 ];
 for(const c of cases){
  const list={fnArray:[1,2,5,3,6,4],argsArray:[[],[new Float32Array(c.first)],[1,0],[glyphs],[0],[]]};
  assert.deepEqual(rotatedNativeFrame(source,[{str:source,dir:'ltr',width:54,transform:c.transform}],list,o,c.viewport,c.rotation),c.expected);
 }
});
test('font-scaled native basis is admitted only with explicit font size and unchanged entire origin',()=>{
 const o={...ops,moveText:5,setCharSpacing:6,setWordSpacing:7,setFont:8,dependency:9};
 const viewport={width:300,height:200,scale:1,transform:[0,-1,-1,0,300,200],convertToPdfPoint:(x,y)=>[200-y,300-x]};
 const transform=[0,-18,18,0,80,200],items=[{str:source,dir:'ltr',transform,width:54}];
 const list={fnArray:[1,2,8,5,3,6,4],argsArray:[[],[new Float32Array([0,-1,1,0,79,200])],['font',18],[0,1],[glyphs],[0],[]]};
 assert.equal(rotatedNativeFrame(source,items,list,o,viewport,270)?.stateBound,true);
 assert.equal(rotatedNativeFrame(source,[{...items[0],transform:[0,-18,18,0,80.2,200]}],list,o,viewport,270),null);
 assert.equal(rotatedNativeFrame(source,items,{...list,argsArray:[[],list.argsArray[1],['font',15],...list.argsArray.slice(3)]},o,viewport,270),null);
});
test('a contiguous unique two-operation native glyph group is one source row, not a loose substring',()=>{
 const o={...ops,moveText:5,setCharSpacing:6,setWordSpacing:7,setFont:8,dependency:9};
 const target='ABCD',transform=[0,-18,18,0,80,200],items=[{str:target,dir:'ltr',transform,width:54}];
 const viewport={width:300,height:200,scale:1,transform:[0,-1,-1,0,300,200],convertToPdfPoint:(x,y)=>[200-y,300-x]};
 const chars=x=>Array.from(x,unicode=>({unicode}));
 const list={fnArray:[1,2,3,6,3,4],argsArray:[[],[new Float32Array(transform)],[chars('AB')],[0],[chars('CD')],[]]};
 const frame=rotatedNativeFrame(target,items,list,o,viewport,270);
 assert.deepEqual(frame,{only:2,group:[2,4],rect:[100,102,154,124],displayHeight:18,stampOrigin:[76,200],stateBound:true});
 assert.equal(rotatedNativeFrame(target,items,{...list,fnArray:[1,2,3,999,3,4]},o,viewport,270),null);
 const two={fnArray:[...list.fnArray,...list.fnArray],argsArray:[...list.argsArray,...list.argsArray]};
 assert.equal(rotatedNativeFrame(target,items,two,o,viewport,270),null);
 const shifted={...two,argsArray:two.argsArray.slice()};shifted.argsArray[7]=[new Float32Array([0,-18,18,0,81,200])];
 assert.equal(rotatedNativeFrame(target,items,shifted,o,viewport,270),null);
 const mixed={fnArray:[1,2,3,4,...list.fnArray],argsArray:[[],[new Float32Array(transform)],[chars(target)],[],...list.argsArray]};
 assert.equal(rotatedNativeFrame(target,items,mixed,o,viewport,270),null);
});

test('rotated batch queue attempts every row with at most four per yield, never concurrent',async()=>{
 let count=0,yields=[],active=0,disposed=0;
 const queue=createRotatedNativeBatches({yieldBatch:async()=>{yields.push(count);}});
 const job=async()=>{assert.equal(active++,0);try{count++;return true;}finally{active--;disposed++;}};
 for(let i=0;i<10;i++)assert.equal(await queue.run(job),true);
 assert.deepEqual(yields,[4,8]);assert.equal(count,10);assert.equal(disposed,10);
});
test('rotated batch cancellation after four prevents later canvas work; failure still disposes',async()=>{
 let canceled=false,attempts=0,disposed=0;
 const queue=createRotatedNativeBatches({stopped:()=>canceled,yieldBatch:async()=>{canceled=true;}});
 for(let i=0;i<4;i++)await queue.run(async()=>{attempts++;try{return false;}finally{disposed++;}});
 assert.equal(await queue.run(async()=>{attempts++;return true;}),false);
 assert.equal(attempts,4);assert.equal(disposed,4);
});

test('cancel while a rotated proof owns canvases never publishes its result',async()=>{
 let canceled=false,release,disposed=0;
 const queue=createRotatedNativeBatches({stopped:()=>canceled});
 const pending=queue.run(async()=>{try{await new Promise(resolve=>{release=resolve;});return true;}finally{disposed++;}});
 assert.equal(await queue.run(async()=>{throw Error('concurrent proof');}),false);
 canceled=true;release();assert.equal(await pending,false);assert.equal(disposed,1);
});

test('rotated generic stamp crops only proven white edge away from exact native halo',()=>{
 const width=32,clean=new Uint8ClampedArray(width*32*4).fill(255),before=clean.slice(),rect=[3,3,28,22],protectedRect=[1,20,30,30];
 for(let y=6;y<15;y++)for(let x=6;x<24;x++){const i=(y*width+x)*4;before[i]=before[i+1]=before[i+2]=0;}
 assert.deepEqual(clipRotatedPaperToProtectedNative(before,clean,width,rect,[protectedRect],{blackInk:true}),[3,3,28,20]);
 assert.deepEqual(clipRotatedPaperToProtectedNative(before,clean,width,rect,[],{blackInk:true}),rect);
 assert.equal(clipRotatedPaperToProtectedNative(before,clean,width,rect,[[1,14,30,30]],{blackInk:true}),null);
 const art=clean.slice();art[(20*width+6)*4]=245;const glyph=before.slice();glyph[(20*width+6)*4]=0;assert.equal(clipRotatedPaperToProtectedNative(glyph,clean,width,rect,[protectedRect],{blackInk:true}),null);assert.equal(clipRotatedPaperToProtectedNative(before,art,width,rect,[protectedRect]),null);
 const pv={scale:2.7,convertToViewportPoint:(x,y)=>[y*2.7,x*2.7],convertToPdfPoint:(x,y)=>[y/2.7,x/2.7]};
 assert.deepEqual(displayProtectedRect([313.98,46.5,336,145],pv),[120,842,398,913]);
 assert.deepEqual(displayRectPdfBounds([125,786,393,842],pv),[786/2.7,125/2.7,842/2.7,393/2.7]);
});

test('a prior whitespace-only op on another baseline is not a duplicate substantive source',()=>{
 const o={...ops,moveText:5,setCharSpacing:6,setWordSpacing:7,setFont:8};
 const s='cleaning',transform=[0,18,-18,0,299.52,59.4],items=[{str:s,dir:'ltr',transform,width:67.1076}],viewport={width:1584,height:1224,scale:2,transform:[0,2,2,0,0,0],convertToPdfPoint:(x,y)=>[y/2,x/2],convertToViewportPoint:(x,y)=>[y*2,x*2]};
 const chars=x=>Array.from(x,unicode=>({unicode}));
 // Exact public diagnostic: previous blank at old line, then Td(-3.78,-1.2)
 // brings one real source glyph operation onto the uniquely attested line.
 const list={fnArray:[1,6,7,2,3,6,5,3,6,7,5,3,4],argsArray:[[],[0],[0],[[0,18,-18,0,277.92,127.44]],[chars(' ')],[0],[-3.78,-1.2],[chars(' cleaning')],[0],[0],[.507,-1.2],[chars('half of ')],[]]};
 const frame=rotatedNativeFrame(s,items,list,o,viewport,90);assert.equal(frame?.only,7);assert.equal(frame?.group,undefined);assert.equal(frame?.stateBound,true);
 // A true extra exact glyph op remains an independent duplicate, even if on a different baseline.
 const duplicate={fnArray:[...list.fnArray,1,2,3,4],argsArray:[...list.argsArray,[],[[0,18,-18,0,340,80]],[chars(s)],[]]};assert.equal(rotatedNativeFrame(s,items,duplicate,o,viewport,90),null);
 // A real two-substantive-op competing sequence cannot disappear with whitespace trimming.
 const realGroup={fnArray:[...list.fnArray,1,2,3,6,3,4],argsArray:[...list.argsArray,[],[[0,18,-18,0,340,80]],[chars('clean')],[0],[chars('ing')],[]]};assert.equal(rotatedNativeFrame(s,items,realGroup,o,viewport,90),null);
});

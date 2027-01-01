import test from 'node:test';
import assert from 'node:assert/strict';
import {rotatedNativeFrame,rotatedTerminalNativeFrame,sameRotatedTerminalCursor,rotatedNativeAdjacentGlyphCandidate,rotatedPredecessorInkWitness,sameRotatedAdjacentGlyph,splitNativeFromWhitePage,createRotatedNativeBatches,displayProtectedRect,clipRotatedPaperToProtectedNative,recoverRotatedPaperInkOverhang,captureRotatedPaperRow,displayRectPdfBounds} from '../src/rotated-native-frame.mjs';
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


test('state-bound measured glyph overhang admits only exact contained own ink and disjoint neighbours',()=>{
 const o={...ops,moveText:5,setCharSpacing:6,setWordSpacing:7,setFont:8};
 const transform=[0,-18,18,0,80,200],items=[{str:source,dir:'ltr',transform,width:54}];
 const viewport={width:300,height:200,scale:1,transform:[0,-1,-1,0,300,200],convertToPdfPoint:(x,y)=>[200-y,300-x]};
 const list={fnArray:[1,2,3,5,3,6,4],argsArray:[[],[new Float32Array([0,-18,18,0,62,200])],[[{unicode:'x'}]],[0,1],[glyphs],[0],[]]};
 const frame=rotatedNativeFrame(source,items,list,o,viewport,270);assert.ok(frame?.stateBound);
 const width=300,clean=new Uint8Array(width*200*4).fill(255),before=clean.slice();
 const black=(a,x,y)=>a.fill(0,(y*width+x)*4,(y*width+x)*4+3);
 for(let y=108;y<115;y++)for(let x=130;x<155;x++)black(before,x,y);
 const args={before,clean,width,frame,source,items,list,ops:o,viewport,rotation:270};
 assert.equal(clipRotatedPaperToProtectedNative(before,clean,width,frame.rect,[],{blackInk:true}),null);
 assert.deepEqual(recoverRotatedPaperInkOverhang(args),[100,102,155,124]);
 const outside=before.slice();black(outside,155,111);assert.equal(recoverRotatedPaperInkOverhang({...args,before:outside}),null);
 const color=before.slice();color[(110*width+154)*4+2]=40;assert.equal(recoverRotatedPaperInkOverhang({...args,before:color}),null);
 const art=clean.slice();art[(110*width+145)*4]=244;assert.equal(recoverRotatedPaperInkOverhang({...args,clean:art}),null);
 assert.equal(recoverRotatedPaperInkOverhang({...args,blockers:[[154,109,160,115]]}),null);
 const neighbor={str:'other',dir:'ltr',transform:[0,-18,18,0,80,146],width:20};
 assert.equal(recoverRotatedPaperInkOverhang({...args,items:[...items,neighbor]}),null);
 assert.equal(recoverRotatedPaperInkOverhang({...args,items:[...items,items[0]]}),null);
 assert.equal(recoverRotatedPaperInkOverhang({...args,items:[...items,{str:'other',transform:[0]}]}),null);
 assert.equal(recoverRotatedPaperInkOverhang({...args,frame:{...frame,stateBound:false}}),null);
 assert.equal(recoverRotatedPaperInkOverhang({...args,frame:{...frame,rect:[99,102,154,124]}}),null);
 assert.equal(recoverRotatedPaperInkOverhang({...args,before:clean}),null);
});


test('rotated native paint captures source target page and ordered native rows across async work',()=>{
 const fresh=()=>{const first={text:'Sample label',orig:'Sample label',tr:'測試標示',boxes:[{x:1,y:2,w:3,h:4,noOverlay:true}]};return {section:{p:4,view:{rotation:90,viewBox:[0,0,612,792]},units:[first,{text:'other'}]},first};};
 for(const mutate of [({first})=>{first.tr='其他';},({first})=>{first.orig='foreign';},({first})=>{first.boxes[0].x++;},({first})=>{first.boxes=[{...first.boxes[0]}];},({section})=>{section.units.reverse();},({section})=>{section.units.push({text:'extra'});},({section})=>{section.p++;},({section})=>{section.view.viewBox[0]++;}]){
  const f=fresh(),plan=captureRotatedPaperRow(f.section,f.first);assert.ok(plan?.current());mutate(f);assert.equal(plan.current(),false);
 }
 const f=fresh();let stopped=false;const plan=captureRotatedPaperRow(f.section,f.first,{stopped:()=>stopped});assert.ok(plan?.current());stopped=true;assert.equal(plan.current(),false);
});


test('rotated setFlatness admits only finite PDF.js no-op state without changing font or spacing ownership',()=>{
 const o={...ops,moveText:5,setCharSpacing:6,setWordSpacing:7,setFont:8,setFlatness:9};
 const transform=[0,-18,18,0,80,200],items=[{str:source,dir:'ltr',transform,width:54}];
 const viewport={width:300,height:200,scale:1,transform:[0,-1,-1,0,300,200],convertToPdfPoint:(x,y)=>[200-y,300-x]};
 const list={fnArray:[1,2,9,5,3,9,4],argsArray:[[],[new Float32Array([0,-18,18,0,62,200])],[1],[0,1],[glyphs],[0],[]]};
 assert.equal(rotatedNativeFrame(source,items,list,{...o,setFlatness:undefined},viewport,270),null,'prior dialect');
 assert.deepEqual(rotatedNativeFrame(source,items,list,o,viewport,270),{only:4,rect:[100,102,154,124],displayHeight:18,stampOrigin:[76,200],stateBound:true});
 for(const at of [2,5])for(const value of [[],[NaN],[-1],[101],[1,0],['1']]){
  const argsArray=list.argsArray.slice();argsArray[at]=value;assert.equal(rotatedNativeFrame(source,items,{...list,argsArray},o,viewport,270),null);
 }
 assert.equal(rotatedNativeFrame(source,items,{...list,fnArray:[1,2,999,5,3,9,4]},o,viewport,270),null);
 assert.equal(rotatedNativeFrame(source,items,{...list,fnArray:[1,2,9,6,3,9,4]},o,viewport,270),null,'spacing is not a positioning reset');
 assert.equal(rotatedNativeFrame(source,items,{...list,fnArray:[1,2,9,8,3,9,4]},o,viewport,270),null,'font is not a positioning reset');
 assert.equal(rotatedNativeFrame(source,[{...items[0],transform:[0,-18,18,0,81,200]}],list,o,viewport,270),null);
 assert.equal(rotatedNativeFrame(source,[...items,...items],list,o,viewport,270),null);
});

test('actual rotated PDF leading-move reset binds only the exact following native operator',async()=>{
 const {PDFDocument,StandardFonts,PDFOperator,PDFNumber,degrees,beginText,endText,setFontAndSize,setTextMatrix,showText}=await import('pdf-lib');
 const {getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const pdf=await PDFDocument.create(),page=pdf.addPage([612,792]),font=await pdf.embedFont(StandardFonts.Helvetica),key=page.node.newFontDictionary(font.name,font.ref);
 page.setRotation(degrees(90));
 // The preceding line inherits font from an earlier text object. Only the
 // following line has a local exact font plus TD (not an advanced cursor).
 page.pushOperators(beginText(),setFontAndSize(key,18),endText(),beginText(),PDFOperator.of('i',[PDFNumber.of(0)]),
  setTextMatrix(0,1,-1,0,150,40),showText(font.encodeText('Adjacent sample')),setFontAndSize(key,18),
  PDFOperator.of('TD',[PDFNumber.of(0),PDFNumber.of(-21.6)]),showText(font.encodeText('Target sample')),endText());
 const task=getDocument({data:await pdf.save(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const d=await task.promise,p=await d.getPage(1),items=(await p.getTextContent()).items,viewport=p.getViewport({scale:2.7}),list=await p.getOperatorList();
  const target='Target sample',it=items.find(x=>x.str===target),td=list.fnArray.indexOf(OPS.setLeadingMoveText);
  assert.deepEqual(it.transform,[0,18,-18,0,171.6,40]);assert.deepEqual(list.argsArray[td],[0,-21.6]);
  assert.equal(list.fnArray[td+1],OPS.showText);
  const call=(l=list,sourceItems=items,op=OPS)=>rotatedNativeFrame(target,sourceItems,l,op,viewport,90);
  assert.equal(call(list,items,{...OPS,setLeadingMoveText:undefined}),null,'prior dialect');
  const frame=call();assert.ok(frame?.stateBound);assert.equal(frame.only,td+1);assert.deepEqual(frame.group??[frame.only],[td+1]);
  assert.equal(rotatedNativeFrame('Adjacent sample',items,list,OPS,viewport,90),null);
  const replaceArg=(i,value)=>{const argsArray=list.argsArray.slice();argsArray[i]=value;return {...list,argsArray};};
  const fnArray=list.fnArray.slice();fnArray[td-4]=OPS.setTextRenderingMode;
  const variants=[
   [replaceArg(td,[0,-22.6])],[replaceArg(td,[0,NaN])],
   [replaceArg(td-1,[list.argsArray[td-1][0],17])],
   [{...list,fnArray}],[list,[...items,it]],
   [replaceArg(td-3,[[0,1,-1,0,150.8,40]])]
  ];
  for(const args of variants)assert.equal(call(...args),null);
  const delayed={fnArray:[...list.fnArray.slice(0,td+1),OPS.setCharSpacing,...list.fnArray.slice(td+1)],
   argsArray:[...list.argsArray.slice(0,td+1),[0],...list.argsArray.slice(td+1)]};
  assert.equal(call(delayed),null,'rotated TD is only an immediate typed reset');
  const split=list.argsArray[td+1][0],half=Math.floor(split.length/2);
  assert.ok(half>0&&split.slice(0,half).map(v=>v?.unicode??'').join('')&&split.slice(half).map(v=>v?.unicode??'').join(''));
  const grouped={fnArray:[...list.fnArray.slice(0,td+1),OPS.showText,OPS.setCharSpacing,OPS.showText,...list.fnArray.slice(td+2)],
   argsArray:[...list.argsArray.slice(0,td+1),[split.slice(0,half)],[0],[split.slice(half)],...list.argsArray.slice(td+2)]};
  assert.equal(call(grouped),null,'TD single-op proof cannot admit a multi-showText owner');
 }finally{await task.destroy();}
});

test('separate rotated line with one unmapped preceding glyph requires its own physical exclusion witness',()=>{
 const o={...ops,moveText:5,setCharSpacing:6,setWordSpacing:7,setFont:8};
 const transform=[0,18,-18,0,80,60],items=[{str:source,dir:'ltr',transform,width:54}];
 const viewport={width:300,height:200,scale:1,transform:[0,1,1,0,0,0],convertToPdfPoint:(x,y)=>[y,x],convertToViewportPoint:(x,y)=>[y,x]};
 const predecessor={unicode:'',fontChar:'x',width:278,isSpace:false,isInFont:false,isRotated:false,accent:null};
 const list={fnArray:[1,2,3,5,3,6,4],argsArray:[[],[new Float32Array([0,18,-18,0,62,42])],[[predecessor]],[1,-1],[glyphs],[0],[]]};
 assert.equal(rotatedNativeFrame(source,items,list,o,viewport,90),null);
 const frame=rotatedNativeAdjacentGlyphCandidate(source,items,list,o,viewport,90);
 assert.deepEqual(frame,{only:4,rect:[60,62,114,84],displayHeight:18,stampOrigin:[84,60],stateBound:true,adjacentGlyph:2});
 assert.equal(sameRotatedAdjacentGlyph(frame,list,list,o),true);
 const changed={...list,argsArray:[...list.argsArray.slice(0,2),[[{...predecessor,fontChar:'y'}]],...list.argsArray.slice(3)]};
 assert.equal(sameRotatedAdjacentGlyph(frame,list,changed,o),false);
 // Compensated target displacement leaves the selected frame unchanged,
 // but moves the independent predecessor. Never accept that rebound.
 const moved={...list,argsArray:[[],[new Float32Array([0,18,-18,0,44,42])],[[predecessor]],[1,-2],[glyphs],[0],[]]};
 assert.deepEqual(rotatedNativeAdjacentGlyphCandidate(source,items,moved,o,viewport,90),frame);
 assert.equal(sameRotatedAdjacentGlyph(frame,list,moved,o),false);
 const fonted={...list,fnArray:[8,...list.fnArray],argsArray:[['fixture-font-a',18],...list.argsArray]};
 const fontDrift={...fonted,argsArray:[['fixture-font-b',18],...list.argsArray]};
 const fontFrame=rotatedNativeAdjacentGlyphCandidate(source,items,fonted,o,viewport,90);
 assert.ok(fontFrame);assert.equal(sameRotatedAdjacentGlyph(fontFrame,fonted,fonted,o),true);
 assert.equal(sameRotatedAdjacentGlyph(fontFrame,fonted,fontDrift,o),false);
 // Inherited paint/clip state is part of the same exact counterfactual.
 const paintOps={...o,setFillRGBColor:9,setGState:10,constructPath:11,clip:12,endPath:13};
 const painted={fnArray:[9,10,11,12,13,...list.fnArray],argsArray:[['#000000'],[[['ca',1],['CA',1]]],[[0,1,2],[0,0,300,200]],[],[],...list.argsArray]};
 const paintFrame=rotatedNativeAdjacentGlyphCandidate(source,items,painted,paintOps,viewport,90);
 assert.ok(paintFrame);
 assert.equal(sameRotatedAdjacentGlyph(paintFrame,painted,painted,paintOps),true);
 for(const [index,value] of [[0,['#ff0000']],[1,[[['ca',.5],['CA',1]]]],[2,[[0,1,2],[0,0,299,200]]]]){
  const argsArray=painted.argsArray.slice();argsArray[index]=value;
  const drift={...painted,argsArray};
  assert.deepEqual(rotatedNativeAdjacentGlyphCandidate(source,items,drift,paintOps,viewport,90),paintFrame);
  assert.equal(sameRotatedAdjacentGlyph(paintFrame,painted,drift,paintOps),false);
 }

 // A later drawing state may otherwise fake predecessor-only pixel changes.
 const later={...list,fnArray:[...list.fnArray,9],argsArray:[...list.argsArray,['#000000']]};
 const laterFrame=rotatedNativeAdjacentGlyphCandidate(source,items,later,paintOps,viewport,90);
 assert.ok(laterFrame);
 assert.equal(sameRotatedAdjacentGlyph(laterFrame,later,{...later,argsArray:[...list.argsArray,['#ff0000']]},paintOps),false);
 let getterCalls=0;
 const accessor=['#000000'];Object.defineProperty(accessor,0,{enumerable:true,configurable:true,get(){getterCalls++;return '#000000';}});
 const accessorGraph={...painted,argsArray:[accessor,...painted.argsArray.slice(1)]};
 assert.equal(sameRotatedAdjacentGlyph(paintFrame,painted,accessorGraph,paintOps),false);
 assert.equal(getterCalls,0);
 assert.equal(rotatedNativeAdjacentGlyphCandidate(source,items,accessorGraph,paintOps,viewport,90),null);
 assert.equal(getterCalls,0);
 const matrixAccessor=Array.from(list.argsArray[1][0]);
 Object.defineProperty(matrixAccessor,4,{enumerable:true,configurable:true,get(){getterCalls++;return 62;}});
 const unsafeMatrix={...list,argsArray:[[],[matrixAccessor],...list.argsArray.slice(2)]};
 assert.equal(rotatedNativeAdjacentGlyphCandidate(source,items,unsafeMatrix,o,viewport,90),null);
 assert.equal(getterCalls,0);
 const getterList={...list};Object.defineProperty(getterList,'argsArray',{enumerable:true,get(){getterCalls++;return list.argsArray;}});
 assert.equal(rotatedNativeAdjacentGlyphCandidate(source,items,getterList,o,viewport,90),null);
 assert.equal(sameRotatedAdjacentGlyph(frame,list,getterList,o),false);
 assert.equal(getterCalls,0);
 const mutable={...list,argsArray:list.argsArray.map(v=>v)};
 const originalFrame=rotatedNativeAdjacentGlyphCandidate(source,items,mutable,o,viewport,90);
 mutable.argsArray=moved.argsArray;
 assert.equal(sameRotatedAdjacentGlyph(originalFrame,mutable,mutable,o),false);


 for(const mutated of [
  {...list,argsArray:[...list.argsArray.slice(0,2),[[{...predecessor,isSpace:true}]],...list.argsArray.slice(3)]},
  {...list,argsArray:[...list.argsArray.slice(0,2),[[{...predecessor,fontChar:' '}]],...list.argsArray.slice(3)]},
  {...list,argsArray:[...list.argsArray.slice(0,2),[[{...predecessor,unicode:'x'}]],...list.argsArray.slice(3)]},
  {...list,fnArray:[1,6,...list.fnArray.slice(2)]},
  {...list,fnArray:[...list.fnArray,2,3,4],argsArray:[...list.argsArray,[transform],[glyphs],[]]},
 ])assert.equal(rotatedNativeAdjacentGlyphCandidate(source,items,mutated,o,viewport,90),null);
 assert.equal(rotatedNativeAdjacentGlyphCandidate(source,[...items,...items],list,o,viewport,90),null);
 // Same-baseline alias remains held even though selected full matrix agrees.
 const same={...list,argsArray:[[],[new Float32Array([0,18,-18,0,80,42])],[[predecessor]],[1,0],[glyphs],[0],[]]};
 assert.equal(rotatedNativeAdjacentGlyphCandidate(source,items,same,o,viewport,90),null);
 const clean=new Uint8Array(300*200*4).fill(255),before=clean.slice(),pix=(x,y)=>4*(y*300+x);
 before[pix(40,40)]=0;before[pix(40,40)+1]=0;before[pix(40,40)+2]=0;
 assert.equal(rotatedPredecessorInkWitness(before,clean,300,frame,1),'verified');
 assert.equal(rotatedPredecessorInkWitness(clean,clean,300,frame,1),'unproved');
 const overlap=before.slice();overlap[pix(59,62)]=0;
 assert.equal(rotatedPredecessorInkWitness(overlap,clean,300,frame,1),'overlap');
 const nonopaque=clean.slice();nonopaque[pix(40,40)+3]=1;
 assert.equal(rotatedPredecessorInkWitness(before,nonopaque,300,frame,1),'unproved');
 assert.equal(rotatedPredecessorInkWitness(before,clean,300,{...frame,adjacentGlyph:frame.only},1),'unproved');
});

test('terminal-only rotated cursor derives preceding glyph advance without omitting another owner',()=>{
 const o={...ops,moveText:5,setCharSpacing:6,setWordSpacing:7,setFont:8,dependency:9,setHScale:10,setTextRise:11,setTextRenderingMode:12,setGState:13};
 const glyph=(unicode,width,isSpace=false)=>({unicode,fontChar:unicode,width,isSpace,isInFont:true,isRotated:false,accent:null});
 const a=[glyph('X',500),glyph('P',500),glyph('Y',500),glyph(' ',250,true)],b=[glyph('X',500),glyph('Y',500)];
 const tm=[0,-1,1,0,80,210],source='XY',font={fontMatrix:[.001,0,0,.001,0,0],vertical:false,isType3Font:false};
 // 20*.001*(500+500+500+250)+4*1=39; text cursor y=210-39.
 const items=[{str:source,dir:'ltr',transform:[0,-20,20,0,80,171],width:20}];
 const viewport={width:300,height:200,scale:1,transform:[0,-1,-1,0,300,200],convertToPdfPoint:(x,y)=>[200-y,300-x]};
 const list={fnArray:[o.beginText,o.setFont,o.setCharSpacing,o.setWordSpacing,o.setTextMatrix,o.showText,o.setCharSpacing,o.showText,o.endText],argsArray:[null,['f',20],[1],[0],[tm],[a],[0],[b],null]};
 const read=(candidate=list,owner=items,resolve=()=>font)=>rotatedTerminalNativeFrame(source,owner,candidate,o,viewport,270,resolve);
 assert.equal(rotatedNativeFrame(source,items,list,o,viewport,270),null);
 const frame=read();assert.equal(frame?.terminalCursor,true);assert.equal(frame?.only,7);assert.equal(frame?.group,undefined);assert.equal(sameRotatedTerminalCursor(frame,list,list),true);
 const arg=(i,value)=>{const argsArray=list.argsArray.slice();argsArray[i]=value;return {...list,argsArray};};
 const fn=(i,op)=>{const fnArray=list.fnArray.slice();fnArray[i]=op;return {...list,fnArray};};
 assert.equal(read(fn(8,o.showText)),null); // no following same-BT glyph
 assert.equal(read(fn(3,o.setHScale)),null);
 assert.equal(read(fn(3,o.setTextRise)),null);
 assert.equal(read(arg(2,[Infinity])),null);
 assert.equal(read(arg(5,[[{...a[0],width:505},...a.slice(1)]])),null);
 assert.equal(read(arg(5,[[a[0],20,...a.slice(1)]])),null); // unproved TJ operand
 assert.equal(read(list,items,()=>({...font,vertical:true})),null);
 assert.equal(read(list,items,()=>({...font,isType3Font:true})),null);
 assert.equal(read(list,items,()=>({...font,fontMatrix:[.002,0,0,.001,0,0]})),null);
 assert.equal(read(list,[...items,...items]),null);
 assert.equal(sameRotatedTerminalCursor(frame,list,arg(6,[1])),false);
 // Prior implementation accepted all of these selected-show substitutions.
 for(const bad of [
  [[...b,{...b[0],unicode:'',fontChar:'Z'}]],[[...b,20]],
  [[{...b[0],isRotated:true},b[1]]],[b,[]],
  [[{...b[0],width:501},b[1]]],[[{...b[0],fontChar:'Z'},b[1]]],
  [[{...b[0],isInFont:false},b[1]]],[[{...b[0],accent:{}},b[1]]],
  [[{...b[0],vmetric:[1,2,3]},b[1]]],[[{...b[0],operatorListId:'x'},b[1]]],
 ])assert.equal(read(arg(7,bad)),null);
 assert.equal(read(list,[{...items[0],width:20.001}]),null);
});

import {rotatedNativeAsciiSpaceFrame,sameRotatedAsciiSpaceSource} from '../src/rotated-native-frame.mjs';
import {rotatedNativeAsciiSpaceSource} from '../src/native-artwork-source.mjs';
test('collapsed ASCII spaces bind one whole native glyph operation, not visual whitespace or extra paint',()=>{
 const o={...ops,moveText:5,setCharSpacing:6,setWordSpacing:7,setFont:8,setFillRGBColor:9,clip:10};
 const text='Sample label',transform=[0,-18,18,0,80,200],items=[{str:text,dir:'ltr',transform,width:54,fontName:'font'}];
 const viewport={width:300,height:200,scale:1,transform:[0,-1,-1,0,300,200],convertToPdfPoint:(x,y)=>[200-y,300-x],convertToViewportPoint:(x,y)=>[300-y,200-x]};
 const chars=s=>[...s].map(unicode=>({unicode,width:278,isSpace:false,isInFont:false}));
 const list={fnArray:[1,8,2,3,6,4],argsArray:[[],['font',18],[new Float32Array(transform)],[chars('Sample  label')],[0],[]]};
 assert.equal(rotatedNativeFrame(text,items,list,o,viewport,270),null);
 const proof=rotatedNativeAsciiSpaceSource(text,items,list,o,viewport,270);assert.ok(proof);assert.equal(proof.only,3);assert.equal(proof.normalizedAsciiSpaces,true);assert.equal(sameRotatedAsciiSpaceSource(proof,list,structuredClone(list)),true);
 for(const raw of ['Sample\t label','Sample\u00a0 label','Sample  Xlabel']){const changed=structuredClone(list);changed.argsArray[3]=[chars(raw)];assert.equal(rotatedNativeAsciiSpaceSource(text,items,changed,o,viewport,270),null);}
 const duplicate={fnArray:[...list.fnArray,...list.fnArray],argsArray:[...list.argsArray,...list.argsArray]};assert.equal(rotatedNativeAsciiSpaceFrame(text,items,duplicate,o,viewport,270),null);
 const foreign=structuredClone(list);foreign.argsArray[1]=['other',18];assert.equal(rotatedNativeAsciiSpaceSource(text,items,foreign,o,viewport,270),null);assert.equal(sameRotatedAsciiSpaceSource(proof,list,foreign),false);
 const shifted=structuredClone(list);shifted.argsArray[2][0][4]+=1;assert.equal(sameRotatedAsciiSpaceSource(proof,list,shifted),false);
 const hidden=structuredClone(list);hidden.argsArray[3][0].splice(1,0,{unicode:'',width:556,isSpace:false,isInFont:false});assert.equal(rotatedNativeAsciiSpaceSource(text,items,hidden,o,viewport,270),null);
 const width=16,A=[4,4,12,12],clean=new Uint8Array(width*width*4).fill(255),before=clean.slice();for(let y=6;y<10;y++)for(let x=6;x<10;x++)before.fill(0,(y*width+x)*4,(y*width+x)*4+3);
 assert.ok(clipRotatedPaperToProtectedNative(before,clean,width,A,[],{blackInk:true}));
 assert.equal(clipRotatedPaperToProtectedNative(before,clean,width,A,[[6,6,8,8]],{blackInk:true}),null);
 before[0]=0;assert.equal(clipRotatedPaperToProtectedNative(before,clean,width,A,[],{blackInk:true}),null);
});
test('actual rotated layout first-incomplete phase stays typed and normalized unknown ink never reaches physical paint',async()=>{
 const {readFile}=await import('node:fs/promises'),src=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),start=src.indexOf('async function placeRotatedNativePaper(t)'),end=src.indexOf('let recoveredRaw',start),body=src.slice(start,end);
 assert.deepEqual([...body.matchAll(/stage\('([^']+)'\)/gu)].map(x=>x[1]),['source-precondition','source-current','source-render','source-frame','normalized-space-ink-held','protected-region','predecessor-omission','selected-omission','source-pixels','target-geometry','target-fit','target-stamp']);
 assert.match(body,/if\(frame\.normalizedAsciiSpaces===true\)\{stage\('normalized-space-ink-held'\);return false;\}[\s\S]*?await originalPage\.render/u);
 assert.match(body,/clipRotatedPaperToProtectedNative\(before,after,canvas\.width,frame\.rect,blockers,/u);
 assert.match(body,/procedureGuards\.push\(inherited\?\(\)=>live\(\)&&inheritedCurrent\(\):live\)/u);
 assert.match(body,/if\(!inheritedCurrent\(\)\|\|!inheritedDisplay\.sealForOutput\(\)\)return false;/u);
 assert.match(src,/rotatedStage\?\{rotatedDiagnostic:\{stage:rotatedStage\}\}:\{\}/u);
});


test('inherited source proof retains same completed list through exact one-way canvas disposal only',async()=>{
 const {rotatedInheritedDisplayList}=await import('../src/rotated-native-frame.mjs');
 const fixture=()=>{const canvas={width:270,height:216},viewport={scale:2.7,rotation:90,width:270,height:216,transform:[0,2.7,2.7,0,0,0]},list={fnArray:[1],argsArray:[null],lastChunk:true},page={rotate:90,pageNumber:1,objs:{},commonObjs:{},getViewport:()=>viewport};
  const internal={commonObjs:page.commonObjs,objs:page.objs,_pageIndex:0,params:{canvas,viewport,background:'white',transform:null},_operationsFilter:null,running:false,cancelled:false,graphicsReady:true,operatorList:list,operatorListIdx:1},renderTask={_internalRenderTask:internal};
  const p=rotatedInheritedDisplayList({page,renderTask,canvas,viewport,current:()=>true});assert.ok(p);return {p,canvas,list,internal};};
 const a=fixture();a.canvas.width=a.canvas.height=0;assert.equal(a.p.current(),false);assert.equal(a.p.sealForOutput(),false);
 const b=fixture();assert.equal(b.p.sealForOutput(),true);assert.equal(b.p.current(),true);b.canvas.width=b.canvas.height=0;assert.equal(b.p.current(),true);b.canvas.width=270;b.canvas.height=216;assert.equal(b.p.current(),false);b.canvas.width=b.canvas.height=0;assert.equal(b.p.current(),false);
 const c=fixture();assert.equal(c.p.sealForOutput(),true);c.canvas.width=c.canvas.height=0;c.list.argsArray[0]=[1];assert.equal(c.p.current(),false);c.list.argsArray[0]=null;assert.equal(c.p.current(),false);
});
test('long exact rotated source is determined by current unique SHOW and page geometry, not a character count',()=>{
 const text='Complete source content '.repeat(12).trim(),chars=[...text].map(unicode=>({unicode})),transform=[0,-18,18,0,80,200],items=[{str:text,dir:'ltr',transform,width:780}];
 const viewport={width:1000,height:200,scale:1,transform:[0,-1,-1,0,300,200],convertToPdfPoint:(x,y)=>[200-y,300-x]};
 const list={fnArray:[1,2,3,4],argsArray:[[],[new Float32Array(transform)],[chars],[]]};
 assert.ok(rotatedNativeFrame(text,items,list,ops,viewport,270));
 assert.equal(rotatedNativeFrame(text,[...items,...items],list,ops,viewport,270),null);
 assert.equal(rotatedNativeFrame(text,items,list,ops,{...viewport,width:800},270),null);
});

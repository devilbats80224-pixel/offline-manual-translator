import test from 'node:test';
import assert from 'node:assert/strict';
import * as island from '../src/native-white-island.mjs';
const OPS=Object.fromEntries(['beginText','setFont','setTextMatrix','setFillRGBColor','setStrokeRGBColor','showText','endText','setTextRenderingMode'].map((k,i)=>[k,i+1]));
const item={str:'Speed',dir:'ltr',transform:[11,0,0,11,109,327],width:27,height:11};
const b={x:109,y:327,w:27,h:11};
const list={fnArray:[1,2,3,4,5,6,7],argsArray:[null,['f1',11],[[1,0,0,1,109,327]],['#000000'],['#000000'],[[...item.str].map(unicode=>({unicode}))],null]};
test('bind exact native black fill glyph only, not an alternate item, ambiguous drawing or unverified rendering mode',()=>{
 assert.equal(island.nativeBlackLabelOp('Speed',b,[item],list,OPS),5);
 assert.equal(island.nativeBlackLabelOp('Speed',b,[item,item],list,OPS),null);
 assert.equal(island.nativeBlackLabelOp('Speed',{...b,y:328},[item],list,OPS),null);
 assert.equal(island.nativeBlackLabelOp('Speed',b,[item],{...list,fnArray:[1,2,3,4,8,6,7]},OPS),null);
 assert.equal(island.nativeBlackLabelOp('Speed',b,[item],{...list,argsArray:list.argsArray.map((x,i)=>i===3?['#334455']:x)},OPS),null);
 assert.equal(island.nativeBlackLabelOp('Speed 10 nm',b,[item],list,OPS),null);
});
test('a removed native glyph must reveal all-white RGBA with existing art and edge ink refused',()=>{
 const w=28,h=16;const bg=new Uint8ClampedArray(w*h*4).fill(255),normal=bg.slice();
 for(let y=4;y<12;y++)for(let x=5;x<20;x++)normal.fill(20,(y*w+x)*4,(y*w+x)*4+3);
 assert.equal(island.opaquePaperAfterGlyphRemoval(normal,bg,w,h),true);
 const graphic=bg.slice();graphic[8]=254;
 assert.equal(island.opaquePaperAfterGlyphRemoval(normal,graphic,w,h),false);
 const subpixel=normal.slice();subpixel[(7*w+7)*4+1]=102;
 assert.equal(island.opaquePaperAfterGlyphRemoval(subpixel,bg,w,h),false);
 assert.equal(island.opaquePaperAfterGlyphRemoval(subpixel,bg,w,h,{boundBlackPdfOp:true}),true);
 assert.equal(island.opaquePaperAfterGlyphRemoval(subpixel,graphic,w,h,{boundBlackPdfOp:true}),false);
 const edge=normal.slice();edge[0]=0;
 assert.equal(island.opaquePaperAfterGlyphRemoval(edge,bg,w,h),false);
 assert.equal(island.opaquePaperAfterGlyphRemoval(bg,bg,w,h),false);
});
test('a proved paper island can display the approved native caution label without its duplicate English gloss',()=>{
 const whole={source:'CAUTION',reading:'注意（CAUTION）'};
 assert.equal(island.nativePaperSafetyLabel?.(whole),null);
 assert.equal(island.nativePaperSafetyLabel?.({...whole,boundOpaquePaper:true}),'注意');
 assert.equal(island.nativePaperSafetyLabel?.({...whole,reading:'注意'}),null);
 assert.equal(island.nativePaperSafetyLabel?.({...whole,reading:'注意',boundOpaquePaper:true}),'注意');
 for(const [source,reading] of [['WARNING','警告（WARNING）'],['CAUTION:','注意（CAUTION）'],['CAUTION','注意（CAUTION） 高壓'],['CAUTION','警告（CAUTION）'],['CAUTION','警告'],['WARNING','注意'],['CAUTION:','注意'],['CAUTION','注意 高壓'],['CAUTION 15 nm','注意（CAUTION） 15 nm']])
  assert.equal(island.nativePaperSafetyLabel?.({source,reading,boundOpaquePaper:true}),null);
});
test('only an exact usable native caution row proposes paper-only placement',()=>{
 const seen=[],unit={orig:'CAUTION',text:'CAUTION',boxes:[{x:1,y:2,w:53,h:14}],put:t=>seen.push(t)};
 const reading='注意（CAUTION）', place=island.proposeNativePaperSafetyLabel;
 assert.equal(typeof place,'function');
 for(const [u,text,options] of [
  [unit,reading,{nativePdf:false}],[unit,reading,{nativePdf:true,rejected:true}],
  [{...unit,orig:'WARNING',text:'WARNING'},'警告（WARNING）',{nativePdf:true}],
  [{...unit,boxes:[{...unit.boxes[0],noOverlay:true}]},reading,{nativePdf:true}],
  [{...unit,boxes:[...unit.boxes,...unit.boxes]},reading,{nativePdf:true}],
  [unit,reading+' 有高壓',{nativePdf:true}],
 ])assert.equal(place(u,text,options),false);
 assert.deepEqual(seen,[]);
 assert.equal(place(unit,reading,{nativePdf:true}),true);
 assert.deepEqual(seen,[reading]);
 assert.equal(place(unit,'注意',{nativePdf:true}),true);
 assert.equal(place(unit,'注意',{nativePdf:true,rejected:true}),false);
 assert.deepEqual(seen,[reading,'注意']);
});
test('every unique current native paper owner can be attempted, without per-page quotas',()=>{
 const budget=island.nativeWhiteIslandBudget();
 for(let i=0;i<40;i++){assert.equal(budget.canTry(i),true);assert.equal(budget.take(i),true);assert.equal(budget.take(i),false);}
 assert.equal(budget.take(-1),false);assert.equal(budget.take('foreign'),false);
});
test('independently bound actual native ink can be sparse or dense without a ratio threshold',()=>{
 const w=20,h=20,bg=new Uint8ClampedArray(w*h*4).fill(255),sparse=bg.slice(),dense=bg.slice();
 sparse.set([0,0,0,255],(w+1)*4);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)dense.set([0,0,0,255],(y*w+x)*4);
 assert.ok(island.opaquePaperAfterGlyphRemoval(sparse,bg,w,h));
 assert.ok(island.opaquePaperAfterGlyphRemoval(dense,bg,w,h));
 const truncated=sparse.slice();truncated[0]=0;truncated[1]=0;truncated[2]=0;assert.equal(island.opaquePaperAfterGlyphRemoval(truncated,bg,w,h),false);
});
test('only a safety heading can bind a proved single black Artifact show with a unit font matrix',()=>{
 const ops={...OPS,beginMarkedContentProps:21,endMarkedContent:22,dependency:23,setCharSpacing:24,save:25,restore:26,transform:27,paintFormXObjectBegin:28,paintFormXObjectEnd:29};
 const reading='注意（CAUTION）';
 const caution={...item,str:'CAUTION'};
 const seq=['beginText','beginMarkedContentProps','setFillRGBColor','dependency','setFont','setCharSpacing','setTextMatrix','showText','endMarkedContent','endText'];
 const a=[null,['Artifact',null],['#000000'],['f1'],['f1',1],[-.0002],[Float32Array.of(11,0,0,11,109,327)],[[...caution.str].map(unicode=>({unicode}))],null,null];
 const source={fnArray:seq.map(v=>ops[v]),argsArray:a};
 const accepts=(v=source,options={reading},i=[caution])=>island.nativeBlackLabelOp(caution.str,b,i,v,ops,options);
 const changeArg=(index,arg)=>({...source,argsArray:a.map((v,i)=>i===index?arg:v)});
 assert.equal(accepts(),7);
 assert.equal(accepts(source,{reading:'注意'}),7);
 assert.equal(accepts(changeArg(1,['Span',null]),{reading:'注意'}),null);
 assert.equal(accepts(changeArg(2,['#222222']),{reading:'注意'}),null);
 assert.equal(accepts(changeArg(1,['Artifact',undefined])),7);
 assert.equal(accepts(source,{}),null);
 assert.equal(accepts(changeArg(1,['Span',null])),null);
 assert.equal(accepts(changeArg(2,['#222222'])),null);
 assert.equal(accepts(changeArg(3,['wrong'])),null);
 assert.equal(accepts(changeArg(4,['f1',2])),null);
 assert.equal(accepts(changeArg(5,[.1])),null);
 assert.equal(accepts(changeArg(6,[Float32Array.of(11,0,0,11,109,328)])),null);
 assert.equal(accepts({...source,fnArray:[ops.setTextRenderingMode,...source.fnArray],argsArray:[[1],...a]}),null);
 assert.equal(accepts({...source,fnArray:[ops.transform,...source.fnArray],argsArray:[[1,0,0,1,4,0],...a]}),null);
 assert.equal(accepts({...source,fnArray:[...source.fnArray,...source.fnArray],argsArray:[...a,...a]}),null);
 assert.equal(accepts(source,{reading},[caution,caution]),null);
});

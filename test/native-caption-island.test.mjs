import test from 'node:test';
import assert from 'node:assert/strict';
import * as caption from '../src/native-white-island.mjs';

const O=Object.fromEntries(['save','restore','transform','paintFormXObjectBegin','paintFormXObjectEnd','beginText','endText','setTextMatrix','setFont','setFillRGBColor','setStrokeRGBColor','setCharSpacing','setWordSpacing','beginMarkedContent','beginMarkedContentProps','endMarkedContent','dependency','showText','moveText'].map((k,i)=>[k,i+10]));
const box={x:270,y:400,w:76,h:10};
const source='Figure 2, XY Window', target='圖 2：XY 視窗';
const item=(str=source,x=box.x,y=box.y,w=box.w)=>({str,transform:[10,0,0,10,x,y],width:w,height:10,dir:'ltr'});
const texts=(parts,y=400,axes=[1,0,0,1],color='#000000')=>parts.flatMap(([x,text])=>[
 [O.beginText,null],[O.setFont,['caption',10]],[O.setTextMatrix,[[...axes,x,y]]],
 [O.setFillRGBColor,[color]],[O.setCharSpacing,[0]],[O.showText,[[...text].map(unicode=>({unicode}))]],[O.endText,null]
]);
const asList=rows=>({fnArray:rows.map(r=>r[0]),argsArray:rows.map(r=>r[1])});
const words=[[270,'Figure'],[294,' '],[298,'2,'],[312,' XY '],[328,'Window']];
const plan=(options={})=>caption.nativeFigureCaptionPlan?.({
 source,target,box,items:[item(),item(source,120,520)],opList:asList([...texts(words,520),...texts(words)]),ops:O,...options
});
test('independent caption text ops are bound to the exact translated figure, not prose of the same wording',()=>{
 const result=plan();assert.ok(result);
 assert.deepEqual(result.indices,[40,54,61,68]);
});
test('caption plan refuses changed identifiers, missing caption tails, another column and nonblack/skewed fragments',()=>{
 assert.equal(typeof caption.nativeFigureCaptionPlan,'function');
 assert.equal(plan({target:'圖 3：XY 視窗'}),null);
 assert.equal(plan({target:'圖 2：視窗'}),null);
 assert.equal(plan({items:[item(),item('control panel',270,389,54)]}),null);
 assert.equal(plan({opList:asList(texts(words.slice(0,-1)))}),null);
 assert.equal(plan({opList:asList(texts([...words.slice(0,-1),[361,'Window']]))}),null);
 assert.equal(plan({opList:asList(texts(words,400,[1,.1,0,1]))}),null);
 assert.equal(plan({opList:asList(texts(words,400,[1,0,0,1],'#cc0000'))}),null);
 assert.equal(plan({items:[item(),item()]}),null);
});
test('caption glyph removal must be visible only inside the exact crop and leave opaque white behind',()=>{
 const check=caption.nativeCaptionCropProof;assert.equal(typeof check,'function');
 const w=40,h=24,original=new Uint8ClampedArray(w*h*4).fill(255),filtered=original.slice(), x=10,y=5,rw=20,rh=14;
 for(let i=13;i<26;i++)for(let j=9;j<13;j++){let at=(j*w+i)*4;original.fill(32,at,at+3);}
 const good=check(original,filtered,w,h,{x,y,w:rw,h:rh});
 assert.equal(good,true);
 const outside=filtered.slice();outside[0]=200;
 assert.equal(check(original,outside,w,h,{x,y,w:rw,h:rh}),false);
 const graphic=filtered.slice();graphic[((y+3)*w+x+3)*4]=0;
 assert.equal(check(original,graphic,w,h,{x,y,w:rw,h:rh}),false);
 assert.equal(check(filtered,filtered,w,h,{x,y,w:rw,h:rh}),false);
});

test('caption font must fit all original-column edges without moving figure text onto an image',()=>{
 const fit=caption.nativeFigureCaptionFit;
 assert.equal(typeof fit,'function');
 const rect={width:222,height:40,left:4,baseline:27,pointSize:10,scale:2.7};
 const good=fit(rect,()=>({width:100,left:.2,right:101,ascent:20,descent:4}));
 assert.equal(good,27);
 const over=fit(rect,()=>({width:100,left:.2,right:221,ascent:20,descent:4}));
 assert.equal(over,null);
 assert.equal(fit(rect,()=>({width:100,left:.2,right:101,ascent:28,descent:4})),null);
 assert.equal(fit(rect,()=>({width:100,left:.2,right:101,ascent:0,descent:0})),null);
});

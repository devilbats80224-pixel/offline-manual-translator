import test from 'node:test';
import assert from 'node:assert/strict';
import * as review from '../src/ocr-flat-label-layout.mjs';

function sample(edit=()=>{},bg=[249,248,240]){
  const w=52,h=20,pixels=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const glyph=y>=5&&y<=14&&[8,15,22,29,37].some(left=>x>=left&&x<=left+2);
    pixels.set([...(glyph?[30,40,150]:bg),255],(y*w+x)*4);
  }
  const set=(x,y,rgb)=>pixels.set([...rgb,255],(y*w+x)*4);
  edit(set);
  return [pixels,w,h];
}
test('boxed monochrome source text on its flat original image background can be replaced in place',()=>{
  assert.deepEqual(review.ocrFlatLabelBackdrop?.(...sample()),{background:[249,248,240],ink:[30,40,150]});
});
test('colored diagram features, lines to the boundary, and unframed glyphs are not erased',()=>{
  for(const edit of [
    set=>{for(let y=5;y<14;y++)set(25,y,[155,40,28]);},
    set=>{for(let x=3;x<49;x++)set(x,16,[30,40,150]);},
    set=>set(0,8,[30,40,150]),
    set=>set(2,8,[30,40,150]),
  ]) assert.equal(review.ocrFlatLabelBackdrop?.(...sample(edit)),null);
});
test('a blank region is not evidence of printed text and dark textured surfaces fail closed',()=>{
  const blank=sample(set=>{for(let y=5;y<=14;y++)for(let x=6;x<41;x++)set(x,y,[249,248,240]);});
  assert.equal(review.ocrFlatLabelBackdrop?.(...blank),null);
  assert.equal(review.ocrFlatLabelBackdrop?.(...sample(()=>{},[60,57,61])),null);
});

test('a detached same-ink arrow inside the OCR rectangle blocks full repaint',()=>{
  const arrow=set=>{
    for(let x=41;x<=47;x++)set(x,10,[30,40,150]);
    for(const [x,y] of [[46,9],[46,11],[45,8],[45,12]])set(x,y,[30,40,150]);
  };
  assert.equal(review.ocrFlatLabelBackdrop(...sample(arrow)),null,'same ink does not make a detached diagram mark a letter');
});
test('a normal detached small dot aligned over its own stem still permits repaint',()=>{
  const letter=set=>{
    for(const y of [7,8])for(let x=22;x<=24;x++)set(x,y,[249,248,240]);
  };
  assert.deepEqual(review.ocrFlatLabelBackdrop(...sample(letter)),{background:[249,248,240],ink:[30,40,150]});
});

test('exact verified bilingual label fits first; only canonical compact artwork may abbreviate, otherwise continue measured full target',()=>{
 const full='晶圓（WAFER）';
 const measure=(text,size)=>text.length*size;
 assert.deepEqual(review.fitFlatOcrLabel({source:'WAFER',translation:full,w:100,h:12},measure),{text:full,size:10,compact:false});
 assert.deepEqual(review.fitFlatOcrLabel({source:'WAFER',translation:full,w:20,h:12},measure),{text:'晶圓',size:9,compact:true});
 for(const [source,translation] of [['FOCUS','對焦（FOCUS）'],['WAFER','其他（WAFER）'],['WAFER 2','晶圓（WAFER）'],['MiraWIPE®','高纖無塵布（MiraWIPE®）']]){const fullFit=review.fitFlatOcrLabel({source,translation,w:20,h:12},measure);assert.equal(fullFit?.text,translation);assert.equal(fullFit.compact,false);assert.ok(fullFit.size<6);}
 const short=review.fitFlatOcrLabel({source:'WAFER',translation:full,w:20,h:7},measure);assert.ok(short&&short.size<6);
 assert.equal(review.fitFlatOcrLabel({source:'WAFER',translation:full,w:20,h:12},()=>NaN),null);
 assert.equal(review.fitFlatOcrLabel({source:'WAFER',translation:full,w:20,h:12},(text,size)=>text===full?NaN:text.length*size),null);
});

test('balanced height preference proposes only a source-owned expansion; actual new white bands remain required',()=>{
 const box=[10,10,29,13.6],figure=[0,0,50,50],frame=review.smallFlatLabelFrame({box,figure,source:'WAFER',translation:'晶圓（WAFER）',protectedBoxes:[]});
 assert.ok(frame);assert.deepEqual(frame.base,[8.4,8.4,30.6,15.2]);
 assert.ok(Math.abs(frame.rect[3]-frame.rect[1]-8)<1e-8);
 assert.deepEqual([frame.rect[0],frame.rect[2]],[frame.base[0],frame.base[2]]);
 for(const args of [{translation:'別的（WAFER）'},{source:'FOCUS',translation:'對焦（FOCUS）'},{figure:[9,0,50,50]},{protectedBoxes:[[9,7,11,8.3]]},{protectedBoxes:[[NaN,0,1,1]]}])
  assert.equal(review.smallFlatLabelFrame({box,figure,source:'WAFER',translation:'晶圓（WAFER）',protectedBoxes:[],...args}),null);
 const small=review.smallFlatLabelFrame({box:[10,10,29,11],figure,source:'WAFER',translation:'晶圓（WAFER）',protectedBoxes:[]});assert.ok(small);assert.equal(small.rect[3]-small.rect[1],8);
 const data=new Uint8ClampedArray(24*24*4).fill(255);
 const args={pixels:data,width:24,height:24,inner:[0,3,24,21]};
 data[(10*24+10)*4]=0; // original OCR footprint ink
 assert.equal(review.exactWhiteFlatExtension(args),true);
 data[(2*24+10)*4]=254; // a single nonwhite pixel in the new strip blocks
 assert.equal(review.exactWhiteFlatExtension(args),false);
 data[(2*24+10)*4]=255;data[(23*24+10)*4+3]=254;
 assert.equal(review.exactWhiteFlatExtension(args),false);
 assert.equal(review.exactWhiteFlatExtension({...args,inner:[0,0,24,24]}),false);
});

test('small label expansion consults all original annotation intents and preserves hidden print-only geometry',async()=>{
 const printOnly={rect:[9,7,11,8.3],viewable:false,printable:true};
 const flags=[];
 const page={getAnnotations:async options=>{flags.push(options);return options?.intent==='any'?[printOnly]:[];}};
 const protectedBoxes=await review.allFlatLabelAnnotationBoxes(page);
 assert.deepEqual(flags,[{intent:'any'}]);assert.deepEqual(protectedBoxes,[printOnly.rect]);
 assert.equal(review.smallFlatLabelFrame({box:[10,10,29,13.6],figure:[0,0,50,50],source:'WAFER',translation:'晶圓（WAFER）',protectedBoxes}),null);
 for(const invalid of [[{rect:[9,7,NaN,8]}],[{}],[{rect:[1,2,1,5]}],null,new Array(1)])
  assert.equal(await review.allFlatLabelAnnotationBoxes({getAnnotations:async()=>invalid}),null);
});

test('higher sampling retains equivalent physical perimeter, ink area and foreign-color guards',()=>{
 const sample=(scale,edge=false)=>{
  const w=Math.round(52*scale),h=Math.round(20*scale),pixels=new Uint8ClampedArray(w*h*4).fill(255);
  for(let y=Math.ceil(5*scale);y<Math.floor(15*scale);y++)for(let x=0;x<w;x++)if([8,15,22,29,37].some(v=>x>=Math.ceil(v*scale)&&x<Math.floor((v+3)*scale)))pixels.set([0,0,0,255],(y*w+x)*4);
  if(edge)pixels.set([0,0,0,255],(Math.floor(h/2)*w+4)*4);
  return {pixels,w,h};
 };
 for(const scale of [4,5.4]){
  const r=sample(scale/2.7);assert.ok(review.normalizedFlatLabelBackdrop(r.pixels,r.w,r.h,scale));
  const a=sample(scale/2.7,true);assert.equal(review.normalizedFlatLabelBackdrop(a.pixels,a.w,a.h,scale),null,'4px edge cannot satisfy the original 1.11pt physical clearance');
 }
 assert.equal(review.normalizedFlatLabelBackdrop(new Uint8ClampedArray(10),1,1,2.7),null);
});
test('independent high resolution ink only inside old footprint determines a bounded physical frame',()=>{
 const pixels=new Uint8ClampedArray(40*30*4).fill(255);
 for(let y=8;y<21;y++)for(let x=10;x<30;x++)pixels[(y*40+x)*4]=0;
 assert.deepEqual(review.flatOwnedInkBounds({pixels,width:40,height:30,inner:[5,5,35,25]}),[10,8,30,21]);
 pixels[(4*40+10)*4]=254;
 assert.equal(review.flatOwnedInkBounds({pixels,width:40,height:30,inner:[5,5,35,25]}),null);
 const base={base:[10,10,32,16.8],rect:[10,9.4,32,17.4]};
 const common={frame:base,figure:[0,0,50,50],protectedBoxes:[],inkBounds:[[11,11,30,15],[11.1,11.1,30.1,15.1],[11.05,11.05,30.05,15.05]]};
 const refined=review.refinedSmallFlatLabelFrame(common);assert.ok(refined);assert.ok(refined.rect[0]<10&&refined.rect[3]-refined.rect[1]>=8-1e-8);
 assert.equal(review.refinedSmallFlatLabelFrame({...common,inkBounds:[[11,11,30,15],[12,11,30,15],[11,11,30,15]]}),null);
 assert.equal(review.refinedSmallFlatLabelFrame({...common,inkBounds:common.inkBounds.slice(0,2)}),null);
 assert.equal(review.refinedSmallFlatLabelFrame({...common,protectedBoxes:[[9.4,10,9.8,12]]}),null);
});

test('low sampling preflight checks all opacity, pigment and detached ink after an earlier edge/density failure',()=>{
 const connectedEdge=set=>{for(let x=1;x<=8;x++)set(x,8,[30,40,150]);};
 const inspect=a=>{let reason;const color=review.inspectLowFlatLabelBackdrop(...a,x=>reason=x);return {color,reason};};
 assert.equal(inspect(sample(connectedEdge)).reason,'edge');
 const alpha=sample(connectedEdge);alpha[0][alpha[0].length-1]=254;
 assert.equal(inspect(alpha).reason,'alpha');
 assert.equal(inspect(sample(set=>{connectedEdge(set);set(20,15,[155,40,28]);})).reason,'mixed-pigment');
 assert.equal(inspect(sample(set=>{connectedEdge(set);set(44,16,[30,40,150]);})).reason,'detached-ink');
 const dense=set=>{for(let x=3;x<49;x++)set(x,10,[30,40,150]);};
 assert.equal(inspect(sample(dense)).reason,'ink-density-or-contrast');
 const denseAlpha=sample(dense);denseAlpha[0][denseAlpha[0].length-1]=254;
 assert.equal(inspect(denseAlpha).reason,'alpha');
 assert.equal(inspect(sample(set=>{dense(set);set(20,15,[155,40,28]);})).reason,'mixed-pigment');
 assert.equal(inspect(sample(set=>{dense(set);set(44,16,[30,40,150]);})).reason,'detached-ink');
 const unknown=sample(set=>{for(let y=5;y<=14;y++)for(let x=6;x<41;x++)set(x,y,[249,248,240]);});
 assert.equal(inspect(unknown).reason,'ink-unresolved');
 // Ordinary low-resolution route remains unchanged and early edge still
 // refuses. The new complete inspection is only for high-sample eligibility.
 assert.equal(review.ocrFlatLabelBackdrop(...alpha),null);
});

test('4x row alias remains rejected; both independently higher physical samples must pass unchanged limits',()=>{
 const make=(scale,row)=>{
  const w=Math.ceil(22.4*scale),h=Math.ceil(8*scale),pixels=new Uint8ClampedArray(w*h*4).fill(255);
  const margin=Math.ceil(3*scale/2.7),top=margin+2,height=Math.ceil(3*scale);
  // A connected line row is a real rejection at the 4x sample; all
  // other glyphs are separated and keep their physical margins.
  for(let y=top;y<top+height;y++)for(let x=margin+2;x<margin+2+row;x++){
   if(y===top+Math.floor(height/2)||x%8<3)pixels.set([0,0,0,255],(y*w+x)*4);
  }
  return [pixels,w,h];
 };
 let reason;
 assert.equal(review.normalizedFlatLabelBackdrop(...make(4,68),4,x=>reason=x),null);
 assert.equal(reason,'ink-density-or-contrast');
 assert.equal(review.inspectIntermediateFlatLabelBackdrop(...make(4,68),x=>reason=x),null);assert.equal(reason,'ink-density-or-contrast');
 for(const [kind,rgba] of [['alpha',[255,255,255,254]],['mixed-pigment',[155,40,28,255]],['detached-ink',[0,0,0,255]]]){
  const [pixels,w,h]=make(4,68);pixels.set(rgba,(25*w+80)*4);
  assert.equal(review.inspectIntermediateFlatLabelBackdrop(pixels,w,h,x=>reason=x),null);
  assert.equal(reason,kind);
 }
 assert.ok(review.normalizedFlatLabelBackdrop(...make(5.4,81),5.4));
 assert.ok(review.normalizedFlatLabelBackdrop(...make(8.1,120),8.1));
 assert.equal(review.normalizedFlatLabelBackdrop(...make(8.1,142),8.1),null);
});

import {proveOwnedTightGraphicMask,proveOwnedVariedGraphicMask,fitTightGraphicTarget} from '../src/ocr-flat-label-layout.mjs';

test("tight actual owner ink at frame edge uses reliable nonwhite backdrop, not fixed margin",()=>{
 const width=18,height=14,frame=[1,1,16,13],source=[2,2,16,12],words=[[2,2,7,12],[11,2,16,12]],pixels=new Uint8ClampedArray(width*height*4);
 for(let i=0;i<pixels.length;i+=4)pixels.set([40,70,90,255],i);
 const put=(x,y,c)=>pixels.set(c,(y*width+x)*4);
 for(let y=4;y<10;y++)for(const x of [3,4,14,15])put(x,y,[240,230,210,255]);
 const args={pixels,width,height,frame,source,words};let reason='';
 const mask=proveOwnedTightGraphicMask({...args,note:r=>{reason=r;}});assert.ok(mask);assert.deepEqual(mask.background,[40,70,90]);assert.equal(mask.count,24);
 put(16,6,[240,230,210,255]);assert.equal(proveOwnedTightGraphicMask({...args,note:r=>{reason=r;}}),null);assert.equal(reason,'connected-foreign');
 put(16,6,[40,70,90,255]);put(9,6,[240,230,210,255]);assert.equal(proveOwnedTightGraphicMask({...args,note:r=>{reason=r;}}),null);assert.equal(reason,'foreign-ink');
 put(9,6,[40,70,90,255]);put(1,6,[41,70,90,255]);assert.equal(proveOwnedTightGraphicMask({...args,note:r=>{reason=r;}}),null);assert.equal(reason,'foreign-background');
 const text='清潔滾輪 5 mm';const fit=fitTightGraphicTarget(text,30,20,(s,size)=>({left:0,right:s.length*size*.6,ascent:size*.8,descent:size*.2}));
 assert.ok(fit);assert.equal(fit.lines.map(r=>r.text).join(''),text);assert.ok(fit.lines.every(q=>q.y>=0&&q.y<=20));
});

test('measured varying raster background uses actual connected owner glyphs, not uniform white',()=>{
 const width=40,height=24,frame=[1,1,39,23],source=[4,4,36,21],words=[[4,4,14,21],[24,4,36,21]],pixels=new Uint8ClampedArray(width*height*4);
 const put=(x,y,c)=>pixels.set(c,(y*width+x)*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)put(x,y,[238+(x+y)%18,249+(x*2+y)%7,252+(x+y)%4,255]);
 for(let y=6;y<19;y++){for(const x of [7,8,28,29])put(x,y,[0,68,101,255]);for(const x of [6,9,27,30])put(x,y,[154,182,205,255]);}
 // A separate actual dark object in the line remains occupied, not erased.
 for(let y=7;y<15;y++)put(19,y,[20,60,100,255]);
 for(let y=9;y<13;y++)for(let x=37;x<39;x++)put(x,y,[250,255,15,255]); // bright foreign original artwork
 const args={pixels,width,height,frame,source,words};let reason='';assert.equal(proveOwnedTightGraphicMask({...args,note:r=>{reason=r;}}),null);assert.equal(reason,'foreign-background');
 const proved=proveOwnedVariedGraphicMask(args);assert.ok(proved);assert.equal(proved.mode,'varied');assert.ok(proved.count>26);
 const idx=(x,y)=>(y-1)*proved.w+x-1;assert.equal(proved.mask[idx(19,10)],0);assert.equal(proved.available[idx(19,10)],0);assert.equal(proved.mask[idx(37,10)],0);assert.equal(proved.available[idx(37,10)],0);
 assert.equal(proveOwnedVariedGraphicMask({...args,words:[],note:r=>{reason=r;}}),null);assert.equal(reason,'unowned-component');
 for(let j=0;j<proved.mask.length;j++)if(!proved.mask[j])assert.deepEqual(proved.replacement.slice(j*4,j*4+4),proved.original.slice(j*4,j*4+4));
 // Foreign connected core across the actual source boundary cannot be
 // cleared even if the current OCR line overlaps the adjacent component.
 for(let x=3;x<=7;x++)put(x,12,[0,68,101,255]);
 const connected=proveOwnedVariedGraphicMask({...args,note:r=>{reason=r;}});assert.equal(connected,null);
});

test('word-seeded actual pigment support extends through connected source glyph, not a weak JPEG fringe or actual foreign core',()=>{
 const width=60,height=26,frame=[1,1,59,25],source=[4,3,56,23],words=[[5,5,22,21],[31,5,53,21]],pixels=new Uint8ClampedArray(width*height*4);
 const put=(x,y,c)=>pixels.set(c,(y*width+x)*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)put(x,y,[245+(x+y)%11,249+(x*2+y)%7,252+(x+y)%4,255]);
 for(let y=7;y<20;y++)for(const x of [6,7,20,21,33,34,51,52])put(x,y,[0,68,101,255]);
 // Exact current OCR word envelope can clip weak antialias support inside
 // its actual recognized line. This is owned by the word-seeded component.
 for(let y=8;y<19;y++)put(22,y,[128,161,183,255]);
 // A pale actual JPEG edge at the line boundary is retained, not a strong
 // foreign object and not target vacancy if chromatically distinct.
 put(4,10,[190,210,225,255]);put(5,10,[125,158,180,255]);put(3,10,[241,247,249,255]);
 const args={pixels,width,height,frame,source,words};const proof=proveOwnedVariedGraphicMask(args);assert.ok(proof);
 const i=(x,y)=>(y-1)*proof.w+x-1;assert.equal(proof.mask[i(22,12)],1);assert.equal(proof.mask[i(3,10)],0);assert.equal(proof.available[i(3,10)],0);
 // Actual free variation within the measured background class is not an
 // obstacle simply because it is darker than another free pixel.
 assert.equal(proof.available[i(1,1)],1);
 // A genuine strong same-pigment shape inside the broad line but
 // outside actual word ownership is not a soft edge and cannot be erased.
 put(22,10,[0,68,101,255]);let innerReason='';assert.equal(proveOwnedVariedGraphicMask({...args,note:r=>innerReason=r}),null);assert.equal(innerReason,'connected-foreign');
 put(22,10,[128,161,183,255]);
 // Same actual source-color strong continuation outside the recognized line
 // is a genuinely connected foreign component, not mere free-pixel noise.
 for(let x=2;x<=6;x++)put(x,10,[0,68,101,255]);let reason='';assert.equal(proveOwnedVariedGraphicMask({...args,note:r=>reason=r}),null);assert.equal(reason,'connected-foreign');
});

test('current word-seeded measured raster route distinguishes a pale connected edge from actual strong foreign ink',async()=>{
 const {createCanvas,ImageData}=await import('@napi-rs/canvas');
 const width=82,height=34,frame=[1,1,81,33],source=[5,4,81,31],words=[[7,5,30,29],[48,5,81,29]],pixels=new Uint8ClampedArray(width*height*4);
 for(let i=0;i<pixels.length;i+=4)pixels.set([255,255,255,255],i);
 const put=(x,y,v)=>pixels.set([v,v,v,255],(y*width+x)*4);
 // Actual word-owned dark ink touches the source frame; only a pale
 // antialiased edge continues into the independent halo pixel.
 for(let y=10;y<24;y++)for(const x of [8,9,24,25,49,50,79,80])put(x,y,8);
 put(81,16,240);
 const args={pixels,width,height,frame,source,words};
 let old=null;assert.equal(review.proveOwnedTightGraphicMask({...args,note:r=>old=r}),null);assert.equal(old,'connected-foreign');
 const proof=review.proveOwnedGraphicMaskForPreview(args);assert.ok(proof.value);assert.equal(proof.firstRefusal,'connected-foreign');assert.equal(proof.value.mode,'varied');
 // Node has no DOM ImageData constructor; use the actual installed Canvas implementation for this source-only browser-equivalent path.
 const previousImageData=Object.getOwnPropertyDescriptor(globalThis,'ImageData');let composed;
 try{Object.defineProperty(globalThis,'ImageData',{value:ImageData,configurable:true,writable:true});
  composed=review.composeOwnedTightGraphicTarget({host:proof.value,translation:'清潔',createCanvas,current:()=>true});
 }finally{if(previousImageData)Object.defineProperty(globalThis,'ImageData',previousImageData);else delete globalThis.ImageData;}
 assert.ok(composed);assert.ok(composed.targetInk>0);assert.deepEqual(composed.lines.join(""),"清潔");
 let removed=0,added=0;
 for(let j=0;j<proof.value.mask.length;j++){
  const p=j*4,old=proof.value.original[p],now=composed.pixels[p];
  if(proof.value.mask[j]&&old<128&&now>old)removed++;
  if(!proof.value.mask[j]&&old===255&&now<old)added++;
  if(!proof.value.available[j])assert.deepEqual(composed.pixels.slice(p,p+4),proof.value.original.slice(p,p+4));
 }
 assert.ok(removed>0&&added>0,"actual source ink cleared and target glyph drawn on measured vacancy");
 assert.equal(pixels[(16*width+81)*4],240);
 put(81,16,8);const foreign=review.proveOwnedGraphicMaskForPreview(args);assert.equal(foreign.value,null);assert.equal(foreign.refusal,'connected-foreign');
});

test('independent source viewports reconcile only actual same glyph support, never connected foreign strong ink',()=>{
 const sourceBox=[3,1,17,9],wordBoxes=[[3,1,8,9],[11,1,17,9]],frameBox=[1,0,19,10],viewBox=[0,0,20,10];
 const plane=scale=>{
  const width=20*scale,height=10*scale,pixels=new Uint8ClampedArray(width*height*4).fill(255);
  const view={rotation:0,offsetX:0,offsetY:0,viewBox,transform:[scale,0,0,-scale,0,10*scale],convertToViewportPoint:(x,y)=>[x*scale,(10-y)*scale]};
  const project=q=>[q[0]*scale,(10-q[3])*scale,q[2]*scale,(10-q[1])*scale];
  const put=(x,y,v)=>pixels.set([v,v,v,255],(y*width+x)*4);
  for(let y=2*scale;y<8*scale;y++)for(let x=4*scale;x<8*scale;x++)put(x,y,0);
  for(let y=2*scale;y<8*scale;y++)for(let x=12*scale;x<17*scale;x++)put(x,y,0);
  // Actual high-view edge sample crosses the printed OCR pixel cell; the
  // same independently observed host pixel is a retained weak fringe.
  put(17*scale,5*scale,scale===1?156:107);
  return {args:{pixels,width,height,frame:project(frameBox),source:project(sourceBox),words:wordBoxes.map(project)},view,origin:[0,0],put};
 };
 const high=plane(2),host=plane(1),args={high,host,sourceBox,wordBoxes,frameBox,current:()=>true};
 const old=review.proveOwnedGraphicMaskForPreview(high.args);assert.equal(old.value,null);assert.equal(old.refusal,'connected-foreign');
 assert.ok(review.proveOwnedGraphicMaskForPreview(host.args).value);
 const proved=review.proveOwnedGraphicMaskPair(args);assert.ok(proved.high.value&&proved.host.value);
 // The high-side support is not a new host removal or vacancy.
 const j=5*proved.host.value.w+17-host.args.frame[0];
 assert.equal(proved.host.value.mask[j],0);assert.equal(proved.host.value.available[j],0);
 // Attach a distinct strong object that projects into genuinely free host
 // cells; every additional connected strong pixel is still inspected.
 for(let x=35;x<38;x++)high.put(x,10,0);
 const foreign=review.proveOwnedGraphicMaskPair(args);assert.equal(foreign.high.value,null);assert.equal(foreign.high.refusal,'connected-foreign');
 high.put(35,10,255);high.put(36,10,255);high.put(37,10,255);
 host.put(17,5,0);const hostForeign=review.proveOwnedGraphicMaskPair(args);assert.equal(hostForeign.host.value,null);
 assert.equal(review.proveOwnedGraphicMaskPair({...args,current:()=>false}),null);
});

test('bright printed glyphs on varied dark raster are owned in their true polarity, with original colour and protected neighbors unchanged',()=>{
 const width=40,height=24,frame=[1,1,39,23],source=[4,4,36,21],words=[[4,4,14,21],[24,4,36,21]],pixels=new Uint8ClampedArray(width*height*4),bright=[243,195,92,255];
 const put=(x,y,c)=>pixels.set(c,(y*width+x)*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const v=24+(x+y)%23;put(x,y,[v+9,v,v-7,255]);}
 const glyph=[];for(let y=6;y<19;y++)for(const x of [6,7,8,28,29,30]){put(x,y,bright);glyph.push([x,y]);}
 put(11,5,[3,3,3,255]); // one darker photo fleck, not the gold lettering
 for(let y=8;y<14;y++)put(19,y,[255,100,35,255]); // distinct neighboring brand artwork
 const before=pixels.slice(),args={pixels,width,height,frame,source,words,paperWordFit:true};
 const proof=proveOwnedVariedGraphicMask(args);assert.ok(proof);
 const ix=(x,y)=>(y-1)*proof.w+x-1;
 assert.ok(glyph.every(([x,y])=>proof.mask[ix(x,y)]===1),'every actual gold source glyph must be owned, not the dark speck');
 assert.equal(proof.mask[ix(11,5)],0);assert.equal(proof.mask[ix(19,9)],0);assert.equal(proof.available[ix(19,9)],0);
 assert.deepEqual(proof.ink,bright.slice(0,3));assert.deepEqual(pixels,before);
 for(let j=0;j<proof.mask.length;j++)if(!proof.mask[j])assert.deepEqual(proof.replacement.slice(j*4,j*4+4),proof.original.slice(j*4,j*4+4));
 // A gold connected continuation leaves the actual selected word/source;
 // the same protected-edge rule must reject in bright polarity.
 for(let x=3;x<=6;x++)put(x,12,bright);
 let refusal;assert.equal(proveOwnedVariedGraphicMask({...args,note:r=>refusal=r}),null);assert.equal(refusal,'connected-foreign');
});

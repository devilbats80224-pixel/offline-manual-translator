import test from 'node:test';
import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {fitNativeLocalLines} from '../src/pdf-local-multiline-preview.mjs';
import {ordinaryLocalVacantArea,reflowOrdinaryLocalTarget} from '../src/ordinary-local-target-reflow.mjs';
const blank=(w,h)=>new Uint8ClampedArray(w*h*4).fill(255);
const style={ink:'#000000',bold:false,italic:false};
test('ordinary source-owned target uses real available writing area, not original English widths or row count',()=>{
 const width=194,height=109,target='圖 6b：廠內原有的擦拭布擦完後，再用 HT5790S MiraWIPES® 高纖無塵布擦下的微粒。',at=target.indexOf('HT5790S'),supports=[[3,11,186,26],[3,29,145,44],[3,45,141,61],[3,66,178,81],[3,84,135,100]],original=blank(width,height),clean=original.slice(),host=clean.slice();
 const styles=[{...style,start:0,end:5,bold:true},{...style,start:at,end:at+7,ink:'#0070c0'}];
 for(const q of [[4,23,57,26],[75,42,144,44]])for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++){const k=(y*width+x)*4;original.set([0,0,0,255],k);clean.set([0,0,0,255],k);host.set([0,0,0,255],k);}
 const g=createCanvas(1,1).getContext('2d');g.font='15px "Noto Sans CJK TC",sans-serif';
 assert.equal(fitNativeLocalLines(target,[40,40,40,40,40],s=>g.measureText(s).width),null);
 const args={target,supports,width,height,sourceOriginal:original,clean,clearedHost:host,baseStyle:style,styles,nominalSize:15,blocked:()=>false,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif'};
 const p=reflowOrdinaryLocalTarget(args);assert.ok(p);assert.equal(p.lines.join(''),target);assert.equal(p.sourceLineCount,5);assert.ok(p.targetLineCount<5);assert.equal(p.size,15);
 let blue=0,black=0;for(let k=0;k<p.pixels.length;k+=4){if(host[k]!==255){assert.deepEqual(p.pixels.slice(k,k+4),host.slice(k,k+4));continue;}if(p.pixels[k]===p.pixels[k+1]&&p.pixels[k]===p.pixels[k+2]&&p.pixels[k]<255)black++;if(p.pixels[k]<p.pixels[k+1]&&p.pixels[k+1]<p.pixels[k+2])blue++;}assert.ok(black>100&&blue>20);
 assert.equal(reflowOrdinaryLocalTarget({...args,current:()=>false}),null);assert.equal(reflowOrdinaryLocalTarget({...args,blocked:()=>true}),null);
});
test('contiguous ordinary vacancy does not cross actual picture, previous ink or protected owner',()=>{
 const before=createCanvas(120,100),ctx=before.getContext('2d'),host=createCanvas(120,100).getContext('2d');for(const g of [ctx,host]){g.fillStyle='white';g.fillRect(0,0,120,100);}ctx.fillStyle='black';ctx.fillRect(85,0,2,100);host.fillStyle='black';host.fillRect(0,77,120,2);const viewport={scale:1,convertToViewportPoint:(x,y)=>[x,100-y],convertToPdfPoint:(x,y)=>[x,100-y]};
 const got=ordinaryLocalVacantArea({area:[10,50,65,80],sourceScopes:[[12,52,63,78]],viewport,before,host,foreign:[[0,0,120,22]],nominalSize:10});assert.ok(got[2]>65&&got[2]<=85);assert.ok(got[1]<50&&got[1]>=23);assert.equal(got[0],10);assert.equal(got[3],80);
});
test('ordinary exact selected label may use its authentic highlight or photo backing, with no foreign target ink',()=>{
 const w=94,h=35,supports=[[5,5,88,30]],target='清潔前',clean=blank(w,h),sourceOriginal=clean.slice();
 for(let y=5;y<30;y++)for(let x=5;x<88;x++){const k=(y*w+x)*4;clean.set([100+(x%7),110,80,255],k);sourceOriginal.set([100+(x%7),110,80,255],k);}
 const args={target,supports,width:w,height:h,sourceOriginal,clean,clearedHost:clean.slice(),baseStyle:{...style,ink:'#ff0000'},nominalSize:17,blocked:()=>false,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif'};
 assert.equal(reflowOrdinaryLocalTarget(args),null);
 const p=reflowOrdinaryLocalTarget({...args,selectedAuthoredBacking:true});assert.ok(p);assert.equal(p.lines.join(''),target);assert.ok(p.size>=16);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(x<5||x>=88||y<5||y>=30){const k=(y*w+x)*4;assert.deepEqual(p.pixels.slice(k,k+4),clean.slice(k,k+4));}
 assert.equal(reflowOrdinaryLocalTarget({...args,selectedAuthoredBacking:true,blocked:()=>true}),null);
 const conflict=clean.slice();for(let y=5;y<30;y++)for(let x=5;x<88;x++)conflict.set([1,2,3,255],(y*w+x)*4);
 assert.equal(reflowOrdinaryLocalTarget({...args,selectedAuthoredBacking:true,clearedHost:conflict}),null);
});
test('ordinary line can use genuine next-column vacancy when upper crop padding touches prior text',()=>{
 const before=createCanvas(120,100),ctx=before.getContext('2d'),host=createCanvas(120,100).getContext('2d');for(const g of [ctx,host]){g.fillStyle='white';g.fillRect(0,0,120,100);}
 host.fillStyle='black';host.fillRect(64,20,24,2);ctx.fillStyle='black';ctx.fillRect(94,0,2,100);
 const viewport={scale:1,convertToViewportPoint:(x,y)=>[x,100-y],convertToPdfPoint:(x,y)=>[x,100-y]};
 const got=ordinaryLocalVacantArea({area:[10,50,65,80],sourceScopes:[[12,53,63,76]],viewport,before,host,nominalSize:10});
 assert.ok(got[2]>88&&got[2]<=94);assert.equal(got[0],10);assert.equal(got[3],80);
});
test('ordinary current paragraph finds an actual lower baseline beyond old fixed offsets, with complete text and authentic source size',()=>{
 const w=220,h=80,supports=[[7,9,202,50]],text='繼續重複此程序，直到無塵清潔海綿不再去除沉積物。',clean=blank(w,h),original=clean.slice(),base=clean.slice();
 // Unrelated earlier target uses upper edge only; a measured clear writing band remains below.
 for(let y=8;y<25;y++)for(let x=7;x<202;x++)base.set([0,0,0,255],(y*w+x)*4);
 const args={target:text,supports,width:w,height:h,sourceOriginal:original,clean,clearedHost:base,baseStyle:style,nominalSize:15,blocked:()=>false,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif',selectedAuthoredBacking:true};
 const result=reflowOrdinaryLocalTarget(args);assert.ok(result);assert.equal(result.lines.join(''),text);assert.ok(result.box[1]>=25);assert.ok(result.size>=14);
});
test('complete supplement target needs actual occupied ink search and receipt, not a full clear margin',()=>{
 const width=240,height=90,original=blank(width,height),clean=original.slice(),host=clean.slice(),target='舊版流程：使用 Scotch-Brite™ 與去離子水，作業時間超過 4 小時。',supports=[[5,4,235,26],[5,34,224,51]];
 // A true foreign underline and fixed neighbor make a whole rectangular
 // margin unavailable, but a readable complete target still fits.
 for(let x=3;x<236;x++)for(const y of [26,27]){const k=(y*width+x)*4;for(const v of [original,clean,host])v.set([0,0,0,255],k);}
 const args={target,supports,width,height,sourceOriginal:original,clean,clearedHost:host,baseStyle:style,nominalSize:16,selectedAuthoredBacking:true,includeTargetProof:true,blocked:(x,y)=>y===26||y===27,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif'};
 const p=reflowOrdinaryLocalTarget(args);assert.ok(p?.targetProof);assert.equal(p.lines.join(''),target);assert.ok(p.targetProof.plan.lines.length>=2);assert.ok(p.targetProof.ink.some(x=>x===1));for(const y of [26,27])for(let x=3;x<236;x++){const k=(y*width+x)*4;assert.deepEqual(p.pixels.slice(k,k+4),host.slice(k,k+4));assert.equal(p.targetProof.ink[k/4],0);}
});
test('current authored yellow warning uses its actual contiguous clear field outside narrow English outlines, without touching foreign marks',()=>{
 const w=500,h=76,supports=[[38,9,452,35],[20,35,471,59]],target='原文指出：使用 MiraWIPES® 高纖無塵布是有效減少微粒缺陷並改善機台復機的關鍵步驟。',yellow=[255,255,0,255],original=blank(w,h),clean=blank(w,h),host=blank(w,h);
 // Source geometry based on actual Foamtec10 p6 highlighted warning; exact
 // current blank colored extension, but real foreign mark and neighboring photo at the edges.
 for(let y=5;y<68;y++)for(let x=5;x<490;x++)for(const a of [original,clean,host])a.set(yellow,(y*w+x)*4);
 for(const q of supports)for(let y=q[1]+2;y<q[3]-2;y++)for(let x=q[0]+2;x<q[2]-2;x++)if((x+y)%9===0)original.set([0,0,0,255],(y*w+x)*4);
 for(let y=5;y<68;y++)for(const a of [original,clean,host])a.set([0,0,0,255],(y*w+487)*4);
 const blocked=(x,y)=>x>=487||y<5||y>=68;
 const args={target,supports,width:w,height:h,sourceOriginal:original,clean,clearedHost:host,baseStyle:{...style,bold:true},nominalSize:23,selectedAuthoredBacking:true,allowAuthoredColorVacancy:true,blocked,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif'};
 const old=reflowOrdinaryLocalTarget({...args,allowAuthoredColorVacancy:false}),next=reflowOrdinaryLocalTarget(args);
 assert.ok(old&&next);assert.ok(next.size>old.size);assert.equal(next.lines.join(''),target);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(blocked(x,y))assert.deepEqual(next.pixels.subarray(i,i+4),host.subarray(i,i+4));}
 const before=createCanvas(w,h),g=before.getContext('2d'),currentHost=createCanvas(w,h).getContext('2d');
 for(const ctx of [g,currentHost]){const d=ctx.createImageData(w,h);d.data.set(original);ctx.putImageData(d,0,0);}
 const viewport={scale:1,convertToViewportPoint:(x,y)=>[x,h-y],convertToPdfPoint:(x,y)=>[x,h-y]},scope=supports.map(([l,t,r,b])=>[l,h-b,r,h-t]),area=[18,h-61,473,h-7];
 const ext=ordinaryLocalVacantArea({area,sourceScopes:scope,viewport,before,host:currentHost,nominalSize:23,allowAuthoredColorVacancy:true,foreign:[[487,0,500,h]]});
 assert.ok(ext[2]>area[2]&&ext[2]<=487);assert.ok(ext[1]<area[1]&&ext[1]>=h-68);
});

test('Fo25 whole yellow note uses exact authored fill vacancy while preserving red border and unrelated blue underlines',async()=>{
 // Actual independently captured Fo25p7 yellow interior is 342×126,
 // with three grouped native source lines and authored blue/black roles.
 const w=350,h=134,yellow=[255,255,0,255],red=[255,0,0,255],blue=[0,112,192,255],supports=[[24,10,327,33],[56,40,303,66],[34,70,323,98]],target='高纖無塵布（MiraWIPES®）與超細纖維無塵清潔棉棒（MiraSWABS®）是關鍵步驟，可減少缺陷並改善機台復機。',original=blank(w,h),clean=blank(w,h),host=blank(w,h);
 for(let y=4;y<h-4;y++)for(let x=4;x<w-4;x++)for(const a of [original,clean,host])a.set(yellow,(y*w+x)*4);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(x<4||y<4||x>=w-4||y>=h-4)for(const a of [original,clean,host])a.set(red,(y*w+x)*4);
 for(const q of supports)for(let y=q[1]+3;y<q[3]-2;y++)for(let x=q[0]+2;x<q[2]-2;x++)if((x+y)%11===0)original.set([0,0,0,255],(y*w+x)*4);
 const mark=(x,y)=>x>=35&&x<322&&[67,100].includes(y);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mark(x,y))for(const a of [original,clean,host])a.set(blue,(y*w+x)*4);
 const vector=(x,y)=>x>=1&&x<w-1&&y>=1&&y<h-1,blocked=(x,y)=>x<4||x>=w-4||y<4||y>=h-4,at=target.indexOf('可減少'),args={target,supports,width:w,height:h,sourceOriginal:original,clean,clearedHost:host,baseStyle:{...style,bold:true},styles:[{...style,start:at,end:target.length,ink:'#0070c0',bold:true}],nominalSize:19,selectedAuthoredBacking:true,allowAuthoredColorVacancy:true,protectedVector:vector,blocked,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif'};
 const old=reflowOrdinaryLocalTarget({...args,allowAuthoredColorVacancy:false,blocked:(x,y)=>blocked(x,y)||vector(x,y)});assert.equal(old,null);
 const got=reflowOrdinaryLocalTarget(args);assert.ok(got);assert.equal(got.lines.join(''),target);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mark(x,y)||blocked(x,y)){const k=(y*w+x)*4;assert.deepEqual(got.pixels.subarray(k,k+4),host.subarray(k,k+4));}
 const code=await (await import('node:fs/promises')).readFile(new URL('../src/ordinary-recovered-group-preview.mjs',import.meta.url),'utf8');assert.match(code,/ordinaryLocalVacantArea\(\{[^\n]+allowAuthoredColorVacancy:true/u);assert.match(code,/selectedAuthoredBacking:true,allowAuthoredColorVacancy:true,protectedVector/u);
});
test('mixed authored warning has exact ordered target spans on their own backdrop',async()=>{
 const {reflowOrdinaryMixedBackdropTarget}=await import('../src/ordinary-local-target-reflow.mjs');
 const {bindOrdinaryAuthoredBackdropSegments}=await import('../src/ordinary-complete-supplement-source.mjs');
 const source=['New Procedure:','<30 Minutes using Diamond ScrubPADS & DI water ABLE TO REMOVE MUCH MORE DEPOSITION BUILDUP WITH DIAMOND SCRUBPADS'];
 const target='新版流程：使用鑽石研磨墊（Diamond ScrubPADS）及去離子水，耗時 <30 分鐘，可去除更多的累積沉積物。';
 const rows=[{original:source[0]+' <30 Minutes using Diamond ScrubPADS & DI water'},{original:'ABLE TO REMOVE MUCH MORE DEPOSITION'},{original:'BUILDUP WITH DIAMOND SCRUBPADS'}];
 const proof=bindOrdinaryAuthoredBackdropSegments({edition:'1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82',page:1,members:[20,21],sources:source,target,rows});
 assert.deepEqual(proof.map(x=>x.rows),[[0],[1,2]]); assert.equal(proof.map(x=>x.target).join(''),target);
 assert.equal(bindOrdinaryAuthoredBackdropSegments({edition:'1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82',page:1,members:[20,21],sources:source,target,rows:[...rows].reverse()}),false);
 const w=740,h=120,original=blank(w,h),clean=blank(w,h),host=blank(w,h),supports=[[8,8,680,33],[220,42,640,64],[220,64,600,85]],yellow=[255,255,0,255];
 for(let y=40;y<90;y++)for(let x=218;x<650;x++)for(const a of [original,clean,host])a.set(yellow,(y*w+x)*4);
 for(let y=44;y<62;y++)for(let x=224;x<635;x++)if((x+y)%11===0)original.set([0,112,192,255],(y*w+x)*4);
 const mark=(x,y)=>y===65&&x>=365&&x<410;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mark(x,y))for(const a of [original,clean,host])a.set([0,112,192,255],(y*w+x)*4);
 const args={target,supports,width:w,height:h,sourceOriginal:original,clean,clearedHost:host,baseStyle:{...style,ink:'#0070c0',bold:true},nominalSize:19,selectedAuthoredBacking:true,allowAuthoredColorVacancy:true,protectedVector:(x,y)=>x>=218&&x<650&&y>=40&&y<90,blocked:mark,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif',includeTargetProof:true};
 const got=reflowOrdinaryMixedBackdropTarget({...args,segments:proof});assert.ok(got);assert.equal(got.lines.join(''),target);assert.equal(got.targetProof.plan.lines.map(x=>x.text).join(''),target);
 const flag='__paperflowSourceStageDiagnostics',oldFlag=Object.getOwnPropertyDescriptor(globalThis,flag),oldInfo=console.info,events=[];
 try{
  console.info=(kind,record)=>{if(kind==='paperflow-mixed-fit')events.push(JSON.parse(record));};
  assert.deepEqual(reflowOrdinaryMixedBackdropTarget({...args,segments:proof}),got);assert.equal(events.length,0);
  Object.defineProperty(globalThis,flag,{value:true,configurable:true});
  assert.deepEqual(reflowOrdinaryMixedBackdropTarget({...args,segments:proof}),got);
  assert.deepEqual(events.map(x=>[x.segment,x.reason]),[['white','complete'],['yellow','complete']]);
  assert.ok(events.every(x=>x.supports>0&&x.sourceWritable>0&&x.blocked>=0&&Object.keys(x).sort().join(',')==='blocked,measured,reason,segment,sourceWritable,supports'));
  events.length=0;
  assert.equal(reflowOrdinaryMixedBackdropTarget({...args,segments:proof,blocked:(x,y)=>y>=40||mark(x,y)}),null);
  assert.equal(events.at(-1).segment,'yellow');assert.notEqual(events.at(-1).reason,'complete');
  assert.equal(events.at(-1).sourceWritable,0);
 }finally{console.info=oldInfo;if(oldFlag)Object.defineProperty(globalThis,flag,oldFlag);else delete globalThis[flag];}

 assert.ok(got.segmentBoxes[0][3]<=40);assert.ok(got.segmentBoxes[1][1]>=40&&got.segmentBoxes[1][3]<=90);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mark(x,y)){const k=(y*w+x)*4;assert.deepEqual(got.pixels.slice(k,k+4),host.slice(k,k+4));}
 assert.equal(reflowOrdinaryMixedBackdropTarget({...args,segments:proof.map(x=>({...x,backdrop:0xffffff}))}),null);
 // Actual Fo24 highlight starts inside its conservative native source box.
 // Colored edge pixels cannot become a false fixed left alignment.
 for(let y=40;y<90;y++)for(let x=218;x<231;x++)for(const a of [original,clean,host])a.set(x===230?[255,255,191,255]:[255,255,255,255],(y*w+x)*4);
 const inside=reflowOrdinaryMixedBackdropTarget({...args,segments:proof});assert.ok(inside);assert.equal(inside.lines.join(''),target);assert.ok(inside.segmentBoxes[1][0]>=231);
 const start=target.indexOf('更多'),underlineStyle={start,end:start+2,bold:true,italic:false,ink:'#0070c0',underlineOffset:.07000894368489696,underlineThickness:.09999974568684895};
 const emphasized=reflowOrdinaryMixedBackdropTarget({...args,segments:proof,styles:[underlineStyle]});
 assert.ok(emphasized);assert.equal(emphasized.lines.join(''),target);
 const styled=emphasized.targetProof.plan.lines.flatMap(l=>l.runs.filter(r=>r.underlineOffset!==undefined).map(r=>({r,l})));assert.equal(styled.map(x=>x.r.text).join(''),'更多');
 for(const {r,l} of styled){const x0=Math.floor(l.x+r.advance),x1=Math.ceil(l.x+r.advance+r.width),y0=Math.floor(h-l.y+l.size*r.underlineOffset),y1=Math.ceil(h-l.y+l.size*(r.underlineOffset+r.underlineThickness));let painted=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)painted+=emphasized.targetProof.ink[y*w+x];assert.ok(painted>0,'authored underline has actual rendered alpha on its semantic span');}

 // Browser rasterizer can paint the actual glyph mask beyond TextMetrics.
 // Keep the same exact measured text widths, but shift the authentic glyph
 // alpha toward the unavailable authored edge. The old fit rejected all;
 // the new fit repositions the entire visible mask using the selected field.
 const shiftedCanvas=(W,H)=>{const canvas=createCanvas(W,H),ctx=canvas.getContext('2d'),draw=ctx.fillText.bind(ctx);ctx.fillText=(text,x,y,...rest)=>draw(text,proof[1].target.includes(text)&&text.trim()?x-12:x,y,...rest);return canvas;};
 const shifted=reflowOrdinaryMixedBackdropTarget({...args,createCanvas:shiftedCanvas,segments:proof});
 assert.ok(shifted,'actual rendered alpha may legally move to available source-owned backing');
 assert.equal(shifted.lines.join(''),target);assert.deepEqual(shifted.segmentBoxes[0],inside.segmentBoxes[0]);
 assert.ok(shifted.segmentBoxes[1][0]>=231&&shifted.segmentBoxes[1][3]<=90);
 assert.equal(shifted.count,inside.count,'no alpha samples discarded');
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mark(x,y)||x<231&&y>=40&&y<90){const k=(y*w+x)*4;assert.deepEqual(shifted.pixels.slice(k,k+4),host.slice(k,k+4));}
 // An actually blocked field cannot be turned into authority by shifting.
 assert.equal(reflowOrdinaryMixedBackdropTarget({...args,createCanvas:shiftedCanvas,segments:proof,blocked:(x,y)=>y>=40||mark(x,y)}),null);


});

test('ordinary selected source uses the measured disjoint right writing band when a real neighboring mark blocks the nominal left edge',()=>{
 const width=240,height=43,supports=[[8,5,231,35]],target='(1) HT4754 UltraSOLV® 無塵清潔海綿',original=blank(width,height),clean=original.slice(),host=clean.slice();
 // Nominal source envelope includes a neighboring retained black mark.
 // The selected actual source omission is already established elsewhere;
 // this test only proves fitting to existing independently cleared pixels.
 for(let y=1;y<height-1;y++)for(let x=1;x<29;x++)for(const b of [original,clean,host])b.set([0,0,0,255],(y*width+x)*4);
 for(let y=8;y<31;y++)for(let x=33;x<220;x++)if((x+y)%7===0)original.set([0,0,0,255],(y*width+x)*4);
 const blocked=(x,y)=>x<29||x>=231||y<5||y>=35;
 const args={target,supports,width,height,sourceOriginal:original,clean,clearedHost:host,baseStyle:style,nominalSize:13,selectedAuthoredBacking:true,blocked,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif'};
 const result=reflowOrdinaryLocalTarget(args);assert.ok(result,'complete measured disjoint writing band');assert.equal(result.lines.join(''),target);assert.ok(result.box[0]>=29);assert.ok(result.count>0);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(blocked(x,y)){const k=(y*width+x)*4;assert.deepEqual(result.pixels.subarray(k,k+4),host.subarray(k,k+4));}
 assert.equal(reflowOrdinaryLocalTarget({...args,blocked:()=>true}),null);assert.equal(reflowOrdinaryLocalTarget({...args,current:()=>false}),null);
});

test('staggered actual Foamtec08 p11 note geometry admits measured right writing band instead of fixed left shrink',()=>{
 // Current retained owner11 source boxes [470,646,846,669] and
 // [190,666,598,689]. Translate both as one independently approved
 // sentence. Here the exact source geometry and target are replayed
 // against a controlled omitted/foreign backing, never a paint receipt.
 const width=666,height=54,supports=[[283,5,659,28],[3,25,411,48]],target='這個步驟執行得越頻繁，預防保養就越容易。',sourceOriginal=blank(width,height),clean=blank(width,height),host=blank(width,height);
 const blocked=(x,y)=>y<5||y>=48||y<25&&x<283||y>=25&&x>=150;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(blocked(x,y))for(const b of [sourceOriginal,clean,host])b.set([0,0,0,255],(y*width+x)*4);
 const args={target,supports,width,height,sourceOriginal,clean,clearedHost:host,baseStyle:{...style,ink:'#0070c0',bold:true},nominalSize:17.5,blocked,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif',selectedAuthoredBacking:true,includeTargetProof:true};
 const p=reflowOrdinaryLocalTarget(args);assert.ok(p);assert.equal(p.lines.join(''),target);
 assert.equal(p.size,args.nominalSize,'actual measured right writing band fits at authored size; no unnecessary shrink');
 assert.ok(p.box[0]>=283);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(blocked(x,y)){const k=(y*width+x)*4;assert.deepEqual(p.pixels.slice(k,k+4),host.slice(k,k+4));assert.equal(p.targetProof.ink[k/4],0);}
 // The same actual source geometry must tolerate the browser's real
 // authored mask extending past otherwise correct TextMetrics. Shift the
 // entire actual glyph mask, never discard alpha or recolor foreign ink.
 const shiftedCanvas=(W,H)=>{const canvas=createCanvas(W,H),ctx=canvas.getContext('2d'),draw=ctx.fillText.bind(ctx);ctx.fillText=(text,x,y,...rest)=>draw(text,x-8,y,...rest);return canvas;};
 const displaced=reflowOrdinaryLocalTarget({...args,createCanvas:shiftedCanvas});
 assert.ok(displaced,'actual selected source mask fits its measured vacant band');
 assert.equal(displaced.lines.join(''),target);assert.equal(displaced.count,p.count);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(blocked(x,y)){const k=(y*width+x)*4;assert.deepEqual(displaced.pixels.slice(k,k+4),host.slice(k,k+4));assert.equal(displaced.targetProof.ink[k/4],0);}
 assert.equal(reflowOrdinaryLocalTarget({...args,blocked:()=>true}),null);
});

test('Foamtec06 p4 complete three-source-line owner allows measured multi-line glyph mask relocation without touching protected neighboring ink',()=>{
 const width=680,height=76,supports=[[5,5,674,26],[5,27,674,48],[5,49,136,67]],target='用去離子水沾濕研磨片（ScrubDISK®），再刷洗受影響的區域。依照上述清除研磨墊沉積物的方法，清除研磨片（ScrubDISK®）上多餘的沉積物。',sourceOriginal=blank(width,height),clean=blank(width,height),host=blank(width,height);
 // Exact retained source row's three horizontal extents projected at
 // current page scale, controlled neighboring ink and selected omission.
 const blocked=(x,y)=>x<12||x>=674||y<5||y>=67||y>=49&&x>=136;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(blocked(x,y))for(const b of [sourceOriginal,clean,host])b.set([0,0,0,255],(y*width+x)*4);
 const args={target,supports,width,height,sourceOriginal,clean,clearedHost:host,baseStyle:style,nominalSize:18.18,blocked,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif',selectedAuthoredBacking:true,includeTargetProof:true};
 const p=reflowOrdinaryLocalTarget(args);assert.ok(p);assert.ok(p.lines.length>1);assert.equal(p.lines.join(''),target);
 const displacedCanvas=(W,H)=>{const c=createCanvas(W,H),g=c.getContext('2d'),draw=g.fillText.bind(g);g.fillText=(t,x,y,...rest)=>draw(t,x-8,y,...rest);return c;};
 const displaced=reflowOrdinaryLocalTarget({...args,createCanvas:displacedCanvas});assert.ok(displaced,'entire multi-line actual glyph mask fits measured vacancy across several source lines');assert.equal(displaced.lines.join(''),target);assert.equal(displaced.count,p.count);assert.equal(displaced.size,p.size);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(blocked(x,y)){const k=(y*width+x)*4;assert.deepEqual(displaced.pixels.slice(k,k+4),host.slice(k,k+4));assert.equal(displaced.targetProof.ink[k/4],0);}
 assert.equal(reflowOrdinaryLocalTarget({...args,blocked:()=>true}),null);
});

test('synchronous complete-group target fit retains exact native proof at boundaries without reconstructing it for every candidate line',async()=>{
 const {runCurrentOrdinaryTargetPlan}=await import('../src/ordinary-recovered-group-preview.mjs');
 const width=240,height=90,original=blank(width,height),clean=original.slice(),host=clean.slice(),target='舊版流程：使用 Scotch-Brite™ 與去離子水，作業時間超過 4 小時。',supports=[[5,4,235,26],[5,34,224,51]];
 for(let x=3;x<236;x++)for(const y of [26,27]){const k=(y*width+x)*4;for(const v of [original,clean,host])v.set([0,0,0,255],k);}
 const args={target,supports,width,height,sourceOriginal:original,clean,clearedHost:host,baseStyle:style,nominalSize:16,selectedAuthoredBacking:true,includeTargetProof:true,blocked:(x,y)=>y===26||y===27,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif'};
 let previousFull=0;const old=reflowOrdinaryLocalTarget({...args,current:()=>{previousFull++;return true;}});assert.ok(old?.targetProof);assert.ok(previousFull>2);assert.equal(typeof runCurrentOrdinaryTargetPlan,'function');
 let full=0,cheap=0;const stages=[],p=runCurrentOrdinaryTargetPlan({live:()=>{full++;return true;},cheap:()=>{cheap++;return true;},plan:current=>reflowOrdinaryLocalTarget({...args,current,onBoundary:phase=>stages.push(phase)})});
 assert.ok(p?.targetProof);assert.equal(full,2);assert.equal(cheap,previousFull);assert.deepEqual(p.pixels,old.pixels);assert.deepEqual(p.lines,old.lines);assert.deepEqual(stages,['local-occupancy-enter','local-occupancy-end','local-plan-enter','local-plan-end','local-mask-enter','local-mask-end']);
 console.info(JSON.stringify({previousFullSourceChecks:previousFull,currentFullSourceChecks:full,currentLocalChecks:cheap,pixelsSame:true}));
 let changed=false;assert.equal(runCurrentOrdinaryTargetPlan({live:()=>!changed,cheap:()=>true,plan:current=>reflowOrdinaryLocalTarget({...args,current,onBoundary:p=>{if(p==='local-plan-end')changed=true;}})}),null);
 let ownerCurrent=true;assert.equal(runCurrentOrdinaryTargetPlan({live:()=>ownerCurrent,cheap:()=>ownerCurrent,plan:current=>reflowOrdinaryLocalTarget({...args,current,onBoundary:p=>{if(p==='local-plan-enter')ownerCurrent=false;}})}),null);
 assert.equal(runCurrentOrdinaryTargetPlan({live:()=>false,cheap:()=>true,plan:()=>{assert.fail('stale exact source must not plan');}}),null);
});

test('actual UIC whole instruction keeps exact projected source crop adjacent to protected screen (no floating roundtrip)',async()=>{
 const {ordinarySourceGroupCrop}=await import('../src/ordinary-local-target-reflow.mjs');
 // Actual UIC p3 source geometry, independent original metadata receipt
 // 79560dba...: selected owner rows y598.30/578.14 and an upper source
 // screenshot ending at projected pixel y277. The original source crop
 // is adjacent, never overlapping; PDF→pixel roundtrip expands by one.
 const scale=1200/792,viewport={scale,convertToViewportPoint:(x,y)=>[x*scale,(792-y)*scale],convertToPdfPoint:(x,y)=>[x/scale,792-y/scale]};
 const project=q=>[Math.floor(q[0]*scale),Math.floor((792-q[3])*scale),Math.ceil(q[2]*scale),Math.ceil((792-q[1])*scale)];
 const unproject=q=>[q[0]/scale,792-q[3]/scale,q[2]/scale,792-q[1]/scale];
 const scopes=[[90.024,595.8712,515.5792,608.0152],[108.02,575.7112,535.65136,587.8552]];
 const foreign=[[108,609.8,236.25,720],[243.71,609.8,411.51,716.60],[419.17,609.8,529.41,661.5],[108,271.51,335.24,553.96],[345.2,271.51,499.69,553.96]];
 const minimal=[135,277,813,329],rasters=foreign.map(project);
 const canvas=createCanvas(928,1200),host=canvas.getContext('2d');host.fillStyle='white';host.fillRect(0,0,928,1200);
 host.fillStyle='#606060';for(const [l,t,r,b] of rasters)host.fillRect(l,t,r-l,b-t);
 const args={sourceScopes:scopes,viewport,before:canvas,host,foreign,nominalSize:11.04,allowAuthoredColorVacancy:true};
 const old=project(ordinaryLocalVacantArea({...args,area:unproject(minimal)}));
 assert.ok(old[1]<minimal[1]&&rasters.some(r=>r[0]<old[2]&&old[0]<r[2]&&r[1]<old[3]&&old[1]<r[3]));
 const expanded=ordinaryLocalVacantArea({...args,area:minimal,projectedPixels:true});
 assert.equal(expanded[1],minimal[1]);
 const got=ordinarySourceGroupCrop({minimal,expanded,rasters,pageSize:[928,1200]});
 assert.ok(got);assert.equal(got[1],277);assert.ok(got[2]>=minimal[2]&&got[3]>=minimal[3]);assert.ok(!rasters.some(r=>r[0]<got[2]&&got[0]<r[2]&&r[1]<got[3]&&got[1]<r[3]));
 assert.deepEqual(ordinarySourceGroupCrop({minimal,expanded:old,rasters,pageSize:[928,1200]}),minimal,'optional invalid expanded geometry must not veto unchanged source-owned crop');
 assert.equal(ordinarySourceGroupCrop({minimal:[135,276,813,329],expanded,rasters,pageSize:[928,1200]}),null,'actual source crop touching original screenshot stays held');
 const expandedIntoForeign=[135,277,900,380];assert.deepEqual(ordinarySourceGroupCrop({minimal,expanded:expandedIntoForeign,rasters,pageSize:[928,1200]}),minimal);
});

test('distinct approved Fo12 source fields use separate actual clean backing and protect foreign ink inside their native row',async()=>{
 const {reflowOrdinaryDistinctSourceRows}=await import('../src/ordinary-local-target-reflow.mjs');
 const {default:catalogue}=await import('../src/public-local-native-group-reading.json',{with:{type:'json'}});
 const g=catalogue.groups.find(x=>x.id==='cover-interleaved-native-three-cell-values'),targets=g.targetLines,target=targets.join(''),w=440,h=148,supports=[[8,5,300,43],[8,55,428,92],[8,105,300,143]],original=blank(w,h),clean=blank(w,h),host=blank(w,h),mark=(x,y)=>x>=8&&x<28&&y>=5&&y<43;
 for(let y=5;y<43;y++)for(let x=8;x<300;x++){for(const a of [original,clean,host])a.set(mark(x,y)?[0,0,0,255]:[242,242,242,255],(y*w+x)*4);}
 const segments=targets.map((target,i)=>({target,rows:[i],nominalSize:18})),args={segments,target,supports,width:w,height:h,sourceOriginal:original,clean,clearedHost:host,baseStyle:style,nominalSize:18,blocked:mark,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif',selectedAuthoredBacking:true,allowAuthoredColorVacancy:true,includeTargetProof:true};
 // Former distinct-row planner ignores vacancy inside the selected source
 // scope and its late white-only target check must reject this clean authored
 // backing, although the original role and current actual vacancy are exact.
 const {planAdaptivePdfParagraph}=await import('../src/pdf-paragraph-reflow.mjs'),q=[8,h-43,300,h-5],context=createCanvas(1,1).getContext('2d');
 const old=planAdaptivePdfParagraph({target:targets[0],sourceScopes:[q],page:[0,0,w,h],area:q,nominalSize:18,minSize:8,maxCharsPerLine:targets[0].length,measure:(text,size)=>{context.font=size+'px '+args.fontFamily;const m=context.measureText(text);return {width:m.width,left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent};},baseStyle:style,isVacant:()=>false,verifyVacancy:()=>false,current:()=>true});
 assert.ok(old?.complete);assert.equal(host[(10*w+40)*4],242,'old late white backing condition would reject the entire cell');
 const got=reflowOrdinaryDistinctSourceRows(args);assert.ok(got);assert.equal(got.lines.join(''),target);assert.equal(got.segmentBoxes.length,3);
 for(let i=0;i<got.targetProof.ink.length;i++)if(got.targetProof.ink[i]){const x=i%w,y=Math.floor(i/w);assert.ok(supports.filter(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]).length===1);assert.equal(mark(x,y),false);}
 assert.equal(reflowOrdinaryDistinctSourceRows({...args,segments:[segments[1],segments[0],segments[2]]}),null);
 assert.equal(reflowOrdinaryDistinctSourceRows({...args,blocked:(x,y)=>mark(x,y)||y>=55&&y<92}),null);
});

test('current counted sibling can measure a true right-hand writing band despite a neighboring protected fringe',()=>{
 const w=900,h=100,before=createCanvas(w,h),hostCanvas=createCanvas(w,h),host=hostCanvas.getContext('2d'),src=before.getContext('2d');
 for(const g of [src,host]){g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#000';g.fillRect(310,69,340,1);g.fillRect(850,0,8,h);}
 const viewport={scale:1,convertToViewportPoint:(x,y)=>[x,h-y],convertToPdfPoint:(x,y)=>[x,h-y]},sourceScope=[136,30,448,53],area=[134,28,450,55],foreign=[[310,29,650,32],[850,0,858,h]];
 const opts={area,sourceScopes:[sourceScope],viewport,before,host,foreign,nominalSize:20};
 const old=ordinaryLocalVacantArea(opts),candidate=ordinaryLocalVacantArea({...opts,allowCountedSiblingRightBand:true});
 assert.equal(old[2],450);assert.ok(candidate[2]>=800&&candidate[2]<=850);assert.equal(candidate[0],old[0]);assert.equal(candidate[3],old[3]);
 const [L,T,R,B]=[Math.floor(candidate[0]),Math.floor(h-candidate[3]),Math.ceil(candidate[2]),Math.ceil(h-candidate[1])],W=R-L,H=B-T,pixels=src.getImageData(L,T,W,H).data,blocked=(x,y)=>foreign.some(q=>x+L>=q[0]&&x+L<q[2]&&y+T>=h-q[3]&&y+T<h-q[1]);
 const fit=reflowOrdinaryLocalTarget({target:'• (20-25) HT1700 無塵泡棉清潔棉棒（UltraSOLV® Swabs）',supports:[[136-L,h-53-T,448-L,h-30-T]],width:W,height:H,sourceOriginal:pixels,clean:pixels.slice(),clearedHost:pixels.slice(),baseStyle:style,nominalSize:18,blocked,selectedAuthoredBacking:true,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif'});
 assert.ok(fit);assert.ok(fit.size>=17,'this measured vacancy fits almost the actual intended nominal size, not the former tiny fit');
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(blocked(x,y)){const k=(y*W+x)*4;assert.deepEqual(fit.pixels.slice(k,k+4),pixels.slice(k,k+4));}
 const noRoom=ordinaryLocalVacantArea({...opts,allowCountedSiblingRightBand:true,foreign:[...foreign,[448,0,850,h]]});assert.equal(noRoom[2],450);
});

test('measured reverse vacancy is a legal alternative near a source anchored at the right/bottom, never over a real protected owner',()=>{
 const w=160,h=100,before=createCanvas(w,h),origin=before.getContext('2d'),host=createCanvas(w,h).getContext('2d');
 for(const g of [origin,host]){g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#000';g.fillRect(125,0,3,h);g.fillRect(0,80,w,3);g.fillRect(25,0,3,h);g.fillRect(25,10,100,3);}
 const viewport={scale:1,convertToViewportPoint:(x,y)=>[x,h-y],convertToPdfPoint:(x,y)=>[x,h-y]},area=[92,45,125,65],sourceScopes=[[94,47,122,63]],foreign=[[25,0,28,h],[0,0,w,20],[125,0,128,h],[28,87,125,90]];
 const got=ordinaryLocalVacantArea({area,sourceScopes,viewport,before,host,foreign,nominalSize:15,allowAdjacentVacancy:true});
 assert.ok(got[0]<area[0]&&got[0]>=28);assert.ok(got[3]>area[3]&&got[3]<=87);assert.ok(got[2]<=125);assert.ok(got[1]>=20);
});

test('actual Fo13 three arrow label supports keep each exact approved reading in its original distinct field',async()=>{
 const {reflowOrdinaryDistinctSourceRows,separateNativeSourceWritingBands}=await import('../src/ordinary-local-target-reflow.mjs');
 const targets=['電源線','訊號線','歧管'],target=targets.join(''),w=120,h=66,originalSupports=[[10,7,28,23],[10,25,92,41],[10,43,68,59]],supports=separateNativeSourceWritingBands(originalSupports,w,h),original=blank(w,h),clean=blank(w,h),host=blank(w,h),red=(x,y)=>x>=2&&x<9&&[14,32,50].includes(y);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(red(x,y))for(const a of [original,clean,host])a.set([255,0,0,255],(y*w+x)*4);
 const args={segments:targets.map((target,i)=>({target,rows:[i],nominalSize:15})),target,supports,width:w,height:h,sourceOriginal:original,clean,clearedHost:host,baseStyle:style,nominalSize:15,blocked:red,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif',selectedAuthoredBacking:true,allowAuthoredColorVacancy:true};
 const r=reflowOrdinaryDistinctSourceRows(args);assert.ok(r);assert.deepEqual(r.lines,targets);assert.equal(r.segmentBoxes.length,3);assert.ok(r.segmentBoxes[0][2]>originalSupports[0][2],'actual nearby whitespace is available rather than fixed original text width');
 for(const [i,box] of r.segmentBoxes.entries()){let q=supports[i];assert.ok(box[0]>=q[0]&&box[1]>=q[1]&&box[2]<=q[2]&&box[3]<=q[3]);}
 for(let i=0;i<r.targetProof.ink.length;i++)if(r.targetProof.ink[i]){const x=i%w,y=Math.floor(i/w);assert.equal(red(x,y),false);assert.equal(supports.filter(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]).length,1);}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(red(x,y))assert.deepEqual(r.pixels.subarray((y*w+x)*4,(y*w+x)*4+4),host.subarray((y*w+x)*4,(y*w+x)*4+4));
 assert.equal(reflowOrdinaryDistinctSourceRows({...args,blocked:(x,y)=>red(x,y)||y>=25&&y<41}),null);
});

test('three exact native table fields use genuine adjacent whitespace with original owner ink limited to its source support',async()=>{
 const {reflowOrdinaryDistinctSourceRows,separateNativeSourceWritingBands}=await import('../src/ordinary-local-target-reflow.mjs');const {default:catalogue}=await import('../src/public-local-native-group-reading.json',{with:{type:'json'}});
 const g=catalogue.groups.find(x=>x.id==='cover-interleaved-native-three-cell-values'),targets=g.targetLines,target=targets.join(''),w=440,h=90,supports=[[10,5,36,24],[10,34,54,53],[10,63,36,81]],clean=blank(w,h),original=clean.slice(),host=clean.slice(),mark=(x,y)=>x>=100&&x<102&&y>=3&&y<25||x>=410&&x<414;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mark(x,y)){for(const a of [clean,original,host])a.set([0,0,0,255],(y*w+x)*4);}
 const segments=targets.map((target,i)=>({target,rows:[i],nominalSize:18})),args={segments,target,supports,width:w,height:h,sourceOriginal:original,clean,clearedHost:host,baseStyle:style,nominalSize:18,blocked:mark,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif',selectedAuthoredBacking:true,allowAuthoredColorVacancy:true,includeTargetProof:true};
 const writingBands=separateNativeSourceWritingBands(supports,w,h);assert.ok(writingBands);
 const got=reflowOrdinaryDistinctSourceRows({...args,writingBands});assert.ok(got);assert.equal(got.lines.join(''),target);assert.equal(got.segmentBoxes.length,3);assert.ok(got.segmentBoxes[1][2]>supports[1][2]);
 for(let i=0;i<got.targetProof.ink.length;i++)if(got.targetProof.ink[i]){const x=i%w,y=Math.floor(i/w);assert.ok(writingBands.filter(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]).length===1);assert.equal(mark(x,y),false);}
 const blocked=(x,y)=>mark(x,y)||y>=writingBands[0][1]&&y<writingBands[0][3];assert.equal(reflowOrdinaryDistinctSourceRows({...args,writingBands,blocked}),null);
});

test('complete selected target alpha can cross temporary crop edge then move into real protected-source vacancy without clipping',()=>{
 const width=210,height=52,target='HT1700 及 HT1701',supports=[[3,8,145,30]],sourceOriginal=blank(width,height),clean=sourceOriginal.slice(),host=clean.slice();
 const blocked=(x,y)=>x>=185||y>=42;for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(blocked(x,y))for(const a of [sourceOriginal,clean,host])a.set([0,0,0,255],(y*width+x)*4);
 const args={target,supports,width,height,sourceOriginal,clean,clearedHost:host,baseStyle:style,nominalSize:17,selectedAuthoredBacking:true,includeTargetProof:true,blocked,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif'};
 const normal=reflowOrdinaryLocalTarget(args);assert.ok(normal);let expanded=0;
 const displaced=(W,H)=>{if(W>width&&H>height)expanded++;const c=createCanvas(W,H),g=c.getContext('2d'),draw=g.fillText.bind(g);g.fillText=(t,x,y,...rest)=>draw(t,x-12,y,...rest);return c;};
 const got=reflowOrdinaryLocalTarget({...args,createCanvas:displaced});assert.ok(got);assert.ok(expanded>0,'actual clipping recovered from a larger transparent target-only surface');assert.equal(got.lines.join(''),target);assert.equal(got.count,normal.count);assert.equal(got.size,normal.size);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(blocked(x,y)){const k=(y*width+x)*4;assert.deepEqual(got.pixels.slice(k,k+4),host.slice(k,k+4));assert.equal(got.targetProof.ink[k/4],0);}
 assert.equal(reflowOrdinaryLocalTarget({...args,current:()=>false,createCanvas:displaced}),null);
});

test('actual Fig4 source row geometry keeps power, signal and manifold independently near their source arrow',async()=>{
 const {reflowOrdinaryDistinctSourceRows,separateNativeSourceWritingBands}=await import('../src/ordinary-local-target-reflow.mjs');
 const {default:pack}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),document=pack.find(d=>d.rawSHA==='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899'),boxes=document.nativeSkeleton[2].units[14].boxes;
 const scale=928/document.nativeSkeleton[2].view.width||928/612,targets=['電源線','訊號線','歧管'];
 const left=boxes[0].x-3,top=Math.max(...boxes.map(b=>b.y+b.h))+2;
 const supports=boxes.map(b=>[Math.floor((b.x-left)*scale),Math.floor((top-b.y-b.h)*scale),Math.ceil((b.x+b.w-left)*scale),Math.ceil((top-b.y+b.h*.22)*scale)]);
 const w=Math.max(...supports.map(b=>b[2]))+50,h=Math.max(...supports.map(b=>b[3]))+6;
 const clean=blank(w,h),original=clean.slice(),host=clean.slice(),mark=x=>x===1||x===w-2;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mark(x))for(const a of [clean,original,host])a.set([255,0,0,255],(y*w+x)*4);
 const target=targets.join(' '),args={target,supports,width:w,height:h,sourceOriginal:original,clean,clearedHost:host,baseStyle:style,nominalSize:boxes[0].h*scale,blocked:mark,current:()=>true,createCanvas,fontFamily:'"Noto Sans CJK TC",sans-serif',selectedAuthoredBacking:true,allowAuthoredColorVacancy:true};
 const flattened=reflowOrdinaryLocalTarget(args);assert.ok(flattened);assert.ok(flattened.targetLineCount<targets.length,'ordinary prose can legitimately combine words, not these separate arrow roles');
 const bands=separateNativeSourceWritingBands(supports,w,h);
 const labelSupports=supports.map((q,i)=>[q[0],Math.max(q[1],bands[i][1]),q[2],Math.min(q[3],bands[i][3])]);
 const distinct=reflowOrdinaryDistinctSourceRows({...args,supports:labelSupports,target:targets.join(''),segments:targets.map((target,i)=>({target,rows:[i],nominalSize:boxes[i].h*scale})),writingBands:bands});
 assert.ok(distinct);assert.deepEqual(distinct.lines,targets);
 for(const [i,box] of distinct.segmentBoxes.entries()){const band=bands[i];assert.ok(box[1]>=band[1]&&box[3]<=band[3]);if(i)assert.ok(box[1]>=distinct.segmentBoxes[i-1][3]);}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mark(x))assert.deepEqual(distinct.pixels.slice((y*w+x)*4,(y*w+x)*4+4),host.slice((y*w+x)*4,(y*w+x)*4+4));
});

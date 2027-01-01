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
test('anti-aliased light blue ink on exact printed part number is not a geometric rejection',async()=>{
 const {whiteBodyOwnerRegion}=await import('../src/ordinary-closed-caption.mjs'),{pixels,dot}=scene();pixels.fill(255);
 for(let y=15;y<25;y++)for(let x=17;x<66;x++)if((x+y)%4===0)dot(x,y,x<29?0:0,x<29?90:0,x<29?170:0);
 dot(17,15,237,245,251);dot(18,15,238,245,251);
 const p=whiteBodyOwnerRegion({original:pixels,host:pixels,width:W,height:H,boxes,foreign:[],source:'Use HT4536D pad.',target:'使用 HT4536D 研磨墊。'});
 assert.ok(p);assert.deepEqual(p.blueCodes,['HT4536D']);
 assert.equal(whiteBodyOwnerRegion({original:pixels,host:pixels,width:W,height:H,boxes,foreign:[],source:'Use HT4536D pad.',target:'使用其他研磨墊。'}),null);
 dot(18,15,251,245,238);assert.equal(whiteBodyOwnerRegion({original:pixels,host:pixels,width:W,height:H,boxes,foreign:[],source:'Use HT4536D pad.',target:'使用 HT4536D 研磨墊。'}),null);
});
test('source-owned entirely blue warning retains original emphasis without requiring a part number',async()=>{
 const {whiteBodyOwnerRegion}=await import('../src/ordinary-closed-caption.mjs'),{pixels,dot}=scene();pixels.fill(255);
 for(let y=15;y<25;y++)for(let x=17;x<66;x++)if((x+y)%4===0)dot(x,y,0,112,192);
 const r=whiteBodyOwnerRegion({original:pixels,host:pixels,width:W,height:H,boxes,foreign:[],source:'NOTE:',target:'備註：'});
 assert.ok(r);assert.deepEqual(r.inkColor,[0,112,192]);assert.equal(r.bold,true);
});
test('a true pastel heading band allows natural reflow while protecting the full source background',async()=>{
 const {highlightedBodyOwnerRegion}=await import('../src/ordinary-closed-caption.mjs'),{pixels,dot}=scene();pixels.fill(255);
 for(let y=15;y<=24;y++)for(let x=16;x<=88;x++)dot(x,y,178,161,199);
 for(let y=17;y<=25;y++)for(let x=17;x<60;x++)if((x+y)%4===0)dot(x,y,0,0,0);
 const q=highlightedBodyOwnerRegion({original:pixels,host:pixels,width:W,height:H,boxes,foreign:[],source:'7. Scan Procedures',target:'7. 掃描程序'});
 assert.ok(q);assert.deepEqual(q.region,[16,12,89,28]);assert.deepEqual(q.paintArea,[16,15,89,25]);
 const changed=pixels.slice();changed.set([0,0,0,255],(20*W+80)*4);
 assert.equal(highlightedBodyOwnerRegion({original:pixels,host:changed,width:W,height:H,boxes,foreign:[],source:'7. Scan Procedures',target:'7. 掃描程序'}),null);
});
test('adjacent authored caption fragments are joined only when the first source reading is incomplete',async()=>{
 const {closedCaptionFragmentParts}=await import('../src/ordinary-closed-caption.mjs');
 const a={source:'Fig 4: Loaded-up',target:'圖 4：已沾附沉積物的'},b={source:'UltraSOLV® Sponge',target:'無塵清潔海綿（UltraSOLV® Sponge）'};
 assert.deepEqual(closedCaptionFragmentParts(a,b),[a.target,b.target]);
 assert.equal(closedCaptionFragmentParts({...a,source:'Fig 4: Loaded-up sponge',target:'圖 4：沾滿沉積物的海綿。'},b),null);
 assert.equal(closedCaptionFragmentParts(a,{source:'Step 7: Clean the chamber',target:'步驟 7：清潔腔室'}),null);
});
test('a clipped native box touching a previous translated row preserves neighbor and removes only connected own glyph',async()=>{
 const {trimmedWhiteBodyOwnerRegion}=await import('../src/ordinary-closed-caption.mjs'),{pixels,dot}=scene();pixels.fill(255);
 for(let y=16;y<26;y++)for(let x=18;x<65;x++)if((x+y)%4===0)dot(x,y,0,0,0);
 dot(64,13,0,0,0);dot(64,14,0,0,0);dot(64,15,0,0,0);dot(64,16,0,0,0);
 const host=pixels.slice();for(let x=18;x<45;x++)host.set([0,0,0,255],(13*W+x)*4);
 const p=trimmedWhiteBodyOwnerRegion({original:pixels,host,width:W,height:H,boxes:[[16,12,67,27]],foreign:[[16,8,50,15]],source:'Keep the pad moist.',target:'保持研磨墊微濕。'});
 assert.ok(p);assert.equal(p.paintArea[1],15);const [l,t,r]=p.region,w=r-l;assert.deepEqual([...p.background.slice(((13-t)*w+20-l)*4,((13-t)*w+20-l)*4+4)],[0,0,0,255]);assert.deepEqual([...p.background.slice(((13-t)*w+64-l)*4,((13-t)*w+64-l)*4+4)],[255,255,255,255]);
});
test('adjoining native paragraph owners may reflow together after one neighbor has already been translated',async()=>{
 const {whiteBodyGroupOwnerRegion}=await import('../src/ordinary-closed-caption.mjs');
 const original=new Uint8ClampedArray(W*H*4).fill(255),host=original.slice();
 for(let y=15;y<22;y++)for(let x=20;x<70;x++)if((x+y)%3===0)original.set([0,0,0,255],(y*W+x)*4);
 for(let y=26;y<33;y++)for(let x=20;x<65;x++)if((x+y)%3===0)original.set([0,0,0,255],(y*W+x)*4);
 host.set(original);
 for(let y=26;y<33;y++)for(let x=20;x<65;x++)host.set(x<45&&(x+y)%2===0?[0,0,0,255]:[255,255,255,255],(y*W+x)*4);
 const args={original,host,width:W,height:H,sourceBoxes:[[19,14,71,23],[19,25,66,34]],currentBoxes:[[19,14,71,23],[19,25,46,34]],foreign:[[10,40,80,55]],source:'Cover the component. Wipe afterward.',target:'覆蓋零件。 完成後擦拭。'};
 assert.ok(whiteBodyGroupOwnerRegion(args));
 const withForeign=host.slice();withForeign.set([255,0,0,255],(28*W+60)*4);assert.equal(whiteBodyGroupOwnerRegion({...args,host:withForeign}),null);const detached=host.slice();detached.set([0,0,0,255],(28*W+60)*4);assert.equal(whiteBodyGroupOwnerRegion({...args,host:detached}),null);
 assert.equal(whiteBodyGroupOwnerRegion({...args,foreign:[[40,19,45,25]]}),null);
});
test('ordinary unboxed body defaults to measured blank continuation instead of reducing a short source label to tiny Chinese',async()=>{
 const {prepareClosedWhiteCaption}=await import('../src/ordinary-closed-caption.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 // Same measured source box dimensions and overlapping previous baseline as
 // the actual Foamtec01 p7 second blue warning, shifted into a small fixture.
 const W=530,H=96,before=createCanvas(W,H),g=before.getContext('2d');
 g.fillStyle='white';g.fillRect(0,0,W,H);g.fillStyle='#0070c0';g.font='bold 16px Arial';g.fillText('DPS® CHAMBER',12,42);
 // Native/protected neighbor and a separate actual non-white edge stop the
 // writing band's growth. The remainder is a proven unchanged white field.
 g.fillStyle='#ededed';g.fillRect(300,25,1,24);
 const host=createCanvas(W,H).getContext('2d');host.drawImage(before,0,0);
 const args={before,host,boxes:[[10,25,162,49]],foreign:[[10,0,500,29],[320,25,500,50]],source:'DPS® CHAMBER',translation:'DPS® 腔室粒子缺陷的關鍵步驟。',unboxed:true,createCanvas,current:()=>true};
 const fixed=prepareClosedWhiteCaption({...args,extend:false}),natural=prepareClosedWhiteCaption(args);
 assert.ok(fixed&&natural);assert.ok(natural.plan.size>fixed.plan.size);assert.equal(natural.plan.lines.join(''),args.translation);
 assert.ok(natural.region[2]<=300);assert.ok(natural.commit());
 const original=before.getContext('2d').getImageData(0,0,W,H).data,after=host.getImageData(0,0,W,H).data;
 for(let y=0;y<H;y++)for(let x=natural.region[2];x<W;x++){const i=(y*W+x)*4;assert.deepEqual(after.subarray(i,i+4),original.subarray(i,i+4));}
});

test('independent authored stroke footprint supplies foreign rule geometry without a width gate',async()=>{
 const {ordinaryIndependentStrokeFootprints,whiteBodyOwnerRegion,trimmedWhiteBodyOwnerRegion}=await import('../src/ordinary-closed-caption.mjs');
 const OPS=Object.fromEntries(['save','restore','transform','setLineWidth','setStrokeRGBColor','setStrokeGray','constructPath','stroke','fill'].map((k,i)=>[k,i+1]));
 const list={fnArray:[],argsArray:[]},op=(k,a=null)=>{list.fnArray.push(OPS[k]);list.argsArray.push(a);};
 const line=({x=10,y=30,width=3,color='#000000',draw='stroke'}={})=>{op('save');op('transform',[1,0,0,1,x,y]);op('setStrokeRGBColor',[color]);op('setLineWidth',[width]);op('constructPath',[OPS[draw],[[0,0,0,1,70,0]],[0,0,70,0]]);op('restore');};
 line();line();line({y:56,width:8});line({y:42,color:'#ffffff'});line({y:12,draw:'fill'});
 const strokes=ordinaryIndependentStrokeFootprints(list,OPS);
 assert.deepEqual(strokes.map(r=>r.box),[[8.5,28.5,81.5,31.5],[6,52,84,60]]);
 assert.equal(strokes[0].indices.length,2);
 assert.equal(ordinaryIndependentStrokeFootprints({...list,fnArray:list.fnArray.slice(1)},OPS),null);
 // A real black independent rule lies inside the conservative text box.
 // The old region clears it. The new source footprint trims the paint
 // area, preserves all rule pixels, and keeps the independent text region.
 const pixels=new Uint8ClampedArray(W*H*4).fill(255);
 const dark=(x,y)=>pixels.set([0,0,0,255],(y*W+x)*4);
 for(let y=17;y<23;y++)for(let x=21;x<65;x++)if((x+y)%3===0)dark(x,y);
 for(let y=29;y<32;y++)for(let x=10;x<80;x++)dark(x,y);
 const args={original:pixels,host:pixels,width:W,height:H,boxes:[[13,14,78,29]],foreign:[],source:'Clean component.',target:'清潔零件。',extend:false};
 const old=whiteBodyOwnerRegion(args);assert.ok(old);assert.ok(old.region[3]>29);
 const foreign=strokes.map(({box})=>[Math.floor(box[0]),Math.floor(box[1]),Math.ceil(box[2]),Math.ceil(box[3])]);
 const fixed=whiteBodyOwnerRegion({...args,foreign})??trimmedWhiteBodyOwnerRegion({...args,foreign});
 assert.ok(fixed?.background);assert.equal(fixed.paintArea[3],28);
 // Rule ending inside the conservative two-pixel owner fringe must
 // still protect its complete band and leave the true source editable.
 const fringe=trimmedWhiteBodyOwnerRegion({...args,boxes:[[13,14,78,32]],foreign:[foreign[0]]});
 assert.ok(fringe?.background);assert.equal(fringe.paintArea[3],28);

 for(let y=29;y<Math.min(32,fixed.region[3]);y++)for(let x=Math.max(10,fixed.region[0]);x<Math.min(80,fixed.region[2]);x++){
  const i=((y-fixed.region[1])*(fixed.region[2]-fixed.region[0])+x-fixed.region[0])*4;
  assert.deepEqual([...fixed.background.subarray(i,i+4)],[0,0,0,255]);
 }
 // Unknown coloured artwork remains foreign, never a new paint grant.
 assert.equal(whiteBodyOwnerRegion({...args,foreign:[[25,18,35,21]]}),null);
});

test('complete selected paragraph clears every actual source line when a shorter lower line has a foreign revision to its right',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas');
 const {prepareClosedWhiteCaption}=await import('../src/ordinary-closed-caption.mjs');
 const width=600,height=140,before=createCanvas(width,height),g=before.getContext('2d'),host=createCanvas(width,height).getContext('2d');
 g.fillStyle='white';g.fillRect(0,0,width,height);g.fillStyle='black';g.font='20px sans-serif';g.fillText('Semiconductor & Microsystems',44,62);g.fillText('Fabrication Laboratory',44,99);g.fillText('Revision: A',365,99);
 const boxes=[[40,40,360,74],[40,72,300,108]],foreign=[[360,80,500,111]],source='Semiconductor & Microsystems Fabrication Laboratory',translation='半導體與微系統製造實驗室';
 host.drawImage(before,0,0);const initial=host.getImageData(0,0,width,height).data;
 const args={before,host,boxes,foreign,source,translation,unboxed:true,createCanvas,current:()=>true};
 const p=prepareClosedWhiteCaption(args);assert.ok(p?.commit(),'complete current source clearance');
 const after=host.getImageData(0,0,width,height).data;
 const lowerInk=[];for(let y=80;y<108;y++)for(let x=40;x<300;x++){const k=(y*width+x)*4;if(initial[k]<246)lowerInk.push(k);}
 assert.ok(lowerInk.length);assert.ok(lowerInk.every(k=>after[k]===255&&after[k+1]===255&&after[k+2]===255),'all lower original glyphs are removed, even if the complete target fits above');
 assert.ok(p.boxes.every(q=>q[3]<=80));
 const inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(!inside(p.region,x,y)||foreign.some(q=>inside(q,x,y))){const k=(y*width+x)*4;assert.deepEqual(after.subarray(k,k+4),initial.subarray(k,k+4));}
 p.rollback();assert.deepEqual(host.getImageData(0,0,width,height).data,initial);
 g.fillStyle='black';g.fillRect(80,91,6,6);host.drawImage(before,0,0);
 assert.equal(prepareClosedWhiteCaption({...args,foreign:[...foreign,[78,89,88,100]]}),null,'a foreign owner in the selected lower source cannot authorize erasure');
 assert.equal(prepareClosedWhiteCaption({...args,current:()=>false}),null);
});

test('complete selected multi-line white transaction preserves the exact independently continuous antialiased source divider',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas');
 const {prepareClosedWhiteCaption,independentWhiteRasterRules}=await import('../src/ordinary-closed-caption.mjs');
 const width=600,height=140,before=createCanvas(width,height),g=before.getContext('2d'),host=createCanvas(width,height).getContext('2d');
 g.fillStyle='white';g.fillRect(0,0,width,height);g.fillStyle='black';g.font='20px sans-serif';g.fillText('Semiconductor & Microsystems',44,62);g.fillText('Fabrication Laboratory',44,99);g.fillText('Revision: A',365,99);
 // Actual authored raster rule occupies the selected lower fringe, spans
 // both ends of the complete native envelope, and has exact AA values.
 g.fillStyle='#bfbfbf';g.fillRect(38,107,520,1);g.fillStyle='#404040';g.fillRect(38,108,520,1);
 // A real selected dark descender touches, but does not change, the
 // independently continuous rule. Its adjacent source ink must clear.
 g.fillStyle='black';g.fillRect(285,100,2,7);
 const boxes=[[40,40,360,74],[40,72,300,108]],foreign=[[360,80,500,105]],source='Semiconductor & Microsystems Fabrication Laboratory',translation='半導體與微系統製造實驗室';
 host.drawImage(before,0,0);const initial=host.getImageData(0,0,width,height).data;
 const rules=[[38,107,558,108],[38,108,558,109]];
 const args={before,host,boxes,foreign,source,translation,unboxed:true,createCanvas,current:()=>true},p=prepareClosedWhiteCaption(args);assert.ok(p?.commit());
 const after=host.getImageData(0,0,width,height).data;for(const q of rules){for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++){const k=(y*width+x)*4;assert.deepEqual(after.subarray(k,k+4),initial.subarray(k,k+4),'complete original rule RGBA retained');}}
 for(let y=80;y<107;y++)for(let x=40;x<300;x++){const k=(y*width+x)*4;if(initial[k]<246)assert.equal(after[k],255,'all source glyphs removed, including adjacent descender');}
 for(let y=80;y<105;y++)for(let x=360;x<500;x++){const k=(y*width+x)*4;assert.deepEqual(after.subarray(k,k+4),initial.subarray(k,k+4));}
 p.rollback();assert.deepEqual(host.getImageData(0,0,width,height).data,initial);
 assert.deepEqual(independentWhiteRasterRules({original:initial,host:initial,width,height,boxes}),rules);
 host.fillStyle='white';host.fillRect(250,108,1,1);assert.equal(prepareClosedWhiteCaption(args),null,'prior modified independent rule cannot be hidden');
 const altered=initial.slice();altered.set([0,0,0,255],(108*width+285)*4);const suspect=independentWhiteRasterRules({original:altered,host:altered,width,height,boxes});assert.deepEqual(suspect,[[38,107,558,108]],'nonuniform selected intersection is not a verified rule');
});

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

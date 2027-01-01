import test from 'node:test';
import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {fitRotatedOrdinarySourceBands} from '../src/ordinary-rotated-preview-source.mjs';
const W=260,H=220,r={supports:[[107,10,182,41],[85,42,183,73],[91,108,198,139],[105,141,183,172],[82,173,206,204]],target:'AMAT Centura 腔室濕式清潔前。'},q=[82,10,206,204],hard=[[182,42,203,73],[113,75,175,106],[245,0,260,H]],other=[],committed=[],base=new Uint8ClampedArray(W*H*4).fill(255),contains=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3],forbidden=(x,y)=>hard.some(q=>contains(q,x,y));
const args={r,q,W,H,hard,other,committed,nominal:48,min:12,viewport:{scale:1.5},font:'sans-serif',make:createCanvas,base,forbidden};
test('retained natural lines keep Latin model tokens whole and never cover native registered symbol or number band',()=>{
 const got=fitRotatedOrdinarySourceBands(args);assert.ok(got);assert.equal(got.texts[0],'AMAT');assert.equal(got.texts[1],'Centura');assert.equal(got.texts.slice(2).join(''),'腔室濕式清潔前。');assert.ok(got.ink.length>=30);for(const [k]of got.ink){const x=k/4%W,y=Math.floor(k/4/W);assert.equal(forbidden(x,y),false);assert.ok(got.boxes.some(b=>contains(b,x,y)));}
});
test('no target when all true backing is occupied, or only one source band remains',()=>{
 assert.equal(fitRotatedOrdinarySourceBands({...args,base:new Uint8ClampedArray(W*H*4)}),null);
 assert.equal(fitRotatedOrdinarySourceBands({...args,r:{...r,supports:[r.supports[0]]}}),null);
});

test('same-line registered mark remains between exact Latin brand and translated noun',()=>{
 const W=400,H=100,q=[10,15,390,85],mark=[205,15,240,85],r={supports:[[10,15,205,85],[240,15,390,85]],target:'AMAT Centura 腔室',literalAnchors:[{text:'Centura',mark:'®*',box:mark,bandBox:[80,15,205,85]}]},got=fitRotatedOrdinarySourceBands({...args,W,H,q,r,hard:[mark],base:new Uint8ClampedArray(W*H*4).fill(255),nominal:40,min:12,forbidden:(x,y)=>contains(mark,x,y)});
 assert.ok(got);assert.deepEqual(got.texts,['AMAT Centura','腔室']);assert.ok(got.boxes[0][2]<=mark[0]);assert.ok(got.boxes[1][0]>=mark[2]);assert.equal(fitRotatedOrdinarySourceBands({...args,W,H,q,r:{...r,literalAnchors:[{...r.literalAnchors[0],text:'Different'}]},hard:[mark],base:new Uint8ClampedArray(W*H*4).fill(255),nominal:40,min:12,forbidden:(x,y)=>contains(mark,x,y)}),null);
});
test('actual authored hyphen split retains the complete Latin token and binds the next word to its original trademark band',()=>{
 const W=180,H=170,q=[10,10,170,160],mark=[100,75,130,105],r={supports:[[10,10,170,40],[10,42,170,72],[10,75,100,105],[10,108,170,138],[10,140,170,160]],target:'原先以 Scotch-Brite 清潔',literalAnchors:[{text:'Brite',mark:'™',box:mark,bandBox:[10,75,100,105],splitPrefix:'Scotch-',splitBand:[10,42,170,72]}]};
 const got=fitRotatedOrdinarySourceBands({...args,W,H,q,r,hard:[mark],base:new Uint8ClampedArray(W*H*4).fill(255),nominal:24,min:10,forbidden:(x,y)=>contains(mark,x,y)});assert.ok(got);assert.ok(got.texts.includes('Scotch-'));const i=got.texts.indexOf('Brite');assert.ok(i>=0);assert.ok(got.boxes[i][1]>=75&&got.boxes[i][3]<=105&&got.boxes[i][2]<=100);assert.equal(got.texts.join('').replace(/\s/gu,''),r.target.replace(/\s/gu,''));
});

test('rotated actual body owner remains current after disjoint independently committed wordmark but not an owned glyph or changed original',async()=>{
 const {captureRotatedOwnerHostCurrent}=await import('../src/ordinary-rotated-preview-source.mjs');
 const original=new Uint8ClampedArray(8*4).fill(255),initial=original.slice(),stamp=initial.slice();stamp.set([0,0,0,255],4);stamp.set([20,20,20,255],12);initial.set([20,20,20,255],12);
 let source=original.slice(),host=initial.slice(),live=true;
 const capture=()=>captureRotatedOwnerHostCurrent({originalSource:original,initialHost:initial,stamp,targetInkOffsets:[12],readSource:()=>source,readHost:()=>host,sourceCurrent:()=>live});
 const owner=capture();assert.ok(owner?.current());host=stamp.slice();assert.ok(owner.markCommitted());host.set([30,30,30,255],24);
 assert.equal(owner.current(),true,'independent wordmark has own disjoint pixels');
 host[12]=40;assert.equal(owner.current(),false,'unchanged-in-delta target glyph still belongs to current body');host[12]=20;assert.equal(owner.current(),false);
 host=initial.slice();const stale=capture();host[24]=0;assert.equal(stale.current(),false,'cannot overwrite a different host before own commit');
 host=initial.slice();const oldSource=capture();host=stamp.slice();assert.ok(oldSource.markCommitted());source[0]=0;assert.equal(oldSource.current(),false,'whole source original custody stays exact');
});

test('exact Fo04 original caption source bands prefer contiguous local whitespace before crossing protected equipment photograph',()=>{
 const W=1200,H=928,q=[82,299,206,493],hard=[[182,331,203,362],[113,364,175,395],[245,218,965,758]],r={supports:[[107,299,182,330],[85,331,183,362],[91,397,136,428],[135,397,158,428],[104,397,120,428],[157,397,173,428],[157,397,189,428],[188,397,198,428],[105,430,183,461],[82,462,126,493],[132,462,206,493]],target:'AMAT Centura 腔室濕式清潔前。',literalAnchors:[{text:'Centura',mark:'®',box:hard[0],bandBox:[85,331,183,362]}]};
 const got=fitRotatedOrdinarySourceBands({...args,W,H,q,r,hard,nominal:31,base:new Uint8ClampedArray(W*H*4).fill(255),font:'Arial',forbidden:(x,y)=>hard.some(b=>contains(b,x,y))});
 assert.ok(got);assert.equal(got.texts.join('').replace(/\s/gu,''),r.target.replace(/\s/gu,''));assert.ok(got.boxes.every(b=>b[2]<=245),'source caption must not jump across protected equipment photograph into unrelated far-right blank area');
});
test('actual rotated glyph mask takes its own real alpha bounds, not estimated text metrics; foreign ink remains forbidden',async()=>{
 const {actualRotatedTargetInk}=await import('../src/ordinary-rotated-preview-source.mjs');
 const width=20,height=12,base=new Uint8ClampedArray(width*height*4).fill(255),mask=new Uint8ClampedArray(width*height*4);
 // A real anti-alias edge is outside ideal glyph metrics but inside the actual
 // authored writing slot. Its exact visible pixels define the returned box.
 for(const [x,y]of [[3,3],[4,3],[8,4],[9,4],[15,8],[16,8]])mask[(y*width+x)*4+3]=128;
 const slots=[[2,2,12,6],[13,7,18,10]],args={mask,base,width,height,left:0,top:0,canvasWidth:width,slots,forbidden:()=>false};
 const got=actualRotatedTargetInk(args);assert.ok(got);assert.deepEqual(got.boxes,[[3,3,10,5],[15,8,17,9]]);assert.equal(got.ink.length,6);
 assert.equal(actualRotatedTargetInk({...args,forbidden:(x,y)=>x===9&&y===4}),null);
});

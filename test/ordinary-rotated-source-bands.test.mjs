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

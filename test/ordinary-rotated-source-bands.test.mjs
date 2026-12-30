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

import test from 'node:test';
import assert from 'node:assert/strict';
import {createNativeSourceRasterCache} from '../src/pdf-native-source-raster-cache.mjs';

const sourceSha='a'.repeat(64),pageNumber=3,open=()=>{},createCanvas=()=>{};
const fixture=(scale,mode='ownership')=>({sourceSha,pageNumber,scale,mode,width:30,height:40,group:[3,2,25,38],transform:[scale,0,0,-scale,0,1200]});
function backing(cache,size){
 const release=cache.budget.reserve(size);assert.ok(release);let closed=0;
 return {close(){if(!closed++)release();},get closed(){return closed;}};
}
test('only exact same source/page/renderer/transform can consume a small bounded retained source frame, once',()=>{
 const c=createNativeSourceRasterCache({sourceSha,pageNumber,open,createCanvas,limit:1024});
 assert.equal(c.compatible({open,createCanvas}),true);assert.equal(c.compatible({open:()=>{},createCanvas}),false);
 const old=backing(c,512);
 assert.ok(c.keep(fixture(5),old));
 assert.equal(c.take({...fixture(5,'final'),sourceSha:'b'.repeat(64)}),null);
 assert.equal(c.take({...fixture(5,'final'),pageNumber:2}),null);
 assert.equal(c.take({...fixture(5,'final'),transform:[5,0,0,-5,1,1200]}),null);
 assert.equal(c.take({...fixture(5,'final'),group:[3,1,25,38]}),null);
 assert.equal(c.take(fixture(5)),null);
 assert.equal(c.take(fixture(4,'final')),null);
 assert.equal(c.take(fixture(5,'final')),old);
 assert.equal(c.take(fixture(5,'final')),null);
 old.close();c.close();assert.equal(c.budget.stats().bytes,0);
});
test('shared budget can discard a lower-priority idle frame but never drops a current reader; cancellation clears idle frames',()=>{
 const control=new AbortController(),c=createNativeSourceRasterCache({sourceSha,pageNumber,open,createCanvas,signal:control.signal,limit:1024});
 const four=backing(c,400),five=backing(c,400);
 assert.ok(c.keep(fixture(4),four));assert.ok(c.keep(fixture(5),five));
 const active=c.take(fixture(5,'final'));
 assert.equal(active,five);
 const allocation=c.budget.reserve(600);
 assert.ok(allocation);assert.equal(four.closed,1);assert.equal(five.closed,0);
 assert.equal(c.budget.reserve(100),null);
 assert.equal(c.budget.stats().peak,1000);
 allocation();active.close();
 const idle=backing(c,200);assert.ok(c.keep(fixture(5),idle));
 control.abort();assert.equal(idle.closed,1);assert.equal(c.budget.stats().bytes,0);
});

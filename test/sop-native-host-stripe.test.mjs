import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';


test('actual SOP native first-read witness accepts the bounded batched viewport, not just old 32-row stripes',()=>{
 const source=readFileSync(new URL('./sop-page-focus-browser.mjs',import.meta.url),'utf8');
 const start=source.indexOf('function firstNativeHostStripe('),end=source.indexOf('const read=CanvasRenderingContext2D.prototype.getImageData;',start);
 assert.ok(start>=0&&end>start);
 const firstNativeHostStripe=new Function(source.slice(start,end)+';return firstNativeHostStripe;')();
 const legacy=(x,y,w,h,width,height)=>width===928&&height===1200&&x===0&&y===0&&w===928&&h===32;
 assert.equal(legacy(0,0,928,128,928,1200),false,'reproduce prior fixture false-negative after fractional batching');
 for(const rows of [32,64,96,128])assert.equal(firstNativeHostStripe(0,0,928,rows,928,1200),true);
 for(const args of [
  [1,0,928,128,928,1200],[0,32,928,128,928,1200],[0,0,927,128,928,1200],
  [0,0,928,129,928,1200],[0,0,928,160,928,1200],[0,0,928,31,928,1200],
  [0,0,928,33,928,1200],[0,0,928,128,928,1199],[0,0,928,128,929,1200]
 ])assert.equal(firstNativeHostStripe(...args),false);
 // Real browser pre/post hooks use this same pure predicate.
 assert.equal(source.match(/firstNativeHostStripe\(x,y,w,h,this\.canvas\.width,this\.canvas\.height\)/gu)?.length,2);
});

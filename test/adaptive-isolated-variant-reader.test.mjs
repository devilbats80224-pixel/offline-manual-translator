import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdaptiveIsolatedVariantReader} from '../src/adaptive-isolated-variant-reader.mjs';
test('five actual-sized isolated variants are sequential, retain no PDF bytes, and use bounded transient bytes',async()=>{
 const size=2793081,count=5;let active=0,peak=0,calls=0,mutate=false;
 const reader=createAdaptiveIsolatedVariantReader({count,current:()=>true,produce:async i=>{active++;peak=Math.max(active,peak);calls++;const out=new Uint8Array(size);out[0]=i+(mutate?1:0);await Promise.resolve();active--;return out;}});
 const first=reader.read(0);assert.equal(await reader.read(1),null,'no parallel full document generation');assert.equal((await first)[0],0);
 for(let i=1;i<count;i++){const b=await reader.read(i);assert.equal(b.length,size);assert.equal(b[0],i);}
 const stats=reader.stats();assert.equal(calls,count);assert.equal(peak,1);assert.equal(stats.retainedVariantBytes,0);assert.equal(stats.peakTransientBytes,2*size);assert.equal(stats.completed,count);
 assert.ok(stats.peakTransientBytes<count*size,'old eager source array alone retained five full PDFs');
 assert.equal((await reader.read(0))[0],0);mutate=true;assert.equal(await reader.read(0),null);mutate=false;assert.equal(reader.current(),false);assert.equal(await reader.read(0),null);
});

test('first returned variant snapshot precedes current callback; mutation then restoration cannot acquire digest',async()=>{
 const returned=new Uint8Array(32).fill(7);let callbacks=0;const r=createAdaptiveIsolatedVariantReader({count:1,produce:async()=>returned,current:()=>{callbacks++;if(callbacks===2)returned[0]=9;return true;}});
 assert.equal(await r.read(0),null,'first post-producer current mutated returned bytes');assert.equal(r.current(),false);returned[0]=7;assert.equal(await r.read(0),null);assert.equal(r.stats().completed,0);
});

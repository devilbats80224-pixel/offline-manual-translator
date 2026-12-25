import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {rasterHeadingBandProof} from './raster-heading-host-proof.mjs';
test('one original tile and all remaining raster pixels are independently counted, never silently excluded',()=>{
 const width=12,height=12,channels=3,band=[0,0,12,12],tile=[2,2,10,10],before=new Uint8Array(width*height*channels).fill(255),after=before.slice();
 const pixel=(a,x,y,v)=>a.fill(v,(y*width+x)*channels,(y*width+x+1)*channels);
 for(let x=2;x<10;x++){pixel(before,x,3,0);pixel(before,x,4,0);pixel(after,x,5,0);pixel(after,x,6,0);}
 const q=rasterHeadingBandProof({before,after,width,height,channels,band,tile});
 assert.deepEqual(q,{protectedPixels:80,protectedChanged:0,changed:32,removed:16,added:16});
 pixel(after,1,4,0);assert.equal(rasterHeadingBandProof({before,after,width,height,channels,band,tile}).protectedChanged,1);
 assert.equal(rasterHeadingBandProof({before,after,width,height,channels,band,tile:[0,0,13,12]}),null);
});
test('ordinary and SOP fixed Arizona lanes retain all old checks and add actual same package Preview/Save; new worker dependencies are version-bound',async()=>{
 const read=p=>readFile(new URL(p,import.meta.url),'utf8');
 const [runner,workflow,build,host,worker]=await Promise.all(['./public-technical-phrase-browser.mjs','../.github/workflows/verify.yml','../build.mjs','../src/layout.mjs','../src/pdf-native-display-replacement.mjs'].map(read));
 for(const needle of ['raster-arizona-ordinary','raster-arizona-sop'])assert.ok(workflow.includes(needle));
 for(const needle of ['verifyRasterHeadingPreview(view)','verifyRasterHeadingOutput(output)','verifyPreview(view)','verifyOutput(output)','144,216','snapshotMatched','outward===0'])assert.ok(runner.includes(needle));
 for(const name of ['native-raster-heading-reproof.mjs','pdf-preserved-raster-resource-closure.mjs'])assert.ok(build.includes("'src/"+name+"'"));
 assert.ok(host.includes('rasterHeadingPreview')&&host.includes('preservedRasterOriginal:new Uint8Array(documentBuffer.slice(0))'));
 for(const word of ['preparePreservedRasterSourceOmission','preservedRasterHeadingPixels','samePreservedRasterOriginalSubset','independent-reopen','pixel-proof','native-readback'])assert.ok(worker.includes(word));
});
import {collectRasterHeadingChecks} from './raster-heading-host-proof.mjs';
test('first strict physical failure survives subsequent optional observation or view failure and later terminal failures still fail',async()=>{
 const first=new Error('first strict physical assertion'),later=new Error('subsequent view failure'),visited=[];
 await assert.rejects(collectRasterHeadingChecks([6,7],async p=>{visited.push(p);throw p===6?first:later;}),e=>e===first);
 assert.deepEqual(visited,[6,7]);
 await assert.rejects(collectRasterHeadingChecks([6,7],async p=>{if(p===7)throw later;}),e=>e===later);
 const passed=[];await collectRasterHeadingChecks([6,7],async p=>passed.push(p));assert.deepEqual(passed,[6,7]);
});

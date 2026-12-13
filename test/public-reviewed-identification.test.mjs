import assert from 'node:assert/strict';
import test from 'node:test';
import {publicPdfIdentity,identifyReviewedPdf,normalizeSourcePage} from '../src/public-reviewed-identification.mjs';
test('public source recognition uses page content and geometry, never the filename or raw PDF bytes',async()=>{
 const p=normalizeSourcePage({view:[0,0,200,400],rotate:0,items:[{str:'Calibration  120'},{str:'mm'}]});
 const same=normalizeSourcePage({view:[0,0,200,400],rotate:0,items:[{str:'Calibration'},{str:'120 mm'}]});
 const numberChanged=normalizeSourcePage({view:[0,0,200,400],rotate:0,items:[{str:'Calibration 121 mm'}]});
 const rotated=normalizeSourcePage({view:[0,0,200,400],rotate:90,items:[{str:'Calibration 120 mm'}]});
 const k=await publicPdfIdentity([p]);
 const records=[{id:'synthetic',kind:'PDF',count:1,key:k,title:'合成文件'}];
 assert.equal((await identifyReviewedPdf([same],records))?.id,'synthetic');
 assert.equal(await identifyReviewedPdf([numberChanged],records),null);
 assert.equal(await identifyReviewedPdf([rotated],records),null);
 assert.equal(await identifyReviewedPdf([p],[...records,...records]),null);
 assert.equal(await identifyReviewedPdf([normalizeSourcePage({view:[0,0,200,400],rotate:0,items:[]})],records),null);
});

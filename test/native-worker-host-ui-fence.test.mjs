import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {nativeWorkerHostGraphicFence} from '../scripts/native-worker-host-graphic-fence.mjs';
import * as denied from '../src/native-worker-host-graphic-unavailable.mjs';
const root=fileURLToPath(new URL('../src/',import.meta.url));
test('native PDF worker cannot acquire host UI source or paint authority, even through current display modules',async()=>{
 const c=[];nativeWorkerHostGraphicFence().setup({onResolve(options,fn){c.push({options,fn});}});
 const resolve=(file,importer)=>c.find(x=>x.options.filter.test(file)).fn({path:'./'+file,resolveDir:root,importer:path.join(root,importer)});
 for(const name of ['layout.mjs','ordinary-visual-completion.mjs','ordinary-reviewed-ui-source-visual.mjs'])assert.equal(resolve('fresh-reviewed-graphic-source.mjs',name).path,path.join(root,'native-worker-host-graphic-unavailable.mjs'));
 assert.equal(resolve('ordinary-reviewed-ui-source-visual.mjs','layout.mjs').path,path.join(root,'native-worker-host-graphic-unavailable.mjs'));
 assert.ok(resolve('ordinary-reviewed-ui-source-visual.mjs','foreign.mjs').errors.length);
 assert.equal(denied.readFreshReviewedUISourceCells(),null);assert.equal(denied.hasFreshReviewedUISourcePage(),false);assert.deepEqual(denied.reviewedUISourceDecoderOptions(),{});
 assert.equal(await denied.prepareOrdinaryReviewedUIVisual(),null);assert.equal(denied.currentReviewedUIDisplayOwners(),null);
});

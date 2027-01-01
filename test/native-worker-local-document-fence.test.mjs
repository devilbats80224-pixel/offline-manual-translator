import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {nativeWorkerHostGraphicFence} from '../scripts/native-worker-host-graphic-fence.mjs';
import * as denied from '../src/native-worker-local-document-unavailable.mjs';
const root=fileURLToPath(new URL('../src/',import.meta.url));
test('image and EPUB local host adapters are never instantiated in the native PDF worker',async()=>{
 const c=[];nativeWorkerHostGraphicFence().setup({onResolve(options,fn){c.push({options,fn});}});
 for(const file of ['image-document-layout.mjs','epub-document-layout.mjs']){
  const fn=c.find(x=>x.options.filter.test(file)).fn;
  assert.equal(fn({path:'./'+file,resolveDir:root,importer:path.join(root,'layout.mjs')}).path,path.join(root,'native-worker-local-document-unavailable.mjs'));
  assert.ok(fn({path:'./'+file,resolveDir:root,importer:path.join(root,'foreign.mjs')}).errors.length);
 }
 assert.deepEqual(denied.imageDocumentTypes,[]);await assert.rejects(denied.imageDocumentLayout(),/does not accept/);assert.throws(denied.epubDocumentLayout,/does not accept/);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {nativeWorkerHostGraphicFence} from '../scripts/native-worker-host-graphic-fence.mjs';
import * as unavailable from '../src/native-worker-host-graphic-unavailable.mjs';
test('native worker excludes the host graphic producer and its source-only data, preserving exact fingerprint and no authority',async()=>{
 const recipe=await readFile(new URL('../build.mjs',import.meta.url),'utf8'),wf=recipe.indexOf('const nativeWorkerFiles='),wl=recipe.indexOf('if(new Set(nativeWorkerFiles)',wf);
 const exact=runInNewContext(recipe.slice(wf,wl)+'\n nativeWorkerFiles;',{trainedPublic:false});
 const options={entryPoints:['src/pdf-native-worker.mjs'],bundle:true,write:false,minify:true,format:'iife',platform:'browser',metafile:true,loader:{'.wasm':'binary'},define:{__NATIVE_PDF_WORKER_VERSION__:'"test"',__NATIVE_PDF_OPAQUE_REVIEW__:'true','import.meta.url':'location.href'},target:'chrome138',legalComments:'inline'};
 const old=await build(options),current=await build({...options,plugins:[nativeWorkerHostGraphicFence()]});
 const host='src/fresh-reviewed-graphic-source.mjs',catalogues=['src/compact-reviewed-ui-original-source.json','src/compact-pecvd-original-adjacent-source.json','src/compact-reviewed-ui-original-source.mjs','src/compact-pecvd-original-adjacent-source.mjs','src/compact-reviewed-tiled-and-photo-source.mjs','src/current-photo-source-reading-a1.json','src/current-photo-source-reading-a1-second.json','src/current-photo-source-reading-a1-third.json','src/public-local-direct-image-labels.json','src/public-reviewed-ui-text-backing.json','src/public-reviewed-ui-legend-layout.json','src/public-reviewed-ui-blank-panels.json','src/az-pecvd-p2-toolbar-source-roster.mjs','src/az-pecvd-p2-toolbar-source-roster.json','src/az-pecvd-p2-lower-source-roster.json'];
 assert.ok(Object.hasOwn(old.metafile.inputs,host));assert.equal(Object.hasOwn(current.metafile.inputs,host),false);assert.ok(Object.hasOwn(old.metafile.inputs,'src/ordinary-reviewed-ui-source-visual.mjs'));assert.equal(Object.hasOwn(current.metafile.inputs,'src/ordinary-reviewed-ui-source-visual.mjs'),false);
 for(const f of catalogues){assert.ok(Object.hasOwn(old.metafile.inputs,f));assert.equal(Object.hasOwn(current.metafile.inputs,f),false);}
 assert.ok(old.outputFiles[0].contents.length>current.outputFiles[0].contents.length);
 assert.deepEqual(Object.keys(current.metafile.inputs).filter(f=>f.startsWith('src/')&&!exact.includes(f)),[]);
 assert.ok(Object.hasOwn(current.metafile.inputs,'src/fo13-source-stroke-inventory.mjs'));assert.ok(exact.includes('src/fo13-source-stroke-inventory.mjs'));
 assert.ok(recipe.slice(recipe.indexOf('const semanticFiles='),recipe.indexOf('const domainRecipeSources=')).includes("'fo13-source-stroke-inventory'"));
 assert.deepEqual(Object.keys(unavailable).sort(),['currentReviewedUIDisplayOwners','currentReviewedUITinyFragment','hasFreshReviewedUISourcePage','prepareOrdinaryReviewedUIVisual','readFreshReviewedGraphicNotes','readFreshReviewedGraphicSourceCoverage','readFreshReviewedUISourceCells','reviewedUIAdjacentTargetOnly','reviewedUIInnerPanelContains','reviewedUISourceDecoderOptions','reviewedUITinyFragmentInkCollapsed']);
 const fake={sourceOnly:true,current:()=>true,groups:[{}],revision:[1]};
 assert.equal(unavailable.currentReviewedUITinyFragment(fake),false);assert.equal(unavailable.reviewedUITinyFragmentInkCollapsed(fake),false);assert.equal(unavailable.reviewedUIInnerPanelContains(fake),false);assert.equal(unavailable.reviewedUIAdjacentTargetOnly(fake),false);
 assert.equal(unavailable.readFreshReviewedGraphicNotes(fake,{doc:fake,page:1}),null);
 assert.equal(unavailable.readFreshReviewedGraphicSourceCoverage(fake,{doc:fake,page:1,revision:[1]}),null);
 assert.equal(unavailable.currentReviewedUIDisplayOwners(fake),null);assert.equal(unavailable.hasFreshReviewedUISourcePage('a'.repeat(64),1),false);assert.equal(await unavailable.prepareOrdinaryReviewedUIVisual(fake),null);assert.equal(unavailable.readFreshReviewedUISourceCells(fake,{doc:fake,page:1}),null);assert.deepEqual(unavailable.reviewedUISourceDecoderOptions('a'.repeat(64)),{});
 // A new worker consumer cannot actually import the host producer at all.
 await assert.rejects(build({...options,entryPoints:undefined,stdin:{contents:'import {readFreshReviewedGraphicSource} from "./fresh-reviewed-graphic-source.mjs"; console.log(readFreshReviewedGraphicSource())',resolveDir:new URL('../src/',import.meta.url).pathname},plugins:[nativeWorkerHostGraphicFence()],logLevel:'silent'}),/Native worker cannot import the host graphic source producer/);
});

test('native worker exact fingerprint includes approved semantic and local native action source dependencies',async()=>{
 const recipe=await readFile(new URL('../build.mjs',import.meta.url),'utf8'),wf=recipe.indexOf('const nativeWorkerFiles='),wl=recipe.indexOf('if(new Set(nativeWorkerFiles)',wf);
 for(const trainedPublic of [true,false]){
  const exact=runInNewContext(recipe.slice(wf,wl)+'\n nativeWorkerFiles;',{trainedPublic});
  for(const path of ['src/current-fo07-step27-semantic-revision.mjs','src/current-fo20-brand-whole-semantic-revision.mjs','src/current-r7-known-source-revisions.mjs','src/local-native-action-format.mjs','src/local-native-action-source.mjs','src/current-fo13-diagram-label-integrity.mjs','src/pdf-native-type3-code-range.mjs','src/approved-interleaved-native-source.mjs','src/native-interleaved-cell-source.mjs','src/public-local-native-group-reading.json','src/approved-native-compact-group-source-extent.json','src/actual-model-capacity-source.mjs'])assert.equal(exact.filter(x=>x===path).length,1,path);
 }
});

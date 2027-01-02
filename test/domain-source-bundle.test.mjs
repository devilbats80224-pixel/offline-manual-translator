import {nativeWorkerHostGraphicFence} from '../scripts/native-worker-host-graphic-fence.mjs';
import {coreDraftCataloguePlugin} from '../scripts/core-draft-catalog-pack.mjs';
import {liteCataloguePlugin} from '../scripts/lite-catalog-pack.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {build} from 'esbuild';

// Real source bundling option parity with the app packager. No model asset
// is loaded, no translation inference is run and no artifact is written.
test('full and independent no-model CI fixture source bundles contain only the exact approved NAER data; native worker has no broad reference index',async()=>{
 const recipe=await readFile(new URL('../build.mjs',import.meta.url),'utf8');
 const start=recipe.indexOf('const plugins=lite?'),stop=recipe.indexOf('const syntheticPublic=',start);
 assert.ok(start>=0&&stop>start);
 assert.match(await readFile('src/public-synthetic-semantic-config.mjs','utf8'),/publicSyntheticSemanticConfig=null/u);
 const pluginsFor=new Function('lite','path','liteCataloguePlugin','coreDraftCataloguePlugin',recipe.slice(start,stop)+'\nreturn plugins;');
 const options={bundle:true,write:false,minify:true,format:'iife',platform:'browser',loader:{'.wasm':'binary'},metafile:true,
  define:{__LITE__:'false',__NATIVE_PDF_WORKER_VERSION__:'"domain-source-bundle-test"',__NATIVE_PDF_OPAQUE_REVIEW__:'true',__ANCHOR_ENGINE__:'""','import.meta.url':'location.href'},target:'chrome138',logLevel:'silent'};
 const dataPath='src/naer-approved-maintenance-evidence.json',rows=JSON.parse(await readFile(dataPath,'utf8'));
 assert.equal(rows.length,5);
 const marker=source=>source.outputFiles[0].text;
 for(const lite of [false,true]){
  const out=await build({...options,entryPoints:['src/app.mjs'],plugins:pluginsFor(lite,path,liteCataloguePlugin,coreDraftCataloguePlugin),define:{...options.define,__LITE__:JSON.stringify(lite),__NATIVE_PDF_OPAQUE_REVIEW__:JSON.stringify(!lite)}});
  assert.ok(Object.hasOwn(out.metafile.inputs,dataPath));
  assert.ok(Object.hasOwn(out.metafile.inputs,'src/domain-source-sense.mjs'));
  assert.ok(Object.hasOwn(out.metafile.inputs,'src/domain-candidate-admission.mjs'));
  for(const [en] of rows)assert.ok(marker(out).includes(en),'exact active source term missing: '+en);
  for(const omitted of ['ammunition chamber','annular combustion chamber','whirlpool chamber'])assert.equal(marker(out).includes(omitted),false);
 }
 const worker=await build({...options,entryPoints:['src/pdf-native-worker.mjs'],plugins:[nativeWorkerHostGraphicFence()]});
 const wf=recipe.indexOf('const nativeWorkerFiles='),wl=recipe.indexOf('if(new Set(nativeWorkerFiles)',wf);
 assert.ok(wf>=0&&wl>wf);
 const exact=runInNewContext(recipe.slice(wf,wl)+'\n nativeWorkerFiles;',{trainedPublic:false});
 assert.equal(new Set(exact).size,exact.length,'native worker fingerprint membership must be unique');
 for(const file of Object.keys(worker.metafile.inputs).filter(f=>f.startsWith('src/')))assert.ok(exact.includes(file),'actual native worker dependency not fingerprinted: '+file);
 assert.ok(Object.hasOwn(worker.metafile.inputs,'src/domain-source-sense.mjs'));
 assert.ok(Object.hasOwn(worker.metafile.inputs,'src/native-worker-host-graphic-unavailable.mjs'));
 assert.equal(Object.hasOwn(worker.metafile.inputs,'src/fresh-reviewed-graphic-source.mjs'),false,'native worker must not own the host graphic producer');
 for(const f of ['src/current-photo-source-reading-a1.json','src/current-photo-source-reading-a1-second.json','src/current-photo-source-reading-a1-third.json'])assert.equal(Object.hasOwn(worker.metafile.inputs,f),false,'host-only source catalogue duplicated into worker: '+f);
 for(const f of ['src/native-temperature-range-source.mjs','src/native-authored-layout-marker.mjs','src/reviewed-supplier-maintenance-roles.mjs','src/conditional-printed-barcode.mjs','src/geometry-fit-sizes.mjs','src/known-recovered-retained-reading-catalog.json','src/exact-recovered-retained-body-reading.mjs']){assert.ok(Object.hasOwn(worker.metafile.inputs,f),'actual native worker source dependency '+f);assert.ok(exact.includes(f),'source dependency is exact worker fingerprint member '+f);}
 assert.equal(Object.hasOwn(worker.metafile.inputs,dataPath),false,'native proof worker does not carry the lookup reference data');
 for(const omitted of ['ammunition chamber','annular combustion chamber','whirlpool chamber'])assert.equal(marker(worker).includes(omitted),false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

// Exercise the same request handler used by the physical full-origin-clear
// fixture without starting a browser or opening any user profile/data.
test('full-origin-clear fixture serves only the exact static public JSON imports',async()=>{
 const source=fileURLToPath(new URL('../src/',import.meta.url));
 const script=await readFile(new URL('./local-backup-full-origin-clear-browser.mjs',import.meta.url),'utf8');
 const assetStart=script.indexOf('const assets='),assetEnd=script.indexOf('\nconst names=',assetStart);
 assert.ok(assetStart>=0&&assetEnd>assetStart);
 const {frameSourceAssets}=await import('../src/public-draft-first-preview.mjs');
 const assets=new Function('frameSourceAssets',script.slice(assetStart,assetEnd)+'return assets;')(frameSourceAssets);
 const from=script.indexOf('const server=createServer('),to=script.indexOf("server.listen(0,'127.0.0.1')",from);
 assert.ok(from>=0&&to>from);
 const actual=new Function('createServer','readFile','join','source','token','names','assets',script.slice(from,to)+'return server;');
 const server=actual(createServer,readFile,join,source,'synthetic-unreachable-token',new Set(),assets);
 try{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const origin='http://127.0.0.1:'+server.address().port;
  const permitted=['approved-native-group-source-extent.json','approved-native-compact-group-source-extent.json','current-fo13-p3-original-photo-source.json','compact-approved-separate-whole-members.json','compact-pecvd-original-adjacent-source.json','compact-reviewed-ui-original-source.json','compact-reviewed-vector-wordmark-source.json','compact-reviewed-original-graphic-rosters.json','compact-original-photo-closures.json','compact-original-source-catalogue-proof.json','public-local-photo-labels.json','az-pecvd-p2-lower-source-roster.json','az-pecvd-p2-toolbar-source-roster.json','current-photo-source-reading-a1-second.json','current-photo-source-reading-a1-third.json','current-photo-source-reading-a1.json','fo04-orthogonal-original-source-review.json','fo10-tiled-cover-logical-source.json','fo13-exact-original-graphic-archive.json','fo13-partial-original-photo-source.json','foamtec-09-original-graphic-source-evidence.json','retrospective-photo-reading-fo21.json','retrospective-photo-reading-fo25-33.json','retrospective-photo-reading-fo28-remaining.json','compact-uic-current-ui-source.json','compact-wordmark-original-role.json','az-pecvd-p3-original-ui-source-roster.json','current-camera-source-corrections.json','current-photo-native-contamination-corrections.json','current-photo-source-reading-sole.json','current-zero-raster-vector-reading.json','legacy-office-pins.json','exact-authored-clock-source-pin.json','exact-authored-outline-source-pin.json','exact-authored-rit-outline-source-pins.json','exact-authored-supplier-source-pins.json','exact-authored-temperature-range-pins.json','public-embedded-image-draft-catalog.json','recovered-vector-source-review.json','retained-local-terminology-corrections.json','retained-visible-outline-prefix-rebind.json','public-technical-phrase-pack.json','public-reconstructed-body-catalog.json','native-filename-footer-catalog.json','native-connective-outlines.json','reviewed-complete-native-source-groups.json','public-manual-source-manifest.json','reviewed-recovered-native-target.json','reviewed-accepted-page-associations.json','positive-approved-semantic-reference-index.json','reviewed-adjacent-graphic-label-pins.json','reviewed-current-closed-label-aliases.json','current-reviewed-cover-graphic-source.json','reviewed-public-contextual-seed.json','verified-contextual-backfill.json','retired-bundled-contextual-memory-keys.json',...frameSourceAssets,'public-draft-result-pack.json','public-historical-draft-catalog.json','public-retained-reading-alignment.json','public-local-native-group-reading.json','public-local-direct-image-labels.json','public-reviewed-ui-text-backing.json','public-reviewed-ui-legend-layout.json','public-reviewed-ui-blank-panels.json','known-recovered-retained-reading-catalog.json','public-oxs-retained-combined-proof.json','public-accepted-callback-archive-proof.json','public-accepted-callback-batch-proof.json','public-retained-searchable-frame-proof.json','public-qualified-frame-supersession-proof.json','public-retained-graphic-search-proof.json','public-oxs-retained-search-positions.json','raster-wordmark-allowlist.json','public-graphic-fragment-catalog.json','retrospective-photo-reading-next.json','retrospective-photo-reading-tel-lithius.json','reviewed-current-context-successors.json'];
  assert.deepEqual([...assets].sort(),[...permitted].sort());
  const labels=JSON.parse(await readFile(join(source,'public-local-direct-image-labels.json'),'utf8'));
  assert.equal(labels.schema,'exact-local-direct-image-label-v1');assert.equal(labels.sourceOnly,true);assert.equal(labels.paintAuthority,false);assert.equal(labels.automaticStore,false);assert.equal(labels.saveAuthority,false);
  const ui=JSON.parse(await readFile(join(source,'public-reviewed-ui-text-backing.json'),'utf8'));assert.equal(ui.schema,'reviewed-original-ui-text-backing-v1');assert.equal(ui.sourceOnly,true);assert.equal(ui.paintAuthority,false);assert.equal(ui.saveAuthority,false);
  const legend=JSON.parse(await readFile(join(source,'public-reviewed-ui-legend-layout.json'),'utf8'));assert.equal(legend.schema,'reviewed-source-ui-legend-reflow-v1');assert.equal(legend.sourceOnly,true);assert.equal(legend.paintAuthority,false);assert.equal(legend.saveAuthority,false);
  const panels=JSON.parse(await readFile(join(source,'public-reviewed-ui-blank-panels.json'),'utf8'));assert.equal(panels.schema,'reviewed-unused-ui-dialog-panel-source-v1');assert.equal(panels.sourceOnly,true);assert.equal(panels.paintAuthority,false);assert.equal(panels.saveAuthority,false);
  // Read the actual static graph of the four browser entry modules. New
  // transitive JSON dependencies must be explicitly and narrowly reviewed.
  const seen=new Set(),jsonImports=new Set();
  async function walk(name){
   assert.match(name,/^[a-z0-9-]+\.(?:mjs|json)$/u);
   if(seen.has(name))return;seen.add(name);
   if(name.endsWith('.json')){jsonImports.add(name);return;}
   const code=await readFile(join(source,name),'utf8');
   for(const match of code.matchAll(/(?:\bfrom\s*|\bimport\s*)['"]\.\/([a-z0-9-]+\.(?:mjs|json))['"]/gu))await walk(match[1]);
  }
  for(const entry of ['document-history.mjs','local-document-backup.mjs','local-durable-memory.mjs','translation-memory.mjs']){
   assert.ok(script.includes("from './src/"+entry+"'"));
   await walk(entry);
  }
  assert.deepEqual([...jsonImports].sort(),[...permitted].sort());
  assert.match(script,/bundle:true,format:'esm',platform:'browser'/u);
  assert.match(script,/import\('\/src\/full-origin-proof\.mjs'\)/u);
  for(const asset of permitted){
   const response=await fetch(origin+'/src/'+asset);
   assert.equal(response.status,200,asset+' must be available to the actual browser module graph');
   assert.equal(response.headers.get('content-type'),'application/json');
   assert.deepEqual(Buffer.from(await response.arrayBuffer()),await readFile(join(source,asset)));
   assert.equal((await fetch(origin+'/src/'+asset,{method:'POST'})).status,404);
  }
  for(const asset of ['unknown.json','public-draft-first-preview.json','public-draft-first-preview-unknown.json','naer-approved-maintenance-evidence.json','private-user-backup.json'])
   assert.equal((await fetch(origin+'/src/'+asset)).status,404);
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});

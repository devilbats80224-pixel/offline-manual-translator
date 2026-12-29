import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {build} from 'esbuild';
import {encodeLiteReadingCatalogue,liteCataloguePlugin,liteReadingCatalogues} from '../scripts/lite-catalog-pack.mjs';

test('Lite transport retains both complete source-bound catalogues without changing any JSON data',async()=>{
 for(const file of liteReadingCatalogues){
  const raw=await readFile(file,'utf8'),packed=encodeLiteReadingCatalogue(raw);
  assert.equal(encodeLiteReadingCatalogue(raw),packed);
  assert.deepEqual(JSON.parse(gunzipSync(Buffer.from(packed,'base64')).toString('utf8')),JSON.parse(raw));
 }
});

test('actual Lite bundle imports a shared lossless module for each catalogue; full retains original JSON',async()=>{
 const entry=liteReadingCatalogues.map((file,i)=>`import a${i} from './${path.basename(file)}' with {type:'json'};import b${i} from './${path.basename(file)}' with {type:'json'};`).join('\n')+'\nexport const values=[a0,a1],shared=a0===b0&&a1===b1;';
 const options={stdin:{contents:entry,resolveDir:path.resolve('src'),loader:'js'},bundle:true,write:false,format:'esm',platform:'browser',metafile:true,minify:true};
 const unpack=out=>import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'));
 const full=await build(options),lite=await build({...options,plugins:[liteCataloguePlugin()]});
 const a=await unpack(full),b=await unpack(lite);
 assert.equal(a.shared,true);assert.equal(b.shared,true);assert.deepEqual(a.values,b.values);
 for(const file of liteReadingCatalogues){
  const fullInputs=Object.keys(full.metafile.inputs),liteInputs=Object.keys(lite.metafile.inputs);
  assert.equal(fullInputs.filter(k=>k.endsWith(file)&&!k.startsWith('lite-reading-catalogue:')).length,1);
  assert.equal(liteInputs.filter(k=>k.startsWith('lite-reading-catalogue:')&&k.endsWith(file)).length,1);
  assert.equal(liteInputs.filter(k=>k===file).length,0);
 }
 assert.ok(lite.outputFiles[0].contents.length<full.outputFiles[0].contents.length);
});

test('Lite packs the exact image-reading literal into the existing lossless transport while preserving every frozen export',async()=>{
 const entry="import * as a from './public-technical-image-reading-catalog.mjs';export {a};export {gunzipSync,strFromU8} from 'fflate';";
 const options={stdin:{contents:entry,resolveDir:path.resolve('src'),loader:'js'},bundle:true,write:false,format:'esm',platform:'browser',metafile:true,minify:true};
 const decode=out=>import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'));
 const full=await build(options),lite=await build({...options,plugins:[liteCataloguePlugin()]});
 const a=(await decode(full)).a,b=(await decode(lite)).a;
 assert.deepEqual(a,b,'Every reading, source hash, protected region and composited group remains exact');
 const frozen=x=>x===null||typeof x!=='object'||(Object.isFrozen(x)&&Object.values(x).every(frozen));
 for(const key of Object.keys(a)){assert.ok(frozen(a[key]),key);assert.ok(frozen(b[key]),key);}
 assert.ok(Object.keys(lite.metafile.inputs).some(k=>k.startsWith('lite-reading-catalogue:')&&k.endsWith('public-technical-image-reading-catalog.mjs')),'The real Lite module must use the pinned lossless plugin');
 assert.ok(full.outputFiles[0].contents.length-lite.outputFiles[0].contents.length>20_000,'Recover more than 20KB through data packing, not a higher Lite limit');
});

test('Lite composited source groups are lossless, recursively frozen, and shared with their individual claims',async()=>{
 const options={stdin:{contents:"import * as a from './public-composited-source-claims.mjs';export {a};",resolveDir:path.resolve('src'),loader:'js'},bundle:true,write:false,format:'esm',platform:'browser',metafile:true,minify:true};
 const unpack=out=>import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'));
 const full=await build(options),lite=await build({...options,plugins:[liteCataloguePlugin()]});
 const a=(await unpack(full)).a,b=(await unpack(lite)).a;
 assert.deepEqual(a,b);
 assert.ok(Object.isFrozen(b.publicCompositedSourceGroups)&&b.publicCompositedSourceGroups.every(x=>Object.isFrozen(x)&&Object.isFrozen(x.claims)));
 assert.ok(b.publicCompositedSourceClaims.every(x=>b.publicCompositedSourceGroups.some(g=>g.claims.includes(x))));
 assert.ok(Object.keys(lite.metafile.inputs).some(k=>k.startsWith('lite-reading-catalogue:')&&k.endsWith('public-composited-source-claims.mjs')));
});

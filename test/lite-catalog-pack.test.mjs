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

import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {gunzipSync} from 'node:zlib';import {encodeLiteReadingCatalogue} from '../scripts/lite-catalog-pack.mjs';import {coreDraftCatalogues} from '../scripts/core-draft-catalog-pack.mjs';
test('all actual full-product draft catalogues have lossless compact transport and no change to reading contents',async()=>{
 for(const f of coreDraftCatalogues){const raw=await readFile(f,'utf8'),packed=encodeLiteReadingCatalogue(raw);assert.deepEqual(JSON.parse(gunzipSync(Buffer.from(packed,'base64')).toString()),JSON.parse(raw));assert.ok(packed.length<raw.length);}
});

// Exercise the exact full/ordinary build recipe expression from the same
// packager source, then the real esbuild resolver and runtime reader. No
// model, browser rendering, original downloads or GPU are involved.
import {coreDraftCataloguePlugin,bindCoreDraftRecipe} from '../scripts/core-draft-catalog-pack.mjs';
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import {verifiedPackagerSerifIdentity} from './packager-serif-identity-fixture.mjs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {build} from 'esbuild';
import path from 'node:path';
test('formal actual recipe reuses all 51 exact retained reading editions without granting new authority',async()=>{
 const [packs,frames,manifest]=await Promise.all(['src/public-draft-result-pack.json','src/public-draft-first-preview.json','src/public-manual-source-manifest.json'].map(f=>readFile(f,'utf8').then(JSON.parse)));
 const oldOfficial='5d221f1750544b243be7a2e1225b2800069476eb0a840ea107248b199910d299';
 assert.equal(packs.filter(p=>readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:oldOfficial})).length,0,'original formal artifact RED exact reader misses all51');
 const script=await readFile('build.mjs','utf8');
 const sf=script.indexOf('const lock='),end=script.indexOf('const auditedLegacyRecipe=',sf);
 const nativeSerif=await verifiedPackagerSerifIdentity(script,readFile);
 const codec=await readFile('node_modules/pdfjs-dist/wasm/jbig2.wasm');
 const buildRecipe=await new Function('lite','mozilla','syntheticPublic','codec','nativeSerif','readFile','createHash','build','return (async()=>{'+script.slice(sf,end)+'return recipe;})()')(false,false,false,codec,nativeSerif,readFile,createHash,build);
 assert.match(buildRecipe,/^[a-f0-9]{64}$/);
 assert.ok(script.indexOf('const recipe=')<script.indexOf('const out=await build({entryPoints:'));
 const bundled=await build({stdin:{contents:"import p from './public-draft-result-pack.json';import f from './public-draft-first-preview.json';globalThis.exact={p,f};",resolveDir:path.resolve('src')},plugins:[coreDraftCataloguePlugin({recipe:buildRecipe})],bundle:true,write:false,format:'iife',platform:'browser',logLevel:'silent'});
 const context={atob,TextDecoder,TextEncoder,Uint8Array};runInNewContext(bundled.outputFiles[0].text,context);
 const actual=JSON.parse(JSON.stringify(context.exact));let pages=0;
 for(let i=0;i<packs.length;i++){
  const p=packs[i],bound=actual.p[i];
  assert.deepEqual(bound,{...p,recipe:buildRecipe},p.id+' exact retained source, target, geometry and provenance');
  const value=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:buildRecipe,packs:actual.p,frames:actual.f});
  assert.ok(value,p.id+' current formal reading');assert.equal(value.automaticStore,false);assert.equal(value.paintAuthority,false);pages+=value.body.length;
  assert.equal(readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes+1,recipe:buildRecipe,packs:actual.p,frames:actual.f}),null);
 }
 assert.equal(pages,384);assert.deepEqual(actual.f,frames.map(f=>({...f,recipe:buildRecipe})));
 const rejects=mutate=>{const p=structuredClone(packs),f=structuredClone(frames);mutate(p,f);assert.throws(()=>bindCoreDraftRecipe({packs:p,frames:f,manifest,recipe:buildRecipe}));};
 rejects(p=>p[0].rawBytes++);rejects(p=>p[0].paintAuthority=true);rejects(p=>p[0].body[0].lines[0]+=' changed');rejects(p=>p[0].nativeSkeleton[0].units[0].boxes[0].x++);rejects((p,f)=>f[0].afterSHA='0'.repeat(64));rejects((p,f)=>f[0].saveAuthority=true);
 console.log(JSON.stringify({recipe:buildRecipe,editions:actual.p.length,pages,frames:actual.f.length,modelCalls:0,paintAuthority:false}));
});

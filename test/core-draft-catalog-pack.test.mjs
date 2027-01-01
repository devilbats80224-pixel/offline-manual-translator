import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {gunzipSync} from 'node:zlib';import {encodeLiteReadingCatalogue} from '../scripts/lite-catalog-pack.mjs';import {coreDraftCatalogues} from '../scripts/core-draft-catalog-pack.mjs';
test('all actual full-product draft catalogues have lossless compact transport and no change to reading contents',async()=>{
 for(const f of coreDraftCatalogues){const raw=await readFile(f,'utf8'),packed=encodeLiteReadingCatalogue(raw);assert.deepEqual(JSON.parse(gunzipSync(Buffer.from(packed,'base64')).toString()),JSON.parse(raw));assert.ok(packed.length<raw.length);}
});

// Exercise the exact full/ordinary build recipe expression from the same
// packager source, then the real esbuild resolver and runtime reader. No
// model, browser rendering, original downloads or GPU are involved.
import {readSourcePreviewShards} from '../scripts/source-preview-shards.mjs';
import {coreDraftCataloguePlugin,bindCoreDraftRecipe} from '../scripts/core-draft-catalog-pack.mjs';
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import {verifiedPackagerSerifIdentity} from './packager-serif-identity-fixture.mjs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {build} from 'esbuild';
import path from 'node:path';
test('formal actual recipe reuses all 51 exact retained reading editions without granting new authority',async()=>{
 const [packs,frames,manifest]=await Promise.all([readFile('src/public-draft-result-pack.json','utf8').then(JSON.parse),readSourcePreviewShards(),readFile('src/public-manual-source-manifest.json','utf8').then(JSON.parse)]);
 const oldOfficial='5d221f1750544b243be7a2e1225b2800069476eb0a840ea107248b199910d299';
 assert.equal(packs.filter(p=>readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:oldOfficial})).length,0,'original formal artifact RED exact reader misses all51');
 const script=await readFile('build.mjs','utf8');
 const sf=script.indexOf('const lock='),end=script.indexOf('const auditedLegacyRecipe=',sf);
 const nativeSerif=await verifiedPackagerSerifIdentity(script,readFile);
 const codec=await readFile('node_modules/pdfjs-dist/wasm/jbig2.wasm');
 const buildRecipe=await new Function('lite','mozilla','syntheticPublic','codec','nativeSerif','readFile','createHash','build','return (async()=>{'+script.slice(sf,end)+'return recipe;})()')(false,false,false,codec,nativeSerif,readFile,createHash,build);
 assert.match(buildRecipe,/^[a-f0-9]{64}$/);
 assert.ok(script.indexOf('const recipe=')<script.indexOf('const out=await build({entryPoints:'));
 const bundled=await build({stdin:{contents:"import p from './public-draft-result-pack.json' with {type:'json'};import f from './public-draft-first-preview.mjs';import {readEarlyBundledDraft as read} from './reviewed-results-pack.mjs';globalThis.exact={p,f,read};",resolveDir:path.resolve('src')},plugins:[coreDraftCataloguePlugin({recipe:buildRecipe})],bundle:true,write:false,format:'iife',platform:'browser',logLevel:'silent'});
 const lengths=[];
 const context={atob:s=>{lengths.push(s.length);return atob(s);},TextDecoder,TextEncoder,URL,hostStructuredClone:structuredClone};
 // Native browser structuredClone returns objects in the calling realm.
 // The VM uses a host function, so re-home these JSON catalogue values in
 // its realm rather than weakening the product's own-data prototype gate.
 runInNewContext('globalThis.structuredClone=value=>JSON.parse(JSON.stringify(hostStructuredClone(value)));Object.defineProperty(Uint8Array,"fromBase64",{value:undefined,configurable:true});\n'+bundled.outputFiles[0].text,context);
 const initial=lengths.slice();
 const {p,f,read}=context.exact;assert.equal(typeof f,'function');
 const boundFrames=frames.map(r=>({...r,recipe:buildRecipe})),shards=new Map();for(const f of boundFrames){const rows=shards.get(f.edition)??[];rows.push(f);shards.set(f.edition,rows);}
 const frameBytes=encodeLiteReadingCatalogue(JSON.stringify(boundFrames)).length,encodedByEdition=new Map([...shards].map(([e,rows])=>[e,encodeLiteReadingCatalogue(JSON.stringify(rows)).length]));
 assert.ok(!initial.includes(frameBytes),'large preview catalogue must not decode at module bootstrap');
 assert.equal(read({sha:'0'.repeat(64),bytes:123,recipe:buildRecipe}),null);assert.deepEqual(lengths,initial,'unrecognised document must not decode any preview catalogue');
 const known=p.find(r=>encodedByEdition.has(r.rawSHA));assert.ok(known);assert.ok(read({sha:known.rawSHA,bytes:known.rawBytes,recipe:buildRecipe}));const knownLength=encodedByEdition.get(known.rawSHA);
 assert.equal(lengths.filter(n=>n===knownLength).length,initial.filter(n=>n===knownLength).length+1,'exact retained match decodes its own edition only');
 assert.equal(lengths.filter(n=>n===frameBytes).length,0,'never inflate the aggregate frame catalogue in a real one-edition read');
 const once=lengths.slice(),local=f(known.rawSHA);assert.equal(f(known.rawSHA),local);assert.equal(local.every(r=>r.edition===known.rawSHA),true);assert.deepEqual(lengths,once,'exact same edition decoding is memoized');
 const other=p.find(r=>r.rawSHA!==known.rawSHA&&encodedByEdition.has(r.rawSHA)&&encodedByEdition.get(r.rawSHA)!==knownLength);assert.ok(other);const beforeOther=lengths.slice(),otherLength=encodedByEdition.get(other.rawSHA);assert.ok(read({sha:other.rawSHA,bytes:other.rawBytes,recipe:buildRecipe}));assert.equal(lengths.filter(n=>n===otherLength).length,beforeOther.filter(n=>n===otherLength).length+1);
 // Real compiled current recipe must bind source-derived frames without
 // changing their separately authenticated capture recipes or original edition.
 for(const [id,expected] of [['foamtec-04',[1,2,3,4,5,6,7,8,9,10,11]],['tel-oxs-appnote',[1,2,3,4,5,6,7]],['kla-tencor-utah',[1,2,3,4,5,6,7]]]){
  const doc=p.find(x=>x.id===id),value=read({sha:doc.rawSHA,bytes:doc.rawBytes,recipe:buildRecipe});assert.deepEqual(Array.from(value.completedFramePages??[]),expected);
  assert.equal(read({sha:doc.rawSHA,bytes:doc.rawBytes,recipe:'0'.repeat(64)}),null);
 }
 const first=f();assert.equal(f(),first,'diagnostic all-order array identity must be stable');assert.equal(lengths.filter(n=>n===frameBytes).length,0);for(const n of new Set(encodedByEdition.values()))assert.equal(lengths.filter(v=>v===n).length,initial.filter(v=>v===n).length+[...encodedByEdition.values()].filter(v=>v===n).length);
 const actual=JSON.parse(JSON.stringify({p,f:first}));let pages=0;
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

test('exact source-corrected image reading provenance cannot be copied, removed or forged and never grants physical/approval authority',async()=>{
 const load=f=>readFile(f,'utf8').then(JSON.parse),[packs,frames,manifest]=await Promise.all([load('src/public-draft-result-pack.json'),readSourcePreviewShards(),load('src/public-manual-source-manifest.json')]);
 const index=packs.findIndex(p=>p.id==='asml-cornell-job-programming'),pack=packs[index],image=pack.images[6],recipe=pack.recipe,props={sha:pack.rawSHA,bytes:pack.rawBytes,recipe,frames};
 assert.equal(image.lines.length,26);assert.equal(image.imageReview.unplaced,25);assert.equal(image.imageReview.nativeDuplicate,1);assert.equal(image.imageReview.graphicSourceUnknown,1);
 assert.equal(image.lines[12],'Masking Window Shift [mm]');assert.equal(image.result[12],'遮罩窗口位移 [mm]');assert.ok(image.lines[22].includes('8.9.0'));assert.ok(!image.result[0].includes('Accept'));assert.equal(image.unresolved[0],true);
 assert.ok(!image.labelBoxes?.length&&!image.publicImageSourceReadings?.length);assert.equal(pack.sourceImageReadingCorrections[0].paintAuthority,false);
 const valid=readEarlyBundledDraft({...props,packs});assert.ok(valid);assert.equal(valid.images[6].imageReview.unplaced,25);assert.equal(valid.paintAuthority,false);
 for(const [label,mutate] of [
  ['new source',p=>p[index].images[6].lines[12]='Masking Window Shift [nm]'],
  ['new target',p=>p[index].images[6].result[12]='遮罩窗口位移 [nm]'],
  ['old source hash',p=>p[index].sourceImageReadingCorrections[0].rows[12].oldSourceSHA='a'.repeat(64)],
  ['crop hash',p=>p[index].sourceImageReadingCorrections[0].rows[12].cropRGBAsha='a'.repeat(64)],
  ['missing provenance',p=>delete p[index].sourceImageReadingCorrections],
  ['false authority',p=>p[index].sourceImageReadingCorrections[0].paintAuthority=true],
  ['false completeness',p=>p[index].images[6].imageReview.graphicSourceUnknown=0],
  ['copied correction',p=>p[0].sourceImageReadingCorrections=structuredClone(p[index].sourceImageReadingCorrections)]
 ]){
  const p=structuredClone(packs);mutate(p);
  assert.throws(()=>bindCoreDraftRecipe({packs:p,frames,manifest,recipe}),label);
  if(label!=='copied correction')assert.equal(readEarlyBundledDraft({...props,packs:p}),null,label);
 }
});

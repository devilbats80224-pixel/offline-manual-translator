import {currentAuthoredInlineFrameRevisions,retiredAuthoredInlineVisualFrame} from '../src/current-authored-inline-frame-revision.mjs';
import {retiredRitExitVisualFrame,currentRitExitRevision} from '../src/current-rit-exit-semantic-revision.mjs';
import {isAuditOnlyIncompleteFo13FigureFrame} from '../src/current-fo13-figure-source.mjs';
import legacyOfficePins from '../src/legacy-office-pins.json' with {type:'json'};
import legacyXlsCfbPins from '../src/legacy-xls-cfb-pins.json' with {type:'json'};
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {gunzipSync} from 'node:zlib';import {encodeLiteReadingCatalogue} from '../scripts/lite-catalog-pack.mjs';import {coreDraftCatalogues} from '../scripts/core-draft-catalog-pack.mjs';
test('all actual full-product draft catalogues have lossless compact transport and no change to reading contents',async()=>{
 for(const f of coreDraftCatalogues){const raw=await readFile(f,'utf8'),packed=encodeLiteReadingCatalogue(raw);assert.deepEqual(JSON.parse(gunzipSync(Buffer.from(packed,'base64')).toString()),JSON.parse(raw));assert.ok(packed.length<raw.length);}
});

// Exercise the exact full/ordinary build recipe expression from the same
// packager source, then the real esbuild resolver and runtime reader. No
// model, browser rendering, original downloads or GPU are involved.
import {readSourcePreviewShards} from '../scripts/source-preview-shards.mjs';
import {coreDraftCataloguePlugin,bindCoreDraftRecipe} from '../scripts/core-draft-catalog-pack.mjs';
import {isAuditOnlyIncompleteUICInstitutionFrame} from '../src/current-uic-institution-source.mjs';
import {isAuditOnlyRetiredSemanticFrame} from '../scripts/retired-semantic-frame-custody.mjs';
import {createCoreFrameHtmlTransport} from '../scripts/core-frame-html-transport.mjs';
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
 const buildRecipe=await new Function('lite','trainedNative','trainedPublic','mozilla','syntheticPublic','codec','nativeSerif','legacyOfficePins','legacyXlsCfbPins','readFile','createHash','build','return (async()=>{'+script.slice(sf,end)+'return recipe;})()')(false,false,false,false,false,codec,nativeSerif,legacyOfficePins,legacyXlsCfbPins,readFile,createHash,build);
 assert.match(buildRecipe,/^[a-f0-9]{64}$/);
 assert.ok(script.indexOf('const recipe=')<script.indexOf('const out=await build({entryPoints:'));
 // Use the real build's inert edition transport. The previous test put
 // all 384 base64 frames into one executable/VM string and encoded the
 // entire aggregate a second time; that is not the emitted product and
 // exceeded the Node heap on the complete corpus. Keep exact edition data
 // once and exercise the real manifest/selected decoder.
 const transport=createCoreFrameHtmlTransport(),tags=new Map();
 const bundled=await build({stdin:{contents:"import p from './public-draft-result-pack.json' with {type:'json'};import f from './public-draft-first-preview.mjs';import {readEarlyBundledDraft as read} from './reviewed-results-pack.mjs';globalThis.exact={p,f,read};",resolveDir:path.resolve('src')},plugins:[coreDraftCataloguePlugin({recipe:buildRecipe,htmlFrameTransport:transport})],bundle:true,write:false,format:'iife',platform:'browser',logLevel:'silent'});
 let currentEdition;await transport.writeTags(async text=>{if(text.startsWith('<script')){const m=/data-core-frame-edition="([a-f0-9]{64})"/u.exec(text);assert.ok(m&&!currentEdition);currentEdition=m[1];}else if(text==='</script>\n'){assert.ok(currentEdition&&tags.has(currentEdition));currentEdition=undefined;}else{assert.ok(currentEdition&&!tags.has(currentEdition));tags.set(currentEdition,text);}});assert.equal(tags.size,51);
 const lengths=[],queries=[];
 const document={querySelectorAll(selector){const m=/^script\[type="application\/octet-stream"\]\[data-core-frame-edition="([a-f0-9]{64})"\]$/u.exec(selector);assert.ok(m);queries.push(m[1]);return tags.has(m[1])?[{textContent:tags.get(m[1])}]:[];}};
 const context={document,atob:s=>{lengths.push(s.length);return atob(s);},TextDecoder,TextEncoder,URL,hostStructuredClone:structuredClone};
 // Native browser structuredClone returns objects in the calling realm.
 // The VM uses a host function, so re-home these JSON catalogue values in
 // its realm rather than weakening the product's own-data prototype gate.
 runInNewContext('globalThis.structuredClone=value=>JSON.parse(JSON.stringify(hostStructuredClone(value)));Object.defineProperty(Uint8Array,"fromBase64",{value:undefined,configurable:true});\n'+bundled.outputFiles[0].text,context);
 const initial=lengths.slice();
 const {p,f,read}=context.exact;assert.equal(typeof f,'function');
 const ritAuditFrames=frames.filter(r=>retiredRitExitVisualFrame(r,packs.find(p=>p.rawSHA===r.edition)));assert.deepEqual(ritAuditFrames.map(r=>[r.edition,r.page]),[[currentRitExitRevision.edition,currentRitExitRevision.page]],'exact RIT Cancel and Exit prior source frame is audit-only');
 const authoredRetired=frames.filter(r=>retiredAuthoredInlineVisualFrame(r,packs.find(p=>p.rawSHA===r.edition),createHash('sha256').update(JSON.stringify(r)).digest('hex')));assert.deepEqual(authoredRetired.map(r=>r.edition+':'+r.page).sort(),currentAuthoredInlineFrameRevisions.map(r=>r.edition+':'+r.page).sort());
 const activeFrames=frames.filter(r=>!authoredRetired.includes(r)&&!ritAuditFrames.includes(r)&&!isAuditOnlyRetiredSemanticFrame(r,packs.find(p=>p.rawSHA===r.edition))&&!(isAuditOnlyIncompleteUICInstitutionFrame(r)&&isAuditOnlyIncompleteUICInstitutionFrame(r,createHash('sha256').update(JSON.stringify(r)).digest('hex')))&&!(isAuditOnlyIncompleteFo13FigureFrame(r)&&isAuditOnlyIncompleteFo13FigureFrame(r,createHash('sha256').update(JSON.stringify(r)).digest('hex'))));assert.equal(frames.length-activeFrames.length,6+ritAuditFrames.length+authoredRetired.length);const boundFrames=activeFrames.map(r=>({...r,recipe:buildRecipe})),shards=new Map();for(const f of boundFrames){const rows=shards.get(f.edition)??[];rows.push(f);shards.set(f.edition,rows);}
 const encodedByEdition=new Map([...tags].map(([e,text])=>[e,text.length]));
 assert.equal(queries.length,0,'no frame edition is read at module bootstrap');
 assert.equal(read({sha:'0'.repeat(64),bytes:123,recipe:buildRecipe}),null);assert.deepEqual(lengths,initial,'unrecognised document must not decode any preview catalogue');assert.equal(queries.length,0);
 const known=p.find(r=>encodedByEdition.has(r.rawSHA));assert.ok(known);assert.ok(read({sha:known.rawSHA,bytes:known.rawBytes,recipe:buildRecipe}));const knownLength=encodedByEdition.get(known.rawSHA);
 assert.equal(lengths.filter(n=>n===knownLength).length,initial.filter(n=>n===knownLength).length+1,'exact retained match decodes its own edition only');
 assert.deepEqual(queries,[known.rawSHA],'only selected edition is read');
 const once=lengths.slice(),local=f(known.rawSHA);assert.equal(f(known.rawSHA),local);assert.equal(local.every(r=>r.edition===known.rawSHA),true);assert.deepEqual(lengths,once,'exact same edition decoding is memoized');
 const other=p.find(r=>r.rawSHA!==known.rawSHA&&encodedByEdition.has(r.rawSHA)&&encodedByEdition.get(r.rawSHA)!==knownLength);assert.ok(other);const beforeOther=lengths.slice(),otherLength=encodedByEdition.get(other.rawSHA);assert.ok(read({sha:other.rawSHA,bytes:other.rawBytes,recipe:buildRecipe}));assert.equal(lengths.filter(n=>n===otherLength).length,beforeOther.filter(n=>n===otherLength).length+1);
 // Real compiled current recipe must bind source-derived frames without
 // changing their separately authenticated capture recipes or original edition.
 for(const [id,expected] of [['foamtec-04',[1,2,3,4,5,6,7,8,9,10,11]],['tel-oxs-appnote',[1,2,3,4,5,6,7]],['kla-tencor-utah',[1,2,3,4,5,6,7]]]){
  const doc=p.find(x=>x.id===id),value=read({sha:doc.rawSHA,bytes:doc.rawBytes,recipe:buildRecipe});assert.deepEqual(Array.from(value.completedFramePages??[]),expected);
  assert.equal(read({sha:doc.rawSHA,bytes:doc.rawBytes,recipe:'0'.repeat(64)}),null);
 }
 // Compare every actual installed edition and full frame byte content,
 // but one edition at a time. No aggregate stringify/parse or full frame
 // clone is needed to prove all 384 current frame contents.
 let pages=0;
 for(let i=0;i<packs.length;i++){
  const p0=packs[i],bound=JSON.parse(JSON.stringify(p[i])),local=f(p0.rawSHA),expected=shards.get(p0.rawSHA)??[];
  assert.deepEqual(bound,{...p0,recipe:buildRecipe},p0.id+' exact retained source, target, geometry and provenance');
  assert.equal(local.length,expected.length);for(let j=0;j<local.length;j++)assert.deepEqual(JSON.parse(JSON.stringify(local[j])),expected[j],p0.id+' exact frame '+j);
  const localFrames=local.map(row=>JSON.parse(JSON.stringify(row)));
  const value=readEarlyBundledDraft({sha:p0.rawSHA,bytes:p0.rawBytes,recipe:buildRecipe,packs:[bound],frames:localFrames});
  assert.ok(value,p0.id+' current formal reading');assert.equal(value.automaticStore,false);assert.equal(value.paintAuthority,false);pages+=value.body.length;
  assert.equal(readEarlyBundledDraft({sha:p0.rawSHA,bytes:p0.rawBytes+1,recipe:buildRecipe,packs:[bound],frames:localFrames}),null);
 }
 const first=f();assert.equal(f(),first,'diagnostic all-order array identity must be stable');assert.equal(first.length,activeFrames.length);for(let i=0;i<activeFrames.length;i++)assert.deepEqual([first[i].edition,first[i].schema,first[i].page,first[i].beforeSHA,first[i].afterSHA],[activeFrames[i].edition,activeFrames[i].schema,activeFrames[i].page,activeFrames[i].beforeSHA,activeFrames[i].afterSHA]);
 assert.equal(pages,384);assert.equal(new Set(queries).size,51);assert.equal(queries.length,51,'one actual selected edition read each');for(const n of new Set(encodedByEdition.values()))assert.equal(lengths.filter(v=>v===n).length,initial.filter(v=>v===n).length+[...encodedByEdition.values()].filter(v=>v===n).length);
 const rejects=mutate=>{const p=[structuredClone(packs[0]),...packs.slice(1)],f=[{...frames[0]},...frames.slice(1)];mutate(p,f);assert.throws(()=>bindCoreDraftRecipe({packs:p,frames:f,manifest,recipe:buildRecipe}));};
 rejects(p=>p[0].rawBytes++);rejects(p=>p[0].paintAuthority=true);rejects(p=>p[0].body[0].lines[0]+=' changed');rejects(p=>p[0].nativeSkeleton[0].units[0].boxes[0].x++);rejects((p,f)=>f[0].afterSHA='0'.repeat(64));rejects((p,f)=>f[0].saveAuthority=true);
 console.log(JSON.stringify({recipe:buildRecipe,editions:p.length,pages,frames:first.length,modelCalls:0,paintAuthority:false}));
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

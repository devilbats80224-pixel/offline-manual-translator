import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {compileSourceExtraction,sourceExtractionImports,layoutFixtureSource,compileReconstructedFixture,compileLayoutUnitPutHook,layoutSingletonSelectionSource} from './source-extraction-closure.mjs';
import {bindReviewedKlaBoldRow} from '../src/pdf-style.mjs';
import {renderUnitRevision} from '../src/render-unit-revision.mjs';
import {fo13HostReading} from '../src/public-fo13-native-binding.mjs';
import {prepareTelCompositeHostPlan} from '../src/public-tel-composite.mjs';
import {preparePublicTrailingUrlHostIntent} from '../src/public-trailing-url-host-intent.mjs';
import {prepareDualBomMarkerPlan} from '../src/public-dual-bom-descriptor.mjs';
import {prepareFo17CompactMarkerPlan} from '../src/public-fo17-compact-descriptor.mjs';

test('actual layout selection captures real current imported role dependencies, no silent missing mock',async()=>{
 const source=await readFile(layoutFixtureSource,'utf8'),a=source.indexOf('    const editionHex=await digest;'),b=source.indexOf('    let adoptedHostCanvas,retryTarget;',a);assert.ok(a>=0&&b>a);
 const actual=source.slice(a,b),bindings={bindReviewedKlaBoldRow,fo13HostReading,prepareTelCompositeHostPlan,preparePublicTrailingUrlHostIntent,prepareDualBomMarkerPlan,prepareFo17CompactMarkerPlan};
 const names=new Set(sourceExtractionImports(source,actual).map(([name])=>name));
 for(const name of Object.keys(bindings))assert.ok(names.has(name),'actual preamble must contain '+name);
 // Bind identity of every relevant actual role import. A fresh imported
 // collaborator requires no manually synchronized constructor argument.
 const body='return {'+Object.keys(bindings).join(',')+'};',run=await compileSourceExtraction({sourceURL:layoutFixtureSource,source,body});
 for(const [name,value] of Object.entries(bindings))assert.equal(run({})[name],value);
 const controlled=await compileSourceExtraction({sourceURL:layoutFixtureSource,source,body,mockImports:['prepareDualBomMarkerPlan']});
 assert.throws(()=>controlled({}),/missing explicitly controlled test import/);
 const mock=()=>null;assert.equal(controlled({prepareDualBomMarkerPlan:mock}).prepareDualBomMarkerPlan,mock);
 await assert.rejects(compileSourceExtraction({sourceURL:layoutFixtureSource,source,body,mockImports:['foreignNotImported']}),/mock must be referenced/);
});

test('every extracted actual host selection and reconstructed proof mutation uses the same test closure contract',async()=>{
 const dir=new URL('./',import.meta.url),files=(await readdir(dir)).filter(f=>f.endsWith('.mjs')&&!f.startsWith('source-extraction-closure'));
 let host=0,catalogue=0;
 for(const name of files){
  const src=await readFile(new URL(name,dir),'utf8');
  if(src.includes('const editionHex=await digest;')&&(src.includes('new Function')||src.includes('new AsyncFunction')||src.includes('compileSourceExtraction'))){
   assert.match(src,/compileSourceExtraction\s*\(/u,name+' must resolve actual selection imports');host++;
  }
  if(/\b(?:exactCode|code)\s*=\s*\(await readFile\(new URL\('\.\.\/src\/public-reconstructed-body-reading\.mjs'/u.test(src)||src.includes('compileReconstructedFixture')){
   assert.match(src,/compileReconstructedFixture\s*\(/u,name+' must bind every production reading import');catalogue++;
  }
 }
 assert.equal(host,3);assert.ok(catalogue>=12);
 for(const file of ['public-primary-body-fixture.mjs','kla-utah-bold-source-fixture.mjs'])assert.match(await readFile(new URL(file,dir),'utf8'),/compileLayoutUnitPutHook\s*\(/u);
 const compile=await compileReconstructedFixture(),api=compile([]);assert.equal(await api.preparePublicReconstructedBodyReading({}),null);
});

test('actual shared unit.put extraction automatically acquires any added production hook import',async()=>{
 const source=await readFile(layoutFixtureSource,'utf8'),instrument=await compileLayoutUnitPutHook(source),u={put:v=>{u.tr=v;}},klaBoldRevisions=new WeakMap([[u,0]]),fo13Revisions=new WeakMap([[u,0]]),contextualStyleRevisions=new WeakMap([[u,0]]);
 instrument({section:{units:[u]},klaBoldRevisions,fo13Revisions,contextualStyleRevisions});
 const neighbor={put:v=>{neighbor.tr=v;}},before=renderUnitRevision(u),neighborBefore=renderUnitRevision(neighbor);
 u.put('new');assert.equal(u.tr,'new');assert.equal(klaBoldRevisions.get(u),1);assert.equal(fo13Revisions.get(u),1);assert.equal(contextualStyleRevisions.get(u),1);assert.equal(renderUnitRevision(u),before+1);
 u.put(null);u.put('new');assert.equal(renderUnitRevision(u),before+3,'same-value restoration must not revive actual host custody');assert.equal(renderUnitRevision(neighbor),neighborBefore);
 assert.equal(klaBoldRevisions.get(u),3);assert.equal(fo13Revisions.get(u),3);assert.equal(contextualStyleRevisions.get(u),3);
});


test('legacy export selection includes actual singleton capture and checked dispatch in the same receiver scope',async()=>{
 const source=await readFile(layoutFixtureSource,'utf8'),body=layoutSingletonSelectionSource(source);
 assert.match(body,/const reviewedSingletonPages=createReviewedSingletonPageCollection\(\)/u);
 assert.match(body,/async function checkedReviewedSingletonSave\(/u);
 assert.match(body,/const singletonIntent=singletonEnabled\?reviewedSingletonPages\.captureOnly\(this,/u);
 const run=await compileSourceExtraction({sourceURL:layoutFixtureSource,source,body:'return (function(){'+body+'\nreturn {singletonEnabled,singletonIntent,singletonTrace};}).call(ctx.doc)',prelude:'const backgroundOrdinaryVisual=false,{doc}=ctx,sections=doc.sections,previewPage=null,artworkControl={nativeExplicitSave:true,signal:new AbortController().signal},artwork={stopped:()=>false};'});
 const out=run({doc:{sections:[{p:1,units:[]}]}});
 assert.deepEqual(out,{singletonEnabled:true,singletonIntent:null,singletonTrace:null});
 for(const file of ['tel-composite-binding-proof.mjs','public-dual-bom-version.test.mjs']){
  const text=await readFile(new URL(file,import.meta.url),'utf8');
  assert.match(text,/layoutSingletonSelectionSource\((?:layout|src)\)/u);
  assert.match(text,/\.call\(\{sections(?:,fileDigest:telCompositeEdition)?\}\)/u);
 }
});

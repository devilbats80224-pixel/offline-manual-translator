import test from 'node:test';import assert from 'node:assert/strict';
import * as reading from '../src/public-embedded-image-draft-reading.mjs';
import * as art from '../src/reviewed-adjacent-wordmark.mjs';
import catalogue from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
const ids=['foamtec-02','foamtec-03','foamtec-05'],dims=[[518,252],[353,173],[614,154]];
const fixture=id=>{const p=catalogue.pages.find(r=>r.id===id&&r.page===1),m=manifest.rows.find(x=>x.sha256===p.edition),named=p.sourceOwners.map(o=>{const [w,h]=o.key.match(/rgba:(\d+)x(\d+):/u).slice(1).map(Number);return {operatorIndex:o.operatorIndex,width:w,height:h,anchor:o.box.slice()};}),raster=p.sourceOwners.map(o=>o.box.slice());return {doc:{fileDigest:p.edition,sections:Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:p.rotation}})),namedRasterOwnersAt:()=>named,rasterAt:()=>raster},page:1,bytes:m.bytes,section:structuredClone(p.section),current:()=>true,named,raster};};
test('exact actual source logo owner routes to canonical three readings without changing other figure rows or unresolved source counts',()=>{
 for(const [i,id] of ids.entries()){const v=fixture(id),old=structuredClone(v.section);assert.equal(art.adjacentWordmarkDimensions(...dims[i]),true);assert.equal(typeof reading.projectKnownAdjacentWordmarkReading,'function');
  const q=reading.projectKnownAdjacentWordmarkReading(v),at=old.lines.indexOf('Foamtec');assert.ok(q&&q!==v.section);assert.deepEqual(q.lines.slice(at,at+3),['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces']);assert.deepEqual(q.result.slice(at,at+3),['豐美國際','Wilshire 污染管制部','清潔關鍵表面']);assert.deepEqual(q.lines.slice(0,at),old.lines.slice(0,at));assert.deepEqual(q.result.slice(0,at),old.result.slice(0,at));assert.deepEqual(q.unresolved.slice(0,at),old.unresolved.slice(0,at));assert.equal(q.imageReview.graphicSourceUnknown,old.imageReview.graphicSourceUnknown);assert.equal(q.imageReview.uncertain,old.imageReview.uncertain);assert.equal(q.imageReview.untranslated,old.imageReview.untranslated);assert.deepEqual(v.section,old);
  assert.equal(reading.projectKnownAdjacentWordmarkReading({...v,section:q}),q,'already projected or different native current reading remains unchanged');
 }
});
test('source edition, occurrence geometry, dimensions, raw original scope, unresolved source and explicit edited target cannot be borrowed',()=>{
 assert.equal(typeof reading.projectKnownAdjacentWordmarkReading,'function');
 for(const mutate of [q=>q.doc.fileDigest='a'.repeat(64),q=>q.bytes++,q=>q.current=()=>false,q=>q.named.at(-1).operatorIndex++,q=>q.raster.at(-1)[0]++,q=>q.section.result[q.section.lines.indexOf('Foamtec')]='自訂品牌',q=>q.section.unresolved[q.section.lines.indexOf('Foamtec')]=true,q=>q.section.labelBoxes=[{i:0}]]){
  const v=fixture('foamtec-05');mutate(v);assert.equal(reading.projectKnownAdjacentWordmarkReading(v),v.section);
 }
});
test('same authenticated existing source artwork propagates to distinct documents without a per-page exception',()=>{
 for(const id of ['foamtec-23','foamtec-28','foamtec-34','foamtec-01','foamtec-06','foamtec-07','foamtec-17','foamtec-19','foamtec-21','foamtec-22']){const v=fixture(id),at=v.section.lines.indexOf('Foamtec'),q=reading.projectKnownAdjacentWordmarkReading(v);assert.notEqual(q,v.section,id);assert.equal(q.result[at],'豐美國際',id);}
});

test('actual Fo22 exact pre-wordmark sibling claim does not suppress the independently known logo',()=>{
 const v=fixture('foamtec-22'),claim={i:0,owner:'bc8acbc30e2c4c55b0ced292d88a2262b1894017f51e4adb5fbff940ab891e18',box:[409.4530595482546,101.69414634146341,470.03581108829565,109.55443902439025]};
 v.section.publicImageSourceReadings=[claim];v.section.imageReview.graphicSourceUnknown=0;
 const old=structuredClone(v.section),q=reading.projectKnownAdjacentWordmarkReading(v);
 assert.notEqual(q,v.section);assert.deepEqual(q.lines,['4", Flexible Medium Tip','Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces']);
 assert.deepEqual(q.result,['4" 可彎曲中型棉棒頭','豐美國際','Wilshire 污染管制部','清潔關鍵表面']);
 assert.deepEqual(q.publicImageSourceReadings,[claim]);assert.equal(q.imageReview.graphicSourceUnknown,0);assert.deepEqual(v.section,old);
 for(const change of [x=>x.i=1,x=>x.owner='0'.repeat(64),x=>x.box[0]++]){
  const k=fixture('foamtec-22');k.section.publicImageSourceReadings=[structuredClone(claim)];
  change(k.section.publicImageSourceReadings[0]);assert.equal(reading.projectKnownAdjacentWordmarkReading(k),k.section);
 }
 const moved=fixture('foamtec-22');moved.section.publicImageSourceReadings=[structuredClone(claim)];moved.named[1].operatorIndex++;assert.equal(reading.projectKnownAdjacentWordmarkReading(moved),moved.section);
 const edited=fixture('foamtec-22');edited.section.publicImageSourceReadings=[structuredClone(claim)];edited.section.result[0]='不同值';assert.equal(reading.projectKnownAdjacentWordmarkReading(edited),edited.section);
});
test('actual restore projects known logo only after current image override reconciliation, before publishing and binding',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('const images=await Promise.all(prior.images.map'),end=app.indexOf('publishLazyPreparedDraftRows(j,plans,images,priorPrepared)',start),part=app.slice(start,end);
 assert.ok(start>=0&&end>start);const hooks=part.match(/projectCanonicalBundledImageSource\(/gu)??[];assert.equal(hooks.length,1);assert.ok(part.indexOf('const fresh=await resolveChanged(line,change')<part.indexOf('projectCanonicalBundledImageSource('));assert.ok(part.indexOf('if(!valid())return null;')<part.indexOf('projectCanonicalBundledImageSource('));assert.ok(app.indexOf('bindBundledEmbeddedImagePreview({doc,page:i+1',end)>end);
 const actual=fixture('foamtec-05'),projected=reading.projectCanonicalBundledImageSource(actual);assert.equal(projected.result[projected.lines.indexOf('Foamtec International')],'豐美國際');
 const edited=fixture('foamtec-05');edited.section.result[edited.section.lines.indexOf('Foamtec')]='自訂品牌';assert.equal(reading.projectCanonicalBundledImageSource(edited),edited.section);
});

const retainedVariants=process.env.FO16_RESOURCE_FIXTURE;
test('seven actual original wordmark variants share one canonical reading; five exact prior structures repaired, all others held',{skip:!retainedVariants},async()=>{
 const {readFile}=await import('node:fs/promises'),{dirname,join}=await import('node:path'),{createHash}=await import('node:crypto'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{namedUprightRasterPlacements,rasterBounds}=await import('../src/pdf-image-bounds.mjs');
 const packs=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8'));
 const specs=[['foamtec-25',811,355,172,140],['foamtec-30',278,353,173,2628],['foamtec-31',57,495,243,585],['foamtec-32',56,447,220,517],['foamtec-35',60,333,162,588],['tel-lithius-pm',54,746,519,985],['tel-unity-drm',46,588,286,601]];
 let projections=0;
 for(const [id,ref,width,height,operatorIndex] of specs){
  const raw=await readFile(join(dirname(retainedVariants),id+'.pdf')),edition=createHash('sha256').update(raw).digest('hex'),pack=packs.find(r=>r.id===id);assert.equal(edition,pack.rawSHA);
  const source=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),task=getDocument({data:new Uint8Array(source.slice(0)),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise,page=await pdf.getPage(1),list=await page.getOperatorList(),named=namedUprightRasterPlacements(list,OPS),raster=rasterBounds(list,OPS),placement=named.find(q=>q.operatorIndex===operatorIndex&&q.width===width&&q.height===height);assert.ok(placement,id+' actual original operator');
   let live=true;const args={source,page:1,placement,rawImage:{ref:ref+'R',width,height},raster,occupied:raster,current:()=>live},proof=await art.bindAdjacentWordmarkArtwork(args);
   assert.ok(proof?.current(),id+' original compressed wordmark');assert.deepEqual(proof.rows.map(r=>r.translation),['豐美國際','Wilshire 污染管制部','清潔關鍵表面']);
   assert.equal(await art.bindAdjacentWordmarkArtwork({...args,rawImage:{...args.rawImage,ref:(ref+1)+'R'}}),null);
   const sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1,view:{rotation:0}})),doc={fileDigest:edition,sections,namedRasterOwnersAt:()=>named,rasterAt:()=>raster},section=pack.images[0],request={doc,page:1,bytes:raw.length,section,current:()=>live},result=reading.projectKnownAdjacentWordmarkReading(request);
   if(['foamtec-31','foamtec-35'].includes(id)){assert.equal(result,section,'complex old OCR retained');continue;}
   assert.notEqual(result,section,id+' actual source correction');const at=result.lines.indexOf('Foamtec International');assert.ok(at>=0);assert.deepEqual(result.lines.slice(at,at+3),proof.rows.map(r=>r.source));assert.deepEqual(result.result.slice(at,at+3),proof.rows.map(r=>r.translation));assert.equal(result.imageReview.graphicSourceUnknown,1);assert.equal(result.imageReview.unplaced,3);projections++;
   if(id==='foamtec-32')assert.deepEqual(result.lines.slice(0,2),section.lines.slice(0,2));
   const wrong=structuredClone(section);wrong.result[0]='無關內容';assert.equal(reading.projectKnownAdjacentWordmarkReading({...request,section:wrong}),wrong);
   assert.equal(reading.projectKnownAdjacentWordmarkReading({...request,doc:{...doc,namedRasterOwnersAt:()=>named.filter(q=>q!==placement)}}),section);
   live=false;assert.equal(proof.current(),false);assert.equal(reading.projectKnownAdjacentWordmarkReading(request),section);
  }finally{await task.destroy();}
 }
 assert.equal(projections,5);
});

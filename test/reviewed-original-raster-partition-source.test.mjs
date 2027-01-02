import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import pins from '../src/reviewed-original-raster-partition-source.json' with {type:'json'};
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import {readReviewedOriginalRasterPartition,reviewedOriginalRasterPartitionLabels,reviewedOriginalRasterPendingRegions,readReviewedOriginalRasterPartitionLabel} from '../src/reviewed-original-raster-partition-source.mjs';
import {planImageCrops, imageTextCandidates} from '../src/ocr-coverage.mjs';
import {sourceCoverageCensus} from '../src/source-graphic-inventory.mjs';
const p=pins.entries[0],original=pack.find(x=>x.rawSHA===p.edition);
function fixture(){
 const sections=structuredClone(original.nativeSkeleton),section=sections[p.page-1],doc={fileDigest:p.edition,sections};
 const raster=p.sourceOwners.map(x=>x.box.slice()),named=p.sourceOwners.map(o=>{const [_,w,h]=o.key.match(/^rgba:(\d+)x(\d+):/);return {operatorIndex:o.operatorIndex,width:+w,height:+h,anchor:o.box.slice()};});
 const view={convertToViewportPoint:(x,y)=>[x*2.5,(792-y)*2.5]},regions=raster.map(b=>({x:b[0]*2.5,y:(792-b[3])*2.5,w:(b[2]-b[0])*2.5,h:(b[3]-b[1])*2.5,ownerFigure:b}));
 return {edition:p.edition,page:p.page,bytes:p.sourceBytes,section,doc,view,regions,inventory:{vector:true,annotation:false,annotationUnknown:false,annotationCount:0,unboundRaster:false,rasterCount:named.length,needsQuickScan:true},raster,named,current:()=>true};
}
test('actual exact reviewed RIE original crop roles own only three real rasters; all other 19 original owners still receive their own real OCR crop plan',()=>{
 const f=fixture(),proof=readReviewedOriginalRasterPartition(f);assert.ok(proof);assert.equal(proof.wholePageOcrNeeded,false);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 const pending=reviewedOriginalRasterPendingRegions(proof,f.regions),labels=reviewedOriginalRasterPartitionLabels(proof,f.view);
 assert.equal(labels.length,3);assert.equal(pending.length,19);assert.equal(new Set([...pending.map(r=>r.ownerFigure),...labels.map(l=>l.figure)]).size,22);
 assert.deepEqual(labels.map(r=>r.text),p.rows.map(r=>r.source));
 const plans=pending.flatMap(owner=>planImageCrops([owner],[],1530,1980));assert.equal(plans.length,19);
 for(const x of labels){const r=readReviewedOriginalRasterPartitionLabel(x,f.doc,p.page);assert.ok(r);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.equal(readReviewedOriginalRasterPartitionLabel({...x},f.doc,p.page),null);}
 // The 19 pending owners may contain real print, so even successful
 // scheduling without a completed current scan must remain held.
 const coverage=sourceCoverageCensus(f.inventory,{regions:f.regions,plans,completed:0,quickDone:true,labels});assert.equal(coverage.regions.length,22);assert.equal(coverage.held,1);assert.equal(coverage.completed,0);
});
test('exact current immutable original native owner reading roster and all original raster owners are the source authority, not historical native text-box byte equality',()=>{
 const f=fixture(),adjusted=fixture();
 // New parser may group the same source in a slightly different text-box
 // geometry. Original image source identity and independent role remain
 // exact; no target/paint claim follows from admission.
 adjusted.section.units[0].boxes[0].x+=0.01;
 const proof=readReviewedOriginalRasterPartition(adjusted);assert.ok(proof);assert.equal(proof.knownRows.length,3);assert.equal(proof.pending.length,19);
 assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 adjusted.section.units[0].boxes[0].x+=1;assert.equal(proof.current(),false);
 const wrongOperator=fixture();wrongOperator.named[0].operatorIndex+=1;assert.equal(readReviewedOriginalRasterPartition(wrongOperator),null);
 const wrongSource=fixture();wrongSource.section.units[0].orig+=' different';wrongSource.section.units[0].text=wrongSource.section.units[0].orig;assert.equal(readReviewedOriginalRasterPartition(wrongSource),null);
 assert.ok(readReviewedOriginalRasterPartition(f));
});
test('missing/extra/foreign original raster or changed source text, stale edition, or unknown annotation never suppresses whole-page OCR or grants source/paint authority',()=>{
 const f=fixture(),proof=readReviewedOriginalRasterPartition(f),labels=reviewedOriginalRasterPartitionLabels(proof,f.view);assert.ok(proof);
 assert.equal(readReviewedOriginalRasterPartition({...f,edition:'a'.repeat(64)}),null);assert.equal(readReviewedOriginalRasterPartition({...f,raster:f.raster.slice(1)}),null);
 assert.equal(readReviewedOriginalRasterPartition({...f,named:[...f.named,f.named[0]]}),null);assert.equal(readReviewedOriginalRasterPartition({...f,inventory:{...f.inventory,annotationUnknown:true}}),null);
 assert.equal(readReviewedOriginalRasterPartition({...f,inventory:{...f.inventory,annotation:true,annotationCount:1}}),null);
 assert.equal(reviewedOriginalRasterPendingRegions(proof,f.regions.slice().reverse()),null);
 f.section.units[0].orig+=' changed';assert.equal(proof.current(),false);assert.equal(readReviewedOriginalRasterPartitionLabel(labels[0],f.doc,p.page),null);
});
test('actual scanner uses source partition only after current proof and preserves unknown source plans and explicit held census; its semantic reader never claims overlay',()=>{
 const layout=fs.readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8'),app=fs.readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(layout,/splitNativeRaster=!!partition\|\|ordinaryRasterOnlyOcrPlan/u);assert.match(layout,/partitionPending\.flatMap\(owner=>planImageCrops\(\[owner\],\[\],/u);
 assert.match(layout,/if\(partition\)\{if\(!partition\.current\(\).*labels\.push\(\.\.\.partitionLabels\)/u);
 assert.match(layout,/sourceCoverageCensus\(geometry\.inventory,\{regions:imageRegions,plans:crops,completed:completedCrops/u);
 assert.match(app,/if\(partitionReading\)\{closedOcrGuards\.push\(partitionReading\.current\);observeVerifiedPublicGraphic\(x,\{[^\n]*ownerBound:true,placement:'reading-only',unresolved:false/u);
});

test('closed source-role partition admission reports actual first refusal only on the exact reviewed original page, with no source text',()=>{
 const f=fixture(),reasons=[];const diagnostic=reason=>reasons.push(reason);
 assert.equal(readReviewedOriginalRasterPartition({...f,bytes:f.bytes+1,diagnostic}),null);assert.deepEqual(reasons.splice(0),['source-roster-held']);
 assert.equal(readReviewedOriginalRasterPartition({...f,inventory:{...f.inventory,unboundRaster:true},diagnostic}),null);assert.deepEqual(reasons.splice(0),['source-inventory-held']);
 assert.equal(readReviewedOriginalRasterPartition({...f,named:f.named.map((x,i)=>i===0?{...x,operatorIndex:x.operatorIndex+1}:x),diagnostic}),null);assert.deepEqual(reasons.splice(0),['raster-owner-identity-held']);
 assert.equal(readReviewedOriginalRasterPartition({...f,current:()=>false,diagnostic}),null);assert.deepEqual(reasons.splice(0),['source-current-held']);
 assert.ok(readReviewedOriginalRasterPartition({...f,diagnostic}));assert.deepEqual(reasons.splice(0),['accepted']);
 assert.equal(readReviewedOriginalRasterPartition({...f,edition:'0'.repeat(64),diagnostic}),null);assert.deepEqual(reasons,[]);
});

test('real clean-derived release strips the historic embedded catalogue; the reviewed exact original source partition owns independent compact source-role metadata',async()=>{
 const {publicDerivedModelPlugin}=await import('../scripts/public-derived-model-release.mjs');
 const resolve=[],load=[];publicDerivedModelPlugin({}).setup({onResolve:(spec,callback)=>resolve.push(callback),onLoad:(spec,callback)=>load.push(callback)});
 const old=resolve[0]({path:'./public-embedded-image-draft-catalog.json',resolveDir:new URL('../src',import.meta.url).pathname});
 assert.equal(old.namespace,'public-approved-derived');assert.match(load[0]({path:old.path}).contents,/"pages":\[\]/u);
 const source=fs.readFileSync(new URL('../src/reviewed-original-raster-partition-source.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(source,/from ['"]\.\/public-embedded-image-draft-catalog\.json/u,'clean product must not read a deliberately omitted private catalogue');
 const {exactSourceSHA256}=await import('../src/bounded-source-sha.mjs');
 assert.equal(exactSourceSHA256(JSON.stringify(p.sourceOwnerMetadata)),p.sourceOwnerRosterSHA);
 assert.deepEqual(p.sourceOwnerMetadata.map(o=>({operatorIndex:o.operatorIndex,key:o.key,box:o.box})),p.sourceOwners);
 const proof=readReviewedOriginalRasterPartition(fixture());assert.ok(proof);assert.equal(proof.knownRows.length,3);assert.equal(proof.pending.length,19);
});

test('independent actual clean-browser RIE original inventory (recorded read-only) proves the same current source-only partition', {skip:!process.env.CURRENT_RIE_ORIGINAL_INVENTORY_RECEIPT},()=>{
 const r=JSON.parse(fs.readFileSync(process.env.CURRENT_RIE_ORIGINAL_INVENTORY_RECEIPT,'utf8')),f=fixture();
 assert.equal(r.edition,p.edition);assert.equal(r.sourceLinesSHA,p.sourceNativeReadingRosterSHA);assert.equal(r.sourceNativeGraphSHA,p.sourceNativeGraphSHA);assert.equal(r.bytes,p.sourceBytes);assert.equal(r.unitCount,f.section.units.length);assert.equal(r.pageCount,p.pageCount);
 const proof=readReviewedOriginalRasterPartition({...f,inventory:r.inventory,raster:r.raster,named:r.named});assert.ok(proof);
 assert.equal(proof.knownRows.length,3);assert.equal(proof.pending.length,19);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 assert.equal(readReviewedOriginalRasterPartition({...f,inventory:r.inventory,raster:r.raster,named:r.named.map((x,i)=>i===0?{...x,operatorIndex:x.operatorIndex+1}:x)}),null);
});

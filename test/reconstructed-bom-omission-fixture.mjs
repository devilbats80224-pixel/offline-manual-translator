// Exact existing locally held public fixture; in-memory structural proof only.
// Run against the pinned public-fixture checkout, not a user document or
// production service. No render, paint, model, export artifact, or publication.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,readPublicPrimaryBodyReading,clearPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {verifyDualBomWorkerRows} from '../src/public-dual-bom-worker-proof.mjs';
import {dualBomCompact,dualBomSourceCells,prepareDualBomMarkerPlan,prepareVerifiedDualBomCanonicalPlan,exactDualBomScopedRequest} from '../src/public-dual-bom-descriptor.mjs';
import {prepareDisplayBoundPageOmission} from '../src/pdf-native-scoped-omission.mjs';
import {verifyFo11MeasuredFitActual} from './fo11-measured-fit-actual.mjs';

const filename=process.argv[2];
assert.ok(filename,'Provide the exact existing public Fo11 fixture path');
const H=bytes=>createHash('sha256').update(bytes).digest('hex');
const source=Uint8Array.from(await readFile(filename)),sourceSha='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39';
assert.equal(H(source),sourceSha,'Exact pinned public source required');
const open=data=>getDocument({data,isEvalSupported:false,disableFontFace:true,
 standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),
 cMapUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/cmaps/',import.meta.url)),cMapPacked:true});
const targets=[
 [419.760009765625,234.90010009765626,471.542409765625,248.10010009765625],
 [419.760009765625,220.4400018310547,471.542409765625,233.6400018310547]
].map(scope=>({scope,original:'ScrubPAD'}));
const args={source,sourceSha,pageNumber:1,displayRotation:0,targets,open,OPS};
const stages=[],result=await prepareDisplayBoundPageOmission({...args,onStage:s=>stages.push(s)});
assert.ok(result,'Exact native dual descriptor omission must pass full raw-slot proof');
assert.deepEqual(stages,['source-seal','native-transcript','raw-slot-probe','numeric-omission','native-omission-proved']);
assert.equal(result.binding.operators,2);
assert.equal(H(source),sourceSha,'Original bytes must remain unchanged');
assert.notEqual(H(result.bytes),sourceSha);
assert.deepEqual(result.binding.scopes,targets.map(t=>t.scope));
async function observe(bytes){
 const task=open(bytes.slice());
 try{
  const d=await task.promise,p=await d.getPage(1);
  assert.equal(d.numPages,1);assert.equal(p.rotate,0);assert.deepEqual(p.view,[0,0,612,792]);
  return (await p.getTextContent()).items.filter(x=>x.str?.trim()).map(x=>[x.str,x.transform,x.width,x.height]);
 }finally{await task.destroy();}
}
const [before,after]=await Promise.all([observe(source),observe(result.bytes)]);
const removed=before.filter(x=>x[0].trim()==='ScrubPAD');
assert.equal(removed.length,2);assert.deepEqual(removed.map(x=>x[1].slice(4)),[[419.76,237.5401],[419.76,223.08]]);
const retained=before.filter(x=>x[0].trim()!=='ScrubPAD');
assert.equal(before.length,85);assert.equal(after.length,83);assert.equal(retained.length,after.length);
// The native omission proof independently checks EVERY remaining raw glyph
// run, exact advances/bounds. PDF.js high-level aggregation loses one trailing
// generated whitespace on two preceding items; acknowledge only that exact
// observed change in this fixed source, not a wildcard whitespace allowance.
const changed=[];
for(const [i,x] of retained.entries()){
 const y=after[i];
 if(JSON.stringify(x)===JSON.stringify(y))continue;
 changed.push(i);
 assert.equal(x[0].length,2);assert.equal(y[0].length,1);assert.equal(x[0].trim(),y[0]);
 assert.deepEqual(x[1],y[1]);assert.equal(x[3],y[3]);
 assert.ok(Math.abs(x[2]-9.9)<1e-10&&Math.abs(y[2]-7.41342)<1e-10);
}
assert.deepEqual(changed,[54,59]);
for(const mutation of [
 {targets:[targets[0]]},{targets:targets.toReversed()},
 {targets:[{...targets[0],scope:[targets[0].scope[0]-1,...targets[0].scope.slice(1)]},targets[1]]},
 {targets:[{...targets[0],original:'UltraSOLV'},targets[1]]},
 {sourceSha:'0'.repeat(64)},{pageNumber:2},{displayRotation:90}
])assert.equal(await prepareDisplayBoundPageOmission({...args,...mutation}),null);
const task=open(source.slice());
try{
 const doc=await task.promise,page=await doc.getPage(1),items=(await page.getTextContent()).items,list=await page.getOperatorList();
 const raw=await page.getTextContent(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:1,OPS}),sections=[section];
 const token=await preparePublicReconstructedBodyReading({source,edition:sourceSha,pageCount:1,raw,section,sections});
 assert.ok(token&&sealPublicReconstructedBodyDocument(token,sections));
 const proof=readPublicReconstructedBodyReading(token),canonical=prepareVerifiedDualBomCanonicalPlan(proof,{edition:sourceSha,section,sections});
 assert.ok(canonical?.current());assert.equal(canonical.ordinals.length,6);assert.notDeepEqual(canonical.cellOrdinals,dualBomSourceCells().map(c=>c.rowIndex),'current recovered native ordinals must not regress to stale original positions');
 const targets=dualBomSourceCells().map((c,i)=>({rowIndex:canonical.cellOrdinals[i],kind:'public-bom',original:'ScrubPAD',localized:dualBomCompact,current:dualBomCompact,boxes:[c.box]}));
 const args={source,sourceSha,page,pageCount:doc.numPages,items,list,OPS,targets};
 const rows=await verifyDualBomWorkerRows(args);
 assert.ok(rows&&rows.length===2&&rows.every(r=>r.ink==='#000000'&&r.localized===dualBomCompact));
 assert.equal(await verifyDualBomWorkerRows({...args,targets:targets.slice(0,1)}),null);
 assert.equal(await verifyDualBomWorkerRows({...args,sourceSha:'0'.repeat(64)}),null);
 const stale=targets.map((r,i)=>({...r,rowIndex:dualBomSourceCells()[i].rowIndex}));
 assert.equal(exactDualBomScopedRequest(sourceSha,{pageNumber:1,displayRotation:0,view:page.view,rows:stale},canonical),false);
 assert.equal(await verifyDualBomWorkerRows({...args,targets:stale}),null);
 const actualDoc={fileDigest:sourceSha,sections,publicReconstructedBodyReadingAt:()=>proof};
 const technical=await preparePublicTechnicalPhrasePage(actualDoc,section);
 const entries=canonical.ordinals.map(i=>({u:section.units[i],reading:publicTechnicalPhraseReading(technical,section.units[i])}));
 assert.equal(commitPublicPrimaryBodyReadings(technical,entries),true);
 const plan=prepareDualBomMarkerPlan({edition:sourceSha,section,read:readPublicPrimaryBodyReading});
 assert.ok(plan?.current()&&plan.rows.length===2&&plan.retained.length===4);assert.deepEqual(plan.rows.map(r=>r.rowIndex),canonical.cellOrdinals);
 clearPublicPrimaryBodyReading(section.units[canonical.ordinals[1]]);assert.equal(plan.current(),false);

}finally{await task.destroy();}
console.log(JSON.stringify({stage:'exact-structural-omission-only',sourceSha,rawAtoms:332,selectedAtoms:2,
 retainedNativeItems:83,exactItems:81,generatedTrailingWhitespaceChanges:2,negativeDenials:10,independentWorkerSourceCells:2,actualCanonicalMarkerCells:2,
 paintAccepted:false,visualAcceptance:false,ordinarySave:false,sopSave:false}));

await verifyFo11MeasuredFitActual(source);

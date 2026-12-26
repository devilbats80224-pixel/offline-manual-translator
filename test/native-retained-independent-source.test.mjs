import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {makeIndependentRetainedLiteralSyntheticSource} from './native-retained-synthetic-source-fixture.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {captureBoundedNativeLogicalOmissionTranscript} from '../src/pdf-native-scoped-omission.mjs';
import {prepareRetainedNativeLiteralOmission,exactRetainedRawShowPartition} from '../src/native-logical-role-page-omission.mjs';
import {readRetainedNativeUltraSolvBom} from '../src/supply-labels.mjs';
import {readAuthenticatedNativeConnectiveOutline} from '../src/native-connective-outline-provider.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const root=dirname(dirname(dirname(fileURLToPath(import.meta.resolve('pdfjs-dist/legacy/build/pdf.mjs')))));
const open=data=>getDocument({data,isEvalSupported:false,disableFontFace:false,useSystemFonts:true,standardFontDataUrl:root+'/standard_fonts/',verbosity:VerbosityLevel.ERRORS});
// Exact signed-outline control-point extent, not assumed physical pixel proof.
function measure(text,size){
 let width=0,left=0,right=0,ascent=0,descent=0;
 for(const ch of text){
  const e=readAuthenticatedNativeConnectiveOutline(ch);if(!e)return null;
  const coords=e.path.match(/[-+]?(?:\d+(?:\.\d*)?|\.\d+)/g)?.map(Number)??[];
  for(let j=0;j<coords.length;j+=2){
   const px=width+(coords[j]-e.basis.x)*size/e.basis.size,py=(e.basis.y-coords[j+1])*size/e.basis.size;
   left=Math.max(left,-px);right=Math.max(right,px);ascent=Math.max(ascent,py);descent=Math.max(descent,-py);
  }
  width+=e.advance*size;
 }
 return {width,left,right,ascent,descent,carrier:width};
}
test('invented public PDF alone proves six ordered native shows and exact retained omission without original files',async()=>{
 const source=await makeIndependentRetainedLiteralSyntheticSource(),again=await makeIndependentRetainedLiteralSyntheticSource();
 assert.equal(H(source),H(again));assert.ok(source.length<24*1024);
 const task=open(source.slice());try{
  const pdf=await task.promise;assert.equal(pdf.numPages,1);
  const pg=await pdf.getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS});
  const u=section.units[0],native=nativeItemOwnershipForPage(section).rows[0],tr=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS),target=readRetainedNativeUltraSolvBom(u.orig);
  assert.equal(section.units.length,1);assert.equal(u.orig,'• (5-7) ZX4401 or ZX4402 UltraSOLV® Wipers');
  assert.equal(target,'• (5-7) ZX4401 或 ZX4402 UltraSOLV® 無塵泡棉擦拭片');
  const font=pg.commonObjs.get(list.argsArray[list.fnArray.indexOf(OPS.setFont)][0]);
  assert.deepEqual([...font.fontMatrix],[.001,0,0,.001,0,0]);assert.equal(font.missingFile,false);
  assert.equal(tr.out.length,6);assert.ok(tr.out.every(x=>x.eligible));
  assert.equal(raw.items.length,1);assert.deepEqual(native.indices,[0]);assert.equal(exactRetainedRawShowPartition(tr.out,native,raw.items),true);
  let stage;const args={source,sourceSha:H(source),pageNumber:1,ordinal:0,expectedSource:u.orig,target,open,OPS,current:()=>true,measure,ownerGeometrySHA:native.geometrySHA,onStage:s=>stage=s};
  const proof=await prepareRetainedNativeLiteralOmission(args);assert.ok(proof,stage);assert.equal(stage,'source-proved');assert.equal(proof.sourceOnly,true);assert.equal(proof.paintAuthority,false);
  assert.equal(proof.plan.groups.length,2);assert.equal(proof.plan.retainedOperators.length,4);assert.ok(proof.current());
  const cleanTask=open(proof.bytes.slice());try{const cleanPage=await(await cleanTask.promise).getPage(1),cleanList=await cleanPage.getOperatorList(),clean=captureBoundedNativeLogicalOmissionTranscript(cleanPage,cleanList,OPS);assert.deepEqual(clean.out.filter(x=>x.text.trim()).map(x=>x.text.trim()),['•','(5-7)','ZX4401','ZX4402']);}finally{await cleanTask.destroy();}
  assert.equal(await prepareRetainedNativeLiteralOmission({...args,sourceSha:'0'.repeat(64)}),null);
  assert.equal(await prepareRetainedNativeLiteralOmission({...args,current:()=>false}),null);
  assert.equal(await prepareRetainedNativeLiteralOmission({...args,target:target.replace('ZX4402','ZX4403')}),null);
 }finally{await task.destroy();}
});

// Exact already-rendered glyphs only. The Node registrar verifies the
// actual embedded SFNT; the status list below is a controlled diagnostic
// input, not proof of Chromium FontFace loading.
test('existing retained source render diagnostic distinguishes unbound and exactly bound native metrics without extra rendering',async()=>{
 const {createCanvas,GlobalFonts}=await import('@napi-rs/canvas');
 const {prepareExactEmbeddedNativeFonts}=await import('./native-role-embedded-fonts.mjs');
 const {retainedRenderedFontDiagnostic,retainedExteriorDiagnostic}=await import('./native-retained-browser-font-diagnostic.mjs');
 const source=await makeIndependentRetainedLiteralSyntheticSource(),task=getDocument({data:source,isEvalSupported:false,disableFontFace:false,fontExtraProperties:true,useSystemFonts:true,standardFontDataUrl:root+'/standard_fonts/',verbosity:VerbosityLevel.ERRORS});
 try{
  const page=await(await task.promise).getPage(1),viewport=page.getViewport({scale:1.8}),canvas=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height)),ctx=canvas.getContext('2d'),renderTask=page.render({canvas,canvasContext:ctx,viewport,background:'white'});await renderTask.promise;
  const id=(await page.getTextContent()).items[0].fontName; // existing source font ID only in process
  const args={page,renderTask,OPS,canvas,fontSet:[]},unbound=retainedRenderedFontDiagnostic(args);
  assert.equal(unbound.status,'unloaded');assert.equal(unbound.faces,1);assert.equal(unbound.loaded,0);assert.equal(unbound.unloaded,1);
  const mismatch=retainedRenderedFontDiagnostic({...args,fontSet:[{family:id,status:'loaded'}]});
  assert.equal(mismatch.status,'metric-mismatch');assert.ok(mismatch.sfntMismatch>0);
  const bound=await prepareExactEmbeddedNativeFonts({page,OPS,GlobalFonts,canvas:createCanvas});assert.ok(bound);
  try{const exact=retainedRenderedFontDiagnostic({...args,fontSet:[{family:id,status:'loaded'}]});assert.equal(exact.status,'fully-bound');assert.equal(exact.glyphs,29);assert.equal(exact.sfntMeasured,29);assert.equal(exact.sfntMismatch,0);assert.equal(exact.loaded,1);}finally{assert.equal(bound.release(),true);}
  assert.equal(retainedRenderedFontDiagnostic({...args,renderTask:{}}).status,'unavailable');
  const pairs={source:{exterior:152,protectedPixels:0,maxDistance:4},target:{exterior:0,protectedPixels:0,maxDistance:0},carrier:{exterior:0,protectedPixels:0,maxDistance:0},raw:'do not report'};
  assert.deepEqual(retainedExteriorDiagnostic(pairs),{source:pairs.source,target:pairs.target,carrier:pairs.carrier});
  assert.equal(retainedExteriorDiagnostic({...pairs,source:{...pairs.source,maxDistance:-1}}),null);
 }finally{await task.destroy();}
});

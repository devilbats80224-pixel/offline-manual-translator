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

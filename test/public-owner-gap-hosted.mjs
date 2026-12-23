import assert from 'node:assert/strict';
import {readFile,mkdtemp,writeFile,unlink,rmdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {gunzipSync} from 'node:zlib';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {publisherSourcePdf,publicAcquisitionFailure} from './publisher-source.mjs';
import {sha} from './public-source-group-proof.mjs';
import {corroborateOwner,pngDimensions,validateCrop,countPriorOCRLineMatches,safeRowCrop,nativeOwnerDiagnostic,summarizeOwnerEvidence} from './public-owner-gap-proof.mjs';
const pins=JSON.parse(await readFile(new URL('./public-owner-gap-pins.json',import.meta.url)));
const selected=pins.documents.find(d=>d.id===process.argv[2]);
const valid={
 'foamtec-09':['2022/10/amat-etch.pdf','2c5cfee880bb2c691e77d03e55d062bce1391722c6c12be2965cd72047dc94d8',1],
 'foamtec-10':['2022/10/amat-high-current-implant-decel-column.pdf','e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf',5]
};
const box=(points)=>{const x=points.map(p=>p[0]),y=points.map(p=>p[1]);return [Math.min(...x),Math.min(...y),Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y)]};
function primaryLines(items,viewport){
 const rows=[];
 for(const it of items){
  if(!it.str?.trim()||!it.width||!it.height)continue;
  const [a,b,c,d,x,y]=it.transform,along=Math.hypot(a,b),cross=Math.hypot(c,d);if(!along||!cross)continue;
  const u=[a/along*it.width,b/along*it.width],v=[c/cross*it.height,d/cross*it.height];
  const points=[[x,y],[x+u[0],y+u[1]],[x+v[0],y+v[1]],[x+u[0]+v[0],y+u[1]+v[1]]].map(p=>viewport.convertToViewportPoint(...p));
  const b0=box(points),s=viewport.convertToViewportPoint(x,y),e=viewport.convertToViewportPoint(x+u[0],y+u[1]);
  if(e[0]<=s[0]||Math.abs(e[1]-s[1])>.1)continue; // Unsupported writing angle stays held.
  const row={text:it.str,box:b0},center=b0[1]+b0[3]/2;
  const near=rows.filter(r=>Math.abs(r.center-center)<=1);
  if(near.length===1)near[0].items.push(row);else if(near.length===0)rows.push({center,items:[row]});else throw Error('ambiguous native row');
 }
 return rows.map(r=>r.items.sort((a,b)=>a.box[0]-b.box[0]));
}
let stage='pin-validation',task,api,scratch;
try{
 assert.ok(selected&&Object.hasOwn(valid,selected.id));
 assert.deepEqual([selected.sourcePath,selected.sourceSHA,selected.targets.length],valid[selected.id]);
 assert.equal(selected.page,1);assert.equal(selected.scale,3);
 stage='official-public-acquisition';const bytes=await publisherSourcePdf(selected.sourcePath,selected.sourceSHA);
 stage='native-page-geometry';task=getDocument({data:new Uint8Array(bytes),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,useSystemFonts:true,isEvalSupported:false});
 const doc=await task.promise,page=await doc.getPage(1),viewport=page.getViewport({scale:1}),scaled=page.getViewport({scale:3});
 assert.equal(page.rotate,0);assert.ok(validateCrop(selected.pdfRegion,selected.viewportRegion,scaled));
 stage='independent-native-bbox';const primary=primaryLines((await page.getTextContent()).items,viewport);
 const proc=spawnSync('python3',[fileURLToPath(new URL('./public-source-poppler-bbox.py',import.meta.url)),'1'],{input:bytes,maxBuffer:2*1024*1024,timeout:25000});
 assert.equal(proc.status,0);const independent=JSON.parse(proc.stdout);
 assert.ok(Math.abs(independent.width-viewport.width)<.5&&Math.abs(independent.height-viewport.height)<.5);
 stage='independent-crop-raster';
 function raster(region){
  const [x,y,w,h]=region;
  const image=spawnSync('pdftoppm',['-f','1','-l','1','-r','216','-x',String(x),'-y',String(y),'-W',String(w),'-H',String(h),'-png','-singlefile','-'],{input:bytes,maxBuffer:12*1024*1024,timeout:25000});
  assert.equal(image.status,0);assert.deepEqual(pngDimensions(image.stdout),[w,h]);return image.stdout;
 }
 const image=raster(selected.viewportRegion);
 stage='pinned-local-ocr-assets';
 const core=await readFile(new URL('../model-cache/ocr/core.js',import.meta.url)),eng=await readFile(new URL('../model-cache/ocr/eng.gz',import.meta.url));
 assert.equal(sha(core),pins.coreSHA);assert.equal(sha(eng),pins.engSHA);
 scratch=await mkdtemp(path.join(tmpdir(),'public-owner-ocr-'));
 const corePath=path.join(scratch,'core.cjs');await writeFile(corePath,core,{mode:0o600});
 const require=createRequire(import.meta.url),load=require(corePath);
 stage='offline-ocr-init';const mod=await load({print:()=>{},printErr:()=>{}});
 mod.FS.writeFile('/eng.traineddata',gunzipSync(eng));api=new mod.TessBaseAPI();assert.equal(api.Init(null,'eng',1,undefined),0);
 function recognize(png,psm){
  assert.notEqual(api.SetVariable('tessedit_pageseg_mode',String(psm)),false);
  mod.FS.writeFile('/input',png);assert.notEqual(api.SetImageFile(1,0),1);assert.equal(api.Recognize(null),0);
  return {text:api.GetUTF8Text(),confidence:api.MeanTextConf()};
 }
 stage='offline-ocr-crop';const whole=recognize(image,selected.psm);
 const ocrText=whole.text,confidence=whole.confidence,ocrSHA=sha(ocrText);
 const lines=ocrText.split(/\r?\n/u).map(s=>s.trim()).filter(Boolean).map(sha);
 const priorLineMatches=countPriorOCRLineMatches(selected.priorOCRLineSHA,lines);
 console.log(JSON.stringify({document:selected.id,stage:'crop-witness',sourceSHA:selected.sourceSHA,region:selected.viewportRegion,pngSHA:sha(image),ocrSHA,confidence,priorExactOCR:ocrSHA===selected.priorOCRSHA,priorLineMatches,priorLineTotal:selected.priorOCRLineSHA.length}));
 stage='native-and-ocr-owner-corroboration';let native=0,ocr=0,rowOCR=0;
 for(const target of selected.targets){
  stage='native-and-ocr-owner-corroboration';const proof=corroborateOwner(primary,independent.lines,target,viewport,ocrText);
  if(proof.nativeExact)native++;if(proof.ocrExact)ocr++;
  const diagnostic=proof.nativeExact?undefined:{pdfjs:nativeOwnerDiagnostic(primary,target,viewport),poppler:nativeOwnerDiagnostic(independent.lines,target,viewport)};
  console.log(JSON.stringify({document:selected.id,target:target.id,sourceSHA:target.sourceSHA,stage,...proof,diagnostic}));
  stage='exact-row-crop-plan';
  const adjacent=selected.adjacentRows.filter(r=>r.id!==target.id).flatMap(r=>r.rawBoxes);
  const planned=target.rawBoxes.map((box,i)=>safeRowCrop(box,[...adjacent,...target.rawBoxes.filter((_,j)=>j!==i)],scaled,selected.viewportRegion));
  if(planned.some(p=>!p)){console.log(JSON.stringify({document:selected.id,target:target.id,stage,actual:'adjacent-or-region-held'}));continue;}
  stage='exact-row-crop-ocr';
  const pieces=[];
  for(const [index,crop] of planned.entries()){
   const png=raster(crop.region),read=recognize(png,7);
   pieces.push(read.text);
   console.log(JSON.stringify({document:selected.id,target:target.id,index,stage,region:crop.region,marginPixels:crop.marginPixels,pngSHA:sha(png),ocrSHA:sha(read.text),confidence:read.confidence}));
  }
  const rowProof=corroborateOwner(primary,independent.lines,target,viewport,pieces.join('\n'));
  if(rowProof.ocrExact)rowOCR++;
  console.log(JSON.stringify({document:selected.id,target:target.id,stage:'exact-row-crop-corroboration',...rowProof}));
  stage='native-and-ocr-owner-corroboration';
 }
 const summary=summarizeOwnerEvidence(selected.targets.length,native,ocr,rowOCR);
 console.log(JSON.stringify({document:selected.id,stage:'summary',sourceTargets:selected.targets.length,nativeExact:native,ocrExact:ocr,rowOCRExact:rowOCR,...summary,sourceOwnerAccepted:0,semanticAccepted:0,visualAccepted:0}));
 if(!summary.success)process.exitCode=1;
}catch(e){console.error(JSON.stringify({document:selected?.id??'unknown',stage,expected:'pinned source and exact crop evidence',actual:publicAcquisitionFailure(e)??{category:e?.name??'Error'}}));process.exitCode=1;}
finally{
 try{api?.End();}catch{console.error(JSON.stringify({stage:'ocr-cleanup',actual:'failure'}));process.exitCode=1;}
 try{await task?.destroy();}catch{console.error(JSON.stringify({stage:'pdfjs-cleanup',actual:'failure'}));process.exitCode=1;}
 if(scratch){try{await unlink(path.join(scratch,'core.cjs'));await rmdir(scratch);}catch{console.error(JSON.stringify({stage:'scratch-cleanup',actual:'failure'}));process.exitCode=1;}}
}

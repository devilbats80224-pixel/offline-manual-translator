// Exact fixed public source, no OCR/model/canvas, no authority/visual claim.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {verifiedNativeHeading} from '../src/native-contextual-heading.mjs';
import {nativeRasterHeadingReproof} from '../src/native-raster-heading-reproof.mjs';
import {prepareDisplayNativePageReplacement} from '../src/pdf-native-display-replacement.mjs';
const H=v=>createHash('sha256').update(v).digest('hex');
const edition='762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3';
const rows=[
 [6,13,'c372fee9b4566b85a592ae6e98e571f3929c8e262cf2feff7acba63a65a50f14','0e14d148b46b8c0bcb53c2a69c9cc859763761443121eb2c2dd35bdb814d75b9',711],
 [7,8,'e68b36b17cbd990802f57741cb75cf3a73fa66a61999b0cd70e3cf7d26cfb25f','247f068716b3b8a64f7b3218e4387934b14e5de910adb04c8d069381bbf24885',273]
];
const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
export async function verifyNativeRasterHeadingReproofSource(root){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const file=JSON.parse(manifest).rows.find(r=>r.sha256===edition);assert.ok(file);
 const bytes=await readFile(path.join(root,'fixtures',file.id+'.pdf'));assert.equal(H(bytes),edition);
 let positives=0,negatives=0,physicalHeld=0;
 const task=open(new Uint8Array(bytes));
 try{
  const doc=await task.promise;assert.equal(doc.numPages,8);
  for(const [p,ordinal,sourceSha,targetSha,show] of rows){
   const page=await doc.getPage(p),raw=await page.getTextContent(),list=await page.getOperatorList(),viewport=page.getViewport({scale:2});
   const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p,OPS});
   const unit=section.units[ordinal-1],source=unit.orig,target=verifiedNativeHeading(source,section.units.map(u=>u.orig));
   assert.equal(H(source),sourceSha);assert.equal(H(target),targetSha);
   const {x,y,w,h}=unit.boxes[0],box={x,y,w,h},input={source,target,box,current:()=>true},config={page,raw,list,OPS,viewport,rotation:0};
   let model=0;
   const old=await renderText(source,parseGlossary(defaultTerms('fab')),async()=>{model++;return '';},{maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false,nativePageLines:raw.items.filter(i=>typeof i.str==='string').map(i=>i.str)});
   // Current exact source reading can now be deterministic before raster
   // placement. Do not turn successful translation into a regression.
   // The independent original physical owner still has to re-prove below.
   const sameReading=old.text.replace(/\s/gu,'')===target.replace(/\s/gu,'');
   if(p===7){assert.ok(sameReading);assert.equal(H(old.text),targetSha);assert.equal(model,0);assert.equal(Boolean(old.issue||old.untranslated||old.verifiedProcedure),false);}
   else assert.ok((old.issue||old.untranslated)&&!sameReading);
   const prove=nativeRasterHeadingReproof(config);const bound=await prove(input);assert.equal(bound?.frame.only,show);positives++;
   const owner=list.fnArray.findIndex((op,i)=>op===OPS.paintImageXObject&&i<show&&i=== (p===6?674:236));assert.ok(owner>=0);
   const oldOp=list.fnArray[owner];list.fnArray[owner]=OPS.endText;assert.equal(await prove(input),null);list.fnArray[owner]=oldOp;negatives++;
   assert.equal((await prove(input))?.frame.only,show);
   for(const bad of [{target:target+target},{target:target+'X'},{source:'Control'},{box:{...box,x:x+1}},{current:()=>false}]){
    assert.equal(await prove({...input,...bad}),null);negatives++;
   }
   let calls=0;assert.equal(await prove({...input,current:()=>calls++===0}),null);negatives++;
   const duplicate={...raw,items:[...raw.items,...raw.items.filter(i=>i.str.trim()===source)]};
   assert.equal(await nativeRasterHeadingReproof({...config,raw:duplicate})(input),null);negatives++;
   const foreign=await doc.getPage(p===6?7:6);
   assert.equal(await nativeRasterHeadingReproof({...config,raw:await foreign.getTextContent()})(input),null);negatives++;
   assert.equal(await nativeRasterHeadingReproof({...config,list:await foreign.getOperatorList()})(input),null);negatives++;
   let canvas=0,stages=[];const controller=new AbortController();
   const worker=await prepareDisplayNativePageReplacement({source:new Uint8Array(bytes),sourceSha:edition,pageNumber:p,displayRotation:0,targets:[{kind:'display',original:source,localized:target,box}],open,OPS,signal:controller.signal,createCanvas:()=>{canvas++;throw Error('source-only fixture')},onStage:s=>{stages.push(s);if(s==='omission-raster')controller.abort()}});
   assert.equal(worker,null);assert.equal(canvas,0);assert.ok(stages.includes('source-omission'));if(p===6)assert.ok(stages.includes('omission-raster'),JSON.stringify(stages));
   else {assert.equal(stages.at(-1),'omission-source-resource');assert.equal(stages.includes('omission-raster'),false);assert.equal((await prove(input))?.frame.only,show);}
   // Source-only proof does not confer physical output/Save authority.
   physicalHeld++;
   page.cleanup();foreign.cleanup();
  }
 }finally{await task.destroy()}
 return {positive:positives,negative:negatives,physicalHeld,sourceOnly:true,visualAccepted:false};
}

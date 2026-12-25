import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
const hooks=registerHooks({load(url,context,next){
 if(url.endsWith('.wasm')&&url.includes('/pdfjs-dist/wasm/'))return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+',"base64"))'};
 return next(url,context);
}});
const {openLayout,pipePDF}=await import('../src/layout.mjs');const {pdfjs}=await import('../src/read.mjs');hooks.deregister();
import {createLiveReaderLedger} from '../src/live-reader-coverage.mjs';

// True PDF native source extraction, not an injected source graph. The
// synthetic PNG is deliberately one pixel: this test proves admission to the
// established OCR route, never a recognized label or a completed translation.
const pixel=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
async function fixture({image=true,body=false}={}){
 const doc=await PDFDocument.create(),p=doc.addPage([1000,1000]),font=await doc.embedFont(StandardFonts.Helvetica);
 p.drawText('123456789',{x:70,y:900,size:16,font});
 if(body)p.drawText('OBJECTIVE:',{x:300,y:900,size:16,font});
 if(image){const png=await doc.embedPng(pixel);for(const [x,y,width,height] of [[70,630,160,110],[320,630,136,100],[610,630,100,80]])p.drawImage(png,{x,y,width,height});}
 return new File([await doc.save()],'synthetic-native-numeric-and-graphic.pdf');
}
test('numeric native text cannot block a real separately inventoried raster from local OCR admission',async()=>{
 const file=await fixture(),sourceTask=pdfjs.getDocument({...pipePDF(),data:new Uint8Array(await file.arrayBuffer())});
 try{const raw=await (await (await sourceTask.promise).getPage(1)).getTextContent();assert.deepEqual(raw.items.filter(x=>x.str?.trim()).map(x=>x.str),['123456789']);}finally{await sourceTask.destroy();}
 const doc=await openLayout(file,undefined,{allowOcr:true,identify:true});
 assert.equal(doc.hasEnglish,false);
 assert.deepEqual(doc.scannedPages,[]);
 assert.deepEqual(doc.illustratedPages,[1]);
 assert.equal(doc.sections[0].units.length,0);
 assert.equal(doc.graphicInventoryAt(1).rasterCount,3);
 assert.deepEqual(doc.rasterAt(1),[[70,630,230,740],[320,630,456,730],[610,630,710,710]]);
 const ledger=createLiveReaderLedger(doc,[],{maintenance:false});
 assert.ok(ledger);
 const source=ledger.snapshot();
 assert.equal(source.total,0);assert.equal(source.processed,0);assert.equal(source.graphicPending,1);
 assert.equal(source.semanticAccepted,false);assert.equal(source.visualAccepted,false);
 assert.equal(source.processState,'processing');
});
test('no raster or disabled local OCR does not manufacture translatable text; native prose case stays normal',async()=>{
 await assert.rejects(openLayout(await fixture({image:false}),undefined,{allowOcr:true}),/沒有可翻譯的英文文字/u);
 await assert.rejects(openLayout(await fixture(),undefined,{allowOcr:false}),/沒有可翻譯的英文文字/u);
 const doc=await openLayout(await fixture({body:true}),undefined,{allowOcr:true});
 assert.equal(doc.hasEnglish,true);assert.deepEqual(doc.sections[0].units.map(u=>u.text),['OBJECTIVE:']);
 assert.deepEqual(doc.illustratedPages,[1]);assert.deepEqual(doc.scannedPages,[]);
});

test('zero native source with an explicit current unresolved figure receipt has draft Save generation, never visual approval',async()=>{
 const doc=await openLayout(await fixture(),undefined,{allowOcr:true,identify:true});
 const {captureImageCoverageContext,recordImageCoverage,imageCoverage}=await import('../src/upload-coverage.mjs');
 const {captureDocumentRenderGeneration,requireCurrentRenderGeneration}=await import('../src/current-render-generation.mjs');
 // Controlled unresolved figure observation on the actual extracted source.
 // This does not claim real OCR execution or physical export verification.
 const image={label:'PDF 第 1 頁 · 圖片辨識待校（0 段）',
  lines:['本頁無可確認的圖中文字。','圖像或向量來源範圍尚未完整核對。'],
  result:['可能無英文，或辨識不清。請查看原圖。','仍待核對來源範圍；不能視為全部翻譯完成。'],
  imageReview:{images:3,labels:0,uncertain:1,untranslated:0},review:true,unresolved:[false,false]};
 const revision=[],context=captureImageCoverageContext(doc,1,revision);
 assert.ok(recordImageCoverage(doc,1,image,[],{context,revision,diagnostics:{empty:'unknown-image',uncertainRows:0,sourceHeld:1,untranslated:0}}));
 assert.deepEqual(imageCoverage(doc,1,image,revision),[]);
 const job={doc,sections:[],imageSections:[image],repairs:[],autoOcr:true,glossary:'',imageGlossary:'current'};
 const rawApp=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const sourceGuard=rawApp.slice(rawApp.indexOf('function imageOnlyPreviewCurrent('),rawApp.indexOf('function previewPartial('));
 let active='current';
 const actual=new Function('activeGlossary','coverageRevision','imageCoverage',sourceGuard+'return {imageOnlyPreviewCurrent,previewPageWaitingForImages};')(()=>active,()=>revision,imageCoverage);
 assert.equal(actual.imageOnlyPreviewCurrent(job,1),true);
 assert.equal(actual.previewPageWaitingForImages(job,1),false,'OCR current despite zero native glossary stamp');
 assert.equal(actual.imageOnlyPreviewCurrent(job,2),false);
 active='changed';assert.equal(actual.imageOnlyPreviewCurrent(job,1),false);assert.equal(actual.previewPageWaitingForImages(job,1),true);active='current';
 job.publicTechnicalImagePending=new Set([1]);assert.equal(actual.imageOnlyPreviewCurrent(job,1),false);job.publicTechnicalImagePending.clear();
 assert.equal(actual.imageOnlyPreviewCurrent({...job,imageSections:[{...image}]},1),false,'foreign receipt refused');

 const ledger=createLiveReaderLedger(doc,revision);
 assert.ok(ledger.sync(job.sections,job.imageSections,revision));
 const complete=ledger.snapshot({bodyFinished:true});
 assert.equal(complete.total,0);assert.equal(complete.graphicPending,1);
 assert.equal(complete.semanticAccepted,false);assert.equal(complete.visualAccepted,false);assert.equal(complete.processState,'processed-incomplete');
 const generation=captureDocumentRenderGeneration(job,()=>revision);
 assert.ok(generation?.current());
 image.result[0]='changed after capture';
 assert.equal(actual.imageOnlyPreviewCurrent(job,1),false);
 assert.equal(generation.current(),false);
 assert.throws(()=>requireCurrentRenderGeneration(generation),{name:'StaleRenderGenerationError'});
});

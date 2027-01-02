import {unmountedCurrentVisualDraft,currentArchiveFramesFixture} from './unmounted-current-visual-draft-fixture.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import{createHash}from'node:crypto';
import{PDFDocument,StandardFonts}from'pdf-lib';import{getDocument,VerbosityLevel}from'pdfjs-dist/legacy/build/pdf.mjs';
import{attachSearchFont}from'../src/visual-draft-pdf.mjs';
import {captureCurrentCompleteVisualSave} from '../src/current-complete-visual-save.mjs';
import {isCapturedVisualDraftFrame} from '../src/pdf-preview-scope.mjs';
import{sealReviewedSingletonFinalPreview,readReviewedSingletonFinalPreview}from'../src/native-reviewed-singleton-carrier.mjs';

test('actual native preview artifact keeps exact searchable PDF bytes and current full document lease; Save uses no repeated renderer',async()=>{
 const files=await Promise.all(['native-reviewed-singleton-carrier','pdf-preview-scope','app'].map(n=>readFile(new URL('../src/'+n+'.mjs',import.meta.url),'utf8'))),[carrier,scope,app]=files;
 const target='耐酸手套',pdf=await PDFDocument.create(),page=pdf.addPage([300,400]),font=await pdf.embedFont(StandardFonts.Helvetica);
 page.drawText('KEEP NATIVE 12V',{font,x:20,y:380,size:12});
 const search=attachSearchFont(pdf,page,target,0);assert.ok(search);page.node.addContentStream(pdf.context.register(pdf.context.flateStream(new TextEncoder().encode('BT '+search.key+' 12 Tf 3 Tr 1 0 0 1 20 340 Tm <'+search.encoded+'> Tj ET'))));
 const bytes=await pdf.save(),hash=x=>createHash('sha256').update(x).digest('hex'),finalSHA=hash(bytes),sourceSHA='a'.repeat(64);
 const task=getDocument({data:bytes.slice(),verbosity:VerbosityLevel.ERRORS}),native=await task.promise;let searchText;
 try{assert.equal(native.numPages,1);searchText=(await(await native.getPage(1)).getTextContent()).items.map(x=>x.str).join('');assert.match(searchText,/KEEP NATIVE 12V/u);assert.match(searchText,/耐酸手套/u);}finally{await task.destroy();}
 const doc={fileDigest:sourceSHA,sections:[{p:1}],renderComparison:true,graphicInventoryAt:()=>({needsQuickScan:false,rasterCount:0,annotation:false,unboundRaster:false}),export(){throw Error('no reprocess');}},host={binding:{sourceSha:sourceSHA,finalSha:finalSHA,pageNumber:1,physicalAcceptance:'host-default-proved'},read:()=>bytes.slice()};
 const layout=[{state:'adjusted',kind:'native-searchable-reviewed-singleton',source:'Acid Resistant Gloves',translation:target},{state:'diagnostic',kind:'native-reviewed-singleton-boundary',stage:'preview-proved'}];
 const current=()=>true,before={},after={};
 // Real production public module denies fabricated host objects before reads.
 assert.equal(await sealReviewedSingletonFinalPreview({host,doc,before,after,layout,current}),null);
 assert.equal(readReviewedSingletonFinalPreview({},doc),null);
 // Controlled host boundary fixture: actual already reopened native bytes,
 // then the exact production artifact seal and Save-admission source slices.
 // The source PDF's full native optical proof remains in existing host CI;
 // this regression has no simulated claim of native optical verification.
 const hostProofs=new WeakMap([[host,{doc,preview:{pages:1,searchText}}]]),a=carrier.indexOf('const finalSingletonPreviews='),b=carrier.indexOf('// Re-open the actual output',a);
 const {sealReviewedSingletonFinalPreview:seal,readReviewedSingletonFinalPreview:read}=new Function('hostProofs','hash','freeze','reviewedSingletonHostCurrent','reviewedSingletonHostPreviewMatches',carrier.slice(a,b).replaceAll('export ','')+'return {sealReviewedSingletonFinalPreview,readReviewedSingletonFinalPreview};')(hostProofs,async x=>hash(x),Object.freeze,h=>h===host,async(h,x,y)=>h===host&&x===before&&y===after);
 const token=await seal({host,doc,before,after,layout,current});assert.ok(token);assert.equal(read(token,{...doc}),null);
 const start=scope.indexOf('const completedNativePreviewFiles='),end=scope.indexOf('export function getPdfDirectPreview(',start);
 const {retainCompletedNativePreviewFile:retain,readCompletedNativePreviewFile:release}=new Function('readReviewedSingletonFinalPreview',scope.slice(start,end).replaceAll('export ','')+'return {retainCompletedNativePreviewFile,readCompletedNativePreviewFile};')(read);
 let valid=true;const generation={doc,current:()=>valid},job={doc,sections:[{lines:['Acid Resistant Gloves','KEEP NATIVE 12V'],result:[target,'KEEP NATIVE 12V'],unresolved:[false,false]}],imageSections:[{lines:[]}],repairs:[]};
 assert.equal(retain(job,{nativeFinalSingletonPreview:token},generation),true);
 assert.equal(release({...job},generation),null,'same document is not another job');
 const s=app.indexOf('async function exportResult('),e=app.indexOf('let sopWarmComparison',s),observed=[];
 const run=new Function('$','compareJob','reservePdfPreviewForSave','currentDocumentExport','readCompletedNativePreviewFile','StaleRenderGenerationError','currentIndependentMountedVisualDraft','currentCompleteArchiveFrames','fullSopOffline','syntheticPublic','__LITE__','ordinaryVisualCompletionStates','compareTicket','captureCurrentCompleteVisualSave','isCapturedVisualDraftFrame',app.slice(s,e)+'return exportResult;')(()=>({dataset:{}}),null,()=>({ready:async()=>true,current:()=>valid,release(){}}),(_job,g,fn)=>fn(g.current),release,Error,unmountedCurrentVisualDraft(app),currentArchiveFramesFixture(app),false,false,false,new WeakMap(),0,captureCurrentCompleteVisualSave,isCapturedVisualDraftFrame);
 const saved=await run(job,generation,current,x=>observed.push(x));assert.equal(hash(new Uint8Array(await saved.blob.arrayBuffer())),finalSHA);assert.ok(observed.includes('native-preview-artifact-reused'));assert.ok(!observed.includes('native-export-entered'));
 assert.equal(saved.layout[1].stage,'save-reopen-proved');assert.equal(saved.layout[1].reusedExactPreviewArtifact,true);assert.equal(saved.overflow.length,0);
 const reopened=getDocument({data:new Uint8Array(await saved.blob.arrayBuffer()),verbosity:VerbosityLevel.ERRORS}),result=await reopened.promise;try{assert.equal(result.numPages,1);const text=(await(await result.getPage(1)).getTextContent()).items.map(x=>x.str).join('');assert.equal(text,searchText);}finally{await reopened.destroy();}
 valid=false;assert.equal(release(job,generation),null);valid=true;assert.equal(release(job,generation),null,'stale artifact never revives');
 for(const mutate of [j=>j.sections[0].result[0]='foreign target',j=>j.sections[0].unresolved[0]=true,j=>j.imageSections[0].lines.push('new image'),j=>j.repairs.push({})]){
  const j={...job,sections:structuredClone(job.sections),imageSections:structuredClone(job.imageSections),repairs:[]};mutate(j);assert.equal(retain(j,{nativeFinalSingletonPreview:token},generation),false);}
 assert.equal(await seal({host,doc,before,after,layout:[...layout,{state:'preview-only',kind:'generic',translation:'X'}],current}),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const actual=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const fn=actual.slice(actual.indexOf('async function downloadEarlyCompletedVisualDraft('),actual.indexOf('async function materializeEarlyDraft(')).replace("await import('./reviewed-results-pack.mjs')","({readBundledCompletedVisualFrame:reader})").replace("await import('./visual-draft-pdf.mjs')","({composeCurrentVisualDraftPdf:composer})");
test('cold completed-page draft dispatches one composition only for full current searchable archive, never native authority',async()=>{
 for(const which of ['complete','missing','protected','native','stale','partial-rows']){
  const image={publicImageSourceReadings:which==='protected'?[{}]:[]},body={nativeLabelReadings:which==='native'?[0]:[]};
  const sections=[body,body],images=[image,image],prior={body:sections,images,completedFramePages:which==='missing'?[1]:[1,2]};
  let live=true,reads=[],composed=0,downloaded=[];
  const j={file:{name:'renamed.pdf',arrayBuffer:async()=>new Uint8Array([1,2,3]).buffer},sections,imageSections:images,earlyDraft:{prior,current:()=>live}};
  const reader=async(prior,p,context)=>{reads.push(p);assert.equal(context.body,body);assert.equal(context.image,image);if(which==='stale'&&p===2)live=false;return {page:p,edition:'a'.repeat(64),geometry:{viewBox:[0,0,12,10],rotation:0,userUnit:1},width:12,height:10,rows:which==='partial-rows'&&p===2?null:[{}],after:new Uint8Array([1]),afterSHA:'b'.repeat(64),before:new Uint8Array([2]),beforeSHA:'c'.repeat(64),layout:[],current:context.current};};
  const composer=async({frames,sourceSHA,current,originalSource})=>{composed++;assert.deepEqual(Array.from(originalSource.bytes),[1,2,3]);assert.equal(originalSource.sha,sourceSHA);assert.equal(sourceSHA,'a'.repeat(64));assert.deepEqual(frames.map(x=>x.page),[1,2]);assert.ok(current());return {bytes:[1],visualDraft:true,saveVerified:false};};
  const run=new Function('j','reader','composer','save','translatedName','setButtons','status','hasCurrentVerifiedAdjacentArchiveImageReadings','readVerifiedInstalledVisualArchive',`let current=j,fullSopOffline=false,syntheticPublic=false,__LITE__=false,loading=false,running=false,activeBatch=false,earlyVisualExportBusy=false,nativeSelectionEpoch=0,cancelled=false;const jobs=[j];${fn};return downloadEarlyCompletedVisualDraft(j);`);
  const out=await run(j,reader,composer,(bytes,name)=>downloaded.push(name),(f,s)=>s,()=>{},()=>{},()=>false,()=>null);
  assert.equal(out,which==='complete');assert.equal(composed,which==='complete'?1:0);assert.deepEqual(downloaded,which==='complete'?['_繁中_原位視覺草稿.pdf']:[]);if(['missing','protected','native'].includes(which))assert.deepEqual(reads,[]);
 }
});

test('partial archived ordinary Save materializes source without opening completed page and region click never downloads',async()=>{
 const begin=actual.indexOf('async function materializeEarlyDraft('),end=actual.indexOf('async function addOne(',begin),body=actual.slice(begin,end);
 const calls=[],file={},entry={rawUpload:{},prior:{lazySource:{}},current:()=>true},j={file,earlyDraft:entry},jobs=[j];
 const run=new Function('j','jobs','calls',`let current=j,loading=false,earlyDraftPreviewJob=j;const earlyMountedArchivePresentations=new WeakMap(),$=()=>({dataset:{earlyDraft:'true'}}),setButtons=()=>{},status=()=>{},redraw=()=>calls.push('redraw'),closeComparison=()=>calls.push('close'),openPdfPreview=async()=>calls.push('open'),addOne=async()=>{j.doc={};calls.push('read-source');};${body};return materializeEarlyDraft(j,1,{openPreview:false});`);
 assert.equal(await run(j,jobs,calls),true);assert.deepEqual(calls,['read-source','close','redraw']);
 const save=actual.slice(actual.indexOf("$('save').onclick=async()=>"),actual.indexOf('let draftHandoff=null',actual.indexOf("$('save').onclick=async()=>")));
 assert.match(save,/openPreview:!partialArchive/u);
 const region=actual.slice(actual.indexOf("$('region-mode').onclick="),actual.indexOf('\n',actual.indexOf("$('region-mode').onclick=")));
 assert.doesNotMatch(region,/downloadEarlyCompletedVisualDraft/u);
});

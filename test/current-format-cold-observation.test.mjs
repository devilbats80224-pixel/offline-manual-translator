import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {imageBatchObservation,imageBatchTerminal,portableImportObservation,portableImportTerminal} from './current-format-cold-observation.mjs';
test('actual settled intake failure is immediately visible rather than waiting for all ready, without exposing source data',()=>{
 const tabs=[{textContent:'synthetic-format.png · 原文 SECRET',dataset:{stage:'ready',processing:'ready'}},{textContent:'synthetic-format.epub · PRIVATE',dataset:{stage:'held',processing:'error'}}],stop={disabled:true};
 const before=globalThis.document,w=globalThis.__imageDocumentWork;
 try{
  globalThis.document={querySelectorAll:()=>tabs,querySelector:()=>stop};
  globalThis.__imageDocumentWork={sourceReads:2,ocr:1,ocrReplies:1,secret:'private'};
  const types=['png','epub'],old=()=>tabs.length===types.length&&tabs.every(x=>x.dataset.stage==='ready'&&x.dataset.processing==='ready')&&stop.disabled;
  assert.equal(old(),false);assert.equal(imageBatchTerminal(types),'held');
  assert.deepEqual(imageBatchObservation(types).tabs,[{type:'png',stage:'ready',processing:'ready'},{type:'epub',stage:'held',processing:'error'}]);
  assert.equal(JSON.stringify(imageBatchObservation(types)).includes('SECRET'),false);assert.equal('secret' in imageBatchObservation(types).counters,false);
  tabs[1].dataset={stage:'ready',processing:'ready'};assert.equal(imageBatchTerminal(types),'ready');
  stop.disabled=false;assert.equal(imageBatchTerminal(types),false);
 }finally{globalThis.document=before;globalThis.__imageDocumentWork=w;}
});
test('portable handler reports the actual first failed stage, leaves merge success and confirmation requirements intact',async()=>{
 const source=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),first=source.indexOf("$('portable-backup-import').onchange=async e=>{"),last=source.indexOf('\nconst folderDrafts=',first);
 assert.ok(first>=0&&last>first);
 const elements={'portable-backup-import':{disabled:false},'portable-backup-status':{dataset:{},textContent:''}};
 const $=id=>elements[id];
 let deny=false,broken=false;
 const historyStore={snapshot:async()=>({generation:1}),importPortable:async()=>({restored:1})},vettedMemory={importPortable:async()=>({restored:1})};
 const factory=new Function('$','historyStore','vettedMemory','readPortableBackup','authorizePortableMemory','publicCatalog','loadVettedMemory','refreshHistory',`let fullSopOffline=false,portableBusy=false,loading=false,running=false,memoryPending=false,recycleUI=null,relationUI=null;const historyBootstrap=Promise.resolve(),memoryBootstrap=Promise.resolve(),portableStatus=message=>$('portable-backup-status').textContent=message,portableButtons=()=>{$('portable-backup-import').disabled=portableBusy;},setButtons=()=>{};\n${source.slice(first,last)}\nreturn $('portable-backup-import').onchange;`);
 const handler=factory($,historyStore,vettedMemory,async()=>{if(broken)throw Error('PRIVATE input');return {history:{},memory:{}};},async()=>deny?null:{record:{},capability:null},{importPortable(){}},async()=>{},async()=>{});
 const before=globalThis.document;globalThis.document={querySelector:id=>elements[id.slice(1)]};
 try{
  const upload=()=>handler({target:{files:[{text:async()=>'{}'}],value:''}});
  broken=true;await upload();assert.equal(portableImportTerminal(),'failed');assert.deepEqual(portableImportObservation(),{phase:'envelope-verify',outcome:'failed',inputDisabled:false,successText:false});
  broken=false;deny=true;await upload();assert.equal(portableImportTerminal(),'cancelled');assert.equal(portableImportObservation().phase,'memory-authorization');
  deny=false;await upload();assert.equal(portableImportTerminal(),'merged');assert.equal(portableImportObservation().successText,true);assert.equal(portableImportObservation().phase,'receiver-refresh');
  elements['portable-backup-status'].textContent='private';assert.equal(portableImportTerminal(),false);assert.equal(JSON.stringify(portableImportObservation()).includes('private'),false);
 }finally{globalThis.document=before;}
});

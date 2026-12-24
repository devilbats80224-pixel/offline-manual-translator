import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {offerNativeReadingWithinBudget,installNativePreReadingWitness,nativeReadingBudgetMs} from './native-pre-reading-witness.mjs';
import {runInNewContext} from 'node:vm';
import {summarizeNativeSaveFailure} from './native-save-custody.mjs';

test('actual native browser fixture routes file offer and translated body through the single original 35s deadline',async()=>{
 const harness=await readFile(new URL('./native-worker-normal-package-browser.mjs',import.meta.url),'utf8');
 assert.match(harness,/await offerNativeReadingWithinBudget\(\{/);
 assert.doesNotMatch(harness,/setInputFiles\(\{name:'Native-PDF-Synthetic\.pdf'/);
 assert.equal(nativeReadingBudgetMs,35000);
 assert.equal(summarizeNativeSaveFailure({gate:'file-ready',accept:true}).gate,'file-ready');
 let at=100,enabled=false,offered=false;const gates=[],waits=[];
 const file={async setInputFiles(input,{timeout}){assert.equal(enabled,true);assert.equal(input.name,'Native-PDF-Synthetic.pdf');offered=true;waits.push(timeout);at+=1000;}},results={};
 const expect=locator=>locator===file?{async toBeEnabled({timeout}){waits.push(timeout);at+=5000;enabled=true;}}:{async toContainText(value,{timeout}){assert.equal(value,'synthetic');assert.equal(offered,true);waits.push(timeout);}};
 await offerNativeReadingWithinBudget({file,results,expect,fixture:new Uint8Array([1]),localized:'synthetic',setGate:g=>gates.push(g),now:()=>at});
 assert.deepEqual(gates,['file-ready','file-input','translated-ui']);assert.deepEqual(waits,[35000,30000,29000]);
});

test('disabled intake or spent budget never dispatches the file or starts a fresh 35s interval',async()=>{
 let at=0,offers=0,body=0;const file={async setInputFiles(){offers++;}},results={};
 const run=expect=>offerNativeReadingWithinBudget({file,results,expect,fixture:new Uint8Array(),localized:'synthetic',setGate:()=>{},now:()=>at});
 await assert.rejects(run(()=>({async toBeEnabled(){throw Error('disabled');}})),/disabled/);
 assert.equal(offers,0);
 await assert.rejects(run(()=>({async toBeEnabled(){at+=35000;}})),/budget exhausted/);assert.equal(offers,0);
 at=0;file.setInputFiles=async()=>{offers++;at=35000;};
 await assert.rejects(run(locator=>locator===file?{async toBeEnabled(){at=34900;}}:{async toContainText(){body++;}}),/budget exhausted/);
 assert.equal(offers,1);assert.equal(body,0);
});

test('passive witness records only bounded phase, ready queue and error flags; no arbitrary text',()=>{
 let t=0,observer,cleared=false;
 const node=(textContent='',disabled=false,dataset={})=>({textContent,disabled,dataset});
 const cells={file:node('',true),'memory-status':node('private memory'), 'history-count':node('本機有 0 份翻譯紀錄。'), status:node(''),results:node(''),save:node('',true)};
 let tabs=[];
 const vm={performance:{now:()=>t},document:{getElementById:id=>cells[id],querySelectorAll:()=>tabs},setInterval:cb=>{observer=cb;return 1;},clearInterval:()=>{cleared=true;}};
 runInNewContext('('+installNativePreReadingWitness.toString()+')()',vm);
 cells.file.disabled=false;cells['memory-status'].textContent='已讀回瀏覽器的本機詞句記憶。';cells.status.textContent='讀取 private-file.pdf…';t=100;observer();
 tabs=[node('',false,{stage:'pending'})];cells.status.textContent='private-file.pdf：正在本機檢查 PDF 1/1 頁';t=200;observer();
 cells.status.textContent='private hidden error';cells.status.dataset.bad='true';t=300;observer();
 const result=vm.__nativePreReadingWitness();assert.equal(cleared,true);assert.equal(result.timeline.length,4);
 assert.equal(result.timeline[1].file,'enabled');assert.equal(result.timeline[1].memory,'ready');assert.equal(result.timeline[2].phase,'source-pdf-check');
 assert.equal(result.timeline[3].bad,true);assert.equal(result.timeline[3].phase,'other');assert.doesNotMatch(JSON.stringify(result),/private|\.pdf/);
});

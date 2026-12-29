import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const harness=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');
async function probe(queue,message,bad='true'){
 const document={querySelector:()=>({dataset:queue}),querySelectorAll:()=>[1,2],getElementById:id=>id==='status'?{dataset:{bad},textContent:message}:id==='save'?{disabled:true}:{dataset:{}}};
 const a=harness.indexOf('async function readingProgress('),b=harness.indexOf('async function waitForExactReading(',a);
 return new Function('document',harness.slice(a,b)+'return readingProgress;')(document)({evaluate:fn=>fn()});
}
test('actual browser reading diagnostic identifies known source and recipe failures, never logs raw content',async()=>{
 const privateText='SENSITIVE_NOT_FOR_LOGS';
 const known=await probe({reviewedPackCheck:'miss',bundledDraftCheck:'edition-or-recipe'},'圖片辨識未完成：原始圖字來源已變動。'+privateText);
 assert.equal(known.reviewedPackCheck,'miss');assert.equal(known.bundledDraftCheck,'edition-or-recipe');assert.equal(known.errorCode,'bundled-image-source-retired');
 const unknown=await probe({reviewedPackCheck:privateText,bundledDraftCheck:privateText},'翻譯未完成：'+privateText);
 assert.equal(unknown.reviewedPackCheck,'other');assert.equal(unknown.bundledDraftCheck,'other');assert.equal(unknown.errorCode,'body-error-other');
 assert.ok(!JSON.stringify([known,unknown]).includes(privateText));
 const normal=await probe({reviewedPackCheck:'draft'},privateText,'false');assert.equal(normal.errorCode,null);assert.equal(normal.bundledDraftCheck,null);
});

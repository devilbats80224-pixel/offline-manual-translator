import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {tagOCRFailure,readOCRFailure,tagImagePipelineFailure,readImagePipelineFailure} from '../src/ocr-first-failure.mjs';

test('first actual image source/translation/commit diagnostic survives outer wrapping without source disclosure',()=>{
 const e=Error('trained native result unavailable');assert.equal(tagImagePipelineFailure(e,'figure-translation',5),e);
 const receipt=readImagePipelineFailure(e);assert.deepEqual(receipt,{stage:'figure-translation',kind:'error',page:5,reason:'native-result-unavailable'});
 tagImagePipelineFailure(e,'image-session');assert.equal(readImagePipelineFailure(e),receipt);
 const o=tagOCRFailure(new Error('private original OCR path'), 'worker-recognize',7);
 tagImagePipelineFailure(o,'source-admission',6);assert.equal(readImagePipelineFailure(o),readOCRFailure(o));assert.deepEqual(readImagePipelineFailure(o),{stage:'worker-recognize',kind:'error',page:7});
 const unknown=tagImagePipelineFailure(new TypeError('private raw original filename and target text'),'page-commit',2);
 assert.deepEqual(readImagePipelineFailure(unknown),{stage:'page-commit',kind:'type-error',page:2});assert.ok(!JSON.stringify(readImagePipelineFailure(unknown)).includes('private'));
 assert.equal(readImagePipelineFailure(tagImagePipelineFailure(new Error('secret'),'fake-stage',1)),null);
 assert.equal(readImagePipelineFailure(tagImagePipelineFailure(new DOMException('secret','AbortError'),'image-session')),null);
 assert.deepEqual(readImagePipelineFailure(tagImagePipelineFailure(Error('其他'),'image-session')),{stage:'image-session',kind:'error'});
});

test('actual browser failure projection only reads a closed receipt, including real typed OCR and current model result errors',async()=>{
 const script=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),a=script.indexOf('const imageFailure=(()=>'),b=script.indexOf('const bodyFailure=(()=>',a);assert.ok(a>=0&&b>a);
 const read=new Function('queue',script.slice(a,b)+'return imageFailure;');
 assert.deepEqual(read({imagePipelineFailure:JSON.stringify({stage:'figure-translation',kind:'error',page:5,reason:'native-result-unavailable',raw:'private source'})}),{stage:'figure-translation',kind:'error',page:5,reason:'native-result-unavailable'});
 assert.deepEqual(read({figureFailure:JSON.stringify({stage:'worker-initialize',kind:'error',page:2})}),{stage:'worker-initialize',kind:'error',page:2});
 assert.deepEqual(read({imagePipelineFailure:JSON.stringify({stage:'source-reading',kind:'type-error',reason:'private original source'})}),{stage:'source-reading',kind:'type-error'});
 assert.equal(read({imagePipelineFailure:JSON.stringify({stage:'private source',kind:'error'})}),null);
});

test('opening job without document or error receipt does not evaluate absent failure custody',async()=>{
 const src=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');const statement=src.split('\n').find(l=>l.includes('b.dataset.imagePipelineFailure=JSON.stringify(j.imagePipelineFailure.receipt)'));assert.ok(statement);
 const project=new Function('j','b',statement);const doc={},other={},receipt={stage:'figure-translation',kind:'error',page:2};
 for(const job of [{},{doc},{imagePipelineFailure:{doc:undefined,receipt}},{doc,imagePipelineFailure:{doc:other,receipt}}]){const button={dataset:{}};project(job,button);assert.equal(button.dataset.imagePipelineFailure,undefined);}
 const button={dataset:{}};project({doc,imagePipelineFailure:{doc,receipt}},button);assert.equal(button.dataset.imagePipelineFailure,JSON.stringify(receipt));
});

test('actual ordinary/SOP body failure reports its existing exact owner stage and closed native error type',async()=>{
 const {recordOrdinaryBodyFailure}=await import('../src/ordinary-terminal-page-capture.mjs');
 const doc={sections:[{p:1},{p:2}]},job={doc},error=Error('trained native result unavailable'),body=recordOrdinaryBodyFailure(job,{stage:'owner-resolve',page:2,ordinal:4,error});
 assert.deepEqual(body,{stage:'owner-resolve',page:2,ordinal:4,kind:'error',reason:'native-result-unavailable'});
 const script=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),a=script.indexOf('const bodyFailure=(()=>'),b=script.indexOf('return {reviewedPackCheck,bundledDraftCheck,errorCode,imageFailure,bodyFailure,',a);assert.ok(a>=0&&b>a);
 const read=new Function('queue',script.slice(a,b)+'return bodyFailure;');assert.deepEqual(read({bodyFailure:JSON.stringify({...body,field:'privateVariable',raw:'secret'})}),body);
 assert.deepEqual(read({bodyFailure:JSON.stringify({stage:'relation-preflight',kind:'error',reason:'relation-revision-changed',revisionFields:['glossary','private secret']})}),{stage:'relation-preflight',kind:'error',reason:'relation-revision-changed',revisionFields:['glossary']});
 assert.equal(read({bodyFailure:JSON.stringify({stage:'private original',kind:'error'})}),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptedSopOpen,validSopParent} from '../src/sop-pdf-bridge.mjs';
test('only the expected browser parent can send a bounded PDF once per bridge',async()=>{
 const source={};
 const file=new Blob(['%PDF-1.7\n'],{type:'application/pdf'});
 const data={type:'sop:open-pdf:v1',nonce:'b'.repeat(32),page:2,file};
 assert.equal(validSopParent('https://devilbats80224-pixel.github.io','https://devilbats80224-pixel.github.io'),true);
 assert.equal(validSopParent('https://example.com','https://example.com'),false);
 assert.equal(validSopParent('http://127.0.0.1:8122','http://127.0.0.1:8122'),true);
 assert.equal(await acceptedSopOpen({source,origin:'https://evil.test',data,ports:[{}]},source,'https://devilbats80224-pixel.github.io'),false);
 assert.equal(await acceptedSopOpen({source:{},origin:'https://devilbats80224-pixel.github.io',data,ports:[{}]},source,'https://devilbats80224-pixel.github.io'),false);
 assert.equal(await acceptedSopOpen({source,origin:'https://devilbats80224-pixel.github.io',data,ports:[{}]},source,'https://devilbats80224-pixel.github.io'),true);
 assert.equal(await acceptedSopOpen({source,origin:'https://devilbats80224-pixel.github.io',data:{...data,file:new Blob(['not PDF'])},ports:[{}]},source,'https://devilbats80224-pixel.github.io'),false);
});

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
test('actual selected same-origin PDF beyond old 125 MiB is admitted by exact header, without full-file decoding or trusting foreign origin',async()=>{
 const source={},origin='https://devilbats80224-pixel.github.io';
 // Blob uses repeated immutable chunk references; only 5 header bytes read.
 const chunk=new Blob([new Uint8Array(1024*1024)]),file=new Blob(['%PDF-',...Array(126).fill(chunk)],{type:'application/pdf'});
 const data={type:'sop:open-pdf:v1',nonce:'b'.repeat(32),page:1,file};
 assert.equal(await acceptedSopOpen({source,origin,data,ports:[{}]},source,origin),true);
 assert.equal(await acceptedSopOpen({source,origin:'https://evil.invalid',data,ports:[{}]},source,origin),false);
});

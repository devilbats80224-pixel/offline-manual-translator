import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {canonicalPublicSourceByteCandidate} from '../src/verified-public-query.mjs';
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import canonical from '../src/public-manual-source-manifest.json' with {type:'json'};
const source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
const a=source.indexOf('const deferredPdfUploads=new WeakMap();'),b=source.indexOf('export async function openLayout(',a);
const prepare=new Function('strFromU8','beginPdfUploadIdentity','canonicalPublicSourceByteCandidate',source.slice(a,b).replace('export async function','async function')+'return prepareDeferredPdfUpload;')(b=>new TextDecoder().decode(b),()=>{throw Error('large reading must not open strict copied native identity');},canonicalPublicSourceByteCandidate);
test('only bounded exact canonical large byte candidates may be read once, never trusted by size',async()=>{
 const large=canonical.rows.filter(r=>r.bytes>8*1024*1024);assert.deepEqual(large.map(r=>r.id),['foamtec-14','tel-oxs-appnote']);
 for(const item of large){
  assert.equal(canonicalPublicSourceByteCandidate(item.bytes),true);
  const raw=new Uint8Array(item.bytes);raw.set(new TextEncoder().encode('%PDF-1.7'));
  const file=new File([raw],'renamed.pdf'),p=await prepare(file);
  assert.equal(p.bytes,item.bytes);assert.equal(p.sha,createHash('sha256').update(raw).digest('hex'));assert.notEqual(p.sha,item.sha256);
  const pack=packs.find(v=>v.rawSHA===item.sha256);assert.ok(pack);
  assert.equal(readEarlyBundledDraft({sha:p.sha,bytes:p.bytes,recipe:pack.recipe}),null);
  assert.ok(readEarlyBundledDraft({sha:item.sha256,bytes:item.bytes,recipe:pack.recipe}));
  assert.equal(await prepare(new File([raw.subarray(0,raw.length-1)],'renamed.pdf')),null);
 }
 assert.equal(canonicalPublicSourceByteCandidate(60*1024*1024),false);
 class MisstatedFile extends File{get size(){return large[0].bytes;}}
 assert.equal(await prepare(new MisstatedFile(['%PDF-1.7'],'renamed.pdf')),null);
});

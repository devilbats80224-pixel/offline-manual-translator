import {nativeOriginalReadable} from '../src/native-original-readable.mjs';
import {documentFormatAccepted} from "../src/document-formats.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {bindFreshRotatedRetainedDocument} from '../src/ordinary-rotated-preview-source.mjs';
import {beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {canonicalPublicSourceByteCandidate} from '../src/verified-public-query.mjs';
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import canonical from '../src/public-manual-source-manifest.json' with {type:'json'};
const source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
const a=source.indexOf('const deferredPdfUploads=new WeakMap();'),b=source.indexOf('export async function openLayout(',a);
const prepare=new Function('strFromU8','beginPdfUploadIdentity',source.slice(a,b).replace('export async function','async function')+'return prepareDeferredPdfUpload;')(b=>new TextDecoder().decode(b),beginPdfUploadIdentity);
test('large exact upload custody reads once; canonical draft still independently authenticates content, never size',async()=>{
 const large=canonical.rows.filter(r=>r.bytes>8*1024*1024);assert.deepEqual(large.map(r=>r.id),['foamtec-14','tel-oxs-appnote']);
 for(const item of large){
  assert.equal(canonicalPublicSourceByteCandidate(item.bytes),true);
  const raw=new Uint8Array(item.bytes);raw.set(new TextEncoder().encode('%PDF-1.7'));
  const file=new File([raw],'renamed.pdf'),p=await prepare(file);
  assert.equal(p.bytes,item.bytes);assert.equal(p.sha,createHash('sha256').update(raw).digest('hex'));assert.notEqual(p.sha,item.sha256);
  const pack=packs.find(v=>v.rawSHA===item.sha256);assert.ok(pack);
  assert.equal(readEarlyBundledDraft({sha:p.sha,bytes:p.bytes,recipe:pack.recipe}),null);
  assert.ok(readEarlyBundledDraft({sha:item.sha256,bytes:item.bytes,recipe:pack.recipe}));
  const other=await prepare(new File([raw.subarray(0,raw.length-1)],'renamed.pdf'));assert.ok(other);assert.notEqual(other.sha,item.sha256);assert.equal(readEarlyBundledDraft({sha:other.sha,bytes:other.bytes,recipe:pack.recipe}),null);
 }
 assert.equal(canonicalPublicSourceByteCandidate(60*1024*1024),false);
 class MisstatedFile extends File{get size(){return large[0].bytes;}}
 assert.equal(await prepare(new MisstatedFile(['%PDF-1.7'],'renamed.pdf')),null);
});

test('actual PDF.js transferred fallback buffer retains only the same exact source size and File origin',async()=>{
 const {PDFDocument}=await import('pdf-lib'),{getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const original=await PDFDocument.create();original.addPage();const raw=await original.save(),sha=createHash('sha256').update(raw).digest('hex');
 const file=new File([raw],'retained.pdf',{type:'application/pdf'}),record=Object.freeze({sha256:sha,bytes:file.size,pages:1,url:'https://example.com/test.pdf'});
 const readStart=source.indexOf('export function readOrdinaryPublicLayoutOrigin('),readEnd=source.indexOf('const deferredPdfUploads=',readStart),openEnd=source.indexOf('export async function openSopVerifiedRegion(',b);
 assert.ok(readStart>0&&readEnd>readStart&&openEnd>b);
 let transferred=0;
 const parse=async bytes=>{const length=bytes.byteLength,task=getDocument({data:new Uint8Array(bytes),verbosity:VerbosityLevel.ERRORS});try{const doc=await task.promise;assert.equal(bytes.byteLength,0,'real PDF.js transfer detaches original buffer');transferred++;assert.ok(length>0);return {sections:Array.from({length:doc.numPages},()=>({units:[{}]}))};}finally{await task.destroy();}};
 const bindings={nativeOriginalReadable,documentFormatAccepted,strFromU8:v=>new TextDecoder().decode(v),beginPdfUploadIdentity:()=>{throw Error('controlled fallback must not open bounded native identity');},canonicalPublicSourceByteCandidate:()=>false,pdf:parse,explicitOrdinaryPublicSource:(digest,bytes,pages)=>digest===sha&&bytes===record.bytes&&pages===record.pages?record:null,bindNativeRaisedDegreeDocument:()=>{},bindFreshRotatedRetainedDocument};
 const {open,origin}=new Function(...Object.keys(bindings),'const ordinaryPublicLayoutOrigins=new WeakMap(),deferredPdfUploads=new WeakMap();'+source.slice(readStart,readEnd).replace('export function','function')+source.slice(b,openEnd).replace('export async function','async function')+'return {open:openLayout,origin:readOrdinaryPublicLayoutOrigin};')(...Object.values(bindings));
 const opts={identify:true,nativeHostPreview:{open(){}}}; // The real non-uploadDirect layout entry, like a large PDF, transfers its input.
 const doc=await open(file,()=>{},opts);assert.equal(transferred,1);assert.equal(doc.fileDigest,sha);assert.equal(origin(doc,file),record);
 class MisstatedFile extends File{get size(){return super.size+1;}}
 await assert.rejects(open(new MisstatedFile([raw],'wrong.pdf'),()=>{},opts),/檔案長度不符/);assert.equal(transferred,1);
 assert.equal(origin(doc,new File([raw],file.name)),null,'a different File object cannot inherit the admitted origin');
 const sections=doc.sections;doc.sections=sections.slice();assert.equal(origin(doc,file),null);doc.sections=sections;doc.fileDigest='0'.repeat(64);assert.equal(origin(doc,file),null);
 // Change only the unused ASCII PDF comment, keeping the byte count and
 // valid parser result. The canonical raw SHA must still reject it.
 const changed=raw.slice(),comment=Buffer.from(changed).indexOf(Buffer.from('%PDF-'));assert.equal(comment,0);const newline=changed.indexOf(10);assert.ok(newline>0&&changed[newline+1]===37);changed[newline+2]^=1;
 const other=new File([changed],file.name,{type:file.type});assert.equal(other.size,file.size);const otherDoc=await open(other,()=>{},opts);assert.equal(transferred,2);assert.notEqual(otherDoc.fileDigest,sha);assert.equal(origin(otherDoc,other),null);
});

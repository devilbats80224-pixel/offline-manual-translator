import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {unzipSync,Unzip,UnzipInflate,zipSync,strToU8,strFromU8} from 'fflate';
const source=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8'),start=source.indexOf('function zip(buf){'),end=source.indexOf('function group(',start);
const unzipOffice=new Function('unzipSync','Unzip','UnzipInflate',source.slice(start,end)+'\nreturn zip;')(unzipSync,Unzip,UnzipInflate);
test('Office streaming member admission preserves actual bytes, rejects path and declared length mismatch',()=>{
 const text='實際原始來源'.repeat(10000),data=zipSync({'word/document.xml':strToU8(text),'word/media/image.bin':new Uint8Array([1,2,3])});
 const result=unzipOffice(data);assert.equal(strFromU8(result['word/document.xml']),text);assert.deepEqual(result['word/media/image.bin'],new Uint8Array([1,2,3]));
 assert.throws(()=>unzipOffice(zipSync({'../outside.xml':strToU8('x')})),/異常路徑/);
 const bad=data.slice(),v=new DataView(bad.buffer,bad.byteOffset,bad.byteLength);for(let i=0;i<bad.length-46;i++){if(v.getUint32(i,true)===0x02014b50){v.setUint32(i+24,v.getUint32(i+24,true)-1,true);break;}}assert.throws(()=>unzipOffice(bad),/長度|invalid/u);
});
test('large declared Office admission is not rejected by the former 160MiB product budget; actual allocation remains separate',()=>{
 let seen=false;const fakeUnzip=(_input,{filter})=>{assert.equal(filter({name:'word/media/huge.bin',originalSize:161*1024*1024,size:161*1024*1024,compression:0}),false);seen=true;};
 // Stop before any data allocation; this is metadata admission only, not
 // an actual large Office document. The real valid small ZIP test above
 // validates the same stream implementation and actual length checks.
 class Stop{constructor(){throw Error('metadata checked; no allocation');}}
 const check=new Function('unzipSync','Unzip','UnzipInflate',source.slice(start,end)+'\nreturn zip;')(fakeUnzip,Stop,UnzipInflate);
 assert.throws(()=>check(new Uint8Array([0])),/metadata checked/);assert.equal(seen,true);
});

test('Office source extraction fingerprint covers the live ZIP implementation without relying on a capacity literal',async()=>{
 const {readFile}=await import('node:fs/promises'),build=await readFile(new URL('../build.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const name=build.match(/const officeStart=layout\.indexOf\('([^']+)'\)/u)?.[1];assert.equal(name,'function zip(buf){');
 const start=layout.indexOf(name),preview=layout.indexOf('  const preview=createOfficeOriginalLayoutPreview(',start),ppt=layout.indexOf('function presentation(buffer)',preview),pptPreview=layout.indexOf(' const preview=createOfficeOriginalLayoutPreview(',ppt),native=layout.indexOf('async function pdf(buffer,');
 assert.ok(start>=0&&preview>start&&ppt>preview&&pptPreview>ppt&&native>pptPreview);
 assert.match(layout.slice(start,preview),/unzipSync\(input/u);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {publicTrailingUrlRows} from '../src/public-trailing-url-host-intent.mjs';
import {readOrdinaryCurrentUrlArchive,acceptCurrentUrlPair,verifyOrdinaryUrlMountedFrame,verifyRetiredOrdinaryUrlPhotoArchive} from './public-url-current-archive-proof.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const cases=['91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4','288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3'];
for(const edition of cases)test('exact current archive admits only genuine ordinary source-bound URL '+edition.slice(0,8),async()=>{
 const pack=packs.find(p=>p.rawSHA===edition),args={sha:edition,bytes:pack.rawBytes,pages:pack.pages,ordinary:true},archive=await readOrdinaryCurrentUrlArchive(args);
 assert.ok(archive);const r=publicTrailingUrlRows(edition)[0],{f}=archive,source=archive.body.lines[r.rowIndex],target=archive.body.result[r.rowIndex];
 assert.equal(H(source),r.sourceSHA);assert.notEqual(H(target),r.targetSHA,'old canonical target check rejects actual source-bound natural reading');
 const pair={archive,edition,row:r,source,target,ordinary:true};
 assert.equal(acceptCurrentUrlPair(pair),true);
 for(const altered of [{edition:'0'.repeat(64)},{source:source+'x'},{target:target.replace('/flash/','/wrong/')},{target:target.slice(target.indexOf('http'))},{target:target+'文字'}])assert.equal(acceptCurrentUrlPair({...pair,...altered}),false);
 assert.equal(acceptCurrentUrlPair({...pair,ordinary:false}),true,'reading is not native export authority');
 await assert.rejects(verifyOrdinaryUrlMountedFrame({...archive},{before:Buffer.from(f.before).toString('base64'),after:Buffer.from(f.after).toString('base64')}),'a copied archive still cannot authorize physical reuse');
 assert.equal(acceptCurrentUrlPair({...pair,ordinary:false,target:'Foamtec '+target}),false);
 assert.equal(await readOrdinaryCurrentUrlArchive({...args,ordinary:false}),null);
 assert.equal(await readOrdinaryCurrentUrlArchive({...args,bytes:args.bytes+1}),null);
 const proof=await verifyOrdinaryUrlMountedFrame(archive,{before:Buffer.from(f.before).toString('base64'),after:Buffer.from(f.after).toString('base64')});
 assert.equal(proof.rows,f.rows.length);assert.ok(proof.protectedRows>0);
});
test('Fo32 current authored groups relocate Step 3; exact archive proof does not use its old ordinal',async()=>{
 const p=packs.find(x=>x.id==='foamtec-32'),a=await readOrdinaryCurrentUrlArchive({sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages,ordinary:true});assert.ok(a);const known=publicTrailingUrlRows(p.rawSHA);assert.equal(known[1].rowIndex,13);assert.equal(a.body.lines[9],'Step 3:');assert.equal(a.body.result[9],'步驟 3：');assert.ok(a.f.bodyRows.some(r=>r.rowId===9&&r.source==='Step 3:'&&r.translation==='步驟 3：'));
 const actual={before:Buffer.from(a.f.before).toString('base64'),after:Buffer.from(a.f.after).toString('base64')};const proof=await verifyOrdinaryUrlMountedFrame(a,actual);assert.equal(proof.rows,a.f.rows.length);assert.equal(proof.protectedRows,1);
});
test('eight actual current archive photo schema variants independently preserve every original source owner',async()=>{
 for(const [id,count]of [['foamtec-35',5],['foamtec-34',2],['foamtec-26',2],['foamtec-22',2],['foamtec-23',4],['foamtec-33',7],['foamtec-31',2],['tel-unity-drm',5]]){
  const p=packs.find(x=>x.id===id),a=await readOrdinaryCurrentUrlArchive({sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages,ordinary:true});assert.ok(a,id);const f=a.f,actual={before:Buffer.from(f.before).toString('base64'),after:Buffer.from(f.after).toString('base64')};
  const proof=await verifyOrdinaryUrlMountedFrame(a,actual);assert.equal(proof.rows,f.rows.length);assert.equal(proof.protectedRows,count,id);
  await assert.rejects(verifyOrdinaryUrlMountedFrame(a,{...actual,after:actual.before}),id+' rejects replaced translation frame');
 }
});

test('ninth exact Fo27 archive still proves all three original source photos but retired authored markup cannot mount or Save',async()=>{
 const p=packs.find(x=>x.id==='foamtec-27'),args={sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages,ordinary:true};
 await assert.rejects(readOrdinaryCurrentUrlArchive(args),/current URL archive page missing/);
 const old=await verifyRetiredOrdinaryUrlPhotoArchive(args);
 assert.deepEqual(old,{protectedRows:3,sourceOnly:true,retired:true,currentMount:false,saveAuthority:false});
 assert.equal(await verifyRetiredOrdinaryUrlPhotoArchive({...args,bytes:args.bytes+1}),null);
 await assert.rejects(verifyOrdinaryUrlMountedFrame(old,{before:'',after:''}),'historical photo result has no mounted receipt');
});

test('current URL Save checks actual output route and cannot substitute failed visual/native proof',async()=>{
 const {PDFDocument}=await import('pdf-lib'),{verifyCurrentUrlSavedOutput,verifyNativeUrlPhotoRasters}=await import('./public-url-current-archive-proof.mjs');
 const p=packs.find(x=>x.id==='foamtec-26'),a=await readOrdinaryCurrentUrlArchive({sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages,ordinary:false,authenticatedSop:true});
 const input=async(title,subject)=>{const d=await PDFDocument.create();for(let i=0;i<p.pages;i++)d.addPage([612,792]);if(title)d.setTitle(title);if(subject)d.setSubject(subject);return d.save();};
 const visual=await input('繁中視覺草稿','非原生 PDF'),native=await input('native','native'),partial=await input('繁中視覺草稿','native');let nativeCalls=0;
 // Actual empty generated PDF is not either verified route. This only
 // tests the route selector; the strict visual proof must reject forgery.
 const rejectNative=async()=>{nativeCalls++;throw Error('native missing source evidence');};
 await assert.rejects(verifyCurrentUrlSavedOutput(a,visual,{verifyNative:rejectNative}),'forged visual markers cannot authorize painted output');
 assert.equal(nativeCalls,0);
 await assert.rejects(verifyCurrentUrlSavedOutput(a,native,{verifyNative:rejectNative}),/native missing source evidence/);assert.equal(nativeCalls,1);
 await assert.rejects(verifyCurrentUrlSavedOutput(a,partial,{verifyNative:rejectNative}));assert.equal(nativeCalls,1);
 await assert.rejects(verifyCurrentUrlSavedOutput(a,new Uint8Array(4),{verifyNative:rejectNative}));assert.equal(nativeCalls,1);
 await assert.rejects(verifyCurrentUrlSavedOutput({...a},native,{verifyNative:rejectNative}));assert.equal(nativeCalls,1);
 const {pngPixels}=await import('./oxs-current-archive-proof.mjs'),{f}=a,rgba=await pngPixels(f.before,f.width,f.height),rgb=Buffer.alloc(f.width*f.height*3);
 for(let i=0,j=0;i<rgba.length;i+=4,j+=3){rgb[j]=rgba[i];rgb[j+1]=rgba[i+1];rgb[j+2]=rgba[i+2];}
 const before={w:f.width,h:f.height,pixels:rgb},after={...before,pixels:Buffer.from(rgb)};
 assert.equal(verifyNativeUrlPhotoRasters(a,before,after),2,'exact Fo26 source photo owners only');
 after.pixels.fill(0);
 assert.throws(()=>verifyNativeUrlPhotoRasters(a,before,after),/protected native URL source photo changed/);
 assert.throws(()=>verifyNativeUrlPhotoRasters(a,before,{...before,w:before.w+1}));
 assert.throws(()=>verifyNativeUrlPhotoRasters({...a},before,before));
});

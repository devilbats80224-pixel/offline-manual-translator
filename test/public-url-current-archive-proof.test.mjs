import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {publicTrailingUrlRows} from '../src/public-trailing-url-host-intent.mjs';
import {readOrdinaryCurrentUrlArchive,acceptCurrentUrlPair,verifyOrdinaryUrlMountedFrame} from './public-url-current-archive-proof.mjs';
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
test('nine actual current archive photo schema variants independently preserve every original source owner',async()=>{
 for(const [id,count]of [['foamtec-27',3],['foamtec-35',5],['foamtec-34',2],['foamtec-26',2],['foamtec-22',2],['foamtec-23',4],['foamtec-33',7],['foamtec-31',2],['tel-unity-drm',5]]){
  const p=packs.find(x=>x.id===id),a=await readOrdinaryCurrentUrlArchive({sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages,ordinary:true});assert.ok(a,id);const f=a.f,actual={before:Buffer.from(f.before).toString('base64'),after:Buffer.from(f.after).toString('base64')};
  const proof=await verifyOrdinaryUrlMountedFrame(a,actual);assert.equal(proof.rows,f.rows.length);assert.equal(proof.protectedRows,count,id);
  await assert.rejects(verifyOrdinaryUrlMountedFrame(a,{...actual,after:actual.before}),id+' rejects replaced translation frame');
 }
});

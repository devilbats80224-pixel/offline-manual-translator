import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {publicReviewedNativeGroupPages,publicReconstructedBodyPages} from '../src/public-reconstructed-body-reading.mjs';
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
test('lazy native graph must never seal against detached archived skeleton references; final actual graph seals all exact existing tokens including first',()=>{
 const a=layout.indexOf('function sealCurrentReconstructedDocument('),b=layout.indexOf('let recognizePublic=',a);assert.ok(a>=0&&b>a);
 const run=new Function(`${layout.slice(a,b)}
 const lazySkeleton={},sections=[{p:1},{p:2}],hydratedNativePages=new Set([1]),reconstructedBodyProofs=new Map([[1,{token:'selected'}]]),seals=[];
 const sealPublicReconstructedBodyDocument=(t,s)=>seals.push([t,...s]);
 const old=sections[1];sealCurrentReconstructedDocument();assertEmpty();sections[1]={p:2};hydratedNativePages.add(2);reconstructedBodyProofs.set(2,{token:'later'});sealCurrentReconstructedDocument();
 function assertEmpty(){if(seals.length)throw Error('premature primary graph');}
 return {seals,old,actual:sections[1]};`);
 const r=run();assert.deepEqual(r.seals.map(x=>x[0]),['selected','later']);assert.ok(r.seals.every(x=>x[2]===r.actual&&x[2]!==r.old));
 assert.match(layout,/try\{\s*sealCurrentReconstructedDocument\(\);\s*if\(!allowOcr/u);
 assert.match(layout,/bindSplitClipNativePage\(token,result,inventoryEdition\);\}\s*sealCurrentReconstructedDocument\(\);/u);
});
test('actual exact installed primary catalogue includes source-only reconstruction even without complete-native-group pages',()=>{
 const r=app.match(/const installedGroupEdition=([^;]+);/u)?.[1];assert.ok(r);const need=new Function('doc','prior','publicReviewedNativeGroupPages','publicReconstructedBodyPages','retainedInstalledBodySource','return '+r);
 const catalogue=publicReconstructedBodyPages.find(p=>p.edition==='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf');assert.ok(catalogue);assert.ok(!publicReviewedNativeGroupPages.some(p=>p.edition===catalogue.edition));
 const get=(fileDigest,sourceMatches)=>need({fileDigest,sections:[{units:[{orig:'actual'}]}]},null,publicReviewedNativeGroupPages,publicReconstructedBodyPages,()=>sourceMatches);
 assert.equal(get(catalogue.edition,true),true);assert.equal(get(catalogue.edition,false),false);assert.equal(get('0'.repeat(64),true),false);
});

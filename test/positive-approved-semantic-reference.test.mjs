import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash}from'node:crypto';
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import {readPositiveApprovedSense}from'../src/reviewed-accepted-page-associations.mjs';import {renderText,parseGlossary}from'../src/core.mjs';import {defaultTerms}from'../src/glossary.mjs';
const terms=()=>parseGlossary(defaultTerms('fab')),src='Using proper procedures and safety guidelines remove AMAT DPS® Chamber from ETCH tool and stage for proper wet clean',target='依正確程序及安全規範，從蝕刻機台拆下 AMAT DPS® 腔室，妥善備置以進行濕式清潔。';
test('exact positive reference index binds current accepted pair order; no duplicated translation or negative candidates',async()=>{
 const raw=await readFile(new URL('../src/reviewed-accepted-page-associations.json',import.meta.url));
 assert.equal(positive.associationFileSHA,createHash('sha256').update(raw).digest('hex'));assert.equal(positive.associationLedgerSHA,pack.ledgerSHA);
 const bit=Buffer.from(positive.eligibleBits,'base64');assert.equal(Array.from(bit).reduce((n,v)=>n+v.toString(2).replace(/0/gu,'').length,0),3740);
 assert.equal(Object.keys(positive.canonicalRefs).length,3519);assert.equal(positive.scopeRequired.length,124);assert.ok(Object.values(positive.canonicalRefs).every(i=>Number.isSafeInteger(i)&&i<pack.pairs.length&&(bit[i>>3]&(1<<(i%8)))));
 assert.equal(positive.paintAuthority,false);assert.equal(positive.saveAuthority,false);assert.equal(positive.automaticStore,false);assert.ok(!JSON.stringify(positive).includes(target));
});
test('known positive semantic source goes directly to correct reading before model; unapproved context does not fabricate',async()=>{
 const p=readPositiveApprovedSense(src);assert.equal(p.translation,target);assert.equal(p.candidateCount,1);assert.equal(p.saveAuthority,false);
 let calls=0;const noModel=()=>{calls++;throw Error('must not infer');};
 const result=await renderText(src,terms(),noModel,{maintenanceContext:true});assert.equal(result.text,target);assert.equal(result.positiveApprovedSense,'unique-approved-technical-sense');assert.equal(result.verifiedProcedure,false);assert.equal(calls,0);
 for(const s of ['PLASMA','Plasma','plasma','Wafer']){const p=readPositiveApprovedSense(s);assert.equal(p.translation,s.toLowerCase()==='wafer'?'晶圓':'電漿');assert.equal(p.candidateCount,1);const d=await renderText(s,terms(),noModel,{maintenanceContext:true});assert.equal(d.text,p.translation);}
 assert.equal(calls,0);assert.equal(readPositiveApprovedSense('invented unknown source xqzvc'),null);assert.equal(readPositiveApprovedSense('Target').status,'approved-scope-required');
});
test('local edited terminology is not silently overwritten by installed positive source; existing exact profile meaning stays available',async()=>{
 const t=terms();t.set('wet clean','濕洗');Object.defineProperty(t,'userKeys',{value:new Set(['wet clean'])});let calls=0;
 let current;try{current=await renderText(src,t,()=>{calls++;throw Error('model unavailable');},{maintenanceContext:true});}catch{}
 assert.ok(calls>0||current?.text.includes('濕洗'));assert.notEqual(current?.positiveApprovedSense,'unique-approved-technical-sense');
 assert.equal((await renderText('Target',terms(),()=>{throw Error('no inference');},{maintenanceContext:true})).text,'靶材');
 assert.equal((await renderText('Target',parseGlossary(defaultTerms('litho')),()=>{throw Error('no inference');},{maintenanceContext:true})).text,'標靶');
});

import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash}from'node:crypto';
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import {readPositiveApprovedSense}from'../src/reviewed-accepted-page-associations.mjs';import {renderText,parseGlossary}from'../src/core.mjs';import {defaultTerms}from'../src/glossary.mjs';
const terms=()=>parseGlossary(defaultTerms('fab')),src='Using proper procedures and safety guidelines remove AMAT DPS® Chamber from ETCH tool and stage for proper wet clean',target='依正確程序及安全規範，從蝕刻機台拆下 AMAT DPS® 腔室，妥善備置以進行濕式清潔。';
test('exact positive reference index binds current accepted pair order; no duplicated translation or negative candidates',async()=>{
 const raw=await readFile(new URL('../src/reviewed-accepted-page-associations.json',import.meta.url));
 assert.equal(positive.associationFileSHA,createHash('sha256').update(raw).digest('hex'));assert.equal(positive.associationLedgerSHA,pack.ledgerSHA);
 const bit=Buffer.from(positive.eligibleBits,'base64');assert.equal(Array.from(bit).reduce((n,v)=>n+v.toString(2).replace(/0/gu,'').length,0),3755);
 assert.equal(Object.keys(positive.canonicalRefs).length,3532);assert.equal(positive.scopeRequired.length,124);assert.equal(positive.pairCount,3802);assert.equal(positive.canonicalCountAudit,4566);assert.ok(Object.values(positive.canonicalRefs).every(i=>Number.isSafeInteger(i)&&i<pack.pairs.length&&(bit[i>>3]&(1<<(i%8)))));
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
import {build} from 'esbuild';import {runInNewContext} from 'node:vm';import {coreDraftCataloguePlugin} from '../scripts/core-draft-catalog-pack.mjs';
test('actual packaged approved data is lossless and inflates only on first access',async()=>{
 const output=await build({stdin:{contents:"import a from './reviewed-accepted-page-associations.json';import b from './positive-approved-semantic-reference-index.json';globalThis.approved={a,b};",resolveDir:process.cwd()+'/src'},bundle:true,write:false,platform:'browser',format:'iife',plugins:[coreDraftCataloguePlugin()]});
 const decoded=[];const vm={atob:s=>{decoded.push(s.length);return atob(s);},TextDecoder,TextEncoder};
 runInNewContext('Object.defineProperty(Uint8Array,"fromBase64",{value:undefined,configurable:true});\n'+output.outputFiles[0].text,vm);
 assert.equal(decoded.length,0,'no approved data decoded on module startup');const {a,b}=vm.approved;
 assert.equal(a.ledgerSHA,pack.ledgerSHA);assert.equal(decoded.length,1);assert.equal(a.pairs.length,pack.pairs.length);assert.equal(decoded.length,1);assert.equal(JSON.stringify(a.pairs),JSON.stringify(pack.pairs));
 assert.equal(b.associationFileSHA,positive.associationFileSHA);assert.equal(decoded.length,2);assert.equal(JSON.stringify(b.canonicalRefs),JSON.stringify(positive.canonicalRefs));assert.equal(decoded.length,2);
});
import manuals from '../src/public-draft-result-pack.json' with {type:'json'};import klaHistory from '../src/current-kla-cursor-725-semantic-revision.json' with {type:'json'};import cornellHistory from '../src/current-cornell-mask-history-semantic-revision.json' with {type:'json'};
test('final corrected full phrases are the only positive source candidates, old fragments are audit-only',async()=>{
 const noModel=()=>{throw Error('known corrected full phrase must not infer');};const utah=manuals.find(x=>x.id==='kla-tencor-utah'),az=manuals.find(x=>x.id==='kla-arizona-p15'),corp=manuals.find(x=>x.id==='asml-cornell-stepper-training');const st=utah.body[3].lines.slice(17,19).join(' '),target='7.2.5 進行平均量測時，可將每條游標線拆分為兩條，分別量測每組兩條游標線之間的平均高度。';
 assert.equal(readPositiveApprovedSense(st).translation,target);for(const [d,page] of [[utah,4],[az,5]]){assert.equal(readPositiveApprovedSense(st,{edition:d.rawSHA,page,kind:'body-group'}).translation,target);for(const source of d.body[page-1].lines.slice(17,19))assert.equal(readPositiveApprovedSense(source),null);}
 assert.equal((await renderText(st,parseGlossary(defaultTerms('litho')),noModel,{maintenanceContext:true})).text,target);
 const source=corp.body[0].lines[7]+' '+corp.body[1].lines[0],p=readPositiveApprovedSense(source);assert.equal(p.candidateCount,1);assert.match(p.translation,/由雷射干涉儀控制的可程式化光罩製作曝光系統，起初使用主光罩/u);assert.doesNotMatch(p.translation,/控制系統用於製作光罩的曝光系統/u);assert.equal(readPositiveApprovedSense(source,{edition:corp.rawSHA,page:1,kind:'body-group'}).translation,p.translation);assert.equal(readPositiveApprovedSense(corp.body[1].lines[0]),null);
 for(const h of [klaHistory,cornellHistory])for(const r of h.retiredPairs)assert.ok(!pack.pairs.some(p=>p.sourceSHA===r.sourceSHA&&p.targetSHA===r.targetSHA));
 assert.equal(readPositiveApprovedSense('Man Load').status,'approved-scope-required');assert.equal(readPositiveApprovedSense('Man Load',{edition:utah.rawSHA,page:5,kind:'body'}).translation,'手動裝卸');assert.equal(readPositiveApprovedSense('Man Load',{edition:az.rawSHA,page:6,kind:'body'}).translation,'手動裝載');
});

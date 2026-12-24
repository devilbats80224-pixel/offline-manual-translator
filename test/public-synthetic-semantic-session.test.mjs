import assert from 'node:assert/strict';import {test} from 'node:test';import {build} from 'esbuild';import {readFileSync} from 'node:fs';import {registerHooks} from 'node:module';
import {bytes,edition,examples,config} from './public-synthetic-semantic-fixture.mjs';
import {publicSyntheticEnabled,createPublicSyntheticBinding} from '../src/public-synthetic-semantic-session.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';import {parseGlossary} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';
const hook=registerHooks({load(url,ctx,next){if(!url.endsWith('.wasm'))return next(url,ctx);return {format:'module',source:'export default Uint8Array.from(atob('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+'),c=>c.charCodeAt(0))',shortCircuit:true};}});const {openLayout}=await import('../src/layout.mjs');hook.deregister();
const p=await build({entryPoints:['src/public-synthetic-semantic-session.mjs'],bundle:true,write:false,platform:'node',format:'esm',plugins:[{name:'actual-invented-fixture-config',setup(b){b.onResolve({filter:/^\.\/public-synthetic-semantic-config\.mjs$/},()=>({path:'synthetic-fixed-config',namespace:'public-fixture'}));b.onLoad({filter:/^synthetic-fixed-config$/,namespace:'public-fixture'},()=>({contents:'export const publicSyntheticSemanticConfig=Object.freeze('+JSON.stringify(config)+');',loader:'js'}));}}]});
const synthetic=await import('data:text/javascript;base64,'+Buffer.from(p.outputFiles[0].contents).toString('base64'));
const profile=config.scope.startsWith('fab:')?'fab':'litho';
function actualTerms(){const defaults=parseGlossary(defaultTerms(profile)),r=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:new Map(),reviewed:new Map(),reviewedAuthoritative:false});Object.defineProperty(r.terms,Symbol('document-scoped-terms'),{value:r});return r.terms;}
test('normal public config cannot grant synthetic fixture even at loopback; exact test package actual native source does',async()=>{
 const oldLocation=globalThis.location;globalThis.location={protocol:'http:',hostname:'127.0.0.1',port:'12345'};
 const file=new File([bytes],'invented.pdf',{type:'application/pdf'}),doc=await openLayout(file,undefined,{identify:true});let scope=config.scope,glossary=defaultTerms(profile),terms=actualTerms(),manual=true;const job={doc,file};
 const args={job,docCurrent:()=>doc,scopeCurrent:()=>scope,glossaryCurrent:()=>glossary,termsCurrent:()=>terms,manualCurrent:()=>manual};
 try{
  assert.equal(publicSyntheticEnabled(),false);assert.equal(await createPublicSyntheticBinding(args),null);assert.equal(synthetic.publicSyntheticEnabled(),true);
  const token=await synthetic.createPublicSyntheticBinding(args);assert(token);const proof=synthetic.publicSyntheticProof(token);assert.equal(proof.edition,edition);assert.equal(proof.batchSHA,config.batchSHA);assert.deepEqual(synthetic.publicSyntheticRows(token,doc.sections[0]).map(x=>[x.source,x.target]),examples);
  const original=terms.userKeys;original.add('invented late term');assert.equal(synthetic.publicSyntheticCurrent(token),false);original.delete('invented late term');
  const next=await synthetic.createPublicSyntheticBinding(args);assert(next);scope='litho:document-'+edition;assert.equal(synthetic.publicSyntheticCurrent(next),false);scope=config.scope;
  const third=await synthetic.createPublicSyntheticBinding(args);assert(third);manual=false;assert.equal(synthetic.publicSyntheticCurrent(third),false);manual=true;
  const stale=await synthetic.createPublicSyntheticBinding(args);assert(stale);const u=doc.sections[0].units[0],prior=u.orig;u.orig+=' changed';assert.equal(synthetic.publicSyntheticCurrent(stale),false);u.orig=prior;
  const deferred=new File([bytes],'deferred.pdf',{type:'application/pdf'}),real=await deferred.arrayBuffer(),foreign=new File(['foreign'],'foreign.pdf',{type:'application/pdf'});let release;
  Object.defineProperty(deferred,'arrayBuffer',{value:()=>new Promise(ok=>{release=ok;})});job.file=deferred;const pending=synthetic.createPublicSyntheticBinding(args);assert.equal(typeof release,'function');job.file=foreign;release(real);assert.equal(await pending,null);job.file=file;
  const boxes=doc.sections[0].units[0].boxes,oldBox=boxes[0];let getters=0;Object.defineProperty(boxes,0,{configurable:true,enumerable:true,get(){getters++;return oldBox;}});assert.equal(await synthetic.createPublicSyntheticBinding(args),null);assert.equal(getters,0);Object.defineProperty(boxes,0,{configurable:true,enumerable:true,writable:true,value:oldBox});
  const f=await synthetic.createPublicSyntheticBinding({...args,job:{doc,file:new File(['foreign'],'invented.pdf',{type:'application/pdf'})}});assert.equal(f,null);
 }finally{await doc.closeComparison();if(oldLocation===undefined)delete globalThis.location;else globalThis.location=oldLocation;}
});


test('actual app child drag/drop handlers cannot introduce a second File; normal public handler unchanged',()=>{
 const code=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),start=code.indexOf("$('drop').addEventListener('dragover'"),end=code.indexOf('async function translateJobs',start);assert(start>=0&&end>start);
 const body=code.slice(start,end);
 for(const child of [false,true]){
  const handlers={},drop={dataset:{},addEventListener:(k,v)=>{handlers[k]=v;}};let intake=0,prevent=0;
  new Function('$','syntheticPublicChild','loading','addFiles',body)(()=>drop,child,false,()=>{intake++;});
  const e={preventDefault:()=>{prevent++;},dataTransfer:{files:[{}]}};handlers.dragover(e);assert.equal(drop.dataset.over==='true',!child);handlers.drop(e);assert.equal(intake,child?0:1);assert.equal(prevent,2);
 }
});

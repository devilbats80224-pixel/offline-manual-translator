import {deferAutomaticProtectedNativePreview} from '../src/pdf-preview-scope.mjs';
import {isAutomaticRetainedArchivePreview} from '../src/partial-archive-preparation-budget.mjs';
import {retainedPreviewFirst,initialPdfPreviewPage} from '../src/ordinary-retained-preview-plan.mjs';
import assert from 'node:assert/strict';import {test} from 'node:test';import {MessageChannel} from 'node:worker_threads';import {once} from 'node:events';import {build} from 'esbuild';import {readFileSync} from 'node:fs';import {registerHooks} from 'node:module';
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
  const handlers={},drop={dataset:{},addEventListener:(k,v)=>{handlers[k]=v;}};let intake=0,prevent=0,protection=0;
  new Function('$','syntheticPublicChild','loading','addFiles','requestStorageProtection',body)(()=>drop,child,false,()=>{intake++;},()=>{protection++;});
  const e={preventDefault:()=>{prevent++;},dataTransfer:{files:[{}]}};handlers.dragover(e);assert.equal(drop.dataset.over==='true',!child);handlers.drop(e);assert.equal(intake,child?0:1);assert.equal(protection,child?0:1);assert.equal(prevent,2);
 }
});

// Actual MessageChannel structured clone retains different property insertion
// orders across the two peers. The old raw JSON equality rejected a valid
// focus request before the child native proof; semantic identity must not.
test('paired request order is canonical after exact own-data identity checks',async()=>{
 const nonce='1'.repeat(32),id='2'.repeat(32),proof={sourceSHA:'3'.repeat(64)};
 for(const mode of ['page-focus','full']){
  const parent={edition,nonce,id,mode,page:1},child={edition,nonce,id,page:1,mode};
  const {port1,port2}=new MessageChannel();
  try{
   const delivery=once(port1,'message');port2.postMessage(parent);const [received]=await delivery;
   assert.notEqual(JSON.stringify(received),JSON.stringify(child),'pre-fix equality rejected this actual valid transferred message');
   assert.equal(synthetic.samePublicSyntheticRequest(received,child),true);
   assert.equal(await synthetic.publicSyntheticIntentDigest(received,proof),await synthetic.publicSyntheticIntentDigest(child,proof));
   for(const changed of [{...received,id:'4'.repeat(32)},{...received,nonce:'5'.repeat(32)},{...received,mode:mode==='full'?'page-focus':'full'}]){
    assert.equal(synthetic.samePublicSyntheticRequest(changed,child),false);
    assert.notEqual(await synthetic.publicSyntheticIntentDigest(changed,proof),await synthetic.publicSyntheticIntentDigest(child,proof));
   }
   for(const malformed of [{...received,page:2},{...received,edition:'0'.repeat(64)},{...received,id:'bad'},{...received,extra:true}]){
    assert.equal(synthetic.samePublicSyntheticRequest(malformed,child),false);assert.equal(synthetic.publicSyntheticIntentDigest(malformed,proof),null);
   }
   let reads=0;const accessor={...received};Object.defineProperty(accessor,'page',{enumerable:true,get(){reads++;return 1;}});
   assert.equal(synthetic.samePublicSyntheticRequest(accessor,child),false);assert.equal(synthetic.publicSyntheticIntentDigest(accessor,proof),null);assert.equal(reads,0);
  }finally{port1.close();port2.close();}
 }
 const source=readFileSync(new URL('../src/public-synthetic-semantic-session.mjs',import.meta.url),'utf8');
 assert.match(source,/const request=requestOf\(event\.data\.nonce,random\(\),mode,1\)/u);
 assert.match(source,/const request=requestOf\(nonce,d\.id,mode,d\.page\)/u);
 assert.match(source,/samePublicSyntheticRequest\(m\.request,request\)&&sig\(m\.intent\)/u);
 assert.equal([...source.matchAll(/await publicSyntheticIntentDigest\(request,proof\)/gu)].length,2);
});

// Exercise the actual app function, not a second imitation of preview state.
// The old auto-preview bound compareJob before the parent ACK, then the
// independently guarded render abandoned it, leaving later clicks stranded.
test('actual synthetic preview handler has no pre-ACK side effects and renders after parent activation',()=>{
 const src=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),a=src.indexOf('function openPdfPreview(j'),b=src.indexOf("$('pdf-compare-open').onclick",a);assert(a>=0&&b>a);
 const body=src.slice(a,b),run=new Function('syntheticPublic','Option','retainedPreviewFirst','initialPdfPreviewPage','isAutomaticRetainedArchivePreview','deferAutomaticProtectedNativePreview',`
 let live=false,complete=true,rendered=0,promoted=0,compareJob=null,loading=false;const fullSopOffline=false;
 const current={doc:{sections:[{}]}},nodes={'pdf-compare':{hidden:true},'pdf-compare-range':{},'pdf-compare-page':{replaceChildren(){}},'pdf-compare-stage':{dataset:{ready:'true'}}};
 const $=id=>nodes[id],previewReadyCount=()=>1,applySplit=()=>{},syncPdfPreviewOptions=()=>{},promotePdfPreview=()=>promoted++,renderComparisonPage=()=>rendered++;
 const previewPageWaitingForImages=()=>false,finished=()=>complete,syntheticFixtureCurrent=()=>live,document={querySelectorAll:()=>[]};
 ${body}
 const snapshot=()=>({opened:!nodes['pdf-compare'].hidden,bound:compareJob===current,rendered,promoted,everOpened:!!current.previewWasOpened});
 openPdfPreview(current,{automatic:true});const before=snapshot();
 live=true;complete=false;openPdfPreview(current);const incomplete=snapshot();
 complete=true;openPdfPreview(current);return [before,incomplete,snapshot()];`);
 const closed={opened:false,bound:false,rendered:0,promoted:0,everOpened:false},opened={opened:true,bound:true,rendered:1,promoted:0,everOpened:true};
 assert.deepEqual(run(true,class{},retainedPreviewFirst,initialPdfPreviewPage,isAutomaticRetainedArchivePreview,deferAutomaticProtectedNativePreview),[closed,closed,opened]);
 assert.deepEqual(run(false,class{},retainedPreviewFirst,initialPdfPreviewPage,isAutomaticRetainedArchivePreview,deferAutomaticProtectedNativePreview),[opened,{...opened,promoted:1},{...opened,promoted:2}],'ordinary page retains completed frame and explicit open protects pending same-page work');
});

test('actual user document-tab click keeps automatic split presentation but synchronously promotes same-page Preview',()=>{
 const src=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),a=src.indexOf('function openPdfPreview(j'),b=src.indexOf("$('pdf-compare-open').onclick",a);assert(a>=0&&b>a);
 const tab=src.match(/b\.addEventListener\('click',\(\)=>\{current=j;redraw\(\);openPdfPreview\(j,\{[^}]+\}\);\}\);/u)?.[0];assert.ok(tab);
 const run=new Function('Option',`${src.slice(a,b)}
 const j={doc:{sections:[{}]}},nodes={'pdf-compare':{hidden:false},'pdf-compare-range':{},'pdf-compare-page':{value:'1'},'pdf-compare-stage':{dataset:{ready:'false'}}};
 let current=j,compareJob=j,loading=false,click;const calls=[],syntheticPublic=false,$=id=>nodes[id],previewReadyCount=()=>1,applySplit=()=>{},redraw=()=>{},promotePdfPreview=(job,p)=>calls.push(['promote',job===j,p]),renderComparisonPage=x=>calls.push(['render',x]),b={addEventListener(_e,fn){click=fn;}};
 ${tab} click();return {calls,range:nodes['pdf-compare-range'].value};`);
 assert.deepEqual(run(class{}),{calls:[['promote',true,1],['render',{preserveVisible:true,explicitSelection:true}]],range:'0'});
});

test('actual focused document dispatcher returns the exact current page entry rather than dropping it before SOP bitmap rendering',async()=>{
 const src=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),a=src.indexOf('    if(multi)await runDocumentWork(pending,'),b=src.indexOf('    if(one&&pending.some',a);assert.ok(a>=0&&b>a);
 const run=new Function('focusPage','multi','pending','processDocument','after','return (async()=>{'+src.slice(a,b)+'after();})()');
 const entry=Object.freeze({semanticOnly:[true,true],result:['甲','乙']}),job={file:'exact'},calls=[];
 const focused=await run(1,false,[job],async j=>{calls.push(j);return entry;},()=>calls.push('ordinary-tail'));
 assert.equal(focused,entry);assert.deepEqual(calls,[job]);
 calls.length=0;assert.equal(await run(0,false,[job],async j=>{calls.push(j);return entry;},()=>calls.push('ordinary-tail')),undefined);assert.deepEqual(calls,[job,'ordinary-tail']);
});

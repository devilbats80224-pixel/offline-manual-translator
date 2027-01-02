import test from 'node:test';
import assert from 'node:assert/strict';
import {decodeModelAssetTransfer} from '../src/portable-private-model.mjs';
import {prepareMarianPrimaryInputs,prepareMarianTraditionalInputs,translateMarianPrimary,translateMarianTraditional,estimateMarianDecoderBudget} from '../src/engine-wasm-core.mjs';
const tensor=ids=>({dims:[1,ids.length],data:BigInt64Array.from(ids.map(BigInt))});
function modelFixture(){
 const requests=[],generated=[],decoded=[];
 const nativeSourceEncoder={vocabSize:65001,encode:text=>{requests.push({text});const body=text.trimStart().replace(/^>>cmn_Hant<<\s*/u,'');return [...(text.trimStart().startsWith('>>cmn_Hant<<')?[21]:[]),...Array.from(body).map(()=>17),0];}};
 const tokenizer=Object.assign(()=>{throw Error('approximate JS source tokenizer must never be called');},{model_max_length:512,batch_decode:(ids,opts)=>{decoded.push({ids,opts});return ['检查腔室。'];}});
 const runner={tokenizer,nativeSourceEncoder,model:{generate:async options=>{generated.push(options);return tensor([65000,31,32,0]);}}};

 return {runner,tokenizer,nativeSourceEncoder,requests,generated,decoded};
}
test('one explicit target control, unchanged source transport/markers, nontruncating 512 token budget',()=>{
 const f=modelFixture(),p=prepareMarianTraditionalInputs(f.tokenizer,'PRESSURE QZXMN004 CDXZQ LOAD',f.nativeSourceEncoder);
 assert.equal(f.requests[0].text,'>>cmn_Hant<< PRESSURE QZXMN004 CDXZQ LOAD');
 assert.equal(p.inputs.input_ids.data[0],21n);assert.equal(p.tokenCount,p.inputs.input_ids.data.length);
 prepareMarianTraditionalInputs(f.tokenizer,'>>cmn_Hant<< Inspect.',f.nativeSourceEncoder);assert.equal(f.requests.at(-1).text,'>>cmn_Hant<< Inspect.');
 for(const s of ['>>cmn_Hans<< Inspect.','>>cmn_Hant<< >>cmn_Hant<< Inspect.','>>cmn_Hant<< >>cmn_Hans<< Inspect.'])assert.throws(()=>prepareMarianTraditionalInputs(f.tokenizer,s,f.nativeSourceEncoder),{code:'MARIAN_TARGET_TOKEN_CONFLICT'});
 assert.equal(prepareMarianTraditionalInputs(f.tokenizer,'x'.repeat(510),f.nativeSourceEncoder).tokenCount,512);
 assert.throws(()=>prepareMarianTraditionalInputs(f.tokenizer,'x'.repeat(511),f.nativeSourceEncoder),{code:'MARIAN_INPUT_TOKEN_LIMIT'});
 const primary=prepareMarianPrimaryInputs(f.tokenizer,'PRESSURE QZXMN004 CDXZQ LOAD',f.nativeSourceEncoder);
 assert.equal(f.requests.at(-1).text,'PRESSURE QZXMN004 CDXZQ LOAD');assert.equal(primary.inputs.input_ids.data[0],17n);
 assert.equal(prepareMarianPrimaryInputs(f.tokenizer,'x'.repeat(511),f.nativeSourceEncoder).tokenCount,512);
 assert.throws(()=>prepareMarianPrimaryInputs(f.tokenizer,'x'.repeat(512),f.nativeSourceEncoder),{code:'MARIAN_INPUT_TOKEN_LIMIT'});
 assert.throws(()=>prepareMarianPrimaryInputs(f.tokenizer,'>>cmn_Hant<< Inspect.',f.nativeSourceEncoder),{code:'MARIAN_TARGET_TOKEN_CONFLICT'});
});
test('exact same model receives one complete source and natural EOS, never forced capped EOS or partial decode',async()=>{
 const f=modelFixture();assert.equal(await translateMarianPrimary(f.runner,'Inspect the shield.'),'檢查腔室。');
 assert.equal(f.generated.length,1);assert.equal(f.generated[0].max_new_tokens,estimateMarianDecoderBudget('Inspect the shield.'.length+1));assert.equal(f.generated[0].max_new_tokens,511);assert.equal(f.generated[0].input_ids.data[0],17n);assert.equal(f.generated[0].forced_eos_token_id,null);
 for(const [k,v] of Object.entries({do_sample:false,num_beams:1,repetition_penalty:1.03,return_dict_in_generate:false}))assert.equal(f.generated[0][k],v);
 assert.equal(f.decoded.length,1);assert.deepEqual(f.decoded[0].opts,{skip_special_tokens:true});
 const g=modelFixture();g.runner.model.generate=async({max_new_tokens})=>tensor([65000,...Array(max_new_tokens).fill(31)]);
 await assert.rejects(translateMarianPrimary(g.runner,'Inspect.'),{code:'MARIAN_OUTPUT_TOKEN_LIMIT'});assert.equal(g.decoded.length,0);
 const h=modelFixture();h.runner.model.generate=async({max_new_tokens})=>tensor([65000,...Array(max_new_tokens-1).fill(31),0]);assert.equal(await translateMarianPrimary(h.runner,'Inspect.'),'檢查腔室。');
 const bad=modelFixture();bad.runner.model.generate=async()=>tensor([65000,31,0,32,0]);await assert.rejects(translateMarianTraditional(bad.runner,'Inspect.'),{code:'MARIAN_MODEL_CONTRACT'});assert.equal(bad.decoded.length,0);
 const long=modelFixture();await assert.rejects(translateMarianPrimary(long.runner,'x'.repeat(512)),{code:'MARIAN_INPUT_TOKEN_LIMIT'});assert.equal(long.generated.length,0);
 const aborted=modelFixture(),c=new AbortController();c.abort();await assert.rejects(translateMarianTraditional(aborted.runner,'Inspect.',{signal:c.signal}),{name:'AbortError'});assert.equal(aborted.generated.length,0);
 const late=modelFixture(),cc=new AbortController();late.runner.model.generate=async()=>{cc.abort();return tensor([65000,31,0]);};await assert.rejects(translateMarianTraditional(late.runner,'Inspect.',{signal:cc.signal}),{name:'AbortError'});assert.equal(late.decoded.length,0);
});
test('actual tokenizer diagnostic and current one-owner packaged trained proof are required in existing producer/Linux browser, no alternate network',async()=>{
 const {readFile}=await import('node:fs/promises'),workflow=await readFile(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 assert.match(workflow,/bash scripts\/fetch-model\.sh\s+node scripts\/fetch-trained-mozilla-public\.mjs\s+npm run build -- --trained-mozilla-public --public-release-dist\s+npm run build -- --lite\s+npm run build -- --ci-test-fixture/u);
 assert.match(workflow,/name: Verify actual Marian target tokenizer custody\s+run: node test\/marian-target-tokenizer-custody\.mjs\s+- uses: actions\/upload-artifact@v4\s+id: bundle-upload/u);
 assert.match(workflow,/name: Actual packed trained public native first-pass technical proof\s+if: matrix\.runner == 'ubuntu-24.04'\s+run: node test\/trained-mozilla-public-packaged-browser\.mjs/u);
 const worker=await readFile(new URL('./marian-first-pass-worker.mjs',import.meta.url),'utf8');
 assert.match(worker,/owner=await loadMarianWasmRunner/u);assert.equal((worker.match(/owner=await loadMarianWasmRunner/gu)??[]).length,1);assert.match(worker,/translateMarianTraditional\(owner\.runner,source\)/u);assert.match(worker,/translateMarianPrimary\(owner\.runner,source\)/u);const engine=await readFile(new URL('../src/engine-wasm-core.mjs',import.meta.url),'utf8');assert.match(engine,/translate\(t,opts\)\{return translateMarianPrimary\(owner\.runner,t,opts\);\}/u);
});

test('actual worker native asset start is shared and failed initialization can retry',async()=>{
 const {readFile}=await import('node:fs/promises'),{runInNewContext}=await import('node:vm');
 const source=await readFile(new URL('../src/engine-worker.mjs',import.meta.url),'utf8');
 let listener,calls=0,rejectFirst;const messages=[];
 const pending=new Promise((_,reject)=>{rejectFirst=reject;});
 const loadWasmEngine=()=>{calls++;return calls===1?pending:Promise.resolve({});};
 runInNewContext(source.replace("import {loadWasmEngine} from './engine-wasm-core.mjs';",'').replace("import {decodeModelAssetTransfer} from './portable-private-model.mjs';",''),{loadWasmEngine,decodeModelAssetTransfer,addEventListener:(_name,fn)=>{listener=fn;},postMessage:m=>messages.push(m),Set,Map,Promise});
 const event=id=>listener({data:{type:'prepare',id,resources:['native-source-tokenizer.json']}});
 const a=event(1),b=event(2);assert.equal(calls,1);
 rejectFirst(Error('fixture corrupt source asset'));await Promise.all([a,b]);
 assert.equal(messages.filter(m=>m.error==='fixture corrupt source asset').length,2);
 await event(3);assert.equal(calls,2);assert.equal(messages.at(-1).value,true);
});

test('actual worker reads ordinary gzip bytes and admits identity bytes only for explicitly compiled private portable model',async()=>{
 const {readFile}=await import('node:fs/promises'),{runInNewContext}=await import('node:vm'),{gzipSync}=await import('node:zlib');
 const source=(await readFile(new URL('../src/engine-worker.mjs',import.meta.url),'utf8'))
  .replace("import {loadWasmEngine} from './engine-wasm-core.mjs';",'')
  .replace("import {decodeModelAssetTransfer} from './portable-private-model.mjs';",'');
 const bytes=new Uint8Array([17,31,0]);
 async function fixture(portable,encoding){
  let listener;const seen=[],messages=[];
  const sandbox={loadWasmEngine:async(read,resources)=>{assert.ok(resources.has('native-source-tokenizer.json'));seen.push(await read('native-source-tokenizer.json'));return {};},
   decodeModelAssetTransfer,addEventListener:(_name,fn)=>{listener=fn;},postMessage:m=>{messages.push(m);if(m.type==='asset'){
    const asset=encoding==='identity'?bytes.buffer:Uint8Array.from(gzipSync(bytes)).buffer;
    queueMicrotask(()=>listener({data:{type:'asset-result',id:m.id,asset,encoding}}));
   }},Set,Map,Promise};
  if(portable)sandbox.__TRAINED_MOZILLA_PORTABLE_MANIFEST__={};
  runInNewContext(source,sandbox);
  await listener({data:{type:'prepare',id:7,resources:['native-source-tokenizer.json']}});
  return {seen,messages};
 }
 const ordinary=await fixture(false,'gzip');assert.deepEqual([...ordinary.seen[0]],[...bytes]);assert.equal(ordinary.messages.at(-1).value,true);
 const held=await fixture(false,'identity');assert.equal(held.seen.length,0);assert.match(held.messages.at(-1).error,/Unexpected unpacked model asset/u);
 const portable=await fixture(true,'identity');assert.deepEqual([...portable.seen[0]],[...bytes]);assert.equal(portable.messages.at(-1).value,true);
});

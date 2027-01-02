// Pinned actual tokenizer and native source adapter only; no model startup or network.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {MarianTokenizer} from '@huggingface/transformers';
import {bindMarianNativeSource,parsePinnedMarianSourceAsset} from '../src/native-marian-source-encoder.mjs';
import {prepareMarianPrimaryInputs,prepareMarianTraditionalInputs,estimateMarianDecoderBudget,translateMarianPrimary} from '../src/engine-wasm-core.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const root=process.argv[2]??'model-cache',pins=JSON.parse(await readFile(new URL('../assets.sha256.json',import.meta.url))),data={};
for(const name of ['tokenizer.json','tokenizer_config.json','config.json','generation_config.json']){
 const bytes=await readFile(path.join(root,name));assert.equal(createHash('sha256').update(bytes).digest('hex'),pins[name]);data[name]=JSON.parse(bytes);
}
const sourceBytes=await readFile(new URL('../assets/native-marian-source-v1.json',import.meta.url));
assert.equal(createHash('sha256').update(sourceBytes).digest('hex'),pins['native-source-tokenizer.json']);
const nativeData=await parsePinnedMarianSourceAsset(sourceBytes),tokenizer=new MarianTokenizer(data['tokenizer.json'],data['tokenizer_config.json']);
const changed=Uint8Array.from(sourceBytes);changed[0]^=1;await assert.rejects(parsePinnedMarianSourceAsset(changed),{code:'MARIAN_MODEL_CONTRACT'});
const config=data['config.json'],generation=data['generation_config.json'];
assert.equal('_build_translation_inputs' in tokenizer,false);assert.equal(config.prefix,undefined);assert.equal(config.task_specific_params?.translation?.prefix,undefined);
assert.equal(config.max_position_embeddings,512);assert.equal(generation.max_length,512);assert.equal(generation.forced_eos_token_id,0);
assert.equal(config.vocab_size,65001);assert.equal(tokenizer.model.unk_token_id,2,'actual approximate JS source path has comma as unknown');
const [a,b]=await Promise.all([bindMarianNativeSource(tokenizer,nativeData,config),bindMarianNativeSource(tokenizer,nativeData,config)]);
assert.equal(a,b,'one shared exact initialization');
await assert.rejects(bindMarianNativeSource(tokenizer,{...nativeData,vocabSize:65538},{...config,vocab_size:65538,decoder_vocab_size:65538}),{code:'MARIAN_MODEL_CONTRACT'});
const malformed=new MarianTokenizer(data['tokenizer.json'],data['tokenizer_config.json']);const saved=malformed.model.vocab[500];
malformed.model.vocab[500]='foreign';
await assert.rejects(bindMarianNativeSource(malformed,nativeData,config),{code:'MARIAN_MODEL_CONTRACT'});malformed.model.vocab[500]=saved;
assert.equal((await bindMarianNativeSource(malformed,nativeData,config)).vocabSize,65001,'failed native bind can retry after correct source restored');
const sources=JSON.parse(await readFile(new URL('./native-marian-source-synthetic-ids.json',import.meta.url)));let oldMismatches=0;
for(const {source,ids:expected} of sources){
 const old=Array.from(tokenizer(source,{padding:true,truncation:false}).input_ids.data,Number);
 if(JSON.stringify(old)!==JSON.stringify(expected))oldMismatches++;
 if(source.startsWith('>>cmn_Hant<<')){
  assert.deepEqual(Array.from(prepareMarianTraditionalInputs(tokenizer,source).inputs.input_ids.data,Number),expected);continue;
 }
 const plain=Array.from(prepareMarianPrimaryInputs(tokenizer,source).inputs.input_ids.data,Number);
 assert.deepEqual(plain,expected,'native Python tokenizer exact ID sequence: '+source);
 const result=prepareMarianTraditionalInputs(tokenizer,source),ids=Array.from(result.inputs.input_ids.data,Number);
 assert.equal(ids[0],21);assert.deepEqual(ids.slice(1),plain);assert.equal(estimateMarianDecoderBudget(plain.length),config.max_position_embeddings-1);
 assert.deepEqual(Array.from(prepareMarianTraditionalInputs(tokenizer,'>>cmn_Hant<< '+source).inputs.input_ids.data,Number),ids);
 assert.ok(ids.every(i=>i>=0&&i<65001));
}
assert.ok(oldMismatches>0,'before path actually diverged');
assert.deepEqual(Array.from(prepareMarianPrimaryInputs(tokenizer,'😀').inputs.input_ids.data,Number),[8,1,0]);
assert.throws(()=>prepareMarianTraditionalInputs(tokenizer,'maintenance '.repeat(600)),{code:'MARIAN_INPUT_TOKEN_LIMIT'});
// Actual document callback: exact positive spans and printed values are bound
// before unknown remainder reaches the native input bridge. Stub only model
// execution/output, never the tokenizer, source planner, or target rebind.
const source='Inspect Wafer and Reticle after PLASMA conditioning at 25 nm with AB-12345.';
const markers=Array.from({length:5},(_,i)=>'QZXMNAB'+String(i).padStart(4,'0')+'CDXZQ');
const prompt=`Inspect ${markers[0]} and ${markers[1]} after ${markers[2]} conditioning at ${markers[3]} with ${markers[4]}.`;
const proof=sources.find(x=>x.source===prompt);assert.ok(proof);assert.equal(readPositiveApprovedSense(source),null);
let inference=0;const originalDecode=tokenizer.batch_decode.bind(tokenizer);tokenizer.batch_decode=()=>[`檢查${markers[0]}與${markers[1]}，在${markers[2]}調理後於${markers[3]}使用${markers[4]}。`];
const runner={tokenizer,model:{async generate(options){inference++;assert.deepEqual(Array.from(options.input_ids.data,Number),proof.ids);return {dims:[1,3],data:BigInt64Array.from([65000n,31n,0n])};}}};
for(const authoredWholeSource of [false,true]){const rendered=await renderText(source,parseGlossary(defaultTerms('fab')),input=>{assert.equal(input,prompt);return translateMarianPrimary(runner,input);},{authoredWholeSource,maintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
assert.equal(rendered.text,'檢查晶圓與光罩，在電漿調理後於25 nm使用AB-12345。');}
assert.equal(inference,2);tokenizer.batch_decode=originalDecode;
assert.equal(readPositiveApprovedSense('PLASMA').translation,'電漿');
console.log(JSON.stringify({stage:'marian-target-tokenizer-custody',exactAssets:5,exactCases:sources.length,oldMismatches,nativeSourceVersion:a.version,sourceUNK:1,shape:65001,automaticTarget:false,diagnosticTargetID:21,primaryPlain:true,sourceSuffixPreserved:true,maxInput:512,overflowHeld:true,priorForcedEOS:0,mixedActualSourceBridge:true,authoredActualSourceBridge:true}));

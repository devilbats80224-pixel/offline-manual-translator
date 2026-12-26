// Pinned actual tokenizer only, no model startup or network.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {MarianTokenizer} from '@huggingface/transformers';
import {prepareMarianPrimaryInputs,prepareMarianTraditionalInputs,estimateMarianDecoderBudget} from '../src/engine-wasm-core.mjs';
const root=process.argv[2]??'model-cache',pins=JSON.parse(await readFile(new URL('../assets.sha256.json',import.meta.url))),data={};
for(const name of ['tokenizer.json','tokenizer_config.json','config.json','generation_config.json']){
 const bytes=await readFile(path.join(root,name));assert.equal(createHash('sha256').update(bytes).digest('hex'),pins[name]);data[name]=JSON.parse(bytes);
}
const tokenizer=new MarianTokenizer(data['tokenizer.json'],data['tokenizer_config.json']);
const config=data['config.json'],generation=data['generation_config.json'];
assert.equal('_build_translation_inputs' in tokenizer,false);assert.equal(config.prefix,undefined);assert.equal(config.task_specific_params?.translation?.prefix,undefined);
assert.equal(config.max_position_embeddings,512);assert.equal(generation.max_length,512);assert.equal(generation.forced_eos_token_id,0);
const sources=['Inspect the chamber before replacing the shield. Do not exceed 20 nm.','Close the valve before removing the cover. Do not open the door.','Record the voltage at 12 V. Keep the pump off.'];
for(const source of sources){const plain=Array.from(tokenizer(source,{padding:true,truncation:false}).input_ids.data),result=prepareMarianTraditionalInputs(tokenizer,source),ids=Array.from(result.inputs.input_ids.data);
 assert.equal(ids[0],21n);assert.deepEqual(ids.slice(1),plain);assert.deepEqual(Array.from(prepareMarianPrimaryInputs(tokenizer,source).inputs.input_ids.data),plain);assert.ok(estimateMarianDecoderBudget(plain.length)<511);assert.deepEqual(Array.from(prepareMarianTraditionalInputs(tokenizer,'>>cmn_Hant<< '+source).inputs.input_ids.data),ids);
}
const long='maintenance '.repeat(600);assert.throws(()=>prepareMarianTraditionalInputs(tokenizer,long),{code:'MARIAN_INPUT_TOKEN_LIMIT'});
console.log(JSON.stringify({stage:'marian-target-tokenizer-custody',exactAssets:4,exactCases:sources.length,automaticTarget:false,diagnosticTargetID:21,primaryPlain:true,sourceSuffixPreserved:true,maxInput:512,overflowHeld:true,priorForcedEOS:0}));

import {MarianTokenizer} from '@huggingface/transformers';
import {bindMarianNativeSource,parsePinnedMarianSourceAsset} from '../src/native-marian-source-encoder.mjs';
import {translateMarianPrimary} from '../src/engine-wasm-core.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import nativeCases from './native-marian-source-synthetic-ids.json' with {type:'json'};
const equal=(actual,expected)=>{if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error('positive native source proof mismatch');};
const load=async name=>{const r=await fetch('/asset/'+name);if(!r.ok)throw Error('pinned asset unavailable');return r;};
export async function run(){
 const terms=()=>parseGlossary(defaultTerms('fab'));
 let generatorCalls=0;
 for(const [source,target] of [['Wafer','晶圓'],['PLASMA','電漿']]){const result=await renderText(source,terms(),()=>{generatorCalls++;throw Error('known source must not generate');});equal(result.text,target);}
 equal(generatorCalls,0);equal(readPositiveApprovedSense('Target').status,'approved-scope-required');
 const [tokenizerData,tokenizerConfig,configuration,sourceBytes]=await Promise.all([load('tokenizer.json').then(r=>r.json()),load('tokenizer_config.json').then(r=>r.json()),load('config.json').then(r=>r.json()),load('native-source-tokenizer.json').then(r=>r.arrayBuffer())]);
 const tokenizer=new MarianTokenizer(tokenizerData,tokenizerConfig);
 await bindMarianNativeSource(tokenizer,await parsePinnedMarianSourceAsset(new Uint8Array(sourceBytes)),configuration);
 const source='Inspect Wafer and Reticle after PLASMA conditioning at 25 nm with AB-12345.';
 const m=Array.from({length:5},(_,i)=>'QZXMNAB'+String(i).padStart(4,'0')+'CDXZQ');
 const wire=`Inspect ${m[0]} and ${m[1]} after ${m[2]} conditioning at ${m[3]} with ${m[4]}.`;
 const fixture=nativeCases.find(x=>x.source===wire);if(!fixture)throw Error('native fixture missing');
 let decoded=`檢查${m[0]}與${m[1]}，在${m[2]}調理後於${m[3]}使用${m[4]}。`;
 tokenizer.batch_decode=()=>[decoded];
 const runner={tokenizer,model:{async generate(options){generatorCalls++;equal(Array.from(options.input_ids.data,Number),fixture.ids);return{dims:[1,3],data:BigInt64Array.from([65000n,31n,0n])};}}};
 const opts={authoredWholeSource:true,maintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false};
 const result=await renderText(source,terms(),input=>{equal(input,wire);return translateMarianPrimary(runner,input);},opts);equal(result.text,'檢查晶圓與光罩，在電漿調理後於25 nm使用AB-12345。');equal(generatorCalls,1);
 let invalidCalls=0;const invalid=await renderText(source,terms(),input=>{invalidCalls++;if(/\b(?:Wafer|Reticle|PLASMA)\b/u.test(input))throw Error('unconstrained approved source');return '檢查薄餅與網格，使用血漿。';},opts);equal(invalid.untranslated,true);equal(invalid.text,'Inspect 晶圓 and 光罩 after 電漿 conditioning at 25 nm with AB-12345.');if(!invalidCalls)throw Error('held remainder untested');
 return {knownDirect:2,knownGeneratorCalls:0,ambiguousSourceHeld:true,actualNativeIDCount:fixture.ids.length,shape:configuration.vocab_size,validSyntheticDecoderCalls:generatorCalls,invalidRemainderHeld:true,invalidCalls,neuralGenerationMocked:true};
}

// Diagnostic-only worker. Runs old unprefixed and current first-pass against
// one exact loaded packed model; never included in the product artifact.
import {loadMarianWasmRunner,translateMarianPrimary,translateMarianTraditional,prepareMarianPrimaryInputs,estimateMarianDecoderBudget} from '../src/engine-wasm-core.mjs';
import {Converter} from 'opencc-js/cn2t';
const tc=Converter({from:'cn',to:'tw'}),waiting=new Map();let serial=0;
function request(name){return new Promise((resolve,reject)=>{const id=++serial;waiting.set(id,{resolve,reject});postMessage({type:'asset',id,name});});}
async function load(name){const compressed=await request(name);return new Uint8Array(await new Response(new Response(compressed).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
const cases=[
 {source:'Close the valve before removing the cover. Do not open the door.',checks:[['close',/關閉|關上/u],['valve',/閥/u],['cover',/蓋/u],['order',/之前|前|先|再|然後/u],['negation',/不要|不得|勿|不可|不應/u],['door',/門/u]]},
 {source:'Record the voltage at 12 V. Keep the pump off.',checks:[['record',/記錄|紀錄/u],['voltage',/電壓/u],['quantity',/12/u],['pump',/泵|幫浦/u],['off',/關閉|停止|停用|關掉/u]]}
];
// Only these two invented sentences run. Exact fictional outputs and named
// role observations enable semantic diagnosis without any manual/user data.
const result=(text,checks)=>({clauses:checks.filter(([,r])=>r.test(text)).length,required:checks.length,roles:checks.map(([role,r])=>({role,passed:r.test(text)})),hasChinese:/\p{Script=Han}/u.test(text),nonempty:!!text.trim(),fictionalTarget:text.slice(0,400),targetTruncated:text.length>400});
const held=e=>['MARIAN_MODEL_CONTRACT','MARIAN_INPUT_TOKEN_LIMIT','MARIAN_OUTPUT_TOKEN_LIMIT','MARIAN_TARGET_TOKEN_CONFLICT'].includes(e?.code)?e.code:'MODEL_EXECUTION';
addEventListener('message',async({data})=>{
 if(data.type==='asset-result'){const p=waiting.get(data.id);if(!p)return;waiting.delete(data.id);data.failure?p.reject(Error('asset unavailable')):p.resolve(data.asset);return;}
 if(data.type!=='run')return;
 let owner;
 try{
  owner=await loadMarianWasmRunner(load,new Set(data.resources));
  const outcomes=[];
  for(const {source,checks} of cases){
   const normalized=source.replace(/[A-Z]{4,}/gu,m=>/QZXMN|CDXZQ/u.test(m)?m:m.toLowerCase());
   const prior=await owner.runner(normalized,{max_new_tokens:Math.min(420,Math.max(16,Math.ceil(source.length*.60)+12)),do_sample:false,num_beams:1,repetition_penalty:1.03});
   const inputCount=prepareMarianPrimaryInputs(owner.runner.tokenizer,source).tokenCount,budget=estimateMarianDecoderBudget(inputCount),deadlineMs=Math.min(26000,12000+source.length*40);
   const start=performance.now(),primary=await translateMarianPrimary(owner.runner,source),elapsedMs=Math.ceil(performance.now()-start);
   let hant;try{hant={...result(await translateMarianTraditional(owner.runner,source),checks),naturalEOS:true};}catch(e){hant={held:held(e)};}
   outcomes.push({prior:result(tc(prior[0].translation_text??'').trim(),checks),primary:{...result(primary,checks),naturalEOS:true,inputCount,budget,elapsedMs,deadlineMs},hant});
  }
  await owner.dispose();owner=null;postMessage({type:'done',outcomes});
 }catch(e){postMessage({type:'held',code:held(e)});}
 finally{await owner?.dispose();}
});

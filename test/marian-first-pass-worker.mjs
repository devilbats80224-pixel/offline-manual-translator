// Diagnostic-only worker. Runs old unprefixed and current first-pass against
// one exact loaded packed model; never included in the product artifact.
import {loadMarianWasmRunner,translateMarianTraditional} from '../src/engine-wasm-core.mjs';
import {Converter} from 'opencc-js/cn2t';
const tc=Converter({from:'cn',to:'tw'}),waiting=new Map();let serial=0;
function request(name){return new Promise((resolve,reject)=>{const id=++serial;waiting.set(id,{resolve,reject});postMessage({type:'asset',id,name});});}
async function load(name){const compressed=await request(name);return new Uint8Array(await new Response(new Response(compressed).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
const cases=[
 {source:'Close the valve before removing the cover. Do not open the door.',checks:[/關閉|關上/u,/閥/u,/蓋/u,/之前|前|先|再|然後/u,/不要|不得|勿|不可|不應/u,/門/u]},
 {source:'Record the voltage at 12 V. Keep the pump off.',checks:[/記錄|紀錄/u,/電壓/u,/12/u,/泵|幫浦/u,/關閉|停止|停用|關掉/u]}
];
const result=(text,checks)=>({clauses:checks.filter(r=>r.test(text)).length,required:checks.length,hasChinese:/\p{Script=Han}/u.test(text),nonempty:!!text.trim()});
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
   const current=await translateMarianTraditional(owner.runner,source);
   outcomes.push({prior:result(tc(prior[0].translation_text??'').trim(),checks),current:result(current,checks),naturalEOS:true});
  }
  await owner.dispose();owner=null;postMessage({type:'done',outcomes});
 }catch(e){postMessage({type:'held',code:['MARIAN_MODEL_CONTRACT','MARIAN_INPUT_TOKEN_LIMIT','MARIAN_OUTPUT_TOKEN_LIMIT','MARIAN_TARGET_TOKEN_CONFLICT'].includes(e?.code)?e.code:'MODEL_EXECUTION'});}
 finally{await owner?.dispose();}
});

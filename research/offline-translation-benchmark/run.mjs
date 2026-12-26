import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {pipeline,env} from '@huggingface/transformers';
import {Converter} from 'opencc-js/cn2t';
import {models,verifyAssets} from './pins.mjs';
import {examples,score} from './quality.mjs';
if(process.env.GITHUB_ACTIONS!=='true'||process.env.RUN_OFFLINE_ENGINE_RESEARCH!=='1'||!process.env.RUNNER_TEMP)throw Error('hosted-benchmark-only');
const lock=JSON.parse(await readFile(new URL('../../package-lock.json',import.meta.url),'utf8'));
if(lock.packages['node_modules/@huggingface/transformers'].version!=='3.8.1'||lock.packages['node_modules/onnxruntime-node'].version!=='1.21.0')throw Error('runtime-pin');
const tc=Converter({from:'cn',to:'tw'});env.allowRemoteModels=false;env.allowLocalModels=true;env.useFSCache=false;env.useBrowserCache=false;env.useCustomCache=false;
const originalFetch=globalThis.fetch;let remoteAttempts=0;
globalThis.fetch=async(input,...args)=>{const url=typeof input==='string'?input:input.url??input.href;if(/^https?:/iu.test(url??'')){remoteAttempts++;throw Error('unexpected-model-network');}return originalFetch(input,...args);};
const reports=[];
for(const [engine,model] of Object.entries(models)){
 const root=resolve(process.env.RUNNER_TEMP,'offline-engine-research',engine);await verifyAssets(root,model);
 const started=performance.now();const runner=await pipeline('translation',root,{device:'cpu',dtype:'q8',local_files_only:true,session_options:{intraOpNumThreads:2,interOpNumThreads:1}});
 const loadMs=Math.round(performance.now()-started);const results=[];
 try{for(const item of examples){
   const start=performance.now();const input=item.source; // Equal, unmodified test input for both engines; no existing production anchor retry.
   const output=await runner(input,{...(engine==='alternative'?{src_lang:'en',tgt_lang:'zh'}:{}),max_new_tokens:Math.min(420,Math.max(16,Math.ceil(input.length*.60)+12)),do_sample:false,num_beams:1,repetition_penalty:1.03});
   if(!Array.isArray(output)||output.length!==1||typeof output[0].translation_text!=='string')throw Error('model-output-shape');
   const translation=tc(output[0].translation_text).trim();results.push({id:item.id,source:item.source,reference:item.reference,translation,ms:Math.round(performance.now()-start),...score(item,translation)});
 }}finally{await runner.dispose();}
 reports.push({engine,repo:model.repo,revision:model.revision,loadMs,requests:results.length,screenPasses:results.filter(x=>x.screenPassed).length,results});
}
if(remoteAttempts!==0||reports.length!==2||reports.some(x=>x.requests!==examples.length))throw Error('measurement-custody');
const hash=createHash('sha256').update(await readFile(new URL('../../package-lock.json',import.meta.url))).digest('hex');
const receipt={schema:'offline-engine-synthetic-comparison-v1',inputs:'fictional-fixed-no-manuals',runtime:{transformers:'3.8.1',onnxruntime:'1.21.0',device:'cpu',lockSHA:hash},remoteAttempts,semanticApproval:false,productionFallback:false,reports};
await writeFile(resolve(process.env.RUNNER_TEMP,'offline-engine-report.json'),JSON.stringify(receipt,null,2),{flag:'wx',mode:0o600});
console.log(JSON.stringify({schema:receipt.schema,remoteAttempts,engines:reports.map(({engine,requests,screenPasses,loadMs})=>({engine,requests,screenPasses,loadMs})),semanticApproval:false}));

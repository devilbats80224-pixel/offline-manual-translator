import {env,pipeline} from '@huggingface/transformers';
import {Converter} from 'opencc-js/cn2t';

const modelId='embedded/opus-mt-en-zh';
const tc = Converter({from:'cn',to:'tw'});
const HANT='>>cmn_Hant<<',HANT_ID=21,EOS=0,DECODER_START=65000,MODEL_LIMIT=512;
const leadingCode=/^>>[A-Za-z0-9_]+<</u;
const failure=(code,message)=>Object.assign(Error(message),{code});
const abort=signal=>{if(signal?.aborted)throw new DOMException('已暫停','AbortError');};
function tokenRow(tensor){
 if(!tensor||!Array.isArray(tensor.dims)||tensor.dims.length!==2||tensor.dims[0]!==1||!Number.isSafeInteger(tensor.dims[1])||
    !ArrayBuffer.isView(tensor.data)||tensor.data.length!==tensor.dims[1])return null;
 const ids=Array.from(tensor.data,Number);
 return ids.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=DECODER_START)?ids:null;
}
// The first-pass primary keeps the established plain input semantics.
// The explicit Hant control is retained only for independent hosted
// comparison: the actual A/B did not establish better clause coverage.
function prepareMarianInputs(tokenizer,source,hant=false){
 if(typeof tokenizer!=='function'||tokenizer.model_max_length!==MODEL_LIMIT||typeof source!=='string')throw failure('MARIAN_MODEL_CONTRACT','本機繁中翻譯模型的格式不符。');
 const normalized=source.replace(/[A-Z]{4,}/gu,m=>/QZXMN|CDXZQ/u.test(m)?m:m.toLowerCase());
 const leading=normalized.trimStart().match(leadingCode)?.[0];
 if(leading&&(!hant||leading!==HANT||leadingCode.test(normalized.trimStart().slice(HANT.length).trimStart())))throw failure('MARIAN_TARGET_TOKEN_CONFLICT','本機翻譯的原文不可包含未核准的目標語言標記。');
 const modelInput=hant&&!leading?HANT+' '+normalized:normalized;
 const inputs=tokenizer(modelInput,{padding:true,truncation:false}),ids=tokenRow(inputs?.input_ids),mask=tokenRow(inputs?.attention_mask);
 if(!ids||ids.length<2||!mask||mask.length!==ids.length||mask.some(n=>n!==1)||(hant?ids[0]!==HANT_ID:ids[0]===HANT_ID)||ids.at(-1)!==EOS)throw failure('MARIAN_MODEL_CONTRACT','本機繁中翻譯的輸入標記不符。');
 if(ids.length>MODEL_LIMIT)throw failure('MARIAN_INPUT_TOKEN_LIMIT','完整原文超過本機模型的 512 個輸入標記上限，未截斷翻譯。');
 return {inputs,tokenCount:ids.length};
}
export function prepareMarianPrimaryInputs(tokenizer,source){return prepareMarianInputs(tokenizer,source);}
export function prepareMarianTraditionalInputs(tokenizer,source){return prepareMarianInputs(tokenizer,source,true);}
// Bounded one-pass estimate, not a completeness claim. If a source
// expands beyond this decoder budget, require a fresh complete source
// group rather than force EOS or silently accept a clipped draft.
export function estimateMarianDecoderBudget(tokenCount){
 if(!Number.isSafeInteger(tokenCount)||tokenCount<2||tokenCount>MODEL_LIMIT)throw failure('MARIAN_MODEL_CONTRACT','本機繁中翻譯的標記預算不符。');
 return Math.min(MODEL_LIMIT-1,Math.max(16,Math.ceil(tokenCount*2.5)+12));
}
function assertMarianRunner(runner){
 const config=runner?.model?.config,tokenizer=runner?.tokenizer;
 if(!config||config.model_type!=='marian'||config.is_encoder_decoder!==true||config.max_position_embeddings!==MODEL_LIMIT||config.eos_token_id!==EOS||
    config.decoder_start_token_id!==DECODER_START||config.prefix||config.task_specific_params?.translation?.prefix||
    typeof tokenizer!=='function'||'_build_translation_inputs' in tokenizer||typeof runner.model.generate!=='function'||typeof tokenizer.batch_decode!=='function')
  throw failure('MARIAN_MODEL_CONTRACT','本機繁中翻譯模型的格式不符。');
 // Exact pinned tokenizer contract; no automatic language token, and
 // prepending the Hant token preserves the entire original token suffix.
 const probe='A short test.',plain=tokenRow(prepareMarianPrimaryInputs(tokenizer,probe).inputs.input_ids),hant=tokenRow(prepareMarianTraditionalInputs(tokenizer,probe).inputs.input_ids);
 if(!plain||!hant||plain[0]===HANT_ID||hant.length!==plain.length+1||!plain.every((n,i)=>hant[i+1]===n))throw failure('MARIAN_MODEL_CONTRACT','本機繁中翻譯的語言標記驗證失敗。');
}
async function translateMarianComplete(runner,source,opts,hant=false){
 abort(opts?.signal);
 const {inputs,tokenCount}=prepareMarianInputs(runner.tokenizer,source,hant),budget=estimateMarianDecoderBudget(tokenCount);
 // Generate once with the measured input-token-based decoder budget,
 // not the old character cap or unconditionally maximum 511 tokens. Forced EOS at the cap would make a
 // clipped sentence look complete; only a natural EOS is accepted.
 const generated=await runner.model.generate({...inputs,max_new_tokens:budget,forced_eos_token_id:null,do_sample:false,num_beams:1,repetition_penalty:1.03,return_dict_in_generate:false});
 abort(opts?.signal);
 const ids=tokenRow(generated);
 if(!ids||ids.length<2||ids.length>budget+1||ids.length>MODEL_LIMIT||ids[0]!==DECODER_START)throw failure('MARIAN_MODEL_CONTRACT','本機繁中翻譯的輸出標記不符。');
 if(ids.at(-1)!==EOS)throw failure('MARIAN_OUTPUT_TOKEN_LIMIT','本機模型未產生完整譯文結尾，已保留待處理狀態。');
 if(ids.slice(1,-1).includes(EOS)||ids.slice(1).includes(DECODER_START))throw failure('MARIAN_MODEL_CONTRACT','本機繁中翻譯的輸出標記不符。');
 const result=runner.tokenizer.batch_decode(generated,{skip_special_tokens:true});
 if(!Array.isArray(result)||result.length!==1||typeof result[0]!=='string')throw failure('MARIAN_MODEL_CONTRACT','本機繁中翻譯的輸出格式不符。');
 return tc(result[0]).trim();
}
export function translateMarianPrimary(runner,source,opts){return translateMarianComplete(runner,source,opts);}
export function translateMarianTraditional(runner,source,opts){return translateMarianComplete(runner,source,opts,true);}
// Candidate isolated batch primitive. Preserve the independent single-wire
// tokenization and each row's prior natural-EOS budget. Transformers 3.8.1
// doesn't retire completed decoder rows, so only AFTER a naturally generated
// EOS may a row repeat EOS; no incomplete row is ever forced to finish.
export async function translateMarianPrimaryBatch(runner,sources,opts){
 abort(opts?.signal);
 if(!Array.isArray(sources)||sources.length<2)throw failure('MARIAN_MODEL_CONTRACT','Invalid independent model batch.');
 const tokenizer=runner.tokenizer,rows=sources.map(source=>{
   const {inputs,tokenCount}=prepareMarianPrimaryInputs(tokenizer,source);
   return {ids:tokenRow(inputs.input_ids),budget:estimateMarianDecoderBudget(tokenCount)};
 });
 const normalized=sources.map(source=>source.replace(/[A-Z]{4,}/gu,m=>/QZXMN|CDXZQ/u.test(m)?m:m.toLowerCase()));
 const inputs=tokenizer(normalized,{padding:true,truncation:false});
 const width=Math.max(...rows.map(r=>r.ids.length)),count=rows.length;
 const matrix=(tensor,cols)=>tensor&&Array.isArray(tensor.dims)&&tensor.dims.length===2&&tensor.dims[0]===count&&tensor.dims[1]===cols&&ArrayBuffer.isView(tensor.data)&&tensor.data.length===count*cols;
 if(!matrix(inputs.input_ids,width)||!matrix(inputs.attention_mask,width)||tokenizer.padding_side!=='right'||tokenizer.pad_token_id!==DECODER_START)throw failure('MARIAN_MODEL_CONTRACT','Invalid independent model batch inputs.');
 for(let i=0;i<count;i++)for(let j=0;j<width;j++){
   const active=j<rows[i].ids.length,index=i*width+j;
   if(Number(inputs.input_ids.data[index])!==(active?rows[i].ids[j]:DECODER_START)||Number(inputs.attention_mask.data[index])!==(active?1:0))throw failure('MARIAN_MODEL_CONTRACT','Independent model row changed.');
 }
 const repeatCompletedEOS=(ids,logits)=>{
   if(ids.length!==count||logits.dims?.[0]!==count)throw failure('MARIAN_MODEL_CONTRACT','Invalid independent decoder rows.');
   for(let i=0;i<count;i++)if(ids[i].slice(1).includes(BigInt(EOS))){
     const row=logits[i].data;row.fill(-Infinity);row[EOS]=0;
   }
   return logits;
 };
 const budget=Math.max(...rows.map(r=>r.budget));
 const generated=await runner.model.generate({...inputs,max_new_tokens:budget,forced_eos_token_id:null,do_sample:false,num_beams:1,repetition_penalty:1.03,return_dict_in_generate:false,logits_processor:[repeatCompletedEOS]});
 abort(opts?.signal);
 const cols=generated?.dims?.[1];
 if(!Number.isSafeInteger(cols)||cols<2||cols>budget+1||!matrix(generated,cols))throw failure('MARIAN_MODEL_CONTRACT','Invalid independent decoder output.');
 const results=[];
 for(let i=0;i<count;i++){
   const ids=Array.from(generated.data.subarray(i*cols,(i+1)*cols),Number);
   if(ids[0]!==DECODER_START||ids.some(n=>!Number.isSafeInteger(n)||n<0||n>DECODER_START))throw failure('MARIAN_MODEL_CONTRACT','Invalid independent output row.');
   const eos=ids.indexOf(EOS,1);
   if(eos<1||eos>rows[i].budget){results.push({held:'MARIAN_OUTPUT_TOKEN_LIMIT'});continue;}
   if(ids.slice(1,eos).includes(DECODER_START)||ids.slice(eos+1).some(n=>n!==EOS))throw failure('MARIAN_MODEL_CONTRACT','Invalid independent output row tail.');
   const result=tokenizer.batch_decode([ids.slice(0,eos+1)],{skip_special_tokens:true});
   if(!Array.isArray(result)||result.length!==1||typeof result[0]!=='string')throw failure('MARIAN_MODEL_CONTRACT','Invalid independent output decoding.');
   results.push({text:tc(result[0]).trim(),naturalEOS:true});
 }
 return results;
}

// The shared runner owner is also used by the isolated hosted comparison fixture.
export async function loadMarianWasmRunner(load,resources,progress) {
  if(!resources.has('onnx/encoder_model_quantized.onnx'))throw Error('這個檔案沒有內嵌模型，請拿完整離線版。');
  if(!WebAssembly)throw Error('瀏覽器禁用 WebAssembly。請向公司 IT 確認離線執行政策。');
  const wasm=await load('runtime.wasm');
  const wasmURL=URL.createObjectURL(new Blob([wasm],{type:'application/wasm'}));
  const raw=new TextDecoder().decode(await load('runtime.mjs'));
  // A blob module cannot resolve a relative URL against its own origin.
  // Bind this pinned Emscripten asset to its embedded binary, not the file system or network.
  const locator='new URL("ort-wasm-simd-threaded.wasm",import.meta.url)';
  if(raw.split(locator).length!==2)throw Error('翻譯引擎版本的內嵌路徑不符。');
  const asm=raw.replace(locator,'new URL('+JSON.stringify(wasmURL)+')');
  const wasmJS=URL.createObjectURL(new Blob([asm],{type:'text/javascript'}));
  progress?.('runtime-module-ready');
  env.allowLocalModels=true;env.allowRemoteModels=false;env.useBrowserCache=false;env.useFSCache=false;
  env.useCustomCache=true;env.localModelPath='/offline-assets/';
  env.customCache={
    async match(request){
      const prefix='/offline-assets/'+modelId+'/';
      const key=typeof request==='string' ? request : request.url;
      if(!key.startsWith(prefix))return undefined;
      const n=key.slice(prefix.length);if(!resources.has(n))return undefined;
      const v=await load(n);
      return new Response(v,{headers:{'Content-Length':String(v.byteLength),'Content-Type':n.endsWith('.json')?'application/json':'application/octet-stream'}});
    },
    async put(){}
  };
  env.backends.onnx.wasm.numThreads=1;
  env.backends.onnx.wasm.proxy=false;
  env.backends.onnx.wasm.wasmPaths={mjs:wasmJS,wasm:wasmURL};
  env.backends.onnx.wasm.wasmBinary=wasm;
  const release=()=>{URL.revokeObjectURL(wasmURL);URL.revokeObjectURL(wasmJS);};
  let runner;
  try{runner=await pipeline('translation',modelId,{device:'wasm',dtype:'q8',local_files_only:true,progress_callback:x=>progress?.(x.status,x.file)});assertMarianRunner(runner);}
  catch(e){try{await runner?.dispose();}catch{}finally{release();}throw e;}
  return {runner,async dispose(){try{await runner.dispose();}finally{release();}}};
}
export async function loadWasmEngine(load,resources,progress){
  const owner=await loadMarianWasmRunner(load,resources,progress);
  return {dispose:owner.dispose,translate(t,opts){return translateMarianPrimary(owner.runner,t,opts);}};
}

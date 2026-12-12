import {env,pipeline} from '@huggingface/transformers';
import {Converter} from 'opencc-js/cn2t';

const modelId='embedded/opus-mt-en-zh';
const expected = new Map();
const tc = Converter({from:'cn',to:'tw'});
const bytesFrom=s=>Uint8Array.fromBase64 ? Uint8Array.fromBase64(s) : Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function load(name){
  const n=expected.get(name);
  if(!n)throw Error('單檔內找不到資源：'+name);
  const compressed=bytesFrom(n.textContent.trim());
  const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
let session;
export async function openEngine(progress) {
  if(session)return session;
  for(const el of document.querySelectorAll('script[data-resource]'))expected.set(el.dataset.resource,el);
  if(!expected.has('onnx/encoder_model_quantized.onnx'))throw Error('這個檔案沒有內嵌模型，請拿完整離線版。');
  if(!WebAssembly)throw Error('瀏覽器禁用 WebAssembly。請向公司 IT 確認離線執行政策。');
  const wasm=await load('runtime.wasm');
  const wasmURL=URL.createObjectURL(new Blob([wasm],{type:'application/wasm'}));
  const raw=new TextDecoder().decode(await load('runtime.mjs'));
  // A blob module cannot resolve a relative URL against its own origin.
  // Bind this pinned Emscripten asset to its embedded binary, not the file system or network.
  const locator='new URL("ort-wasm-simd-threaded.jsep.wasm",import.meta.url)';
  if(raw.split(locator).length!==2)throw Error('翻譯引擎版本的內嵌路徑不符。');
  const asm=raw.replace(locator,'new URL('+JSON.stringify(wasmURL)+')');
  const wasmJS=URL.createObjectURL(new Blob([asm],{type:'text/javascript'}));
  env.allowLocalModels=true;env.allowRemoteModels=false;env.useBrowserCache=false;env.useFSCache=false;
  env.useCustomCache=true;env.localModelPath='/offline-assets/';
  env.customCache={
    async match(request){
      const prefix='/offline-assets/'+modelId+'/';
      const key=typeof request==='string' ? request : request.url;
      if(!key.startsWith(prefix))return undefined;
      const n=key.slice(prefix.length);if(!expected.has(n))return undefined;
      const v=await load(n);
      return new Response(v,{headers:{'Content-Length':String(v.byteLength),'Content-Type':n.endsWith('.json')?'application/json':'application/octet-stream'}});
    },
    async put(){}
  };
  env.backends.onnx.wasm.numThreads=1;
  env.backends.onnx.wasm.proxy=false;
  env.backends.onnx.wasm.wasmPaths={mjs:wasmJS,wasm:wasmURL};
  env.backends.onnx.wasm.wasmBinary=wasm;
  const runner=await pipeline('translation',modelId,{device:'wasm',dtype:'q8',local_files_only:true,progress_callback:x=>progress?.(x.status,x.file)});
  session={
    async translate(t,opts){
      if(opts?.signal?.aborted)throw new DOMException('已暫停','AbortError');
      // Marian rejects lines with too many input tokens; app splits units before calling.
      const normalized=t.replace(/[A-Z]{4,}/gu,m=>/QZXMN|CDXZQ/u.test(m)?m:m.toLowerCase());
      const result=await runner(normalized,{max_new_tokens:Math.min(420,Math.max(16,Math.ceil(t.length*.60)+12)),do_sample:false,num_beams:1,repetition_penalty:1.03});
      if(opts?.signal?.aborted)throw new DOMException('已暫停','AbortError');
      return tc(result[0].translation_text??'').trim();
    }
  };
  return session;
}

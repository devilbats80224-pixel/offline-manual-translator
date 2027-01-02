// Candidate only. The official generated glue and worker utility are supplied
// as a build-verified module, never retrieved or evaluated at runtime.
import {BergamotUtils} from 'mozilla-pinned-engine-utils';
import pins from './mozilla-candidate-assets.json' with {type:'json'};
import {requireMozillaTarget} from './mozilla-model-result.mjs';
import {translateMozillaSourceVector} from './mozilla-owner-batch.mjs';
const abort=signal=>{if(signal?.aborted)throw new DOMException('已暫停','AbortError');};
const names=['model','lex','srcvocab','trgvocab'];
export async function loadWasmEngine(load,resources,progress){
 const exact=new Set(Object.keys(pins.assets));
 if(resources.size!==exact.size||[...exact].some(n=>!resources.has(n)))throw Error('Mozilla candidate package asset set mismatch');
 const checked=async key=>{
  const name='mozilla-'+key,record=pins.assets[name];progress?.('asset',name);
  const bytes=await load(name);
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(bytes.byteLength!==record.bytes||digest!==record.sha256)throw Error('Mozilla candidate embedded asset mismatch: '+name);
  return bytes.byteOffset===0&&bytes.byteLength===bytes.buffer.byteLength?bytes.buffer:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
 };
 const engine=await BergamotUtils.initializeWasm(await checked('wasm'));
 const languageModelFiles={};
 for(const key of names)languageModelFiles[key]={buffer:await checked(key),record:{name:key==='model'?'model.enzh.intgemm.alphas.bin':key}};
 const model=BergamotUtils.constructSingleTranslationModel(engine,{sourceLanguage:pins.sourceLanguage,targetLanguage:pins.targetLanguage,languageModelFiles});
 for(const key of names)delete languageModelFiles[key];
 const service=new engine.BlockingService({cacheSize:0});let disposed=false;
 progress?.('ready');
 return {dispose(){if(disposed)return;disposed=true;service.delete();model.delete();},async translateBatch(sources,opts){if(disposed)throw Error('Mozilla candidate disposed');return translateMozillaSourceVector({engine,service,model,sources,requireTarget:requireMozillaTarget,signal:opts?.signal});},async translate(source,opts){
  abort(opts?.signal);if(disposed||typeof source!=='string'||!source.trim())throw Error('Mozilla candidate source invalid');
  if(/^\s*>>[^<>]+<</u.test(source))throw Error('Mozilla candidate does not accept synthetic language markers');
  const {messages,options}=BergamotUtils.getTranslationArgs(engine,source,false);let response;
  try{
   response=service.translate(model,messages,options);
   if(response.size()!==1)throw Error('Mozilla candidate returned an incomplete response');
   const row=response.get(0),target=requireMozillaTarget(row.getTranslatedText());
   // Only the official response's actual source extent, where supplied; this
   // is not a semantic completeness assertion. Core performs ordinary QA.
   if(typeof row.getOriginalText==='function'&&row.getOriginalText().replace(/\s+/gu,' ').trim()!==source.replace(/\s+/gu,' ').trim())throw Error('Mozilla candidate source extent mismatch');
   abort(opts?.signal);return target.trim();
  }finally{response?.delete();messages.delete();options.delete();}
 }};
}

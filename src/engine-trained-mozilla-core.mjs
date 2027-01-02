import {loadBergamot} from 'trained-mozilla-build-glue';
import pins from 'trained-mozilla-build-pins';
import {createTrainedMozillaNativeSession} from './trained-mozilla-native-session.mjs';
import {requireMozillaTarget} from './mozilla-model-result.mjs';
import {privateModelAssetMatches as bytesEqual} from './portable-private-model.mjs';
export async function loadWasmEngine(load,resources,progress){
 const names=Object.keys(pins.assets);if(resources.size!==names.length||names.some(x=>!resources.has(x)))throw Error('trained model asset extent');
 const checked=async name=>{progress?.('asset',name);const b=await load(name);if(!await bytesEqual(b,pins.assets[name]))throw Error('trained model asset identity');return b;};
 const wasm=await checked('mozilla-wasm');let ready,fail;const initialized=new Promise((r,j)=>{ready=r;fail=j;});const engine={wasmBinary:wasm,onRuntimeInitialized:ready,onAbort:()=>fail(Error('trained model initialization')),print:()=>{},printErr:()=>{}};loadBergamot(engine);await initialized;const mem=async(name,align)=>{const b=await checked(name),m=new engine.AlignedMemory(b.byteLength,align);m.getByteArrayView().set(b);return m;};
 const weights=await mem('mozilla-model',256),lex=await mem('mozilla-lex',64),src=await mem('mozilla-srcvocab',64),trg=await mem('mozilla-trgvocab',64),vocabs=new engine.AlignedMemoryList();vocabs.push_back(src);vocabs.push_back(trg);
 const model=new engine.TranslationModel('en','zh-Hant',`beam-size: 1\nnormalize: 1.0\nword-penalty: 0\nmax-length-break: 128\nmini-batch-words: 1024\nworkspace: 128\nmax-length-factor: 3\nskip-cost: true\ncpu-threads: 0\nquiet: true\nquiet-translation: true\nalignment: soft\ngemm-precision: float32\nprecision: [float32]\n`,weights,lex,vocabs,null);const index=JSON.parse(new TextDecoder().decode(await checked('mozilla-native-index'))),service=new engine.BlockingService({cacheSize:0});
 const ordinary=source=>{const a=new engine.VectorString(),o=new engine.VectorResponseOptions();let r;try{a.push_back(source);o.push_back({qualityScores:false,alignment:true,html:false});r=service.translate(model,a,o);if(r.size()!==1)throw Error('trained model ordinary source extent');const v=r.get(0);try{return requireMozillaTarget(v.getTranslatedText()).trim();}finally{v.delete();}}finally{r?.delete();a.delete();o.delete();}};
 const native=createTrainedMozillaNativeSession({model,index,ordinary});progress?.('ready');let disposed=false;
 return {async translate(source,opts){if(disposed||opts?.signal?.aborted)throw Error('trained model not ready');return native.translate(source,opts?.nativeScope);},async translateBatch(sources,opts){if(disposed||opts?.signal?.aborted)throw Error('trained model not ready');return native.translateBatch(sources.map((source,i)=>({source,scope:opts?.nativeScopes?.[i]})));},dispose(){if(disposed)return;disposed=true;service.delete();model.delete();vocabs.delete();src.delete();trg.delete();lex.delete();weights.delete();}};
}

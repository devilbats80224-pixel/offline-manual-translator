import {loadWasmEngine} from './engine-wasm-core.mjs';
import {decodeModelAssetTransfer} from './portable-private-model.mjs';
const waiting=new Map();let serial=0,start;
function requestAsset(name){
 return new Promise((resolve,reject)=>{
  const id=++serial;waiting.set(id,{resolve,reject}); postMessage({type:'asset',id,name});
 });
}
async function load(name){
 return decodeModelAssetTransfer(await requestAsset(name),typeof __TRAINED_MOZILLA_PORTABLE_MANIFEST__!=='undefined'&&!!__TRAINED_MOZILLA_PORTABLE_MANIFEST__);
}
addEventListener('message',async ({data})=>{
 if(data.type==='asset-result'){
  const p=waiting.get(data.id);if(!p)return;
  waiting.delete(data.id);
  if(data.failure)p.reject(Error('內嵌翻譯資源無法載入。'));else p.resolve({asset:data.asset,encoding:data.encoding});
  return;
 }
 try{
  if(data.type==='prepare'){
   const attempt=start??=loadWasmEngine(load,new Set(data.resources),(phase,name)=>postMessage({type:'progress',phase,name}));
   try{await attempt;}catch(error){if(start===attempt)start=undefined;throw error;}postMessage({type:'result',id:data.id,value:true});
  }else if(data.type==='native-inventory'){
   if(!start)throw Error('本機翻譯引擎未就緒。');
   const session=await start;if(typeof session.installLocalNativeActions!=='function')throw Error('本機引擎不支援核准原生關聯。');
   postMessage({type:'result',id:data.id,value:session.installLocalNativeActions(data.snapshot)});
  }else if(data.type==='translate'){
   if(!start)throw Error('本機翻譯引擎未就緒。');
   const value=await (await start).translate(data.text, data.nativeScope===undefined?undefined:{nativeScope:data.nativeScope});
   postMessage({type:'result',id:data.id,value});
  }else if(data.type==='translate-batch'){
   if(!start)throw Error('本機翻譯引擎未就緒。');
   const session=await start;if(typeof session.translateBatch!=='function')throw Error('本機引擎不支援批次翻譯。');
   const value=await session.translateBatch(data.sources,data.nativeScopes===undefined?undefined:{nativeScopes:data.nativeScopes});postMessage({type:'result',id:data.id,value});
  }
 }catch(e){const code=['MARIAN_INPUT_TOKEN_LIMIT','MARIAN_OUTPUT_TOKEN_LIMIT','MARIAN_TARGET_TOKEN_CONFLICT','MARIAN_MODEL_CONTRACT','MOZILLA_EMPTY_TARGET','MOZILLA_NATIVE_SOURCE_HELD'].includes(e?.code)?e.code:null;postMessage({type:'result',id:data.id,error:String(e.message||e).slice(0,240),...(code?{errorCode:code}:{})});}
});

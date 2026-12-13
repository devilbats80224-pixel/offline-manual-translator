import {loadWasmEngine} from './engine-wasm-core.mjs';
const waiting=new Map();let serial=0,start;
function requestAsset(name){
 return new Promise((resolve,reject)=>{
  const id=++serial;waiting.set(id,{resolve,reject}); postMessage({type:'asset',id,name});
 });
}
async function load(name){
 const compressed=await requestAsset(name);
 return new Uint8Array(await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
addEventListener('message',async ({data})=>{
 if(data.type==='asset-result'){
  const p=waiting.get(data.id);if(!p)return;
  waiting.delete(data.id);
  if(data.failure)p.reject(Error('內嵌翻譯資源無法載入。'));else p.resolve(data.asset);
  return;
 }
 try{
  if(data.type==='prepare'){
   start??=loadWasmEngine(load,new Set(data.resources),(phase,name)=>postMessage({type:'progress',phase,name}));
   await start;postMessage({type:'result',id:data.id,value:true});
  }else if(data.type==='translate'){
   if(!start)throw Error('本機翻譯引擎未就緒。');
   const value=await (await start).translate(data.text);
   postMessage({type:'result',id:data.id,value});
  }
 }catch(e){postMessage({type:'result',id:data.id,error:String(e.message||e).slice(0,240)});}
});

// Actual new packed product worker (not rebuilt old Marian test worker).
import {packedResources,decodePackedResource} from '../src/packed-resource.mjs';
import pins from '../src/trained-mozilla-public-release-assets.json' with {type:'json'};
import exactWholeCases from './fixtures/current-four-native-worker-cases.json' with {type:'json'};

export const syntheticTechnicalCases=[
 {source:'Close the valve before removing the cover. Do not open the door.',checks:[['close',/關閉|關上/u],['valve',/閥/u],['cover',/蓋/u],['order',/之前|前|先|再|然後/u],['negation',/不要|不得|勿|不可|不應/u],['door',/門/u]]},
 {source:'Record the voltage at 12 V. Keep the pump off.',checks:[['record',/記錄|紀錄/u],['voltage',/電壓/u],['quantity',/12\s*V/u],['pump',/泵|幫浦/u],['off',/關閉|停止|停用|關掉/u]]}
];

globalThis.__trainedPublicPackagedModelProof=async()=>{
 const names=Object.keys(pins.assets),groups=packedResources(document.querySelectorAll('script[data-resource]'));
 const workerScript=document.querySelector('script[data-translation-worker]');
 if(document.querySelector('meta[name=paperflow-engine-candidate]')?.content!=='trained-mozilla-native-approved-derived'||!workerScript||groups.size!==names.length||names.some(n=>!groups.has(n)))throw Error('Current trained public model package identity unavailable');
 const url=URL.createObjectURL(new Blob([workerScript.textContent],{type:'text/javascript'})),worker=new Worker(url,{name:'actual-trained-public-model-proof'}),waiting=new Map(),assets=new Map();
 let serial=0,requests=0;
 const call=(type,data={})=>new Promise((resolve,reject)=>{const id=++serial;waiting.set(id,{resolve,reject});worker.postMessage({type,id,...data});if(type==='translate')requests++;});
 const decode=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 worker.onmessage=({data})=>{
  if(data.type==='asset'){
   assets.set(data.name,(assets.get(data.name)??0)+1);
   let raw;try{if(names.includes(data.name)&&groups.has(data.name))raw=decodePackedResource(groups.get(data.name),decode);}catch{}
   if(raw)worker.postMessage({type:'asset-result',id:data.id,asset:raw.buffer},[raw.buffer]);
   else worker.postMessage({type:'asset-result',id:data.id,failure:true});
  }else if(data.type==='result'){
   const p=waiting.get(data.id);if(!p)return;waiting.delete(data.id);
   if(data.error)p.reject(Error(data.error));else p.resolve(data.value);
  }
 };
 worker.onerror=()=>{for(const p of waiting.values())p.reject(Error('actual trained public worker error'));waiting.clear();};
 const started=performance.now();
 try{
  if(await call('prepare',{resources:names})!==true)throw Error('Current native owner failed to prepare');
  const readyMs=performance.now()-started;
  const known=await call('translate',{text:'PLASMA',nativeScope:null});
  const outcomes=[];
  for(const {source,checks} of syntheticTechnicalCases){
   const start=performance.now(),result=await call('translate',{text:source,nativeScope:null}),text=result?.text??'';
   const roles=checks.map(([role,re])=>({role,passed:re.test(text)}));
   outcomes.push({source,text,roles,required:checks.length,clauses:roles.filter(r=>r.passed).length,hasChinese:/\p{Script=Han}/u.test(text),exactNativeAction:result?.exactNativeAction,nativeSteps:result?.nativeSteps??null,provisional:result?.provisional===true,elapsedMs:performance.now()-start});
  }
  const exactWholes=[];
  for(const {id,ordinal,source,sourceSHA,targetSHA,scope} of exactWholeCases){const result=await call('translate',{text:source,nativeScope:scope});exactWholes.push({id,ordinal,sourceSHA,targetSHA,actual:result?.targetSHA,actualSource:result?.targetRef?.sourceSHA,pair:result?.targetRef?.pairOrdinal,exact:result?.exactNativeAction===true,nativeSteps:result?.nativeSteps??0});}
  const scoped=exactWholeCases.find(x=>x.ordinal===3794);let foreign;try{const result=await call('translate',{text:scoped.source,nativeScope:{...scoped.scope,page:scoped.scope.page+1}});foreign={exact:result?.exactNativeAction===true,targetSHA:result?.targetSHA??null};}catch(e){foreign={exact:false,held:true};}
  return {known,outcomes,exactWholes,foreign,readyMs,requests,oneWorker:true,assets:Object.fromEntries(assets),assetCount:names.length};
 }finally{worker.terminate();URL.revokeObjectURL(url);}
};

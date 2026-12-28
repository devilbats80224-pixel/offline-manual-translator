import {packedResources,decodePackedResource} from '../src/packed-resource.mjs';
import {rebindMozillaPrintedUnits} from '../src/mozilla-literal-rebind.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import pins from '../src/mozilla-candidate-assets.json' with {type:'json'};
import {sourceLines} from './native-authored-prose-cases.mjs';
const cases=[sourceLines.join(' '),'Do not open the valve until the pressure has dropped below 8 kPa. Record the temperature at 25 °C and inspect the filter for cracks. If the display shows error E-17, stop the pump and keep the protective cover closed.'];
const roleChecks=[
 [/更換馬達/u,/電源/u,/斷開|切斷/u,/壓力/u,/低於|以下/u,/記錄|紀錄/u,/量測|測量/u,/檢查/u,/安裝表面|安裝面/u,/磨損/u,/CEE-200/u,/5 mm/u,/保護蓋|防護蓋/u,/閉合|關閉/u],
 [/請勿|不得|不要|不可/u,/打開|開啟/u,/閥門/u,/8 kPa/u,/25 °C/u,/濾網|過濾器/u,/裂縫|裂痕/u,/如果|若/u,/E-17/u,/停止/u,/泵|幫浦/u,/保護蓋|防護蓋/u,/關閉|閉合/u]];
globalThis.__runMozillaCandidate=async()=>{
 const groups=packedResources(document.querySelectorAll('script[data-resource]')),names=Object.keys(pins.assets),tag=document.querySelector('meta[name=paperflow-engine-candidate]'),workerScript=document.querySelector('script[data-translation-worker]');
 if(tag?.content!=='mozilla-v0.6.0-en-zh-Hant'||groups.size!==names.length||names.some(n=>!groups.has(n))||!document.querySelector('script[data-license=mozilla-candidate]')||!workerScript)throw Error('candidate package scope');
 const url=URL.createObjectURL(new Blob([workerScript.textContent],{type:'text/javascript'})),worker=new Worker(url),waiting=new Map();let serial=0,requests=0;
 const call=(type,data)=>new Promise((resolve,reject)=>{const id=++serial;waiting.set(id,{resolve,reject});worker.postMessage({type,id,...data});});
 const decode=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 worker.onmessage=({data})=>{
  if(data.type==='asset'){if(!names.includes(data.name)){worker.postMessage({type:'asset-result',id:data.id,failure:true});return;}
   const asset=decodePackedResource(groups.get(data.name),decode);worker.postMessage({type:'asset-result',id:data.id,asset:asset.buffer},[asset.buffer]);}
  else if(data.type==='result'){const q=waiting.get(data.id);if(!q)return;waiting.delete(data.id);data.error?q.reject(Error(data.error)):q.resolve(data.value);}
 };
 worker.onerror=()=>{for(const q of waiting.values())q.reject(Error('actual worker error'));waiting.clear();};
 const start=performance.now(),outcomes=[];
 try{await call('prepare',{resources:names});const loaded=Math.round(performance.now()-start);
  for(const [i,source] of cases.entries()){
   const at=performance.now();requests++;const raw=await call('translate',{text:source});const ms=Math.round(performance.now()-at),normalized=rebindMozillaPrintedUnits(source,raw);
   // The actual model returns one result. Test the production core on that
   // same output, not another model invocation after any hold.
   let consumed=0;const draft=await renderText(source,parseGlossary(defaultTerms('fab')),async wire=>{if(wire!==source)throw Error('model primary not natural');consumed++;return raw;},{maintenanceContext:true,authoredWholeSource:false});
   const roles=roleChecks[i].map(re=>re.test(normalized));
   const negatives=[normalized.replace(i?'8 kPa':'12 kPa',i?'9 kPa':'13 kPa'),normalized.replace(i?'E-17':'CEE-200',i?'E-18':'CEE-201')];
   outcomes.push({ms,raw,normalized,roles,numeric:printedNumericInvariant(source,normalized).exact,conditionScreen:conditionScreen(source,normalized),domain:admitsDomainSentence(source,normalized),brand:exactBrandOrder(source,normalized),qa:translationIssues(source,normalized,true),draftHeld:draft.untranslated===true,draft:draft.text,consumed,negativeValues:negatives.map(t=>!printedNumericInvariant(source,t).exact)});
  }
  return {loaded,requests,outcomes,oneWorker:true,assetCount:names.length};
 }finally{worker.terminate();URL.revokeObjectURL(url);}
};

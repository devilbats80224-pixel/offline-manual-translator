import {packedResources,decodePackedResource} from '../src/packed-resource.mjs';
import {createMozillaPageBatch,runOrderedMozillaOwners} from '../src/mozilla-owner-batch.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {rebindMozillaPrintedUnits} from '../src/mozilla-literal-rebind.mjs';
import pins from '../src/mozilla-candidate-assets.json' with {type:'json'};
const cases=['The technician compares the photographs before updating the inspection report.',
 'A small blue indicator illuminates when the control panel receives the confirmation signal.',
 'The operator records the ambient temperature at 25 °C in the maintenance log.'];
globalThis.__runMozillaVectorCandidate=async()=>{
 const groups=packedResources(document.querySelectorAll('script[data-resource]')),names=Object.keys(pins.assets),tag=document.querySelector('meta[name=paperflow-engine-candidate]'),script=document.querySelector('script[data-translation-worker]');
 if(tag?.content!=='mozilla-v0.6.0-en-zh-Hant'||groups.size!==names.length||names.some(n=>!groups.has(n))||!document.querySelector('script[data-license=mozilla-candidate]')||!script)throw Error('candidate package scope');
 const url=URL.createObjectURL(new Blob([script.textContent],{type:'text/javascript'})),worker=new Worker(url),waiting=new Map();let serial=0,singleTransport=0,vectorTransport=0,vectorMembers=0,maxVectorMembers=0;
 const call=(type,data)=>new Promise((resolve,reject)=>{const id=++serial;waiting.set(id,{resolve,reject});worker.postMessage({type,id,...data});if(type==='translate')singleTransport++;if(type==='translate-batch'){vectorTransport++;vectorMembers+=data.sources.length;maxVectorMembers=Math.max(maxVectorMembers,data.sources.length);}});
 const decode=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 worker.onmessage=({data})=>{if(data.type==='asset'){if(!names.includes(data.name)){worker.postMessage({type:'asset-result',id:data.id,failure:true});return;}const asset=decodePackedResource(groups.get(data.name),decode);worker.postMessage({type:'asset-result',id:data.id,asset:asset.buffer},[asset.buffer]);}
 else if(data.type==='result'){const q=waiting.get(data.id);if(!q)return;waiting.delete(data.id);data.error?q.reject(Error(data.error)):q.resolve(data.value);}};
 worker.onerror=()=>{for(const q of waiting.values())q.reject(Error('actual worker error'));waiting.clear();};
 const clock=()=>performance.now(),start=clock();
 try{
  await call('prepare',{resources:names});const modelReadyMs=Math.round(clock()-start);
  const terms=parseGlossary(defaultTerms('fab'));let knownModelCalls=0;
  const known=await renderText('Wafer',terms,()=>{knownModelCalls++;throw Error('known glossary must not invoke model');},{maintenanceContext:true});
  const one=[],serialAt=clock();for(const source of cases)one.push(await call('translate',{text:source}));const singletonMs=Math.round(clock()-serialAt);
  const context={},owners=cases.map(source=>Object.freeze({source})),attempted=new Map(),vectorAt=clock();
  const queue=createMozillaPageBatch(async rows=>{const res=await call('translate-batch',{sources:rows.map(r=>r.text)});for(let i=0;i<rows.length;i++)attempted.set(rows[i].provenance.source,res[i]);return res;});
  let batch;try{batch=await runOrderedMozillaOwners(owners,(owner)=>queue.request(owner.source,{area:'body',reason:'primary',context,source:owner}));}finally{await queue.close();}
  const vectorMs=Math.round(clock()-vectorAt);
  const outcomes=[];for(let i=0;i<cases.length;i++){const source=cases[i],raw=batch[i],normalized=rebindMozillaPrintedUnits(source,raw);let consumed=0,unexpectedWire=0;
   const draft=await renderText(source,terms,wire=>{if(wire!==source){unexpectedWire++;throw Error('exact vector comparison has no second model inference');}consumed++;return raw;},{maintenanceContext:true});
   outcomes.push({same:raw===one[i],sourceCurrent:attempted.get(owners[i])?.ok===true&&attempted.get(owners[i])?.target===raw,hasChinese:/\p{Script=Han}/u.test(normalized),numeric:printedNumericInvariant(source,normalized).exact,consumed,unexpectedWire,qaHeld:draft.untranslated===true});
  }
  return {modelReadyMs,singletonMs,vectorMs,singleTransport,vectorTransport,vectorMembers,maxVectorMembers,knownModelCalls,knownCurrent:known.text==='晶圓'&&!known.untranslated,outcomes,oneWorker:true,assetCount:names.length,wholeDocumentSemanticAcceptance:false,saveVerified:false};
 }finally{worker.terminate();URL.revokeObjectURL(url);}
};

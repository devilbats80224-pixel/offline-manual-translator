// Diagnostic-only worker. Runs old unprefixed and current first-pass against
// one exact loaded packed model; never included in the product artifact.
import {loadMarianWasmRunner,translateMarianPrimary,translateMarianTraditional,prepareMarianPrimaryInputs,estimateMarianDecoderBudget} from '../src/engine-wasm-core.mjs';
import {Converter} from 'opencc-js/cn2t';
const tc=Converter({from:'cn',to:'tw'}),waiting=new Map();let serial=0;
function request(name){return new Promise((resolve,reject)=>{const id=++serial;waiting.set(id,{resolve,reject});postMessage({type:'asset',id,name});});}
async function load(name){const compressed=await request(name);return new Uint8Array(await new Response(new Response(compressed).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
import {sourceLines} from './native-authored-prose-cases.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
const held=e=>['MARIAN_MODEL_CONTRACT','MARIAN_INPUT_TOKEN_LIMIT','MARIAN_OUTPUT_TOKEN_LIMIT','MARIAN_TARGET_TOKEN_CONFLICT'].includes(e?.code)?e.code:'MODEL_EXECUTION';
const full=sourceLines.join(' '),other=['Table 1: Settings','Voltage','Pressure','Separate column label'];
const roles=[['before',/之前|以前|前|先|再/u],['power',/電源/u],['disconnect',/斷開|中斷|切斷|拔掉|斷電/u],['pressure',/壓力/u],['below',/低於|小於|以下/u],['record',/記錄|紀錄/u],['inspect',/檢查|檢視|查看|確認/u],['wear',/磨損|磨耗/u],['install',/安裝|裝設/u],['model',/CEE-200/u],['gap',/間隙|間距|空隙/u],['cover',/保護蓋|防護蓋|蓋/u],['closed',/關閉|關上|閉合/u]];
const screen=(text,results)=>({nonempty:!!text.trim(),han:/\p{Script=Han}/u.test(text),allDraftsResolved:results.every(r=>r.untranslated!==true),numeric:printedNumericInvariant(full,text).exact,qa:translationIssues(full,text,true),domain:admitsDomainSentence(full,text),conditions:conditionScreen(full,text),brandOrder:exactBrandOrder(full,text),roles:Object.fromEntries(roles.map(([name,re])=>[name,re.test(text)])),fictionalTarget:text.slice(0,900)});
addEventListener('message',async({data})=>{
 if(data.type==='asset-result'){const p=waiting.get(data.id);if(!p)return;waiting.delete(data.id);data.failure?p.reject(Error('asset unavailable')):p.resolve(data.asset);return;}
 if(data.type!=='run')return;
 let owner;
 try{
  owner=await loadMarianWasmRunner(load,new Set(data.resources));
  const terms=parseGlossary(defaultTerms('fab'));
  const process=async(sources,authoredWholeSource=false)=>{
   let requests=0;const begin=performance.now(),results=[],wireDrafts=[];
   for(const source of sources)results.push(await renderText(source,terms,async wire=>{requests++;const draft=await translateMarianPrimary(owner.runner,wire);wireDrafts.push({natural:wire===source,fictionalDraft:draft.slice(0,900)});return draft;},{maintenanceContext:true,documentMaintenanceContext:true,nativePageLines:[...sources,...other],bodyPrintedRole:true,authoredWholeSource}));
   const text=results.map(r=>r.text).join(' ');
   return {requests,elapsedMs:Math.ceil(performance.now()-begin),wireDrafts,...screen(text,results)};
  };
  // The exact old4 / protected whole2 calls already ran in 52313998279.
  // Do not send those unchanged source wires to the model again.
  const outcomes=[{priorRun:'52313998279',priorLegacyRequests:4,whole:await process([full],true)}];
  await owner.dispose();owner=null;postMessage({type:'done',outcomes});
 }catch(e){postMessage({type:'held',code:held(e)});}
 finally{await owner?.dispose();}
});

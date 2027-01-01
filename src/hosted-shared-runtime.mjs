import legacyOfficePins from './legacy-office-pins.json' with {type:'json'};
import {gunzipSync} from 'fflate';
// Only build-pinned public runtime bytes; no file/document input. The
// standalone HTML contains no hosted marker and follows its original path.
const fixed='https://devilbats80224-pixel.github.io/offline-manual-translator/assets/runtime/';
export const hasHostedSharedRuntime=()=>Boolean(globalThis.document?.querySelector('meta[name="paperflow-shared-runtime"]'));
let parsed;const pending=new Map(),wirePending=new Map(),wireFailed=new Set();
const ready=()=>document.readyState!=='loading'?Promise.resolve():new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
export const waitForHostedBoot=ready;
function config(){
 if(parsed)return parsed;const root=document.querySelector('meta[name="paperflow-shared-runtime"]')?.content,local=location.origin+'/offline-manual-translator/assets/runtime/';
 if(!root||(root!==fixed&&!(location.protocol==='http:'&&location.hostname==='127.0.0.1'&&root===local))||!root.startsWith(location.origin+'/'))throw Error('公共本機引擎資產來源不符');
 const groups=JSON.parse(document.querySelector('#paperflow-runtime-manifest')?.textContent??'null');
 if(!groups||!Object.hasOwn(groups,'ocr')||!Object.hasOwn(groups,'translation')||Object.keys(groups).some(g=>!['ocr','translation','native-pdf','native-fonts','legacy-office'].includes(g)))throw Error('公共引擎資料清冊不符');
 const valid=(r,g)=>{
  if(!r||!/^[a-f0-9]{64}\.bin$/u.test(r.name)||r.name.slice(0,64)!==r.sha256||!Number.isSafeInteger(r.bytes)||r.bytes<1||!r.attrs||typeof r.attrs!=='object')return false;
  const a=r.attrs,k=Object.keys(a).sort().join(',');
  if(g==='translation')return r.kind==='utf8'&&k==='data-translation-worker'&&a['data-translation-worker']===''||r.kind==='base64'&&/^[a-z0-9./_-]+$/u.test(a['data-resource']??'')&&Object.keys(a).every(key=>['data-resource','data-resource-index','data-resource-bytes'].includes(key));
  if(g==='ocr')return r.kind==='base64'&&k==='data-ocr'&&/^(?:worker\.js|core\.js|eng\.gz|NOTICE\.txt)$/u.test(a['data-ocr']);
  if(g==='legacy-office'){const pin=legacyOfficePins.files['assets/vendor/zrimo-legacy-office/index_bg.wasm'];return r.kind==='base64'&&k==='data-legacy-office-bytes,data-legacy-office-wasm'&&r.sha256===pin.sha256&&r.bytes===pin.bytes&&a['data-legacy-office-wasm']===pin.sha256&&a['data-legacy-office-bytes']===String(pin.bytes);}
  if(g==='native-pdf')return r.kind==='gzip-utf8'&&k==='data-native-pdf-worker'&&/^[a-f0-9]{64}$/u.test(a['data-native-pdf-worker'])&&Number.isSafeInteger(r.decodedBytes)&&r.decodedBytes>0&&/^[a-f0-9]{64}$/u.test(r.decodedSHA);
  return g==='native-fonts'&&r.kind==='base64'&&k==='data-native-serif-alias,data-native-serif-bytes,data-native-serif-font,data-native-serif-scope,data-native-serif-sha,data-native-serif-version,data-native-serif-weight'&&/^(Regular|Bold)$/u.test(a['data-native-serif-font'])&&a['data-native-serif-version']==='reviewed-native-serif-v1'&&/^[a-f0-9]{64}$/u.test(a['data-native-serif-scope'])&&typeof a['data-native-serif-alias']==='string'&&a['data-native-serif-alias'].length>0&&/^(400|700)$/u.test(a['data-native-serif-weight'])&&a['data-native-serif-sha']===r.sha256&&a['data-native-serif-bytes']===String(r.bytes);
 };
 for(const [g,rows] of Object.entries(groups))if(!Array.isArray(rows)||!rows.length||!rows.every(r=>valid(r,g)))throw Error('公共引擎資產識別不符');
 if(groups['legacy-office']&&groups['legacy-office'].length!==1||groups['native-pdf']&&groups['native-pdf'].length!==1||groups['native-fonts']&&groups['native-fonts'].map(r=>r.attrs['data-native-serif-font']).join(',')!=='Regular,Bold')throw Error('公共 PDF 資產識別不符');
 const wires=new Map();for(const rows of Object.values(groups))for(const row of rows){const prior=wires.get(row.name);if(prior!==undefined&&prior!==row.bytes)throw Error('公共引擎共用資產長度清冊不符');wires.set(row.name,row.bytes);}
 return parsed={root,groups};
}
const base64=bytes=>{if(typeof bytes.toBase64==='function')return bytes.toBase64();const parts=[];for(let i=0;i<bytes.length;i+=24576)parts.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));return parts.join('');};
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
// Browser resources are hints, not rejection criteria. Keep transient wire,
// decoded and base64 storage within a small share of reported memory. Network
// class comes from browser bandwidth/RTT estimates; a constrained link or
// data-saver reduces contention without blocking the full package.
export function hostedRuntimeDownloadLanes(rows,device=globalThis.navigator??{}){
 const jobs=Array.isArray(rows)?rows:[];if(jobs.length<2)return jobs.length;
 const positive=(v,f)=>Number.isFinite(v)&&v>0?v:f;
 const cores=Math.max(1,Math.floor(positive(device.hardwareConcurrency,2)));
 const memoryGiB=positive(device.deviceMemory,Math.max(1,Math.min(4,cores/2)));
 const largest=Math.max(...jobs.map(r=>Math.max(1,positive(r.bytes,1),positive(r.decodedBytes,1))));
 const memoryLanes=Math.max(1,Math.floor(memoryGiB*1024**3*.03/(largest*4)));
 const net=device.connection??{},classFactor=net.effectiveType==='slow-2g'||net.effectiveType==='2g'?1/3:net.effectiveType==='3g'?2/3:1;
 // Data saver is a preference about contention, not a denial or byte cutoff.
 const networkLanes=Math.max(1,Math.ceil(cores*classFactor*(net.saveData ? .5 : 1)));
 return Math.min(jobs.length,cores,memoryLanes,networkLanes);
}
async function verifiedWire({root,r,cache}){
 const url=root+r.name,result=await fetch(url,{method:'GET',credentials:'omit',redirect:'error',cache,referrerPolicy:'no-referrer'});
 if(!result.ok||result.redirected||result.url!==url||!result.body)throw Error('公共引擎資產無法讀取');
 const reader=result.body.getReader(),bytes=new Uint8Array(r.bytes);let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(n+value.length>bytes.length)throw Error('公共引擎資產長度不符');bytes.set(value,n);n+=value.length;}}finally{await reader.cancel().catch(()=>{});}
 const h=await digest(bytes);
 if(n!==bytes.length||h!==r.sha256)throw Error('公共引擎資產指紋不符');
 return bytes;
}
function sharedWire(root,r){
 const key=root+r.name,prior=wirePending.get(key);
 if(prior)return prior;
 // Share concurrent demand, even across translation/OCR/native groups.
 // Do not retain large byte arrays after completion; HTTP cache serves
 // already verified assets, while a failed wire requests a fresh copy once.
 const job=verifiedWire({root,r,cache:wireFailed.has(key)?'reload':'force-cache'}).then(bytes=>{wireFailed.delete(key);return bytes;},error=>{wireFailed.add(key);throw error;});
 wirePending.set(key,job);
 void job.finally(()=>{if(wirePending.get(key)===job)wirePending.delete(key);}).catch(()=>{});
 return job;
}
async function decodeAsset(bytes,r){
 if(r.kind==='gzip-utf8'){
  // The manifest binds both the wire and original worker bytes. Decode only
  // after compressed SHA verification and verify the exact original again.
  const decoded=gunzipSync(bytes,{out:new Uint8Array(r.decodedBytes)});
  if(decoded.length!==r.decodedBytes||await digest(decoded)!==r.decodedSHA)throw Error('公共 PDF 引擎解封指紋不符');
  return decoded;
 }
 return bytes;
}
async function prepareHostedNodes(root,rows){
 // Identical wire assets may be used by several original DOM roles. Plan once,
 // fetch/verify once, and preserve the exact manifest order of every role.
 const unique=new Map();for(const [index,row] of rows.entries()){
  const prior=unique.get(row.name);if(prior)prior.indices.push(index);else unique.set(row.name,{row,indices:[index]});
 }
 const jobs=[...unique.values()],nodes=new Array(rows.length);let next=0,failure;
 const lane=async()=>{
  while(!failure&&next<jobs.length){
   const {row,indices}=jobs[next++];
   try{
    const verified=await sharedWire(root,row);
    for(const i of indices){
     const r=rows[i],bytes=await decodeAsset(verified,r),node=document.createElement('script');node.type='application/octet-stream';
     for(const [k,v] of Object.entries(r.attrs))node.setAttribute(k,v);
     node.textContent=['utf8','gzip-utf8'].includes(r.kind)?new TextDecoder('utf-8',{fatal:true}).decode(bytes):base64(bytes);
     nodes[i]=node;
    }
   }catch(error){failure??=error;}
  }
 };
 // A failure prevents new work. Let already active shared consumers settle
 // before returning so a subsequent retry cannot duplicate live downloads.
 const width=hostedRuntimeDownloadLanes(jobs.map(j=>j.row));await Promise.all(Array.from({length:width},lane));
 if(failure)throw failure;
 if(nodes.some(n=>!n)||nodes.filter(Boolean).length!==rows.length)throw Error('公共引擎資產未完整讀入');
 return nodes;
}
export async function loadHostedAssetGroup(group){
 if(!hasHostedSharedRuntime())return false;if(!['translation','ocr','native-pdf','native-fonts','legacy-office'].includes(group))throw Error('未知公共引擎資源');
 const marker='data-'+group+'-assets-ready';if(document.querySelector('template['+marker+']'))return true;if(pending.has(group))return pending.get(group);
 const job=(async()=>{
  await ready();const {root,groups}=config();if(!groups[group])return false;
  const nodes=await prepareHostedNodes(root,groups[group]),frag=document.createDocumentFragment();
  for(const node of nodes)frag.append(node);
  const mark=document.createElement('template');mark.setAttribute(marker,'');frag.append(mark);document.body.append(frag);return true;
 })();
 pending.set(group,job);try{return await job;}finally{pending.delete(group);}
}

// Never touch an inline offline package or eagerly read public bytes.  A
// prior fully installed tag is reused; hosted groups are SHA-checked before
// publication. A failed transfer leaves the caller's existing fail-closed
// source fallback intact.
export function ensureHostedNativeAsset(group){
 if(!['native-pdf','native-fonts'].includes(group))return Promise.reject(Error('未知 PDF 引擎資源'));
 if(!hasHostedSharedRuntime())return Promise.resolve(false);
 const installed=group==='native-pdf'?document.querySelector('script[data-native-pdf-worker]'):document.querySelectorAll('script[data-native-serif-font]').length===2;
 if(installed)return Promise.resolve(true);
 return loadHostedAssetGroup(group);
}

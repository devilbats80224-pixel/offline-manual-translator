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
 if(!groups||Object.keys(groups).sort().join(',')!=='ocr,translation')throw Error('公共引擎資料清冊不符');
 const valid=(r,g)=>r&&/^[a-f0-9]{64}\.bin$/u.test(r.name)&&r.name.slice(0,64)===r.sha256&&Number.isSafeInteger(r.bytes)&&r.bytes>0&&r.attrs&&typeof r.attrs==='object'&&
  (g==='translation'?(r.kind==='utf8'&&Object.keys(r.attrs).join(',')==='data-translation-worker'&&r.attrs['data-translation-worker']===''||r.kind==='base64'&&/^[a-z0-9./_-]+$/u.test(r.attrs['data-resource']??'')&&Object.keys(r.attrs).every(k=>['data-resource','data-resource-index','data-resource-bytes'].includes(k))):r.kind==='base64'&&Object.keys(r.attrs).join(',')==='data-ocr'&&/^(?:worker\.js|core\.js|eng\.gz|NOTICE\.txt)$/u.test(r.attrs['data-ocr']));
 for(const [g,rows] of Object.entries(groups))if(!Array.isArray(rows)||!rows.length||!rows.every(r=>valid(r,g)))throw Error('公共引擎資產識別不符');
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
     const r=rows[i],bytes=verified,node=document.createElement('script');node.type='application/octet-stream';
     for(const [k,v] of Object.entries(r.attrs))node.setAttribute(k,v);
     node.textContent=r.kind==='utf8'?new TextDecoder('utf-8',{fatal:true}).decode(bytes):base64(bytes);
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
 if(!hasHostedSharedRuntime())return false;if(!['translation','ocr'].includes(group))throw Error('未知公共引擎資源');
 const marker='data-'+group+'-assets-ready';if(document.querySelector('template['+marker+']'))return true;if(pending.has(group))return pending.get(group);
 const job=(async()=>{
  await ready();const {root,groups}=config();if(!groups[group])return false;
  const nodes=await prepareHostedNodes(root,groups[group]),frag=document.createDocumentFragment();
  for(const node of nodes)frag.append(node);
  const mark=document.createElement('template');mark.setAttribute(marker,'');frag.append(mark);document.body.append(frag);return true;
 })();
 pending.set(group,job);try{return await job;}finally{pending.delete(group);}
}

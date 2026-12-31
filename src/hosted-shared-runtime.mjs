// Only build-pinned public runtime bytes; no file/document input. The
// standalone HTML contains no hosted marker and follows its original path.
const fixed='https://devilbats80224-pixel.github.io/offline-manual-translator/assets/runtime/';
export const hasHostedSharedRuntime=()=>Boolean(globalThis.document?.querySelector('meta[name="paperflow-shared-runtime"]'));
let parsed;const pending=new Map();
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
 return parsed={root,groups};
}
const base64=bytes=>{if(typeof bytes.toBase64==='function')return bytes.toBase64();const parts=[];for(let i=0;i<bytes.length;i+=24576)parts.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));return parts.join('');};
async function exactAsset({root,r}){
 const url=root+r.name,result=await fetch(url,{method:'GET',credentials:'omit',redirect:'error',cache:'force-cache',referrerPolicy:'no-referrer'});
 if(!result.ok||result.redirected||result.url!==url||!result.body)throw Error('公共引擎資產無法讀取');
 const reader=result.body.getReader(),bytes=new Uint8Array(r.bytes);let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(n+value.length>bytes.length)throw Error('公共引擎資產長度不符');bytes.set(value,n);n+=value.length;}}finally{await reader.cancel().catch(()=>{});}
 const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 if(n!==bytes.length||h!==r.sha256)throw Error('公共引擎資產指紋不符');
 return bytes;
}
export async function loadHostedAssetGroup(group){
 if(!hasHostedSharedRuntime())return false;if(!['translation','ocr'].includes(group))throw Error('未知公共引擎資源');
 const marker='data-'+group+'-assets-ready';if(document.querySelector('template['+marker+']'))return true;if(pending.has(group))return pending.get(group);
 const job=(async()=>{await ready();const {root,groups}=config(),frag=document.createDocumentFragment();for(const r of groups[group]){const bytes=await exactAsset({root,r}),node=document.createElement('script');node.type='application/octet-stream';for(const [k,v] of Object.entries(r.attrs))node.setAttribute(k,v);node.textContent=r.kind==='utf8'?new TextDecoder('utf-8',{fatal:true}).decode(bytes):base64(bytes);frag.append(node);}const mark=document.createElement('template');mark.setAttribute(marker,'');frag.append(mark);document.body.append(frag);return true;})();pending.set(group,job);try{return await job;}finally{pending.delete(group);}
}

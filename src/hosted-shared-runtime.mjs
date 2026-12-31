import {gunzipSync} from 'fflate';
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
 if(!groups||!Object.hasOwn(groups,'ocr')||!Object.hasOwn(groups,'translation')||Object.keys(groups).some(g=>!['ocr','translation','native-pdf','native-fonts'].includes(g)))throw Error('公共引擎資料清冊不符');
 const valid=(r,g)=>{
  if(!r||!/^[a-f0-9]{64}\.bin$/u.test(r.name)||r.name.slice(0,64)!==r.sha256||!Number.isSafeInteger(r.bytes)||r.bytes<1||!r.attrs||typeof r.attrs!=='object')return false;
  const a=r.attrs,k=Object.keys(a).sort().join(',');
  if(g==='translation')return r.kind==='utf8'&&k==='data-translation-worker'&&a['data-translation-worker']===''||r.kind==='base64'&&/^[a-z0-9./_-]+$/u.test(a['data-resource']??'')&&Object.keys(a).every(key=>['data-resource','data-resource-index','data-resource-bytes'].includes(key));
  if(g==='ocr')return r.kind==='base64'&&k==='data-ocr'&&/^(?:worker\.js|core\.js|eng\.gz|NOTICE\.txt)$/u.test(a['data-ocr']);
  if(g==='native-pdf')return r.kind==='gzip-utf8'&&k==='data-native-pdf-worker'&&/^[a-f0-9]{64}$/u.test(a['data-native-pdf-worker'])&&Number.isSafeInteger(r.decodedBytes)&&r.decodedBytes>0&&/^[a-f0-9]{64}$/u.test(r.decodedSHA);
  return g==='native-fonts'&&r.kind==='base64'&&k==='data-native-serif-alias,data-native-serif-bytes,data-native-serif-font,data-native-serif-scope,data-native-serif-sha,data-native-serif-version,data-native-serif-weight'&&/^(Regular|Bold)$/u.test(a['data-native-serif-font'])&&a['data-native-serif-version']==='reviewed-native-serif-v1'&&/^[a-f0-9]{64}$/u.test(a['data-native-serif-scope'])&&typeof a['data-native-serif-alias']==='string'&&a['data-native-serif-alias'].length>0&&/^(400|700)$/u.test(a['data-native-serif-weight'])&&a['data-native-serif-sha']===r.sha256&&a['data-native-serif-bytes']===String(r.bytes);
 };
 for(const [g,rows] of Object.entries(groups))if(!Array.isArray(rows)||!rows.length||!rows.every(r=>valid(r,g)))throw Error('公共引擎資產識別不符');
 if(groups['native-pdf']&&groups['native-pdf'].length!==1||groups['native-fonts']&&groups['native-fonts'].map(r=>r.attrs['data-native-serif-font']).join(',')!=='Regular,Bold')throw Error('公共 PDF 資產識別不符');
 return parsed={root,groups};
}
const base64=bytes=>{if(typeof bytes.toBase64==='function')return bytes.toBase64();const parts=[];for(let i=0;i<bytes.length;i+=24576)parts.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));return parts.join('');};
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
async function exactAsset({root,r}){
 const url=root+r.name,result=await fetch(url,{method:'GET',credentials:'omit',redirect:'error',cache:'force-cache',referrerPolicy:'no-referrer'});
 if(!result.ok||result.redirected||result.url!==url||!result.body)throw Error('公共引擎資產無法讀取');
 const reader=result.body.getReader(),bytes=new Uint8Array(r.bytes);let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(n+value.length>bytes.length)throw Error('公共引擎資產長度不符');bytes.set(value,n);n+=value.length;}}finally{await reader.cancel().catch(()=>{});}
 const h=await digest(bytes);
 if(n!==bytes.length||h!==r.sha256)throw Error('公共引擎資產指紋不符');
 if(r.kind==='gzip-utf8'){
  // The manifest binds both the wire and original worker bytes. Decode only
  // after compressed SHA verification and verify the exact original again.
  const decoded=gunzipSync(bytes,{out:new Uint8Array(r.decodedBytes)});
  if(decoded.length!==r.decodedBytes||await digest(decoded)!==r.decodedSHA)throw Error('公共 PDF 引擎解封指紋不符');
  return decoded;
 }
 return bytes;
}
export async function loadHostedAssetGroup(group){
 if(!hasHostedSharedRuntime())return false;if(!['translation','ocr','native-pdf','native-fonts'].includes(group))throw Error('未知公共引擎資源');
 const marker='data-'+group+'-assets-ready';if(document.querySelector('template['+marker+']'))return true;if(pending.has(group))return pending.get(group);
 const job=(async()=>{await ready();const {root,groups}=config();if(!groups[group])return false;const frag=document.createDocumentFragment();for(const r of groups[group]){const bytes=await exactAsset({root,r}),node=document.createElement('script');node.type='application/octet-stream';for(const [k,v] of Object.entries(r.attrs))node.setAttribute(k,v);node.textContent=['utf8','gzip-utf8'].includes(r.kind)?new TextDecoder('utf-8',{fatal:true}).decode(bytes):base64(bytes);frag.append(node);}const mark=document.createElement('template');mark.setAttribute(marker,'');frag.append(mark);document.body.append(frag);return true;})();pending.set(group,job);try{return await job;}finally{pending.delete(group);}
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

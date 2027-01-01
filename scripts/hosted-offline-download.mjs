// Self-contained browser bootstrap; only the authored same-site immutable
// recipe paths are fetched. Every wire and rebuilt segment is verified.
export async function offlineDownloadParts(recipe,env=globalThis,onProgress=()=>{},write,{retry=false}={}){
 const digest=async b=>Array.from(new Uint8Array(await env.crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
 const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v),num=v=>Number.isSafeInteger(v)&&v>0;
 if(recipe?.schema!=='paperflow-offline-assembled-v1'||!hex(recipe.sha256)||!num(recipe.bytes)||!Array.isArray(recipe.parts)||!recipe.parts.length||typeof write!=='function')throw Error('離線檔案清冊不符');
 const root=env.location.origin+'/offline-manual-translator/';
 let done=0;const remaining=new Map(),reused=new Map();
 for(const part of recipe.parts)remaining.set(part?.path,(remaining.get(part?.path)??0)+1);
 for(const part of recipe.parts){
  const path=part?.path,match=typeof path==='string'&&/^assets\/(?:runtime\/([a-f0-9]{64})\.(?:bin|js)|core-frames\/[a-f0-9]{64}-([a-f0-9]{64})\.bin)$/u.exec(path);
  if(!match||(match[1]??match[2])!==part.wireSHA||!hex(part.sha256)||!num(part.wireBytes)||!num(part.bytes)||!['raw','gzip','base64'].includes(part.kind))throw Error('離線檔案分段識別不符');
  let wire=reused.get(path);
  if(!wire){
   const url=root+path,res=await env.fetch(url,{method:'GET',credentials:'omit',redirect:'error',cache:retry?'reload':'force-cache',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||res.url!==url||!res.body)throw Error('離線檔案分段無法讀取');
   const reader=res.body.getReader();wire=new Uint8Array(part.wireBytes);let n=0;
   try{for(;;){const {done,value}=await reader.read();if(done)break;if(n+value.length>wire.length)throw Error('離線檔案分段長度不符');wire.set(value,n);n+=value.length;}}finally{await reader.cancel().catch(()=>{});}
   if(n!==wire.length||await digest(wire)!==part.wireSHA)throw Error('離線檔案分段指紋不符');
   if(remaining.get(path)>1)reused.set(path,wire);
  }else if(wire.length!==part.wireBytes)throw Error('離線檔案共用分段長度不符');
  const left=remaining.get(path)-1;remaining.set(path,left);if(!left)reused.delete(path);
  let bytes;
  if(part.kind==='raw')bytes=wire;
  else if(part.kind==='gzip')bytes=new Uint8Array(await new env.Response(new env.Blob([wire]).stream().pipeThrough(new env.DecompressionStream('gzip'))).arrayBuffer());
  else {const out=new Uint8Array(4*Math.ceil(wire.length/3));let at=0;for(let p=0;p<wire.length;p+=24576){const s=env.btoa(String.fromCharCode(...wire.subarray(p,p+24576)));for(let i=0;i<s.length;i++)out[at++]=s.charCodeAt(i);}bytes=out;}
  if(bytes.length!==part.bytes||await digest(bytes)!==part.sha256||done+bytes.length>recipe.bytes)throw Error('離線檔案重建指紋不符');
  await write(bytes);done+=bytes.length;onProgress(done,recipe.bytes);
 }
 if(done!==recipe.bytes)throw Error('離線檔案不完整');
 return done;
}
export function hostedOfflineDownloadBootstrap(){
 const install=function(downloadParts){
  const link=document.getElementById('paperflow-offline-download'),note=document.getElementById('paperflow-offline-progress'),data=document.getElementById('paperflow-offline-recipe');if(!link||!note||!data)return;
  let pending=false,retry=false;
  link.addEventListener('click',async event=>{
   event.preventDefault();if(pending)return;pending=true;link.setAttribute('aria-disabled','true');
   const parts=[];let directory=null,handle=null,writer=null,name=null,object=null;
   try{
    const recipe=JSON.parse(data.textContent);note.textContent='正在準備完整離線檔案…';
    try{directory=await navigator.storage?.getDirectory?.();if(directory){name='paperflow-offline-'+crypto.randomUUID()+'.html';handle=await directory.getFileHandle(name,{create:true});writer=await handle.createWritable();}}catch{writer=null;}
    note.dataset.downloadMode=writer?'opfs':'blob';
    await downloadParts(recipe,globalThis,(done,total)=>{note.textContent='下載完整離線檔案 '+Math.round(done/total*100)+'%';},bytes=>writer?writer.write(bytes):parts.push(bytes),{retry});
    let file;if(writer){await writer.close();writer=null;file=await handle.getFile();}else file=new Blob(parts,{type:'text/html;charset=utf-8'});
    if(file.size!==recipe.bytes)throw Error('離線檔案不完整');
    object=URL.createObjectURL(file);const a=document.createElement('a');a.href=object;a.download='維修手冊_離線翻譯.html';document.body.append(a);a.click();a.remove();
    const url=object,dir=directory,temp=name;object=null;directory=null;
    setTimeout(()=>{URL.revokeObjectURL(url);if(dir&&temp)void dir.removeEntry(temp).catch(()=>{});},60000);
    retry=false;note.textContent='完整離線 HTML 已準備並送出下載。';
   }catch{retry=true;note.textContent='離線檔案尚未完整下載，請重試。';}
   finally{if(writer)await writer.abort().catch(()=>{});if(object)URL.revokeObjectURL(object);if(directory&&name)await directory.removeEntry(name).catch(()=>{});pending=false;link.removeAttribute('aria-disabled');}
  });
 };
 return '('+install.toString()+')('+offlineDownloadParts.toString()+');';
}

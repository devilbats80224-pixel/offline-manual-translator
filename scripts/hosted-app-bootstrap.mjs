import {publicAppCachePolicy} from '../src/public-app-cache.mjs';
// Ordinary hosted first screen is usable without acquiring the large app.
// Source files are held only as in-memory File references until the exact
// existing application attaches its handlers. SOP bridges retain the legacy
// parser-ordered startup, because their initial handshake is external.
// Browser reload semantics can revalidate a dynamically inserted script even
// if an immutable HTTP asset is still cached. Fetch exactly the same build-
// pinned public bytes in force-cache mode before executing them once. Browser
// Subresource Integrity authenticates decoded bytes; no document is sent and
// the optional single app-owned public byte cache avoids unreliable browser HTTP eviction.
export async function exactHostedAppObjectURL(config,retry=false,env=globalThis,cachePolicy=publicAppCachePolicy){
 const url=new env.URL(config.appURL,env.location.href),match=/^\/offline-manual-translator\/assets\/runtime\/([a-f0-9]{64})\.js$/u.exec(url.pathname);
 const integrity=match&&'sha256-'+env.btoa(String.fromCharCode(...match[1].match(/../gu).map(x=>parseInt(x,16))));
 if(url.origin!==env.location.origin||url.search||url.hash||!match||config.appIntegrity!==integrity)throw Error('公共程式資產識別不符');
 if(typeof env.fetch!=='function'||typeof env.URL.createObjectURL!=='function'||typeof env.Request!=='function'||!('integrity' in env.Request.prototype))return null;
 const policy=cachePolicy(env),cache=await policy.open();
 if(cache&&!retry){const bytes=await policy.read(cache,url.href,match[1]);if(bytes)return env.URL.createObjectURL(new env.Blob([bytes],{type:'text/javascript'}));}
 const response=await env.fetch(url.href,{method:'GET',credentials:'omit',redirect:'error',cache:cache?'no-store':retry?'reload':'force-cache',referrerPolicy:'no-referrer',integrity});
 if(!response.ok||response.redirected||response.url!==url.href)throw Error('公共程式資產無法讀取');
 const payload=await response.blob();if(!payload.size)throw Error('公共程式資產未完成');
 if(cache)try{await policy.install(cache,url.href,match[1],await payload.arrayBuffer());}catch{/* Cache failure never blocks executing already SRI-verified network bytes. */}
 return env.URL.createObjectURL(new env.Blob([payload],{type:'text/javascript'}));
}
export function hostedAppBootstrap(){
 const fn=function(exactHostedAppObjectURL){
  const appTemplate=document.getElementById('paperflow-hosted-app'),bootTemplate=document.getElementById('paperflow-hosted-boot');
  const exactScript=appTemplate.content.querySelector('script');
  const config={appURL:exactScript.getAttribute('src'),appIntegrity:exactScript.getAttribute('integrity'),appMarkup:appTemplate.innerHTML,bootMarkup:bootTemplate.innerHTML};
  const root=document.documentElement;
  if(root.dataset.sopFullBridge==='v1'||root.dataset.sopPdfBridge==='v1'||location.pathname==='/sop-browser/'){
   document.write(config.appMarkup+config.bootMarkup);return;
  }
  // Existing small Tesseract frontend/license script remains parser-ordered;
  // no OCR worker, language data or inference is started by loading it.
  document.write(config.bootMarkup);
  let state='idle',pending=null,hardFailure=false,queued=[],standardFiles=[];
  const panel=document.createElement('div');panel.className='hosted-app-loading';panel.hidden=true;
  const message=document.createElement('span');message.setAttribute('role','status');message.setAttribute('aria-live','polite');
  const retry=document.createElement('button');retry.type='button';retry.textContent='重試載入';retry.hidden=true;
  panel.append(message,retry);const drop=document.getElementById('drop');(drop?.parentNode??document.body).insertBefore(panel,drop??null);
  const update=(text,showRetry=false)=>{panel.hidden=false;message.textContent=text;retry.hidden=!showRetry;root.dataset.paperflowHostedAppState=state;};
  const missingFiles=()=>update('已載入工具，但瀏覽器未能保留原選取檔案，請重新選取文件。',false);
  function fileEvent(target,files){
   try{
    if(Array.from(target.files??[]).some((file,i)=>file!==files[i])||target.files?.length!==files.length){
     const dt=new DataTransfer();for(const f of files)dt.items.add(f);target.files=dt.files;
    }
    if(target.files?.length!==files.length||Array.from(target.files).some((f,i)=>f.name!==files[i].name||f.size!==files[i].size||f.type!==files[i].type||f.lastModified!==files[i].lastModified)){missingFiles();return;}
    target.dispatchEvent(new Event('change',{bubbles:true,cancelable:false}));
   }catch{missingFiles();}
  }
  const remove=()=>{for(const [event,handler] of listeners)document.removeEventListener(event,handler,true);};
  function start(){
   if(state==='ready'||hardFailure)return pending??Promise.resolve(state==='ready');
   if(pending)return pending;
   const retrying=state==='retry';state='loading';update('正在載入本機翻譯工具，已選取文件不會上傳。');
   const script=document.createElement('script');script.referrerPolicy='no-referrer';script.async=true;let objectURL=null;
   const release=()=>{if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}};
   const job=new Promise(resolve=>{
    script.onerror=()=>{release();script.remove();state='retry';update('工具載入未完成。你可以重試，不需重新選取已保留的文件。',true);resolve(false);};
    script.onload=()=>{
     release();if(root.dataset.paperflowAppReady!=='true'){
      // A partially executed application is not safe to execute again:
      // keep the message visible, do not duplicate its listeners.
      hardFailure=true;state='failed';update('工具未能完成啟動。請重新整理網頁後再選取文件。');resolve(false);return;
     }
     state='ready';root.dataset.paperflowHostedAppState=state;remove();panel.hidden=true;
     const actions=queued,files=standardFiles;queued=[];standardFiles=[];for(const action of actions)try{action();}catch{update('有一項操作未能完成，請再試一次。');}
     if(files.length){const picker=document.getElementById('file');if(picker)fileEvent(picker,files);else missingFiles();}
     resolve(true);
    };
    void exactHostedAppObjectURL(config,retrying).then(src=>{
     if(src){objectURL=src;script.src=src;}else{script.src=config.appURL;script.integrity=config.appIntegrity;}
     document.head.append(script);
    }).catch(()=>script.onerror());
   });
   pending=job;void job.finally(()=>{if(pending===job)pending=null;});return job;
  }
  function queue(action){queued.push(action);void start();}
  retry.onclick=()=>void start();
  function click(e){
   if(e.target===retry||panel.contains(e.target))return;
   const t=e.target?.closest?.('button,input,select,textarea,label');
   if(!t||t.disabled||t.hidden)return;
   const input=t.tagName==='LABEL'?t.control:t;
   if(input?.tagName==='INPUT'&&input.type==='file'){
    // Preserve the real user gesture and native OS file picker. Actual
    // change is queued if application transfer has not finished.
    void start();return;
   }
   if(t.tagName==='BUTTON'||t.tagName==='LABEL'||input?.type==='checkbox'||input?.type==='radio'){
    e.preventDefault();e.stopImmediatePropagation();queue(()=>t.click());
   }else void start();
  }
  function change(e){
   const target=e.target;if(!['INPUT','SELECT','TEXTAREA'].includes(target?.tagName))return;
   if(target.tagName==='INPUT'&&target.type==='file'){
    if(e.type!=='change')return;
    const files=Array.from(target.files??[]);if(!files.length)return;
    e.stopImmediatePropagation();if(target.id==='file'){standardFiles.push(...files);void start();}else queue(()=>fileEvent(target,files));return;
   }
   const value=target.value,checked=target.checked;
   e.stopImmediatePropagation();queue(()=>{if(target.type==='checkbox'||target.type==='radio')target.checked=checked;else target.value=value;target.dispatchEvent(new Event(e.type,{bubbles:true}));});
  }
  function drag(e){if(!e.target?.closest?.('#drop'))return;e.preventDefault();}
  function dropHandler(e){
   const target=e.target?.closest?.('#drop');if(!target)return;e.preventDefault();e.stopImmediatePropagation();
   const files=Array.from(e.dataTransfer?.files??[]);if(files.length){standardFiles.push(...files);void start();}
  }
  const listeners=[['click',click],['change',change],['input',change],['dragover',drag],['drop',dropHandler]];
  for(const [event,handler] of listeners)document.addEventListener(event,handler,true);
  root.dataset.paperflowHostedAppState='idle';
 };
 return '('+fn.toString()+')((config,retry)=>('+exactHostedAppObjectURL.toString()+')(config,retry,globalThis,'+publicAppCachePolicy.toString()+'));';
}

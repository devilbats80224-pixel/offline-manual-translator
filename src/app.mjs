import {defaultTerms} from './glossary.mjs';
import {openEngine} from './engine.mjs';
import {glossarySeed,parseGlossary,splitLong,renderText,makeExport,escapeHTML} from './core.mjs';
import {openLayout} from './layout.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
// Direct registration avoids importing a worker from an opaque file:// origin.
globalThis.pdfjsWorker={WorkerMessageHandler};
const $=id=>document.getElementById(id);
const status=(t,bad=false)=>{$('status').textContent=t;$('status').dataset.bad=String(bad);};
let pdfNotes, doc, file, session, data=[], done=false, busy=false, cancelled=false, stopHandle, translatedCache=new Map();
$('terms').value=glossarySeed;
let lastPreset='fab';
$('profile').addEventListener('change',()=>{
  if($('terms').value!==defaultTerms(lastPreset)&&!confirm('切換會用新預設取代目前術語表。確定？')){
    $('profile').value=lastPreset;return;
  }
  lastPreset=$('profile').value;$('terms').value=defaultTerms(lastPreset);
});
let inFilePreview=false;
const setButtons=()=>{$('go').disabled=busy||!session||!doc||done;$('save').disabled=busy||!done;$('reading').disabled=busy||!done;$('stop').disabled=!busy||!stopHandle;$('prep').disabled=busy||!!session;$('file').disabled=busy;$('terms').disabled=busy;$('profile').disabled=busy;};
function fileName(s,suffix){const raw=s.replace(/\.[^.]+$/u,'');return raw.replace(/[<>:"/\\|?*\x00-\x1f]/gu,'_')+suffix;}
function download(blob,name){
  const u=URL.createObjectURL(blob);const link=document.createElement('a');link.href=u;link.download=name;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),30_000);
}
function showSupport(){
  if(!globalThis.WebAssembly)status('瀏覽器不支援本機翻譯執行環境。',true);
  else status('本檔已內嵌語言模型；不用連網下載。按「啟動內嵌翻譯」。');
}
$('prep').addEventListener('click',async()=>{
  busy=true;setButtons();
  try{
    session=await openEngine((phase,name)=>{if(name)status('正在讀取檔內的翻譯資源… '+name);});
    const check=await session.translate('Safety check');
    if(!/[\u3400-\u9fff]/u.test(check))throw Error('本機引擎試譯未回傳中文。');
    status('本機翻譯已啟用。檔案只在這台電腦處理。');
  }catch(e){session=null;status('本機翻譯無法啟用：'+e.message,true);}
  finally{busy=false;setButtons();}
});
async function pick(f){
  if(busy||!f)return;
  file=f;doc=null;didReset();busy=true;setButtons();$('filename').textContent=f.name;status('讀取文件結構…');
  try{
    doc=await openLayout(f,(p,n)=>{status('本機檢查 PDF：'+p+'/'+n+' 頁');});
    pdfNotes=doc.notes;$('notes').textContent=pdfNotes;
    const size=doc.sections.reduce((s,p)=>s+p.units.length,0);
    status('讀到 '+doc.sections.length+' 個頁面／區塊、'+size+' 段可處理文字。'+(session?'可以開始。':'請先啟用本機翻譯。'));
  }catch(e){status(e.message,true);}
  finally{busy=false;setButtons();}
}
function didReset(){cancelled=false;done=false;data=[];translatedCache=new Map();$('notes').textContent='';$('results').replaceChildren();$('progress').value=0;$('count').textContent='0 / 0';}
$('file').addEventListener('change',e=>pick(e.currentTarget.files?.[0]));
$('drop').addEventListener('dragover',e=>{e.preventDefault();if(!busy)$('drop').dataset.over='true';});
$('drop').addEventListener('dragleave',()=>{$('drop').dataset.over='false';});
$('drop').addEventListener('drop',e=>{e.preventDefault();$('drop').dataset.over='false';if(e.dataTransfer.files?.length===1)pick(e.dataTransfer.files[0]);else status('一次請拖一份文件。',true);});
$('go').addEventListener('click',async()=>{
  if(!doc||!session||busy)return;
  let terms;
  try{terms=parseGlossary($('terms').value);}catch(e){status(e.message,true);return;}
  const stamp=$('terms').value; $('issues').hidden=true; $('overflow').hidden=true;
  if(data.length&&stamp!==inFilePreview){data=[];translatedCache.clear();$('results').replaceChildren();}
  inFilePreview=stamp;
  cancelled=false;busy=true;stopHandle=new AbortController();setButtons();
  $('progress').max=doc.sections.length;$('progress').value=data.length;
  try{
    for(let i=data.length;i<doc.sections.length;i++){
      if(cancelled)break;
      const s=doc.sections[i], lines=[],texts=[];
      let caution=false,review=false;
      for(const u of s.units){
        let a=translatedCache.get(u.text);
        if(!a){
          const pieces=[];
          for(const part of splitLong(u.text)){
            if(cancelled)throw new DOMException('已暫停','AbortError');
            const val=await renderText(part,terms,x=>session.translate(x,{signal:stopHandle.signal}));
            pieces.push(val);
          }
          a={text:pieces.map(z=>z.text).join(' '),caution:pieces.some(z=>z.caution),review:pieces.some(z=>z.review)};
          translatedCache.set(u.text,a);
        }
        u.put(a.text);lines.push(u.text);texts.push(a.text);caution||=a.caution;review||=a.review;
        if(lines.length%4===0)await new Promise(r=>setTimeout(r,0));
      }
      const entry={label:s.label,lines,result:texts,caution,review};
      data.push(entry);
      const tag=document.createElement('section');
      tag.innerHTML='<h3>'+escapeHTML(s.label)+'</h3>'+(caution||review?'<small>請核對原文'+(review?' · 已保護術語後重新拆句':' · 含安全或條件用語')+'</small>':'')+'<pre>'+escapeHTML(texts.join('\n'))+'</pre><details><summary>看原文</summary><pre>'+escapeHTML(lines.join('\n'))+'</pre></details>';
      $('results').append(tag);
      $('progress').value=data.length;$('count').textContent=data.length+' / '+doc.sections.length;
      status('已完成 '+data.length+' / '+doc.sections.length+'，下方可先閱讀。');
      await new Promise(r=>setTimeout(r,0));
    }
    done=data.length===doc.sections.length;
    if(done)status('全文字層翻譯完成。可匯出原格式，或下載中英對照。');
    else status('已暫停。按「開始／繼續翻譯」可以從下一個未完成區塊接上。');
  }catch(e){status(cancelled||e.name==='AbortError'?'已暫停。可續翻，已完成的區塊仍在。':'翻譯未完成：'+e.message+'。已完成的區塊已保留。',!cancelled);}
  finally{stopHandle=null;busy=false;setButtons();}
});
$('stop').addEventListener('click',()=>{cancelled=true;stopHandle?.abort();});
$('save').addEventListener('click',async()=>{
  if(!done||busy)return;
  busy=true;setButtons();status('在本機重建原檔格式…');
  try{
    const out=await doc.export();const overflow=out.overflow??[];const ext=file.name.split('.').at(-1).toLowerCase();
    download(out.blob??out,fileName(file.name,(overflow.length?'_繁中_有待排版':'_繁中')+'.'+ext));
    if(overflow.length){
      $('issues').hidden=false;$('issues').textContent='有 '+overflow.length+' 行放不進原位置，PDF 原處保留英文。'+overflow.slice(0,12).map(x=>'\n第 '+x.page+' 頁：'+x.source+' → '+x.translation).join('');
      $('overflow').hidden=false;
      $('overflow').onclick=()=>download(new Blob([JSON.stringify(overflow,null,2)],{type:'application/json'}),fileName(file.name,'_待排版清單.json'));
      status('已匯出 PDF 草稿；不可當成已全頁排好。');
    }else status('已匯出。翻譯僅供閱讀，維修仍須核對核准的現行原文。');
  }catch(e){status('匯出失敗：'+e.message,true);}
  finally{busy=false;setButtons();}
});
$('reading').addEventListener('click',()=>{if(done) download(new Blob([makeExport(file.name,data)],{type:'text/html;charset=utf-8'}),fileName(file.name,'_中英閱讀.html'));});
showSupport();setButtons();

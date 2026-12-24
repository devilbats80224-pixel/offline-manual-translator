// Test-only readiness and passive typed intake witness. Never reads file names,
// document text, worker payloads, credentials or arbitrary error messages.
export const nativeReadingBudgetMs=35000;
export async function offerNativeReadingWithinBudget({file,results,expect,fixture,localized,setGate,now=()=>performance.now()}){
 const until=now()+nativeReadingBudgetMs;
 const remaining=()=>{const n=Math.floor(until-now());if(n<=0)throw Error('Native reading budget exhausted');return n;};
 setGate('file-ready');
 await expect(file).toBeEnabled({timeout:remaining()});
 setGate('file-input');
 await file.setInputFiles({name:'Native-PDF-Synthetic.pdf',mimeType:'application/pdf',buffer:fixture},{timeout:remaining()});
 setGate('translated-ui');
 await expect(results).toContainText(localized,{timeout:remaining()});
}

export function installNativePreReadingWitness(){
 const started=performance.now(),now=()=>Math.max(0,Math.min(600000,Math.floor(performance.now()-started)));
 const timeline=[];let last='',stopped=false,overflows=0;
 const el=id=>document.getElementById(id);
 const memory=s=>s==='已讀回瀏覽器的本機詞句記憶。'?'ready':s.includes('無法確認')?'unavailable':s?'other':'absent';
 const history=s=>s.includes('無法讀取本機翻譯紀錄')?'unavailable':/^本機有 \d+ 份翻譯紀錄。/u.test(s)?'ready':s?'other':'absent';
 function phase(s){
  if(/^讀取 /u.test(s))return 'source-read';
  if(/：正在本機檢查 PDF \d+\/\d+ 頁$/u.test(s))return 'source-pdf-check';
  if(/^讀到 \d+ 份、/u.test(s))return 'source-loaded';
  if(/^正在(?:等|讀)本檔案內嵌/u.test(s))return 'engine-assets';
  if(/^本機翻譯已啟用/u.test(s))return 'engine-ready';
  if(/：翻譯第 \d+ \/ \d+ 頁或區塊。$/u.test(s))return 'body-translating';
  if(/^已(?:處理文字層|沿用)/u.test(s))return 'body-ready';
  if(/^正在處理圖片/u.test(s))return 'image-processing';
  if(/^離線辨識圖片/u.test(s))return 'image-recognition';
  return s?'other':'absent';
 }
 function sample(){
  if(stopped)return;
  const file=el('file'),status=el('status'),results=el('results'),
   tabs=Array.from(document.querySelectorAll('#queue .doc-tab')).slice(0,8),
   state={file:!file?'absent':file.disabled?'disabled':'enabled',memory:memory(el('memory-status')?.textContent??''),
    history:history(el('history-status')?.textContent??'')==='unavailable'?'unavailable':history(el('history-count')?.textContent??''),
    phase:phase(status?.textContent??''),bad:status?.dataset.bad==='true',
    queue:tabs.map(t=>t.dataset.stage==='ready'?'ready':t.dataset.stage==='pending'?'pending':'other'),
    bodyPresent:!!results?.textContent?.trim(),saveEnabled:el('save')?.disabled===false};
  const key=JSON.stringify(state);
  if(key===last)return;last=key;
  if(timeline.length<80)timeline.push({atMs:now(),...state});else overflows=Math.min(10000,overflows+1);
 }
 const timer=setInterval(sample,200);
 Object.defineProperty(globalThis,'__nativePreReadingWitness',{value(){if(!stopped){sample();stopped=true;clearInterval(timer);}return {elapsedMs:now(),overflows,timeline};},configurable:true});
 sample();
}

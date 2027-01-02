import {pdfjs} from './read.mjs';
import {pipePDF} from './layout.mjs';

import {openLocalPdfBlob} from './local-pdf-range-source.mjs';
export function initFinishedPair(){
 const $=id=>document.getElementById('pair-'+id);
 const root=document.getElementById('finished-pair'),source=$('source'),translation=$('translation'),
       open=$('open'),clear=$('clear'),stage=$('stage'),page=$('page'),range=$('range'),status=$('status');
 let documents=[],pairVersion=0,renderVersion=0,paint=[],working=false;
 const say=(message)=>{status.textContent=message;};
 const split=()=>stage.style.setProperty('--pair-split',range.value+'%');
 const hide=()=>{stage.dataset.ready='false';};
 const cancelPaint=()=>{for(const job of paint)job.cancel();paint=[];};
 const reset=()=>{
  pairVersion++;renderVersion++;cancelPaint();hide();
  page.replaceChildren();page.disabled=true;range.disabled=true;working=false;open.disabled=false;
  // PDF.js's bundled fake worker can throw if it is destroyed mid-bootstrap.
  for(const task of documents)void task.promise
   .then(()=>task.destroy(),()=>task.destroy()).catch(()=>{});
  documents=[];
  for(const id of ['before','after'])$(id).width=1;
 };
 async function render(pdfs,number,version){
  const rendering=++renderVersion;
  cancelPaint();hide();range.disabled=true;
  say('正在載入第 '+number+' 頁…');
  try{
   const pages=await Promise.all(pdfs.map(pdf=>pdf.getPage(number)));
   if(version!==pairVersion||rendering!==renderVersion)return;
   const [original,translated]=pages.map(p=>p.getViewport({scale:1}));
   if(original.rotation!==translated.rotation||Math.abs(original.width-translated.width)>0.5||Math.abs(original.height-translated.height)>0.5){say('第 '+number+' 頁的尺寸或方向不同，無法對照。');return;}
   // Render at the actual available display width and device density. The
   // page itself and the native browser allocation decide the usable size.
   const displayWidth=stage.getBoundingClientRect().width||root.getBoundingClientRect().width||original.width;
   const scale=displayWidth*(globalThis.devicePixelRatio||1)/original.width;
   const buffers=pages.map((pdfPage)=>{
    const canvas=document.createElement('canvas'),viewport=pdfPage.getViewport({scale});
    canvas.width=Math.max(1,Math.ceil(viewport.width));canvas.height=Math.max(1,Math.ceil(viewport.height));
    const job=pdfPage.render({canvasContext:canvas.getContext('2d'),viewport});
    paint.push(job);
    return {canvas,job};
   });
   await Promise.all(buffers.map(({job})=>job.promise));
   if(version!==pairVersion||rendering!==renderVersion)return;
   for(const [i,id] of ['before','after'].entries()){
    const target=$(id),{canvas}=buffers[i];
    target.width=canvas.width;target.height=canvas.height;
    target.getContext('2d').drawImage(canvas,0,0);
   }
   stage.dataset.ready='true';range.disabled=false;
   say('第 '+number+' 頁，共 '+pdfs[0].numPages+' 頁');
  }catch{
   if(version===pairVersion&&rendering===renderVersion)say('無法顯示這一頁。請切換頁碼，或重新選擇 PDF。');
  }
 }
 function invalidate(){
  reset();
  say('請選擇同一份手冊的原文和譯文，再按「開啟對照」。');
 }
 source.addEventListener('change',invalidate);translation.addEventListener('change',invalidate);
 clear.addEventListener('click',()=>{source.value='';translation.value='';invalidate();});
 root.addEventListener('toggle',()=>{if(!root.open){source.value='';translation.value='';invalidate();}});
 open.addEventListener('click',async()=>{
  if(working)return;
  reset();const version=pairVersion,files=[source.files[0],translation.files[0]];
  if(files.some(file=>!file)){say('請同時選擇原文 PDF 和譯文 PDF。');return;}
  working=true;open.disabled=true;say('正在核對頁數…');
  try{
   documents=files.map(file=>openLocalPdfBlob(file,{PDFDataRangeTransport:pdfjs.PDFDataRangeTransport,getDocument:pdfjs.getDocument,options:pipePDF()}));
   const pdfs=await Promise.all(documents.map(task=>task.promise));
   if(version!==pairVersion)return;
   const total=pdfs[0].numPages;
   if(total!==pdfs[1].numPages)throw new Error('兩份 PDF 頁數不同，無法逐頁對照。');
   const options=document.createDocumentFragment();
   for(let n=1;n<=total;n++)options.append(new Option(String(n),String(n)));
   page.append(options);page.disabled=false;range.value='50';split();
   page.onchange=()=>void render(pdfs,Number(page.value),version);
   await render(pdfs,1,version);
  }catch(error){
   if(version!==pairVersion)return;
   reset();
   say(/無法逐頁對照|尺寸或方向不同/u.test(error?.message??'')?error.message:'無法開啟 PDF。請確認檔案沒有損壞，也不需要密碼。');
  }finally{
   if(version===pairVersion){working=false;open.disabled=false;}
  }
 });
 range.addEventListener('input',split);
 function pointerSplit(event){
  const bounds=stage.getBoundingClientRect();
  range.value=String(Math.max(0,Math.min(100,Math.round((event.clientX-bounds.left)*100/bounds.width))));
  split();
 }
 stage.addEventListener('pointerdown',event=>{
  if(event.button!==0||stage.dataset.ready!=='true')return;
  stage.setPointerCapture(event.pointerId);pointerSplit(event);
 });
 stage.addEventListener('pointermove',event=>{if(stage.hasPointerCapture(event.pointerId))pointerSplit(event);});
}

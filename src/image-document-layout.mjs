// Local image document ownership and preview. No PDF conversion, foreign
// resources or model uploads. Recognize each decoded image frame once and
// retain the exact original encoded bytes separately from translated drafts.
import {proveOwnedTightGraphicMask,composeOwnedTightGraphicTarget,readOwnedTightGraphicComposition} from './ocr-flat-label-layout.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {decodeBaselineTiff} from './local-tiff-image.mjs';
import {decodeBaselineBmp} from './local-bmp-image.mjs';
import {encodeBmp,encodeTiff,encodeGif} from './local-image-encode.mjs';

export const imageDocumentTypes=Object.freeze(['png','jpg','jpeg','webp','bmp','gif','tif','tiff']);
const mime=Object.freeze({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',bmp:'image/bmp',gif:'image/gif',tif:'image/tiff',tiff:'image/tiff'});
const ascii=(a,i,s)=>[...s].every((c,k)=>a[i+k]===c.charCodeAt(0));
export function imageDocumentMime(input,type){
 const a=input instanceof Uint8Array?input:new Uint8Array(input),m=mime[type];
 if(!m||!a.length)return null;
 const ok=type==='png'?[137,80,78,71,13,10,26,10].every((v,i)=>a[i]===v):
 type==='jpg'||type==='jpeg'?a[0]===255&&a[1]===216&&a[2]===255:
 type==='webp'?ascii(a,0,'RIFF')&&ascii(a,8,'WEBP'):
 type==='bmp'?ascii(a,0,'BM'):
 type==='gif'?ascii(a,0,'GIF87a')||ascii(a,0,'GIF89a'):
 (ascii(a,0,'II')&&[42,43].includes(a[2])&&a[3]===0)||(ascii(a,0,'MM')&&a[2]===0&&[42,43].includes(a[3]));
 return ok?m:null;
}
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const requiredCanvas=(make,w,h)=>{
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<=0||h<=0||!Number.isSafeInteger(w*h*4))throw Error('圖片尺寸無法由目前裝置處理。');
 const c=make(w,h);if(c.width!==w||c.height!==h||!c.getContext('2d'))throw Error('圖片尺寸無法由目前裝置配置。');return c;
};
const drawNative=(bitmap,make)=>{
 const w=bitmap.displayWidth??bitmap.naturalWidth??bitmap.width,h=bitmap.displayHeight??bitmap.naturalHeight??bitmap.height,c=requiredCanvas(make,w,h);c.getContext('2d').drawImage(bitmap,0,0,w,h);return c;
};
// Read existing animation timing, never invent a loop or frame count.
export function gifSourceInfo(bytes){
 try{
  if(bytes.length<13||!(ascii(bytes,0,'GIF87a')||ascii(bytes,0,'GIF89a')))return null;
  let at=13+(bytes[10]&128?3*(1<<((bytes[10]&7)+1)):0),delay=0,loop=null;const durations=[];
  const skip=()=>{while(at<bytes.length){const n=bytes[at++];if(!n)return true;if(n>bytes.length-at)return false;at+=n;}return false;};
  while(at<bytes.length){const marker=bytes[at++];if(marker===0x3b)return durations.length?{durations,loop}:null;
   if(marker===0x21){const label=bytes[at++];if(label===0xf9){if(bytes[at++]!==4||at+5>bytes.length)return null;at++;delay=(bytes[at]+bytes[at+1]*256)*10000;at+=3;if(bytes[at++]!==0)return null;}
    else if(label===0xff&&bytes[at]===11&&ascii(bytes,at+1,'NETSCAPE2.0')&&bytes[at+12]===3&&bytes[at+13]===1){loop=bytes[at+14]+bytes[at+15]*256;if(!skip())return null;}
    else if(!skip())return null;
   }else if(marker===0x2c){if(at+9>bytes.length)return null;const packed=bytes[at+8];at+=9;if(packed&128)at+=3*(1<<((packed&7)+1));at++;if(!skip())return null;durations.push(delay);delay=0;}
   else return null;
  }return null;
 }catch{return null;}
}
const nativeEncode=async(c,type)=>{
 if(typeof c.convertToBlob==='function')return c.convertToBlob({type,quality:1});
 if(typeof c.toBlob==='function')return new Promise((resolve,reject)=>c.toBlob(blob=>blob?resolve(blob):reject(Error('圖片編碼失敗。')),type,1));
 throw Error('目前裝置無法匯出此圖片格式。');
};
export async function decodeLocalImageFrames(blob,{makeCanvas=canvas,Decoder=globalThis.ImageDecoder,bitmap=globalThis.createImageBitmap}={}){
 const frames=[];let completeFrames=true;const encoded=new Uint8Array(await blob.arrayBuffer()),gif=blob.type==='image/gif'?gifSourceInfo(encoded):null;
 if(blob.type==='image/bmp'){
  const page=decodeBaselineBmp(encoded);
  if(page){const c=requiredCanvas(makeCanvas,page.width,page.height),g=c.getContext('2d'),pixels=g.createImageData(page.width,page.height);pixels.data.set(page.rgba);g.putImageData(pixels,0,0);return {frames:[c],completeFrames:true,animated:false};}
 }
 if(blob.type==='image/tiff')try{
  for(const page of decodeBaselineTiff(encoded)){
   const c=requiredCanvas(makeCanvas,page.width,page.height);c.getContext('2d').putImageData(new ImageData(page.rgba,page.width,page.height),0,0);frames.push(c);
  }
  return {frames,completeFrames:true,animated:false};
 }catch(error){for(const c of frames)c.width=c.height=0;frames.length=0;if(error instanceof RangeError)throw error;}

 if(Decoder&&typeof Decoder.isTypeSupported==='function'&&await Decoder.isTypeSupported(blob.type)){
  let decoder;
  try{
   decoder=new Decoder({data:blob.stream(),type:blob.type,preferAnimation:true});await decoder.tracks.ready;await decoder.completed;
   const count=decoder.tracks.selectedTrack?.frameCount;
   if(!Number.isSafeInteger(count)||count<=0)throw Error('圖片頁數尚未確認。');
   for(let i=0;i<count;i++){const decoded=await decoder.decode({frameIndex:i,completeFramesOnly:true});try{if(!decoded.complete)throw Error('圖片頁面未完整解碼。');frames.push(drawNative(decoded.image,makeCanvas));}finally{decoded.image.close();}}
   return {frames,completeFrames,animated:count>1,durations:gif?.durations.length===count?gif.durations:null,loop:gif?.loop??null};
  }catch(error){for(const c of frames)c.width=c.height=0;frames.length=0;if(error instanceof RangeError)throw error;}finally{decoder?.close();}
 }
 // Browser-dependent native compatibility, including Safari TIFF. If the
 // browser only provides a single still, never claim all GIF/WebP/TIFF frames.
 let mayHaveSeveral=blob.type==='image/tiff'||(blob.type==='image/gif'&&gif?.durations.length!==1);
 if(blob.type==='image/webp')mayHaveSeveral=ascii(encoded,12,'VP8X')&&Boolean(encoded[20]&2);
 if(blob.type==='image/png'){
  const view=new DataView(encoded.buffer,encoded.byteOffset,encoded.byteLength);for(let i=8;i+12<=encoded.length;){const n=view.getUint32(i);if(n>encoded.length-i-12)break;if(ascii(encoded,i+4,'acTL')){mayHaveSeveral=true;break;}i+=n+12;}
 }
 completeFrames=!mayHaveSeveral;
 let decoded;
 try{if(typeof bitmap==='function')decoded=await bitmap(blob);if(decoded)return {frames:[drawNative(decoded,makeCanvas)],completeFrames,animated:false,durations:gif?.durations??null,loop:gif?.loop??null};}catch{}finally{decoded?.close?.();}
 if(typeof Image==='function'){
  const url=URL.createObjectURL(blob);
  try{const img=new Image();img.src=url;await img.decode();return {frames:[drawNative(img,makeCanvas)],completeFrames,animated:false,durations:gif?.durations??null,loop:gif?.loop??null};}catch{}finally{URL.revokeObjectURL(url);}
 }
 throw Error('目前瀏覽器無法解碼這種圖片；原檔未修改。');
}
const rect=(b,w,h)=>{if(!b||![b.x0,b.y0,b.x1,b.y1].every(Number.isFinite))return null;const q=[Math.floor(b.x0),Math.floor(b.y0),Math.ceil(b.x1),Math.ceil(b.y1)];return q[0]>=0&&q[1]>=0&&q[2]<=w&&q[3]<=h&&q[0]<q[2]&&q[1]<q[3]?q:null;};
const overlaps=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const escapeText=s=>String(s).replace(/[&<>"']/gu,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sourceUri=(bytes,media)=>{const s=bytes.toBase64?bytes.toBase64():(()=>{let chunks=[];for(let i=0;i<bytes.length;i+=32768)chunks.push(String.fromCharCode(...bytes.subarray(i,i+32768)));return btoa(chunks.join(''));})();return 'data:'+media+';base64,'+s;};
// Tesseract's line envelope can include neighboring artwork, even when
// its individually recognized word owner is precise. Narrow only a fully
// identified line roster: exact reading order, all words within the line,
// no omitted or competing word. An incomplete roster is reading-only.
const normalizedWords=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ');
export function completeImageOcrWordOwner(text,lineBox,words,width,height){
 if(!Array.isArray(words)||!words.length)return null;
 const roster=words.map(w=>({text:typeof w?.text==='string'?w.text.trim():'',box:rect(w?.bbox,width,height)}));
 if(roster.some(r=>!r.text||!r.box||r.box.some((v,k)=>k<2?v<lineBox[k]:v>lineBox[k]))||normalizedWords(roster.map(r=>r.text).join(' '))!==normalizedWords(text))return null;
 const boxes=roster.map(r=>r.box);let priorRight=-1;for(const q of boxes){if(q[0]<priorRight)return null;priorRight=q[2];}
 const hull=boxes.reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]);return {box:hull,wordBoxes:boxes};
}
function recognizeRows(frame,raw){
 const rows=[],held=[];
 for(const original of raw??[]){
  const text=typeof original?.text==='string'?original.text.trim():'';if(!text)continue;
  const lineBox=rect(original.bbox,frame.width,frame.height);if(!lineBox){held.push(text);continue;}
  const wordOwner=completeImageOcrWordOwner(text,lineBox,original.words,frame.width,frame.height),box=wordOwner?.box??lineBox,wordBoxes=wordOwner?.wordBoxes??[],ownerHeld=Array.isArray(original.words)&&original.words.length>0&&!wordOwner,confidence=typeof original.confidence==='number'&&Number.isFinite(original.confidence)?original.confidence:null;
  const unit={orig:text,text,tr:null,reviewed:!/[A-Za-z]/u.test(text),put(value){this.reviewed=typeof value==='string';this.tr=typeof value==='string'&&value!==text?value:null;}};
  rows.push({unit,source:text,box,lineBox,wordBoxes,ownerHeld,confidence});
 }
 return {rows,held};
}
// A tight OCR word may exclude the measured soft antialias fringe.
// Admit only a flat, same-pigment continuation from the authenticated
// word edge, monotonically fading into actual blank source. A dark new
// branch, disconnected mark, foreign owner or unknown backdrop is held.
// This is source geometry refinement; the existing exact mask still owns
// every pixel before the translated target can be painted.
export function expandFlatImageWordFringe({pixels,width,height,lineBox,words,foreign=[]}={}){
 try{
  if(!(pixels instanceof Uint8ClampedArray)||pixels.length!==width*height*4||!Array.isArray(words)||!words.length)return null;
  const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=width&&q[3]<=height&&q[0]<q[2]&&q[1]<q[3];
  if(!valid(lineBox)||!words.every(valid)||!foreign.every(valid))return null;
  const inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3],index=(x,y)=>(y*width+x)*4,tile=(x,y)=>pixels.subarray(index(x,y),index(x,y)+4),same=(a,b)=>a.every((v,i)=>v===b[i]);
  const all=[];
  for(const [wi,word] of words.entries()){
   const [l,t,r,b]=word;if(l<1||t<1||r>=width||b>=height)return null;
   const bg=tile(l-1,t-1);
   if(bg[3]!==255||[[r,t-1],[l-1,b],[r,b]].some(([x,y])=>!same(bg,tile(x,y))))return null;
   let ink=null,core=0;const delta=p=>Math.max(Math.abs(p[0]-bg[0]),Math.abs(p[1]-bg[1]),Math.abs(p[2]-bg[2]));
   for(let y=t;y<b;y++)for(let x=l;x<r;x++){const p=tile(x,y),d=delta(p);if(d>core){ink=p;core=d;}}
   if(!ink||core<=0)return null;const channel=[0,1,2].find(i=>Math.abs(ink[i]-bg[i])===core);
   const support=p=>{if(p[3]!==255)return false;const ratio=(p[channel]-bg[channel])/(ink[channel]-bg[channel]);return ratio>=0&&ratio<=1&&[0,1,2].every(k=>Math.abs(p[k]-(bg[k]+ratio*(ink[k]-bg[k])))<=1);};
   const added=new Set(),next=word.slice(),blockers=[...foreign,...words.filter((_,i)=>i!==wi)],block=(x,y)=>blockers.some(q=>inside(q,x,y));
   const ray=(x,y,dx,dy)=>{
    let p=tile(x,y),previous=delta(p),step=0;if(!previous)return true;
    if(!support(p))return false;
    for(;;){x+=dx;y+=dy;if(x<0||x>=width||y<0||y>=height)return false;p=tile(x,y);if(same(p,bg))return true;
     const d=delta(p);if(!inside(lineBox,x,y)||block(x,y)||!support(p)||d>=core||d>previous||step===0&&d>=previous)return false;
     added.add(y*width+x);next[0]=Math.min(next[0],x);next[1]=Math.min(next[1],y);next[2]=Math.max(next[2],x+1);next[3]=Math.max(next[3],y+1);previous=d;step++;
    }
   };
   for(let y=t;y<b;y++)if(!ray(l,y,-1,0)||!ray(r-1,y,1,0))return null;
   for(let x=l;x<r;x++)if(!ray(x,t,0,-1)||!ray(x,b-1,0,1))return null;
   // No detached mark inside the expanded envelope may become an owner.
   for(let y=next[1];y<next[3];y++)for(let x=next[0];x<next[2];x++)if(!inside(word,x,y)&&!same(tile(x,y),bg)&&!added.has(y*width+x))return null;
   all.push(next);
  }
  if(all.every((q,i)=>q.every((v,k)=>v===words[i][k]))||all.some((q,i)=>all.slice(0,i).some(r=>overlaps(q,r))))return null;
  return {words:all,box:all.reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])])};
 }catch{return null;}
}
function imageTargetStamp(record){
 if(!record.rows.every(r=>r.unit?.orig===r.source&&r.unit.text===r.source))return null;
 return JSON.stringify(record.rows.map(r=>[r.unit.tr,r.unit.reviewed]));
}
function imageTarget(frame,record,makeCanvas){
 const stamp=imageTargetStamp(record);if(stamp===null)throw Error('圖片來源文字已變動，無法使用舊的圖片預覽。');if(record.targetStamp===stamp&&record.target)return record.target;
 const prior=record.target?.canvas,output=requiredCanvas(makeCanvas,frame.width,frame.height),g=output.getContext('2d',{willReadFrequently:true});
 g.drawImage(frame,0,0);const source=frame.getContext('2d',{willReadFrequently:true}).getImageData(0,0,frame.width,frame.height),visible=new Set(),notes=[];
 for(const [i,r] of record.rows.entries()){
  const {unit,box,wordBoxes}=r,text=unit.tr;
  if(typeof text!=='string'||!text)continue;
  // An OCR line with contradictory/partial semantics cannot be painted as
  // a final source claim. Exact target reading remains available below.
  if(r.ownerHeld||!/\p{Script=Han}/u.test(text)||!printedNumericInvariant(unit.orig,text).exact||translationIssues(unit.orig,text,true).length||record.rows.some((other,j)=>i!==j&&overlaps(box,other.box))){notes.push(i);continue;}
  const foreign=record.rows.filter((_,j)=>j!==i).map(o=>o.box),frameFor=([l,t,right,bottom])=>[Math.max(0,l-1),Math.max(0,t-1),Math.min(frame.width,right+1),Math.min(frame.height,bottom+1)];
  let frameBox=frameFor(box),mask=null;
  const prove=(scope,words)=>{if(foreign.some(q=>overlaps(frameBox,q)))return null;return proveOwnedTightGraphicMask({pixels:source.data,width:frame.width,height:frame.height,frame:frameBox,source:scope,words});};
  mask=prove(box,wordBoxes);
  if(!mask&&wordBoxes.length&&!foreign.some(q=>overlaps(frameBox,q))){
   const refined=expandFlatImageWordFringe({pixels:source.data,width:frame.width,height:frame.height,lineBox:r.lineBox,words:wordBoxes,foreign});
   if(refined){frameBox=frameFor(refined.box);mask=prove(refined.box,refined.words);}
  }
  const painted=mask&&composeOwnedTightGraphicTarget({host:mask,translation:text,createCanvas:makeCanvas,current:()=>unit.tr===text});
  const verified=painted&&readOwnedTightGraphicComposition(painted);
  if(!verified||verified.w!==frameBox[2]-frameBox[0]||verified.h!==frameBox[3]-frameBox[1]){notes.push(i);continue;}
  const current=g.getImageData(frameBox[0],frameBox[1],verified.w,verified.h);
  if(current.data.some((v,k)=>v!==verified.source[k])){notes.push(i);continue;}
  g.putImageData(new ImageData(new Uint8ClampedArray(verified.target),verified.w,verified.h),frameBox[0],frameBox[1]);visible.add(i);
 }
 record.target={canvas:output,visible,notes};record.targetStamp=stamp;if(prior)prior.width=prior.height=0;return record.target;
}
const node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
function frameNode(container,canvas,label){const section=node('section'),heading=node('h4',label);canvas.style.maxWidth='100%';canvas.style.height='auto';section.append(heading,canvas);container.append(section);return section;}
export async function imageDocumentLayout(input,type,{allowOcr=false,progress=()=>{},makeCanvas=canvas,decode=decodeLocalImageFrames,encodeNative=nativeEncode,openRecognizer=async()=>{const {openOCR}=await import('./ocr-engine.mjs');return openOCR();}}={}){
 const bytes=input instanceof Uint8Array?input.slice():new Uint8Array(input).slice(),media=imageDocumentMime(bytes,type);
 if(!media)throw Error('圖片格式或副檔名不符。');
 const blob=new Blob([bytes],{type:media}),decoded=await decode(blob,{makeCanvas});
 const frames=decoded.frames;if(!Array.isArray(frames)||!frames.length)throw Error('圖片沒有可預覽頁面。');
 let worker,ocrError=null,closed=false,url=null;const records=[],recognizedFrames=new Map();
 try{
  if(allowOcr)try{worker=await openRecognizer();}catch{ocrError='本機 OCR 無法啟動。';}
  for(const [i,frame] of frames.entries()){
   progress(i+1,frames.length);let raw=[],error=ocrError;
   if(worker)try{
    const pixels=frame.getContext('2d').getImageData(0,0,frame.width,frame.height).data;
    const hash=globalThis.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels)),v=>v.toString(16).padStart(2,'0')).join(''):null;
    const key=hash&&frame.width+'x'+frame.height+':'+hash;
    if(key&&recognizedFrames.has(key))raw=recognizedFrames.get(key);
    else{raw=await worker.recognize(frame);if(key)recognizedFrames.set(key,raw);}
   }catch{error='此圖片頁辨識失敗，原圖保留。';}
   const record=recognizeRows(frame,raw);record.error=error??(!allowOcr?'尚未啟用圖片辨識。':null);records.push(record);
  }
 }finally{try{await worker?.close();}catch{ocrError='本機 OCR 關閉時發生錯誤；已完成辨識的頁面保留。';}}
 const sections=records.map((record,i)=>({label:'圖片第 '+(i+1)+' 頁',units:record.rows.map(r=>r.unit)}));
 const status=()=>[...(ocrError?[ocrError]:[]),...(!decoded.completeFrames?['瀏覽器只提供目前可解碼的靜態畫面；其他影格／頁面未驗證。']:[]),...records.flatMap((r,i)=>[...(r.error?['第 '+(i+1)+' 頁：'+r.error]:[]),...(r.held.length?['第 '+(i+1)+' 頁部分 OCR 位置未確認。']:[]),...(!r.error&&!r.rows.length?['第 '+(i+1)+' 頁沒有辨識到可定位文字。']:[])])];
 const notes='原圖完整保留；OCR 為本機辨識草稿。只在具來源像素與位置證據時原位覆蓋；其餘譯文附在圖下，不遮蓋原圖。'+status().join(' ');
 const prepareImagePreviewPage=index=>{if(closed||!Number.isSafeInteger(index)||index<0||index>=records.length)throw Error('原始圖片頁面已關閉或來源不符。');return imageTarget(frames[index],records[index],makeCanvas);};
 const prepareImagePreview=()=>records.map((_,i)=>prepareImagePreviewPage(i));
 const readImagePreview=()=>{if(closed)return null;const current=records.map(r=>{const stamp=imageTargetStamp(r);return stamp!==null&&r.targetStamp===stamp&&r.target?.canvas?r.target:null;});return current.every(Boolean)?current:null;};
 return {sections,graphicOcrSource:true,notes,outputExtension:type,previewKind:'image-document',prepareImagePreview,prepareImagePreviewPage,imagePreviewCurrent:()=>!!readImagePreview(),imagePreviewRevision:()=>JSON.stringify(records.map(imageTargetStamp)),
  renderOfficeComparison({before,after,current=()=>true}={}){
   try{
    if(closed||!current()||!before||!after)return null;before.replaceChildren();after.replaceChildren();
    if(url){URL.revokeObjectURL(url);url=null;}
    if(!decoded.completeFrames){url=URL.createObjectURL(blob);const original=node('img');original.src=url;original.alt='原始圖片（原檔可顯示動畫時保留）';original.style.maxWidth='100%';before.append(original);}
    let total=0,translated=0,placed=0;
    for(const [i,frame] of frames.entries()){
     if(!current())return null;const record=records[i],result=imageTarget(frame,record,makeCanvas);
     frameNode(before,frame,'原始圖片 '+(i+1));const dst=frameNode(after,result.canvas,'繁中圖片草稿 '+(i+1));
     total+=record.rows.length;for(const [j,r] of record.rows.entries()){
      if(r.unit.tr){translated++;if(result.visible.has(j))placed++;}
      const text=node('p',(result.visible.has(j)?'已原位顯示：':'原圖保留／文字對照：')+(r.unit.tr||r.unit.text));text.dataset.source=r.unit.text;dst.append(text);
     }
     for(const text of record.held)dst.append(node('p','位置待核對：'+text));
    }
    return {sourceUnits:total,targetMapped:total,translatedUnits:translated,translatedVisible:placed,coverageHeld:status(),previewKind:'image-document',frames:frames.length,completeFrames:decoded.completeFrames,sourcePreserved:true};
   }catch{return null;}
  },
  closeOfficePreview(){if(url){URL.revokeObjectURL(url);url=null;}},
  closeComparison(){closed=true;if(url)URL.revokeObjectURL(url);url=null;for(const f of frames)f.width=f.height=0;for(const r of records)if(r.target?.canvas)r.target.canvas.width=r.target.canvas.height=0;},
  async exportImageReading(){
   const previews=readImagePreview();if(!previews)throw Error('目前圖片尚未建立可用的當前預覽，不能在匯出時重新處理。');
   const uri=sourceUri(bytes,media),content=frames.map((frame,i)=>{const record=records[i],target=previews[i];return '<section><h2>圖片 '+(i+1)+'</h2><img alt="繁中圖片草稿" src="'+target.canvas.toDataURL('image/png')+'"><ol>'+record.rows.map((r,j)=>'<li><b>'+escapeText(r.unit.text)+'</b><br>'+escapeText(r.unit.tr??r.unit.text)+(target.visible.has(j)?'':'（原圖保留／文字對照）')+'</li>').join('')+'</ol>'+record.held.map(t=>'<p>位置待核對：'+escapeText(t)+'</p>').join('')+'</section>';}).join('');
   const result='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>圖片繁中閱讀草稿</title><style>body{font:16px system-ui;max-width:1000px;margin:auto;padding:1em}img{max-width:100%;height:auto}</style><h1>圖片繁中閱讀草稿</h1><p>'+escapeText(notes)+'</p><p><a href="'+uri+'" download="original.'+type+'">下載完整原始圖片</a></p><img src="'+uri+'" alt="完整原始圖片">'+content+'</html>';
   return {blob:new Blob([result],{type:'text/html;charset=utf-8'}),layout:[],overflow:[],imageReadingDraft:true,visualDraft:false};
  },
  async export(){
   // Reuse the already prepared current preview; target cache is keyed by
   // exact translation vector, never rerun recognition or translate on Save.
   if(closed)throw Error('原始圖片已關閉。');
   const previews=readImagePreview();if(!previews)throw Error('目前圖片譯文尚未建立可用的當前預覽，不能在儲存時重新處理。');
   const held=records.some((r,i)=>r.error||r.held.length||r.rows.some((q,j)=>!q.unit.reviewed||q.unit.tr&&!previews[i].visible.has(j)));
   if(!decoded.completeFrames||held)throw Error('圖片尚有未驗證影格、辨識或原位譯文；不可當作完成的同格式譯圖匯出，請使用中英閱讀草稿。');
   if(records.every(r=>r.rows.every(q=>!q.unit.tr)))return {blob,layout:[],overflow:[]};
   const currentStamp=JSON.stringify(records.map(r=>r.rows.map(q=>[q.unit.tr,q.unit.reviewed]))),asFrames=()=>previews.map(p=>({width:p.canvas.width,height:p.canvas.height,rgba:p.canvas.getContext('2d').getImageData(0,0,p.canvas.width,p.canvas.height).data}));
   const targetFrames=asFrames(),sourceFrames=frames.map(f=>({width:f.width,height:f.height,rgba:f.getContext('2d').getImageData(0,0,f.width,f.height).data}));let result;
   if(type==='bmp'){if(targetFrames.length!==1)throw Error('BMP 無法表示多頁。');result=new Blob([encodeBmp(targetFrames[0])],{type:media});}
   else if(type==='tif'||type==='tiff')result=new Blob([encodeTiff(targetFrames)],{type:media});
   else if(type==='gif')result=new Blob([encodeGif(targetFrames,{durations:decoded.durations,loop:decoded.loop,sourceFrames})],{type:media});
   else{
    if(targetFrames.length!==1)throw Error('目前無法無損寫入此圖片格式的多影格譯圖；原檔未修改。');
    result=await encodeNative(previews[0].canvas,media);
   }
   if(result?.type!==media||imageDocumentMime(new Uint8Array(await result.arrayBuffer()),type)!==media)throw Error('同格式圖片編碼未通過實際檔案確認。');
   // Independent reopened source-format fidelity. No second paint/reflow:
   // the encoded image is compared directly to the cached visible pixels.
   const check=await decode(result,{makeCanvas});
   let equal=false,geometry=false,protectedGif=true;
   try{geometry=check.completeFrames&&check.frames.length===targetFrames.length&&check.frames.every((f,i)=>f.width===targetFrames[i].width&&f.height===targetFrames[i].height);
    equal=geometry&&check.frames.every((f,i)=>f.getContext('2d').getImageData(0,0,f.width,f.height).data.every((v,k)=>v===targetFrames[i].rgba[k]));
    if(type==='gif'&&geometry)protectedGif=check.frames.every((f,i)=>{const p=f.getContext('2d').getImageData(0,0,f.width,f.height).data,s=sourceFrames[i].rgba,t=targetFrames[i].rgba;for(let k=0;k<p.length;k+=4)if([0,1,2,3].every(j=>s[k+j]===t[k+j])&&[0,1,2,3].some(j=>p[k+j]!==s[k+j]))return false;
     // Quantization cannot make a verified translated region disappear.
     for(const row of previews[i].visible){const [l,top,r,b]=records[i].rows[row].box;let changed=false;for(let y=top;y<b&&!changed;y++)for(let x=l;x<r;x++){const k=(y*f.width+x)*4;if([0,1,2,3].some(j=>p[k+j]!==s[k+j])){changed=true;break;}}if(!changed)return false;}
     return true;});
    if(type==='gif'&&targetFrames.length>1&&(!check.durations||JSON.stringify(check.durations)!==JSON.stringify(decoded.durations)||check.loop!==decoded.loop))geometry=false;
   }finally{for(const f of check.frames)f.width=f.height=0;}
   if(!geometry)throw Error('同格式重新開啟的尺寸或頁數／時間不符。');
   // JPEG and typical WebP encoders inherently re-encode the current
   // pixels. The user's same-format output request does not require a
   // second permission, or impossible pixel identity after a lossy codec.
   if(!equal&&!['jpg','jpeg','webp'].includes(type)&&!(type==='gif'&&protectedGif))throw Error('無損圖片或 GIF 未改動原圖像素重新開啟不符。');
   const currentPreviews=readImagePreview();if(closed||!currentPreviews||currentPreviews.some((p,i)=>p!==previews[i])||currentStamp!==JSON.stringify(records.map(r=>r.rows.map(q=>[q.unit.tr,q.unit.reviewed]))))throw Error('譯文已變動，不能匯出舊畫面。');
   return {blob:result,layout:[],overflow:[],imagePreviewReused:true,imagePixelsExact:equal,imageCodecNotice:!equal?type==='gif'?'GIF 譯文色彩依原格式色盤表示，未改動原圖像素保留。':'已維持原圖片格式，高品質編碼可能有該格式本身的壓縮差異。':''};
  }
 };
}

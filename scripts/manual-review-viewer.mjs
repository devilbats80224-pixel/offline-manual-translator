import {createHash} from 'node:crypto';
import {lstat,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/u.test(x);
const digest=b=>createHash('sha256').update(b).digest('hex');
const escape=x=>String(x).replace(/[&<>"']/gu,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stop=x=>{throw Error(x);};
const surface={original:'原稿',translator:'翻譯頁原位',sop:'SOP 原位','reopened-export':'重開匯出','prior-export':'舊版匯出'};
const state={'needs-review':'待人工判讀','auto-recheck':'待自動複查','resolved-reference':'已核對的對照案例（不是整頁通過）'};
const stage={extract:'來源／擷取',segment:'段落位置',translate:'翻譯語意',layout:'原位排版','preview-translator':'翻譯頁預覽','preview-sop':'SOP 預覽',export:'重開匯出'};
const reason={'in-place-mismatch':'閱讀與原位成品不一致','mixed-english':'應譯位置仍有英文','ambiguous-source':'原始語意或辨識尚不明確',
 'altered-graphic':'原圖或圖中文字有變動','source-unowned':'原稿位置缺少對應觀測','verified-region':'這個位置已有獨立對照',
 'missing-proof':'缺少對應位置的證據'};
const percent=x=>(x*100).toFixed(6).replace(/\.?0+$/u,'')+'%';
const goodROI=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]>=0&&r[1]>=0&&
 r[2]>0&&r[3]>0&&r[0]+r[2]<=1.000001&&r[1]+r[3]<=1.000001;
const goodPage=n=>Number.isSafeInteger(n)&&n>=1&&n<=10_000;
const goodFrame=f=>Array.isArray(f)&&f.length===2&&f.every(n=>Number.isSafeInteger(n)&&n>=1&&n<=8000)&&f[0]*f[1]<=15_000_000;
const LIMIT=32*1024*1024;
const css=':root{color-scheme:light;font:16px/1.5 system-ui,sans-serif;color:#16232b;background:#f4f7fa}body{margin:auto;max-width:1420px;padding:18px}h1,h2,h3{line-height:1.2}nav{border-bottom:1px solid #c3d1de;padding:8px 12px;background:#e8eff6}nav ul{display:flex;flex-wrap:wrap;gap:8px 22px;padding-inline-start:22px}header p{max-width:68ch}article{scroll-margin-top:16px;background:#fff;padding:12px 18px;margin:18px 0;border:1px solid #ced9e2;border-radius:10px}article:target{outline:3px solid #0b617d}.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:14px}.badge{font-weight:700;padding:2px 8px;background:#e4f0f5;border-radius:12px}.paper{position:relative;padding:0;margin:0;line-height:0}.paper img{width:100%;display:block;height:auto}.roi{position:absolute;box-sizing:border-box;border:3px solid #0064af;box-shadow:0 0 0 1px white;pointer-events:none}figure{margin:0}figcaption,code{overflow-wrap:anywhere;font-size:12px}details{margin:8px 0}a{color:#005b80}h2 a{margin-left:.6em}footer{padding-bottom:2rem}';
export async function makeReviewViewer(input,readCapture){
 if(input?.schema!==1||!Array.isArray(input.captures)||!Array.isArray(input.cases)||input.captures.length>80||input.cases.length>200)
   stop('invalid-review-manifest');
 const catalog=new Map();
 for(const c of input.captures){
  if(!id(c?.id)||catalog.has(c.id)||!goodPage(c.page)||!sha(c.sourceSha)||!sha(c.geometry)||
     !sha(c.fileSha)||!Object.hasOwn(surface,c.surface)||!goodFrame(c.frame))stop('invalid-capture');
  if(c.surface!=='original'&&!sha(c.renderSha))stop('invalid-render-digest');
  catalog.set(c.id,c);
 }
 const flags=[], anchors=new Set(), references=new Set();
 for(const k of input.cases){
  if(!id(k?.id)||!goodPage(k.page)||!Array.isArray(k.flags))stop('invalid-review-page');
  for(const f of k.flags){
   if(f?.state==='not-flagged')continue;
   if(!id(f?.id)||!Object.hasOwn(state,f.state)||!Object.hasOwn(stage,f.stage)||!Object.hasOwn(reason,f.reason)||
     !Array.isArray(f.references)||f.references.length>5||new Set(f.references).size!==f.references.length||
     typeof(f.note??'')!=='string'||f.note?.length>1500||flags.length>=180)stop('invalid-review-item');
   const anchor=k.id+'-p'+k.page+'-'+f.id;
   if(anchors.has(anchor))stop('duplicate-review-item');
   anchors.add(anchor);
   if(!goodROI(f.roi))stop('invalid-roi');
   const refs=f.references.map(i=>catalog.get(i));
   const canonical=refs[0];
   for(const c of refs){
    if(!c||c.page!==k.page||c.sourceSha!==(k.sourceSha??canonical?.sourceSha)||c.geometry!==(k.geometry??canonical?.geometry)||
       Math.abs(c.frame[1]-c.frame[0]*canonical.frame[1]/canonical.frame[0])>1.1)stop('capture-binding');
    references.add(c.id);
   }
   if(!refs.length&&f.state==='resolved-reference')stop('capture-binding');
   flags.push({k,f,anchor,refs});
  }
 }
 let total=0;
 const blobs=new Map();
 for(const c of [...references].map(i=>catalog.get(i))){
  if(blobs.has(c.fileSha)){
   if(blobs.get(c.fileSha).frame.some((n,i)=>n!==c.frame[i]))stop('capture-bytes');
   continue;
  }
  const b=await readCapture(c.fileSha);
  if(!Buffer.isBuffer(b)||b.length<33||b.length>8*1024*1024||(total+=b.length)>LIMIT||
     digest(b)!==c.fileSha||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||b.toString('ascii',12,16)!=='IHDR'||
     b.readUInt32BE(16)!==c.frame[0]||b.readUInt32BE(20)!==c.frame[1])stop('capture-bytes');
  blobs.set(c.fileSha,{frame:c.frame,content:b.toString('base64')});
 }
 const embeddedBytes=flags.reduce((sum,f)=>sum+f.refs.reduce((n,c)=>n+blobs.get(c.fileSha).content.length,0),0);
 if(embeddedBytes>48*1024*1024)stop('capture-bytes');
 const nav=flags.map(({k,f,anchor})=>'<li><a href="#'+anchor+'">'+escape(k.id)+' 第 '+k.page+' 頁 · '+escape(reason[f.reason])+'</a></li>').join('');
 const cards=flags.map(({k,f,anchor,refs})=>{
  const [left,top,w,h]=f.roi.map(percent);
  const labels=refs.map(c=>{
   const info='來源 '+c.sourceSha+' · 座標 '+c.geometry+' · 畫面 '+c.fileSha+(c.renderSha?' · 產物 '+c.renderSha:'');
   return '<figure><div class="paper"><img loading="lazy" alt="'+escape(surface[c.surface])+' 第 '+k.page+' 頁" width="'+c.frame[0]+'" height="'+c.frame[1]+'" src="data:image/png;base64,'+blobs.get(c.fileSha).content+'"><span class="roi" style="left:'+left+';top:'+top+';width:'+w+';height:'+h+'" aria-hidden="true"></span></div><figcaption>'+escape(surface[c.surface])+'<details><summary>版本與指紋</summary><code>'+info+'</code></details></figcaption></figure>';
  }).join('');
  return '<article id="'+anchor+'"><h2>'+escape(k.id)+' 第 '+k.page+' 頁 <a href="#review-list" aria-label="回到例外清單">↑</a></h2><p><span class="badge">'+state[f.state]+'</span> '+stage[f.stage]+' ／ '+reason[f.reason]+'</p>'+(f.note?'<p>'+escape(f.note)+'</p>':'')+'<div class="pair">'+(labels||'<p>目前沒有可對照的畫面；不可算作通過。</p>')+'</div></article>';
 }).join('');
 const counts={flags:flags.length,capturedFlags:flags.filter(f=>f.refs.length).length,distinctImages:blobs.size};
 const html='<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><title>手冊驗收例外清單</title><style>'+css+'</style></head><body><header><h1>手冊驗收例外清單</h1><p>這份離線清單只列 '+counts.flags+' 個指定例外或對照案例。藍框是對照位置，不是合格標記；清單未出現的位置不等於已驗。這個工具不核准譯文。</p></header><nav id="review-list" aria-label="例外清單"><ul>'+nav+'</ul></nav><main>'+cards+'</main><footer>本機封存。不要公開含手冊的截圖或這份離線頁。</footer></body></html>';
 return {html,counts};
}
async function file(path,max){
 const st=await lstat(path);
 if(!st.isFile()||st.size<=0||st.size>max)stop('invalid-file');
 return readFile(path);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const [manifest,pin,artifacts,out,...extra]=process.argv.slice(2);
  if(!manifest||!sha(pin)||!artifacts||!out||extra.length)stop('expected-viewer-arguments');
  const input=await file(manifest,1024*1024);
  if(digest(input)!==pin)stop('manifest-not-pinned');
  const {html,counts}=await makeReviewViewer(JSON.parse(input),s=>file(join(artifacts,s+'.png'),8*1024*1024));
  await writeFile(out,html,{flag:'wx',mode:0o600});
  console.log(JSON.stringify(counts));
 }catch(e){
  console.error('manual-review-viewer: '+(['expected-viewer-arguments','manifest-not-pinned','invalid-review-manifest','invalid-review-page','invalid-review-item','invalid-capture','capture-bytes','capture-binding','invalid-roi','duplicate-review-item','invalid-render-digest'].includes(e.message)?e.message:'cannot-open-or-write-local-review'));
  process.exitCode=1;
 }
}

// Only run after an actual hosted v2 capture and pinned manifest are present.
import {readFile,writeFile} from 'node:fs/promises';
import {SOP_CSP,assertStaticSop} from './static-sop-policy.mjs';
import {validateCurrentUtilityManifest} from './current-utility-guide-manifest.mjs';
const guide='illustrated-sop',manifest=JSON.parse(await readFile(guide+'/current-ui-capture.json','utf8'));
if(!['translator-current-utility-guide-manifest-v2','translator-current-utility-guide-manifest-v3','translator-current-utility-guide-manifest-v4'].includes(manifest.schema))throw Error('require hosted actual current v2 receipt');
validateCurrentUtilityManifest(manifest);
const automatic=manifest.schema.endsWith('-v4'),recycle=automatic||manifest.schema.endsWith('-v3');
const official='https://devilbats80224-pixel.github.io/offline-manual-translator/';
const pair=(stem,label)=>'<div class="operation-pair">'+['desktop','mobile'].map(mode=>{
 const device=mode==='desktop'?'電腦':'手機',title=device+'操作：'+label,zoom='ui-zoom-'+stem+'-'+mode;
 return '<figure class="'+mode+'"><figcaption>'+title+'</figcaption><input class="context-zoom" type="checkbox" id="'+zoom+'"><label class="context-zoom-label" for="'+zoom+'">放大'+device+'畫面（左右滑動）</label><div class="operation-context"><img src="images/'+stem+'-'+mode+'.png" alt="'+title+'"></div></figure>';
}).join('')+'</div>';
const step=(id,title,body)=>'<section class="step" id="'+id+'"><h2>'+title+'</h2>'+body+'</section>';
const sections=[
 ['current-entry','1. 選檔後自動翻譯','<p>選擇 PDF、Word、PowerPoint、Excel'+(automatic?' 或 UTF-8 TXT':'')+'，不需要另外按開始。原檔不會改寫。'+(automatic?'上方「翻譯｜詞庫｜設定」可直接切換。':'')+'</p>'+pair('current-entry','選擇文件')],
 ['current-reading','2. 閱讀和比較','<p>翻譯完成的頁面直接預覽。拖曳分隔線：左邊原文、右邊繁中。</p>'+pair('current-reading-entry','新版公開手冊預覽與分隔線')],
 ['current-region','3. 框選需要補譯的位置','<p>按「框選翻譯」，拖曳文字所在範圍；不正確可修正或還原。</p><p class="small">歷史框選示範（舊介面，操作相同）：</p>'+pair('05-page-original','歷史同頁原文 100%')+pair('05-page-translated','歷史同頁原文 0%')+pair('03-region-drag','歷史框選位置')+pair('03-region-result','歷史框選結果')],
 ['current-export','4. 下載譯稿','<p>核對內容後按「下載譯稿」，再開啟下載檔確認。</p>'+ (automatic?'<p>若下載的是「原位視覺草稿」，頁面外觀沿用預覽，已確認位置的文字可搜尋，但不是原生可編輯 PDF；作業仍須核對核准原文。</p>':'') +'<p>需中英對照、儲存進度或相關資料報表時，使用「本文件的其他操作」。</p>'+pair('current-export','下載譯稿與預覽入口')],
 ['current-relations','詞庫：搜尋、篩選和修正','<p>按「詞庫」，搜尋英文、中文或機型，也能選製程。同一英中詞對只顯示一筆，點開看所有來源。</p>'+pair('current-relations','搜尋及製程篩選')+'<p>按「新增術語」新增自訂詞。本機詞句可以編輯、保留或刪除；內建詞庫保留原來源，只能新增自訂譯法。</p>'+pair('current-relation-detail','詞語的適用情境和來源')+'<p>本機詞句：選擇來源旁的「編輯」，修正譯法後儲存；「保留」使用原譯，「刪除」只刪所選本機詞句。</p>'+pair('current-relation-edit','編輯本機詞句與儲存')+pair('current-relation-local','保留、編輯或刪除本機詞句')],
 ['current-settings',automatic?'設定：完整備份與匯入':'設定：照自己的習慣',automatic?'<p>選檔後自動翻譯、保存可重用譯文並補查必要且不敏感的短句，不用設定開關。按設定即可備份全部本機資料，換裝置選「匯入備份」。備份含已保留的譯稿、詞句關聯及圖中文字譯稿，不含原始文件或原始影像；需要原位預覽時重新選擇原稿。</p>'+pair('current-settings','備份全部資料與匯入備份'):'<p>預設自動翻譯、保留核對詞句及自動查公開資料。可按需要調整；按「回翻譯」回到文件畫面。</p>'+pair('current-settings','翻譯偏好')],
 ['current-storage','資料管理：備份或清除',(automatic?'<p>設定直接開啟資料管理。備份不覆蓋既有資料；清除前先選類別並確認。按上方「翻譯」回到剛才的文件位置。原稿留在裝置，只有符合規則的必要短句可能連網補譯；SOP 離線接收器仍完全離線。</p>':'<p>從設定開啟資料管理。需要時匯出或匯入詞句備份；清除前先選類別並確認。</p>')+pair('current-storage','本機資料分類與清除')+(recycle?'<p>刪除自訂詞句或已保留譯稿後，可在本機回收區還原。確定不再需要時，再按「永久刪除」並確認。內建詞庫與原始文件不會刪除。</p>'+pair('current-recycle','已刪除本機核對詞句的回收區與還原'):'')]
];
const commit=manifest.capture.sourceCommit;
const html='<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+SOP_CSP+'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>翻譯翻譯－圖文操作 SOP</title><link rel="stylesheet" href="style.css"></head><body><main class="wrap" data-guide-state="current-minimal-public-preview"><header class="hero"><h1>翻譯翻譯<br>圖文操作 SOP</h1><p>選檔、預覽、下載。<a href="'+official+'">開啟正式工具</a>｜<a href="history.html">歷史操作畫面</a></p></header><section class="panel toc"><h2>操作順序</h2><ol>'+sections.map(([id,title])=>'<li><a href="#'+id+'">'+title+'</a></li>').join('')+'</ol></section>'+sections.map(row=>step(...row)).join('')+'<section class="panel"><p class="warn">新版公開手冊預覽是實際瀏覽器操作，不代表全部譯文已核對。安全作業以核准文件為準。</p><p class="small">介面截圖來源程式：'+commit.slice(0,20)+'<br>'+commit.slice(20)+'。<a href="history.html">完整歷史公開手冊 SOP</a></p></section></main></body></html>\n';
assertStaticSop(html,await readFile(guide+'/style.css','utf8'),official,{historicalGuide:true});
await writeFile(guide+'/current-ui.html',html);
console.log('Current guide generated from actual hosted public-document receipt:',commit);

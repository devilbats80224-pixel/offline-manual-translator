import {applyCatalogFacts,discoverPublicManuals,mergeVerifiedCatalog,publicCatalogKey,renderablePublicRows,searchPublicCatalog,suggestPublicQueries,validModel,validSku} from './public-catalog.mjs';
export function initPublicCatalog($){
 let rows=[],busy=false,currentSections=null;
 const fromDocument=new Map(), attempted=new Set();
 try{rows=renderablePublicRows(JSON.parse(localStorage.getItem(publicCatalogKey)||'[]'));}catch{}
 const status=$('public-lookup-status'),sku=$('public-sku'),model=$('public-model'),auto=$('public-auto'),submit=$('public-lookup'),clear=$('public-catalog-clear');
 const pref=publicCatalogKey+'.auto.enabled';
 try{auto.checked=localStorage.getItem(pref)!=='off';}catch{auto.checked=true;}
 auto.onchange=()=>{try{localStorage.setItem(pref,auto.checked?'on':'off');}catch{}};
 const link=(url,title)=>{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=title;return a;};
 const suggest=()=>{
  const fields=suggestPublicQueries(currentSections,rows.map(x=>x.sku));
  const buttons=[...fields.skus.map(x=>[sku,x]),...fields.models.map(x=>[model,x])].map(([field,value])=>{
   const b=document.createElement('button');b.type='button';b.textContent=value;b.disabled=busy;
   b.onclick=()=>{field.value=value;fromDocument.set(field,value);status.textContent='已帶入查詢欄。';};
   return b;
  });
  $('public-suggestions').replaceChildren(...(buttons.length?buttons:[document.createTextNode('目前沒有符合的待查項目，也可以直接輸入公開料號。')]));
 };
 const updateDocument=sections=>{
  if(currentSections===sections)return;
  for(const [field,value] of fromDocument)if(field.value===value)field.value='';
  fromDocument.clear();currentSections=sections;suggest();
 };
 const paint=()=>{suggest();
  const items=rows.slice().reverse().map(x=>{const li=document.createElement('li');li.append(x.zh+'（'+x.sku+'） ',link(x.source,'供應商型錄'));return li;});
  $('public-catalog-results').replaceChildren(...items);clear.disabled=busy||!rows.length;
 };
 for(const el of [sku,model])el.addEventListener('input',()=>fromDocument.delete(el));
 let job=null;
 const begin=({skus=[],models=[],automatic=false}={})=>{
  if(busy||!skus.length&&!models.length)return;
  if(automatic)for(const x of [...skus,...models])attempted.add(x);
  const sections=currentSections;
  busy=true;submit.disabled=true;clear.disabled=true;sku.disabled=true;model.disabled=true;
  $('public-manual-results').replaceChildren();
  status.textContent=(automatic?'正在背景查':'正在查')+' Foamtec 公開資料。翻譯可繼續。';suggest();
  job=(async()=>{
   try{
    const [products,manuals]=await Promise.all([
     Promise.allSettled(skus.map(sku=>searchPublicCatalog({sku,approved:true}))),
     Promise.allSettled(models.map(model=>discoverPublicManuals({model,approved:true}))),
    ]);
    const feedback=[];
    for(const product of products){
     if(product.status==='rejected')feedback.push('型錄查詢暫不可用');
     else if(!product.value)feedback.push('沒有可精確核對的料號規格，未入庫');
     else try{
      rows=mergeVerifiedCatalog(rows,product.value);
      try{localStorage.setItem(publicCatalogKey,JSON.stringify(rows));feedback.push('已查證，已補入本機型錄；後續頁面沿用，已完成的頁面不改');}
      catch{feedback.push('已查證；瀏覽器未允許保存，這次開啟仍有效');}
     }catch{feedback.push('規格有衝突；保留舊紀錄，不覆寫');}
    }
    for(const manual of manuals){
     if(manual.status==='rejected')feedback.push('公開手冊查詢暫不可用');
     else {
      const items=manual.value.map(x=>{const li=document.createElement('li');li.append(link(x.url,x.name));return li;});
      if(!automatic||sections===currentSections)$('public-manual-results').append(...items);
      feedback.push(items.length?'找到 '+items.length+' 份來源候選，尚未證明料號適用':'沒有找到精確機型的公開 PDF');
     }
    }
    if(!automatic||sections===currentSections)status.textContent=[...new Set(feedback)].join('。')+'。';
   }finally{busy=false;submit.disabled=false;sku.disabled=false;model.disabled=false;paint();}
  })();
  return job;
 };
 submit.onclick=()=>{
  if(busy)return;
  const s=sku.value?validSku(sku.value):null,m=model.value?validModel(model.value):null;
  if(!s&&!m||sku.value&&!s||model.value&&!m){status.textContent='只接受 Foamtec 的完整 HT 料號，或廠商加機型（例如 LAM 4520）；不可貼句子或檔名。';return;}
  return begin({skus:s?[s]:[],models:m?[m]:[]});
 };
 const startFor=sections=>{
  if(!auto.checked||!sections||globalThis.navigator?.onLine===false)return;
  const fields=suggestPublicQueries(sections,rows.map(x=>x.sku));
  const skus=fields.skus.filter(x=>!attempted.has(x)).slice(0,2),models=fields.models.filter(x=>!attempted.has(x)).slice(0,1);
  if(busy){void job?.then(()=>{if(sections===currentSections)startFor(sections);},()=>{});return;}
  if(skus.length||models.length)void begin({skus,models,automatic:true});
 };
 clear.onclick=()=>{if(busy)return;try{localStorage.removeItem(publicCatalogKey);rows=[];attempted.clear();paint();status.textContent='已清除本機查證型錄。';}catch{status.textContent='瀏覽器未允許清除；未變更紀錄。';}};
 paint();
 return {apply:(documentTerms,sections)=>applyCatalogFacts(documentTerms,sections,rows),updateDocument,startFor};
}

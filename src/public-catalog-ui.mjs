import {applyCatalogFacts,discoverPublicManuals,mergeVerifiedCatalog,publicCatalogKey,renderablePublicRows,searchPublicCatalog,suggestPublicQueries,validModel,validSku} from './public-catalog.mjs';
export function initPublicCatalog($){
 let rows=[],busy=false,currentSections=null;
 const fromDocument=new Map();
 try{rows=renderablePublicRows(JSON.parse(localStorage.getItem(publicCatalogKey)||'[]'));}catch{}
 const status=$('public-lookup-status'), sku=$('public-sku'), model=$('public-model'), allow=$('public-approved'), submit=$('public-lookup'), clear=$('public-catalog-clear');
 const link=(url,title)=>{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=title;return a;};
 const suggest=()=>{
  const fields=suggestPublicQueries(currentSections,rows.map(x=>x.sku));
  const buttons=[...fields.skus.map(x=>[sku,x]),...fields.models.map(x=>[model,x])].map(([field,value])=>{
   const b=document.createElement('button');b.type='button';b.textContent=value;b.disabled=busy;
   b.onclick=()=>{field.value=value;allow.checked=false;fromDocument.set(field,value);status.textContent='已帶入，尚未送出。';};
   return b;
  });
  $('public-suggestions').replaceChildren(...(buttons.length?buttons:[document.createTextNode('目前沒有符合的待查項目，也可以直接輸入公開料號。')]));
 };
 const updateDocument=sections=>{
  if(currentSections===sections)return;
  for(const [field,value] of fromDocument)if(field.value===value)field.value='';
  fromDocument.clear();allow.checked=false;currentSections=sections;suggest();
 };
 const paint=()=>{suggest();
  const items=rows.slice().reverse().map(x=>{const li=document.createElement('li');li.append(x.zh+'（'+x.sku+'） ',link(x.source,'供應商型錄'));return li;});
  $('public-catalog-results').replaceChildren(...items);clear.disabled=busy||!rows.length;
 };
 for(const el of [sku,model])el.addEventListener('input',()=>{allow.checked=false;fromDocument.delete(el);});
 submit.onclick=async()=>{
  if(busy||!allow.checked||(!sku.value&&!model.value)){status.textContent='請先輸入並確認可公開的料號或機型。';return;}
  const query={sku:sku.value?validSku(sku.value):null,model:model.value?validModel(model.value):null,approved:true};
  if(sku.value&&!query.sku||model.value&&!query.model){status.textContent='只接受 Foamtec 的完整 HT 料號，或廠商加機型（例如 LAM 4520）；不可貼句子或檔名。';return;}
  busy=true;submit.disabled=true;clear.disabled=true;sku.disabled=true;model.disabled=true;allow.disabled=true;
  $('public-manual-results').replaceChildren();
  status.textContent='正在查 Foamtec 公開來源…';suggest();
  try{
   const [product,manuals]=await Promise.allSettled([query.sku?searchPublicCatalog(query):null,query.model?discoverPublicManuals(query):null]);
   const feedback=[];
   if(query.sku){
    if(product.status==='rejected')feedback.push('型錄查詢暫不可用');
    else if(!product.value)feedback.push('沒有可精確核對的料號規格，未入庫');
    else {
     rows=mergeVerifiedCatalog(rows,product.value);
     try{localStorage.setItem(publicCatalogKey,JSON.stringify(rows));feedback.push('已查證，已補入本機型錄；繼續翻譯時會用在符合的後續頁面，已完成的頁面不改');}
     catch{feedback.push('已查證；瀏覽器未允許保存，這次開啟仍有效');}
    }
   }
   if(query.model){
    if(manuals.status==='rejected')feedback.push('公開手冊查詢暫不可用');
    else {
     const items=manuals.value.map(x=>{const li=document.createElement('li');li.append(link(x.url,x.name));return li;});
     $('public-manual-results').replaceChildren(...items);
     feedback.push(items.length?'找到 '+items.length+' 份來源候選，尚未證明料號適用':'沒有找到精確機型的公開 PDF');
    }
   }
   status.textContent=feedback.join('。')+'。';
  }catch{status.textContent='規格有衝突；保留舊紀錄，不覆寫。';}
  finally{busy=false;submit.disabled=false;sku.disabled=false;model.disabled=false;allow.disabled=false;allow.checked=false;paint();}
 };
 clear.onclick=()=>{if(busy)return;try{localStorage.removeItem(publicCatalogKey);rows=[];paint();status.textContent='已清除本機查證型錄。';}catch{status.textContent='瀏覽器未允許清除；未變更紀錄。';}};
 paint();
 return {apply:(documentTerms,sections)=>applyCatalogFacts(documentTerms,sections,rows),updateDocument};
}

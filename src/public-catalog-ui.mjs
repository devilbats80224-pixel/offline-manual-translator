import {builtInOemSources,researchOemContext} from './oem-context-source.mjs';
import {approvedChemicalIds,applyVerifiedChemicalTerms,cleanChemicalIdentities,lookupChemicalIdentity,publicChemicalKey} from './public-chemical-identity.mjs';
import {activePublicCatalog,applyCatalogFacts,discoverPublicManuals,mergeVerifiedCatalog,publicCatalogKey,publicManualHistoryKey,renderablePublicManualHistory,renderablePublicRows,searchPublicCatalog,suggestPublicQueries,validModel,validSku} from './public-catalog.mjs';
export function initPublicCatalog($){
 let rows=[],manualHistory=[],chemicals=[],busy=false,currentSections=null;
 const fromDocument=new Map(),attempts=new WeakMap(),queuedDocuments=new Set();
 try{manualHistory=renderablePublicManualHistory(JSON.parse(localStorage.getItem(publicManualHistoryKey)||'[]'));}catch{}
 const currentLinks=()=>renderablePublicManualHistory(manualHistory);
 try{rows=renderablePublicRows(JSON.parse(localStorage.getItem(publicCatalogKey)||'[]'));}catch{}
 try{chemicals=cleanChemicalIdentities(JSON.parse(localStorage.getItem(publicChemicalKey)||'[]'));}catch{}
 const status=$('public-lookup-status'),sku=$('public-sku'),model=$('public-model'),auto=$('public-auto'),submit=$('public-lookup'),clear=$('public-catalog-clear');
 $('lookup-source-scope').textContent='本機設備資料：'+builtInOemSources().join('、')+'。即時上網查料號：目前接入 '+activePublicCatalog.name+' 公開型錄，化學品身分查美國 NIH PubChem；不代表其他廠商沒有資料。';
 const pref=publicCatalogKey+'.auto.enabled';
 try{auto.checked=localStorage.getItem(pref)!=='off';}catch{auto.checked=true;}
 auto.onchange=()=>{if(!auto.checked)queuedDocuments.clear();try{localStorage.setItem(pref,auto.checked?'on':'off');}catch{}};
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
 const showManuals=models=>{
  const unique=new Map();
  for(const x of currentLinks())if(models.includes(x.model))for(const item of x.links)unique.set(item.url,item);
  $('public-manual-results').replaceChildren(...[...unique.values()].map(x=>{const li=document.createElement('li');li.append(link(x.url,x.name));return li;}));
 };
 const updateDocument=sections=>{
  if(currentSections===sections)return;
  for(const [field,value] of fromDocument)if(field.value===value)field.value='';
  fromDocument.clear();currentSections=sections;showManuals(suggestPublicQueries(sections).models);suggest();
  const records=researchOemContext(sections),target=$('oem-context-sources');
  target.hidden=!records.length;
  target.replaceChildren(...records.map(row=>{
   const item=document.createElement('li');item.append(link(row.url,row.title),'：'+row.description);return item;
  }));
 };
 const paint=()=>{suggest();
  const items=rows.slice().reverse().map(x=>{const li=document.createElement('li');li.append(x.zh+'（'+x.sku+'） ',link(x.source,'供應商型錄'));return li;});
  for(const {cas,zh,formula,source} of chemicals){const li=document.createElement('li');li.append(zh+'（CAS '+cas+'，'+formula+'） ',link(source,'NIH PubChem'));items.push(li);}
  $('public-catalog-results').replaceChildren(...items);clear.disabled=busy||(!rows.length&&!manualHistory.length&&!chemicals.length);
 };
 for(const el of [sku,model])el.addEventListener('input',()=>fromDocument.delete(el));
 const begin=({skus=[],models=[],casIds=[],automatic=false,sections=currentSections}={})=>{
  if(busy||!skus.length&&!models.length&&!casIds.length)return;
  if(automatic)for(const x of [...skus,...models,...casIds])attempts.get(sections).add(x);
  busy=true;submit.disabled=true;clear.disabled=true;sku.disabled=true;model.disabled=true;
  if(!automatic)$('public-manual-results').replaceChildren();
  if(!automatic||sections===currentSections)status.textContent=(automatic?'正在背景查':'正在查')+'公開來源。翻譯可繼續。';suggest();
  return (async()=>{
   try{
    const [products,manuals,identities]=await Promise.all([
     Promise.allSettled(skus.map(sku=>searchPublicCatalog({sku,approved:true}))),
     Promise.allSettled(models.map(model=>discoverPublicManuals({model,approved:true}))),
     Promise.allSettled(casIds.map(cas=>lookupChemicalIdentity(cas))),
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
    for(const [i,manual] of manuals.entries()){
     if(manual.status==='rejected')feedback.push('公開手冊查詢暫不可用');
     else {
      if(manual.value.length){
       manualHistory=renderablePublicManualHistory([...currentLinks(),{model:models[i],checkedAt:Date.now(),links:manual.value}]);
       try{localStorage.setItem(publicManualHistoryKey,JSON.stringify(manualHistory));}catch{}
      }
      feedback.push(manual.value.length?'找到 '+manual.value.length+' 份來源候選，尚未證明料號適用':'沒有找到精確機型的公開 PDF');
     }
    }
    if(identities.some(x=>x.status==='fulfilled'&&x.value)){
     chemicals=cleanChemicalIdentities([...chemicals,...identities.flatMap(x=>x.status==='fulfilled'&&x.value?[x.value]:[])]);
     try{localStorage.setItem(publicChemicalKey,JSON.stringify(chemicals));feedback.push('公開化學品身分已補入本機詞庫');}
     catch{feedback.push('已查證；瀏覽器未允許保存，這次開啟仍有效');}
    }else if(casIds.length)feedback.push('未查證到可用的化學品身分，翻譯照常');
    if(!automatic||sections===currentSections){
     showManuals(automatic?suggestPublicQueries(sections).models:models);
     status.textContent=[...new Set(feedback)].join('。')+'。';
    }
   }finally{busy=false;submit.disabled=false;sku.disabled=false;model.disabled=false;paint();
    if(queuedDocuments.size)queueMicrotask(drain);
   }
  })();
 };
 submit.onclick=()=>{
  if(busy)return;
  const s=sku.value?validSku(sku.value):null,m=model.value?validModel(model.value):null;
  if(!s&&!m||sku.value&&!s||model.value&&!m){status.textContent='只接受 Foamtec 的完整 HT 料號，或廠商加機型（例如 LAM 4520）；不可貼句子或檔名。';return;}
  return begin({skus:s?[s]:[],models:m?[m]:[]});
 };
 const drain=()=>{
  if(busy||!auto.checked||globalThis.navigator?.onLine===false)return;
  for(const sections of queuedDocuments){
   const fields=suggestPublicQueries(sections,rows.map(x=>x.sku));
   if(!attempts.has(sections))attempts.set(sections,new Set());
   const attempted=attempts.get(sections),knownModels=new Set(currentLinks().map(x=>x.model));
   const skus=fields.skus.filter(x=>!attempted.has(x)).slice(0,2),models=fields.models.filter(x=>!attempted.has(x)&&!knownModels.has(x)).slice(0,1);
   const casIds=approvedChemicalIds(sections,chemicals.map(x=>x.cas)).filter(x=>!attempted.has(x)).slice(0,1);
   if(!skus.length&&!models.length&&!casIds.length){queuedDocuments.delete(sections);continue;}
   void begin({skus,models,casIds,automatic:true,sections});
   return;
  }
 };
 const startFor=sections=>{if(auto.checked&&Array.isArray(sections)){queuedDocuments.add(sections);drain();}};
 clear.onclick=()=>{if(busy)return;try{localStorage.removeItem(publicCatalogKey);localStorage.removeItem(publicManualHistoryKey);localStorage.removeItem(publicChemicalKey);rows=[];manualHistory=[];chemicals=[];queuedDocuments.clear();if(currentSections)attempts.delete(currentSections);showManuals([]);paint();status.textContent='已清除本機查證型錄與公開來源紀錄。';}catch{status.textContent='瀏覽器未允許清除；未變更紀錄。';}};
 paint();
 return {apply:(documentTerms,sections)=>{
  const out=applyCatalogFacts(documentTerms,sections,rows);
  for(const [key,value] of applyVerifiedChemicalTerms(sections,chemicals))if(!out.has(key)&&!out.conflicts.has(key))out.set(key,value);
  return out;
 },updateDocument,startFor,forget:sections=>queuedDocuments.delete(sections),stopPending:()=>queuedDocuments.clear()};
}

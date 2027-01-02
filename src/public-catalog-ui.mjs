import {createPublicResearchDiscovery,prepareCurrentPublicResearch,prepareNamedPublicResearch,resolvePublicResearchReading} from './public-research-discovery.mjs';
import {deriveConsumableTerms} from './document-consumables.mjs';
import {exportPublicLearned,importPublicLearned,markPublicPortableClear} from './public-portable-learning.mjs';
import {naerEvidenceSource,publicMaintenanceTitleProof} from './public-maintenance-evidence.mjs';
import {currentPublicTechnicalReference,publicTechnicalReferenceDisplay,publicTechnicalReferenceKey} from './public-technical-reference.mjs';
import {prepareVerifiedPublicExcerpt} from './verified-public-query.mjs';
import {applyCorroboratedPublicTerms,checkedMaintenanceDiscovery,excerptLookupIdentity,loadPublicResearchState,publicAcceptedEvidenceKey,publicCandidateEvidenceKey,publicEvidenceKey,publicQueryKey,researchVerifiedPublicExcerpt,savePublicResearchState} from './public-excerpt-research.mjs';
import {builtInOemSources,researchOemContext} from './oem-context-source.mjs';
import {approvedChemicalIds,applyVerifiedChemicalTerms,currentFailedChemicalBinding,cleanChemicalIdentities,lookupChemicalIdentity,publicChemicalKey} from './public-chemical-identity.mjs';
import {activePublicCatalog,applyCatalogFacts,discoverPublicManuals,mergeVerifiedCatalog,publicCatalogKey,publicManualHistoryKey,renderablePublicManualHistory,renderablePublicRows,searchPublicCatalog,suggestPublicQueries,validModel,validSku} from './public-catalog.mjs';
export function initPublicCatalog($,{onLearned=()=>{},allowNetwork=true,allowStorage=true,fixedAutomatic=false}={}){
 let rows=[],manualHistory=[],chemicals=[],publicState={history:[],accepted:[]},busy=false,activeExcerpt=null,excerptEpoch=0,currentSections=null;
 const technicalReferences=new Map();
 let discoveryStorage; if(allowStorage)try{discoveryStorage=globalThis.localStorage;}catch{}
 const discovery=createPublicResearchDiscovery({fetcher:(...args)=>globalThis.fetch(...args),storage:discoveryStorage});
 const discoveryQuery=$('public-discovery-query'),discoverySubmit=$('public-discovery-submit'),discoveryStatus=$('public-discovery-status'),discoveryResults=$('public-discovery-results'),discoveryWeb=$('public-discovery-web');
 const showDiscovery=()=>{if(discoveryResults)discoveryResults.replaceChildren(...[...new Map(discovery.records().map(x=>[x.url,x])).values()].map(x=>{const li=document.createElement('li');li.append(link(x.url,x.title),'（'+x.provider+' 公開來源線索，非核准譯法）');return li;}));};
 let discoveryStatusTicket=null;
 const runDiscovery=async claim=>{
  if(!allowNetwork||!claim)return null;
  const ticket={};discoveryStatusTicket=ticket;const statusCurrent=()=>discoveryStatus&&discoveryStatusTicket===ticket;
  if(statusCurrent())discoveryStatus.textContent='背景查詢公開資料，翻譯照常。';
  const result=await discovery.lookup(claim,partial=>{showDiscovery();if(statusCurrent()&&partial.sources.length)discoveryStatus.textContent='已找到公開來源線索；其他來源仍在背景查詢，未自動採用譯法。';});
  if(!result){if(statusCurrent())discoveryStatus.textContent='來源或查詢已變更，未採用回傳資料。';return null;}
  showDiscovery();if(statusCurrent())discoveryStatus.textContent=result.sources.length?'已找到公開來源線索；須核對原廠或權威來源，未自動採用譯法。':result.unavailable.length?'部分公開資料來源暫不可用；未找到可核對資料。':'未找到可核對的公開資料。';return result;
 };
 const restoreTechnicalReferences=()=>{technicalReferences.clear();if(allowStorage)try{for(const r of publicTechnicalReferenceDisplay(localStorage))technicalReferences.set(r.query+'|'+r.role,r);}catch{}};
 restoreTechnicalReferences();
 const triedExcerpts=new Set(),excerptBudget=new Map(),pendingExcerpts=new Map();
 const servedDocuments=new Map();let excerptTurn=0;
 const discardExcerpts=(predicate=()=>true)=>{
  for(const [id,item] of pendingExcerpts)if(predicate(item.input)){pendingExcerpts.delete(id);item.resolve('cancelled');}
 };
 const fromDocument=new Map(),attempts=new WeakMap(),queuedDocuments=new Set(),ordinaryTyped=new WeakMap();
 if(allowStorage)try{manualHistory=renderablePublicManualHistory(JSON.parse(localStorage.getItem(publicManualHistoryKey)||'[]'));}catch{}
 const currentLinks=()=>renderablePublicManualHistory(manualHistory);
 if(allowStorage)try{rows=renderablePublicRows(JSON.parse(localStorage.getItem(publicCatalogKey)||'[]'));}catch{}
 if(allowStorage)try{chemicals=cleanChemicalIdentities(JSON.parse(localStorage.getItem(publicChemicalKey)||'[]'));}catch{}
 if(allowStorage)try{publicState=loadPublicResearchState(localStorage);}catch{}
 const status=$('public-lookup-status'),sku=$('public-sku'),model=$('public-model'),auto=fixedAutomatic?Object.freeze({checked:allowNetwork}):$('public-auto'),submit=$('public-lookup'),clear=$('public-catalog-clear');
 $('lookup-source-scope').textContent='本機設備資料：'+builtInOemSources().join('、')+'。即時上網查料號：目前接入 '+activePublicCatalog.name+' 公開型錄，化學品身分查美國 NIH PubChem；未能翻譯的公開廠商／機型／料號／技術詞句可查 Crossref 與 Wikimedia；一般網頁可另開搜尋，並非全網即時 API。不送原檔或私人上下文。';
 const pref=publicCatalogKey+'.auto.enabled';
 if(!fixedAutomatic&&allowStorage)try{auto.checked=localStorage.getItem(pref)!=='off';}catch{auto.checked=true;}
 if(!allowNetwork){if(!fixedAutomatic){auto.checked=false;auto.disabled=true;}if(discoverySubmit)discoverySubmit.disabled=true;}
 if(discoverySubmit)discoverySubmit.onclick=()=>{if(!allowNetwork)return;const claim=prepareNamedPublicResearch({query:discoveryQuery?.value,explicit:true});if(!claim){if(discoveryStatus)discoveryStatus.textContent='請只輸入公開廠商、機型、料號、製程或公開技術詞句，不含私人資料。';return;}if(discoveryWeb){const url=new URL('https://www.google.com/search');url.searchParams.set('q',claim.query);discoveryWeb.href=url.href;discoveryWeb.hidden=false;}return runDiscovery(claim);};
 if(!fixedAutomatic)auto.onchange=()=>{if(!allowNetwork)return;if(!auto.checked){queuedDocuments.clear();discardExcerpts();excerptEpoch++;discovery.cancel();}else drainExcerpts();if(allowStorage)try{localStorage.setItem(pref,auto.checked?'on':'off');}catch{}};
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
  const list=$('public-excerpt-results');
  const records=publicState.history.slice(-6),shown=new Set(records.map(record=>record.queryKey));
  const prior=publicState.accepted.filter(record=>!shown.has(record.queryKey)).slice(0,4);
  list.replaceChildren(...[...records,...prior].map(record=>{
   const li=document.createElement('li');
   const newNames=(record.learned??[]).map(x=>x.en);
   const row=record.links.find(x=>newNames.some(en=>publicMaintenanceTitleProof(x.title,en)))??record.links[0];
   const names=[...new Set([...record.matches,...newNames])];
   // Per-result authority survives unrelated queue updates; the shared line
   // reports the current lookup only, not the status of this evidence row.
   li.setAttribute?.('data-evidence-authority','reference-only');
   li.append(link(row.url,row.title),names.length?'（文獻術語線索，非譯法核准：'+names.join('、')+'）':'（文獻線索，未寫入譯法）');
   if(record.learned?.length){
    li.append('。用語來源：',link(naerEvidenceSource.dataset,naerEvidenceSource.title+' '+naerEvidenceSource.version),
     '，依',link(naerEvidenceSource.license,'政府資料開放授權條款第 1 版'),'提供；本工具依半導體維修語境篩選。');
   }
   return li;
  }));
  for(const r of technicalReferences.values()){const li=document.createElement('li');li.append(link(r.url,r.query+'：'+r.target),'（Wikimedia 公開術語參考，待核對；非自動核准）');for(const url of r.taiwanEvidence??[])li.append(' ',link(url,'臺灣技術術語來源'));list.append(li);}
  const items=rows.slice().reverse().map(x=>{const li=document.createElement('li');li.append(x.zh+'（'+x.sku+'） ',link(x.source,'供應商型錄'));return li;});
  for(const {cas,zh,formula,source} of chemicals){const li=document.createElement('li');li.append(zh+'（CAS '+cas+'，'+formula+'） ',link(source,'NIH PubChem'));items.push(li);}
  $('public-catalog-results').replaceChildren(...items);clear.disabled=busy||(!rows.length&&!manualHistory.length&&!chemicals.length&&!publicState.history.length&&!publicState.accepted.length&&!technicalReferences.size);
 };
 for(const el of [sku,model])el.addEventListener('input',()=>fromDocument.delete(el));
 const begin=({skus=[],models=[],casIds=[],automatic=false,sections=currentSections}={})=>{
  if(busy||!skus.length&&!models.length&&!casIds.length)return;
  if(automatic)for(const x of [...skus,...models,...casIds])attempts.get(sections).add(x);
  const typedSource=ordinaryTyped.get(sections);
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
      const old=rows.find(x=>x.sku===product.value.sku);rows=mergeVerifiedCatalog(rows,product.value);
      const accepted=rows.find(x=>x.sku===product.value.sku);
      if(allowStorage)try{localStorage.setItem(publicCatalogKey,JSON.stringify(rows));feedback.push('已查證，已補入本機型錄；只補正相關尚未完成的譯文。');}
      catch{feedback.push('已查證；瀏覽器未允許保存，這次開啟仍有效');}
      if(automatic&&!old&&accepted&&auto.checked&&typedSource===ordinaryTyped.get(sections)&&typedSource?.digest&&typedSource.bindings.some(b=>b.sku===accepted.sku&&sections[b.si]===b.section&&b.section.units[b.ui]===b.unit&&b.unit.text===b.text))onLearned(typedSource.digest,sections);
     }catch{feedback.push('規格有衝突；保留舊紀錄，不覆寫');}
    }
    for(const [i,manual] of manuals.entries()){
     if(manual.status==='rejected')feedback.push('公開手冊查詢暫不可用');
     else {
      if(manual.value.length){
       manualHistory=renderablePublicManualHistory([...currentLinks(),{model:models[i],checkedAt:Date.now(),links:manual.value}]);
       if(allowStorage)try{localStorage.setItem(publicManualHistoryKey,JSON.stringify(manualHistory));}catch{}
      }
      feedback.push(manual.value.length?'找到 '+manual.value.length+' 份來源候選，尚未證明料號適用':'沒有找到精確機型的公開 PDF');
     }
    }
    if(identities.some(x=>x.status==='fulfilled'&&x.value)){
     const priorIds=new Set(chemicals.map(x=>x.cas));
     chemicals=cleanChemicalIdentities([...chemicals,...identities.flatMap(x=>x.status==='fulfilled'&&x.value?[x.value]:[])]);
     const live=ordinaryTyped.get(sections);if(automatic&&auto.checked&&live?.digest&&live.casBindings?.some(b=>!priorIds.has(b.cas)&&chemicals.some(x=>x.cas===b.cas)&&currentFailedChemicalBinding(sections,b)))onLearned(live.digest,sections);
     if(allowStorage)try{localStorage.setItem(publicChemicalKey,JSON.stringify(chemicals));feedback.push('公開化學品身分已補入本機詞庫');}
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
  if(!allowNetwork){status.textContent='此工作區只在本機處理。';return;}
  if(busy)return;
  const s=sku.value?validSku(sku.value):null,m=model.value?validModel(model.value):null;
  const other=[sku.value&&!s?sku.value:null,model.value&&!m?model.value:null].filter(Boolean);
  const claims=other.map(query=>prepareNamedPublicResearch({query,explicit:true}));
  if(claims.some(x=>!x)||!s&&!m&&!claims.length){status.textContent='請只輸入公開料號、廠商或設備型號，不含私人資料。';return;}
  const specialized=s||m?begin({skus:s?[s]:[],models:m?[m]:[]}):null;
  for(const claim of claims)void runDiscovery(claim);
  if(claims.length&&!specialized)status.textContent='此料號／機型改用一般公開資料來源查詢。';
  return specialized;

 };
 const drain=()=>{
  if(!allowNetwork)return;
  if(busy||!auto.checked||globalThis.navigator?.onLine===false)return;
  for(const sections of queuedDocuments){
   const typed=ordinaryTyped.get(sections),fields=typed?.onlyTyped?{skus:[],models:[]}:suggestPublicQueries(sections,rows.map(x=>x.sku));
   const existingSkus=new Set(rows.map(x=>x.sku));
   for(const sku of typed?.skus??[])if(!existingSkus.has(sku)&&!fields.skus.includes(sku))fields.skus.push(sku);
   for(const model of typed?.models??[])if(!fields.models.includes(model))fields.models.push(model);
   if(!attempts.has(sections))attempts.set(sections,new Set());
   const attempted=attempts.get(sections),knownModels=new Set(currentLinks().map(x=>x.model));
   // A source that explicitly prints contradictory specifications for one
   // identifier is not an unknown product. Keep the source conflict held;
   // neither inferred nor typed automatic lookup may select one version.
   // Compute only when a product query is actually queued, from the live
   // sections at dispatch. Manual evidence lookup remains independent.
   const conflicts=fields.skus.length?deriveConsumableTerms(sections).conflicts:new Set();
   const skus=fields.skus.filter(x=>!attempted.has(x)&&!conflicts.has(x.toLowerCase())).slice(0,2),models=fields.models.filter(x=>!attempted.has(x)&&!knownModels.has(x)).slice(0,1);
   const casIds=(typed?.onlyTyped?[...new Set((typed.casBindings??[]).filter(b=>currentFailedChemicalBinding(sections,b)&&!chemicals.some(c=>c.cas===b.cas)).map(b=>b.cas))]:approvedChemicalIds(sections,chemicals.map(x=>x.cas))).filter(x=>!attempted.has(x)).slice(0,1);
   if(!skus.length&&!models.length&&!casIds.length){queuedDocuments.delete(sections);continue;}
   void begin({skus,models,casIds,automatic:true,sections});
   return;
  }
 };
 const startFor=(sections,typed)=>{if(allowNetwork&&auto.checked&&Array.isArray(sections)){
  if(typed){
   let skus=(typed.skus??[]).filter(x=>validSku(x)===x),models=(typed.models??[]).filter(x=>validModel(x)===x),casBindings=(typed.casBindings??[]).filter(b=>currentFailedChemicalBinding(sections,b));
   const digest=/^[a-f0-9]{64}$/u.test(typed.documentDigest??'')?typed.documentDigest:null,prior=ordinaryTyped.get(sections);
   if(typed.onlyTyped&&prior?.onlyTyped&&prior.digest===digest){skus=[...new Set([...prior.skus,...skus])];models=[...new Set([...prior.models,...models])];casBindings=[...(prior.casBindings??[]),...casBindings.filter(b=>!(prior.casBindings??[]).some(x=>x.cas===b.cas&&x.unit===b.unit))];}
   if(!prior||prior.onlyTyped!==Boolean(typed.onlyTyped)||prior.digest!==digest||JSON.stringify(prior.skus)!==JSON.stringify(skus)||JSON.stringify(prior.models)!==JSON.stringify(models)||casBindings.some(b=>!(prior.casBindings??[]).some(x=>x.cas===b.cas&&x.unit===b.unit&&x.text===b.text))){
    const bindings=[];
    if(digest)for(const [si,section] of sections.entries())for(const [ui,unit] of (section.units??[]).entries())for(const sku of skus){
     if(typeof unit.text==='string'&&new RegExp('(?<![A-Z0-9-])'+sku+'(?![A-Z0-9-])','iu').test(unit.text))bindings.push({sku,si,section,ui,unit,text:unit.text});
    }
    ordinaryTyped.set(sections,{skus,models,digest,bindings,casBindings,onlyTyped:Boolean(typed.onlyTyped)});
   }
  }
  queuedDocuments.add(sections);drain();
 }};
 const maxFor=candidate=>candidate?16:2;
 const budgetKey=(input,candidate)=>input.documentDigest+'|'+(candidate?'term':'general');
 const learnedAlready=(input,candidate)=>candidate&&[...publicState.history,...publicState.accepted].some(record=>record.learned?.some(x=>x.en===candidate.en&&x.row===candidate.row&&x.scope===candidate.scope));
 const runExcerpt=async (input,probe,candidate)=>{
  const budget=budgetKey(input,candidate);
  if(!auto.checked||(excerptBudget.get(budget)??0)>=maxFor(candidate)||learnedAlready(input,candidate))return;
  if(globalThis.navigator?.onLine===false)return 'offline';
  const startedEpoch=excerptEpoch;
  try{
   const key=await publicQueryKey(input.documentDigest,excerptLookupIdentity(probe,candidate));
   if(!auto.checked||excerptEpoch!==startedEpoch||!key||triedExcerpts.has(key)||publicState.history.some(r=>r.queryKey===key))return;
   if(globalThis.navigator?.onLine===false)return 'offline';
   triedExcerpts.add(key);
   excerptBudget.set(budget,(excerptBudget.get(budget)??0)+1);
   if(activeExcerpt)activeExcerpt.counted=true;
   const line=$('public-excerpt-status');
   line.textContent='正在背景查公開文獻，翻譯照常。';
   const record=await researchVerifiedPublicExcerpt(input);
   if(!auto.checked||excerptEpoch!==startedEpoch)return;
   if(!record){line.textContent='這段沒找到可直接核對的公開資料。';return;}
   let persistent=false;
   if(allowStorage)try{persistent=savePublicResearchState(localStorage,publicState,record);}catch{}
   line.textContent=(record.matches.length||record.learned?.length)?(persistent?'找到來源，已保存文獻線索；不自動核准譯法。':'找到來源，僅供核對；瀏覽器未能保存。'):'找到可能相關的公開文獻，未自動採用譯法。';
   paint();
   if(record.matches.length||record.learned?.length)onLearned(input.documentDigest,input.sections);
  }catch{if(auto.checked&&excerptEpoch===startedEpoch)$('public-excerpt-status').textContent='公開文獻查詢暫不可用，翻譯照常。';}
 };
 const showExcerptQueue=()=>{
  const line=$('public-excerpt-status');
  if(pendingExcerpts.size)line.textContent=globalThis.navigator?.onLine===false
   ?'等網路恢復：'+pendingExcerpts.size+' 筆公開文獻尚未查詢，翻譯照常。'
   :'已排隊 '+pendingExcerpts.size+' 筆公開文獻查詢，翻譯照常。';
 };
 const drainExcerpts=()=>{
  if(activeExcerpt||!auto.checked)return;
  if(globalThis.navigator?.onLine===false){showExcerptQueue();return;}
  // Give the least recently served verified edition the next turn. Within
  // that edition alternate the typed and generic lanes when both have work.
  // The verified source registry bounds editions; per-edition lane budgets
  // bound retained work independently of the number of uploaded copies.
  let selected;
  for(const [id,item] of pendingExcerpts){
   const prior=servedDocuments.get(item.input.documentDigest);
   const rank=prior?.turn??0,repeat=Boolean(prior&&prior.typed===Boolean(item.candidate));
   if(!selected||rank<selected.rank||(rank===selected.rank&&selected.repeat&&!repeat))selected={id,item,rank,repeat};
  }
  if(!selected)return;
  const {id,item}=selected;
  pendingExcerpts.delete(id);
  activeExcerpt={id,...item};
  servedDocuments.set(item.input.documentDigest,{turn:++excerptTurn,typed:Boolean(item.candidate)});
  const epoch=excerptEpoch;
  void runExcerpt(item.input,item.probe,item.candidate).catch(()=>{
   if(auto.checked&&excerptEpoch===epoch)$('public-excerpt-status').textContent='公開文獻查詢暫不可用，翻譯照常。';
  }).then(result=>{
   activeExcerpt=null;
   if(result==='offline'&&auto.checked&&excerptEpoch===epoch)pendingExcerpts.set(id,item);
   else item.resolve(result);
   drainExcerpts();
  });
 };
 globalThis.addEventListener?.('online',drainExcerpts);
 const searchExcerpt=async input=>{
  if(!allowNetwork||!auto.checked)return;
  const probe=prepareVerifiedPublicExcerpt(input);
  if(!probe)return;
  const candidate=checkedMaintenanceDiscovery(input,probe);
  if((input.discoverTerm&&!candidate)||learnedAlready(input,candidate))return;
  const id=input.documentDigest+'\n'+excerptLookupIdentity(probe,candidate);
  if(activeExcerpt?.id===id)return activeExcerpt.done;
  if(pendingExcerpts.has(id))return pendingExcerpts.get(id).done;
  const key=budgetKey(input,candidate);
  let reserved=(excerptBudget.get(key)??0)+Number(activeExcerpt&&budgetKey(activeExcerpt.input,activeExcerpt.candidate)===key&&!activeExcerpt.counted);
  for(const item of pendingExcerpts.values())if(budgetKey(item.input,item.candidate)===key)reserved++;
  if(reserved>=maxFor(candidate)){
   $('public-excerpt-status').textContent='這份手冊已達本輪公開文獻查詢上限；其餘項目尚未查詢，翻譯照常。';
   return 'deferred-limit';
  }
  let resolve;
  const done=new Promise(r=>{resolve=r;});
  pendingExcerpts.set(id,{input,probe,candidate,done,resolve});
  if(activeExcerpt||globalThis.navigator?.onLine===false)showExcerptQueue();
  drainExcerpts();
  return done;
 };
 clear.onclick=()=>{if(!allowNetwork||!allowStorage||busy)return;try{markPublicPortableClear(localStorage,'all');localStorage.removeItem(publicCatalogKey);localStorage.removeItem(publicManualHistoryKey);localStorage.removeItem(publicChemicalKey);localStorage.removeItem(publicEvidenceKey);localStorage.removeItem(publicAcceptedEvidenceKey);localStorage.removeItem(publicCandidateEvidenceKey);localStorage.removeItem(publicTechnicalReferenceKey);rows=[];manualHistory=[];chemicals=[];publicState={history:[],accepted:[]};technicalReferences.clear();discardExcerpts();excerptEpoch++;triedExcerpts.clear();excerptBudget.clear();servedDocuments.clear();excerptTurn=0;$('public-excerpt-status').textContent='';queuedDocuments.clear();if(currentSections)attempts.delete(currentSections);showManuals([]);discovery.clear();showDiscovery();paint();status.textContent='已清除本機查證型錄與公開來源紀錄。';}catch{status.textContent='瀏覽器未允許清除；未變更紀錄。';}};
 paint();showDiscovery();
 const resetQueries=()=>{technicalReferences.clear();discovery.cancel();showDiscovery();discardExcerpts();excerptEpoch++;triedExcerpts.clear();excerptBudget.clear();servedDocuments.clear();excerptTurn=0;queuedDocuments.clear();if(currentSections)attempts.delete(currentSections);};
 const clearOwnedPublic=kind=>{if(!allowNetwork||!allowStorage||busy)return false;try{
  if(kind==='cache'){
   markPublicPortableClear(localStorage,'cache');
   for(const key of [publicManualHistoryKey,publicEvidenceKey,publicCandidateEvidenceKey,publicTechnicalReferenceKey])localStorage.removeItem(key);
   manualHistory=[];publicState=loadPublicResearchState(localStorage);discovery.clear();resetQueries();$('public-excerpt-status').textContent='';showManuals([]);
  }else if(kind==='memory'){
   markPublicPortableClear(localStorage,'memory');
   for(const key of [publicCatalogKey,publicChemicalKey,publicAcceptedEvidenceKey,publicTechnicalReferenceKey])localStorage.removeItem(key);
   rows=[];chemicals=[];publicState=loadPublicResearchState(localStorage);resetQueries();
  }else return false;
  paint();return true;
 }catch{return false;}};
 const exportPortable=()=>allowStorage?exportPublicLearned(localStorage):null;
 const importPortable=(raw,options)=>{
  if(!allowStorage||busy)throw Error('公開資料目前無法匯入。');
  const receipt=importPublicLearned(localStorage,raw,options);
  rows=receipt.data.catalog;chemicals=receipt.data.chemicals;manualHistory=receipt.data.manuals;publicState=loadPublicResearchState(localStorage);
  resetQueries();restoreTechnicalReferences();paint();return receipt;
 };
 return {clearOwnedPublic,exportPortable,importPortable,noteTechnicalReference:receipt=>{const r=currentPublicTechnicalReference(receipt);if(!r)return false;technicalReferences.set(r.query+'|'+r.role,r);paint();return true;},apply:(documentTerms,sections,digest)=>{
  const out=applyCatalogFacts(documentTerms,sections,rows);
  for(const [key,value] of applyVerifiedChemicalTerms(sections,chemicals))if(!out.has(key)&&!out.conflicts.has(key))out.set(key,value);
  for(const [key,value] of applyCorroboratedPublicTerms(digest,sections,publicState.history,publicState.accepted))if(!out.has(key)&&!out.conflicts.has(key))out.set(key,value);
  return out;
  },updateDocument,startFor,searchExcerpt,researchReading:input=>{const receipt=allowNetwork&&auto.checked?prepareCurrentPublicResearch({...input,current:()=>auto.checked&&input.current()===true}):null;return resolvePublicResearchReading({...input,receipt,discovery:{lookupReading:claim=>{const reading=discovery.lookupReading(claim);void discovery.lookup(claim,()=>showDiscovery()).then(()=>showDiscovery());return reading;}}});},researchCurrent:input=>{if(!allowNetwork||!auto.checked)return null;return runDiscovery(prepareCurrentPublicResearch({...input,current:()=>auto.checked&&input.current()===true}));},forget:sections=>{
  queuedDocuments.delete(sections);
  discardExcerpts(input=>input.sections===sections);
  if(activeExcerpt?.input.sections===sections)excerptEpoch++;
 },stopPending:()=>{queuedDocuments.clear();discardExcerpts();excerptEpoch++;discovery.cancel();}};
}

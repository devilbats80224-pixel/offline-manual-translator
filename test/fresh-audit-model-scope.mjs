// Test-only instrumentation. Transport sends and semantic owner attempts are
// deliberately distinct. A selected visual capture is not a selected-only
// translation, and unbound requests cannot be assigned by guesswork.
export function createFreshAuditModelScope(){
 const contexts=new WeakMap(),jobs=new Map(),channels=new Set(['worker','native','local-fallback']),areas=new Set(['body','body-conflict','figure','figure-uncertain','figure-conflict','region','restore','late-retry','health','other']);
 const scopes=['selected','unselected','unbound'],empty=()=>Object.fromEntries(scopes.map(k=>[k,0])),counts=Object.fromEntries([...channels].map(k=>[k,empty()])),byArea=Object.fromEntries([...channels].map(k=>[k,Object.fromEntries(scopes.map(s=>[s,{}]))]));
 const validPage=(p,n)=>Number.isSafeInteger(p)&&p>=1&&p<=n;
 const register=(job,plan,live)=>{
  if(!job||typeof job!=='object'||jobs.has(job)||!Number.isSafeInteger(plan?.documentPages)||plan.documentPages<1||!Array.isArray(plan.pages)||!plan.pages.length||new Set(plan.pages).size!==plan.pages.length||!plan.pages.every(p=>validPage(p,plan.documentPages))||typeof live!=='function'||live()!==true)return false;
  jobs.set(job,{plan,live,pages:new Set(plan.pages),compared:new Set(),comparisonEvents:empty()});return true;
 };
 const current=entry=>{try{return entry&&entry.live()===true;}catch{return false;}};
 const bind=(job,page,context)=>{
  const entry=jobs.get(job);if(!current(entry)||!validPage(page,entry.plan.documentPages)||!context||typeof context!=='object')return false;
  if(contexts.has(context)){const old=contexts.get(context);if(old?.entry===entry&&old.page===page)return true;contexts.set(context,null);return false;}
  contexts.set(context,{entry,page});return true;
 };
 const record=(context,area,channel='worker')=>{
  if(!jobs.size||!channels.has(channel))return;
  const bound=context&&typeof context==='object'?contexts.get(context):null,key=current(bound?.entry)?bound.entry.pages.has(bound.page)?'selected':'unselected':'unbound',safeArea=areas.has(area)?area:'other';
  counts[channel][key]++;byArea[channel][key][safeArea]=(byArea[channel][key][safeArea]??0)+1;
 };
 const comparison=(job,page,members)=>{
  const entry=jobs.get(job);if(!current(entry)||!validPage(page,entry.plan.documentPages))return;
  const related=Array.isArray(members)&&members.length?members.map(m=>m?.page):[page];if(!related.every(p=>validPage(p,entry.plan.documentPages))){entry.comparisonEvents.unbound++;return;}
  for(const p of new Set(related))entry.compared.add(p);
  // Cross-page groups are explicit. Don't count a mixed group as an
  // exclusively selected-page comparison.
  const key=related.every(p=>entry.pages.has(p))?'selected':related.every(p=>!entry.pages.has(p))?'unselected':'unbound';entry.comparisonEvents[key]++;
 };
 const read=()=>({schema:'fresh-audit-model-scope-v1',semanticExecution:'whole-document-ordinary',visualCapture:'selected-pages',selectedOnlyLatency:false,workerOwnerAttempts:structuredClone(counts.worker),nativeAlternateAttempts:structuredClone(counts.native),localFallbackAttempts:structuredClone(counts['local-fallback']),ownerAttemptAreas:structuredClone(byArea),documents:[...jobs.values()].map(e=>({documentPages:e.plan.documentPages,selectedPages:[...e.pages],unselectedPages:Array.from({length:e.plan.documentPages},(_,i)=>i+1).filter(p=>!e.pages.has(p)),actualComparedPages:[...e.compared].sort((a,b)=>a-b),comparisonEvents:structuredClone(e.comparisonEvents)}))});
 return {register,bind,record,comparison,read};
}

const once=(text,old,replacement)=>{if(text.split(old).length!==2)throw Error('exact audit instrumentation anchor: '+old.slice(0,80));return text.replace(old,replacement);};
// Call only after the existing test-only fresh local corpus hook was
// installed. No production app/engine source is changed in Git.
export function instrumentAffectedFreshAuditRequestScope({app,observer}){
 if(typeof app!=='string'||typeof observer!=='string'||!app.includes('requestFreshCorpusAudit')||!app.includes('freshCorpusAuditJobs'))throw Error('not an affected fresh local audit');
 const code=createFreshAuditModelScope.toString();
 app=once(app,'const freshCorpusAuditJobs=new WeakMap();',`const freshCorpusAuditJobs=new WeakMap();\n${code}\nconst freshAuditModelScope=createFreshAuditModelScope();\nObject.defineProperty(window,'__readFreshAuditModelScope',{value:()=>freshAuditModelScope.read(),configurable:false});\nObject.defineProperty(window,'__noteFreshAuditModelRequest',{value:(context,area,channel)=>{if(location.protocol==='file:')freshAuditModelScope.record(context,area,channel);},configurable:false});`);
 app=once(app,'freshCorpusAuditJobs.set(j,p);','freshCorpusAuditJobs.set(j,p);const auditDoc=j.doc,auditFile=j.file;if(!freshAuditPublicJob(j)||!freshAuditModelScope.register(j,p,()=>location.protocol===\'file:\'&&j.doc===auditDoc&&j.file===auditFile&&j.retainedPreviewPlan===p&&j.doc.fileDigest===p.sha))return false;');
 app=once(app,'const pageSources=s.units.map(u=>u.text),renderContext=maintenanceRenderingContext(j.doc,index,chamber,documentMaintenance,j.cassetteFeedContext,j.automaticScope);','const pageSources=s.units.map(u=>u.text),renderContext=maintenanceRenderingContext(j.doc,index,chamber,documentMaintenance,j.cassetteFeedContext,j.automaticScope);if(freshAuditPublicJob(j))freshAuditModelScope.bind(j,s.p,renderContext);');
 app=once(app,'const coverageDoc=imageJobDocument,coverageContext=captureImageCoverageContext(coverageDoc,index,imageJobRevision,imageDocumentContext);','const coverageDoc=imageJobDocument,coverageContext=captureImageCoverageContext(coverageDoc,index,imageJobRevision,imageDocumentContext);if(freshAuditPublicJob(j))freshAuditModelScope.bind(j,index,coverageContext);');
 app=once(app,'try{if(!freshAuditPublicJob(job)||typeof window.__freshAuditOwner!==\'function\')return;','try{if(!freshAuditPublicJob(job)||typeof window.__freshAuditOwner!==\'function\')return;freshAuditModelScope.comparison(job,e.page,e.members);');
 observer=once(observer,'try{enabled()?.record(text,meta,channel);}catch{/* Observation cannot affect the request. */}','try{enabled()?.record(text,meta,channel);}catch{/* Observation cannot affect the request. */}\n try{if(typeof globalThis.__noteFreshAuditModelRequest===\'function\')globalThis.__noteFreshAuditModelRequest(meta?.context,meta?.area,channel??\'worker\');}catch{/* Local audit observation cannot affect model dispatch. */}');
 return {app,observer};
}

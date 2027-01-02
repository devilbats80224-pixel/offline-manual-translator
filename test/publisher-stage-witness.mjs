// Browser-only stage observation. Never return any raw document, draft,
// text or user setting values from publisher pages.
export async function publisherDomWitness({pageNumber, targets}){
 const el=id=>document.getElementById(id);
 const jobs=document.querySelector('#queue .doc-tab[aria-pressed=true]')?.dataset;
 const stage=el('pdf-compare-stage')?.dataset;
 const sections=[...document.querySelectorAll('#results > section')];
 const card=sections[pageNumber-1];
 const norm=s=>s.normalize('NFC').replace(/^[•●]\s*/u,'').replace(/\s/gu,'');
 const rows=side=>{const text=card?.querySelector('[data-side="'+side+'"]')?.textContent;return typeof text==='string'?text.split('\n').map(norm):[];};
 const source=rows('source'),translation=rows('translation');
 const sha=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),v=>v.toString(16).padStart(2,'0')).join('');
 const out=[];
 for(const {sourceKey,strongKeys,translatedTokens} of targets){
  const matched=source.flatMap((row,index)=>row===norm(sourceKey)?[index]:[]);
  const corroborating=strongKeys.length?source.flatMap((row,index)=>strongKeys.every(token=>row.includes(norm(token)))?[index]:[]):[];
  const matches=matched.length?matched:corroborating,unique=source.length===translation.length&&matches.length===1;
  out.push({sameNativeText:matched.length===1,sourceMatches:Math.min(99,matches.length),sourceHash:unique?await sha(source[matches[0]]):null,
   sourceLength:unique?source[matches[0]].length:null,targetHash:unique?await sha(translation[matches[0]]):null,targetLength:unique?translation[matches[0]].length:null,
   inReading:unique&&translatedTokens.every(token=>translation[matches[0]]?.includes(norm(token))),
   readingOriginalUnchanged:unique&&translation[matches[0]]===source[matches[0]]});
 }
 const bounded=n=>Number.isSafeInteger(n)&&n>=0&&n<=10000?n:null;
 const count=(name,property)=>bounded(el(name)?.[property]);
 const numericDataset=(key)=>{
  const value=el('progress')?.dataset?.[key];
  return typeof value==='string'&&/^(?:0|[1-9]\d{0,4})$/u.test(value)?bounded(Number(value)):null;
 };
 const stages=['source-open','page-open','render','whole-image','suspect-crop','image-crop','wordmark','ready','band-cleanup'];
 const imageProducer=[0,1].flatMap(lane=>{
  const raw=el('progress')?.dataset?.['ocrPhase'+lane];
  if(typeof raw!=='string'||raw.length>110)return [];
  try{
   const data=JSON.parse(raw);
   if(!Array.isArray(data)||data.length!==6)return [];
   const [stage,page,crop,total,pixelCount,started]=data;
   const inRange=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
   const now=Math.floor(performance.now());
   if(!stages.includes(stage)||!inRange(page,1,400)||!inRange(total,0,16)||!inRange(crop,0,total)||
      !inRange(pixelCount,0,4_900_000)||!inRange(started,0,now))return [];
   return [{lane,stage,page,crop,total,pixelCount,ageMs:Math.min(600_000,now-started)}];
  }catch{return [];}
 });
 const lanes=numericDataset('ocrLanes');
 const nav=globalThis.navigator;
 const memory=Number.isFinite(nav?.deviceMemory)&&nav.deviceMemory>0&&nav.deviceMemory<=128?nav.deviceMemory:null;
 const cores=Number.isSafeInteger(nav?.hardwareConcurrency)&&nav.hardwareConcurrency>0&&nav.hardwareConcurrency<=256?nav.hardwareConcurrency:null;
 const pointer=typeof globalThis.matchMedia==='function'?(matchMedia('(pointer: fine)').matches?'fine':'other'):null;
 const imageScanned=count('ocr-progress','value');
 return {
  textEmitted:count('progress','value'),textPages:count('progress','max'),imageEmitted:imageScanned,imagePages:count('ocr-progress','max'),
  imageScanned,imageProducer,imageTranslated:bounded(document.querySelectorAll('#ocr-results > section').length),
  imagePrefetched:numericDataset('prefetchedImage'),ocrLanes:lanes===1||lanes===2?lanes:null,ocrCaps:{memory,cores,pointer},
  imageProgressVisible:el('ocr-progress-row')?.hidden===false,canSave:el('save')?.disabled===false,canStart:el('go')?.disabled===false,
  running:el('stop')?.disabled===false,error:el('status')?.dataset.bad==='true',
  job:['ready','pending'].includes(jobs?.stage)?jobs.stage:'unknown',
  reviewedPack:['text','partial','miss'].includes(jobs?.reviewedPackCheck)?jobs.reviewedPackCheck:'unknown',
  restoredHistory:jobs?.historyRestored==='true',previewReady:stage?.ready==='true',previewImagesReady:stage?.imagesReady==='true',
  previewUpdating:stage?.updating==='true',paired:source.length===translation.length,rows:out,
 };
}
// Passive Save witness on a genuine download refusal/timeout. Do not log
// source text, filenames, arbitrary DOM fields or raw diagnostic strings.
export function publisherSaveStageWitness(){
 const control=document.getElementById('save');if(!control)return {available:false};
 const dataset=control.dataset??{},stages=new Set([
  'preview-reservation-held','preview-reservation-acquired','preview-drain-wait','preview-drain-current-held','preview-drained',
  'native-export-entered','native-export-returned','native-export-invalid-held','native-export-rejected-held','native-export-null-held',
  'visual-draft-frame-collection-entered','visual-draft-frame-collection-completed','visual-draft-pdf-compose-entered','visual-draft-compose-held','visual-draft-current','visual-draft-frame-held',
  'native-export-result-ready','native-output-receipt-entered','native-output-coverage-entered','native-output-layout-entered','native-download-entered','download-issued',
  'generic-plan-entered','generic-vector-source','generic-document-bind','generic-stamp-page','generic-stamp-owner-bind-held','generic-stamp-legacy-paint-held',
  'generic-stamp-source-raster','generic-stamp-source-raster-held','generic-stamp-fit-held','generic-stamp-group-held','generic-stamp-tile-shape-held','generic-stamp-tile-proof-held',
 ]);
 const layouts=new Set(['ui-layout-enter','ui-layout-host-admitted','ui-layout-legacy-start','ui-layout-legacy-end','ui-layout-admission-end','ui-layout-compose-start','ui-layout-original-ready','ui-layout-ordinary-start','ui-layout-ordinary-remainder-start','ui-layout-ordinary-remainder-end','ui-layout-ordinary-initial-groups-start','ui-layout-ordinary-initial-groups-end','ui-layout-ordinary-row-loop-start','ui-layout-ordinary-row-loop-end','ui-layout-ordinary-end','ui-layout-compose-end','ui-layout-damaged-prepare-start','ui-layout-damaged-prepare-end','ui-layout-damaged-merge-start','ui-layout-damaged-merge-end']);
 const adaptives=new Set([...['input','backdrop','source-vacancy','canvas','plan','ink-role','empty-run','alpha-outside','exception'].map(reason=>'local-multiline-target-fit-'+reason+'-held'),'local-multiline-begin','local-multiline-owner-skipped','local-multiline-foreign-geometry-held','local-multiline-mounted-source-held','local-multiline-selected-source-backing-current','local-multiline-source-exact','local-multiline-prepared','local-multiline-target-fit-held','local-multiline-prior-overlap-held','local-multiline-host-protection-held','local-multiline-committed','ordinary-white-label-source-ready','ordinary-white-label-target-ready','ordinary-white-label-committed','ordinary-fast-begin','ordinary-fast-source-ready','ordinary-fast-target-ready','ordinary-fast-committed','ordinary-fast-layout-current','adaptive-owner-prepare-held','adaptive-owner-prepare-current','adaptive-owner-compose-held','adaptive-owner-compose-current','adaptive-owner-body-carry-prior-token-held','adaptive-owner-body-carry-current']);
 const phases=new Set(['capture-start','capture-end','compose-start','compose-end','archive-reused','history-reused','preview-reused']);
 let timing=[];try{
  const raw=dataset.visualDraftPageTiming;if(typeof raw==='string'&&raw.length<=32768){
   const rows=JSON.parse(raw);
   if(Array.isArray(rows)&&rows.length<=100)timing=rows.filter(r=>r&&Number.isSafeInteger(r.page)&&r.page>=1&&r.page<=400&&Number.isSafeInteger(r.elapsed)&&r.elapsed>=0&&r.elapsed<=600000&&(phases.has(r.phase)||r.phase==='layout-stage'&&layouts.has(r.stage)||r.phase==='adaptive-stage'&&adaptives.has(r.stage))).slice(-24).map(r=>({page:r.page,phase:r.phase,elapsed:r.elapsed,...(r.phase==='layout-stage'||r.phase==='adaptive-stage'?{stage:r.stage}:{})}));
  }
 }catch{}
 let assemblyTiming=null;try{const q=JSON.parse(dataset.visualDraftAssemblyTiming??'null');if(q&&Object.keys(q).every(k=>['collection','historyWriteMs','compose','finalCheck'].includes(k))&&Object.values(q).every(v=>Number.isSafeInteger(v)&&v>=0&&v<=600000))assemblyTiming=q;}catch{}
 return {available:true,disabled:control.disabled===true,stage:stages.has(dataset.exportStage)?dataset.exportStage:null,failure:['stale','exception'].includes(dataset.exportFailure)?dataset.exportFailure:null,timing,...(assemblyTiming?{assemblyTiming}:{})};
}
const reported=new Set(['image-overlap','overflow','style-unresolved','unsupported-layout','adjusted','decoration-aligned',
 'not-visible','native-paper-safety-unplaced','verified-native-figure-caption','verified-native-paper-island','ocr-image-text-replaced']);
export function publisherLayoutWitness(records,page,targets){
 if(!Array.isArray(records)||records.length>20000)return null;
 const norm=s=>String(s??'').normalize('NFC').replace(/^[•●]\s*/u,'').replace(/\s/gu,'');
 return targets.map(({sourceKey,strongKeys})=>[...new Set(records.filter(r=>
  r?.page===page&&typeof r.source==='string'&&reported.has(r.state)&&
  (norm(r.source)===norm(sourceKey)||strongKeys.length&&strongKeys.every(token=>norm(r.source).includes(norm(token)))))
  .map(r=>r.state))].sort());
}

const escaped=s=>s.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
const normalized=s=>String(s??'').normalize('NFC').replace(/\s+/gu,' ').trim();
const compact=s=>normalized(s).replace(/\s/gu,'').toLowerCase();
const asciiEdges=s=>new RegExp('(?<![A-Za-z0-9_-])'+s+'(?![A-Za-z0-9_-])','iu');
const anyEnglish=(value,phrase)=>asciiEdges(normalized(phrase).split(' ').map(escaped).join('[®™\\s–—-]+')).test(value);

// Match a material ID as the whole identifier, never a prefix or suffix.
// Measurements require the printed unit/role, not a digit found elsewhere.
export function matchPublisherLiteral(text,token,role){
 const clean=normalized(text),code=escaped(token);
 if(role==='source-grade'||role==='source-grit'||role==='target-grit')return new RegExp('(?<![0-9.,])'+code+'\\s*grit(?![A-Za-z])','iu').test(clean);
 if(role==='target-grade')return new RegExp('(?<![0-9.,])'+code+'\\s*Grit(?![A-Za-z0-9])','iu').test(clean);
 if(role==='source-liters')return new RegExp('(?<![0-9.,])'+code+'\\s*[-–]?\\s*liters?(?![A-Za-z])','iu').test(clean);
 if(role==='target-liters')return new RegExp('(?<![0-9.,])'+code+'\\s*公升','u').test(clean);
 const count=token.match(/^\((\d+)(pc)?\)$/iu);
 if(count)return new RegExp('\\(\\s*'+count[1]+'\\s*'+(count[2]?'pc\\s*':'')+'\\)','iu').test(clean);
 const inch=token.match(/^(\d+(?:\.\d+)?)\s*(["”″])$/u);
 if(inch)return new RegExp('(?<![0-9.,])'+escaped(inch[1])+'\\s*'+escaped(inch[2]),'u').test(clean);
 return asciiEdges(code).test(clean);
}
export function publisherBoxTextEvidence(source,target,region){
 const english=region.english??[];
 const retained=english.filter(phrase=>anyEnglish(normalized(source),phrase)&&anyEnglish(normalized(target),phrase)).length;
 const sourceFull=compact(source);
 return {
  withoutEnglish:retained===0&&Boolean(sourceFull)&&!compact(target).includes(sourceFull),
  approved:region.terms.every(t=>compact(target).includes(compact(t))),
  literals:region.tokens.every((t,i)=>matchPublisherLiteral(target,t,region.roles?.[i]&&'target-'+region.roles[i])),
 };
}

export function publisherScopedPDFText(page,box){
 return page.items.filter(r=>r.x>=box[0]&&r.x<box[2]&&r.y>=box[1]&&r.y<box[3]).map(r=>r.text).join(' ');
}

// Resolve the exact current independently observed source/target hash in
// the actual native PDF text stream. Preserve whitespace for literal role
// validation, and derive actual target geometry instead of assuming the
// earlier English box. No raw text is emitted by the browser witness.
export function findPublisherNativeReading(items,digest,length,hash){
 if(!Array.isArray(items)||!Number.isSafeInteger(length)||length<1||typeof digest!=='string'||!(/^[a-f0-9]{64}$/u.test(digest))||typeof hash!=='function')return [];
 let text='',normalizedText='',positions=[],owners=[];
 for(const item of items){
  const value=String(item.text??'').normalize('NFC');if(!value.trim())continue;
  if(text)text+=' ';
  const start=text.length;text+=value;
  for(let i=0;i<value.length;i++)if(!/\s/u.test(value[i])){normalizedText+=value[i];positions.push(start+i);owners.push(item);}
 }
 const matches=[];
 for(let i=0;i+length<=normalizedText.length;i++)if(hash(normalizedText.slice(i,i+length))===digest){
  const selected=[...new Set(owners.slice(i,i+length))],boxes=selected.map(x=>x.box);
  if(boxes.some(b=>!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite)||b[0]<0||b[1]<0||b[2]>1||b[3]>1||b[0]>=b[2]||b[1]>=b[3]))continue;
  matches.push({text:text.slice(positions[i],positions[i+length-1]+1),box:[Math.min(...boxes.map(b=>b[0])),Math.min(...boxes.map(b=>b[1])),Math.max(...boxes.map(b=>b[2])),Math.max(...boxes.map(b=>b[3]))]});
 }
 return matches;
}

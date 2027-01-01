// Closed, source-free failure witnesses for the existing packaged acceptance.
// Runs in the actual browser on the existing DOM, never reads document text.
export function imageBatchObservation(types){
 const allowedStage=['pending','held','ready'],allowedProcessing=['error','body-held','figure-held','source-held','opening','working','ready','waiting'];
 const tabs=[...document.querySelectorAll('#queue .doc-tab')].map(x=>({type:types.find(t=>x.textContent.startsWith('synthetic-format.'+t+' · '))??'unknown',
  stage:allowedStage.includes(x.dataset.stage)?x.dataset.stage:'unknown',processing:allowedProcessing.includes(x.dataset.processing)?x.dataset.processing:'unknown'}));
 const w=globalThis.__imageDocumentWork??{},counters=Object.fromEntries(['sourceReads','epubParses','ocr','ocrReplies','translation','targetPaint','draw','sourceDecode'].map(k=>[k,Number.isSafeInteger(w[k])&&w[k]>=0?w[k]:null]));
 return {tabs,stopDisabled:document.querySelector('#stop')?.disabled===true,counters};
}
export function imageBatchTerminal(types){
 const tabs=[...document.querySelectorAll('#queue .doc-tab')];
 if(tabs.some(x=>x.dataset.processing==='error')||tabs.length===types.length&&document.querySelector('#stop').disabled&&tabs.some(x=>['body-held','figure-held','source-held'].includes(x.dataset.processing)))return 'held';
 if(tabs.length===types.length&&tabs.every(x=>x.dataset.stage==='ready'&&x.dataset.processing==='ready')&&document.querySelector('#stop').disabled)return 'ready';
 return false;
}
export function portableImportObservation(){
 const n=document.querySelector('#portable-backup-status'),b=document.querySelector('#portable-backup-import'),
  stages=['file-read','envelope-verify','remaining-bootstrap','memory-authorization','history-import','memory-import','public-merge','receiver-refresh','legacy-import'],
  outcomes=['pending','merged','cancelled','failed','partially-merged','legacy-handled','not-admitted'];
 return {phase:stages.includes(n?.dataset.importPhase)?n.dataset.importPhase:'unknown',outcome:outcomes.includes(n?.dataset.importOutcome)?n.dataset.importOutcome:'unknown',inputDisabled:b?.disabled===true,successText:n?.textContent.includes('已合併備份')===true};
}
export function portableImportTerminal(){
 const n=document.querySelector('#portable-backup-status');
 const outcome=n?.dataset.importOutcome;
 if(outcome==='merged'&&n.textContent.includes('已合併備份'))return 'merged';
 return ['cancelled','failed','partially-merged','legacy-handled','not-admitted'].includes(outcome)?outcome:false;
}

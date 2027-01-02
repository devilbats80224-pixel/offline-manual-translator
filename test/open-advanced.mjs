// Open only the user-facing contextual action or actual utility pane.
// Fixed workflow controls are internal. Diagnostic tests may deliberately
// exercise legacy/local-only state without presenting those controls as UI.
export async function openDocumentActions(page){
 const close=page.locator('#utility-close');
 if(await close.isVisible()&&await close.getAttribute('aria-pressed')!=='true')await close.click();
 const details=page.locator('#document-actions');
 if(await details.getAttribute('hidden')!==null)return;
 if(!await details.evaluate(e=>e.open))await details.locator(':scope > summary').click();
}
export async function openUtility(page,kind){
 if(kind==='tools')return openDocumentActions(page);
 if(kind==='settings')kind='storage';
 const button=page.locator('[data-open-utility="'+kind+'"]');
 if(await button.getAttribute('aria-expanded')!=='true')await button.click();
}
export async function setTestWorkflowState(page,id,value){
 const locator=page.locator('#'+id);
 await locator.evaluate((el,value)=>{
  if(el.type!=='checkbox')throw Error('Not an internal checkbox: '+el.id);
  if(!el.closest('#workflow-state')&&!el.hidden)throw Error('Expected fixed or hidden workflow state: '+el.id);
  if(el.disabled)throw Error('Disabled by genuine isolated workflow: '+el.id);
  el.checked=value;el.dispatchEvent(new Event('change',{bubbles:true}));
 },value);
 if(await locator.isChecked()!==value)throw Error('Could not set diagnostic state '+id);
 return locator;
}
export async function setTestWorkflowProfile(page,profile){
 const input=page.locator('#profile');
 await input.evaluate((el,value)=>{
  if(el.type!=='hidden'||!el.closest('#workflow-state'))throw Error('Expected the internal automatic profile');
  el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));
 },profile);
}
export async function openAdvanced(page,id,clickOptions){
 const locator=page.locator('#'+(id==='repeat-enabled'?'saved-results-enabled':id==='public-auto'?'online-lookup-mirror':id));

 const pane=await locator.evaluate(el=>el.closest('[data-utility]')?.dataset.utility??null);
 if(pane)await openUtility(page,pane);
 else if(await locator.evaluate(el=>!!el.closest('#document-actions')))await openDocumentActions(page);
 const ancestors=await locator.evaluate(el=>{
  const ids=[];
  for(let group=el.closest('details');group;group=group.parentElement?.closest('details')){
   if(!group.open){if(!group.id)throw new Error('A testable disclosure needs an ID for '+el.id);ids.unshift(group.id);}
  }
  return ids;
 });
 for(const id of ancestors)await page.locator('#'+id+' > summary').click(clickOptions);
 return locator;
}

// Isolated source fixture exercises actual custom glossary invalidation, not a production workflow mode.
export async function setFixtureGlossary(page,delta){
 const terms=page.locator('#terms');await terms.evaluate((el,value)=>{el.value+='\n'+value;el.dispatchEvent(new Event('change',{bubbles:true}));},delta);
}
export async function readTestWorkflowState(page,id){return page.locator('#workflow-state').evaluate((el,key)=>JSON.parse(el.dataset.defaults)[key],id);}
export async function assertTestWorkflowState(page,id,expected){
 const actual=await readTestWorkflowState(page,id);if(actual!==expected)throw Error('Unexpected immutable workflow state '+id+': '+actual);
}
// Actual stop action driven by the real bound body commit event, not a
// production-only one-page mode. A fixture can then reopen or resume.
export async function armRealStopAfterBody(page,pageNumber=1){
 await page.locator('#progress').evaluate((progress,wanted)=>{
  const stop=event=>{if(event.detail?.phase==='page-completion-end'&&event.detail.page===wanted){progress.removeEventListener('paperflow-body-commit-observation',stop);const button=document.getElementById('stop');if(!button||button.disabled)throw Error('Expected live user Stop after body commit');button.click();}};
  progress.addEventListener('paperflow-body-commit-observation',stop);
 },pageNumber);
}
export async function clearTestLocalHistory(page){
 await openUtility(page,'storage');
 await page.locator('input[name="storage-category"][value="history"]').check();
 page.once('dialog',d=>d.accept());await page.locator('#storage-clear-selected').click();
 await page.waitForFunction(()=>/已將文件紀錄移至回收區。|已移至本機回收區；備份尚未同步。/u.test(document.getElementById('storage-result').textContent));
 await page.locator('#utility-close').click();
}

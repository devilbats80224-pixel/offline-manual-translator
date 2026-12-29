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

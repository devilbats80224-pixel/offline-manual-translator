// Open only the user-facing contextual action or actual utility pane.
export async function openDocumentActions(page){
 const details=page.locator('#document-actions');
 if(await details.getAttribute('hidden')!==null)return; // no current document: no document actions
 if(!await details.evaluate(e=>e.open))await details.locator(':scope > summary').click();
}
export async function openUtility(page,kind){
 if(kind==='tools')return openDocumentActions(page);
 const button=page.locator('[data-open-utility="'+kind+'"]');
 if(kind==='storage'&&!await button.isVisible())await openUtility(page,'settings');
 if(await button.getAttribute('aria-expanded')!=='true')await button.click();
}
export async function openAdvanced(page,id){
 const locator=page.locator('#'+(id==='repeat-enabled'?'saved-results-enabled':id==='public-auto'?'online-lookup-mirror':id));
 const pane=await locator.evaluate(el=>el.closest('[data-utility]')?.dataset.utility??null);
 if(pane)await openUtility(page,pane);
 const ancestors=await locator.evaluate(el=>{
  const ids=[];
  for(let group=el.closest('details');group;group=group.parentElement?.closest('details')){
   if(!group.open){if(!group.id)throw new Error('A testable disclosure needs an ID for '+el.id);ids.unshift(group.id);}
  }
  return ids;
 });
 for(const id of ancestors)await page.locator('#'+id+' > summary').click();
 return locator;
}

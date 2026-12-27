// Open the same native disclosures a person uses, from outer to inner.
export async function openAdvanced(page,id,clickOptions){
 const locator=page.locator('#'+id);
 const ancestors=await locator.evaluate(el=>{
  const ids=[];
  for(let group=el.closest('details');group;group=group.parentElement?.closest('details')){
   if(!group.open){
    if(!group.id)throw new Error('A testable disclosure needs an ID for '+el.id);
    ids.unshift(group.id);
   }
  }
  return ids;
 });
 for(const id of ancestors)await page.locator('#'+id+' > summary').click(clickOptions);
 return locator;
}

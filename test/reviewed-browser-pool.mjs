export function createReviewedBrowserPool(){
 const pending=new Map();
 return {
  acquire(profile,launch){
   if(!pending.has(profile)){
    const p=Promise.resolve().then(launch);
    pending.set(profile,p);
    void p.catch(()=>{if(pending.get(profile)===p)pending.delete(profile);});
   }
   return pending.get(profile);
  },
  async close(){
   const items=[...pending.values()];pending.clear();
   await Promise.all(items.map(p=>p.then(browser=>browser.close(),()=>{})));
  }
 };
}
// Only the matrix owner opts in; direct browser test invocations stay independent.
export let activeReviewedBrowserPool=null;
export function setReviewedBrowserPool(pool){activeReviewedBrowserPool=pool;}

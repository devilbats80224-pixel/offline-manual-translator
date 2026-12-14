export function createReviewedBrowserPool(){
 const pending=new Map(), builds=new Map();
 return {
  acquire(profile,launch){
   if(!pending.has(profile)){
    const p=Promise.resolve().then(launch);
    pending.set(profile,p);
    void p.catch(()=>{if(pending.get(profile)===p)pending.delete(profile);});
   }
   return pending.get(profile);
  },
  compile(key,build){
   if(!builds.has(key))builds.set(key,Promise.resolve().then(build));
   return builds.get(key);
  },
  async close(){
   builds.clear();
   const items=[...pending.values()];pending.clear();
   await Promise.all(items.map(p=>p.then(browser=>browser.close(),()=>{})));
  }
 };
}
// Only the matrix owner opts in; direct browser test invocations stay independent.
export let activeReviewedBrowserPool=null;
export function setReviewedBrowserPool(pool){activeReviewedBrowserPool=pool;}

export function compileReviewedFixture(key,build){
 return activeReviewedBrowserPool?.compile(key,build)??build();
}
export function bindReviewedFixture(template,bindings){
 // Every synthetic placeholder must appear once in the exact compiled test bundle.
 for(const [marker,value] of bindings){
  const index=template.indexOf(marker);
  if(index<0||template.indexOf(marker,index+marker.length)!==-1)throw new Error('Missing or non-unique reviewed CI fixture marker '+marker);
  template=template.slice(0,index)+JSON.stringify(value)+template.slice(index+marker.length);
 }
 return template;
}

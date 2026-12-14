// A preview owns at most one pair of PDF.js loading tasks. Queue renders so
// rapid navigation cannot clean up a page that a newer render is still using.
export function pdfPreviewSession({open,originalBytes,paint}){
  let active=null,sequence=0,tail=Promise.resolve();
  function enqueue(fn){
    const work=tail.then(fn);
    tail=work.catch(()=>{});
    return work;
  }
  async function release(){
    const pair=active;
    active=null;
    if(pair)await Promise.allSettled(pair.tasks.map(task=>Promise.resolve().then(()=>task.destroy())));
  }
  function render(page,canvases,blob){
    const ticket=++sequence;
    return enqueue(async()=>{
      if(ticket!==sequence)return false;
      try{
        if(active?.blob!==blob){
          await release();
          if(ticket!==sequence)return false;
          const translated=await blob.arrayBuffer();
          if(ticket!==sequence)return false;
          active={blob,tasks:[]};
          for(const bytes of [originalBytes(),translated])active.tasks.push(open(bytes));
          // Observe both loading promises immediately, even if one PDF fails.
          active.docs=await Promise.all(active.tasks.map(task=>task.promise));
        }
        for(const [i,doc] of active.docs.entries()){
          if(ticket!==sequence)return false;
          await paint(doc,page,canvases[i]);
        }
        return ticket===sequence;
      }catch(error){
        await release();
        if(ticket!==sequence)return false;
        throw error;
      }
    });
  }
  function close(){
    sequence++;
    return enqueue(release);
  }
  return {render,close};
}

// Direct painting uses one lazily opened source per visible comparison.
// Serialize page work and let close invalidate queued work without destroying
// a PDF.js task while its page is still being painted.
export function pdfDirectSourceSession({open}){
  let task=null,epoch=0,tail=Promise.resolve();
  function enqueue(fn){
    const work=tail.then(fn);
    tail=work.catch(()=>{});
    return work;
  }
  async function release(){
    const old=task;
    task=null;
    if(old)await Promise.allSettled([Promise.resolve().then(()=>old.destroy())]);
  }
  function withDocument(paint){
    const ticket=epoch;
    return enqueue(async()=>{
      if(ticket!==epoch)return null;
      try{
        task??=open();
        const doc=await task.promise;
        if(ticket!==epoch)return null;
        const result=await paint(doc);
        return ticket===epoch?result:null;
      }catch(e){
        await release();
        if(ticket!==epoch)return null;
        throw e;
      }
    });
  }
  function close(){
    epoch++;
    return enqueue(release);
  }
  return {withDocument,close};
}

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

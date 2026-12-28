import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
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
const directOriginalLeases=new WeakMap();
export function readPdfDirectOriginalLease(token,{source,edition}={}){
 try{const r=directOriginalLeases.get(token);return r&&r.edition===edition&&reviewedFixedBytes(source)&&equalReviewedFixedBytes(source,r.sealed)&&r.current()?r.doc:null;}catch{return null;}
}
export function pdfDirectSourceSession({open,sourceBytes=null,readEdition=null,openSource=null}){
  let task=null,epoch=0,tail=Promise.resolve(),edition=null;
  const sealed=reviewedFixedBytes(sourceBytes)&&typeof readEdition==='function'&&typeof openSource==='function'?copyReviewedFixedBytes(sourceBytes):null;
  let sourceValid=true;const exactSource=()=>sourceValid=sourceValid&&(!sealed||equalReviewedFixedBytes(sourceBytes,sealed));
  const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
  function enqueue(fn){
    const work=tail.then(fn);
    tail=work.catch(()=>{});
    return work;
  }
  async function release(){
    const old=task;
    task=null;edition=null;
    if(old)await Promise.allSettled([Promise.resolve().then(()=>old.destroy())]);
  }
  function withDocument(paint){
    const ticket=epoch;
    return enqueue(async()=>{
      if(ticket!==epoch)return null;
      try{
        if(!exactSource())return null;
        if(!task){
          if(sealed){
            const expected=readEdition();
            if(!/^[a-f0-9]{64}$/u.test(expected??''))task=open();
            else{if(await hash(sealed)!==expected||ticket!==epoch||!exactSource()||readEdition()!==expected)return null;edition=expected;task=openSource(copyReviewedFixedBytes(sealed));}
          }else task=open();
        }
        const held=task,doc=await held.promise;
        if(ticket!==epoch||!exactSource()||edition!==null&&readEdition()!==edition)return null;
        let lease=null;
        if(sealed&&edition!==null){lease=Object.freeze({});let valid=true;directOriginalLeases.set(lease,{doc,sealed,edition,current:()=>valid=valid&&ticket===epoch&&task===held&&readEdition()===edition&&exactSource()});}
        try{const result=await paint(doc,lease);return ticket===epoch&&exactSource()?result:null;}
        finally{if(lease)directOriginalLeases.delete(lease);}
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

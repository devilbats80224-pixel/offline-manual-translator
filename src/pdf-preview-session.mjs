import {verifiedCanonicalLargeOrdinarySource,canonicalPublicSourceByteCandidate} from './verified-public-query.mjs';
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
const directOriginalLeases=new WeakMap(),uploadedPdfIdentities=new WeakMap();
// The first actual upload hashes a privately fixed copy once. Its opaque
// capability belongs to these exact current File bytes, not a caller digest,
// name, cache entry or another PDF. Keep a distinct hash input until the
// digest resolves so observed backing drift cannot become the new source.
export function beginPdfUploadIdentity(source){return beginExactPdfUploadIdentity(source,8*1024*1024,null,false);}
// Existing strict/native upload identity limit is unchanged. A separately
// pinned, bounded canonical ordinary reader gets only the same private exact
// source custody, not native replacement/Save authorization.
export function beginCanonicalLargeOrdinaryPdfUploadIdentity(source,edition=null){
 if(!reviewedFixedBytes(source)||source.byteLength<=8*1024*1024||!(edition===null?canonicalPublicSourceByteCandidate(source.byteLength):verifiedCanonicalLargeOrdinarySource(edition,source.byteLength)))return null;
 return beginExactPdfUploadIdentity(source,60*1024*1024,edition,true);
}
function beginExactPdfUploadIdentity(source,maximum,expected,canonicalLarge){
 try{
  if(!reviewedFixedBytes(source)||source.byteLength<14||source.byteLength>maximum||!globalThis.crypto?.subtle)return null;
  const fixed=copyReviewedFixedBytes(source),token=Object.freeze({});let input=copyReviewedFixedBytes(fixed),edition=null,valid=true;
  const current=()=>valid=valid&&equalReviewedFixedBytes(source,fixed)&&(!input||equalReviewedFixedBytes(input,fixed));
  const digest=Promise.resolve(crypto.subtle.digest('SHA-256',input)).then(result=>{
   if(!current()||result.byteLength!==32)return null;
   const sha=Array.from(new Uint8Array(result),n=>n.toString(16).padStart(2,'0')).join('');
   if(!current()||!(/^[a-f0-9]{64}$/u.test(sha))||expected!==null&&sha!==expected||canonicalLarge&&!verifiedCanonicalLargeOrdinarySource(sha,source.byteLength)){valid=false;return null;}
   edition=sha;input=null;return current()?edition:null;
  }).catch(()=>{valid=false;input=null;return null;});
  uploadedPdfIdentities.set(token,{fixed,current,edition:()=>edition});
  return Object.freeze({token,digest});
 }catch{return null;}
}
export function readPdfDirectOriginalLease(token,{source,edition}={}){
 try{const r=directOriginalLeases.get(token);return r&&r.edition===edition&&reviewedFixedBytes(source)&&equalReviewedFixedBytes(source,r.sealed)&&r.current()?r.doc:null;}catch{return null;}
}
export function pdfDirectSourceSession({open,sourceBytes=null,readEdition=null,openSource=null,uploadIdentity=null}){
  let task=null,epoch=0,tail=Promise.resolve(),edition=null;const sharedPaints=new Set();
  const provided=uploadIdentity!==null,identity=provided?uploadedPdfIdentities.get(uploadIdentity):null;
  const qualified=reviewedFixedBytes(sourceBytes)&&typeof readEdition==='function'&&typeof openSource==='function';
  const sealed=qualified?(provided?(identity?.current()&&identity.edition()&&equalReviewedFixedBytes(sourceBytes,identity.fixed)?identity.fixed:null):copyReviewedFixedBytes(sourceBytes)):null;
  let sourceValid=!provided||Boolean(sealed);const exactSource=()=>sourceValid=sourceValid&&(!sealed||equalReviewedFixedBytes(sourceBytes,sealed))&&(!identity||identity.current());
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
  async function acquire(ticket){
    if(ticket!==epoch||!exactSource())return null;
    if(!task){
      if(sealed){
        const expected=readEdition();
        if(!/^[a-f0-9]{64}$/u.test(expected??'')){if(provided)return null;task=open();}
        else{
          const observed=provided?(identity?.current()?identity.edition():null):await hash(sealed);
          if(observed!==expected||ticket!==epoch||!exactSource()||readEdition()!==expected||!exactSource())return null;
          edition=expected;task=openSource(copyReviewedFixedBytes(sealed));
        }
      }else task=open();
    }
    const held=task,doc=await held.promise;
    if(ticket!==epoch||!exactSource()||edition!==null&&readEdition()!==edition||!exactSource())return null;
    let lease=null;
    if(sealed&&edition!==null){lease=Object.freeze({});let valid=true;directOriginalLeases.set(lease,{doc,sealed,edition,current:()=>valid=valid&&ticket===epoch&&task===held&&readEdition()===edition&&exactSource()});}
    return {doc,lease};
  }
  async function perform(ticket,paint,entry){
    const {doc,lease}=entry;
    try{const result=await paint(doc,lease);return ticket===epoch&&exactSource()?result:null;}
    finally{if(lease)directOriginalLeases.delete(lease);}
  }
  function withDocument(paint){
    const ticket=epoch;
    return enqueue(async()=>{
      if(ticket!==epoch)return null;
      try{
        // Explicit/strict users keep exclusive custody of the parser.
        if(sharedPaints.size)await Promise.allSettled([...sharedPaints]);
        const entry=await acquire(ticket);return entry?await perform(ticket,paint,entry):null;
      }catch(e){await release();if(ticket!==epoch)return null;throw e;}
    });
  }
  function withDocumentShared(paint){
    const ticket=epoch;
    // Serialize admission and actual PDF.js opening only; the private
    // visual owner supplies distinct page admission separately. Closing
    // drains all admitted work before destroying the one original task.
    return enqueue(async()=>{
      if(ticket!==epoch||!sealed)return null;
      const entry=await acquire(ticket);if(!entry?.lease)return null;
      let work;work=Promise.resolve().then(()=>perform(ticket,paint,entry)).finally(()=>sharedPaints.delete(work));
      sharedPaints.add(work);return {work};
    }).then(entry=>entry?.work??null);
  }
  function close(){
    epoch++;
    return enqueue(async()=>{if(sharedPaints.size)await Promise.allSettled([...sharedPaints]);await release();});
  }
  return {withDocument,withDocumentShared,close};
}

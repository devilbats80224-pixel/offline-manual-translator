import {reviewedImageOwnerClaims} from './public-technical-image-claim.mjs';
import {exactReviewedImageOwnerClaim} from './reviewed-image-owner-canonical.mjs';
// Reuse the existing embedded native worker payload in a fresh one-shot
// realm, never the already initialized renderer or the user's OCR worker.
export async function readReviewedImageOwnersInFreshWorker(source,edition,{signal,shouldStop}={}){
 const claims=reviewedImageOwnerClaims(edition),version=typeof __NATIVE_PDF_WORKER_VERSION__==='string'?__NATIVE_PDF_WORKER_VERSION__:'';
 const item=globalThis.document?.querySelector('script[data-native-pdf-worker]');
 if(!claims.length||claims.length>16||!version||item?.dataset.nativePdfWorker!==version||!item.textContent||!(source instanceof Uint8Array)||!source.length||source.length>60*1024*1024||typeof Worker!=='function'||typeof MessageChannel!=='function'||signal?.aborted||shouldStop?.())return [];
 const url=URL.createObjectURL(new Blob([item.textContent],{type:'text/javascript'}));
 let worker,pair;
 try{
  worker=new Worker(url);pair=new MessageChannel();
  const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''),data=source.slice();
  return await new Promise(resolve=>{
   let done=false,timer,poll;
   const end=value=>{if(done)return;done=true;clearTimeout(timer);clearInterval(poll);signal?.removeEventListener('abort',abort);resolve(value);};
   const abort=()=>end([]);
   pair.port1.onmessage=({data:m})=>{
    if(m?.kind!=='reviewed-source-owner-proof'||m.version!==version||m.nonce!==nonce||m.edition!==edition||!Array.isArray(m.proved)||m.proved.length>claims.length)return end([]);
    const used=new Set(),result=[];
    for(const x of m.proved){const i=claims.findIndex(c=>exactReviewedImageOwnerClaim(c,x));if(i<0||used.has(i))return end([]);used.add(i);result.push(claims[i]);}
    end(result);
   };
   pair.port1.onmessageerror=worker.onerror=worker.onmessageerror=abort;
   signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)return abort();
   timer=setTimeout(abort,12_000);if(shouldStop)poll=setInterval(()=>{if(shouldStop())abort();},100);
   try{worker.postMessage({kind:'reviewed-source-owner',version,nonce,edition,source:data,replyPort:pair.port2},[data.buffer,pair.port2]);}catch{return abort();}
  });
 }catch{return [];}finally{try{pair?.port1.close();pair?.port2.close();}catch{}worker?.terminate();URL.revokeObjectURL(url);}
}

const sourceProofs=new WeakMap();
export async function readPublicTechnicalImageOwnerInFreshWorker(source,edition,page,rotation,options={}){
 const claims=reviewedImageOwnerClaims(edition);
 if(claims.length!==1||claims[0].page!==page||claims[0].rotation!==rotation)return null;
 const proved=await readReviewedImageOwnersInFreshWorker(source,edition,options);
 if(options.signal?.aborted||options.shouldStop?.()||proved.length!==1||!exactReviewedImageOwnerClaim(claims[0],proved[0]))return null;
 const token=Object.freeze({});sourceProofs.set(token,{edition,proof:proved[0]});return token;
}
export function readVerifiedPublicImageOwner(token,claim){
 try{const r=sourceProofs.get(token);return !!r&&r.edition===claim.edition&&exactReviewedImageOwnerClaim(r.proof,claim);}catch{return false;}
}

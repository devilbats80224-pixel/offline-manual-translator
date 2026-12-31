import {hasHostedSharedRuntime,ensureHostedNativeAsset} from './hosted-shared-runtime.mjs';
import {reviewedImageOwnerClaimLimit,reviewedImageOwnerClaims} from './public-technical-image-claim.mjs';
import {exactReviewedImageOwnerClaim} from './reviewed-image-owner-canonical.mjs';
import {reviewedCompositedSourceClaims,exactReviewedCompositedClaim,verifiedCompositedWitness} from './public-composited-source-reader.mjs';
// Reuse the existing embedded native worker payload in a fresh one-shot
// realm, never the already initialized renderer or the user's OCR worker.
export async function readReviewedImageOwnersInFreshWorker(source,edition,{signal,shouldStop}={}){
 const opaqueClaims=reviewedImageOwnerClaims(edition),compositedClaims=reviewedCompositedSourceClaims(edition),claims=[...opaqueClaims,...compositedClaims],version=typeof __NATIVE_PDF_WORKER_VERSION__==='string'?__NATIVE_PDF_WORKER_VERSION__:'';
 if(!claims.length||opaqueClaims.length>reviewedImageOwnerClaimLimit(edition)||compositedClaims.length>3||!version||!(source instanceof Uint8Array)||!source.length||source.length>60*1024*1024||typeof Worker!=='function'||typeof MessageChannel!=='function'||signal?.aborted||shouldStop?.())return [];
 if(hasHostedSharedRuntime()&&!globalThis.document?.querySelector('script[data-native-pdf-worker]'))try{if(!await ensureHostedNativeAsset('native-pdf'))return [];}catch{return [];}
 const item=globalThis.document?.querySelector('script[data-native-pdf-worker]');
 if(item?.dataset.nativePdfWorker!==version||!item.textContent||signal?.aborted||shouldStop?.())return [];
 const url=URL.createObjectURL(new Blob([item.textContent],{type:'text/javascript'}));
 let worker,pair;
 try{
  worker=new Worker(url);pair=new MessageChannel();
  const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''),data=source.slice();
  return await new Promise(resolve=>{
   let done=false,timer,poll;
   const end=value=>{if(done)return;done=true;clearTimeout(timer);clearInterval(poll);signal?.removeEventListener('abort',abort);resolve(value);};
   const abort=()=>end([]);
   pair.port1.onmessage=async ({data:m})=>{
    if(m?.kind!=='reviewed-source-owner-proof'||m.version!==version||m.nonce!==nonce||m.edition!==edition||!Array.isArray(m.proved)||m.proved.length>claims.length)return end([]);
    const used=new Set(),result=[];
    for(const x of m.proved){const i=claims.findIndex(c=>c.proofKind?exactReviewedCompositedClaim(x,c):!x?.proofKind&&exactReviewedImageOwnerClaim(c,x));if(i<0||used.has(i))return end([]);used.add(i);
    const c=claims[i];
    if(c.proofKind){if(!verifiedCompositedWitness(x,c))return end([]);result.push({...c,compositeWitness:Object.freeze({...x.compositeWitness})});}
    else if(c.compactPaint){
     const e=x.compactBackdrop,n=(c.compactPaint.pixels[3]-c.compactPaint.pixels[1])*6;
     if(!Array.isArray(e)||e.length!==n||!e.every(v=>Number.isInteger(v)&&v>=0&&v<=255))return end([]);
     const copy=new Uint8Array(e);
     const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',copy)),v=>v.toString(16).padStart(2,'0')).join('');
     if(actual!==c.compactPaint.edgeSHA||done||signal?.aborted||shouldStop?.())return end([]);
     result.push({...c,compactBackdrop:Object.freeze(Array.from(copy))});
    }else result.push(c);}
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
 const claims=[...reviewedImageOwnerClaims(edition),...reviewedCompositedSourceClaims(edition)];
 if(!claims.some(c=>c.page===page&&c.rotation===rotation))return null;
 const proved=await readReviewedImageOwnersInFreshWorker(source,edition,options);
 if(options.signal?.aborted||options.shouldStop?.()||!proved.length)return null;
 const token=Object.freeze({});sourceProofs.set(token,{edition,proofs:proved});return token;
}
export function readVerifiedPublicImageOwner(token,claim){
 try{const r=sourceProofs.get(token);return !!r&&r.edition===claim.edition&&(claim.proofKind?r.proofs.some(p=>verifiedCompositedWitness(p,claim)):r.proofs.some(p=>!p.proofKind&&exactReviewedImageOwnerClaim(p,claim))&&(Boolean(claim.sourceGeometrySHA)||reviewedImageOwnerClaims(r.edition).filter(c=>!c.sourceGeometrySHA).every(c=>r.proofs.some(p=>!p.proofKind&&exactReviewedImageOwnerClaim(c,p)))));}catch{return false;}
}

export function readVerifiedCompactBackdrop(token,claim){
 if(claim?.proofKind||!claim?.compactPaint||!readVerifiedPublicImageOwner(token,claim))return null;
 return sourceProofs.get(token)?.proofs.find(r=>exactReviewedImageOwnerClaim(r,claim))?.compactBackdrop??null;
}

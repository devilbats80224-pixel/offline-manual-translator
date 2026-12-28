// Independently materialize one bounded full-document variant at a time.
// Repeated scales can reconstruct the exact same bytes; keep digests only,
// never an array of whole PDF copies. No authority is granted by this helper.
import {reviewedFixedBytes,copyReviewedFixedBytes,reviewedFixedByteLength,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
export function createAdaptiveIsolatedVariantReader({count,produce,current,maxBytes=8*1024*1024}={}){
 if(!Number.isSafeInteger(count)||count<1||count>96||typeof produce!=='function'||typeof current!=='function'||!Number.isSafeInteger(maxBytes)||maxBytes<14)return null;
 const hashes=new Map();let running=false,valid=true,peakTransientBytes=0;
 const live=()=>{try{return valid=valid&&current()===true;}catch{return valid=false;}};
 return Object.freeze({current:live,stats:()=>Object.freeze({retainedVariantBytes:0,peakTransientBytes,completed:hashes.size}),async read(i){
  if(running||!Number.isSafeInteger(i)||i<0||i>=count||!live())return null;
  running=true;try{
   const variant=await produce(i);if(!reviewedFixedBytes(variant))return null;
   const length=reviewedFixedByteLength(variant);if(length<14||length>maxBytes)return null;
   const privateBytes=copyReviewedFixedBytes(variant);peakTransientBytes=Math.max(peakTransientBytes,2*length);
   if(!live()||!equalReviewedFixedBytes(variant,privateBytes)){valid=false;return null;}
   const digest=await sha(privateBytes),prior=hashes.get(i);
   if(!live()||!equalReviewedFixedBytes(variant,privateBytes)||prior&&prior!==digest){valid=false;return null;}
   hashes.set(i,digest);return privateBytes;
  }catch{return null;}finally{running=false;}
 }});
}

import {createHash} from 'node:crypto';

const host='https://www.foamtecintlwcc.com', maxSource=24*1024*1024;
const transient=new Set([408,429,500,502,503,504]);
const timeoutCodes=new Set(['UND_ERR_CONNECT_TIMEOUT','UND_ERR_HEADERS_TIMEOUT','UND_ERR_BODY_TIMEOUT','ETIMEDOUT']);
class PublisherAcquisitionFailure extends Error {
 constructor(sourceFailure,httpStatus,fields={}){
  super('publisher source acquisition rejected');
  this.witness={sourceFailure,...(Number.isInteger(httpStatus)&&httpStatus>=100&&httpStatus<=599?{httpStatus}:{}),...fields};
 }
}
export function publicAcquisitionFailure(error){
 return error instanceof PublisherAcquisitionFailure?error.witness:null;
}
function retryAfterMs(header,now){
 return /^\d{1,6}$/u.test(header)?Number(header)*1000:Date.parse(header)-now;
}
function retryAfterKind(header,now){
 if(header===null)return 'absent';
 const delay=retryAfterMs(header,now);
 if(!Number.isFinite(delay)||delay<0)return 'unusable';
 return delay<=3000?'bounded':'out-of-budget';
}
function retryDelay(status,header,now){
 if(!transient.has(status))return null;
 if(header===null)return status===429?null:750;
 const delay=retryAfterMs(header,now);
 return Number.isFinite(delay)&&delay>=0&&delay<=3000?Math.max(750,delay):null;
}
const realPause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export async function publisherSourcePdf(path,sha,{fetcher=fetch,pause=realPause,now=Date.now}={}){
 if(!/^\d{4}\/\d{2}\/[a-z0-9-]+\.pdf$/u.test(path)||!/^[a-f0-9]{64}$/u.test(sha))
  throw new PublisherAcquisitionFailure('input-pin');
 const url=new URL('/wp-content/uploads/'+path,host);
 if(url.origin!==host||url.search||url.hash)throw new PublisherAcquisitionFailure('source-origin');
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetcher(url.href,{method:'GET',redirect:'error',signal:AbortSignal.timeout(20000)});
   if(response.url!==url.href){
    await response.body?.cancel().catch(()=>{});
    throw new PublisherAcquisitionFailure('response-origin',response.status);
   }
   const accessCheck=response.headers.get('x-amzn-waf-action')?.trim().toLowerCase();
   const retryAfter=response.headers.get('retry-after'),received=now();
   if(accessCheck==='challenge'||accessCheck==='captcha'){
    await response.body?.cancel().catch(()=>{});
    throw new PublisherAcquisitionFailure('publisher-access-check',response.status,{accessCheck,retryAfter:retryAfterKind(retryAfter,received)});
   }
   if(response.status===202){
    await response.body?.cancel().catch(()=>{});
    throw new PublisherAcquisitionFailure('publisher-incomplete',response.status,{retryAfter:retryAfterKind(retryAfter,received)});
   }
   if(!response.ok){
    const delay=attempt===0?retryDelay(response.status,retryAfter,received):null;
    await response.body?.cancel().catch(()=>{});
    if(delay!==null){await pause(delay);continue;}
    throw new PublisherAcquisitionFailure('http-status',response.status);
   }
   if(!/^application\/pdf(?:\s*;|$)/iu.test(response.headers.get('content-type')??'')){
    await response.body?.cancel().catch(()=>{});
    throw new PublisherAcquisitionFailure('mime',response.status);
   }
   const length=Number(response.headers.get('content-length'));
   if(length>maxSource){
    await response.body?.cancel().catch(()=>{});
    throw new PublisherAcquisitionFailure('size',response.status);
   }
   const chunks=[];let size=0;
   for await(const chunk of response.body){
    size+=chunk.length;if(size>maxSource)throw new PublisherAcquisitionFailure('size',response.status);
    chunks.push(chunk);
   }
   const pdf=Buffer.concat(chunks,size);
   if(pdf.subarray(0,5).toString()!=='%PDF-'||createHash('sha256').update(pdf).digest('hex')!==sha)
    throw new PublisherAcquisitionFailure('digest',response.status);
   return pdf;
  }catch(error){
   if(error instanceof PublisherAcquisitionFailure)throw error;
   const timeout=error?.name==='TimeoutError'||timeoutCodes.has(error?.cause?.code);
   if(timeout&&attempt===0){await pause(750);continue;}
   throw new PublisherAcquisitionFailure(timeout?'timeout':'network');
  }
 }
}

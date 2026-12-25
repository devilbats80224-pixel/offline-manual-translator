import {createHash} from 'node:crypto';
import {open,lstat,realpath} from 'node:fs/promises';
import {constants} from 'node:fs';
import {join,dirname,basename,isAbsolute} from 'node:path';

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
const fixedManifestSHA='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5';
const digest=b=>createHash('sha256').update(b).digest('hex');
// Owner-provisioned exact input only. Never log a path, source bytes, or the
// OS error (which can disclose a private location). Reject symlinks on opens,
// nonregular files, oversized/raced reads, wrong PDF header, size and digest.
async function boundedSourceRead(path,max,reason,{privateFile=false}={}){
 let file;
 try{
  file=await open(path,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
  const before=await file.stat();if(!before.isFile()||before.size<1||before.size>max||
   privateFile&&((before.mode&0o777)!==0o600||before.uid!==process.getuid()||before.nlink!==1))throw Error();
  const buffer=Buffer.alloc(before.size+1);let used=0;
  while(used<buffer.length){const r=await file.read(buffer,used,buffer.length-used,used);if(!r.bytesRead)break;used+=r.bytesRead;}
  const after=await file.stat();
  if(used!==before.size||after.size!==before.size||before.mtimeMs!==after.mtimeMs||before.ctimeMs!==after.ctimeMs)throw Error();
  return buffer.subarray(0,used);
 }catch(e){throw new PublisherAcquisitionFailure(e?.code==='ENOENT'?reason+'-missing':reason+'-invalid');}
 finally{await file?.close().catch(()=>{});}
}
// A trusted same-job local handoff is exclusively local (no publisher call or
// fallback). The caller pins known source identity before admitting any bytes.
export async function readExactTrustedLocalSource(path,sha,size){
 if(typeof path!=='string'||!isAbsolute(path)||basename(path)!=='exact-source.pdf'||
    basename(dirname(path))!=='private-drive-novellus'||!/^[a-f0-9]{64}$/u.test(sha)||
    !Number.isSafeInteger(size)||size<5||size>maxSource)throw new PublisherAcquisitionFailure('trusted-local-pin');
 const parent=dirname(path);let before;
 try{before=await lstat(parent);if(!before.isDirectory()||(before.mode&0o777)!==0o700||
   before.uid!==process.getuid()||await realpath(parent)!==parent)throw Error();}
 catch{throw new PublisherAcquisitionFailure('trusted-local-directory');}
 const pdf=await boundedSourceRead(path,size,'trusted-local-source',{privateFile:true});
 if(pdf.length!==size||pdf.subarray(0,5).toString()!=='%PDF-'||digest(pdf)!==sha)
  throw new PublisherAcquisitionFailure('trusted-local-digest');
 try{const after=await lstat(parent);if(!after.isDirectory()||after.dev!==before.dev||after.ino!==before.ino||
   after.uid!==before.uid||(after.mode&0o777)!==0o700||await realpath(parent)!==parent)throw Error();}
 catch{throw new PublisherAcquisitionFailure('trusted-local-directory');}
 return pdf;
}
// The fixed manifest is independently pinned by the workflow. A matching
// known SHA must come from its EXACT manifest row, never a filename guess or
// a fallback download. Supplemental sources are a separately provisioned
// content-addressed cache, not a new official-source acquisition.
export async function readPinnedPublisherCache(path,sha,{fixedRoot,manifestSHA,supplementalRoot}={}){
 if(!/^\d{4}\/\d{2}\/[a-z0-9-]+\.pdf$/u.test(path)||!/^[a-f0-9]{64}$/u.test(sha)||
    typeof fixedRoot!=='string'||!fixedRoot||!/^[a-f0-9]{64}$/u.test(manifestSHA))throw new PublisherAcquisitionFailure('input-pin');
 const raw=await boundedSourceRead(join(fixedRoot,'manifest.json'),1024*1024,'cache-manifest');
 if(digest(raw)!==manifestSHA)throw new PublisherAcquisitionFailure('cache-manifest-digest');
 let rows;try{rows=JSON.parse(raw).rows;}catch{throw new PublisherAcquisitionFailure('cache-manifest-invalid');}
 if(!Array.isArray(rows)||!rows.length||rows.length>1000||
    rows.some(r=>!r||!/^[a-z0-9-]+$/u.test(r.id)||!/^[a-f0-9]{64}$/u.test(r.sha256)||!Number.isSafeInteger(r.bytes)||r.bytes<5||r.bytes>maxSource)||
    new Set(rows.map(r=>r.id)).size!==rows.length||new Set(rows.map(r=>r.sha256)).size!==rows.length)
  throw new PublisherAcquisitionFailure('cache-manifest-invalid');
 const expected=rows.find(r=>r.sha256===sha),url=new URL('/wp-content/uploads/'+path,host).href;
 if(expected&&expected.sourceUrl!==url)throw new PublisherAcquisitionFailure('cache-source-origin');
 if(!expected&&rows.some(r=>r.sourceUrl===url))throw new PublisherAcquisitionFailure('cache-source-digest');
 if(!expected&&(typeof supplementalRoot!=='string'||!supplementalRoot))throw new PublisherAcquisitionFailure('cache-source-unbound');
 const pdf=await boundedSourceRead(expected?join(fixedRoot,'fixtures',expected.id+'.pdf'):join(supplementalRoot,sha+'.pdf'),maxSource,'cache-source');
 if((expected&&pdf.length!==expected.bytes)||pdf.subarray(0,5).toString()!=='%PDF-'||digest(pdf)!==sha)throw new PublisherAcquisitionFailure('cache-source-digest');
 return pdf;
}
// Publisher and novelty CI use only previously provisioned bytes. The
// explicit fetchPublisherSourcePdf API below is for separately authorized
// first acquisition, never an automatic retry on a cache miss.
export async function publisherSourcePdf(path,sha){
 return readPinnedPublisherCache(path,sha,{fixedRoot:'fixed-public-fixtures',manifestSHA:fixedManifestSHA,supplementalRoot:process.env.PUBLISHER_SOURCE_CACHE_ROOT});
}

export async function fetchPublisherSourcePdf(path,sha,{fetcher=fetch,pause=realPause,now=Date.now}={}){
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

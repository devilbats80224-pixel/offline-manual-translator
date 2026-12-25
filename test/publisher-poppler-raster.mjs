import {spawnSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';

// Keep independent raster verification fail closed. Only typed diagnostic
// metadata leaves this process; stderr may contain original PDF content.
const witnesses=new WeakMap();
const maxBuffer=16*1024*1024,timeout=20000;
const errorKinds=new Map([
 ['ETIMEDOUT','timeout'],['ENOBUFS','buffer-limit'],['ENOENT','renderer-unavailable'],
 ['EACCES','renderer-permission'],['EPERM','renderer-permission'],['EPIPE','input-pipe'],
 ['ENOMEM','memory-allocation'],['EAGAIN','process-resource'],
]);
const signals=new Set(['SIGTERM','SIGKILL','SIGABRT','SIGSEGV','SIGBUS','SIGPIPE','SIGINT','SIGXCPU','SIGXFSZ']);
const boundedBytes=b=>Buffer.isBuffer(b)?b.length:0;
function reject(result,elapsedMs,reason){
 const e=new Error('independent Poppler reopen or render failed');
 const code=errorKinds.get(result?.error?.code);
 const status=result?.status,signal=result?.signal;
 witnesses.set(e,Object.freeze({
  rasterFailure:reason,elapsedMs:Number.isFinite(elapsedMs)?Math.max(0,Math.round(elapsedMs)):null,
  exitStatus:Number.isSafeInteger(status)&&status>=0&&status<=255?status:null,
  signal:signals.has(signal)?signal:signal==null?null:'other',
  processError:code??(result?.error?'other':null),
  stdoutBytes:boundedBytes(result?.stdout),stderrBytes:boundedBytes(result?.stderr),
  timeoutMs:timeout,maxBufferBytes:maxBuffer,
 }));
 throw e;
}
export function publicPopplerFailure(error){return witnesses.get(error)??null;}
export function verifyIndependentRasterResult(result,elapsedMs){
 if(result?.error)reject(result,elapsedMs,errorKinds.get(result.error.code)??'process-error');
 if(result?.signal)reject(result,elapsedMs,'terminated-signal');
 if(result?.status!==0)reject(result,elapsedMs,'nonzero-or-missing-exit');
 if(!Buffer.isBuffer(result.stdout)||!result.stdout.length)reject(result,elapsedMs,'empty-output');
 const b=result.stdout,header=b.subarray(0,96).toString('ascii').match(/^P6\s+(\d+)\s+(\d+)\s+255\n/u);
 if(!header)reject(result,elapsedMs,'invalid-ppm-header');
 const w=Number(header[1]),h=Number(header[2]),pix=b.subarray(header[0].length);
 if(pix.length!==w*h*3)reject(result,elapsedMs,'invalid-ppm-length');
 return {w,h,pix};
}
// Each attempt gets its own ephemeral stdout pipe (no output file/path or
// previous result can be reused). Node spawnSync returns only after its
// directly spawned child has closed. On an observed timeout we additionally
// require the terminated PID to no longer exist; unknown/reused PID holds.
export function rendererExited(pid){
 if(!Number.isSafeInteger(pid)||pid<=1)return false;
 try{process.kill(pid,0);return false;}catch(error){return error?.code==='ESRCH';}
}
const inputDigest=bytes=>createHash('sha256').update(bytes).digest('hex');
const actualAttempt=(input,page)=>spawnSync('pdftoppm',['-f',String(page),'-l',String(page),'-r','72','-singlefile','-'],{input,maxBuffer,timeout,windowsHide:true});
const elapsed=start=>Math.max(0,Math.round(performance.now()-start));
const resultObservation=(result,ms)=>({
 elapsedMs:ms,exitStatus:Number.isSafeInteger(result?.status)&&result.status>=0&&result.status<=255?result.status:null,
 signal:signals.has(result?.signal)?result.signal:result?.signal==null?null:'other',
 processError:errorKinds.get(result?.error?.code)??(result?.error?'other':null),
 stdoutBytes:boundedBytes(result?.stdout),stderrBytes:boundedBytes(result?.stderr),timeoutMs:timeout,maxBufferBytes:maxBuffer,
});
export function runIndependentPublisherRaster(bytes,page,{phase,observe=()=>{},spawnAttempt,hasExited}={}){
 if(!Number.isSafeInteger(page)||page<1||!['source','saved'].includes(phase)||!(bytes instanceof Uint8Array)||!bytes.length||
    typeof observe!=='function'||typeof spawnAttempt!=='function'||typeof hasExited!=='function')throw Error('invalid independent raster request');
 const sealed=Buffer.from(bytes),inputSHA=inputDigest(sealed),inputBytes=sealed.length;
 const base={phase,page,inputSHA,inputBytes};
 const same=input=>input.length===inputBytes&&inputDigest(input)===inputSHA&&bytes.length===inputBytes&&inputDigest(bytes)===inputSHA;
 const closed=pid=>{try{return hasExited(pid)===true;}catch{return false;}};
 for(let attempt=1;attempt<=2;attempt++){
  const input=Buffer.from(sealed),identity={...base,attempt};
  observe({...identity,event:'pre-render'});
  const start=performance.now();let result;
  if(same(input)){try{result=spawnAttempt(input,page);}catch(error){result={error};}}
  const ms=elapsed(start);
  let raster,error;
  try{
   if(!same(input))reject(result,ms,'input-drift');
   raster=verifyIndependentRasterResult(result,ms);
  }catch(e){error=e;}
  // A retry cannot follow a partial/unknown process outcome. Only the
  // exact first saved-output ETIMEDOUT+SIGTERM, known child closed+absent.
  // The failed attempt's output is never used as a raster or proof.
  const retry=phase==='saved'&&attempt===1&&error&&publicPopplerFailure(error)?.rasterFailure==='timeout'&&
    result?.error?.code==='ETIMEDOUT'&&result.status===null&&result.signal==='SIGTERM'&&
    Number.isSafeInteger(result.pid)&&result.pid>1&&closed(result.pid)&&same(input);
  const outcome=retry?'retry-timeout':error?'terminal-failure':'verified';
  observe({...identity,event:'render-result',outcome,...resultObservation(result,ms)});
  if(retry)continue;
  if(error){
   witnesses.set(error,Object.freeze({...publicPopplerFailure(error),...identity}));
   throw error;
  }
  return raster;
 }
 throw Error('independent raster attempt bound violated');
}
export function independentPublisherRaster(bytes,page,options){
 return runIndependentPublisherRaster(bytes,page,{phase:options?.phase,observe:options?.observe,spawnAttempt:actualAttempt,hasExited:rendererExited});
}

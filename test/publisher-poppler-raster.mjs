import {spawnSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';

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
export function independentPublisherRaster(bytes,page){
 const index=String(page),start=performance.now();
 let result;
 try{result=spawnSync('pdftoppm',['-f',index,'-l',index,'-r','72','-singlefile','-'],{input:bytes,maxBuffer,timeout,windowsHide:true});}
 catch(error){result={error};}
 return verifyIndependentRasterResult(result,performance.now()-start);
}

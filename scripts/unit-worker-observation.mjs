// Passive test-runner diagnostics only. File-level dequeue/complete events
// are emitted before the ordered TAP output; sample only this runner's own
// Linux process children, and log no command lines, environment or test data.
import {basename,relative,resolve,sep} from 'node:path';
import {readFileSync,readdirSync} from 'node:fs';
const digits=/^\d+$/u;
export function unitFileEvent(event,root=process.cwd()){
 const d=event?.data,phase=event?.type==='test:dequeue'?'start':event?.type==='test:complete'?'end':null;
 if(!phase||typeof d?.file!=='string'||d.line!==1||d.column!==1)return null;
 const file=relative(root,resolve(root,d.file)).split(sep).join('/');
 if(!/^test\/[^/\\]+\.test\.mjs$/u.test(file)||![basename(d.file),file,d.file].includes(d.name))return null;
 return {phase,file,...(phase==='end'&&Number.isFinite(d.details?.duration_ms)?{durationMs:Math.round(d.details.duration_ms)}:{})};
}
export function sampleOwnUnitWorkerMemory(active,{pid=process.pid,root=process.cwd(),read=(p)=>readFileSync(p,'utf8'),list=readdirSync}={}){
 const samples=[];
 // No proc access on platforms without this actual process interface.
 let threads;try{threads=list('/proc/'+pid+'/task');}catch{return samples;}
 const children=new Set();
 for(const tid of threads){if(!digits.test(tid))continue;try{for(const child of read('/proc/'+pid+'/task/'+tid+'/children').trim().split(/\s+/u))if(digits.test(child))children.add(child);}catch{}}
 const ownedPaths=new Map([...active].map(file=>[resolve(root,file),file]));
 for(const child of children){
  try{
   // Verify direct parent before reading any child command. Never print it.
   const status=read('/proc/'+child+'/status');
   if(Number(status.match(/^PPid:\s*(\d+)/mu)?.[1])!==pid)continue;
   const args=read('/proc/'+child+'/cmdline').split('\0'),file=args.find(arg=>ownedPaths.has(arg)||ownedPaths.has(resolve(root,arg)));
   if(!file)continue;
   const rssKB=Number(status.match(/^VmRSS:\s*(\d+)\s+kB/mu)?.[1]),peakKB=Number(status.match(/^VmHWM:\s*(\d+)\s+kB/mu)?.[1]);
   if(!Number.isSafeInteger(rssKB)||rssKB<0||!Number.isSafeInteger(peakKB)||peakKB<rssKB)continue;
   samples.push({file:ownedPaths.get(file)??ownedPaths.get(resolve(root,file)),rssKB,peakKB});
  }catch{}
 }
 return samples;
}
const line=e=>'UNIT_FILE_OBSERVATION '+JSON.stringify(e)+'\n';
export default async function* observeUnitWorkers(events){
 const active=new Set(),peaks=new Map();
 const sample=()=>{for(const {file,rssKB,peakKB} of sampleOwnUnitWorkerMemory(active)){
  peaks.set(file,Math.max(peaks.get(file)??0,peakKB));process.stderr.write(line({phase:'rss',file,rssKB,peakKB}));
 }};
 // Sampling interval is diagnostic only; no timeout, process limit or gate.
 const timer=setInterval(sample,1000);timer.unref();
 try{for await(const event of events){
  const value=unitFileEvent(event);if(!value)continue;
  if(value.phase==='start'){active.add(value.file);yield line(value);continue;}
  sample();active.delete(value.file);
  yield line({...value,...(peaks.has(value.file)?{observedPeakKB:peaks.get(value.file)}:{})});peaks.delete(value.file);
 }}finally{clearInterval(timer);}
}

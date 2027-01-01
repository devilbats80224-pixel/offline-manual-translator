// Hosted test orchestration only. The independent exact source witness uses
// its original standalone entry, no shared source objects or acceptance.
import {spawn} from 'node:child_process';
import {availableParallelism,freemem,platform} from 'node:os';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';

const minimumMemory=6*1024**3,outputLimit=128*1024;
const hostCapacity=(env,{os,cores,free})=>env.CI==='true'&&env.GITHUB_ACTIONS==='true'&&env.NATIVE_LOGICAL_ROLE_HOSTED_PHYSICAL==='1'&&os==='linux'&&Number.isSafeInteger(cores)&&cores>=4&&Number.isSafeInteger(free)&&free>=minimumMemory;
export function pairSourceParallelAdmission(env,{os,cores,free,cpuMax,memoryMax,memoryHigh,memoryCurrent}={}){
 try{
  if(!hostCapacity(env,{os,cores,free}))return false;
  const quota=cpuMax.trim().match(/^(max|[1-9]\d*) ([1-9]\d*)$/u);
  if(!quota||!Number.isSafeInteger(Number(quota[2]))||quota[1]!=='max'&&(!Number.isSafeInteger(Number(quota[1]))||Number(quota[1])/Number(quota[2])<4))return false;
  const limit=memoryMax.trim(),used=Number(memoryCurrent.trim());
  if(!/^\d+$/u.test(memoryCurrent.trim())||!Number.isSafeInteger(used)||used<0)return false;
  const headroom=value=>value==='max'||/^[1-9]\d*$/u.test(value)&&Number.isSafeInteger(Number(value))&&Number(value)-used>=minimumMemory;
  return headroom(limit)&&headroom(memoryHigh.trim());
 }catch{return false;}
}
// The process can be inside a tighter systemd/container cgroup than the
// mounted root. Check every exact unified ancestor; unknown paths/metadata
// are not permission to oversubscribe the hosted runner.
export function pairSourceCgroupAncestors(text){
 if(typeof text!=='string'||!/^0::\/(?:[A-Za-z0-9_.@-]+(?:\/[A-Za-z0-9_.@-]+)*)?\n?$/u.test(text))return null;
 const parts=text.trim().slice(4).split('/').filter(Boolean);
 if(parts.length>32||parts.some(p=>p==='.'||p==='..'))return null;
 return Array.from({length:parts.length+1},(_,i)=>'/sys/fs/cgroup'+(i?'/'+parts.slice(0,i).join('/'):''));
}
// Linux cgroup-v2 root does not expose cpu.max, memory.max, memory.high
// or memory.current (kernel documentation, non-root interfaces). Only an
// exact unified root mount and all-four ENOENT permit the root exception.
export function pairSourceRealRootMount(text,controllers){
 if(typeof text!=='string'||typeof controllers!=='string')return false;
 const rows=text.trim().split('\n').map(line=>line.split(' - ')).filter(([a])=>a?.split(' ')[4]==='/sys/fs/cgroup');
 if(rows.length!==1||rows[0].length!==2)return false;
 const [head,tail]=rows[0],fields=head.split(' '),type=tail.split(' ')[0],available=controllers.trim().split(/\s+/u);
 return fields[3]==='/'&&type==='cgroup2'&&available.includes('cpu')&&available.includes('memory');
}
export function hostedPairSourceParallelReady(){
 const env=process.env;
 if(env.CI!=='true'||env.GITHUB_ACTIONS!=='true'||env.NATIVE_LOGICAL_ROLE_HOSTED_PHYSICAL!=='1'||platform()!=='linux')return false;
 try{
  const ancestors=pairSourceCgroupAncestors(readFileSync('/proc/self/cgroup','utf8'));
  if(!ancestors)return false;
  const host={os:platform(),cores:availableParallelism(),free:freemem()};
  if(!hostCapacity(env,host))return false;
  return ancestors.every((dir,i)=>{
   const read=name=>{try{return readFileSync(dir+'/'+name,'utf8');}catch(e){if(e?.code==='ENOENT')return null;throw e;}};
   const cpuMax=read('cpu.max'),memoryMax=read('memory.max'),memoryHigh=read('memory.high'),memoryCurrent=read('memory.current');
   if(i===0&&[cpuMax,memoryMax,memoryHigh,memoryCurrent].every(x=>x===null))return pairSourceRealRootMount(readFileSync('/proc/self/mountinfo','utf8'),read('cgroup.controllers'));
   return pairSourceParallelAdmission(env,{...host,cpuMax,memoryMax,memoryHigh,memoryCurrent});
  });
 }catch{return false;}
}
function exactReceipt(value){
 // The child must finish the entire original unfiltered fixed-corpus
 // witness, not merely emit a plausible subset of aggregate counters.
 // These exact fields mirror that witness's existing full assertions;
 // a revised corpus/count is a deliberate transport-contract update.
 const both=n=>({ordinary:n,sop:n});
 // The child separately proves the actual generic association and the
 // current exact source-only successor. The sole successful coverage census
 // remains 1960, with the smaller approved, bulk and residual cohorts each
 // conserved. No source-only successor can be relabeled generic authority.
 const dynamic=['actualLookups','exactSourceOnlyHits','exactSourceOnlyBulk','exactSourceOnlyResidual','exactSourceOnlyRevised','approvedCompleteHits','approvedSourceOnlyHits','bulkHits','residualHits'];
 if(!value||dynamic.some(k=>!Number.isSafeInteger(value[k])||value[k]<0)||
    value.actualLookups+value.exactSourceOnlyHits!==1960||value.approvedCompleteHits+value.approvedSourceOnlyHits!==26||
    value.bulkHits+value.exactSourceOnlyBulk!==302||value.residualHits+value.exactSourceOnlyResidual!==244||
    ['exactSourceOnlyBulk','exactSourceOnlyResidual','exactSourceOnlyRevised','approvedSourceOnlyHits'].some(k=>value[k]>value.exactSourceOnlyHits))return false;
 return isDeepStrictEqual(value,{
  historicalContextualBackfill:1,sourcePages:373,hashOnlyRecords:1941,approvedCompleteModeHits:both(26),
  committedContextRows:2,oldPlacementHeld:1,commitNegatives:6,fallbackCommitObserved:1,reloadedLookup:2,
  fallbackHits:147,fallbackModes:both(147),fallbackNegative:4,reviewedConflictContextHits:0,resolvedRpsContext:{owners:3,provider:0,wrongScopeNegatives:9,contextNegatives:6,genuineConflict:1},
  reviewedWholeParagraphs:{groups:10,members:13,legacyMembers:22,archivePages:7,retainedNativeGroups:1,provider:0,negatives:8,route:'current-source-reviewed-archive',sourceOnly:true,paintAuthority:false,automaticStore:false},
  held:7,novel:1,negatives:14,modeHits:both(3),
  bulkModeHits:both(2),residualModeHits:both(4),
  occurrenceHits:62,occurrenceModeHits:both(4),closedHits:83,closedModeHits:both(5),
  recoveryHits:2,recoveryModeHits:both(1),equipmentHits:27,equipmentModeHits:both(2),
  navigationHits:41,navigationModeHits:both(5),finalFiniteHits:6,finalFiniteModeHits:both(3),
  contextualLabelHits:14,contextualLabelModeHits:both(8),automaticStore:false,paintAuthority:false,
  ...Object.fromEntries(dynamic.map(k=>[k,value[k]]))
 });
}
const waitFor=(promise,ms)=>new Promise(resolve=>{const timer=setTimeout(()=>resolve(false),ms);promise.then(()=>{clearTimeout(timer);resolve(true);});});
export function startReviewedPairSourceChild(root,{spawnImpl=spawn,installSignals=true,writeLog=s=>process.stdout.write(s)}={}){
 const entry=fileURLToPath(new URL('./reviewed-pair-app-public-fixture.mjs',import.meta.url));
 if(typeof root!=='string'||!root.length)throw Error('reviewed-pair source root missing');
 const child=spawnImpl(process.execPath,[entry,root],{stdio:['ignore','pipe','inherit'],shell:false});
 let closed=false,error=false,overflow=false,length=0,blocks=[],result,stopping=null;
 const completion=new Promise(resolve=>{
  child.on('error',()=>{error=true;});
  child.stdout.on('error',()=>{error=true;void stop().catch(()=>{});});
  child.stdout.on('data',chunk=>{
   if(overflow)return;
   const bytes=Buffer.from(chunk);length+=bytes.length;
   if(length>outputLimit){overflow=true;blocks=[];void stop().catch(()=>{});return;}
   blocks.push(bytes);
  });
  child.once('close',(code,signal)=>{closed=true;result={code,signal,error,overflow};resolve(result);});
 });
 const stop=()=>{
  if(stopping)return stopping;
  return stopping=(async()=>{
   if(closed)return;
   child.kill('SIGTERM');
   if(await waitFor(completion,2000))return;
   if(!closed)child.kill('SIGKILL');
   if(!await waitFor(completion,2000))throw Error('reviewed-pair child cleanup not observed');
  })();
 };
 const signalHandlers=new Map();
 const detach=()=>{for(const [signal,handler] of signalHandlers)process.removeListener(signal,handler);signalHandlers.clear();};
 if(installSignals)for(const [signal,code] of [['SIGINT',130],['SIGTERM',143]]){
  const handler=()=>{void stop().then(()=>process.exit(code),()=>process.exit(1));};signalHandlers.set(signal,handler);process.once(signal,handler);
 }
 let consumed=false;
 return Object.freeze({
  async finish(){
   if(consumed)throw Error('reviewed-pair child receipt already consumed');
   consumed=true;
   const r=await completion,lines=Buffer.concat(blocks).toString('utf8').trimEnd().split('\n');blocks=[];
   // The original standalone fixture emits its one JSON receipt last.
   // Forward preceding existing witness logs, not raw response on failure.
   const last=lines.pop();if(lines.length)writeLog(lines.join('\n')+'\n');
   if(r.code!==0||r.signal||r.error||r.overflow)throw Error('required reviewed-pair source child failed');
   let receipt;try{receipt=JSON.parse(last);}catch{throw Error('required reviewed-pair source receipt missing');}
   if(!exactReceipt(receipt))throw Error('required reviewed-pair source receipt incomplete');
   return receipt;
  },
  async close(){try{if(!closed)await stop();}finally{detach();}}
 });
}

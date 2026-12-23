// The second renderer is a local pinned sibling on a private, single-use
// port. It can prove only its two complete, independent ownership scales.
export const ownershipScales=Object.freeze([1,1.8,2.7,4,5]);
export const ownerOwnershipScales=Object.freeze([1.8,2.7,4]);
export const childOwnershipScales=Object.freeze([1,5]);
const range=(n,l,h)=>Number.isSafeInteger(n)&&n>=l&&n<=h;
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const pdf=b=>b instanceof Uint8Array&&b.length>=14&&[37,80,68,70,45].every((v,i)=>b[i]===v);
const bytesKeys=['source','owned','omitted','retained'];
const identityKeys=['version','nonce','sourceSha','draftSha','groupSha','pageNumber'];
const validIdentity=x=>hash(x?.version)&&/^[a-f0-9]{32}$/u.test(x?.nonce??'')&&
 hash(x.sourceSha)&&hash(x.draftSha)&&hash(x.groupSha)&&x.sourceSha!==x.draftSha&&range(x.pageNumber,1,24);
const clients=new WeakSet();
const childPhases=Object.freeze(['omission-child-start','omission-child-scale-1','omission-child-scale-5']);
export const nativeOwnershipChildReady=(record,version)=>hash(version)&&record?.kind==='native-omission-child-ready'&&record.version===version&&Object.keys(record).sort().join(',')==='kind,version';
export function readNativeOwnershipChildProgress(record,identity){
 return validIdentity(identity)&&record?.kind==='native-omission-child-progress'&&identityKeys.every(k=>record[k]===identity[k])&&childPhases.includes(record.phase)&&Object.keys(record).length===identityKeys.length+2?record.phase:null;
}
// The ordinary renderer keeps all five verified original baselines in one
// cache; dispatching a sibling would lose the cheap exact reuse of its source
// scales, especially the largest one. Parallel remains an isolated proof path.
export const allowParallelNativeOwnership=({scope,memory,cores,pointer,mobile}={})=>scope==='isolated-paired-proof'&&mobile===false&&pointer==='fine'&&
 Number.isFinite(memory)&&memory>=8&&range(cores,4,256);
export function canPartitionOwnership(input){
 const b=input?.binding,r=input?.sourceRect;
 return bytesKeys.every(k=>pdf(input?.[k]))&&bytesKeys.reduce((n,k)=>n+input[k].byteLength,0)<=16*1024*1024&&
  hash(b?.sourceSha)&&hash(b.draftSha)&&hash(b.groupSha)&&range(b.pageNumber,1,24)&&
  Array.isArray(r)&&r.length===4&&r.every(n=>Number.isFinite(n)&&Math.abs(n)<=16384)&&r[0]<r[2]&&r[1]<r[3];
}
function validProofs(rows,scales){
 return Array.isArray(rows)&&rows.length===scales.length&&rows.every((r,i)=>r?.scale===scales[i]&&
  range(r.changed,1,13_000_000)&&range(r.retained,0,13_000_000));
}
const copyRows=rows=>rows.map(({scale,changed,retained})=>({scale,changed,retained}));
export function mergeNativeOwnershipProofs(owner,child){
 if(!validProofs(owner,ownerOwnershipScales)||!validProofs(child,childOwnershipScales))return null;
 return copyRows([child[0],...owner,child[1]]);
}
export function readNativeOwnershipChildReply(record,identity){
 return validIdentity(identity)&&record?.kind==='native-omission-child-reviewed'&&
  identityKeys.every(k=>record[k]===identity[k])&&validProofs(record.proofs,childOwnershipScales)?copyRows(record.proofs):null;
}
export const isNativeOwnershipChild=client=>clients.has(client);
export function createNativeOwnershipChild(port,version,{onPhase}={}){
 if(typeof MessagePort!=='function'||!(port instanceof MessagePort)||!hash(version))return null;
 let used=false,settle=null,closed=false;
 const close=()=>{
  if(closed)return;
  closed=true;port.onmessage=port.onmessageerror=null;port.close();
  settle?.(null);settle=null;
 };
 const client=Object.freeze({close,async run(input){
  if(used||closed||!canPartitionOwnership(input))return null;
  used=true;
  try{
   const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
   const identity={version,nonce,...Object.fromEntries(identityKeys.slice(2).map(k=>[k,input.binding[k]]))};
   const payload=Object.fromEntries(bytesKeys.map(k=>[k,input[k].slice()]));
   const digests=await Promise.all(bytesKeys.map(k=>sha(payload[k])));
   if(closed||!validIdentity(identity)||digests[0]!==identity.sourceSha||digests[2]!==identity.draftSha||
      new Set(digests).size!==4)return null;
   return await new Promise(resolve=>{
    settle=resolve;
    const finish=value=>{const done=settle;settle=null;close();done?.(value);};
    port.onmessage=({data})=>{
     if(data?.kind==='native-omission-child-progress'){const phase=readNativeOwnershipChildProgress(data,identity);if(!phase){finish(null);return;}try{onPhase?.(phase);}catch{}return;}
     finish(readNativeOwnershipChildReply(data,identity));
    };
    port.onmessageerror=()=>finish(null);
    try{
     port.postMessage({kind:'native-omission-child-proof',...identity,...payload,digests,sourceRect:input.sourceRect.slice(),trace:typeof onPhase==='function'},
      bytesKeys.map(k=>payload[k].buffer));
     try{onPhase?.('omission-child-dispatched');}catch{}
    }catch{finish(null);}
   });
  }catch{return null;}
 }});
 clients.add(client);
 return client;
}

// The receiver obtains no data until the primary has established the
// original, edit, reference planes and target scope independently.
export function serveNativeOwnershipChild(port,version,render){
 if(typeof MessagePort!=='function'||!(port instanceof MessagePort)||!hash(version)||typeof render!=='function')return false;
 let used=false;
 const close=()=>{port.onmessage=port.onmessageerror=null;port.close();};
 port.onmessageerror=close;
 port.onmessage=async({data})=>{
  if(used)return;used=true;
  let output=null;
  try{
   const binding={sourceSha:data?.sourceSha,draftSha:data?.draftSha,groupSha:data?.groupSha,pageNumber:data?.pageNumber};
   const input={...Object.fromEntries(bytesKeys.map(k=>[k,data?.[k]])),binding,sourceRect:data?.sourceRect};
   if(data?.kind==='native-omission-child-proof'&&data.version===version&&validIdentity(data)&&canPartitionOwnership(input)&&
      Array.isArray(data.digests)&&data.digests.length===4&&data.digests.every(hash)){
    const ids=await Promise.all(bytesKeys.map(k=>sha(input[k])));
    if(ids[0]===binding.sourceSha&&ids[2]===binding.draftSha&&new Set(ids).size===4&&ids.every((v,i)=>v===data.digests[i])){
     const phase=stage=>{if(data.trace===true&&childPhases.includes(stage))try{port.postMessage({kind:'native-omission-child-progress',...Object.fromEntries(identityKeys.map(k=>[k,data[k]])),phase:stage});}catch{}};
     const proofs=await render(input,phase);
     if(validProofs(proofs,childOwnershipScales))output={kind:'native-omission-child-reviewed',
      ...Object.fromEntries(identityKeys.map(k=>[k,data[k]])),proofs:copyRows(proofs)};
    }
   }
  }catch{/* Fail closed. */}
  try{port.postMessage(output);}catch{}finally{close();}
 };
 return true;
}

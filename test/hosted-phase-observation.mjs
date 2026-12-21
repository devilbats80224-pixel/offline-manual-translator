// Fixed diagnostic vocabulary. Never put paths, DOM text, requests or exception text here.
const names=new Set(['package-temp','package-stage','loopback-listen','chrome-close-for-restart',
 'chrome-launch','hosted-navigation','storage-panel-exact-cache-isolation','first-source-translate','first-pdf-save',
 'vetted-terms-and-reopen','durable-history-restore','ocr-fixtures','chamber-fixtures',
 'chrome-close-before-sop','sop-roi-child','parent-cleanup','catalog-desktop-child','catalog-android-child']);
export function makeHostedPhases({write=line=>console.log(line),clock=()=>performance.now()}={}){
 const start=clock();
 function emit(name,state){write(JSON.stringify({hostedPhase:{phase:name,state,elapsedMs:Math.round(clock()-start)}}));}
 function checkpoint(name){if(!names.has(name))throw TypeError('Invalid hosted phase');emit(name,'checkpoint');}
 async function during(name,work){
  if(!names.has(name))throw TypeError('Invalid hosted phase');
  emit(name,'begin');
  try{const value=await work();emit(name,'end');return value;}
  catch(error){emit(name,'fail');throw error;}
 }
 return {during,checkpoint};
}

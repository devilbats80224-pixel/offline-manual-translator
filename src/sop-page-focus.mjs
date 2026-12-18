// The original PDF's one-based page number remains the protocol identity;
// do not derive it from the length of a contiguous translation job.
export const sopPageFocus='whole-page-focus:v1';
export function sopFocusPageIndex(page,count){
 return Number.isSafeInteger(page)&&Number.isSafeInteger(count)&&page>=1&&page<=count?page-1:null;
}
export function sopFocusPageSpan(page,count){
 const index=sopFocusPageIndex(page,count);
 return index===null?null:{start:index,stop:index+1};
}

// The caller already authenticated and consumed the one-shot open lease.
// Explicitly start the transferred one-way port; no inbound work is exposed.
export function openSopPageFocusReply(port,{id,page,ended}){
 if(ended())return null;
 port.start();
 return (phase,fields={})=>{
  if(!ended())port.postMessage({type:'sop:page-focus:v1',id,page,phase,...fields});
 };
}

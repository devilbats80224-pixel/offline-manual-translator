// Private test runner fixture, never part of the application.
export function custody({origin,receiver,port,id,nonce,page,generation,current,signal,deadline,clock,digest,onMatch,diagnostic,barrier=async()=>{},read=b=>b.arrayBuffer()}){
 const alive=()=>!signal.aborted&&current()===generation&&clock()<deadline;
 const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const valid=b=>b instanceof Blob&&b.type==='image/png'&&b.size>0&&b.size<=32*1024*1024;
 const reject=enumCode=>{diagnostic?.(enumCode);return false;};
 const dead=()=>signal.aborted?'cancelled':current()!==generation?'stale':'expired';
 let stage,reply,display,claimed=false;
 async function pair(){
  if(!stage||!reply||!display||claimed||!alive())return false;
  claimed=true;
  // Only parent-held Blob instances from synchronously validated plain
  // records are needed from here. The iframe and true port may close now.
  const a=stage.blob,b=reply.blob,dirty=stage.dirty,url=display.url;
  stage=reply=display=null;
  if(a.size!==b.size)return reject('mismatch');
  let ab,bb,x,y;
  try{await barrier();}catch{return reject('barrier');}
  if(!alive())return reject(dead());
  try{[ab,bb]=await Promise.all([read(a),read(b)]);}catch{return reject('read');}
  if(!alive())return reject(dead());
  if(typeof digest!=='function')return reject('secure-context');
  try{[x,y]=await Promise.all([digest(ab),digest(bb)]);}catch{return reject('digest');}
  if(!alive())return reject(dead());
  if(!same(new Uint8Array(x),new Uint8Array(y))||!same(new Uint8Array(ab),new Uint8Array(bb)))return reject('mismatch');
  onMatch(Object.freeze({blob:a,id,page,dirty,url}));return true;
 }
 return Object.freeze({
  stage(event){
   if(claimed||stage||!alive()||event?.origin!==origin||event.source!==receiver)return false;
   const {kind,id:seen,nonce:token,page:p,dirty,blob,enrolled}=event.data??{};
   if(kind!=='test-stage-custody'||!enrolled||seen!==id||token!==nonce||p!==page||!Number.isSafeInteger(dirty)||dirty<=0||!valid(blob))return false;
   stage=Object.freeze({dirty,blob});return pair();
  },
  reply(portEvent,actualPort){
   if(claimed||reply||!alive()||port!==actualPort)return false;
   const {type,phase,id:seen,page:p,blob}=portEvent.data??{};
   if(type!=='sop:page-focus:v1'||phase!=='preview'||seen!==id||p!==page||!valid(blob))return false;
   reply=Object.freeze({blob});return pair();
  },
  // Called only when the unmodified parent app uses URL.createObjectURL
  // with its matched preview-response Blob after its own generation checks.
  displayed(blob,url){
   if(claimed||display||!alive()||reply?.blob!==blob||typeof url!=='string'||!url.startsWith('blob:'))return false;
   display=Object.freeze({url});return pair();
  }
 });
}

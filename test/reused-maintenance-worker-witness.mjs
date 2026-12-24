// Distinguish genuine local OCR from translation startup without suppressing
// any worker. Exact Tesseract 7.0.0 load/eng/init/recognize reply protocol;
// unknown worker names/messages, incomplete or unmatched replies remain red.
// Only typed counts leave the page; IDs, messages, pixels and URLs stay inside.
export function installKnownReuseWorkerWitness(g=globalThis){
 const Native=g.Worker;if(typeof Native!=='function')return;
 const workers=[],rows=new WeakMap();
 const init=['load','loadLanguage','initialize'];
 const invalid=(r,reason)=>{r.invalid=true;r.firstInvalid??=reason;};
 const id=/^(?:Worker|Job)-\d+-[a-f0-9]{0,5}$/u;
 class Observed extends Native{
  constructor(...args){
   super(...args);
   const [uri,options]=args,name=options?.name??'';
   const r={lane:name==='offline-translation'||name==='offline-translation-aux'?'translation':!name&&typeof uri==='string'&&uri.startsWith('blob:')?'possible-ocr':'unknown',
    invalid:false,firstInvalid:null,phase:0,id:null,pending:new Map(),recognize:0,recognized:0,errors:0,messages:0};
   workers.push(r);rows.set(this,r);
   this.addEventListener('error',()=>r.errors++);
   this.addEventListener('message',({data})=>{
    if(r.lane!=='possible-ocr')return;
    const key=data?.action+'|'+data?.jobId;
    if(data?.workerId!==r.id||!r.pending.has(key)||!['resolve','progress','reject'].includes(data?.status)){invalid(r,'reply-shape');return;}
    if(data.status==='progress')return;
    const action=r.pending.get(key);r.pending.delete(key);
    if(data.status!=='resolve'){r.errors++;return;}
    if(action==='recognize')r.recognized++;
   });
  }
  postMessage(message,...rest){
   const result=super.postMessage(message,...rest),r=rows.get(this);
   if(!r)return result;r.messages++;
   if(r.lane!=='possible-ocr')return result;
   const {workerId,jobId,action,payload}=message??{},key=action+'|'+jobId;
   if(typeof workerId!=='string'||!workerId.startsWith('Worker-')||!id.test(workerId)||
      typeof jobId!=='string'||!jobId.startsWith('Job-')||!id.test(jobId)||
      (r.id!==null&&r.id!==workerId)||r.pending.size!==0||r.pending.has(key)){invalid(r,'request-shape');return result;}
   if(r.phase<3){
    if(action!==init[r.phase]||
       action==='loadLanguage'&&(payload?.langs!=='eng'||payload.options?.langPath!=='https://paperflow-ocr.invalid/resources'||payload.options?.cacheMethod!=='none')){
     invalid(r,'initialization-protocol');return result;
    }
    r.phase++;
   }else if(!['setParameters','recognize'].includes(action)){invalid(r,'recognition-protocol');return result;}
   if(action==='recognize')r.recognize++;
   r.id=workerId;r.pending.set(key,action);return result;
  }
 }
 g.Worker=Observed;
 Object.defineProperty(g,'__knownReuseWorkerWitness',{value:()=>{
  const isOCR=r=>r.lane==='possible-ocr'&&!r.invalid&&!r.errors&&r.phase===3&&r.recognize>0&&r.recognize===r.recognized&&!r.pending.size;
  return {starts:workers.length,translationStarts:workers.filter(r=>r.lane==='translation').length,
   translationMessages:workers.filter(r=>r.lane==='translation').reduce((n,r)=>n+r.messages,0),
   ocrStarts:workers.filter(isOCR).length,ocrRecognize:workers.filter(isOCR).reduce((n,r)=>n+r.recognized,0),
   unknownStarts:workers.filter(r=>r.lane!=='translation'&&!isOCR(r)).length,
   unknownStages:workers.filter(r=>r.lane!=='translation'&&!isOCR(r)).slice(0,8).map(r=>({lane:r.lane,phase:r.phase,recognize:r.recognize,recognized:r.recognized,pending:r.pending.size,errors:r.errors,firstInvalid:r.firstInvalid}))};
 }});
}

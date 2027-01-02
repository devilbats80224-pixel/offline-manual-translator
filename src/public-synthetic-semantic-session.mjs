// Public code-only synthetic test seam. No owner state, registry, IDB,
// correction import, persisted approval or production mode.
import {publicSyntheticSemanticConfig as config} from './public-synthetic-semantic-config.mjs';
import {verifySemanticContextualDraftPage,contextualSemanticPageDigest} from './semantic-contextual-review-contract.mjs';
import {acceptedFullSopEnvelope,acceptedFullSopFile,fullSopParent} from './sop-full-handoff.mjs';
const edition='575fc9338333195fce61358d864f7e4444f62b08625ffbefe492e660a3095783';
const protocol='public-invented-semantic-pair-v1';
const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Reflect.ownKeys(x).length===k.length&&k.every(y=>Object.hasOwn(Object.getOwnPropertyDescriptor(x,y)??{},'value'));
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hash=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',typeof x==='string'?new TextEncoder().encode(x):x)),b=>b.toString(16).padStart(2,'0')).join('');
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
const sig=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const id=x=>typeof x==='string'&&/^[a-f0-9]{32}$/u.test(x);
const png=b=>b instanceof Blob&&b.type==='image/png'&&b.size>0&&b.size<=32*1024*1024;
const validRequest=r=>exact(r,['edition','nonce','id','mode','page'])&&r.edition===edition&&id(r.nonce)&&id(r.id)&&['full','page-focus'].includes(r.mode)&&r.page===1;
// Both peers sign the same fixed field order only after the exact own-data
// request shape is verified. Structured clone preserves insertion order but
// field order is not part of the protocol's identity.
const requestOf=(nonce,id,mode,page)=>({edition,nonce,id,mode,page});
const canonicalRequest=r=>validRequest(r)?requestOf(r.nonce,r.id,r.mode,r.page):null;
export function samePublicSyntheticRequest(a,b){const x=canonicalRequest(a),y=canonicalRequest(b);return !!x&&!!y&&equal(x,y);}
export function publicSyntheticEnabled(){return config?.kind===protocol&&config.edition===edition&&['fab:document-','litho:document-'].some(p=>config.scope===p+edition)&&config.rawSHA==='324948017cf451f3c08ad8490f4647be590bfd470fba947199988bb08dd1c58c'&&config.batchSHA==='7fd65cc974fcd78325784d3557e5b020d7407aa7a051fd4b015fdde2c4842b1a'&&typeof config.raw==='string'&&config.raw.length<524288&&location.protocol==='http:'&&location.hostname==='127.0.0.1'&&!!location.port;}
const termsShape=map=>{
 if(!(map instanceof Map)||!data(map,'userKeys')||!data(map,'canonicalConsumableKeys')||!(map.userKeys instanceof Set)||!(map.canonicalConsumableKeys instanceof Set))return null;
 const own=Reflect.ownKeys(map),sym=own.filter(k=>typeof k==='symbol');if(own.length!==3||sym.length!==1||sym[0].description!=='document-scoped-terms'||!data(map,sym[0]))return null;
 const r=map[sym[0]];if(!exact(r,['terms','conflicts','userKeys'])||r.terms!==map||r.userKeys!==map.userKeys||!(r.conflicts instanceof Set))return null;
 const pairs=[...map],sets=[...map.userKeys,...map.canonicalConsumableKeys,...r.conflicts];
 if(pairs.length>20000||pairs.some(x=>x.some(v=>typeof v!=='string'))||sets.some(x=>typeof x!=='string'))return null;
 return JSON.stringify([pairs,[...map.userKeys],[...map.canonicalConsumableKeys],[...r.conflicts]]);
};
const data=(x,k)=>{const d=Object.getOwnPropertyDescriptor(x,k);return !!d&&Object.hasOwn(d,'value');};
function dense(a){if(!Array.isArray(a)||a.length>1500||Reflect.ownKeys(a).length!==a.length+1)return false;for(let i=0;i<a.length;i++)if(!data(a,i))return false;return true;}
function sourceShape(doc){
 if(!doc||!data(doc,'fileDigest')||!data(doc,'sections')||!dense(doc.sections)||doc.sections.length!==1)return null;
 for(const s of doc.sections){if(!s||!data(s,'p')||!data(s,'view')||!s.view||!data(s.view,'rotation')||!data(s,'units')||!dense(s.units))return null;for(const u of s.units){if(!u||!data(u,'text')||!data(u,'orig')||u.text!==u.orig||!data(u,'boxes')||!dense(u.boxes)||u.boxes.some(b=>!b||!['x','y','w','h'].every(k=>data(b,k))||Object.hasOwn(b,'noOverlay')&&!data(b,'noOverlay')))return null;}}
 return JSON.stringify([doc.fileDigest,doc.sections.map(s=>[s.p,s.view.rotation,s.units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])])])]);
}
const snapshots=new WeakMap();
export async function createPublicSyntheticBinding({job,docCurrent,scopeCurrent,glossaryCurrent,termsCurrent,manualCurrent}={}){
 try{
  if(!publicSyntheticEnabled()||!job||!data(job,'doc')||!data(job,'file'))return null;
  const doc=job.doc,file=job.file,shape=sourceShape(doc);
  if(!shape||doc.fileDigest!==edition||!(file instanceof File)||file.type!=='application/pdf'||file.size>4096)return null;
  const section=doc.sections[0],rows=section.units.slice(),state={job,doc,section,rows,units:section.units,boxes:rows.map(u=>[u.boxes,u.boxes.slice()]),file,shape,scope:scopeCurrent(),glossary:glossaryCurrent(),terms:termsShape(termsCurrent()),docCurrent,scopeCurrent,glossaryCurrent,termsCurrent,manualCurrent};
  if(state.scope!==config.scope||!state.terms||!bindingCurrent(state))return null;
  const bytes=await file.arrayBuffer();if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==file.size||!bindingCurrent(state)||await hash(bytes)!==edition||!bindingCurrent(state))return null;
  if(await hash(config.raw)!==config.rawSHA||!bindingCurrent(state))return null;const pack=JSON.parse(config.raw);if(pack.batchSha!==config.batchSHA)return null;
  const readings=await verifySemanticContextualDraftPage({doc,section,pack,scope:state.scope});if(readings?.length!==2||!bindingCurrent(state))return null;
  const proof={edition,scope:state.scope,pageSHA:await contextualSemanticPageDigest(section),sourceSHA:await hash(state.shape),glossarySHA:await hash(state.glossary),termsSHA:await hash(state.terms),manualSHA:await hash('[]'),rawSHA:config.rawSHA,batchSHA:config.batchSHA};
  if(!Object.values(proof).filter(x=>x!==proof.scope).every(sig)||!bindingCurrent(state))return null;
  const token=Object.freeze({});snapshots.set(token,{...state,readings,proof:Object.freeze(proof)});return token;
 }catch{return null;}
}
function bindingCurrent(s){
 try{return data(s.job,'doc')&&data(s.job,'file')&&s.job.doc===s.doc&&s.job.file===s.file&&s.docCurrent()===s.doc&&sourceShape(s.doc)===s.shape&&s.doc.sections.length===1&&s.doc.sections[0]===s.section&&s.section.units===s.units&&s.rows.every((u,i)=>s.units[i]===u&&u.boxes===s.boxes[i][0]&&s.boxes[i][1].every((b,k)=>u.boxes[k]===b))&&s.scopeCurrent()===s.scope&&s.glossaryCurrent()===s.glossary&&termsShape(s.termsCurrent())===s.terms&&s.manualCurrent()===true;}catch{return false;}
}
export const publicSyntheticCurrent=token=>{const s=snapshots.get(token);return !!s&&bindingCurrent(s);};
export const publicSyntheticProof=token=>publicSyntheticCurrent(token)?snapshots.get(token).proof:null;
export const publicSyntheticRows=(token,section)=>{const s=snapshots.get(token);return s&&section===s.section&&bindingCurrent(s)?s.readings:null;};
export const retirePublicSynthetic=token=>snapshots.delete(token);
export const publicSyntheticIntentDigest=(r,p)=>{const request=canonicalRequest(r);return request?hash(JSON.stringify([protocol,request,p])):null;};
const scopeDigest=(intent,p)=>hash(JSON.stringify([protocol,intent,p.rawSHA,p.batchSHA,p.sourceSHA,p.termsSHA,p.manualSHA]));
const childPath=frame=>{try{return frame.location.origin===location.origin&&frame.location.pathname==='/offline-manual-translator/sop-full.html'&&new URLSearchParams(frame.location.search).get('syntheticSemantic')==='1';}catch{return false;}};
export function openPublicSyntheticParent({token,job,frame,mode,selectedCurrent,confirm,emit,failed}){
 if(!publicSyntheticEnabled()||location.pathname!=='/sop-browser/'||!publicSyntheticCurrent(token)||!['full','page-focus'].includes(mode))return null;
 const view=frame.contentWindow;let ended=false,port,stage='ready',timer,binding;
 const live=()=>!ended&&frame.isConnected&&frame.contentWindow===view&&childPath(view)&&selectedCurrent()===job&&publicSyntheticCurrent(token);
 function close(){ended=true;clearTimeout(timer);window.removeEventListener('message',ready);port?.close();}
 function fail(){if(!ended){close();failed();}}
 async function ready(event){
  if(stage!=='ready'||!live()||event.origin!==location.origin||event.source!==view||!exact(event.data,['type','nonce','mode'])||event.data.type!=='sop:public-synthetic-ready:v1'||event.data.mode!==mode||!id(event.data.nonce))return;
  stage='opening';window.removeEventListener('message',ready);
  try{
   const request=requestOf(event.data.nonce,random(),mode,1),proof=publicSyntheticProof(token);
   if(!proof||confirm({mode,edition,batchSHA:proof.batchSHA,stage:'native-intent'})!==true||!live()){fail();return;}
   const intent=await publicSyntheticIntentDigest(request,proof);if(!live()){fail();return;}
   const channel=new MessageChannel();port=channel.port1;
   port.onmessage=async e=>{
    try{
     const d=e.data;
     if(!live()){fail();return;}
     if(stage==='native'&&exact(d,['type','intent','proof'])&&d.type==='sop:public-synthetic-proof:v1'&&d.intent===intent&&equal(d.proof,proof)){
      stage='scope';if(confirm({mode,edition,batchSHA:proof.batchSHA,stage:'reviewer-scope'})!==true||!live()){fail();return;}
      binding=await scopeDigest(intent,proof);if(!live()){fail();return;}
      stage='bitmap';port.postMessage({type:'sop:public-synthetic-scope:v1',intent,binding,raw:config.raw});return;
     }
     if(stage==='bitmap'&&exact(d,['type','binding','blob','incomplete'])&&d.type==='sop:public-synthetic-bitmap:v1'&&d.binding===binding&&d.incomplete===true&&png(d.blob)){
      stage='done';if(!live())throw Error('stale');emit(d.blob,{intent,binding,batchSHA:proof.batchSHA,sourceSHA:proof.sourceSHA,incomplete:true});clearTimeout(timer);port.postMessage({type:'sop:public-synthetic-accepted:v1',binding});return;
     }
     if(stage==='done'&&exact(d,['type','binding','id','purpose'])&&d.type==='sop:public-synthetic-output:v1'&&d.binding===binding&&id(d.id)&&['preview','save'].includes(d.purpose)&&!outputIds.has(d.id)&&outputIds.size<32){outputIds.add(d.id);if(!live())throw Error('stale');port.postMessage({type:'sop:public-synthetic-output-current:v1',binding,id:d.id,purpose:d.purpose});return;}
     fail();
    }catch{fail();}
   };
   stage='native';view.postMessage({type:'sop:full-open:v1',nonce:request.nonce,id:request.id,page:1,file:job.file,...(mode==='page-focus'?{mode}:{})},location.origin,[channel.port2]);port.postMessage({type:'sop:public-synthetic-intent:v1',request,intent});
  }catch{fail();}
 }
 const outputIds=new Set();timer=setTimeout(fail,45000);window.addEventListener('message',ready);return close;
}
export function openPublicSyntheticChild({mode,load,bind,render,activate,retire}){
 if(!publicSyntheticEnabled()||window.parent===window||!fullSopParent(window.parent,location.origin)||location.pathname!=='/offline-manual-translator/sop-full.html'||!['full','page-focus'].includes(mode))return null;
 const nonce=random(),focus=mode==='page-focus';let ended=false,accepted=false,port,job,token,binding,stage='open',timer,pending;
 const live=()=>!ended&&fullSopParent(window.parent,location.origin);
 function close(){ended=true;clearTimeout(timer);if(pending){clearTimeout(pending.timer);pending.resolve(false);pending=null;}window.removeEventListener('message',start);if(token)retirePublicSynthetic(token);port?.close();if(job)retire(job);}
 function start(event){
  if(accepted||!live()||!acceptedFullSopEnvelope(event,{parent:window.parent,origin:location.origin,nonce,localOnly:true,pageFocus:focus}))return;
  accepted=true;window.removeEventListener('message',start);const d=event.data;port=event.ports[0];const request=requestOf(nonce,d.id,mode,d.page);
  if(!validRequest(request)){close();return;}
  let intent,proof;
  port.onmessage=async e=>{
   try{
    const m=e.data;if(!live()){close();return;}
    if(stage==='open'&&exact(m,['type','request','intent'])&&m.type==='sop:public-synthetic-intent:v1'&&samePublicSyntheticRequest(m.request,request)&&sig(m.intent)){
     stage='native';intent=m.intent;if(!await acceptedFullSopFile(d.file,{recoverHeader:focus,current:live})||!live()){close();return;}
     job=await load(d.file);token=job&&await bind(job);proof=publicSyntheticProof(token);
     if(!proof||await publicSyntheticIntentDigest(request,proof)!==intent||!publicSyntheticCurrent(token)||!live()){close();return;}
     stage='scope';port.postMessage({type:'sop:public-synthetic-proof:v1',intent,proof});return;
    }
    if(stage==='scope'&&exact(m,['type','intent','binding','raw'])&&m.type==='sop:public-synthetic-scope:v1'&&m.intent===intent&&m.raw===config.raw&&sig(m.binding)){
     stage='render';binding=m.binding;if(await scopeDigest(intent,proof)!==binding||!publicSyntheticCurrent(token)||!live()){close();return;}
     const output=await render(job,token,mode,()=>live()&&stage==='render'&&publicSyntheticCurrent(token));
     if(!output||!publicSyntheticCurrent(token)||!live()||!png(output.blob)||output.incomplete!==true){close();return;}stage='ack';port.postMessage({type:'sop:public-synthetic-bitmap:v1',binding,blob:output.blob,incomplete:true});return;
    }
    if(stage==='ack'&&exact(m,['type','binding'])&&m.type==='sop:public-synthetic-accepted:v1'&&m.binding===binding&&publicSyntheticCurrent(token)){
     stage='done';clearTimeout(timer);activate(job,()=>live()&&stage==='done'&&publicSyntheticCurrent(token),purpose=>{
      if(stage!=='done'||!publicSyntheticCurrent(token)||pending||!['preview','save'].includes(purpose))return Promise.resolve(false);
      const id=random();return new Promise(resolve=>{const timer=setTimeout(close,3000);pending={id,purpose,resolve,timer};port.postMessage({type:'sop:public-synthetic-output:v1',binding,id,purpose});});
     });return;
    }
    if(stage==='done'&&pending&&exact(m,['type','binding','id','purpose'])&&m.type==='sop:public-synthetic-output-current:v1'&&m.binding===binding&&m.id===pending.id&&m.purpose===pending.purpose&&publicSyntheticCurrent(token)){const p=pending;pending=null;clearTimeout(p.timer);p.resolve(true);return;}
    close();
   }catch{close();}
  };
 }
 window.addEventListener('message',start);timer=setTimeout(close,45000);
 const announce=()=>{if(live())window.parent.postMessage({type:'sop:public-synthetic-ready:v1',nonce,mode},location.origin);};if(document.readyState==='complete')announce();else window.addEventListener('load',announce,{once:true});
 window.addEventListener('pagehide',close,{once:true});return close;
}

import {readVerifiedCleaningClause} from './verified-maintenance-phrases.mjs';
import {renderUnitRevision} from './render-unit-revision.mjs';
const norm=s=>typeof s==='string'?s.normalize('NFC').trim().replace(/\s+/gu,' '):'';
const box=b=>b&&[b.x,b.y,b.w,b.h].every(Number.isFinite)&&b.w>0&&b.h>0;
const extent=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h];
const overlaps=(a,b)=>Math.max(a[0],b[0])<Math.min(a[2],b[2])&&Math.max(a[1],b[1])<Math.min(a[3],b[3]);
const bounded=(r,v)=>r[0]>=v[0]&&r[1]>=v[1]&&r[2]<=v[2]&&r[3]<=v[3];

export function pickNormalNativeCandidate(sections,previewPage=null){
 return pickCandidate(sections,previewPage,false);
}
// Loading can only speculate on bundle evaluation, never mint a Save plan.
export const canPrepareNormalNativeWorker=sections=>Boolean(pickCandidate(sections,null,true));
function pickCandidate(sections,previewPage,sourceOnly){
 if(!Array.isArray(sections)||sections.length<1||sections.length>24)return null;
 const exact=[];
 for(const section of sections){
  if(previewPage!==null&&section.p!==previewPage)continue;
  const view=section.view?.viewBox;
  if(!Array.isArray(view)||view.length!==4||!view.every(Number.isFinite)||
     section.view?.rotation!==0||!Array.isArray(section.units)||section.units.length>1024)continue;
  const all=section.units;
  for(const u of all){
   const source=norm(u.orig);
   if(!/^wipe(?:\s*-\s*|\s+)down the affected chamber area using /iu.test(source)||
      !Array.isArray(u.boxes)||u.boxes.length!==2)continue;
   const canonical=readVerifiedCleaningClause(source),localized=sourceOnly?canonical:norm(u.tr);
   if(!localized||localized!==canonical)continue;
   const codes=source.match(/\bHT\d{3,6}\b/gu)??[];
   if(codes.length!==1||localized.split(codes[0]).length!==2)continue;
   const [a,b]=u.boxes;
   if(!u.boxes.every(x=>box(x)&&!x.noOverlay&&typeof x.text==='string')||
      Math.abs(a.x-b.x)>a.h*.5||a.y-b.y<a.h*.75||a.y-b.y>a.h*1.4||
      a.h<8||a.h>16||b.w>=a.w||a.w<100||a.w>600)continue;
   // The actual native source plan must have room for every glyph in the
   // source group, including a separate small native trademark or SKU show.
   const scope=[Math.min(a.x,b.x)-3,Math.min(a.y-a.h*.26,b.y-b.h*.26)-2,
    Math.max(a.x+a.w,b.x+b.w)+3,Math.max(a.y+a.h,b.y+b.h)+2];
   if(!bounded(scope,view)||all.some(n=>n!==u&&(!Array.isArray(n.boxes)||
      n.boxes.some(v=>!box(v)||overlaps(scope,extent(v))))))continue;
   const [before,after]=localized.split(codes[0]);
   exact.push({pageNumber:section.p,pageCount:sections.length,unit:{text:source,boxes:u.boxes.map(v=>({text:v.text,x:v.x,y:v.y,w:v.w,h:v.h}))},
    source,localized,code:codes[0],scope,placement:{x:a.x,y:a.y,size:a.h*.94},
    segments:[{role:'body',text:before},{role:'markedSku',text:codes[0]},{role:'body',text:after}]});
  }
 }
 return exact.length===1?exact[0]:null;
}

// The extracted content is not proof that blue belongs to this SKU. Confirm
// against the original page's exact vector operation and source baseline.
export function bindNormalNativeCandidate(candidate,marks){
 if(!candidate||!Array.isArray(marks)||marks.length>256)return null;
 const close=marks.filter(m=>m?.boundSku?.code===candidate.code&&m.ink==='#0070c0'&&
    Number.isSafeInteger(m.pathIndex)&&m.boundSku.pathIndex===m.pathIndex&&
    Math.abs(m.boundSku.baseY-candidate.placement.y)<=.16);
 if(close.length!==1)return null;
 const m=close[0],r=m.box;
 if(!Array.isArray(r)||r.length!==4||!r.every(Number.isFinite)||!bounded(r,candidate.scope)||
    r[2]-r[0]<10||r[3]-r[1]<=0||r[3]-r[1]>2||r[3]>candidate.placement.y)return null;
 return {...candidate,markedPath:m.pathIndex};
}

// The exact native owner is independent of figure translation/readiness.
// No caller-supplied target or arbitrary callback can create its source.
const normalPreviewScopes=new WeakMap();
export function captureNormalNativePreviewScope(sections,page){
 try{
  const candidate=pickNormalNativeCandidate(sections,page),s=candidate&&sections[candidate.pageNumber-1],units=s?.units;
  if(!candidate||!Array.isArray(units))return null;
  const refs=units.slice(),revisions=refs.map(renderUnitRevision),key=JSON.stringify(candidate);
  const owners=refs.filter(u=>norm(u.orig)===candidate.source&&norm(u.tr)===candidate.localized&&JSON.stringify(u.boxes.map(({text,x,y,w,h})=>({text,x,y,w,h})))===JSON.stringify(candidate.unit.boxes));
  if(owners.length!==1)return null;
  const snapshot=()=>JSON.stringify(refs.map(u=>[u.orig,u.tr,u.text,u.boxes.map(b=>[b.text,b.x,b.y,b.w,b.h,b.noOverlay])]));
  const state=snapshot();let live=true;
  const current=()=>{if(!live)return false;try{return live=sections[candidate.pageNumber-1]===s&&s.units===units&&units.length===refs.length&&units.every((u,i)=>u===refs[i]&&renderUnitRevision(u)===revisions[i])&&snapshot()===state&&JSON.stringify(pickNormalNativeCandidate(sections,candidate.pageNumber))===key;}catch{return live=false;}};
  const scope=Object.freeze({page:candidate.pageNumber,current});normalPreviewScopes.set(scope,owners[0]);return current()?scope:null;
 }catch{return null;}
}
// One continuation per opened document. admit() reopens the *already
// independently reviewed* result's private native brand for this page;
// neither a pending task nor a result rejected by admit can mint a revision.
// Paint, exterior preservation, and Save remain separate existing gates.
export function createNormalNativePreviewContinuation({capture,prepare,admit}={}){
 if(typeof capture!=='function'||typeof prepare!=='function'||typeof admit!=='function')return null;
 let slot=null,retired=false;
 const live=s=>!retired&&slot===s&&normalPreviewScopes.has(s.scope)&&s.scope.current()===true;
 const verified=s=>{try{if(!live(s)||!s.value)return null;const accepted=admit(s.value,s.scope.page);return accepted?.unit===normalPreviewScopes.get(s.scope)&&live(s)?accepted:null;}catch{return null;}};
 const terminalCurrent=s=>live(s)&&!!s.token&&(s.outcome==='held'||s.outcome==='reviewed'&&!!verified(s));
 const notify=s=>{const callback=s.notify;s.notify=null;if(callback&&terminalCurrent(s))try{callback();}catch{}};
 function finish(s,value){
  s.pending=false;if(!live(s)){s.notify=null;return;}
  s.value=value;const accepted=verified(s);if(!live(s)){s.notify=null;return;}
  // Refusal is a terminal cache revision too: it grants NO native review
  // but releases this slot so unrelated independent routes can proceed.
  s.outcome=accepted?'reviewed':'held';if(!accepted)s.value=null;
  s.token=Object.freeze({});notify(s);
 }
 const revision=page=>slot?.scope.page===page&&terminalCurrent(slot)?slot.token:null;
 function request(page,token,onReady){
  if(retired)return null;
  if(!slot){
   const scope=capture(page);if(!normalPreviewScopes.has(scope)||scope.page!==page||!scope.current())return null;
   const s=slot={scope,pending:true,token:null,value:null,notify:null,outcome:null};
   s.done=Promise.resolve().then(()=>live(s)?prepare(page):null).then(v=>finish(s,v),()=>finish(s,null));
  }
  const s=slot;
  if(s.scope.page!==page||!live(s))return null;
  const value=verified(s);
  if(terminalCurrent(s)&&token===s.token)return {review:value,pending:false};
  if(typeof onReady==='function')s.notify=onReady;
  if(terminalCurrent(s)){notify(s);return {review:null,pending:true};}
  if(!s.pending)s.notify=null;
  return {review:null,pending:s.pending};
 }
 // A genuine existing synchronous Save/normal native route may already
 // have completed; reuse its actual result instead of downgrading it.
 const adopt=(scope,value)=>{
  if(retired||slot||!normalPreviewScopes.has(scope)||!scope.current())return false;
  // Existing receipt must already name the exact captured native owner;
  // invalid prior data does not occupy the continuation or mint held state.
  let accepted;try{accepted=admit(value,scope.page);}catch{return false;}
  if(accepted?.unit!==normalPreviewScopes.get(scope)||!scope.current())return false;
  const s=slot={scope,pending:false,token:null,value:null,notify:null,outcome:null};finish(s,value);
  return s.outcome==='reviewed'&&revision(scope.page)!==null;
 };
 const review=(page,token)=>token&&revision(page)===token&&slot.outcome==='reviewed'?verified(slot):null;
 const outcome=(page,token)=>token&&revision(page)===token?slot.outcome:null;
 return Object.freeze({request,revision,review,outcome,adopt,drain:()=>slot?.pending?slot.done:null,retire(){retired=true;if(slot)slot.notify=null;}});
}

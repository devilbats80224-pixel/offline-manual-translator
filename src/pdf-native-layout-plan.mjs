import {readVerifiedCleaningClause} from './verified-maintenance-phrases.mjs';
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
function pickCandidate(sections,previewPage,sourceOnly,pageCount=sections?.length){
 if(!Array.isArray(sections)||sections.length<1||sections.length>24||!Number.isSafeInteger(pageCount)||pageCount<1||pageCount>24)return null;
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
   exact.push({pageNumber:section.p,pageCount,unit:{text:source,boxes:u.boxes.map(v=>({text:v.text,x:v.x,y:v.y,w:v.w,h:v.h}))},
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

// Admission-only cache for this immutable source document. It stores no
// renderer pixels, proof, mutable PDF.js operators or worker authority.
// The normal Worker and independently reopened same-host proofs are mandatory.
export function createNativeSourcePlanCache(){
 const bound=new Map(),seen=new Set();
 return Object.freeze({
  capture(section,pageCount,readMarks){
   const page=section?.p;
   if(!Number.isSafeInteger(page)||page<1||page>pageCount||page>24||seen.has(page))return false;
   seen.add(page);
   try{
    const candidate=pickCandidate([section],page,true,pageCount);
    if(!candidate||typeof readMarks!=='function')return false;
    const plan=bindNormalNativeCandidate(candidate,readMarks());
    if(!plan)return false;
    bound.set(page,{key:JSON.stringify(candidate),plan:structuredClone(plan)});
    return true;
   }catch{return false;}
  },
  read(candidate){
   const entry=bound.get(candidate?.pageNumber);
   try{return entry&&entry.key===JSON.stringify(candidate)?structuredClone(entry.plan):null;}catch{return null;}
  }
 });
}

// One shared source admission cache, additionally bound to the immutable
// opened-document SHA for both the Worker and same-host paths.
export function createNormalNativePrebinding(documentDigest){
 const cache=createNativeSourcePlanCache();
 return Object.freeze({
  seal(section,pageCount,marks){return cache.capture(section,pageCount,()=>marks);},
  async read(candidate,sourceSha){
   if(typeof sourceSha!=='string'||!/^[a-f0-9]{64}$/u.test(sourceSha)||await documentDigest!==sourceSha)return null;
   return cache.read(candidate);
  }
 });
}

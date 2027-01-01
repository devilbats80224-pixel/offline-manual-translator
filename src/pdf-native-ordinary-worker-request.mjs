// Pure ordinary worker request validation, shared verbatim with the host.
// No receipt minting, scoped source lookups or renderer dependencies.
import {readVerifiedCleaningClause} from './verified-maintenance-phrases.mjs';
export const maxSource=8*1024*1024;
export const hash=v=>typeof v==='string'&&/^[0-9a-f]{64}$/u.test(v);
export const finite=v=>Number.isFinite(v)&&Math.abs(v)<=16384;
export const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export const txt=(v,x)=>typeof v==='string'&&v.length>0&&v.length<=x;
export const box=v=>Array.isArray(v)&&v.length===4&&v.every(finite)&&v[0]<v[2]&&v[1]<v[3];
export const pdf=(b,max)=>b instanceof Uint8Array&&b.length>=14&&b.length<=max&&[37,80,68,70,45].every((v,i)=>b[i]===v);
const contained=(x,y,b)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];
function boundUnit(u){
 if(!txt(u?.text,1200)||!Array.isArray(u.boxes)||u.boxes.length<1||u.boxes.length>24)return null;
 const boxes=[];
 for(const b of u.boxes){
  if(!b||!txt(b.text,1024)||![b.x,b.y,b.w,b.h].every(finite)||b.w<=0||b.h<=0)return null;
  boxes.push({text:b.text,x:b.x,y:b.y,w:b.w,h:b.h});
 }
 return {text:u.text,boxes};
}
export function boundedNativeWorkerRequest({source,sourceSha,plan,allPageUnits,renderMode='standard',fractionalPreview=false}={},version){
 if(typeof fractionalPreview!=='boolean'||fractionalPreview&&renderMode!=='opaque'||!['standard','opaque'].includes(renderMode)||!hash(version)||!hash(sourceSha)||!pdf(source,maxSource)||!plan||!txt(plan.source,240)||!txt(plan.localized,96)||
    !integer(plan.pageNumber,1,24)||!integer(plan.pageCount,plan.pageNumber,24)||!integer(plan.markedPath,0,3599)||
    !box(plan.scope)||!Array.isArray(allPageUnits)||allPageUnits.length<1||allPageUnits.length>192||
    !Array.isArray(plan.segments)||plan.segments.length!==3||!/^HT\d{3,6}$/u.test(plan.code??''))return null;
 const {x,y,size}=plan.placement??{};
 if(![x,y,size].every(finite)||size<=0||!contained(x,y,plan.scope)||y-size*.2<plan.scope[1]||y+size*.9>plan.scope[3]||
    plan.scope[2]-plan.scope[0]>640||plan.scope[3]-plan.scope[1]>95||
    !/^wipe(?:\s*-\s*|\s+)down the affected chamber area using /iu.test(plan.source)||
    readVerifiedCleaningClause(plan.source)!==plan.localized)return null;
 const segments=plan.segments.map((s,i)=>({text:s?.text,role:s?.role}));
 if(!segments.every((s,i)=>txt(s.text,96)&&s.role===(i===1?'markedSku':'body'))||segments[1].text!==plan.code||
    segments.map(p=>p.text).join('')!==plan.localized)return null;
 const unit=boundUnit(plan.unit),units=allPageUnits.map(boundUnit);
 if(!unit||unit.text!==plan.source||unit.boxes.length!==2||units.some(u=>!u)||
    !unit.boxes.every(b=>contained(b.x,b.y-b.h*.22,plan.scope)&&contained(b.x+b.w,b.y+b.h,plan.scope))||
    units.filter(u=>u.text===unit.text).length!==1)return null;
 const intent={pageNumber:plan.pageNumber,pageCount:plan.pageCount,source:plan.source,localized:plan.localized,
  code:plan.code,markedPath:plan.markedPath,scope:plan.scope.slice(),placement:{x,y,size},unit,segments};
 return {source:source.slice(),sourceSha,version,renderMode,fractionalPreview,plan:intent,allPageUnits:units};
}

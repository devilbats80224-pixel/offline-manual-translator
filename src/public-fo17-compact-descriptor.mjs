// Exact Fo17 paired canonical marker and wire contract. Only the two native
// tail masks may be painted; complete bilingual primary readings stay intact.
import {readPublicPrimaryBodyReading,capturePublicPrimaryBodyReadingSet} from './public-technical-phrases.mjs';
import catalog from './public-reconstructed-body-catalog.json' with {type:'json'};
export const fo17CompactEdition='da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680';
export const fo17CompactText='鑽石研磨墊';
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const expected=freeze(structuredClone(catalog.find(g=>g.edition===fo17CompactEdition&&g.page===1)?.primaryGroups??[]));
const scopes=freeze([[264.2171969482422,259.2601,366.8520000000004,272.4601],[130.8804061035156,244.8001,233.6328061035156,258.0001]]);
const data=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const equal=(a,b)=>dense(a,b.length)&&b.every((v,i)=>data(a,String(i))===v);
function dense(a,n){return Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&data(a,'length')===n&&Reflect.ownKeys(a).length===n+1&&Array.from({length:n},(_,i)=>Object.hasOwn(a,i)&&data(a,String(i))!==undefined).every(Boolean);}
export const fo17CompactScopes=()=>scopes.map(s=>s.slice());
export const exactFo17CompactScopes=s=>dense(s,2)&&scopes.every((r,i)=>equal(data(s,String(i)),r));
export const fo17CompactProtectedBand=()=>[89,243.8,501.0832,273.4601]; // veto only, not a paint scope
export const fo17CompactRequestRows=()=>expected[0].rows.map(r=>({kind:'fo17-compact',rowIndex:r.index,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA}));
export function exactFo17CompactRequest(sourceSha,page){
 try{
  if(sourceSha!==fo17CompactEdition||data(page,'pageNumber')!==1||data(page,'displayRotation')!==0||!equal(data(page,'view'),[0,0,612,792])||expected.length!==1||expected[0].rows.length!==2)return false;
  const rows=data(page,'rows'),want=fo17CompactRequestRows();
  return dense(rows,2)&&want.every((r,i)=>{const x=data(rows,String(i));return x&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===4&&Object.keys(r).every(k=>data(x,k)===r[k]);});
 }catch{return false;}
}
export function exactFo17CompactReply(reply){
 try{
  const rows=data(reply,'canonicalRows'),points=data(reply,'measuredPoints'),proofs=data(reply,'proofs'),want=fo17CompactRequestRows();
  return data(reply,'fo17Compact')===true&&exactFo17CompactScopes(data(reply,'scopes'))&&dense(rows,2)&&want.every((r,i)=>{const x=data(rows,String(i));return x&&Reflect.ownKeys(x).length===3&&data(x,'index')===r.rowIndex&&data(x,'sourceSHA')===r.sourceSHA&&data(x,'targetSHA')===r.targetSHA;})&&dense(points,2)&&[0,1].every(i=>{const p=data(points,String(i));return Number.isFinite(p)&&p>=8&&p<=12;})&&dense(proofs,2)&&[0,1].every(i=>{const p=data(proofs,String(i));return data(p,'scale')===[1,1.5][i]&&['removed','written','finalDelta'].every(k=>{const ns=data(p,k);return dense(ns,2)&&[0,1].every(j=>{const n=data(ns,String(j));return Number.isSafeInteger(n)&&n>=20&&n<=2_000_000;});});})&&/^[0-9a-f]{64}$/u.test(data(reply,'sourceOmissionSHA')??'');
 }catch{return false;}
}
export function prepareFo17CompactMarkerPlan({edition,section,read}={}){
 try{
  if(edition!==fo17CompactEdition||section?.p!==1||section.view?.rotation!==0||!equal(section.view?.viewBox,[0,0,612,792])||typeof read!=='function'||expected.length!==1||expected[0].rows.length!==2)return null;
  const units=section.units,entries=expected[0].rows.map(r=>({r,unit:units[r.index]})),group='public-primary-'+edition+':1:0',markers=entries.map(e=>read(e.unit)),authentic=read===readPublicPrimaryBodyReading,lease=authentic?capturePublicPrimaryBodyReadingSet(entries.map((e,i)=>({unit:e.unit,reading:markers[i]}))):null;
  if(authentic&&!lease)return null;
  const current=()=>{try{return section.units===units&&(!authentic||lease.current())&&entries.every(({r,unit},i)=>{const m=markers[i];return !!unit&&units[r.index]===unit&&!unit.tr&&m&&(authentic||read(unit)===m)&&m.group===group&&m.primaryOnly===true&&m.sourceOnly===true&&m.paintAuthority===false&&m.ownerApproved===false&&m.literal===false&&m.sourceSHA===r.sourceSHA&&m.targetSHA===r.targetSHA&&m.text===r.target;});}catch{return false;}};
  return current()?Object.freeze({rows:freeze(fo17CompactRequestRows()),current,entries:Object.freeze(entries.map(e=>Object.freeze({unit:e.unit,target:e.r.target})))}):null;
 }catch{return null;}
}
// The following original row has actual native ink inside the protected
// band. Its generic full-row tile cannot erase that ink and preserve the
// exact paired Fo17 witness. Only retain its current reading as unplaced;
// this is not permission to alter the band, the neighbor, or any other row.
export async function prepareFo17ProtectedAdjacentReading({edition,section,unit,read}={}){
 try{
  const pair=prepareFo17CompactMarkerPlan({edition,section,read});
  if(!pair||section.units[24]!==unit||!unit||unit.orig!==unit.text||!Array.isArray(unit.boxes)||unit.boxes.length!==1)return null;
  const units=section.units,boxes=unit.boxes,b=boxes[0],source=unit.text,target=unit.tr,coords=[90,232.8601,267.1740000000001,13.50000000000001,false];
  const geometry=()=>[b.x,b.y,b.w,b.h,b.noOverlay===true];
  const current=()=>{try{return pair.current()&&section.units===units&&units[24]===unit&&unit.orig===source&&unit.text===source&&unit.tr===target&&unit.boxes===boxes&&boxes.length===1&&boxes[0]===b&&geometry().every((n,i)=>Object.is(n,coords[i]));}catch{return false;}};
  const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('');
  if(!current()||await digest(source)!=='4c80265cde9f094f314ae63d6e4055a2dc495e1ad805c3cb6fc02afeead371fe'||!current()||
     await digest(JSON.stringify([coords]))!=='8a1277352d2054ba86b665e6fac9ed73a12ff522076905c3e29b488b34d10911'||!current())return null;
  return Object.freeze({source,target,current});
 }catch{return null;}
}
export function fo17CompactProtectedPreview(before,after,viewport){
 try{
  if(!before||!after||before.width!==after.width||before.height!==after.height||typeof viewport?.convertToViewportPoint!=='function')return false;
  const project=q=>{const a=viewport.convertToViewportPoint(q[0],q[3]),b=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];};
  const [L,T,R,B]=project(fo17CompactProtectedBand()),masks=fo17CompactScopes().map(project),w=R-L,h=B-T;
  if(L<0||T<0||R>before.width||B>before.height||w<=0||h<=0||!Number.isSafeInteger(w*h*4))return false;
  const a=before.getContext('2d',{willReadFrequently:true}).getImageData(L,T,w,h).data,b=after.getContext('2d',{willReadFrequently:true}).getImageData(L,T,w,h).data;
  for(let y=T;y<B;y++)for(let x=L;x<R;x++){if(masks.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]))continue;const i=((y-T)*w+x-L)*4;for(let c=0;c<4;c++)if(a[i+c]!==b[i+c])return false;}
  return true;
 }catch{return false;}
}

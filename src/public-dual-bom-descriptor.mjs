// Public source-only canonical reading and visual authority are separate.
// The exact cell pair below is the sole approved compact visual reading;
// the complete reading remains available through the canonical marker.
import catalog from './public-reconstructed-body-catalog.json' with {type:'json'};
import {readPublicReconstructedPrimaryGroups} from './public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading,capturePublicPrimaryBodyReadingSet} from './public-technical-phrases.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
export const dualBomEdition='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39';
export const dualBomCompact='清潔研磨墊';
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const cells=freeze([
 {rowIndex:19,index:1079,scope:[419.760009765625,234.90010009765626,471.542409765625,248.10010009765625],box:{x:419.76,y:237.5401,w:51.78240000000008,h:12}},
 {rowIndex:22,index:1113,scope:[419.760009765625,220.4400018310547,471.542409765625,233.6400018310547],box:{x:419.76,y:223.08,w:51.78240000000008,h:12}}
]);
const expected=freeze(structuredClone(catalog.find(g=>g.edition===dualBomEdition&&g.page===1)?.primaryGroups??[]));
const equal=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every((v,i)=>Object.hasOwn(a,i)&&a[i]===v);
const sameBox=(a,b)=>a&&['x','y','w','h'].every(k=>a[k]===b[k]);
const groupName=i=>'public-primary-'+dualBomEdition+':1:'+i;
function sameGroup(g,i,exactOrdinal=true){
 const e=expected[i];
 return !!e&&g?.member===i&&g.group===groupName(i)&&Array.isArray(g.rows)&&g.rows.length===3&&e.rows.every((r,k)=>{
  const t=g.rows[k];return (!exactOrdinal||t?.index===r.index)&&t?.sourceSHA===r.sourceSHA&&t.targetSHA===r.targetSHA&&t.target===r.target&&t.literal===r.literal;
 });
}
export function dualBomCanonicalGroups(groups){
 return expected.length===2&&Array.isArray(groups)&&groups.length===2&&expected.every((_,i)=>sameGroup(groups[i],i));
}
function verifiedGroupShape(groups){
 if(expected.length!==2||!Array.isArray(groups)||groups.length!==2||!expected.every((_,i)=>sameGroup(groups[i],i,false)))return null;
 const rows=groups.flatMap(g=>g.rows);
 if(rows.some((r,i)=>!Number.isSafeInteger(r.index)||r.index<0||r.index>249||i&&r.index!==rows[i-1].index+1))return null;
 return rows;
}
function captureCurrentOwners(section,rows){
 const units=section?.units,owners=nativeItemOwnershipForPage(section);
 if(!owners||!Array.isArray(units)||owners.rows.length!==units.length)return null;
 const claims=[],used=new Set();
 for(const r of rows){
  const owner=owners.rows[r.index],unit=units[r.index];
  if(!unit||!owner||owner.role!=='native-extraction-source-items-only'||owner.sourceSHA!==r.sourceSHA||!owner.indices.length||
     owner.indices.some(n=>!Number.isSafeInteger(n)||used.has(n)))return null;
  for(const n of owner.indices)used.add(n);
  claims.push({index:r.index,unit,stamp:JSON.stringify(owner),indices:owner.indices});
 }
 // A raw member of one proven cell cannot be leased to any other row.
 if(owners.rows.some((o,i)=>o&&!rows.some(r=>r.index===i)&&o.indices.some(n=>used.has(n))))return null;
 let valid=true;
 const current=()=>{if(!valid)return false;try{const live=nativeItemOwnershipForPage(section);return valid=section.units===units&&!!live&&claims.every(c=>units[c.index]===c.unit&&JSON.stringify(live.rows[c.index])===c.stamp)&&
  !live.rows.some((o,i)=>o&&!rows.some(r=>r.index===i)&&o.indices.some(n=>used.has(n)));}catch{return valid=false;}};
 return current()?{claims,current}:null;
}
// A remapped native ordinal is never a caller-supplied authority. Only a
// genuine current reconstructed primary proof can mint this private plan;
// the original six exact row identities and disjoint raw owners still bind.
const canonicalPlans=new WeakMap();
export function prepareVerifiedDualBomCanonicalPlan(proof,{edition,section,sections}={}){
 try{
  if(edition!==dualBomEdition||section?.p!==1||sections?.length!==1||sections[0]!==section)return null;
  const groups=readPublicReconstructedPrimaryGroups(proof,{edition,section,sections}),rows=verifiedGroupShape(groups);if(!rows)return null;
  const owners=captureCurrentOwners(section,rows);if(!owners)return null;
  const ordinals=Object.freeze(rows.map(r=>r.index)),cellOrdinals=Object.freeze([ordinals[2],ordinals[5]]);
  let valid=true;const current=()=>{if(!valid)return false;try{return valid=readPublicReconstructedPrimaryGroups(proof,{edition,section,sections})===groups&&owners.current();}catch{return valid=false;}};
  if(!current())return null;
  const plan=Object.freeze({ordinals,cellOrdinals,current});
  canonicalPlans.set(plan,{current,cellOrdinals,rawOwners:[owners.claims[2].indices,owners.claims[5].indices]});
  return plan;
 }catch{return null;}
}
export function verifiedDualBomRawCellOwner(plan,cell,rawOrdinal){
 const p=canonicalPlans.get(plan);return !!p&&p.current()&&Number.isSafeInteger(cell)&&cell>=0&&cell<2&&Number.isSafeInteger(rawOrdinal)&&p.rawOwners[cell].includes(rawOrdinal);
}
// This only bounds transport shape before the worker independently reads
// the exact source and authenticates current row ordinals. No paint credit.
export function dualBomScopedRequestShape(sourceSha,p){
 return sourceSha===dualBomEdition&&p?.pageNumber===1&&p.displayRotation===0&&equal(p.view,[0,0,612,792])&&
  Array.isArray(p.rows)&&p.rows.length===2&&cells.every((cell,i)=>{
   const r=p.rows[i];return r?.kind==='public-bom'&&Number.isSafeInteger(r.rowIndex)&&r.rowIndex>=0&&r.rowIndex<=249&&
    (!i||r.rowIndex===p.rows[i-1].rowIndex+3)&&r.original==='ScrubPAD'&&r.localized===dualBomCompact&&
    r.current===dualBomCompact&&Array.isArray(r.boxes)&&r.boxes.length===1&&sameBox(r.boxes[0],cell.box);
  });
}
export function exactDualBomScopedRequest(sourceSha,p,plan=undefined){
 if(!dualBomScopedRequestShape(sourceSha,p))return false;
 // The old exact descriptor remains useful in source-free controls. The
 // actual worker always supplies its authentic current canonical plan.
 if(plan===undefined)return cells.every((c,i)=>p.rows[i].rowIndex===c.rowIndex);
 const q=canonicalPlans.get(plan);return !!q&&q.current()&&q.cellOrdinals.every((n,i)=>p.rows[i].rowIndex===n);
}
export const dualBomCellScopes=()=>cells.map(c=>c.scope.slice());
export const exactDualBomScopes=scopes=>Array.isArray(scopes)&&scopes.length===2&&cells.every((c,i)=>equal(scopes[i],c.scope));
export function dualBomSourceCells(){return cells.map(c=>({rowIndex:c.rowIndex,index:c.index,scope:c.scope.slice(),box:{...c.box}}));}
// The real main-side marker is a WeakMap token obtained only from the
// canonical exact source gate. Recheck every member, identity and source
// marker after each asynchronous worker wait and host composition.
export function prepareDualBomMarkerPlan({edition,section,read}={}){
 if(edition!==dualBomEdition||section?.p!==1||section.view?.rotation!==0||!equal(section.view?.viewBox,[0,0,612,792])||typeof read!=='function'||expected.length!==2)return null;
 try{
  const units=section.units,authentic=read===readPublicPrimaryBodyReading;
  const matches=(u,m,r,group)=>!!u&&!u.tr&&m?.group===group&&m.sourceSHA===r.sourceSHA&&m.targetSHA===r.targetSHA&&m.text===r.target&&m.literal===r.literal&&m.primaryOnly===true&&m.sourceOnly===true&&m.paintAuthority===false&&m.ownerApproved===false;
  const entries=[],markers=authentic?units.map(read):null;
  for(const [i,g] of expected.entries())for(const r of g.rows){
   const group=groupName(i);
   // Only the real private committed-marker reader may discover remapped
   // current rows. The prior exact static descriptor path stays unchanged.
   const indices=authentic?units.flatMap((u,n)=>matches(u,markers[n],r,group)?[n]:[]):[r.index];
   if(indices.length!==1)return null;
   const index=indices[0],unit=units[index],marker=authentic?markers[index]:read(unit);
   if(!matches(unit,marker,r,group)||entries.some(e=>e.index===index))return null;
   entries.push({unit,index,group,r,marker});
  }
  if(entries.some((e,i)=>i&&e.index!==entries[i-1].index+1))return null;
  const owners=authentic?captureCurrentOwners(section,entries.map(e=>({index:e.index,sourceSHA:e.r.sourceSHA}))):null;
  const lease=authentic?capturePublicPrimaryBodyReadingSet(entries.map(e=>({unit:e.unit,reading:e.marker}))):null;
  if(authentic&&(!owners||!lease))return null;
  let valid=true;const current=()=>{if(!valid)return false;try{return valid=section.units===units&&entries.every(e=>units[e.index]===e.unit&&matches(e.unit,e.marker,e.r,e.group)&&
    (authentic||read(e.unit)===e.marker))&&(!authentic||lease.current()&&owners.current());}catch{return valid=false;}};
  if(!current())return null;
  const cellIndices=[entries[2].index,entries[5].index],rows=cells.map((c,i)=>({rowIndex:cellIndices[i],kind:'public-bom',original:'ScrubPAD',localized:dualBomCompact,current:dualBomCompact,boxes:[{...c.box}]}));
  return Object.freeze({rows:freeze(rows),current,retained:Object.freeze(entries.filter(e=>!cellIndices.includes(e.index)).map(e=>e.unit))});
 }catch{return null;}
}

// Independently derived from all six canonical native member boxes plus
// the two exact descriptor masks, with a one-point protective margin.
// This is only an additional veto region, never an expanded paint scope.
export const dualBomProtectedBand=()=>[162.68,219.109978,472.542409765625,250.4201];
export function dualBomProtectedPreview(before,after,viewport,approvedDelta=null){
 try{
  if(!before||!after||before.width!==after.width||before.height!==after.height||typeof viewport?.convertToViewportPoint!=='function')return false;
  const project=q=>{
   const a=viewport.convertToViewportPoint(q[0],q[3]),b=viewport.convertToViewportPoint(q[2],q[1]);
   return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];
  };
  const [L,T,R,B]=project(dualBomProtectedBand()),masks=dualBomCellScopes().map(project);
  const w=R-L,h=B-T;
  if(L<0||T<0||R>before.width||B>before.height||w<=0||h<=0||!Number.isSafeInteger(w*h*4))return false;
  const a=before.getContext('2d',{willReadFrequently:true}).getImageData(L,T,w,h).data;
  const b=after.getContext('2d',{willReadFrequently:true}).getImageData(L,T,w,h).data;
  for(let y=T;y<B;y++)for(let x=L;x<R;x++){
   if(masks.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]))continue;
   const i=((y-T)*w+x-L)*4;
   if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3])continue;
   if(typeof approvedDelta!=='function'||approvedDelta(x,y,a.subarray(i,i+4),b.subarray(i,i+4))!==true)return false;
  }
  return true;
 }catch{return false;}
}

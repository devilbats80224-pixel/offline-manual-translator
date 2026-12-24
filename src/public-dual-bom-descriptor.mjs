// Public source-only canonical reading and visual authority are separate.
// The exact cell pair below is the sole approved compact visual reading;
// the complete reading remains available through the canonical marker.
import catalog from './public-reconstructed-body-catalog.json' with {type:'json'};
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
function sameGroup(g,i){
 const e=expected[i];
 return !!e&&g?.member===i&&g.group===groupName(i)&&Array.isArray(g.rows)&&g.rows.length===3&&e.rows.every((r,k)=>{
  const t=g.rows[k];return t?.index===r.index&&t.sourceSHA===r.sourceSHA&&t.targetSHA===r.targetSHA&&t.target===r.target&&t.literal===r.literal;
 });
}
export function dualBomCanonicalGroups(groups){
 return expected.length===2&&Array.isArray(groups)&&groups.length===2&&expected.every((_,i)=>sameGroup(groups[i],i));
}
export function exactDualBomScopedRequest(sourceSha,p){
 return sourceSha===dualBomEdition&&p?.pageNumber===1&&p.displayRotation===0&&equal(p.view,[0,0,612,792])&&
  Array.isArray(p.rows)&&p.rows.length===2&&cells.every((cell,i)=>{
   const r=p.rows[i];
   return r?.kind==='public-bom'&&r.rowIndex===cell.rowIndex&&r.original==='ScrubPAD'&&r.localized===dualBomCompact&&
    r.current===dualBomCompact&&Array.isArray(r.boxes)&&r.boxes.length===1&&sameBox(r.boxes[0],cell.box);
 });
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
  const units=section.units;
  const entries=expected.flatMap((g,i)=>g.rows.map(r=>({unit:units[r.index],index:r.index,group:groupName(i),r})));
  const matches=(e,m)=>!!e.unit&&!e.unit.tr&&units[e.index]===e.unit&&m?.group===e.group&&m.sourceSHA===e.r.sourceSHA&&
   m.targetSHA===e.r.targetSHA&&m.text===e.r.target&&m.literal===e.r.literal&&m.primaryOnly===true&&m.sourceOnly===true&&
   m.paintAuthority===false&&m.ownerApproved===false;
  const markers=entries.map(e=>read(e.unit));
  const current=()=>{try{return section.units===units&&entries.every((e,i)=>matches(e,markers[i])&&read(e.unit)===markers[i]);}catch{return false;}};
  if(!current())return null;
  const rows=cells.map(c=>({rowIndex:c.rowIndex,kind:'public-bom',original:'ScrubPAD',localized:dualBomCompact,current:dualBomCompact,boxes:[{...c.box}]}));
  return Object.freeze({rows:freeze(rows),current,retained:Object.freeze(entries.filter(e=>!cells.some(c=>c.rowIndex===e.index)).map(e=>e.unit))});
 }catch{return null;}
}

// Independently derived from all six canonical native member boxes plus
// the two exact descriptor masks, with a one-point protective margin.
// This is only an additional veto region, never an expanded paint scope.
export const dualBomProtectedBand=()=>[162.68,219.109978,472.542409765625,250.4201];
export function dualBomProtectedPreview(before,after,viewport){
 try{
  if(!before||!after||before.width!==after.width||before.height!==after.height||typeof viewport?.convertToViewportPoint!=='function')return false;
  const project=q=>{
   const a=viewport.convertToViewportPoint(q[0],q[3]),b=viewport.convertToViewportPoint(q[2],q[1]);
   return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];
  };
  const [L,T,R,B]=project(dualBomProtectedBand()),masks=dualBomCellScopes().map(project);
  const w=R-L,h=B-T;
  if(L<0||T<0||R>before.width||B>before.height||w<=0||h<=0||w*h>300000)return false;
  const a=before.getContext('2d',{willReadFrequently:true}).getImageData(L,T,w,h).data;
  const b=after.getContext('2d',{willReadFrequently:true}).getImageData(L,T,w,h).data;
  for(let y=T;y<B;y++)for(let x=L;x<R;x++){
   if(masks.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]))continue;
   const i=((y-T)*w+x-L)*4;
   for(let c=0;c<4;c++)if(a[i+c]!==b[i+c])return false;
  }
  return true;
 }catch{return false;}
}

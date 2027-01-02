import {currentOrdinaryVisualOperatorScene} from './adaptive-preview-source-session.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {captureOrdinarySourceLinkScopes} from './passive-preview-link-scope.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
const opts=Object.freeze({fillGeometry:true,records:true,retainOrthogonalVectorText:true,retainShearedForeignText:true}),cache=new WeakMap();
const same=(a,b)=>a?.length===b?.length&&a.every((v,i)=>Object.is(v,b[i]));
const upright=r=>{const t=r?.transform;return Array.isArray(t)&&t.length===6&&t.every(Number.isFinite)&&t[0]>0&&t[3]>0&&Math.abs(t[1])<=1e-6&&Math.abs(t[2])<=1e-6;};
const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
// Genuine ordinary scene only. Every source coordinate and vector/raster
// inventory is calculated once, then filtering the actually selected raw
// upright owners gives the same independent foreign geometry. If the full
// source cannot be measured (or an orthogonal selection changes a vector's
// retention role), keep the original exact selected calculation.
export function readOrdinarySourceSceneGeometry(shared,selected,view,OPS){
 try{
  const {page,list,raw,annotations}=shared;if(!(selected instanceof Set)||!Array.isArray(view)||!currentOrdinaryVisualOperatorScene(shared,{page,list})||!same(view,shared.view.viewBox))return null;
  if([...selected].some(i=>{const t=raw.items[i]?.transform;return Array.isArray(t)&&t[0]>0&&t[3]>0&&Math.abs(t[1])<=1e-6&&Math.abs(t[2])>1e-6;}))return null;
  let prior=cache.get(shared);
  if(!prior){const all=atomicSourceProtectedGeometry(raw,new Set(),list,view,OPS,opts),paints=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>paints.push(r)}),inventory=sourceGraphicInventory(list,OPS,raster,paints,annotations.length),links=captureOrdinarySourceLinkScopes(annotations,view,raw.items);
   if(!links?.current()||!currentOrdinaryVisualOperatorScene(shared,{page,list}))return null;
   prior={OPS,view:view.slice(),all:all?freeze(all):null,raster:freeze(raster),inventory:freeze(inventory),links};cache.set(shared,prior);
  }
  if(prior.OPS!==OPS||!same(prior.view,view)||!prior.links.current())return null;
  const native=prior.all&&[...selected].every(i=>Number.isSafeInteger(i)&&upright(raw.items[i]))?prior.all.filter(r=>r.kind!=='native'||!selected.has(r.index)):atomicSourceProtectedGeometry(raw,selected,list,view,OPS,opts);
  return native?Object.freeze({native,raster:prior.raster,inventory:prior.inventory,links:prior.links,current:()=>!!currentOrdinaryVisualOperatorScene(shared,{page,list})&&prior.links.current(),sourceOnly:true}):null;
 }catch{return null;}
}

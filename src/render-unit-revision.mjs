// Live PDF unit mutation generation, not a persisted memory record.
const unitRevisions=new WeakMap();
export function noteRenderUnitChange(unit){
 if(unitRevisions.has(unit))unitRevisions.set(unit,unitRevisions.get(unit)+1);
}
export const renderUnitRevision=u=>{if(!unitRevisions.has(u))unitRevisions.set(u,0);return unitRevisions.get(u);};

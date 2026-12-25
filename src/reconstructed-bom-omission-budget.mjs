// Exact, source-bound exception to the raw-atom count budget only.
// This is NOT a translation, placement, or owner grant. The caller must
// independently reopen and compare the exhaustive original/probe/omitted
// native transcripts and retain all existing raster and fit gates.
const sourceSha='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39';
const streamSha='90a6d8ffc041ff44fc982b9f7bd03de23da5ee600e4d41b4b1f8a5f6aec07a80';
const atomSha='3304fcd1d069dd432abefac7f9e463e72cfc9163512cf139491c92167b98fa44';
const scopes=Object.freeze([
 Object.freeze([419.760009765625,234.90010009765626,471.542409765625,248.10010009765625]),
 Object.freeze([419.760009765625,220.4400018310547,471.542409765625,233.6400018310547])
]);
const ordinals=Object.freeze([298,304]),indices=Object.freeze([1079,1113]);
const equal=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every((v,i)=>Object.hasOwn(a,i)&&a[i]===v);
export function admitsExactDualBomBudget({edition,decodedSha,pageNumber,rotation,slotCount,targets,atomHashes}={}){
 return edition===sourceSha&&decodedSha===streamSha&&pageNumber===1&&rotation===0&&slotCount===332&&
  Array.isArray(targets)&&targets.length===2&&scopes.every((scope,i)=>Object.hasOwn(targets,i)&&targets[i]?.original==='ScrubPAD'&&equal(targets[i].scope,scope))&&
  equal(atomHashes,[atomSha,atomSha]);
}
export function exactDualBomSelection({selected,operatorIndices,renderedCount}={}){
 return renderedCount===332&&equal(selected,ordinals)&&equal(operatorIndices,indices);
}

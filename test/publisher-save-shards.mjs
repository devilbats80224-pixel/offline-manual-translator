// Required, disjoint, document-level lanes. Each runs ordinary Save and
// independent reopen against the same immutable package.
const plan=Object.freeze({
 core:Object.freeze(['dps','xgen','exelan','wxp-buffer','wxp-wxz']),
 lam9400:Object.freeze(['lam9400']),
 vat:Object.freeze(['lam9600vat']),
});
export function publisherDocumentsForShard(documents,shard){
 const declared=Object.values(plan).flat();
 const ids=documents.map(d=>d[0]);
 if(ids.length!==7||new Set(ids).size!==7||declared.length!==7||new Set(declared).size!==7||
    declared.some(id=>!ids.includes(id))||documents.reduce((sum,d)=>sum+d[5].length,0)!==12)
  throw Error('publisher shards do not cover all seven documents and all 12 targets exactly once');
 if(shard===undefined)return documents;
 if(!Object.hasOwn(plan,shard))throw Error('unknown required publisher shard');
 return documents.filter(d=>plan[shard].includes(d[0]));
}

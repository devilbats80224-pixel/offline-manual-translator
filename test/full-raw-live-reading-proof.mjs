// The visible provisional whole-group reading does not prove that its
// original member owners are still held. Independently verify the exact
// expected main BODY slots, preserving any independently translated member.
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
export function verifyExpectedFullRawMainOwners({observation,expectedOwners,expectedBodyCount}={}){
 try{
  if(!(expectedOwners instanceof Map)||!expectedOwners.size||!Number.isSafeInteger(expectedBodyCount)||expectedBodyCount<1||observation?.bodySourceCount!==expectedBodyCount||observation?.bodyTargetCount!==expectedBodyCount||!Array.isArray(observation.owners)||observation.owners.length!==expectedOwners.size)return false;
  const seen=new Set();
  for(const row of observation.owners){
   if(!row||!Number.isSafeInteger(row.ordinal)||row.ordinal<0||row.ordinal>=expectedBodyCount||seen.has(row.ordinal))return false;
   const source=expectedOwners.get(row.ordinal);if(!hex(source)||row.sourceSHA!==source||row.targetSHA!==source||row.unchanged!==true||row.han!==false||Object.hasOwn(row,'rawUnresolved')&&row.rawUnresolved!==true)return false;
   seen.add(row.ordinal);
  }
  return seen.size===expectedOwners.size&&[...expectedOwners.keys()].every(i=>seen.has(i));
 }catch{return false;}
}

// Canonical role acceptance requires the actual rendered logical source
// and target hashes, exact original full raw identity, exact whole owner
// membership and absence of the previous contradictory raw-model reading.
export function verifyExpectedCanonicalRawGroups({canonicalRows,rawRows,expected}={}){
 try{
  if(!(expected instanceof Map)||!expected.size||!Array.isArray(canonicalRows)||!Array.isArray(rawRows))return false;
  const selectedOwners=new Set([...expected.values()].flatMap(x=>x.ordinals)),seen=new Set(),bad=new Set([...expected.values()].map(x=>x.badTargetSHA));
  if(rawRows.some(r=>!r||expected.has(r.sourceSHA)||bad.has(r.targetSHA)))return false;
  for(const r of canonicalRows){
   if(!r||!hex(r.rawSourceSHA)||!Array.isArray(r.ordinals))return false;
   const want=expected.get(r.rawSourceSHA);
   if(!want){if(r.ordinals.some(i=>selectedOwners.has(i)))return false;continue;}
   if(seen.has(r.rawSourceSHA)||r.role!==want.role||r.logicalSourceSHA!==want.logicalSourceSHA||r.targetSHA!==want.targetSHA||
      r.displaySourceSHA!==want.logicalSourceSHA||r.displayTargetSHA!==want.targetSHA||r.sourceOnly!==true||r.paintAuthority!==false||r.automaticStore!==false||
      r.provisional!==true||r.ordinals.length!==want.ordinals.length||r.ordinals.some((n,i)=>n!==want.ordinals[i]))return false;
   seen.add(r.rawSourceSHA);
  }
  return seen.size===expected.size&&[...expected.keys()].every(k=>seen.has(k));
 }catch{return false;}
}

// Pending source-only card is not a completed body. Bind all original
// member source digests, independently of the displayed canonical target.
export function verifyExpectedPendingCanonicalOwners({canonicalRows,rawRows=[],expected,expectedOwners}={}){
 try{
  if(!verifyExpectedCanonicalRawGroups({canonicalRows,rawRows,expected})||!(expectedOwners instanceof Map))return false;
  const seen=new Set();
  for(const r of canonicalRows){
   if(!expected.has(r.rawSourceSHA))continue;
   if(!Array.isArray(r.memberSourceSHAs)||r.memberSourceSHAs.length!==r.ordinals.length)return false;
   for(const [i,n] of r.ordinals.entries()){
    if(seen.has(n)||!hex(expectedOwners.get(n))||r.memberSourceSHAs[i]!==expectedOwners.get(n))return false;
    seen.add(n);
   }
  }
  return seen.size===expectedOwners.size&&[...expectedOwners.keys()].every(n=>seen.has(n));
 }catch{return false;}
}

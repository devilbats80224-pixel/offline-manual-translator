// Historical font bytes and approved semantic targets have separate
// lifetimes. Old glyph provenance remains immutable; only exact current
// source+target intersection can lease the historical subset.
const historicalScope='1150b960909b5af058aeb42f609780e43cc88a3a8d5d81fef748435f792283e5';
const historicalRegistry='966244393039ccd1e4c769a9598461be73dc4b5def7f938f01aff7bb5d555955';
const isHash=v=>typeof v==='string'&&/^[0-9a-f]{64}$/u.test(v);
const ownKey=r=>JSON.stringify([r.edition,r.page,r.members,r.sourceSHA]);
const targetKey=r=>JSON.stringify([r.edition,r.page,r.members,r.sourceSHA,r.targetSHA]);
const freezeRecord=r=>Object.freeze({edition:r.edition,page:r.page,members:Object.freeze(r.members.slice()),sourceSHA:r.sourceSHA,targetSHA:r.targetSHA});
function recordValid(r){return r&&isHash(r.edition)&&Number.isSafeInteger(r.page)&&r.page>0&&Array.isArray(r.members)&&r.members.length>1&&r.members.length<=64&&r.members.every((i,j)=>Number.isSafeInteger(i)&&i>=0&&(!j||i>r.members[j-1]))&&isHash(r.sourceSHA)&&isHash(r.targetSHA);}
export function resolveReviewedSerifScope(manifest,registry,hash){
 try{
  if(typeof hash!=='function'||manifest?.schema!=='reviewed-native-serif-v1'||manifest.registrySHA!==historicalRegistry||manifest.scopeSHA!==historicalScope||!Array.isArray(manifest.records)||manifest.records.length!==42||manifest.records.some(r=>!recordValid(r))||hash(JSON.stringify(manifest.records))!==historicalScope||new Set(manifest.records.map(ownKey)).size!==manifest.records.length||!Array.isArray(registry?.pages))return null;
  const current=new Map();
  for(const p of registry.pages){if(!Array.isArray(p.groups))return null;for(const g of p.groups){if(!Array.isArray(g.rows))return null;if(g.rows.length<2)continue;
   const r={edition:p.edition,page:p.page,members:g.rows.map(row=>row.index),sourceSHA:g.sourceSHA,targetSHA:g.targetSHA};
   if(!recordValid(r)||typeof g.target!=='string'||!g.target||hash(g.target)!==r.targetSHA||current.has(ownKey(r)))return null;current.set(ownKey(r),freezeRecord(r));
  }}
  const active=[],retired=[],historical=new Set();
  for(const record of manifest.records){const now=current.get(ownKey(record));if(!now)return null;historical.add(ownKey(record));if(targetKey(now)===targetKey(record))active.push(now);else retired.push(Object.freeze({previous:freezeRecord(record),current:now,reason:'target-changed'}));}
  const unreviewed=[...current.entries()].filter(([k])=>!historical.has(k)).map(([,v])=>v);
  return Object.freeze({historicalScope,active:Object.freeze(active),retired:Object.freeze(retired),unreviewed:Object.freeze(unreviewed),activeScopeSHA:hash(JSON.stringify(active)),sourceOnly:true,paintAuthority:false});
 }catch{return null;}
}
export function reviewedSerifCurrentTargetRoute(scope,record){
 if(!scope||!recordValid(record))return null;const k=targetKey(record);
 if(scope.active.some(r=>targetKey(r)===k))return 'reviewed-subset';
 if(scope.retired.some(r=>targetKey(r.current)===k)||scope.unreviewed.some(r=>targetKey(r)===k))return 'generic-authored-rendering-required';
 return null;
}

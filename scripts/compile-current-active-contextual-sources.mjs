// Source-only active projection. Historical reviewed rows are *not* new
// approval; only a unique effective positive source binding can enter either
// bundled contextual lookup. Retired automatic keys contain hashes only.
import {readFile,writeFile} from 'node:fs/promises';
import {hasCurrentApprovedAssociationBinding,acceptedReviewedContextualSeedsForPage} from '../src/reviewed-accepted-page-associations.mjs';
import {createHash} from 'node:crypto';
import {currentReviewedPublicSeedBinding} from '../src/reviewed-public-contextual-seed.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export function compileCurrentActiveContextualSources(seed,backfill,priorRetired=[]){
 const seedRows=seed.rows.filter(r=>{
  if(!hasCurrentApprovedAssociationBinding({edition:r.edition,page:r.page,kind:'body',sourceSHA:r.unitSha,targetSHA:r.targetSha}))return false;
  const current=currentReviewedPublicSeedBinding(r);
  // An identical canonical owner/page/context proof already comes from the
  // shared approved source pack. Keep distinct current physical evidence,
  // not a second copy of the exact same semantic/geometry seed.
  return !acceptedReviewedContextualSeedsForPage(current.edition,current.page).some(x=>x.unitSha===current.unitSha&&x.targetSha===current.targetSha&&x.pageSha===current.pageSha&&x.reviewSha===current.reviewSha);
 });
 const active=[],retired=new Map(priorRetired.map(r=>[r.key+':'+r.targetSHA,r]));
 for(const r of backfill.rows){
  if(hasCurrentApprovedAssociationBinding({edition:r.edition,page:r.page,kind:'body',sourceSHA:r.sourceSHA,targetSHA:r.targetSHA}))active.push(r);
  else{if(H(r.translation)!==r.targetSHA)throw Error('historical contextual target fingerprint mismatch');retired.set(r.key+':'+r.targetSHA,{key:r.key,targetSHA:r.targetSHA});}
 }
 return {seed:{...seed,rows:seedRows},backfill:{...backfill,rows:active},retired:{schema:'retired-bundled-contextual-memory-keys-v1',rows:[...retired.values()]}};
}
if(process.argv[2]==='--install'){
 const [seedPath,backfillPath,retiredPath]=['src/reviewed-public-contextual-seed.json','src/verified-contextual-backfill.json','src/retired-bundled-contextual-memory-keys.json'];
 const read=async p=>JSON.parse(await readFile(p,'utf8'));
 const seed=await read(seedPath),backfill=await read(backfillPath);let prior=[];try{prior=(await read(retiredPath)).rows;}catch(e){if(e.code!=='ENOENT')throw e;}
 const out=compileCurrentActiveContextualSources(seed,backfill,prior);
 for(const [path,data] of [[seedPath,out.seed],[backfillPath,out.backfill],[retiredPath,out.retired]])await writeFile(path,JSON.stringify(data,null,2)+'\n');
 console.log({seed:out.seed.rows.length,backfill:out.backfill.rows.length,retired:out.retired.rows.length});
}

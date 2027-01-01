import test from 'node:test';
import assert from 'node:assert/strict';
import {readOrdinaryReviewedRetainedGroupClaims} from '../src/ordinary-reviewed-retained-group.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const examples=[['asml-cornell-stepper-training',1,[[4,5]]],['foamtec-14',4,[[6,7]]],['foamtec-14',5,[[8,9]]],['foamtec-16',5,[[14,15]]],['rit-asml',3,[[10,11],[19,20]]]];
test('actual independently verified archived whole readings are reusable only on exact current full source roster and scoped targets',()=>{
 for(const [id,page,groups] of examples){
  const p=packs.find(x=>x.id===id),archive=readRetainedSearchablePage(p,page),lines=archive.body.lines.slice(),body={lines,result:archive.body.result.slice(),unresolved:lines.map(()=>false)},section={p:page,units:lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},terms=parseGlossary(glossarySeed);
  for(const ids of groups)for(const n of ids){body.result[n]=lines[n];body.unresolved[n]=true;}
  let override=false;const args={doc,section,body,terms,current:()=>true,blockedGroup:u=>override&&u===section.units[groups[0][0]]};
  for(const ids of groups){
   const row=archive.rows.find(r=>r.memberOrdinals.join()===ids.join()),scope={edition:p.rawSHA,page,kind:'body-group'},accepted=readAcceptedPageAssociation({...scope,source:row.source}),positive=readPositiveApprovedSense(row.source,scope);
   const g=readOrdinaryReviewedRetainedGroupClaims(args).find(x=>x.ordinals.join()===ids.join());assert.ok(g?.current(),id+':'+ids);assert.equal(g.targetLines[0],row.translation);assert.equal(accepted.translation,row.translation);assert.equal(positive.translation,row.translation);assert.equal(g.automaticStore,false);assert.equal(g.paintAuthority,false);assert.equal(g.saveAuthority,false);assert.equal(g.requiredWholeReading,true);
   assert.ok(!readOrdinaryReviewedRetainedGroupClaims({...args,installedGroups:[{ordinals:[ids[0]]}]}).some(x=>x.ordinals.join()===ids.join()));
   const before=body.result[ids[0]];body.result[ids[0]]='使用者新的譯文';assert.equal(g.current(),false);body.result[ids[0]]=before;
  }
  const current=readOrdinaryReviewedRetainedGroupClaims(args).find(x=>x.ordinals.join()===groups[0].join());override=true;assert.equal(current.current(),false);assert.ok(!readOrdinaryReviewedRetainedGroupClaims(args).some(x=>x.ordinals.join()===groups[0].join()));override=false;
  const foreign=lines.findIndex((_,i)=>!groups.flat().includes(i)),u=section.units[foreign];u.orig=u.text=lines[foreign]='Changed source roster elsewhere';assert.ok(!readOrdinaryReviewedRetainedGroupClaims(args).some(x=>groups.some(ids=>ids.join()===x.ordinals.join())));
  assert.deepEqual(readOrdinaryReviewedRetainedGroupClaims({...args,doc:{...doc,fileDigest:'0'.repeat(64)}}),[]);
 }
});

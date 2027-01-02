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
test('exact separately mounted current archive members may spell the complete approved reading verbatim, never unrelated adjacent text',()=>{
 const cases=[['asml-cornell-stepper-training',6,[5,6]],['foamtec-18',5,[14,15,16]],['uic-kla-p7',5,[6,7,8]],['yale-kla-p7',4,[16,17]],['rit-asml',6,[16,17]],['rit-asml',8,[10,11]]];
 for(const [id,page,ids] of cases){
  const p=packs.find(x=>x.id===id),a=readRetainedSearchablePage(p,page),lines=a.body.lines.slice(),body={lines,result:a.body.result.slice(),unresolved:lines.map(()=>false)},section={p:page,units:lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},terms=parseGlossary(glossarySeed),parts=ids.map(i=>a.rows.find(r=>r.rowId===i));
  assert.ok(parts.every((r,i)=>r.memberOrdinals.join()===String(ids[i])&&r.source===lines[ids[i]]));
  const scope={edition:p.rawSHA,page,kind:'body-group'},source=ids.map(i=>lines[i]).join(' '),approved=readAcceptedPageAssociation({...scope,source}),positive=readPositiveApprovedSense(source,scope);
  assert.ok(['',' '].some(sep=>parts.map(r=>r.translation).join(sep)===approved.translation));assert.equal(positive.scope,'exact-source-origin');assert.equal(positive.targetSHA,approved.targetSHA);
  for(const i of ids){body.result[i]=lines[i];body.unresolved[i]=true;}
  let blocked=false;const args={doc,section,body,terms,current:()=>true,blockedGroup:u=>blocked&&u===section.units[ids[0]]},find=()=>readOrdinaryReviewedRetainedGroupClaims(args).find(g=>g.ordinals.join()===ids.join()),g=find();
  assert.ok(g?.current(),id+':'+page);assert.equal(g.targetLines[0],approved.translation);assert.equal(g.automaticStore,false);assert.equal(g.paintAuthority,false);assert.equal(g.saveAuthority,false);assert.equal(g.requiredWholeReading,true);
  assert.ok(!readOrdinaryReviewedRetainedGroupClaims({...args,installedGroups:[{ordinals:[ids.at(-1)]}]}).some(x=>x.ordinals.join()===ids.join()));blocked=true;assert.equal(g.current(),false);assert.equal(find(),undefined);blocked=false;
  const part=section.units[ids.at(-1)];part.orig=part.text=lines[ids.at(-1)]='Foreign source';assert.equal(find(),undefined);
 }
});
test('actual Fo20 missing English caption continuation is not a complete reading merely because legacy fragment checks pass',()=>{
 const p=packs.find(x=>x.id==='foamtec-20'),page=5,a=readRetainedSearchablePage(p,page),lines=a.body.lines.slice(),body={lines,result:a.body.result.slice()},section={p:page,units:lines.map(orig=>({orig,text:orig}))},doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1})},terms=parseGlossary(glossarySeed);
 body.result[12]='圖 10：360 Grit 鑽石';body.result[13]=lines[13];assert.equal(body.result[13],'ScrubPAD cleaning back of ESC');
 const args={doc,section,body,terms,current:()=>true},group=readOrdinaryReviewedRetainedGroupClaims(args).find(g=>g.ordinals.join()==='12,13');
 assert.ok(group?.current());assert.equal(group.requiredWholeReading,true);assert.equal(group.targetLines[0],'圖 10：360 Grit 鑽石 ScrubPAD 研磨墊清潔 ESC 背面。');assert.equal(group.automaticStore,false);
 body.result[13]='使用者另行修正';assert.equal(group.current(),false);
});

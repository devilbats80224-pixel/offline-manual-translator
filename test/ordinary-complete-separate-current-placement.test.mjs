import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {bindNativeItemOwnershipDocument,recordNativeItemOwnership} from '../src/native-item-ownership.mjs';
import {readOrdinaryReviewedRetainedGroupClaims,readApprovedWholeCorrectionSeparateTargets} from '../src/ordinary-reviewed-retained-group.mjs';
import {currentOrdinaryCompleteSupplementGroups} from '../src/ordinary-complete-supplement-source.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
test('correct independently archived member readings keep their exact whole physical owner eligible when no layout is yet proved',()=>{
 for(const [id,page,ids] of [['foamtec-18',5,[14,15,16]],['foamtec-35',1,[24,25]]]){
  const p=packs.find(x=>x.id===id),archive=readRetainedSearchablePage(p,page),section=structuredClone(archive.effectiveSourceVariant??p.nativeSkeleton[page-1]),sections=Array.from({length:p.pages},(_,i)=>i+1===page?section:{p:i+1}),doc={fileDigest:p.rawSHA,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,p.rawSHA)},items=[],bindings=new Map(),terms=parseGlossary(glossarySeed),body={...archive.body,lines:archive.body.lines.slice(),result:archive.body.result.slice(),unresolved:archive.body.lines.map(()=>false)},args={doc,section,body,terms,current:()=>true};
  assert.deepEqual(section.units.map(u=>u.orig),body.lines);
  for(const [i,u] of section.units.entries())u.tr=body.result[i];
  const claim=readOrdinaryReviewedRetainedGroupClaims(args).find(g=>g.ordinals.join()===ids.join());assert.ok(claim?.current(),id);assert.equal(claim.requiredWholeReading,true);assert.equal(claim.paintAuthority,false);assert.deepEqual(readApprovedWholeCorrectionSeparateTargets(claim),ids.map(i=>body.result[i]));
  assert.equal(currentOrdinaryCompleteSupplementGroups(args).length,0,'source-only catalogue cannot grant native owner');
  for(const i of ids)for(const b of section.units[i].boxes){bindings.set(b,[items.length]);items.push({str:b.text,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns[0].fontName});}
  recordNativeItemOwnership({items},section,bindings);
  const group=currentOrdinaryCompleteSupplementGroups(args).find(g=>g.ordinals.join()===ids.join());assert.ok(group?.current(),id);assert.equal(group.localVisualOnly,true);assert.equal(group.requiredWholeReading,true);
  assert.equal(currentOrdinaryCompleteSupplementGroups({...args,blocked:u=>u===section.units[ids[1]]}).some(g=>g.ordinals.join()===ids.join()),false);
  assert.equal(readOrdinaryReviewedRetainedGroupClaims({...args,doc:{...doc,fileDigest:'f'.repeat(64)}}).length,0);
  body.result[ids[1]]+='錯誤';assert.equal(group.current(),false);
 }
});

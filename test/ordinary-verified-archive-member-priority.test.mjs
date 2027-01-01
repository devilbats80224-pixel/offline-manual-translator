import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {bindNativeItemOwnershipDocument,recordNativeItemOwnership} from '../src/native-item-ownership.mjs';
import {prepareApprovedWholeNativeCorrectionMembers} from '../src/ordinary-reviewed-retained-group.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
test('current exact archived whole UI/caption and damaged procedure source reuses its independently verified member vector before inference',()=>{
 for(const [id,page,groups] of [['amat-p5000-rit-teos',5,[[12,13],[18,19]]],['foamtec-18',5,[[14,15,16]]],['foamtec-20',5,[[12,13]]],['yale-kla-p7',4,[[16,17]]]]){
  const p=packs.find(x=>x.id===id),archive=readRetainedSearchablePage(p,page),s=structuredClone(archive.effectiveSourceVariant??p.nativeSkeleton[page-1]),sections=Array.from({length:p.pages},(_,i)=>i+1===page?s:{p:i+1}),doc={fileDigest:p.rawSHA,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,p.rawSHA)},items=[],bindings=new Map(),terms=parseGlossary(glossarySeed),args={doc,section:s,terms,current:()=>true};
  assert.deepEqual(s.units.map(u=>u.orig),archive.body.lines);
  assert.equal(prepareApprovedWholeNativeCorrectionMembers(args).size,0,'copied source graph is not a private raw-owner proof');
  // Controlled private raw owner fixture from retained original geometry.
  // Production separately extracts original source; no PDF rerender here.
  for(const i of groups.flat())for(const b of s.units[i].boxes){bindings.set(b,[items.length]);items.push({str:b.text,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns[0].fontName});}
  recordNativeItemOwnership({items},s,bindings);const out=prepareApprovedWholeNativeCorrectionMembers(args);
  for(const ids of groups){
   const source=ids.map(i=>s.units[i].orig).join(' '),approved=readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body-group',source}),targets=ids.map(i=>archive.rows.find(r=>r.rowId===i).translation),proofs=ids.map(i=>out.get(s.units[i]));
   assert.ok(proofs.every(r=>r?.current()&&r.sourceOnly&&!r.automaticStore&&!r.paintAuthority&&!r.saveAuthority),id+':'+ids);assert.deepEqual(proofs.map(r=>r.text),targets);assert.ok(['',' '].some(sep=>targets.join(sep)===approved.translation));assert.ok(proofs.every(r=>r.wholeSource===source&&r.wholeTarget===approved.translation));
   assert.ok(!prepareApprovedWholeNativeCorrectionMembers({...args,archiveBlocked:u=>u===s.units[ids[0]]}).has(s.units[ids.at(-1)]));
   assert.equal(prepareApprovedWholeNativeCorrectionMembers({...args,doc:{...doc,fileDigest:'f'.repeat(64)}}).size,0);
   if(id==='amat-p5000-rit-teos'&&ids[0]===18)assert.match(proofs[1].text,/選擇 Manual（手動）/u);
  }
  const first=groups[0][0],last=groups[0].at(-1),selected=out.get(s.units[first]);s.units[last].orig=s.units[last].text='Changed source';assert.equal(selected.current(),false);
 }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {glossarySeed,parseGlossary,renderText} from '../src/core.mjs';

const terms=parseGlossary(glossarySeed);
const inlet='Fig 84: Inlet wiping areas throughout Top-to-Down & Back-to-Front manner, with focus on cleaning the plasma ignition head. Employ a rotating motion of the swab';
const outlet='Fig 85: Outlet wiping areas throughout Top-to-Down & Back-to-Front manner.';
const top='From the top of the RPS unit. Utilize lightly dampened HT9874 Flexible Tips Swab w/DI Water and begin to wipe throughout RPS unit top inlet in a Top- to-Down and focusing on cleaning the plasma ignition head at the bottom of the tube. Employ a rotating motion of the swab head while doing so.';
const bottom='From the bottom of the RPS unit. Utilize lightly dampened HT9874 Flexible Tips Swab w/DI Water and begin to wipe throughout RPS unit Outlet in a Top-to-bottom, employ a rotating motion of the swab head while doing so.';
const generic='擦拭氣口各處，從上往下、由後向前擦拭，並另外核對圖說和作業步驟。';

test('real-shape upstream polarity gates automatic RPS caption role, but still allows Chinese review',async()=>{
 for(const [caption,anchor] of [[inlet,top],[outlet,bottom]]){
  const base=await renderText(caption,terms,()=>{throw Error('positive needs no inference');},{nativePageLines:[anchor,caption]});
  assert.match(base.text,/由上往下、由後往前擦拭[進出]氣口/u);assert.equal(base.review,false);
  const negatives=[anchor.replace('wipe throughout','do not wipe throughout'),anchor.replace(/employ a rotating motion/iu,'do not employ a rotating motion')];
  for(const neg of negatives){
   let calls=0;const draft=await renderText(caption,terms,async()=>{calls++;return generic;},{nativePageLines:[neg,caption]});
   assert.ok(calls>0,'ordinary Chinese fallback remains reachable');
   assert.equal(draft.review,true);
   assert.equal(draft.issue,'source-context-conflict');
   assert.match(draft.text,/擦拭/u);assert.equal(draft.untranslated,false);assert.notEqual(draft.verifiedProcedure,true);
  }
 }
});

test('a contradictory second side or side-word in the same source paragraph has no automatic role',async()=>{
 for(const context of [[top,bottom,inlet],[top+' Next wipe throughout RPS unit Outlet.',inlet]]){
  let calls=0;const a=await renderText(inlet,terms,async()=>{calls++;return generic;},{nativePageLines:context});
  assert.ok(calls>0);assert.equal(a.review,true);assert.equal(a.issue,'source-context-conflict');
 }
});

test('offline contradiction remains a Chinese review draft, but deliberate abort is not swallowed',async()=>{
 const context={nativePageLines:[top.replace('wipe throughout','do not wipe throughout'),inlet]};
 const draft=await renderText(inlet,terms,async()=>{throw Error('engine unavailable');},context);
 assert.equal(draft.review,true);assert.equal(draft.untranslated,false);
 assert.match(draft.text,/擦拭進氣口/u);
 await assert.rejects(()=>renderText(inlet,terms,async()=>{throw new DOMException('aborted','AbortError');},context),{name:'AbortError'});
});

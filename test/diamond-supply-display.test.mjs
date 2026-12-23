import test from 'node:test';
import assert from 'node:assert/strict';
import * as supply from '../src/supply-labels.mjs';
const {readSupplyLabel,compactPdfHeading,preferredVerifiedDiamondRow=()=>null}=supply;
const pad='• (2) HT4536D-10-1 360 Grit Diamond ScrubPAD';
const belt='● (1) HT4536DW-1 360 Grit Diamond ScrubBELT®';
test('use the vetted Chinese name visibly in the original supply row, keeping its amount and unchanged SKU',()=>{
 assert.equal(compactPdfHeading(pad,'• (2) HT4536D-10-1 Diamond ScrubPAD 360 號鑽石研磨墊'),'• (2) HT4536D-10-1 360 Grit 鑽石研磨墊');
 assert.equal(preferredVerifiedDiamondRow(pad,readSupplyLabel(pad)),'• (2) HT4536D-10-1 360 Grit 鑽石研磨墊');
 assert.equal(preferredVerifiedDiamondRow(belt,readSupplyLabel(belt)),'● (1) HT4536DW-1 360 Grit 鑽石研磨帶（ScrubBELT®）');
});
test('never compact a mixed line, change pad into belt, or permit a wrong identifier, amount or grit',()=>{
 const approved=readSupplyLabel(pad);
 for(const bad of [approved.replace('360','280'),approved.replace('HT4536D-10-1','HT4536D-10'),approved.replace('(2)','(1)'),approved.replace('研磨墊','研磨帶')])
  assert.equal(preferredVerifiedDiamondRow(pad,bad),null);
 assert.equal(preferredVerifiedDiamondRow(pad+' '+belt,approved),null);
 const disk=pad.replace('ScrubPAD','ScrubDISK');
 assert.equal(preferredVerifiedDiamondRow(disk,approved),null);
});

test('numbered diamond tip name is distinct from pad, belt and disk and keeps printed literals',async()=>{
 const {renderText}=await import('../src/core.mjs');
 const {readSupplyLabel,preferredVerifiedDiamondRow}=await import('../src/supply-labels.mjs');
 const source='• (12) ZX7201-3 600 Grit Diamond ScrubTIP™';
 const canonical='• (12) ZX7201-3 600 Grit 鑽石研磨頭（Diamond ScrubTIP™）';
 assert.equal(readSupplyLabel(source),canonical);
 const translated=await renderText(source,new Map(),async()=>{throw Error('recognized maintenance consumable needs no model');});
 assert.equal(translated.text,canonical);
 assert.equal(preferredVerifiedDiamondRow(source,canonical),'• (12) ZX7201-3 600 Grit 鑽石研磨頭（ScrubTIP™）');
 for(const invalid of [
  source.replace('Diamond','Silicon'),
  source.replace('600','600–800'),
  source+' for dry stripping',
  source.replace('ScrubTIP™','ScrubTIP™ or ScrubPAD®'),
 ])assert.equal(readSupplyLabel(invalid),null,invalid);
 assert.equal(readSupplyLabel(source.replace(' 600 Grit','')),'• (12) ZX7201-3 鑽石研磨頭（Diamond ScrubTIP™）','explicit product without grade must translate without inventing a grade');
 for(const wrong of [canonical.replace('600 Grit','600 號'),canonical.replace('600','800'),canonical.replace('ZX7201-3','ZX7201-33'),canonical.replace('研磨頭','研磨墊'),canonical.replace('™','®'),canonical.replace('(12)','(1)')])
  assert.equal(preferredVerifiedDiamondRow(source,wrong),null,wrong);
});

test('counted tip selection is self-contained, never creates automatic provenance, and ignores unsafe remembered substitutions',async()=>{
 const {resolveDiamondScrubTipSupply}=await import('../src/supply-labels.mjs');
 const {verifySavedProcedure}=await import('../src/core.mjs');
 const source='• (2) ABC4302-1 150 Grit Diamond ScrubTIP®';
 const full='• (2) ABC4302-1 150 Grit 鑽石研磨頭（Diamond ScrubTIP®）';
 const compact='• (2) ABC4302-1 150 Grit 鑽石研磨頭（ScrubTIP®）';
 const selected=resolveDiamondScrubTipSupply(source,compact);
 assert.equal(selected.draft.text,compact);
 assert.equal(selected.manual,true);
 assert.equal(selected.draft.verifiedProcedure,undefined);
 for(const invalid of [compact.replace('研磨頭','研磨帶'),compact.replace('ABC4302-1','ABC4302-10'),compact.replace('®',''),compact.replace('150','180'),'鑽石研磨頭'])
  assert.deepEqual(resolveDiamondScrubTipSupply(source,invalid),{draft:{text:full,review:false,caution:false},manual:false});
 assert.equal(resolveDiamondScrubTipSupply('Compare: '+source,compact),null);
 assert.equal(await verifySavedProcedure(source,full,new Map()),true,'exact approved source relation can be rechecked independently');
 assert.equal(await verifySavedProcedure(source,full.replace('150 Grit','150 號'),new Map()),false);
 assert.equal(await verifySavedProcedure(source,full.replace('研磨頭','研磨帶'),new Map()),false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as supply from '../src/supply-labels.mjs';
const {readSupplyLabel,compactPdfHeading,preferredVerifiedDiamondRow=()=>null}=supply;
const pad='• (2) HT4536D-10-1 360 Grit Diamond ScrubPAD';
const belt='● (1) HT4536DW-1 360 Grit Diamond ScrubBELT®';
test('use the vetted Chinese name visibly in the original supply row, keeping its amount and unchanged SKU',()=>{
 assert.equal(compactPdfHeading(pad,'• (2) HT4536D-10-1 Diamond ScrubPAD 360 號鑽石研磨墊'),'• (2) HT4536D-10-1 360 號鑽石研磨墊');
 assert.equal(preferredVerifiedDiamondRow(pad,readSupplyLabel(pad)),'• (2) HT4536D-10-1 360 號鑽石研磨墊');
 assert.equal(preferredVerifiedDiamondRow(belt,readSupplyLabel(belt)),'● (1) HT4536DW-1 360 號鑽石研磨帶（ScrubBELT®）');
});
test('never compact a mixed line, change pad into belt, or permit a wrong identifier, amount or grit',()=>{
 const approved=readSupplyLabel(pad);
 for(const bad of [approved.replace('360','280'),approved.replace('HT4536D-10-1','HT4536D-10'),approved.replace('(2)','(1)'),approved.replace('研磨墊','研磨帶')])
  assert.equal(preferredVerifiedDiamondRow(pad,bad),null);
 assert.equal(preferredVerifiedDiamondRow(pad+' '+belt,approved),null);
 const disk=pad.replace('ScrubPAD','ScrubDISK');
 assert.equal(preferredVerifiedDiamondRow(disk,approved),null);
});

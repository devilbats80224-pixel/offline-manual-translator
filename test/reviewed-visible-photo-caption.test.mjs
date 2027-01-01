import test from 'node:test';
import assert from 'node:assert/strict';
import {currentReviewedVisibleCaptionBodyOwner} from '../src/reviewed-visible-photo-caption.mjs';
import {ordinaryVisualBodyCoverage} from '../src/ordinary-visual-completion.mjs';

test('actual reviewed After label does not lose or duplicate its exact current damaged-source body owner',()=>{
 const owner={rowId:10,source:'A�er',translation:'清潔後'},body={lines:Array(11).fill(''),result:Array(11).fill(''),unresolved:Array(11).fill(false)};
 body.lines[10]=owner.source;body.result[10]=owner.translation;
 const rows=body.lines.map((source,rowId)=>({source,rowId})),context={body,rows,placements:[]};
 assert.ok(currentReviewedVisibleCaptionBodyOwner(owner,context));
 for(const change of [
  {body:{...body,lines:[...body.lines.slice(0,10),'After']}},
  {body:{...body,result:[...body.result.slice(0,10),'之前']}},
  {body:{...body,unresolved:[...body.unresolved.slice(0,10),true]}},
  {rows:[...rows.slice(0,10),{rowId:10,source:'Other'}]},
  {placements:[{rowId:10}]},{placements:[{rowId:9,memberOrdinals:[9,10]}]},
 ])assert.equal(currentReviewedVisibleCaptionBodyOwner(owner,{...context,...change}),false);
 // This is only the normal visual coverage projection, not a paint or
 // native Save qualification. The actual source fixture independently
 // verifies the committed caption pixels and source anchor.
 const placed={...owner,boxes:[[567,340,655,365]],previewOnly:true,saveVerified:false};
 assert.equal(ordinaryVisualBodyCoverage([placed],body).matched.get(10),placed);
 assert.equal(ordinaryVisualBodyCoverage([placed,{...placed}],body).matched.get(10),null);
 assert.equal(ordinaryVisualBodyCoverage([{...placed,translation:'之前'}],body).matched.get(10),undefined);
});

test('actual Fo14 p5 vacuum sealing surface group admits only all three current native source owners before any singleton changes the anchor',async()=>{
 const {hasReviewedVisibleNativeCaptionGroup}=await import('../src/reviewed-visible-photo-caption.mjs'),edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',owner={rowId:13,memberOrdinals:[13,14,15],source:'vacuum sealing surface',translation:'真空密封表面'},body={lines:Array(16).fill(''),result:Array(16).fill(''),unresolved:Array(16).fill(false)};assert.ok(hasReviewedVisibleNativeCaptionGroup(edition,5));assert.equal(hasReviewedVisibleNativeCaptionGroup(edition,6),false);assert.equal(hasReviewedVisibleNativeCaptionGroup('0'.repeat(64),5),false);
 body.lines.splice(13,3,'vacuum','sealing','surface');body.result.splice(13,3,'真空','密封','表面');const rows=body.lines.map((source,rowId)=>({source,rowId})),context={body,rows,placements:[]};assert.ok(currentReviewedVisibleCaptionBodyOwner(owner,context));
 const coverage=ordinaryVisualBodyCoverage([{...owner,boxes:[[660,817,810,846]]}],body);assert.deepEqual([...coverage.search],[13,14,15]);
 for(const p of [[{rowId:13}],[{rowId:14}],[{rowId:15}],[{rowId:12,memberOrdinals:[12,13]}]])assert.equal(currentReviewedVisibleCaptionBodyOwner(owner,{...context,placements:p}),false);
 const wrong={...body,result:[...body.result]};wrong.result[14]='封裝';assert.equal(currentReviewedVisibleCaptionBodyOwner(owner,{...context,body:wrong}),false);
 const held={...body,unresolved:[...body.unresolved]};held.unresolved[14]=true;assert.equal(currentReviewedVisibleCaptionBodyOwner(owner,{...context,body:held}),false);
 assert.equal(currentReviewedVisibleCaptionBodyOwner({...owner,memberOrdinals:[13,15]},context),false);
});

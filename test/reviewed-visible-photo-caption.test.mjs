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

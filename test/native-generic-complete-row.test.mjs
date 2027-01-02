import {completeNativeRowTargetFixture} from './native-generic-complete-row-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,StandardFonts,pushGraphicsState,popGraphicsState,setFillingColor,rgb,rectangle,fill} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {bindReviewedGenericNativeTargetGroup,reviewedGenericNativeTargetGroupCurrent,prepareReviewedGenericNativeTargetTile,readReviewedGenericNativeTargetTile} from '../src/native-generic-target-tile.mjs';
import {prepareReviewedGenericFullOwnerSource} from '../src/native-generic-stamped-page-verification.mjs';
import {preparePureNativeOwnerVisibility,prepareRectVectorOwnerVisibility} from '../src/pdf-native-scoped-omission.mjs';
import {createReviewedGenericCommitCollector,readReviewedGenericCommittedFullOwnerPages} from '../src/native-generic-commit-collector.mjs';
import {nativeItemOwnershipForDocument,nativeStableLineSourceSHAForDocument,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {readGenericUiSaveReport,bindGenericUiOwners} from './native-reviewed-generic-ui-proof.mjs';
import {verifyGenericUiFragmentFit} from './native-reviewed-generic-ui-visible.mjs';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {noteRenderUnitChange} from '../src/render-unit-revision.mjs';
const fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,fontExtraProperties:true,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra});
const H=b=>createHash('sha256').update(b).digest('hex');
async function invented({x=12,word='returning',vector=false}={}){
 const d=await PDFDocument.create({updateMetadata:false}),font=await d.embedFont(StandardFonts.Helvetica),page=d.addPage([240,120]);
 page.drawText('Keep this invented component clean and',{x:12,y:80,size:10,font});page.drawText('inspect the surface before '+word+' it.',{x,y:67,size:10,font});page.drawText('OTHER LABEL',{x:12,y:22,size:10,font});
 if(vector)page.pushOperators(pushGraphicsState(),setFillingColor(rgb(0,0,0)),rectangle(190,18,12,7),fill(),popGraphicsState());
 return d.save({useObjectStreams:false});
}
test('actual complete two-line source/target owner commits atomically; empty line removes source without invented target ink',async()=>{
 const source=await invented(),f=await completeNativeRowTargetFixture({source,targets:()=> '清潔並檢查此部件'});try{
  const o=f.owners[0],tokens=o.tiles.map(t=>t.tileToken),views=tokens.map(readReviewedGenericNativeTargetTile);
  assert.equal(o.unit.boxes.length,2);assert.deepEqual(views.map(t=>t.used),[true,false]);assert.ok(reviewedGenericNativeTargetGroupCurrent(o.groupToken));
  const sourceTargets=o.unit.boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h]})),args={source,sourceSha:f.sourceSha,pageNumber:1,targets:sourceTargets,open,OPS,current:f.current};
  const proof=await preparePureNativeOwnerVisibility(args);assert.ok(proof);assert.deepEqual(proof.selectedOrdinals,[0]);assert.equal(proof.selectedOperatorGroups.length,2);
  assert.equal(await preparePureNativeOwnerVisibility({...args,targets:sourceTargets.slice(0,1)}),null);assert.equal(await preparePureNativeOwnerVisibility({...args,targets:sourceTargets.slice().reverse()}),null);
  const full={pageToken:f.pageToken,targetTokens:tokens,source,open,OPS,current:f.current};
  assert.ok(await prepareReviewedGenericFullOwnerSource(full));assert.equal(await prepareReviewedGenericFullOwnerSource({...full,targetTokens:tokens.slice(0,1)}),null);assert.equal(await prepareReviewedGenericFullOwnerSource({...full,targetTokens:tokens.slice().reverse()}),null);
  assert.equal(bindReviewedGenericNativeTargetGroup({doc:f.doc,page:1,ordinal:0,draw:o.draw.map((d,i)=>i===0?{...d,s:d.s.slice(1)}:d),current:f.current}),null);
  assert.equal(bindReviewedGenericNativeTargetGroup({doc:f.doc,page:1,ordinal:0,draw:o.draw.slice().reverse(),current:f.current}),null);
  const empty=o.tiles[1].args.canvas,ctx=empty.getContext('2d'),priorPixels=ctx.getImageData(0,0,empty.width,empty.height);
  ctx.fillStyle='#000';ctx.fillRect(2,2,1,1);assert.equal(await prepareReviewedGenericNativeTargetTile(o.tiles[1].args),null,'empty trailing line cannot invent a target pixel');
  ctx.putImageData(priorPixels,0,0);

  const out=await PDFDocument.load(source.slice(),{updateMetadata:false}),c=createReviewedGenericCommitCollector({doc:out,sourceSha:f.sourceSha,candidate:source,candidateSha:f.sourceSha,current:f.current}),other=f.doc.sections[0].units[1].boxes[0],ownerArgs={pageToken:f.pageToken,ordinal:0,protectedScopes:[[other.x,other.y-other.h*.22,other.x+other.w,other.y+other.h]],viewports:[1,1.5].map(scale=>f.originalPage.getViewport({scale})),current:f.current},expected=[{page:1,scopes:views.map(t=>t.scope.slice())}];
  const partial=createReviewedGenericCommitCollector({doc:out,sourceSha:f.sourceSha,candidate:source,candidateSha:f.sourceSha,current:f.current}),bad=partial.beginOwner(ownerArgs);assert.ok(partial.stage(bad,f.pageToken,tokens[0]));assert.equal(bad.finish(),'committed');assert.equal(await partial.finalizeFullOwnerPages([{page:1,scopes:[views[0].scope.slice()]}],{source,open,OPS,createCanvas}),null);
  const tx=c.beginOwner(ownerArgs);assert.ok(tx);for(const token of tokens)assert.ok(c.stage(tx,f.pageToken,token));assert.equal(tx.finish(),'committed');
  const batch=await c.finalizeFullOwnerPages(expected,{source,open,OPS,createCanvas});assert.ok(batch);const p=readReviewedGenericCommittedFullOwnerPages(batch);assert.deepEqual(p.proofs[0].proofs.map(p=>p.scale),[1,1.8,2.7,4,5]);
  const row=c.readFinalizedLedger().pages[0].rows[0];assert.deepEqual(row.tiles.map(t=>[t.tile,t.used]),[[0,true],[1,false]]);assert.equal(row.targetSHA,H(o.unit.tr));
  assert.deepEqual(row.tiles.map(t=>t.fragmentSHA),o.draw.map(d=>H(d.s)));
  assert.equal(row.tiles[1].fragmentSHA,H(''));
  assert.deepEqual(row.tiles.map(t=>t.stableLineSHA),o.draw.map((_,i)=>nativeStableLineSourceSHAForDocument(f.doc,1,0,i)));
  assert.notEqual(row.tiles[0].stableLineSHA,row.tiles[1].stableLineSHA);
  assert.deepEqual(views.map(t=>t.lineItemSHA),nativeItemOwnershipForDocument(f.doc,1).rows[0].lineItemSHAs);
  const section=f.doc.sections[0],ownership=nativeItemOwnershipForPage(section),reported={page:1,ordinals:[0],rows:[row]},body={source:section.units.map(u=>u.orig),target:section.units.map(u=>u.tr??u.orig)},report={kind:'native-reviewed-generic-save-boundary',state:'diagnostic',mode:'same-page',pages:[reported],finalSHA:H(source)};
  assert.deepEqual(readGenericUiSaveReport([report],H(source),1,1),report);
  const result=bindGenericUiOwners({section,ownership,sourceDocument:f.doc,reported,body});
  assert.deepEqual(result.selected.map(q=>[q.ordinal,q.tile,q.used,q.source,q.target]),o.unit.boxes.map((b,i)=>[0,i,i===0,b.text,o.unit.tr]));
  for(const wrong of [{...row,tiles:row.tiles.slice(0,1)},{...row,tiles:row.tiles.slice().reverse()},{...row,tiles:row.tiles.map(t=>({...t,used:false}))},{...row,targetSHA:'0'.repeat(64)},{...row,tiles:row.tiles.map((t,i)=>i===0?{...t,stableLineSHA:'0'.repeat(64)}:t)},{...row,tiles:row.tiles.map((t,i)=>i===1?{...t,scope:[...t.scope.slice(0,3),t.scope[3]+1]}:t)}])
   assert.throws(()=>bindGenericUiOwners({section,ownership,sourceDocument:f.doc,reported:{...reported,rows:[wrong]},body}));
  assert.throws(()=>bindGenericUiOwners({section,ownership,sourceDocument:f.doc,reported,body,workerScopes:[row.tiles[1].scope]}));
  assert.throws(()=>bindGenericUiOwners({section,ownership,sourceDocument:f.doc,reported,body:{...body,target:['另一個內容',...body.target.slice(1)]}}));
  assert.equal(bindGenericUiOwners({section,ownership,sourceDocument:f.doc,reported:{...reported,rows:[{...row,tiles:row.tiles.map(t=>({...t,used:true,fragmentSHA:H('另一段')}))}]},body}).selected.every(t=>t.used),true);
  const measure=createCanvas(8,8),raw=await f.originalPage.getTextContent(),fitArgs={unit:o.unit,target:o.unit.tr,tiles:row.tiles,originalPage:f.originalPage,raw,canvas:measure};
  try{
   assert.equal(await verifyGenericUiFragmentFit(fitArgs),true);
   assert.equal(await verifyGenericUiFragmentFit({...fitArgs,tiles:row.tiles.map((t,i)=>i===0?{...t,fragmentSHA:H('另一段')}:t)}),false);
   assert.equal(await verifyGenericUiFragmentFit({...fitArgs,tiles:row.tiles.map(t=>({...t,used:true,fragmentSHA:H('另一段')}))}),false);
   assert.equal(await verifyGenericUiFragmentFit({...fitArgs,tiles:row.tiles.slice().reverse()}),false);
  }finally{measure.width=measure.height=1;}
  noteRenderUnitChange(o.unit);o.unit.put('其他');assert.equal(readReviewedGenericCommittedFullOwnerPages(batch),null);o.unit.put('清潔並檢查此部件');assert.equal(readReviewedGenericCommittedFullOwnerPages(batch),null);
 }finally{await f.close();}
});

async function independentLineRead(source){
 const task=open(source.slice());try{
  const pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS}),sections=[section],doc={fileDigest:H(source),sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,H(source))};
  const privateLines=nativeItemOwnershipForDocument(doc,1).rows[0].lineItemSHAs;
  return {privateLines,stable:privateLines.map((_,tile)=>nativeStableLineSourceSHAForDocument(doc,1,0,tile))};
 }finally{await task.destroy();}
}
test('independent actual PDF loads retain exact stable multiline source identity, not transient aliases',async()=>{
 const source=await invented(),a=await independentLineRead(source),b=await independentLineRead(source);
 assert.equal(a.stable.length,2);assert.ok(a.stable.every(s=>/^[a-f0-9]{64}$/u.test(s)));assert.deepEqual(a.stable,b.stable);assert.notDeepEqual(a.privateLines,b.privateLines);
 const moved=await independentLineRead(await invented({x:13})),changed=await independentLineRead(await invented({word:'replacing'}));
 assert.equal(a.stable[0],moved.stable[0]);assert.notEqual(a.stable[1],moved.stable[1]);assert.notEqual(a.stable[1],changed.stable[1]);
});

test('exact rectangular vector page completes a multiline owner, including an empty target line, with all five protected pixel scales',async()=>{
 const source=await invented({vector:true}),f=await completeNativeRowTargetFixture({source,targets:()=> '清潔並檢查此部件'});try{
  const o=f.owners[0],tokens=o.tiles.map(t=>t.tileToken),views=tokens.map(readReviewedGenericNativeTargetTile),sourceTargets=o.unit.boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h]})),args={source,sourceSha:f.sourceSha,pageNumber:1,targets:sourceTargets,open,OPS,current:f.current};
  assert.deepEqual(views.map(t=>t.used),[true,false]);assert.equal(await preparePureNativeOwnerVisibility(args),null);
  const proof=await prepareRectVectorOwnerVisibility(args);assert.ok(proof);assert.equal(proof.vectorCount,1);assert.deepEqual(proof.selectedOrdinals,[0]);
  assert.equal(await prepareRectVectorOwnerVisibility({...args,targets:sourceTargets.slice(0,1)}),null);assert.equal(await prepareRectVectorOwnerVisibility({...args,targets:sourceTargets.slice().reverse()}),null);
  const full={pageToken:f.pageToken,targetTokens:tokens,source,open,OPS,current:f.current};assert.ok(await prepareReviewedGenericFullOwnerSource(full));assert.equal(await prepareReviewedGenericFullOwnerSource({...full,targetTokens:tokens.slice(0,1)}),null);
  const out=await PDFDocument.load(source.slice(),{updateMetadata:false}),c=createReviewedGenericCommitCollector({doc:out,sourceSha:f.sourceSha,candidate:source,candidateSha:f.sourceSha,current:f.current}),other=f.doc.sections[0].units[1].boxes[0],ownerArgs={pageToken:f.pageToken,ordinal:0,protectedScopes:[...proof.protectedVectorScopes,[other.x,other.y-other.h*.22,other.x+other.w,other.y+other.h]],viewports:[1,1.5].map(scale=>f.originalPage.getViewport({scale})),current:f.current},expected=[{page:1,scopes:views.map(t=>t.scope.slice())}];
  const tx=c.beginOwner(ownerArgs);assert.ok(tx);for(const token of tokens)assert.ok(c.stage(tx,f.pageToken,token));assert.equal(tx.finish(),'committed');
  const batch=await c.finalizeFullOwnerPages(expected,{source,open,OPS,createCanvas});assert.ok(batch);assert.deepEqual(readReviewedGenericCommittedFullOwnerPages(batch).proofs[0].proofs.map(p=>p.scale),[1,1.8,2.7,4,5]);assert.deepEqual(c.readFinalizedLedger().pages[0].rows[0].tiles.map(t=>t.used),[true,false]);
 }finally{await f.close();}
});


test('generic full target planning is restricted to the existing verified owner path',async()=>{
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(layout,/let compact=!genericPageToken&&Boolean\(concise&&\(fieldHeading\|\|verifiedSupplyRow\|\|nativeMaterial\)\);\s*if\(compact\)glyphs=styledAtoms\(concise\);\s*fit\(\);\s*if\(genericPageToken&&!found\)\{measuredFallback=true;fit\(\);if\(!found\)return rejectGenericOwner\('generic-stamp-fit-held'\);\}/u);
 assert.match(layout,/const rejectGenericOwner=\(stage,detail\)=>\{noteGeneric\(stage,detail\);genericOwnerRefusal=genericCollector\.rejectUnsupportedOwner\(pdfOwner\);return genericOwnerRefusal==='rejected'\?rejected:staleProcedure;\};/u);
 assert.match(layout,/if\(!found&&!contextualActive\)\{/u); // ordinary compact fallback remains
 assert.match(layout,/if\(!found&&!compactScopedControl&&!nativeMaterial\)\{/u); // ordinary extension remains
 assert.match(layout,/if\(!vectorScopes\|\|compact\|\|expanded\|\|emphasis\|\|draw.length!==t.boxes.length\)/u); // complete owner gate remains
});

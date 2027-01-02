import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {hasReviewedVectorWordmark,reviewedVectorWordmarkReadingCurrent} from '../src/reviewed-vector-wordmark-caption.mjs';

// Real exact Fo14 current edition/page; the strict source/operator/ink
// painter itself remains independent. This test exercises actual layout
// dispatch and output receipt from the mounted/background preview branches,
// not a fabricated vector proof or a claim about original pixels.
const edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7';
const source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
const segment=source.slice(source.indexOf('        let wordmarkReplaced=false;'),source.indexOf('        if(backgroundOrdinaryVisual&&direct&&!explicitSave&&originalPage.rotate===0&&sourcePlaneInputCurrent()){',source.indexOf('        let wordmarkReplaced=false;')));
function run({background=false,ordinary=true,direct=true,save=false,base=false,live=true,page=4,verified=true,targetChanged=false,unresolved=false,duplicate=false}={}){
 const layout=[],nativeRegion={protectedPaint:[]},committedCaptions=[],adaptivePreviewGuards=[],calls=[];
 const rect=[62,136,272,174],rows=[{source:'Foamtec International',translation:'豐美國際'},{source:'Wilshire Contamination Control Division',translation:'Wilshire 污染管制部'}],s={p:page},originalPage={rotate:0,pageNumber:page};
 const notes={lines:[...rows.map(r=>r.source),...(duplicate?[rows[0].source]:[])],result:[targetChanged?'其他譯文':rows[0].translation,rows[1].translation],unresolved:[unresolved,false]};
 const env={adaptiveGuardNames:new WeakMap(),notes,reviewedVectorWordmarkReadingCurrent,backgroundOrdinaryVisual:background,direct,explicitSave:save,basePreviewOnly:base,artworkControl:{nativeOrdinaryVisualDraftOverlay:ordinary},originalPage,sourcePlaneInputCurrent:()=>live,pendingCurrent:()=>live,artwork:{stopped:()=>false},localPhotoLabels:{pages:[]},exactEdition:edition,s,hasReviewedVectorWordmark,prepareReviewedVectorWordmarkCaption:async args=>{calls.push(args);return verified?{current:args.current,commit:()=>true,captionBox:rect,rows}:null;},uploadBytes:new Uint8Array([1]),opList:{},readOriginalRaw:async()=>({items:[]}),pdfjs:{OPS:{}},canvasViewport:{rotation:0,convertToPdfPoint:(x,y)=>[x,1200-y]},directCanvases:[{},{}],target:{},document:{createElement:()=>({})},readOriginalAnnotations:async()=>[],nativeRegion,committedCaptions,layout,adaptivePreviewGuards,adaptiveNote:()=>{}};
 // The exact vector-owner dispatch ends before the distinct background raster-owner block.
 const invoke=new Function(...Object.keys(env),'return (async()=>{'+segment+' return wordmarkReplaced;})()');
 return invoke(...Object.values(env)).then(done=>({done,calls,layout,nativeRegion,committedCaptions,adaptivePreviewGuards,rect,notes}));
}
test('current mounted ordinary page receives the same strict exact vector wordmark paint admission as background',async()=>{
 for(const background of [false,true]){
  const q=await run({background});assert.equal(q.calls.length,1);assert.equal(q.calls[0].edition,edition);assert.equal(q.calls[0].page.pageNumber,4);assert.equal(q.done,true);
  assert.deepEqual(q.layout.map(r=>[r.source,r.translation,r.previewOnly,r.saveVerified]),[['Foamtec International','豐美國際',true,false],['Wilshire Contamination Control Division','Wilshire 污染管制部',true,false]]);
  assert.deepEqual(q.nativeRegion.protectedPaint,[q.rect]);assert.equal(q.committedCaptions.length,1);assert.equal(q.adaptivePreviewGuards.length,1);assert.equal(q.adaptivePreviewGuards[0](),true);
 }
 for(const opts of [{ordinary:false},{direct:false},{save:true},{base:true},{live:false},{page:1},{targetChanged:true},{unresolved:true},{duplicate:true}]){
  const q=await run(opts);assert.equal(q.calls.length,0,JSON.stringify(opts));assert.equal(q.layout.length,0);
 }
 const edited=await run();edited.notes.result[0]='使用者新譯';assert.equal(edited.adaptivePreviewGuards[0](),false);
 const held=await run({verified:false});assert.equal(held.calls.length,1);assert.equal(held.layout.length,0);assert.equal(held.nativeRegion.protectedPaint.length,0);
});

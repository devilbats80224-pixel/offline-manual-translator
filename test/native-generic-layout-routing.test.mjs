import {readFreshReviewedUISourceCells} from '../src/fresh-reviewed-graphic-source.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PDFDocument} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {makeInventedGenericTargetTileFixture} from './native-generic-target-tile-fixture.mjs';
import {readReviewedGenericNativeTargetTile} from '../src/native-generic-target-tile.mjs';
import {readReviewedGenericNativeVectorScopes} from '../src/native-generic-stamped-page-verification.mjs';
import {createReviewedGenericCommitCollector,readReviewedGenericCommittedFullOwnerPages} from '../src/native-generic-commit-collector.mjs';
import {createReviewedSingletonCompositionTrace} from '../src/native-reviewed-singleton-carrier.mjs';
import {beginProtectedOwnerPdf} from '../src/pdf-native-scoped-layout.mjs';
import {hasCurrentExactGraphicFragmentReading} from '../src/exact-graphic-fragment-intake.mjs';
import graphicClaims from '../src/public-graphic-fragment-catalog.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
const piece=(a,b)=>{const i=layout.indexOf(a),j=layout.indexOf(b,i);assert.ok(i>=0&&j>i);return layout.slice(i,j);};
const fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra});

test('actual layout route chooses exact disjoint and single same-page set; mixed exact full ledger and foreign artwork not admitted',()=>{
 const code=piece('const workPages=[],paintable=', '        if(eligible&&genericMode){');
 const hasDraftGraphic=layout.split('\n').find(l=>l.includes('const hasDraftGraphic=p=>'));assert.ok(hasDraftGraphic);
 const plan=new Function('sections','genericWorker','ocrNotes','repairs','imageGeometry','readPublicPrimaryBodyReading','exactPublicTechnicalImageClaim','bulkImageClaimsAt','exactEdition', 'pdfPreviewSections','previewPage','composition','draftGraphicLease','hasCurrentExactGraphicFragmentReading','readFreshReviewedUISourceCells','sourceOwnerDocument', 'let genericMode=null;'+hasDraftGraphic+code+'return {eligible,workPages,genericMode};');
 const args=(targetPages,workerPages,artwork=[])=>[Array.from({length:3},(_,i)=>({p:i+1,view:{rotation:0},units:[{orig:'LABEL',tr:targetPages.includes(i+1)?'標籤':null}]})),{pages:workerPages},[],artwork,new Map(),()=>null,()=>null,()=>[],null,(sections,page)=>page===null?sections:sections.filter(s=>s.p===page),null,createReviewedSingletonCompositionTrace().begin(),null,hasCurrentExactGraphicFragmentReading,readFreshReviewedUISourceCells,{sections:[]}];
 assert.deepEqual(plan(...args([2,3],[1])),{eligible:true,workPages:[2,3],genericMode:'disjoint'});
 assert.deepEqual(plan(...args([1],[1])),{eligible:true,workPages:[1],genericMode:'same-page'});
 assert.deepEqual(plan(...args([1,2],[1])),{eligible:true,workPages:[1,2],genericMode:'mixed'});
 assert.equal(plan(...args([1],[1,2])).genericMode,null);
 assert.equal(plan(...args([2],[1],[{page:3}])).eligible,false);
 assert.equal(plan(...args([],[1])).genericMode,null);
 const draft=args([1],[1]);draft[10]=1;draft[12]={current:()=>true};assert.equal(plan(...draft).eligible,false);
 // Real current fragment has no ordinary artwork boxes but still blocks generic body-only composition.
 const claim=graphicClaims[0],image=packs.find(p=>p.rawSHA===claim.edition).images[claim.page-1];assert.ok(hasCurrentExactGraphicFragmentReading(claim.edition,claim.page,image));
 const actual=args([1],[1]);actual[0]=[{...actual[0][0],p:claim.page}];actual[1]={pages:[claim.page]};actual[2][claim.page-1]=image;actual[8]=claim.edition;assert.equal(plan(...actual).eligible,false);
});
test('actual extracted layout stamp queues exact genuine target at owner begin; old path embeds before commit',async()=>{
 const f=await makeInventedGenericTargetTileFixture();try{
  const [p1,p2]=f.pages,doc=await PDFDocument.load(f.source.slice(),{updateMetadata:false}),collector=createReviewedGenericCommitCollector({doc,sourceSha:f.sourceSha,candidate:f.source,candidateSha:f.sourceSha,current:()=>true});
  const stampCode=piece('async function stamp(canvas,rect,painted,owner,guard,clipRect,reviewedTile)', '        const reusableOrdinaryScene='),beginCode=piece('const beginSavedOwner=(ordinal)=>','        const rollbackOwner=');
  const run=new Function('p','s','out','genericCollector','beginProtectedOwnerPdf','readReviewedGenericNativeTargetTile','readReviewedGenericNativeVectorScopes','legacy',`
    return (async()=>{const direct=false,genericPageToken=legacy?null:p.pageToken,originalPage=p.args.originalPage,savedScopes=[[140,85,150,95]],savedCurrent=()=>true,scoped=[],reflowTarget=null,stampedRegions=[],stampOwners=new Map();
    const saveBounds=r=>[r.x,r.y,r.x+r.width,r.y+r.height];
    let savedOwner=null;const page=out.getPage(p.page-1),deferredSavePaint=(bounds,fn)=>savedOwner.add(bounds,fn);
    ${beginCode}${stampCode}
    const t=readReviewedGenericNativeTargetTile(p.tileToken),q=t.bounds,rect={x:q[0],y:q[1],width:q[2]-q[0],height:q[3]-q[1]};
    savedOwner=beginSavedOwner(0);if(!savedOwner)return null;
    const ok=await stamp(p.args.canvas,rect,[],null,null,null,legacy?null:p.tileToken);
    const before=out.images.length,state=savedOwner.finish();return {ok,before,state,scopes:stampedRegions};})();`);
  const old=await PDFDocument.load(f.source.slice(),{updateMetadata:false}),legacy=await run(p1,f.doc.sections[0],old,null,beginProtectedOwnerPdf,readReviewedGenericNativeTargetTile,readReviewedGenericNativeVectorScopes,true);
  assert.equal(legacy.ok,true);assert.equal(legacy.before,1,'old real stamp already embeds before transaction commit');
  const stamps=[];
  for(const p of [p1,p2]){
   const actual=await run(p,f.doc.sections[p.page-1],doc,collector,beginProtectedOwnerPdf,readReviewedGenericNativeTargetTile,readReviewedGenericNativeVectorScopes,false);
   assert.equal(actual.ok,true);assert.equal(actual.before,0);assert.equal(actual.state,'committed');stamps.push({page:p.page,scopes:actual.scopes});
  }
  const batch=await collector.finalizeFullOwnerPages(stamps,{source:f.source,open,OPS,createCanvas});assert.ok(batch);
  assert.deepEqual(readReviewedGenericCommittedFullOwnerPages(batch).pages,[1,2]);const ledger=collector.readFinalizedLedger()?.pages;assert.deepEqual(ledger.map(({page,ordinals})=>({page,ordinals})),[{page:1,ordinals:[0]},{page:2,ordinals:[0]}]);assert.ok(ledger.every(p=>p.rows.length===1&&/^[a-f0-9]{64}$/u.test(p.rows[0].sourceSHA)&&/^[a-f0-9]{64}$/u.test(p.rows[0].targetSHA)));
  assert.equal(doc.images.length,0,'worker candidate never embedded old generic images');
  // The exact layout source keeps native guard for ordinary/disjoint and
  // replaces the full transcript check only for the one proved same page.
  assert.match(layout,/genericMode==='same-page'&&genericJoined\?\.page===p\.page[\s\S]*workerPreserved===true&&q\.independentVisibilityEqual===true[\s\S]*verifyDisplayNativeAfterPaint/);
  assert.match(layout,/finalSHA!==genericJoined\.finalSHA\|\|!genericJoined\.current\(\)/);
  assert.doesNotMatch(layout,/procedureGuards\.push\(genericJoined\.current\)/);
  assert.match(layout,/retainedGenericFinalCurrent=genericJoined\.current;[\s\S]*return retainedGenericFinalCurrent&&!retainedGenericFinalCurrent\(\)\?staleProcedure:settled/);
 }finally{await f.close();}
});
test('actual generic layout refuses an untyped stamp or clip before any PNG embedding',async()=>{
 const f=await makeInventedGenericTargetTileFixture();try{
  const p=f.pages[0],t=readReviewedGenericNativeTargetTile(p.tileToken);
  const run=new Function('composition','observeGeneric','genericCollector','genericPageToken','savedOwner','canvas','rect','clipRect','reviewedTile','out','guard',`
     const direct=false,stampedRegions=[],saveBounds=r=>[r.x,r.y,r.x+r.width,r.y+r.height];
     ${piece('const noteGeneric=', '\n    const fo13Attempt=')}
     ${piece('async function stamp(canvas,rect,painted,owner,guard,clipRect,reviewedTile)','        const reusableOrdinaryScene=')}
     return stamp(canvas,rect,[],null,guard,clipRect,reviewedTile);`);
  const q=t.bounds,rect={x:q[0],y:q[1],width:q[2]-q[0],height:q[3]-q[1]};
  for(const kind of ['clip','untyped','foreign','stale']){
   const doc=await PDFDocument.load(f.source.slice(),{updateMetadata:false}),collector=createReviewedGenericCommitCollector({doc,sourceSha:f.sourceSha,candidate:f.source,candidateSha:f.sourceSha,current:()=>true}),owner=collector.beginOwner({pageToken:p.pageToken,ordinal:0,protectedScopes:[[140,85,150,95]],viewports:[1,1.5].map(scale=>p.args.originalPage.getViewport({scale})),current:()=>true});assert.ok(owner);
   const trace=createReviewedSingletonCompositionTrace(),composition=trace.begin(),observed=[];let pngCalls=0;
   const canvas={toBlob(){pngCalls++;throw Error('refused stamp must not encode PNG');}},tile=kind==='untyped'?null:kind==='foreign'?{...p.tileToken}:p.tileToken;
   assert.equal(await run(composition,stage=>observed.push(stage),collector,p.pageToken,owner,canvas,rect,kind==='clip'?rect:null,tile,doc,kind==='stale'?()=>false:null),false,kind);
   assert.equal(pngCalls,0,kind);assert.equal(doc.images.length,0,kind);
   trace.seal();const stage=kind==='stale'?'composition-entered':kind==='foreign'?'generic-stamp-collector-stage-held':'generic-stamp-legacy-paint-held';
   assert.deepEqual(observed,kind==='stale'?[]:[stage],kind);assert.deepEqual(trace.read('composition-held'),{plan:null,stage},kind);
   assert.equal(await collector.finalizeSamePage([{page:1,scopes:[q]}],{host:{},source:f.source,open,OPS,createCanvas}),null,kind);
  }
 }finally{await f.close();}
});

test('actual final proof lease remains independent of its owner transaction guards instead of recursive self-check',()=>{
 const register=piece('retainedGenericFinalCurrent=genericJoined.current;', '\n      }else{composition?.stage('),finish=layout.match(/return retainedGenericFinalCurrent&&!retainedGenericFinalCurrent\(\)\?staleProcedure:settled;/u)?.[0];
 assert.ok(finish);
 let ownerLive=true;
 const run=new Function('ownerCurrent',`let retainedGenericFinalCurrent=null;const procedureGuards=[ownerCurrent],genericJoined={current:()=>procedureGuards.every(g=>g())};const staleProcedure='held',settled='completed';${register}${finish}`);
 assert.equal(run(()=>ownerLive),'completed');ownerLive=false;assert.equal(run(()=>ownerLive),'held');
 // The previously proposed same-array registration creates a cycle:
 // actual owner current checks procedure guards, final read checks owner.
 const old=new Function('ownerCurrent',`const procedureGuards=[ownerCurrent],genericJoined={current:()=>procedureGuards.every(g=>g())};procedureGuards.push(genericJoined.current);return genericJoined.current();`);
 assert.throws(()=>old(()=>true),RangeError);
});

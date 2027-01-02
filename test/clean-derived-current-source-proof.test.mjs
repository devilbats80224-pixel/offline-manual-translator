import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {cleanDerivedPackageMode,readCleanDerivedSourceExpectation,verifyCleanDerivedPairs,verifyCleanDerivedTerminal,cleanOwnerMismatchDiagnostics} from './clean-derived-current-source-proof.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('clean derived proof requires actual public artifact marker and excludes raw source and page frame assets',()=>{
 const clean=Buffer.from('<meta name="paperflow-engine-candidate" content="trained-mozilla-native-approved-derived">'),receipt={wholeManualOriginalsIncluded:false,wholePageFramesIncluded:false};
 assert.ok(cleanDerivedPackageMode(clean,receipt));assert.equal(cleanDerivedPackageMode(Buffer.from('private artifact'),receipt),false);
 for(const r of [null,{...receipt,wholeManualOriginalsIncluded:true},{...receipt,wholePageFramesIncluded:true}])assert.throws(()=>cleanDerivedPackageMode(clean,r),/excludes full originals and frames/);
 assert.throws(()=>cleanDerivedPackageMode(Buffer.concat([clean,Buffer.from('data-core-frame-edition="')]),receipt),/excludes full originals and frames/);
});
test('clean current terminal proof cannot accept held, pending, incomplete source/reading/position or outdated frame',()=>{
 const pages=2,summary={complete:[1,2],held:[],pending:[]},closed=['bodyTranslationMissing','bodyReadingHeld','bodyRequiredReadingCorrections','bodyPlacementMissing','imageUnresolved','imageReadingHeld','imageRequiredReadingCorrections','imagePlacementMissing','holds'];
 const evidence=[1,2].map(page=>({page,rendered:true,partial:false,imageReviewHeld:false,pngSHA:'a'.repeat(64),originalPNGSHA:'b'.repeat(64),...Object.fromEntries(closed.map(k=>[k,[]]))}));
 assert.doesNotThrow(()=>verifyCleanDerivedTerminal(summary,evidence,pages));
 for(const bad of [{...summary,complete:[1],held:[2]},{...summary,complete:[1],pending:[2]},{...summary,complete:[1,1]}])assert.throws(()=>verifyCleanDerivedTerminal(bad,evidence,pages),/all pages current complete/);
 const actualHeld=structuredClone(evidence);actualHeld[1].bodyPlacementMissing=[2,3];actualHeld[1].holds=[{state:'unsupported-layout',body:[2],image:[],source:'private raw text must not appear'}];actualHeld[1].stages=[{stage:'ordinary-fast-source-compatible-cohort-held',elapsedMs:123,secret:'private raw text'},{stage:'secret raw source',elapsedMs:124}];
 assert.throws(()=>verifyCleanDerivedTerminal({...summary,complete:[1],held:[2]},actualHeld,pages),e=>{const first=e.archiveFailure?.firstCurrentHeldPage;assert.equal(first?.page,2);assert.deepEqual(first?.owners.bodyPlacementMissing,{count:2,firstOrdinal:2});assert.deepEqual(first?.firstHold,{state:'unsupported-layout',body:[2],image:[]});assert.deepEqual(first?.firstStage,{stage:'ordinary-fast-source-compatible-cohort-held',elapsedMs:123});assert.equal(first?.pngSHA,'a'.repeat(64));assert.ok(!JSON.stringify(e.archiveFailure).includes('private raw text'));return true;});
 for(const k of closed){const e=structuredClone(evidence);e[1][k]=[0];assert.throws(()=>verifyCleanDerivedTerminal(summary,e,pages),/terminal proof/);}
 assert.throws(()=>verifyCleanDerivedTerminal(summary,[evidence[0],{...evidence[1],partial:true}],pages),/terminal proof/);
 assert.throws(()=>verifyCleanDerivedTerminal(summary,[evidence[0],{...evidence[1],imageReviewHeld:true}],pages),/terminal proof/);
});
test('clean harness chooses positive package identity before old archive admission, source/current actual mounts and output remain mandatory',async()=>{
 const src=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');
 assert.ok(src.indexOf('actual package digest')<src.indexOf('const scopedArchive=cleanDerived?null'));
 assert.match(src,/rasterArchive=!cleanDerived&&currentCompleteRasterArchiveLane/u);
 assert.match(src,/readCleanDerivedSourceExpectation\(\{sha:row.sha256,bytes:row.bytes,pages:row.pages,input\}\)/u);
 assert.match(src,/verifyCleanDerivedTerminal\(closed.summary,closed.evidence,row.pages\)/u);
 assert.match(src,/verifyCleanDerivedMountedFrame\(cleanExpected,actual,page,evidence\)/u);
 assert.match(src,/verifyCleanDerivedOutput\(cleanExpected,input,output\)/u);
 assert.ok(src.indexOf('const output=await downloaded(p,view')<src.indexOf('verifyCleanDerivedOutput(cleanExpected,input,output)'));
});
const fixtures=process.env.CLEAN_DERIVED_SOURCE_FIXTURES;
test('actual original UIC all seven source pages provision independently when four old visual frames retired; unbound source owner remains explicit',{skip:!fixtures},async()=>{
 const p=packs.find(x=>x.id==='uic-kla-p7'),input=await readFile(fixtures+'/uic-kla-p7.pdf');
 assert.equal(H(input),p.rawSHA);
 const a=await readCleanDerivedSourceExpectation({sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages,input});
 assert.equal(a.pages,7);assert.deepEqual(a.native.map(x=>x.rasters),[2,3,8,6,6,4,1]);assert.ok(a.native[3].unboundRaster>0);
 const pairs=rows=>Object.fromEntries(rows.map((r,i)=>[i+1,{source:r.lines,target:r.result}]));
 for(const kind of ['body','image']){const rows=kind==='body'?a.body:a.images,current=pairs(rows);assert.equal(verifyCleanDerivedPairs(a,current,kind),rows.reduce((n,r)=>n+r.lines.length,0));const wrong=structuredClone(current);wrong[2].target[0]='錯誤';assert.throws(()=>verifyCleanDerivedPairs(a,wrong,kind),/exact approved whole reading/);}
 await assert.rejects(readCleanDerivedSourceExpectation({sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages,input:Buffer.from('foreign')}),/fixture identity/);
});

test('clean target mismatch logs only actual aligned source-owner hashes and no proprietary strings or benign exact literal',()=>{
 const e={lines:['Open Valve','AB-12345','Close Pump','Read Mode','Set Recipe'],result:['開啟閥門','AB-12345','關閉幫浦','讀取模式','設定配方']};
 const a={source:['Open','Valve','AB-12345','Close Pump','Read Mode','Set Recipe'],target:['Open','Valve','AB-12345','<unk>','','設定']};
 const x=cleanOwnerMismatchDiagnostics(e,a);
 assert.equal(x.alignment,'exact-source-intervals');assert.deepEqual(x.mismatches.map(x=>x.classification),['untranslated-source','unknown-target-token','missing-target','changed-target-unverified']);
 assert.equal(x.retainedSourceMatches.length,1);assert.equal(x.retainedSourceMatches[0].classification,'approved-no-translation');
 assert.deepEqual(x.mismatches[0].expectedOwnerRange,[0,1]);assert.deepEqual(x.mismatches[0].actualOwnerRange,[0,2]);
 assert.equal(x.mismatches[0].sourceSHA,H('OpenValve'));assert.equal(x.mismatches[0].actualTargetSHA,H('OpenValve'));
 assert.ok(!JSON.stringify(x).includes('Open')&&!JSON.stringify(x).includes('AB-12345')&&!JSON.stringify(x).includes('關閉'));
 assert.equal(cleanOwnerMismatchDiagnostics(e,{...a,source:['foreign']}).alignment,'pair-count');
 const bad=cleanOwnerMismatchDiagnostics(e,{...a,source:a.source.map((x,i)=>i===0?'foreign':x)});
 assert.equal(bad.alignment,'source-roster-mismatch');assert.deepEqual(bad.firstDifference.expected.ownerRange,[0,1]);assert.deepEqual(bad.firstDifference.actual.ownerRange,[0,1]);assert.equal(bad.firstDifference.sourceOffset,0);assert.equal(bad.firstDifference.expectedSourceSHA,H('Ope'));assert.equal(bad.firstDifference.actualSourceSHA,H('foreig'));assert.ok(!JSON.stringify(bad).includes('foreign')&&!JSON.stringify(bad).includes('Open'));
});

test('actual Fo10 tiled aggregate and Fo26 current raised source are proved before clean Preview or Save, with no historical visual authority',{skip:!fixtures},async()=>{
 const {getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {readCleanDerivedPageSourceExpectation}=await import('./clean-derived-current-source-proof.mjs');
 const {readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs');
 for(const [id,page] of [['foamtec-10',1],['foamtec-26',6]]){
  const p=packs.find(x=>x.id===id),input=await readFile(fixtures+'/'+id+'.pdf');assert.equal(H(input),p.rawSHA);
  const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(prior);
  const open=getDocument({data:new Uint8Array(input),verbosity:VerbosityLevel.ERRORS});try{const doc=await open.promise,pg=await doc.getPage(page),actual=await readCleanDerivedPageSourceExpectation(p,prior.body[page-1],pg,page);
   if(id==='foamtec-10'){
    assert.equal(actual.native.rasters,2332);assert.equal(actual.native.unboundRaster,0);assert.equal(actual.native.owners.length,6);assert.equal(actual.requiresFreshVisual,false);
    assert.equal(actual.body.lines.length,28);
   }else{
    assert.equal(actual.requiresFreshVisual,true);assert.equal(actual.body.lines.length,17);
    assert.equal(H(JSON.stringify(actual.body.lines)),'a1470d2e2ae57b95b071c1ee9399119d89acf482dc8c9e886774d04e5cd76155');
    assert.equal(H(JSON.stringify(actual.body.result)),'880870415d5d67c2d5b16467e31c8cc38bbd2a91c03dcd2e054c179279ce4361');
    const wrong={...p,body:p.body.map((b,i)=>i===page-1?{...b,result:b.result.map((s,j)=>j===10?'foreign target':s)}:b)};
    await assert.rejects(readCleanDerivedPageSourceExpectation(wrong,prior.body[page-1],pg,page),/original native source roster differs/);
   }
  }finally{await open.destroy();}
 }
});

test('retired exact Fo23 caption expectation follows only a current separately approved source correction with actual native ownership',async()=>{
 const {readCleanDerivedPublisherConjunctionBody}=await import('./clean-derived-current-source-proof.mjs'),{readRecoveredReviewedPreviewPage}=await import('../src/recovered-reviewed-preview.mjs'),{readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs'),{bindNativeItemOwnershipDocument,recordNativeItemOwnership}=await import('../src/native-item-ownership.mjs'),{readAcceptedPageAssociation}=await import('../src/reviewed-accepted-page-associations.mjs');
 const p=packs.find(x=>x.id==='foamtec-23'),page=3,index=9,s=structuredClone(p.nativeSkeleton[page-1]),sections=p.nativeSkeleton.map((x,i)=>i===page-1?s:structuredClone(x)),doc={fileDigest:p.rawSHA,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,p.rawSHA)},u=s.units[index],prior=readRecoveredReviewedPreviewPage(p,page)??readRetainedSearchablePage(p,page),body=prior.body,r=readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body',source:u.orig});
 assert.equal(r.semanticCorrection,true);assert.equal(H(body.result[index]),r.priorTargetSHA);assert.equal(readCleanDerivedPublisherConjunctionBody({doc,section:s,body}),body,'caller source shape cannot replace prior expectation');
 const items=[],bindings=new Map();for(const b of u.boxes){bindings.set(b,[items.length]);items.push({str:b.text,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns[0].fontName});}recordNativeItemOwnership({items},s,bindings);
 const corrected=readCleanDerivedPublisherConjunctionBody({doc,section:s,body});assert.equal(corrected.result[index],r.translation);assert.equal(H(corrected.result[index]),r.targetSHA);assert.notEqual(body.result[index],corrected.result[index]);assert.deepEqual(corrected.result.filter((_,i)=>i!==index),body.result.filter((_,i)=>i!==index));
 const unknown={...body,result:body.result.map((x,i)=>i===index?'任意替換':x)};assert.equal(readCleanDerivedPublisherConjunctionBody({doc,section:s,body:unknown}),unknown);
});

test('actual Fo26 current approved original chemical wording permits only its exact existing IPA semantic variant',async()=>{
 const {cleanCurrentApprovedBodyTargetEquivalent}=await import('./clean-derived-current-source-proof.mjs'),{readAcceptedPageAssociation}=await import('../src/reviewed-accepted-page-associations.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 const p=packs.find(x=>x.id==='foamtec-26'),page=7,source=p.nativeSkeleton[page-1].units[7].orig,a=readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body',source}),actual=projectRequiredTerminology(source,a.translation,new Map()),args={edition:p.rawSHA,page,source,expected:a.translation,actual};
 assert.equal(H(actual.normalize('NFC').replace(/\s/gu,'')),'e625e3b7950edc63a8eeb6b03ff09a083c2048ddffa23d4df2638bd419f3dbba');assert.notEqual(actual,a.translation);assert.equal(cleanCurrentApprovedBodyTargetEquivalent(args),true);
 for(const bad of [{...args,actual:actual.replace('100%','10%')},{...args,actual:actual.replace('IPA','DI Water')},{...args,actual:actual.replace('徹底','不徹底')},{...args,source:source+' changed'},{...args,edition:'f'.repeat(64)},{...args,page:6},{...args,expected:' arbitrary'}])assert.equal(cleanCurrentApprovedBodyTargetEquivalent(bad),false);
});

test('TEOS p4 aggregate native strips require each exact original raster operator, not a fictitious aggregate XObject',async()=>{
 const {cleanOriginalStripOwners}=await import('./clean-derived-current-source-proof.mjs'),{default:records}=await import('../src/current-photo-source-reading-a1-third.json',{with:{type:'json'}}),{OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const p=packs.find(x=>x.id==='amat-p5000-rit-teos'),s=records.entries.find(x=>x.edition===p.rawSHA&&x.page===4),list={fnArray:Array(s.compositeRasterProof.operatorCount),argsArray:Array(s.compositeRasterProof.operatorCount)},values=[];
 for(const o of s.objects)for(const [i,k,b,t]of o.parts){list.fnArray[i]=k===0?OPS.paintImageXObject:OPS.paintInlineImageXObject;list.argsArray[i]=k===0?['native',o.width,1]:[{width:o.width,height:1}];values.push({i,box:[o.box[0],b,o.box[2],t]});}
 values.sort((a,b)=>a.i-b.i);const rasters=values.map(o=>o.box),receipts=values.map(o=>({operatorIndex:o.i,expected:1,bound:1,malformed:false}));
 assert(!s.objects.every(o=>rasters.some(b=>JSON.stringify(b)===JSON.stringify(o.box))),'old one-XObject expectation rejects genuine strip source');
 assert.deepEqual(cleanOriginalStripOwners(s,list,OPS,rasters,receipts).map(o=>o.count),[233,230]);
 const wrong=structuredClone(rasters);wrong[4][1]+=.1;assert.equal(cleanOriginalStripOwners(s,list,OPS,wrong,receipts),null);assert.equal(cleanOriginalStripOwners(s,list,OPS,rasters.slice(1),receipts),null);
 const bad=structuredClone(list);bad.fnArray[values[0].i]=OPS.paintImageMaskXObject;assert.equal(cleanOriginalStripOwners(s,bad,OPS,rasters,receipts),null);
});

test('TEL RIE original typed graphic exception keeps only independently proven local rects',async()=>{
 const {cleanProtectedLocalGraphicRects}=await import('./clean-derived-current-source-proof.mjs'),{readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs'),p=packs.find(x=>x.id==='tel-rie-pc'),q=readRetainedSearchablePage(p,1).record;
 const owners=q.photos.filter(o=>o.localGraphicRects);assert.equal(owners.length,2);
 for(const o of owners){
  assert(!o.localGraphicRects.every(Array.isArray),'old coordinate-only expectation rejects genuine typed source');
  assert.deepEqual(cleanProtectedLocalGraphicRects(o),o.localGraphicRects.map(x=>x.rect));
  for(const bad of [{...o.localGraphicRects[0],rect:[0,0,1,1]},{...o.localGraphicRects[0],positionEvidenceSHA:'foreign'},{...o.localGraphicRects[0],afterCropRGBASHA:o.localGraphicRects[0].sourceCropRGBASHA}])assert.equal(cleanProtectedLocalGraphicRects({...o,localGraphicRects:[bad]}),null);
 }
 assert.deepEqual(cleanProtectedLocalGraphicRects(q.photos.find(o=>!o.localGraphicRects)),[]);
});

test('actual exact TEOS and TEL RIE originals independently bind every raster and protected owner before any preview',{skip:!fixtures},async()=>{
 const {getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{readCleanDerivedPageSourceExpectation}=await import('./clean-derived-current-source-proof.mjs'),{readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs');
 for(const [id,page,rasters,owners]of [['amat-p5000-rit-teos',4,463,2],['tel-rie-pc',1,22,22]]){
  const p=packs.find(x=>x.id===id),input=await readFile(fixtures+'/'+id+'.pdf');assert.equal(H(input),p.rawSHA);
  const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),task=getDocument({data:new Uint8Array(input),verbosity:VerbosityLevel.ERRORS});try{const pg=await(await task.promise).getPage(page),r=await readCleanDerivedPageSourceExpectation(p,prior.body[page-1],pg,page);assert.equal(r.native.rasters,rasters);assert.equal(r.native.owners.length,owners);assert.equal(r.native.unboundRaster,0);}finally{await task.destroy();}
 }
});

test('Fo20 exact current native whole approved target may move word boundaries without accepting unapproved or missing meaning',async()=>{
 const {cleanApprovedNativeWholeEquivalent}=await import('./clean-derived-current-source-proof.mjs'),{readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs'),{readAcceptedPageAssociation}=await import('../src/reviewed-accepted-page-associations.mjs'),{default:publicPhrases}=await import('../src/public-technical-phrase-pack.json',{with:{type:'json'}});
 const p=packs.find(x=>x.id==='foamtec-20'),page=6,e=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).body[page-1],ids=[6,7],source=ids.map(i=>e.lines[i]).join(' '),a=readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body-group',source}),q={source:e.lines.slice(),target:e.result.slice()},rows=publicPhrases.find(x=>x.group==='foamtec-20-role-v8-6-7').rows;
 for(const r of rows)q.target[r.index]=r.target;
 assert.equal(H(q.target[6].replace(/\s/gu,'')),'c172aba746d5b596ddb203391aa613211ef04a604fd4d35ff44bc223a73ef190');assert.equal(H(q.target[7].replace(/\s/gu,'')),'e5f518d99c3081245cf95483cc52c8c691c10aa392880d1749fe8f2a67f00fd8');assert.equal(q.target.slice(6,8).join(''),a.translation);
 const g={ordinals:ids,sourceSHA:a.sourceSHA,targetSHA:a.targetSHA,evidenceSHA:a.evidenceSHA},args={edition:p.rawSHA,page,expected:e,actual:q,groups:[g]};
 assert.deepEqual([...cleanApprovedNativeWholeEquivalent(args)],ids);
 for(const changes of [{groups:[]},{groups:[{...g,evidenceSHA:'f'.repeat(64)}]},{edition:'f'.repeat(64)},{page:5},{actual:{...q,target:q.target.map((s,i)=>i===6?s.replace('完整遵循','') :s)}},{actual:{...q,target:q.target.map((s,i)=>i===6?s.replace('豐美國際','') :s)}},{actual:{...q,source:q.source.map((s,i)=>i===6?s+' changed':s)}},{expected:{...e,result:e.result.map((s,i)=>i===6?'任意翻譯':s)}}])assert.equal(cleanApprovedNativeWholeEquivalent({...args,...changes}).size,0);
});

test('native selected refusal reports only required current flags and first closed owner proof stage',async()=>{
 const {cleanNativeSelectedProofDiagnostic}=await import('./clean-derived-current-source-proof.mjs'),edition='a'.repeat(64),page=1,secret='private raw text';
 const result=cleanNativeSelectedProofDiagnostic(edition,page,{flags:{page:'1',ready:'true',imagesReady:'true',updating:'false',extra:secret},completion:{schema:'current-native-page-completion-v1',edition,page,state:'placement-held',groups:[{kind:'row',members:[20,secret],state:'placement-held',readingState:'reading-screen-clear',associationState:'verified-current',placementState:'held',source:secret}]}});
 assert.deepEqual(result,{pageCurrent:true,ready:true,imagesReady:true,updating:false,preparedNativeSHA:false,completionSchema:true,completionEdition:true,completionPage:true,completionState:'placement-held',firstHeldGroup:{kind:'row',members:[20],state:'placement-held',readingState:'reading-screen-clear',associationState:'verified-current',placementState:'held'}});assert(!JSON.stringify(result).includes(secret));
 const {ordinaryVisualHoldKind}=await import('../src/ordinary-visual-completion.mjs');assert.equal(ordinaryVisualHoldKind('native-ordinary-current-source-pending'),'native-ordinary-current-source-pending');assert.equal(ordinaryVisualHoldKind(secret),null);
});

test('Fo35 exact verified current full corporate wordmark replaces only obsolete partial image-source oracle',async()=>{
 const {currentReviewedWordmarkExpectedReading}=await import('./clean-derived-current-source-proof.mjs'),{readFreshReviewedGraphicSource}=await import('../src/fresh-reviewed-graphic-source.mjs'),{default:sources}=await import('../src/current-photo-source-reading-a1-third.json',{with:{type:'json'}});
 const p=packs.find(x=>x.id==='foamtec-35'),e=sources.entries.find(x=>x.id===p.id&&x.page===1),image=(await import('../src/reviewed-results-pack.mjs')).readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).images[0],sections=structuredClone(p.nativeSkeleton),raster=e.objects.map(o=>o.box.slice()),named=e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),inventory={...e.inventory},doc={fileDigest:p.rawSHA,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory};
 const proof=readFreshReviewedGraphicSource({doc,page:1,bytes:p.rawBytes,revision:['clean-source-wordmark'],current:()=>true,overridden:()=>false});
 assert.equal(image.lines[0],'International');assert.ok(proof?.current());
 const expected=currentReviewedWordmarkExpectedReading(image,proof,doc,1);
 assert.deepEqual(expected.lines,proof.section.lines);assert.deepEqual(expected.result,proof.section.result);assert.equal(expected.imageReview.images,3);
 assert.equal(currentReviewedWordmarkExpectedReading({...image,lines:['foreign',...image.lines.slice(1)]},proof,doc,1).lines[0],'foreign');
 assert.equal(currentReviewedWordmarkExpectedReading(image,proof,{...doc},1),image);named[0].operatorIndex++;assert.equal(currentReviewedWordmarkExpectedReading(image,proof,doc,1),image);
});
test('current Fo22 required Grit and exact Utah approved title supersede only obsolete same-source oracle targets',async()=>{
 const {cleanCurrentApprovedBodyTargetEquivalent}=await import('./clean-derived-current-source-proof.mjs'),{readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 for(const [id,page,n,digest] of [['foamtec-22',4,5,'b73ed06d6b7fc37c55abf2773c2906df2fab53a54588d9d0a29cb72645693002'],['kla-tencor-utah',1,3,'7042334015d7fa5d690a7698c707a5539218d75e6c197170a51ef2f34d62ac79']]){
  const p=packs.find(x=>x.id===id),body=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).body[page-1],source=body.lines[n],expected=body.result[n],actual=id==='foamtec-22'?projectRequiredTerminology(source,expected):expected.replace('（SOP）','（Profilometer SOP）'),args={edition:p.rawSHA,page,source,expected,actual};
  assert.equal(H(actual.normalize('NFC').replace(/\s/gu,'')),digest);assert.equal(cleanCurrentApprovedBodyTargetEquivalent(args),true,id);
  for(const bad of [{...args,source:source+'changed'},{...args,page:page+1},{...args,edition:'f'.repeat(64)},{...args,expected:'任意'},{...args,actual:actual.replace('280','360').replace('SOP','錯誤')},{...args,actual:'錯誤'}])assert.equal(cleanCurrentApprovedBodyTargetEquivalent(bad),false);
 }
});

test('complete native Fo11 identity follows the exact current prepared artifact, not former descriptor pixel masks or target point size',async()=>{
 const {preparedFo11MountedIdentity,exactFo11PreservedLiteralOccurrences,isCompletePreparedFo11Expectation}=await import('./clean-derived-current-source-proof.mjs');
 const edition=packs.find(x=>x.id==='foamtec-11').rawSHA,flags={page:'1',ready:'true',imagesReady:'true',updating:'false',preparedNativeSHA:'a'.repeat(64),fontScale:'0.8',width:'517'};
 assert.equal(preparedFo11MountedIdentity(1,flags),true);
 assert.equal(preparedFo11MountedIdentity(1,{...flags,fontScale:'1.7',width:'1001'}),true);
 for(const bad of [{...flags,preparedNativeSHA:''},{...flags,updating:'true'},{...flags,page:'2'},{...flags,imagesReady:'false'}])assert.equal(preparedFo11MountedIdentity(1,bad),false);
 assert.equal(isCompletePreparedFo11Expectation({sha:edition,pages:1},edition),false,'cloned expectation has no registered original source custody');
 const literal=['HT4536DS-10','HT4540S-10','5-10 ea.'],source='HT4536DS-10  5-10 ea. HT4540S-10 5-10 ea.';
 assert.equal(exactFo11PreservedLiteralOccurrences(source,'HT4540S-10 5-10 ea. 中文 HT4536DS-10 5-10 ea.',literal),true);
 assert.equal(exactFo11PreservedLiteralOccurrences(source,'HT4540S-10 5-10 ea. 中文 HT4536DS-10',literal),false);
 assert.equal(exactFo11PreservedLiteralOccurrences(source,'HT4540S-10 5-10 ea. 中文 HT4536DS-10 5-10 ea. HT4536DS-10',literal),false);
 if(process.env.FOAMTEC11_ORIGINAL){const input=await readFile(process.env.FOAMTEC11_ORIGINAL),a=await readCleanDerivedSourceExpectation({sha:edition,bytes:input.length,pages:1,input});assert.equal(isCompletePreparedFo11Expectation(a,edition),true);assert.equal(isCompletePreparedFo11Expectation({...a},edition),false);assert.equal(isCompletePreparedFo11Expectation(a,'b'.repeat(64)),false);}
});

test('exact Yale toolbar retained oracle omitted the authored leading closing punctuation; only current source-bound approved target can supersede it',async()=>{
 const {cleanCurrentApprovedBodyTargetEquivalent}=await import('./clean-derived-current-source-proof.mjs'),{readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs'),{readCurrentProfilometerToolbarRecipe}=await import('../src/publisher-profilometer-ui-relations.mjs');
 const d=packs.find(x=>x.id==='yale-kla-p7'),p=3,source=d.body[p-1].lines[11],expected=readRetainedSearchablePage(d,p).body.result[11],actual=readCurrentProfilometerToolbarRecipe(source,d.body[p-1].lines,{edition:d.rawSHA,page:p}).target,args={edition:d.rawSHA,page:p,source,expected,actual};
 assert.equal(H(expected),'f85c4de3e1eb0f880d3fb8009474fa086c844a868a8ec37cdf20d0d2997e4cd0');assert.equal(H(actual),'7c87a69484b29f3bb550054a7c8991b347b41b0ee10a215cc28f990a0fa93bc4');assert.equal(cleanCurrentApprovedBodyTargetEquivalent(args),true);
 for(const bad of [{...args,page:4},{...args,source:source+' changed'},{...args,edition:'f'.repeat(64)},{...args,expected:'unknown prior'},{...args,actual:actual.replace('配方','設定')}])assert.equal(cleanCurrentApprovedBodyTargetEquivalent(bad),false);
});

test('UIC p4 current independent reflected source yields the exact five actual reading owners, not the old incomplete two',async()=>{
 const {currentReviewedUICReflectedExpectedReading}=await import('./clean-derived-current-source-proof.mjs'),{default:sources}=await import('../src/current-photo-source-reading-a1-third.json',{with:{type:'json'}});
 const p=packs.find(x=>x.id==='uic-kla-p7'),e=sources.entries.find(x=>x.id===p.id&&x.page===4),image=(await import('../src/reviewed-results-pack.mjs')).readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).images[3],sections=structuredClone(p.nativeSkeleton),raster=e.objects.map(o=>o.box.slice()),named=e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),inventory={...e.inventory},anchor=[370.119,245.74,434.8,310.86],reflected=[{operatorIndex:1249,name:'img_p3_6',width:215,height:216,anchor,matrix:[-64.681,0,0,65.12,434.8,245.74]}],doc={fileDigest:p.rawSHA,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory,protectedReflectedRasterOwnersAt:()=>reflected};
 assert.equal(currentReviewedUICReflectedExpectedReading(image,doc,p.rawBytes,4),image);raster.push(anchor.slice());
 const got=currentReviewedUICReflectedExpectedReading(image,doc,p.rawBytes,4);assert.deepEqual(got.lines.slice(0,4),['FOCUS','ON','STAGE VAC','OFF']);assert.equal(H(got.lines.join(' ').normalize('NFC').replace(/\s/gu,'')),'29d8017bf239160ffec75777b2c72b07c18a887ac67473b46bd32ae6eb0398ca');assert.equal(got.imageReview.labels,5);
 assert.equal(currentReviewedUICReflectedExpectedReading({...image,result:['錯誤',image.result[1]]},doc,p.rawBytes,4).imageReview.labels,2);
 reflected[0].operatorIndex++;assert.equal(currentReviewedUICReflectedExpectedReading(image,doc,p.rawBytes,4),image);
});

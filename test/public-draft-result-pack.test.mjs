import {assertExactRetiredAuthoredFrame} from './retired-authored-frame-fixture.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readBundledDraftResult,publishedReviewedResults} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage as currentArchive} from '../src/retained-searchable-archive.mjs';
import {readExactAuthoredTailVariant} from '../src/exact-authored-tail-variant.mjs';
test('actual same-edition bundled draft uses previous source/target and graphic readings but never grants reviewed or paint authority',()=>{
 const p=packs[0],sections=p.body.map(r=>({label:r.label,units:r.lines.map(s=>({text:s,orig:s}))}));
 const args={source:{id:p.id,key:p.edition},origin:verifiedCanonicalPublicSourceOrigin(p.rawSHA,p.rawBytes,p.pages),sections,recipe:p.recipe};
 const value=readBundledDraftResult(args);assert.equal(value.body.length,18);assert.equal(value.images.length,18);assert.equal(value.body[11].result.filter(x=>x.includes('豐美國際')).length,1);assert.equal(value.body.reduce((n,r)=>n+r.lines.length,0),274);assert.equal(p.images.reduce((n,r)=>n+r.lines.length,0),22);assert.equal(p.images.reduce((n,r)=>n+r.lines.length,0)+p.sourceVisualReviewAmendment.pages.reduce((n,r)=>n+r.oldImageReceipt.lines.length-p.images[r.page-1].lines.length,0),58);const current=currentArchive(p,11);assert.ok(current?.record.localGraphicReview);assert.deepEqual(value.images[10],current.images);assert.equal(value.images.reduce((n,r)=>n+r.lines.length,0),p.images.reduce((n,r)=>n+r.lines.length,0)-p.images[10].lines.length+current.images.lines.length);
 assert.equal(value.automaticStore,false);assert.equal(value.paintAuthority,false);assert.equal(value.distribution,'draft');assert.equal(publishedReviewedResults.length,0);
 for(const bad of [{recipe:'0'.repeat(64)},{origin:{...args.origin,sha256:'0'.repeat(64)}},{origin:{...args.origin,bytes:p.rawBytes+1}},{origin:{...args.origin,pages:17}},{origin:{...args.origin,url:'https://wrong.invalid/'}},{origin:{...args.origin,id:'wrong'}},{source:{...args.source,key:'0'.repeat(64)}},{sections:sections.slice(1)},{packs:[p,p]},{packs:[{...p,automaticStore:true}]},{packs:[{...p,paintAuthority:true}]}])assert.equal(readBundledDraftResult({...args,...bad}),null);
 sections[5].units[0].orig+=' mutated';assert.equal(readBundledDraftResult(args),null);sections[5].units[0].orig=sections[5].units[0].text;
 value.body[0].result[0]='not authoritative mutation';assert.notEqual(readBundledDraftResult(args).body[0].result[0],value.body[0].result[0]);
});
test('exact raw draft reads current terminology before geometry, holding the older first-page bitmap without discarding it',async()=>{
 const {readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs'),{default:frames}=await import('../src/public-draft-first-preview.mjs');const p=packs[0];assert.equal(p.id,'foamtec-08');
 const a={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},v=readEarlyBundledDraft(a);
 assert.equal(v.body.length,18);assert.equal(v.images.length,18);assert.equal(v.frame,null);assert.equal(v.paintAuthority,false);assert.equal(v.automaticStore,false);
 assert.equal(v.body[0].result[14],'真空腔室零組件：');assert.ok(frames.some(f=>f.edition===p.rawSHA&&f.schema==='public-draft-first-preview-v1'&&f.saveAuthority===false&&f.paintAuthority===false),'prior actual frame remains stored, not relabelled current');
 assert.equal(readEarlyBundledDraft({...a,sha:'0'.repeat(64)}),null);assert.equal(readEarlyBundledDraft({...a,bytes:p.rawBytes+1}),null);assert.equal(readEarlyBundledDraft({...a,recipe:'0'.repeat(64)}),null);assert.ok(readEarlyBundledDraft({...a,frames:[]}));assert.equal(readEarlyBundledDraft({...a,packs:[{...p,allowReadingOnly:false}],frames:[]}),null);
});
test('actual other exact-edition draft reading may appear before lazy geometry even without a cached frame, never as a live native/Save frame',async()=>{
 const {readEarlyBundledDraft,readBundledNativeSkeleton,readBundledCompletedVisualFrame}=await import('../src/reviewed-results-pack.mjs');
 for(const p of packs.filter(p=>p.allowReadingOnly)){
  const a={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},early=readEarlyBundledDraft(a);assert.ok(early);if(p.id==='mit-lam-rainbow')assert.equal(early.frame.placementIncomplete,true);else {assert.equal(early.frame,null);if(p.id==='foamtec-15'){const {default:frames}=await import('../src/public-draft-first-preview.mjs');assert.ok(p.sourceVisualReviewAmendment.pages.some(r=>r.page===1));assert.ok(frames.some(f=>f.edition===p.rawSHA&&f.schema==='public-draft-first-preview-v1'&&f.placementIncomplete===true&&f.paintAuthority===false),'old incomplete bitmap retained but not reused after exact native-only figure correction');}const accepted={'foamtec-13':[1,2,4,5,6],'foamtec-02':[3,4],'foamtec-03':[4,7,8,9],'foamtec-09':[1,2,3]};if(accepted[p.id]){for(const page of accepted[p.id]){if(await assertExactRetiredAuthoredFrame(p,page,early))continue;assert.ok(early.completedFramePages.includes(page),'prior verified active frame must remain reusable');}const extra=early.completedFramePages.filter(page=>!accepted[p.id].includes(page));for(const page of extra){const f=await readBundledCompletedVisualFrame(early,page,{body:early.body[page-1],image:early.images[page-1],geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current(),'new completed frame must actually reopen with exact source and verified reading');assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);}}}assert.equal(early.paintAuthority,false);if(p.id==='asml-cornell-job-programming'){const {default:frames}=await import('../src/public-draft-first-preview.mjs');assert.ok(frames.some(f=>f.edition===p.rawSHA&&f.paintAuthority===false),'prior actual image preserved but not relabelled after reading correction');}
  const skeleton=await readBundledNativeSkeleton(early.lazySource,a);assert.equal(skeleton.sections.length,p.pages);
  assert.equal(await readBundledNativeSkeleton({},a),null);assert.equal(await readBundledNativeSkeleton(early.lazySource,{...a,sha:'0'.repeat(64)}),null);
  const sections=skeleton.sections;const origin=verifiedCanonicalPublicSourceOrigin(p.rawSHA,p.rawBytes,p.pages);
  assert.ok(readBundledDraftResult({source:null,origin,sections,recipe:p.recipe}));
  assert.equal(readBundledDraftResult({source:{id:'wrong',key:p.edition},origin,sections,recipe:p.recipe}),null);
  assert.equal(readEarlyBundledDraft({...a,packs:[{...p,allowReadingOnly:false}],frames:[]}),null);
  const pending=p.body.flatMap(r=>r.lines.filter((_,i)=>r.unresolved?.[i]));
  if(p.id==='foamtec-11')assert.deepEqual(pending,['inside of the chamber that is very difficult to remove. This layer is so difficult to remove that many users elect to merely wet wipe the chamber. The film is so tough and time consuming to remove with ScotchBrite™','that would be introduced by ScotchBrite™.','HT4790','HT5790S']);
  else if(p.id==='foamtec-09')assert.deepEqual(pending,['ER ON ESC AND OXIDE RESIDUES ON CHAMBER WALL','RECOMMEND: PERFORM A ROUND OF 2-3 PM’S ON SAME TOOL TO']);
  else if(p.id==='foamtec-35')assert.deepEqual(pending,['metal-etch-chamber-pm.doc','ScotchBrite®, 40 grit sand paper, wire mesh, scrapers, IPA and Texwipes']);
  else if(p.id==='amat-wxp-wxz-correct')assert.equal(pending.length,9);
  else if(p.sourceOnlyBatchCapture){assert.equal(p.body.filter(r=>!r.unresolved).length,0);assert.equal(p.body.reduce((n,r)=>n+r.lines.filter((x,i)=>r.unresolved[i]&&r.result[i]===x&&/[A-Za-z]{3}\s+[A-Za-z]{3}/u.test(x)).length,0),0);}
  else assert.deepEqual(pending,[]);
 }
});
test('draft-only distribution never changes empty approved pack admission',async()=>{
 const {applyReviewedResult}=await import('../src/reviewed-results-pack.mjs');
 const p=packs.find(x=>x.id==='mit-lam-rainbow');const sections=p.body.map(r=>({label:r.label,units:r.lines.map(s=>({text:s,orig:s}))}));
 assert.equal(await applyReviewedResult({source:{id:p.id,key:p.edition},sections,packs:[],prove:()=>{throw Error('no approved pack must not prove');}}),null);
});

test('all 51 canonical public editions have actual prior draft data and current page metadata, not a fabricated native frame',()=>{assert.equal(packs.length,51);assert.equal(packs.reduce((n,p)=>n+p.pages,0),384);assert.equal(packs.filter(p=>p.sourceOnlyBatchCapture).length,40);assert.equal(packs.filter(p=>p.sourceOnlyBatchCapture).reduce((n,p)=>n+p.body.reduce((m,r)=>m+r.lines.length,0),0),5410);assert.ok(packs.every(p=>p.paintAuthority===false&&p.automaticStore===false&&p.nativeSkeleton.length===p.pages));});

test('the actually captured Fo13 current first page is a reusable draft bitmap, not native or Save authority',async()=>{
 const {readEarlyBundledDraft,validateCompletedVisualFrameRecord}=await import('../src/reviewed-results-pack.mjs'),{default:frames}=await import('../src/public-draft-first-preview.mjs'),{createHash}=await import('node:crypto'),p=packs.find(q=>q.id==='foamtec-13'),r=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 const f=frames.find(x=>x.edition===p.rawSHA&&x.page===1&&x.schema==='public-draft-page-frame-v1');assert.ok(validateCompletedVisualFrameRecord(f,p));assert.equal(r.frame,null);assert.deepEqual(r.completedFramePages,[1,2,4,5,6]);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(r.body.length,6);for(const side of ['before','after'])assert.equal(createHash('sha256').update(Buffer.from(f[side],'base64')).digest('hex'),f[side+'SHA']);
});

test('device diagram Top beside Bottom and Edge uses the exact positional Chinese relation rather than clothing',async()=>{
 const {createHash}=await import('node:crypto'),H=x=>createHash('sha256').update(x).digest('hex'),{default:historical}=await import('../src/public-historical-draft-catalog.json',{with:{type:'json'}});
 const p=packs.find(x=>x.id==='foamtec-13'),r=p.body[1],i=r.lines.indexOf('Top');
 assert.deepEqual(r.lines.slice(i,i+3),['Top','Bottom','Edge']);assert.equal(r.result[i],'頂部');
 const h=historical.rows.filter(x=>x.edition===p.rawSHA&&x.page===2&&x.ordinal===i&&x.sourceSHA===H('Top'));
 assert.equal(h.length,1);assert.equal(h[0].target,'頂部');assert.equal(h[0].targetSHA,H('頂部'));
});

test('exact complete safety instruction retains the same natural target in historical, primary reading and current draft without paint authority',async()=>{
 const {createHash}=await import('node:crypto'),H=x=>createHash('sha256').update(x).digest('hex'),{default:primary}=await import('../src/public-reconstructed-body-catalog.json',{with:{type:'json'}}),{default:history}=await import('../src/public-historical-draft-catalog.json',{with:{type:'json'}});
 const p=packs.find(x=>x.id==='foamtec-13'),r=p.body[1],i=12,source=r.lines[i],target=r.result[i],catalog=primary.find(x=>x.edition===p.rawSHA&&x.page===2),mark=catalog.primaryGroups[0].rows[0],member=catalog.members[0];
 assert.match(source,/safety guidelines.*PPE.*safety goggles/u);assert.match(target,/護目鏡/u);assert.equal(mark.sourceSHA,H(source));assert.equal(member.sourceSHA,H(source));assert.equal(mark.target,target);assert.equal(member.target,target);assert.equal(mark.targetSHA,H(target));assert.equal(member.targetSHA,H(target));assert.equal(mark.literal,false);
 const h=history.rows.find(x=>x.edition===p.rawSHA&&x.page===2&&x.ordinal===i);assert.equal(h.target,target);assert.equal(h.targetSHA,H(target));assert.equal(p.paintAuthority,false);assert.equal(p.automaticStore,false);
});

test('TEL exact retained safety reading chooses acid-resistant gloves and correct equipment modules, not medical or baking objects',async()=>{
 const {createHash}=await import('node:crypto'),H=x=>createHash('sha256').update(x).digest('hex'),{default:primary}=await import('../src/public-reconstructed-body-catalog.json',{with:{type:'json'}}),{default:history}=await import('../src/public-historical-draft-catalog.json',{with:{type:'json'}});
 const p=packs.find(x=>x.id==='tel-lithius-pm');
 for(const [page,ordinal,meaning] of [[3,3,/耐酸手套/u],[9,5,/烘烤爐組/u],[13,7,/搬運機械手臂/u]]){
  const row=p.body[page-1],source=row.lines[ordinal],target=row.result[ordinal],pin=primary.find(x=>x.edition===p.rawSHA&&x.page===page).primaryGroups.flatMap(g=>g.rows).find(x=>x.index===ordinal),h=history.rows.find(x=>x.edition===p.rawSHA&&x.page===page&&x.sourceSHA===H(source));
  assert.match(target,meaning);assert.equal(pin.sourceSHA,H(source));assert.equal(pin.target,target);assert.equal(h.target,target);assert.equal(h.targetSHA,H(target));assert.equal(h.sourceOnly,true);assert.ok(!/心電圖手套|烤箱堆/u.test(target));
 }
});

 test('every exact current terminology amendment reaches early and hydrated reading; historical source and paint authority stay separate',async()=>{
 const {readEarlyBundledDraft,validateInstalledBodyReadingAmendments}=await import('../src/reviewed-results-pack.mjs'),{createHash}=await import('node:crypto'),H=x=>createHash('sha256').update(x).digest('hex');
 const {readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs'),{readRetainedOxsCombinedPage}=await import('../src/retained-oxs-combined-archive.mjs');
 const amended=packs.filter(p=>p.draftAmendmentProvenance);assert.equal(amended.length,29);assert.equal(amended.reduce((n,p)=>n+p.draftAmendmentProvenance.rows.length,0),55); // five new exact operational repairs supersede three prior latest-only receipts; all historical rows are retained in draftAmendments.
 for(const p of amended){assert.ok(validateInstalledBodyReadingAmendments(p),p.id);const a={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},early=readEarlyBundledDraft(a),sections=(await (await import('../src/reviewed-results-pack.mjs')).readBundledNativeSkeleton(early.lazySource,a)).sections,hydrated=readBundledDraftResult({source:{id:p.id,key:p.edition},origin:verifiedCanonicalPublicSourceOrigin(p.rawSHA,p.rawBytes,p.pages),sections,recipe:p.recipe});assert.ok(early&&hydrated,p.id);assert.equal(early.paintAuthority,false);assert.equal(hydrated.automaticStore,false);
  for(const r of p.draftAmendmentProvenance.rows){const key=p.id+':'+r.page+':'+r.ordinal,source=p.body[r.page-1].lines[r.ordinal],t=p.body[r.page-1].result[r.ordinal];assert.equal(H(source),r.sourceSHA,key);assert.equal(H(r.oldTarget),r.oldTargetSHA,key);assert.equal(H(t),r.targetSHA,key);const exact=readRetainedSearchablePage(p,r.page)??readRetainedOxsCombinedPage(p,r.page);let ordinal=r.ordinal;if(p.rawSHA==='0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a'&&r.page===1){const variant=readExactAuthoredTailVariant(p,r.page);assert.ok(variant&&exact?.effectiveSourceVariant);assert.ok(![3,4].includes(ordinal));ordinal=ordinal<3?ordinal:ordinal-2;assert.equal(variant.body.lines[ordinal],source,key+' exact original source mapping');}const current=exact?.body.result[ordinal]??t;if(current!==t){assert.ok(exact?.body.lines[ordinal]===source&&early.completedFramePages.includes(r.page)&&hydrated.completedFramePages.includes(r.page)&&(exact.rows??exact.searchRows??[]).some(x=>(x.memberOrdinals??[x.rowId]).includes(ordinal)),key+' independently exact archive supersession');}assert.equal(early.body[r.page-1].result[ordinal],current,key);assert.equal(hydrated.body[r.page-1].result[ordinal],current,key);assert.notEqual(r.oldTargetSHA,r.targetSHA,key);}
 }
 const p=amended.find(x=>x.id==='foamtec-16'),a={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe};for(const mutate of [q=>{q.draftAmendmentProvenance.rows[0].sourceSHA='0'.repeat(64)},q=>{q.draftAmendmentProvenance.paintAuthority=true},q=>{q.draftAmendments.pop()},q=>{const r=q.draftAmendmentProvenance.rows[0];q.body[r.page-1].result[r.ordinal]='別的產品';r.targetSHA=H('別的產品');q.draftAmendments[q.draftAmendments.length-q.draftAmendmentProvenance.rows.length][3]=r.targetSHA;},q=>{const r=q.draftAmendmentProvenance.rows[0];q.nativeSkeleton[r.page-1].units[r.ordinal].orig+=' changed';}]){const q=structuredClone(p);mutate(q);q.draftAmendmentSHA=H(JSON.stringify(q.draftAmendmentProvenance));assert.equal(validateInstalledBodyReadingAmendments(q),false);assert.equal(readEarlyBundledDraft({...a,packs:[q]}),null);}
});

test('Fo16 independently inspected exact image sources retire legacy OCR noise, preserve old audit and show only unplaced real image readings',async()=>{
 const {readEarlyBundledDraft,validateInstalledVisualSourceReview}=await import('../src/reviewed-results-pack.mjs'),{readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs'),{createHash}=await import('node:crypto'),H=v=>createHash('sha256').update(v).digest('hex'),p=packs.find(x=>x.id==='foamtec-16'),r=p.sourceVisualReviewAmendment,a={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe};
 assert.ok(validateInstalledVisualSourceReview(p));
 const early=readEarlyBundledDraft(a),sections=p.body.map(b=>({label:b.label,units:b.lines.map(s=>({text:s,orig:s}))})),hydrated=readBundledDraftResult({source:{id:p.id,key:p.edition},origin:verifiedCanonicalPublicSourceOrigin(p.rawSHA,p.rawBytes,p.pages),sections,recipe:p.recipe});
 for(const v of [early,hydrated]){
  assert.ok(v);assert.equal(v.paintAuthority,false);assert.equal(v.automaticStore,false);
  assert.deepEqual(v.images[0].lines,['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces']);
  assert.deepEqual(v.images[0].result,['豐美國際','Wilshire 污染管制部','清潔關鍵表面']);
  assert.deepEqual(v.images.map(x=>x.imageReview.unplaced),[0,0,0,0,0,0,0]);const cover=readRetainedSearchablePage(p,1);assert.ok(cover?.record.capturedGraphicReview);assert.equal(cover.record.graphics.length,3);assert.ok(cover.record.capturedGraphicReview.photoWitness.every(x=>x.changedPixels===0&&x.sourceCropRGBASHA===x.afterCropRGBASHA));assert.deepEqual(v.images[0],cover.images);
  assert.deepEqual(p.images.map(x=>x.imageReview.graphicSourceUnknown),[0,1,0,2,0,0,1],'original reviewed-source audit remains intact');
  assert.deepEqual(v.completedFramePages,[1,2,3,4,5,6,7]);
  for(const [page,unknown] of [[2,1],[4,2],[7,1]]){const proof=readRetainedSearchablePage(p,page);assert.ok(proof?.record.photoOnly);assert.equal(proof.unreadableFinePrint.length,unknown);assert.match(v.images[page-1].label,/原圖極小字無法可靠辨讀，保留原標示/u);assert.deepEqual(v.images[page-1],proof.images);}
  assert.deepEqual(v.images.map(x=>x.imageReview.graphicSourceUnknown),[0,0,0,0,0,0,0],'only installed exact photo dispositions supersede the historical unknown count');
  assert.ok(v.images.every(x=>!x.labelBoxes&&!x.publicImageSourceReadings&&!x.publicImageOcrObservations));
  assert.equal(v.body[0].result[16],'2.5 小時，使用豐美國際保養套件搭配去離子水。');assert.deepEqual(v.body[1].result.slice(13,15),['圖 2：豐美國際產品置於盛有去離子水的小容器內。','圖 1：使用防護罩覆蓋靜電吸盤（ESC）。']);assert.equal(v.body[6].result[3],'累積的有害廢棄物總量');
 }
 assert.equal(early.frame,null);assert.equal(r.sourceCaptureSHA,p.captureSHA);assert.equal(r.pages.reduce((n,p)=>n+p.rows.length,0),117);assert.equal(r.pages.reduce((n,p)=>n+p.rows.filter(r=>r.state==='native-reference-ocr-retired').length,0),62);
 assert.ok(r.pages.every(p=>H(JSON.stringify(p.oldImageReceipt))===p.oldImageReceiptSHA));
 assert.equal(r.pages[6].sourceXObjects.find(x=>x.xref===38).topBasedPageRects[0][2]<p.nativeSkeleton[6].units[3].boxes[0].x,true);
 for(const mutate of [q=>delete q.sourceVisualReviewAmendment,q=>q.sourceVisualReviewAmendment.pages[0].sourceVisualReadings[0].pixelBox[0]++,q=>q.sourceVisualReviewAmendment.pages[1].remainingUncertain.pop(),q=>q.sourceVisualReviewAmendment.pages[5].oldImageReceipt.result[0]='altered',q=>q.sourceVisualReviewAmendment.paintAuthority=true,q=>q.images[0].result[0]='unverified',q=>q.body[1].result[14]='changed',q=>q.images[0].labelBoxes=[{i:0,box:[0,0,1,1],figure:[0,0,2,2]}]]){
  const bad=structuredClone(p);mutate(bad);assert.equal(validateInstalledVisualSourceReview(bad),false);assert.equal(readEarlyBundledDraft({...a,packs:[bad]}),null);
 }
});

test('Cornell direct embedded source correction preserves every old reading and exact unresolved observation without inventing placement',async()=>{
 const {readEarlyBundledDraft,validateInstalledPartialVisualSourceReview,validateInstalledImageReadingCorrections}=await import('../src/reviewed-results-pack.mjs'),p=packs.find(x=>x.id==='asml-cornell-job-programming'),r=p.sourceVisualPartialReadingAmendment,a={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe};
 assert.equal(r.pages.length,14);assert.equal(r.pages.reduce((n,p)=>n+p.rows.length,0),253);assert.ok(validateInstalledPartialVisualSourceReview(p));assert.ok(validateInstalledImageReadingCorrections(p),'separate previous actual page7 review unchanged');
 const v=readEarlyBundledDraft(a);assert.ok(v);assert.equal(v.frame,null);assert.equal(v.paintAuthority,false);assert.equal(v.automaticStore,false);
 assert.equal(p.images[1].result[9],'直徑：4 inch－100.0 mm');assert.equal(p.images[1].result[12],'鏡頭縮小倍率：4x');assert.equal(p.images[13].result[26],'數值孔徑：0.57');assert.equal(p.images[13].result[20],'能量 [mJ/cm2]：22.00');
 assert.ok(p.images[13].imageReview.uncertain>0);assert.ok(p.images[13].imageReview.unplaced>0);for(const [page,labels] of [[2,[['Diameter','直徑'],['Lens Reduction','鏡頭縮小倍率']]],[14,[['Numerical Aperture','數值孔徑'],['Energy','能量']]]]){const q=currentArchive(p,page);assert.ok(q?.record.localGraphicReview?.screenOwners.every(x=>x.sourceNontextRGBA===x.afterNontextRGBA));for(const [source,target] of labels){const i=q.images.lines.indexOf(source);assert.ok(i>=0);assert.equal(q.images.result[i],target);}assert.deepEqual(v.images[page-1],q.images);assert.equal(v.images[page-1].imageReview.unplaced,0);}assert.ok(v.images.every(x=>!x.labelBoxes));
 for(const mutate of [q=>delete q.sourceVisualPartialReadingAmendment,q=>q.sourceVisualPartialReadingAmendment.pages[0].rows[0].sourceOwner.rgbaSHA='0'.repeat(64),q=>q.sourceVisualPartialReadingAmendment.pages[1].oldReceipt.result[0]='forged',q=>q.images[13].result[26]='數值孔徑：0.87',q=>q.images[13].imageReview.unplaced=0,q=>q.sourceVisualPartialReadingAmendment.paintAuthority=true]){const q=structuredClone(p);mutate(q);assert.equal(validateInstalledPartialVisualSourceReview(q),false);assert.equal(readEarlyBundledDraft({...a,packs:[q]}),null);}
});
test('Fo08 two actual inspected graphic pages retire only old source contamination and retain true kit/wordmark readings, hidden photo print stays unknown',async()=>{
 const {validateInstalledVisualSourceReview,readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs'),p=packs.find(r=>r.id==='foamtec-08'),a=p.sourceVisualReviewAmendment;
 assert.ok(validateInstalledVisualSourceReview(p));assert.deepEqual(a.pages.map(r=>r.page),[1,11]);assert.equal(a.pages.reduce((n,r)=>n+r.rows.length,0),42);assert.equal(a.pages.reduce((n,r)=>n+r.rows.filter(x=>x.state==='native-reference-ocr-retired').length,0),21);
 assert.deepEqual(p.images[0].lines,['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces','DGAS Kit','UltraSOLV ScrubPAD']);assert.deepEqual(p.images[0].result,['豐美國際','Wilshire 污染管制部','清潔關鍵表面','除氣腔室保養套件（DGAS Kit）','UltraSOLV 清潔研磨墊（ScrubPAD）']);
 assert.equal(p.body[17].result[11],'除氣腔室刷洗完成');assert.equal(a.bodyChanges[0].oldTarget,'Degas 腔室刷洗完成');assert.equal(p.images[0].imageReview.graphicSourceUnknown,1);assert.equal(p.images[10].imageReview.graphicSourceUnknown,2);assert.equal(p.images[10].imageReview.labels,0);assert.ok(a.pages.every(r=>r.sourceVisualReadings.every(x=>x.placement==='reading-only')));
 assert.equal(readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).frame,null);
 for(const change of [q=>q.images[0].result[3]='猜測',q=>q.images[10].imageReview.graphicSourceUnknown=0,q=>q.sourceVisualReviewAmendment.pages[1].page=12,q=>q.sourceVisualReviewAmendment.pages[0].sourceVisualReadings[0].pixelBox[0]=0,q=>q.sourceVisualReviewAmendment.paintAuthority=true]){const q=structuredClone(p);change(q);assert.equal(validateInstalledVisualSourceReview(q),false);}
});

test('Fo11 real single logo XObject preserves three visible source bands and retires five independent native OCR duplicates',async()=>{
 const {validateInstalledVisualSourceReview,readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs'),p=packs.find(r=>r.id==='foamtec-11'),a=p.sourceVisualReviewAmendment;
 assert.ok(a&&validateInstalledVisualSourceReview(p),'source-only exact installed logo correction');
 const {createHash}=await import('node:crypto'),{default:evidence}=await import('./fixtures/fo11-image-source-inspection.json',{with:{type:'json'}});
 assert.equal(createHash('sha256').update(JSON.stringify(evidence)).digest('hex'),a.sourceEvidenceSHA);assert.equal(evidence.edition,p.rawSHA);assert.equal(evidence.pageRenders,0);assert.equal(evidence.ocrCalls,0);
 const page=a.pages[0];assert.deepEqual(page.sourceVisualReadings.map(r=>r.pixelBox),evidence.bands.map(r=>r.pixelBox));assert.equal(page.sourceXObjects.length,1);assert.deepEqual(page.sourceXObjects[0].size,[352,174]);assert.equal(page.sourceXObjects[0].xref,186);
 assert.equal(page.sourceXObjects[0].rgbaSHA,'87a1408fc460f7fd54aa78bce3b9c30c82d17ca921d293a856861917ea5dc708');
 assert.deepEqual(p.images[0].lines,['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces']);
 assert.deepEqual(p.images[0].result,['豐美國際','Wilshire 污染管制部','清潔關鍵表面']);
 assert.equal(page.rows.length,12);assert.deepEqual(page.rows.filter(r=>r.state==='native-reference-ocr-retired').map(r=>r.native.map(n=>n.ordinal)),[[20,21,22],[23,24,27],[28,29,30],[25,26],[31]]);
 assert.equal(p.images[0].imageReview.nativeDuplicate,5);assert.equal(p.images[0].imageReview.unplaced,3);assert.equal(p.images[0].imageReview.untranslated,0);
 assert.ok(page.sourceVisualReadings.every(x=>x.placement==='reading-only'));assert.equal(a.paintAuthority,false);assert.equal(a.saveAuthority,false);
 assert.equal(readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).frame,null);
 for(const change of [q=>q.images[0].result[0]='其他品牌',q=>q.images[0].imageReview.unplaced=0,q=>q.sourceVisualReviewAmendment.pages[0].sourceVisualReadings[0].pixelBox[0]++,q=>q.sourceVisualReviewAmendment.pages[0].rows[7].native[0].ordinal=24,q=>q.sourceVisualReviewAmendment.paintAuthority=true]){const q=structuredClone(p);change(q);assert.equal(validateInstalledVisualSourceReview(q),false);}
});

test('actual Cornell nine same-interface toolbar crops repair the installed reading only, preserving literal commands and placement holds', async()=>{
 const {readCurrentSourceScreenToolbarCatalogue,projectCurrentSourceScreenToolbar}=await import('../src/current-source-screen-toolbar.mjs');
 const {readEarlyBundledDraft,validateInstalledPartialVisualSourceReview,validateInstalledImageReadingCorrections}=await import('../src/reviewed-results-pack.mjs');
 const p=packs.find(r=>r.id==='asml-cornell-job-programming'),old=structuredClone(p),catalogue=readCurrentSourceScreenToolbarCatalogue(p.rawSHA);
 assert.equal(catalogue.length,9);assert.equal(catalogue.filter(r=>r.oldUnresolved).length,7);
 assert.ok(validateInstalledPartialVisualSourceReview(p));assert.ok(validateInstalledImageReadingCorrections(p));
 const v=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(v);
 for(const q of catalogue){
  const prior=p.images[q.page-1],row=projectCurrentSourceScreenToolbar(p)[q.page-1],i=q.ordinal;const actual=currentArchive(p,q.page);assert.ok(actual?.record.localGraphicReview?.screenOwners.every(x=>x.sourceNontextRGBA===x.afterNontextRGBA));assert.deepEqual(v.images[q.page-1],actual.images);for(const [source,target] of [['Accept','確認'],[q.page===2?'Cancel':'Exit',q.page===2?'取消':'離開'],['Cmd Hdl','指令處理'],['Mat Hdl','材料處理']]){const index=actual.images.lines.indexOf(source);assert.ok(index>=0);assert.equal(actual.images.result[index],target);}
  assert.equal(row.lines[i],q.source);assert.equal(row.result[i],q.target);assert.equal(row.unresolved[i],false);
  assert.ok(q.target.includes('Cmd Hdl｜Mat Hdl'));assert.ok(q.target.includes(q.page===2?'取消':'離開'));
  assert.equal(row.imageReview.unplaced,prior.imageReview.unplaced+Number(q.oldUnresolved));
  assert.equal(row.imageReview.untranslated,prior.imageReview.untranslated-Number(q.oldUnresolved));
  assert.equal(row.imageReview.uncertain,prior.imageReview.uncertain);assert.equal(row.imageReview.graphicSourceUnknown,prior.imageReview.graphicSourceUnknown);
  assert.ok(!row.labelBoxes?.length&&!row.publicImageSourceReadings?.length);
  assert.equal(q.paintAuthority,false);assert.equal(q.saveAuthority,false);
  for(let n=0;n<prior.lines.length;n++)if(n!==i){assert.equal(row.lines[n],prior.lines[n]);assert.equal(row.result[n],prior.result[n]);assert.equal(row.unresolved[n],prior.unresolved[n]);}
 }
 assert.equal(v.automaticStore,false);assert.equal(v.paintAuthority,false);assert.deepEqual(p,old);
 for(const mutate of [x=>x.rawSHA='0'.repeat(64),x=>x.captureSHA='0'.repeat(64),x=>x.paintAuthority=true]){const bad=structuredClone(p);mutate(bad);assert.equal(projectCurrentSourceScreenToolbar(bad),bad.images);}
 for(const mutate of [x=>x.images[4].lines[1]='other',x=>x.images[4].result[1]='other',x=>x.images[4].unresolved[1]=false,x=>x.images[4].labelBoxes=[{i:1,box:[0,0,1,1],figure:[0,0,2,2]}]]){const bad=structuredClone(p);mutate(bad);assert.equal(projectCurrentSourceScreenToolbar(bad)[4],bad.images[4]);}
});

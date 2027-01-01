import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {denseOwnDataArray} from '../src/source-graphic-inventory.mjs';
import {retainedDamagedPreviewEligible,mergeReviewedDamagedPreviewPixels,projectReviewedDamagedMergedRegions} from '../src/native-reviewed-damaged-host.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from '../src/native-reviewed-fixed-bytes.mjs';
// This exercises the actual collection admission/ledger code at its private
// reader seam. It intentionally supplies no carrier, PDF, or paint authority.
test('complete registered multi-page host scope refuses caller subsets, reordered pages and replay before any renderer opens',async()=>{
 const raw=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),code=raw.replace(/^import .*?;$/gm,'').replace(/^export /gm,'');
 const doc={fileDigest:'a'.repeat(64),sections:[]},views=[],bodies=[],brands=new WeakMap();
 for(let p=1;p<=3;p++){
  const unit={orig:'source'+p,text:'source'+p,tr:null,boxes:[{x:1,y:2,w:3,h:4,noOverlay:false,text:'source'+p}]},body={label:'p'+p,lines:[unit.orig],result:[unit.orig],unresolved:[true]},view={groups:[],splitGroups:[{sourceSHA:'logical'+p,targetSHA:'target'+p,members:[{page:p,ordinal:1,originalSourceSHA:'raw'+p,logicalSourceSHA:'logical'+p}]}],result:['中文'+p]};
  doc.sections.push({label:body.label,p,units:[unit]});views.push({page:p,view});bodies.push(body);brands.set(view,{doc,body});
 }
 const reader=(v,d,b)=>brands.get(v)?.doc===d&&brands.get(v)?.body===b?v:null;
 const {createReviewedDamagedHostCollection,readReviewedDamagedHostBoundCarriers,readReviewedDamagedHostBoundOmission}=new Function('readNativeMainBodyProjection','denseOwnDataArray','reviewedFixedBytes','copyReviewedFixedBytes','equalReviewedFixedBytes',code+'\nreturn {createReviewedDamagedHostCollection,readReviewedDamagedHostBoundCarriers,readReviewedDamagedHostBoundOmission};')(reader,denseOwnDataArray,reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes);
 const c=createReviewedDamagedHostCollection();for(let i=0;i<3;i++)assert.ok(c.register(doc,bodies[i],views[i].view,async()=>null));
 let live=true,opens=0;const cover={selection:null,pages:views.slice(),current:()=>live};
 const token=c.captureMany(doc,null,cover,()=>true);assert.ok(token);assert.deepEqual(token.pages.map(p=>p.page),[1,2,3]);
 assert.equal(c.captureMany(doc,null,{...cover,pages:views.slice(0,2)},()=>true),null);
 assert.equal(c.captureMany(doc,null,{...cover,pages:[views[1],views[0],views[2]]},()=>true),null);
 assert.equal(c.captureMany({...doc},null,cover,()=>true),null);
 const source=new Uint8Array(8),base={source,sourceSha:doc.fileDigest,open:()=>{opens++;}};
 assert.equal(await token.prepare({...base,ordinaryByPage:[{page:1,ordinals:[]},{page:2,ordinals:[]}]}),null);
 assert.equal(await token.prepare({...base,ordinaryByPage:[{page:1,ordinals:[]},{page:2,ordinals:[]},{page:3,ordinals:[]}]}),null);
 assert.equal(opens,0);assert.equal(readReviewedDamagedHostBoundCarriers({current:()=>true},doc,source),null);assert.equal(readReviewedDamagedHostBoundOmission({current:()=>true},doc,source,1),null);
 live=false;assert.equal(token.current(),false);live=true;assert.equal(token.current(),false);
});
test('whole app cover keeps every current registered damaged page and refuses unrelated independent group',async()=>{
 const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=source.indexOf('const reviewedDamagedBodyViews='),b=source.indexOf('function clearMainBodyProjection(',a);assert.ok(a>=0&&b>a);
 const paragraphs=new WeakMap(),splits=new WeakMap(),registrations=new WeakMap(),j={sections:[],doc:{sections:[]}};
 for(let p=1;p<=3;p++){const body={label:'p'+p};j.sections.push(body);j.doc.sections.push({label:body.label,p});splits.set(body,[{}]);}
 j.doc.nativeReviewedDamagedBodyViewCurrent=(body,view)=>registrations.get(body)===view&&view.current();
 j.doc.registerNativeReviewedDamagedBodyView=(body,view)=>(registrations.set(body,view),true);
 const main=()=>({groups:[],splitGroups:[{members:[{}]}],current:()=>true});
 const coverFor=new Function('mainBodyProjection','nativeParagraphReadings','nativeSplitClipReadings',source.slice(a,b)+'\nreturn prepareReviewedDamagedExportCover;')(main,paragraphs,splits);
 const cover=coverFor(j,null);assert.ok(cover?.current());assert.deepEqual(cover.pages.map(p=>p.page),[1,2,3]);assert.equal(cover.selection,null);assert.equal(coverFor(j,null),cover);assert.equal(cover.page,undefined);
 const single=coverFor(j,2);assert.equal(single.page,2);assert.equal(single.selection,2);assert.equal(single.view,cover.pages[1].view);assert.ok(cover.current());
 paragraphs.set(j.sections[2],[{}]);assert.equal(cover.current(),false);paragraphs.delete(j.sections[2]);assert.equal(cover.current(),false);assert.ok(single.current());
});

// Exact current application host selection against the independently retained
// TEL shape (7 pages, 16 main + 14 independently reviewed side records).
// The private native readers are controlled at their seams; this grants no
// real paint. The existing renderer still independently re-proves pixels.
test('preview retains separately reviewed source groups without requiring equal main/readings counts or granting Save',async()=>{
 const raw=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),code=raw.replace(/^import .*?;$/gm,'').replace(/^export /gm,'');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('const reviewedDamagedBodyViews='),b=app.indexOf('function clearMainBodyProjection(',a);assert.ok(a>=0&&b>a);
 const brands=new WeakMap(),sources=new WeakMap(),owners=new WeakMap(),reviews=new WeakMap(),paragraphs=new WeakMap(),splits=new WeakMap(),registrations=new WeakMap(),views=new WeakMap(),j={sections:[],doc:{fileDigest:'f'.repeat(64),sections:[]}};
 const sha=x=>'hash:'+x,doc=j.doc,reader=(v,d,b)=>brands.get(v)?.doc===d&&brands.get(v)?.body===b?v:null,native=(t,d,p,u)=>{const r=sources.get(t);return r?.doc===d&&r.page===p&&r.unit===u?r.proof:null;},role=({doc,page,unit,tokens})=>{const t=tokens[0]?.token,r=reviews.get(t);return r&&native(t,doc,page,unit)?r.exact:null;};
 const api=new Function('readNativeMainBodyProjection','readSplitClipNativeInput','reviewedLogicalRoleProjection','nativeItemOwnershipForDocument','sha','denseOwnDataArray','reviewedFixedBytes','copyReviewedFixedBytes','equalReviewedFixedBytes',code+'\nreturn {captureReviewedDamagedPreviewSubset,readReviewedDamagedPreviewSubset};')(reader,native,role,(d,p)=>d===doc?owners.get(doc.sections[p-1]):null,sha,denseOwnDataArray,reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes);
 const shapes=[[[4,5,9,11],[0]],[[4,5,8],[0,3]],[[4,5],[0,2]],[[3,4],[0,2,5]],[[3,4],[0,2]],[[6],[0,2]],[[5,7],[0,11]]];
 for(const [k,[selected,retained]] of shapes.entries()){
  const page=k+1,units=Array.from({length:16},(_,i)=>({orig:'raw'+page+':'+i,text:'raw'+page+':'+i,tr:null,boxes:[{x:1,y:10+i*10,w:5,h:8,noOverlay:false,text:'raw'+page+':'+i}]})),body={label:'p'+page,lines:units.map(u=>u.orig),result:units.map(u=>u.orig),unresolved:units.map(()=>true)},records=[],groups=[],result=body.result.slice(),section={p:page,label:body.label,units};
  doc.sections.push(section);j.sections.push(body);owners.set(section,{rows:units.map((u,i)=>({role:'native-extraction-source-items-only',sourceSHA:sha(u.orig),geometrySHA:'geom'+i,indices:[i]}))});
  for(const i of [...selected,...retained]){
   const u=units[i],source='logical'+page+':'+i,sourceSHA=sha(source),target='譯'+page+':'+i,targetSHA=sha(target),token={},member={page,ordinal:i,originalSourceSHA:sha(u.orig),logicalSourceSHA:sourceSHA},record={token,page,ordinal:i,source,sourceSHA,logicalOwner:null};
   sources.set(token,{doc,page,unit:u,proof:{kind:'damaged-ligature',ordinal:i,originalSourceSHA:sha(u.orig),source,sourceSHA}});
   if(selected.includes(i)){groups.push({sourceSHA,targetSHA,members:[{...member,ordinal:i+1}]});result[i]=target;}
   else {const review={sourceSHA,targetSHA,text:target,reviewedLogicalRole:'running-title',members:[member],bundledReviewedReading:true,sourceOnly:true,paintAuthority:false,automaticStore:false,current:()=>true};record.logicalOwner={reviewed:review,current:()=>true};reviews.set(token,{exact:{sourceSHA,targetSHA,target,role:'running-title',members:[member]}});}
   records.push(record);
  }
  const view={groups:[],splitGroups:groups,result,current:()=>true};brands.set(view,{doc,body});views.set(body,view);splits.set(body,records);
 }
 j.doc.nativeReviewedDamagedBodyViewCurrent=(body,view)=>registrations.get(body)===view&&view.current();
 j.doc.registerNativeReviewedDamagedBodyView=(body,view)=>(registrations.set(body,view),true);
 const coverFor=new Function('mainBodyProjection','nativeParagraphReadings','nativeSplitClipReadings','captureReviewedDamagedPreviewSubset','readReviewedDamagedPreviewSubset',app.slice(a,b)+'\nreturn prepareReviewedDamagedExportCover;')((j,body)=>views.get(body),paragraphs,splits,api.captureReviewedDamagedPreviewSubset,api.readReviewedDamagedPreviewSubset);
 assert.equal(coverFor(j,null),null); // Save never receives an incomplete cover
 let selectedCount=0,retainedCount=0;
 for(const [k,[selected,retained]] of shapes.entries()){
  const cover=coverFor(j,k+1),t=cover?.previewSubset;assert.ok(cover?.current()&&t?.previewOnly&&!t.saveAuthority);assert.deepEqual(t.selected,selected);assert.deepEqual(t.retained,retained);selectedCount+=t.selected.length;retainedCount+=t.retained.length;
  assert.equal(api.readReviewedDamagedPreviewSubset({...t},doc,cover.view),null);assert.equal(api.readReviewedDamagedPreviewSubset(t,{...doc},cover.view),null);
 }
 assert.equal(selectedCount,16);assert.equal(retainedCount,14);
 const focus={...j,sections:[]};focus.sections[4]=j.sections[4];
 assert.deepEqual(coverFor(focus,5)?.previewSubset?.selected,shapes[4][0]);
 assert.match(app,/getPdfDirectPreview\(paintJob,page,[\s\S]{0,320}nativeReviewedDamagedCover:prepareReviewedDamagedExportCover\(paintJob,page\)/u);
 const p1=j.sections[0],cover=coverFor(j,1),view=cover.view,records=splits.get(p1),side=records.find(r=>r.logicalOwner),member=side.logicalOwner.reviewed.members[0];
 const extra=doc.sections[0].units[1],extraMember={page:1,ordinal:1,originalSourceSHA:sha(extra.orig),logicalSourceSHA:sha(extra.orig)};
 side.logicalOwner.reviewed.members.push(extraMember);reviews.get(side.token).exact.members.push(extraMember);
 assert.equal(cover.current(),false);const grouped=coverFor(j,1);assert.deepEqual(grouped?.previewSubset?.retained,[0,1]);
 side.logicalOwner.reviewed.members[1]={...member,ordinal:4};reviews.get(side.token).exact.members[1]=side.logicalOwner.reviewed.members[1];assert.equal(grouped.current(),false);assert.equal(coverFor(j,1),null);
});

test('partial retained preview does not require unrelated completion, but exact owner and pixel identity remain mandatory',async()=>{
 const args={partial:true,selected:[2],placements:[{rowId:0}],ordinaryComplete:false,unrelatedOverflow:true};
 assert.equal(retainedDamagedPreviewEligible(args),true);assert.equal(retainedDamagedPreviewEligible({...args,partial:false}),false);assert.equal(retainedDamagedPreviewEligible({...args,placements:[{rowId:2}]}),false);
 const original=new Uint8Array(16).fill(255),base=original.slice(),visible=original.slice();base[0]=15;visible[8]=30;
 const delta=mergeReviewedDamagedPreviewPixels(original,base,visible,4,1,[[0,0,1,1],[1,0,2,1]]);assert.ok(delta);assert.equal(delta.merged[0],base[0]);assert.equal(delta.merged[8],30);assert.equal(delta.changed,1);
 // Same already-present target pixel is an adaptive no-op, not a new
 // write or claim. A conflicting prior cell and all protected new writes
 // stay held, and old damaged composition remains unchanged.
 const identical=visible.slice();identical[0]=15;
 assert.equal(mergeReviewedDamagedPreviewPixels(original,base,identical,4,1,[]),null);
 const samePrior=mergeReviewedDamagedPreviewPixels(original,base,identical,4,1,[[0,0,1,1]],undefined,{allowIdenticalPrior:true});assert.equal(samePrior?.changed,1);assert.equal(samePrior?.merged[0],15);
 const conflict=identical.slice();conflict[0]=16;assert.equal(mergeReviewedDamagedPreviewPixels(original,base,conflict,4,1,[],undefined,{allowIdenticalPrior:true}),null);
 const g={ordinal:2,sourceSHA:'a'.repeat(64),targetSHA:'b'.repeat(64),rects:[[2,0,3,1]]},inputs={original,base,merged:delta.merged,width:4,height:1,groups:[g],changed:delta.changed};
 const receipt=await projectReviewedDamagedMergedRegions(inputs);assert.equal(receipt?.[0].changedPixels,1);assert.notEqual(receipt[0].beforeRegionSha,receipt[0].afterRegionSha);
 assert.equal(await projectReviewedDamagedMergedRegions({...inputs,groups:[{...g,rects:[[0,0,3,1]]}]}),null);
 const wrong=delta.merged.slice();wrong[12]=5;assert.equal(await projectReviewedDamagedMergedRegions({...inputs,merged:wrong,changed:2}),null);assert.equal(await projectReviewedDamagedMergedRegions({...inputs,merged:wrong,changed:1}),null);
 assert.equal(mergeReviewedDamagedPreviewPixels(original,base,visible,4,1,[[2,0,3,1]]),null);
});

test('current damaged preview retries only a genuinely named held owner and preserves its source, not arbitrary unknown failures',async()=>{
 const raw=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),a=raw.indexOf('async function prepareRetainedHostPreview('),b=raw.indexOf('async function prepareHost(',a),leaseStart=raw.indexOf('function retainedPreviewSourceCurrent('),leaseEnd=raw.indexOf('function reviewedHostSourceCurrent(',leaseStart);assert.ok(a>=0&&b>a&&leaseStart>=0&&leaseEnd>leaseStart);
 const brands=new WeakMap(),source=new Uint8Array([1,2,3]),doc={fileDigest:'a'.repeat(64)},r={doc,ordinals:Object.freeze([4,5,9,11])},args={source,sourceSha:doc.fileDigest,ordinaryOrdinals:[]};
 let mode='known',current=true,attempts=[];
 const stub=async(row,live,options,seal,previewOnly)=>{assert.ok(previewOnly&&live()&&equalReviewedFixedBytes(source,seal));attempts.push([...row.ordinals]);
  if(mode==='unknown'){options.onOwnerHold('source-owner',9);return null;}
  if(mode==='foreign'){options.onOwnerHold('source-geometry-protected-conflict',99);return null;}
  if(mode==='stale'){options.onOwnerHold('source-geometry-protected-conflict',9);current=false;return null;}
  if(row.ordinals.includes(9)){options.onOwnerHold('source-geometry-protected-conflict',9);return null;}
  if(mode==='second'&&row.ordinals.includes(5)){options.onOwnerHold('omission-line-unique-show',5);return null;}
  const prepared=Object.freeze({current:live,host:{binding:{ordinals:row.ordinals}}});brands.set(prepared,{doc,source});return prepared;
 };
 const exact=a=>Array.isArray(a)&&denseOwnDataArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1;
 const run=new Function('reviewedFixedBytes','copyReviewedFixedBytes','equalReviewedFixedBytes','own','exactArray','arrayCurrent','same','prepareHost','preparedPreviews','const retainedPreviewSourceLeases=new WeakMap();'+raw.slice(leaseStart,leaseEnd)+raw.slice(a,b)+'return prepareRetainedHostPreview;')(reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes,(o,k)=>o[k],exact,(a,b)=>exact(a)&&a.length===b.length&&a.every((v,i)=>v===b[i]),(a,b)=>JSON.stringify(a)===JSON.stringify(b),stub,brands);
 const result=await run(r,()=>current,args);assert.deepEqual(attempts,[[4,5,9,11],[4,5,11]]);assert.deepEqual(result.heldOrdinals,[9]);assert.ok(brands.has(result)&&result.current());assert.deepEqual(r.ordinals,[4,5,9,11]);
 mode='second';attempts=[];const two=await run(r,()=>current,args);assert.deepEqual(attempts,[[4,5,9,11],[4,5,11],[4,11]]);assert.deepEqual(two.heldOrdinals,[5,9]);
 for(const m of ['unknown','foreign','stale']){mode=m;attempts=[];current=true;assert.equal(await run(r,()=>current,args),null,m);assert.equal(attempts.length,1);}
 assert.equal(result.current(),false);
});

test('exact raw native owner selects whole show operators by complete original text stream, not guessed nearby bounds',async()=>{
 const {compileExactNativeOwnedShowTranscript:compile}=await import('../src/native-logical-role-page-omission.mjs'),row=(i,text,eligible=true)=>({i,text,eligible,bounds:[0,0,1,1]});
 const items=[{str:'same'},{str:' '},{str:'same source'},{str:'end'}],out=[row(1,'same'),row(2,' '),row(3,'same '),row(4,'source'),row(5,'end')],m=compile(items,out);
 assert.deepEqual(m.line([2],'same source')?.indexes,[2,3]);assert.equal(m.line([2],'same source').offset,4);
 assert.equal(m.line([0,2],'samesamesource')?.offset,0);
 assert.equal(m.line([0,3],'sameend'),null);
 assert.equal(m.line([2],'same'),null);
 assert.equal(compile(items,[row(1,'samesame'),row(2,'source'),row(3,'end')]).line([2],'same source'),null);
 assert.equal(compile(items,[row(1,'same'),row(2,'same ',false),row(3,'source'),row(4,'end')]).line([2],'same source'),null);
 const wrong=compile(items,[row(1,'same'),row(2,'wrong source'),row(3,'end')]);assert.equal(wrong.diagnostics.streamEquivalent,false);assert.equal(wrong.line([2],'same source'),null);
 assert.equal(compile(items,[row(2,'same'),row(1,'same source'),row(3,'end')]),null);
});

test('only exact whole authored observed ligature expansion binds complete original line operators',async()=>{
 const {compileExactNativeOwnedShowTranscript:compile}=await import('../src/native-logical-role-page-omission.mjs');
 const row=(text,i=1,eligible=true)=>({i,text,eligible,bounds:[0,0,1,1]});
 const exact=compile([{str:'office'}],[row('oﬃce')]);assert.equal(exact.diagnostics.streamEquivalent,false);
 const d=exact.diagnostics.aliasCensus;assert.equal(d.ligatureExpandedEquivalent,true);assert.equal(d.showClasses[3],1);assert.equal(d.rawLength,6);assert.equal(d.showLength,4);assert.deepEqual(exact.line([0],'office')?.indexes,[0]);assert.equal(exact.line([0],'office')?.offset,0);assert.equal(exact.line([0],'office')?.ligatureExpansionUsed,true);
 const wrong=compile([{str:'office'}],[row('oﬃceX')]);assert.equal(wrong.diagnostics.aliasCensus.ligatureExpandedEquivalent,false);assert.equal(wrong.line([0],'office'),null);
 const micro=compile([{str:'10 μm'}],[row('10µm')]);assert.equal(micro.diagnostics.aliasCensus.numericMicroEquivalent,true);assert.equal(micro.line([0],'10 μm'),null);
 assert.equal(Object.values(d).some(v=>typeof v==='string'),false);
 const multi=compile([{str:'preamble '},{str:'office'},{str:' suffix �'}],[row('preamble ',1),row('oﬃce',2),row(' suffix �',3)]);assert.equal(multi.line([1],'office').offset,8);assert.deepEqual(multi.line([1],'office').indexes,[1]);assert.equal(multi.line([2],'suffix �').offset,14);
 const split=compile([{str:'of'},{str:'fice'}],[row('oﬃce')]);assert.equal(split.line([0],'of'),null);assert.equal(split.line([1],'fice'),null);assert.deepEqual(split.line([0,1],'office').indexes,[0]);
 for(const [source,show] of [['flow','ﬂow'],['office �','oﬃce q'],['10 μm office','10µm oﬃce'],['officeX','oﬃce'],['oﬃce','office'],['offi','oﬃX']]){const bad=compile([{str:source}],[row(show)]);assert.equal(bad.line([0],source),null);}
 for(const [source,show] of [['afford','aﬀord'],['fine','ﬁne'],['office','oﬃce']]){const ok=compile([{str:source}],[row(show)]);assert.deepEqual(ok.line([0],source).indexes,[0]);assert.equal(compile([{str:source}],[row(show,1,false)]).line([0],source),null);}

});

test('genuine initial native original parse supplies private same-source inspection without second open; independent fresh raw parity and foreign/ABA negatives',async()=>{
 const {PDFDocument,StandardFonts}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createHash}=await import('node:crypto');
 const {adjacentOperatorSnapshot}=await import('../src/rotated-native-frame.mjs'),{captureBoundedNativeLogicalOmissionTranscript,captureBoundedNativeLogicalStyleTranscript,reviewedSingletonSelectedRawSHAs}=await import('../src/pdf-native-scoped-omission.mjs'),{boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs');
 const d=await PDFDocument.create(),p=d.addPage([100,100]),f=await d.embedFont(StandardFonts.Helvetica);p.drawText('ABC',{x:10,y:60,size:12,font:f});const source=await d.save({useObjectStreams:false}),edition=createHash('sha256').update(source).digest('hex');
 let opens=0,closes=0,rawReads=0,operatorReads=0,extracts=0;
 const open=(data,opts={})=>{opens++;const task=getDocument({data,useSystemFonts:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS,...opts});return {promise:task.promise.then(pdf=>({numPages:pdf.numPages,getPage:async n=>{const page=await pdf.getPage(n),getRaw=page.getTextContent.bind(page),getOps=page.getOperatorList.bind(page);page.getTextContent=(...args)=>{rawReads++;return getRaw(...args);};page.getOperatorList=(...args)=>{operatorReads++;return getOps(...args);};return page;}})),destroy:async()=>{closes++;await task.destroy();}};};
 const unit={orig:'ABC',text:'ABC',boxes:[{x:10,y:60,w:24,h:12,text:'ABC',noOverlay:false}]},section={units:[unit]},scope=[10,57,35,73],owner={role:'native-extraction-source-items-only',geometrySHA:'g',indices:[0]},target='中文';
 const src=await readFile(new URL('../src/native-reviewed-damaged-physical-source.mjs',import.meta.url),'utf8'),code=src.replace(/^import .*?;$/gm,'').replace(/^export /gm,'');
 const recover=({list})=>({source:'ABC',occurrences:[{rawIndex:0,operator:list.fnArray.findIndex(n=>n===OPS.showText)}]}),deps={adjacentOperatorSnapshot,captureBoundedNativeLogicalOmissionTranscript,captureBoundedNativeLogicalStyleTranscript,denseOwnDataArray,plainBytes:reviewedFixedBytes,copyReviewedFixedBytes,equalBytes:equalReviewedFixedBytes,sha,extractNativePdfPageText:async({raw})=>{extracts++;assert.equal(raw.items[0].str,'ABC');return {section};},nativeItemOwnershipForPage:()=>({rows:[owner]}),nativeOwnedLineIndicesForPage:()=>[[0]],recoverNativeDamagedLigatureSource:recover,reviewedLogicalRoleGeometryCensus:()=>({scopes:[scope],protectedSource:[],conflicts:[]})};
 const api=new Function(...Object.keys(deps),code+'\nreturn {intents,prepareNativeReviewedDamagedPhysicalSource,readNativeReviewedDamagedOriginalInspection,pageSHA,deriveNativeReviewedDamagedPhysicalSubset};')(...Object.values(deps));
 let active=true;const current=()=>active,intent={sourceSha:edition,page:1,ordinals:[0]},row={ordinal:0,originalSourceSHA:sha('ABC'),logicalSourceSHA:sha('ABC'),targetSHA:sha(target),target,geometrySHA:'g',rawIndices:[0],boxes:[[10,60,24,12,false]]};
 api.intents.set(intent,{doc:{sections:[section]},rows:[row],capturedPageSHA:api.pageSHA(section),live:current,hostCurrent:current});
 const proof=await api.prepareNativeReviewedDamagedPhysicalSource({intent,source,open,OPS,current,reuseOriginalInspection:true});assert.ok(proof);assert.deepEqual([opens,closes,rawReads,operatorReads,extracts],[1,1,1,1,1]);
 const input={intent,source,open,OPS},cached=api.readNativeReviewedDamagedOriginalInspection(proof,input);assert.ok(cached);assert.deepEqual([opens,closes,rawReads,operatorReads,extracts],[1,1,1,1,1]);assert.equal(cached.lines[0].lines[0].original,'ABC');
 // Independent old reader opens the exact same actual PDF again. This is
 // a tiny controlled fixture, not another production/manual source run.
 const task=open(source.slice(),{disableFontFace:true,fontExtraProperties:true});try{const doc=await task.promise,page=await doc.getPage(1),list=await page.getOperatorList(),raw=await page.getTextContent();assert.deepEqual(cached.transcript,captureBoundedNativeLogicalOmissionTranscript(page,list,OPS));assert.deepEqual(cached.styleTranscript,captureBoundedNativeLogicalStyleTranscript(page,list,OPS));assert.deepEqual(cached.rawOperatorList.fnArray,list.fnArray);const selected=[[list.fnArray.findIndex(n=>n===OPS.showText)]];assert.deepEqual(reviewedSingletonSelectedRawSHAs(cached.rawOperatorList,OPS,selected),reviewedSingletonSelectedRawSHAs(list,OPS,selected));assert.deepEqual(cached.items,raw.items.filter(x=>typeof x.str==='string').map(x=>[x.str,x.transform,x.width,x.height]));}finally{await task.destroy();}
 assert.deepEqual([opens,closes,rawReads,operatorReads],[2,2,2,2]);
 // Execute the real paint-input reader at its private current proof seam.
 // The original PDF and style transcript above are actual PDF.js reads.
 const omissionSource=await readFile(new URL('../src/native-logical-role-page-omission.mjs',import.meta.url),'utf8'),start=omissionSource.indexOf('async function readPaintInputGroups('),end=omissionSource.indexOf('export async function classifyNativeLogicalRolePaintInputs',start);
 const proofs=new WeakMap(),deps2={proofs,nativeLogicalRolePageOmissionCurrent:async(r,s)=>proofs.has(r)&&api.readNativeReviewedDamagedOriginalInspection(proof,{...input,source:s})!==null,copyReviewedFixedBytes,same:(a,b)=>JSON.stringify(a)===JSON.stringify(b),captureBoundedNativeLogicalStyleTranscript,reviewedSingletonSelectedRawSHAs,sha};
 const reader=new Function(...Object.keys(deps2),omissionSource.slice(start,end)+'\nreturn readPaintInputGroups;')(...Object.values(deps2));
 const selected=[[cached.rawOperatorList.fnArray.findIndex(n=>n===OPS.showText)]],rawSHAs=reviewedSingletonSelectedRawSHAs(cached.rawOperatorList,OPS,selected),result={binding:{pageNumber:1,selectedOperatorGroups:selected,selectedRawSHAs:rawSHAs}},record={reviewed:true,targets:[{ordinal:0,target,targetSHA:sha(target),protectedSource:[],lineOperators:selected,lines:[{original:'ABC',scope,placement:{x:10,y:60,size:12}}]}]};
 proofs.set(result,record);const oldAt=performance.now(),oldGroups=await reader(result,source,open,OPS),oldMs=performance.now()-oldAt;assert.ok(oldGroups);assert.deepEqual([opens,closes,operatorReads],[3,3,3]);
 record.originalStyle={open,OPS,transcript:cached.styleTranscript,rawSHAs};const stages=[],nextAt=performance.now(),nextGroups=await reader(result,source,open,OPS,s=>stages.push(s)),nextMs=performance.now()-nextAt;assert.deepEqual(stages,['source-style-original-reused']);assert.deepEqual(nextGroups,oldGroups);assert.deepEqual([opens,closes,operatorReads],[3,3,3]);
 const foreignOpen=(...args)=>open(...args);assert.deepEqual(await reader(result,source,foreignOpen,OPS,s=>stages.push(s)),oldGroups);assert.deepEqual(stages,['source-style-original-reused','source-style-original-reopened']);assert.deepEqual([opens,closes,operatorReads],[4,4,4]);assert.equal(await reader({...result},source,open,OPS),null);assert.equal(await reader(result,source.slice(),open,OPS),null);
 const carrierSource=await readFile(new URL('../src/native-logical-role-physical-candidate.mjs',import.meta.url),'utf8');assert.ok(carrierSource.includes('const styleOpen=damaged&&previewOnly?open:'));assert.ok(carrierSource.includes('readNativeLogicalRolePaintInputs(omission,source,styleOpen,OPS,'));
 console.info('Actual tiny PDF style reader open/operator reads 1→0; ms',Math.round(oldMs),Math.round(nextMs));
 cached.styleTranscript.out[0].text='foreign';cached.items[0][0]='foreign';cached.lines[0].lines[0].original='foreign';cached.rawOperatorList.fnArray[0]=999;
 const fresh=api.readNativeReviewedDamagedOriginalInspection(proof,input);assert.equal(fresh.items[0][0],'ABC');assert.equal(fresh.styleTranscript.out[0].text,'ABC');assert.equal(fresh.lines[0].lines[0].original,'ABC');assert.notEqual(fresh.rawOperatorList.fnArray[0],999);
 assert.equal(api.readNativeReviewedDamagedOriginalInspection({...proof},input),null);assert.equal(api.readNativeReviewedDamagedOriginalInspection(proof,{...input,source:source.slice()}),null);assert.equal(api.readNativeReviewedDamagedOriginalInspection(proof,{...input,open:()=>null}),null);
 const first=source[0];source[0]^=1;assert.equal(api.readNativeReviewedDamagedOriginalInspection(proof,input),null);source[0]=first;assert.equal(api.readNativeReviewedDamagedOriginalInspection(proof,input),null);
});

test('private retained Preview host shares literal same source seal 4-to-2; foreign/Save and observed ABA keep strict checks',async()=>{
 const src=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),a=src.indexOf('const retainedPreviewSourceLeases='),b=src.indexOf('async function prepareRetainedHostPreview',a);
 let compares=0,callbacks=0,mutate=null;const arrayCurrent=(x,y)=>Array.isArray(x)&&x.length===y.length&&y.every((v,i)=>x[i]===v),own=(o,k)=>Object.getOwnPropertyDescriptor(o,k)?.value;
 const api=new Function('arrayCurrent','equalReviewedFixedBytes','own',src.slice(a,b)+'\nreturn {retainedPreviewSourceCurrent,reviewedHostSourceCurrent};')(arrayCurrent,(x,y)=>{compares++;return equalReviewedFixedBytes(x,y);},own);
 const source=new Uint8Array(1000000),seal=source.slice(),requested=[],selected=[],doc={fileDigest:'a'.repeat(64)},sourceSha=doc.fileDigest,current=()=>{callbacks++;if(mutate){const f=mutate;mutate=null;f();}return true;};
 const outer=api.retainedPreviewSourceCurrent(source,seal,requested,sourceSha,undefined,current),args={source,sourceSha,sourceSeal:seal,doc,requested,selected,current:outer,previewOnly:true};
 let start=compares;const old=api.reviewedHostSourceCurrent({...args,previewOnly:false});assert.equal(old(),true);assert.equal(compares-start,4);
 start=compares;const fast=api.reviewedHostSourceCurrent(args);assert.equal(fast(),true);assert.equal(compares-start,2);assert.equal(callbacks,2);
 start=compares;assert.equal(api.reviewedHostSourceCurrent({...args,current:()=>outer()})(),true);assert.equal(compares-start,4);
 start=compares;assert.equal(api.reviewedHostSourceCurrent({...args,sourceSeal:seal.slice()})(),true);assert.equal(compares-start,4);
 mutate=()=>{source[17]=1;};assert.equal(fast(),false);source[17]=0;assert.equal(fast(),false);
 const nextOuter=api.retainedPreviewSourceCurrent(source,seal,requested,sourceSha,undefined,current),next=api.reviewedHostSourceCurrent({...args,current:nextOuter});assert.equal(next(),true);requested.push(1);assert.equal(next(),false);requested.pop();assert.equal(next(),false);
});

test('literal owner prior source restoration permits only independently clean identical no-op, never prior target ink',()=>{
 const original=Uint8Array.from([0,0,0,255,255,255,255,255,255,255,255,255]),clean=original.slice(),base=original.slice(),visible=original.slice();
 clean.fill(255,0,4);base.set(clean.subarray(0,4));visible.set(clean.subarray(0,4));visible.set([0,112,192,255],8);
 const options={identicalSourceClean:clean,sourceDeletionAt:(x,y)=>x===0&&y===0};
 assert.equal(mergeReviewedDamagedPreviewPixels(original,base,visible,3,1,[],undefined,options)?.changed,1);
 const target=base.slice();target.set(visible.subarray(8,12),8);
 assert.equal(mergeReviewedDamagedPreviewPixels(original,target,visible,3,1,[],undefined,options),null);
 assert.equal(mergeReviewedDamagedPreviewPixels(original,base,visible,3,1,[],undefined,{...options,sourceDeletionAt:()=>false}),null);
 const foreign=base.slice();foreign[0]=90;assert.equal(mergeReviewedDamagedPreviewPixels(original,foreign,visible,3,1,[],undefined,options),null);
});

test('large actual-sized RGBA composition and projection retain exact protected ownership',async()=>{
 const width=1320,height=1180,size=width*height*4;
 const original=new Uint8Array(size).fill(255),base=original.slice(),visible=original.slice();
 const k=(100*width+100)*4,prior=(200*width+200)*4;
 base[prior]=12;visible[k]=0;
 const delta=mergeReviewedDamagedPreviewPixels(original,base,visible,width,height,[[200,200,201,201]]);
 assert.ok(delta);assert.equal(delta.changed,1);assert.equal(delta.merged[prior],12);
 const g={ordinal:2,sourceSHA:'a'.repeat(64),targetSHA:'b'.repeat(64),rects:[[100,100,101,101]]},args={original,base,merged:delta.merged,width,height,groups:[g],changed:delta.changed};
 assert.equal((await projectReviewedDamagedMergedRegions(args))?.[0].changedPixels,1);
 assert.equal(mergeReviewedDamagedPreviewPixels(original,base,visible,width,height,[[100,100,101,101]]),null);
 const bad=delta.merged.slice();bad[0]=10;assert.equal(await projectReviewedDamagedMergedRegions({...args,merged:bad}),null);
});

test('damaged full source admission has no artificial owner, source-byte, page-count, raw-item or operator count ceiling',async()=>{
 const {createHash}=await import('node:crypto'),{boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs');
 const src=await readFile(new URL('../src/native-reviewed-damaged-physical-source.mjs',import.meta.url),'utf8'),code=src.replace(/^import .*?;$/gm,'').replace(/^export /gm,'');
 // Controlled source pipeline seam: no external original, PDF reparse,
 // raster or native-painted output. Exact byte custody is real.
 const source=new Uint8Array(16*1024*1024+1),edition=createHash('sha256').update(source).digest('hex'),count=5,page=25,units=Array.from({length:count},(_,i)=>({orig:'Source � '+i,text:'Source � '+i,tr:null,boxes:[{x:1,y:10+i*20,w:20,h:10,noOverlay:false}]}));
 const section={p:page,label:'25',view:{rotation:0},units},doc={fileDigest:edition,sections:Array.from({length:page},(_,i)=>i+1===page?section:{p:i+1,label:String(i+1)})};
 const lines=units.map(u=>u.orig),body={label:section.label,lines,result:lines.slice(),unresolved:lines.map(()=>true)},ordinals=lines.map((_,i)=>i),targets=lines.map((_,i)=>'譯文 '+i),view={splitGroups:ordinals.map(i=>({members:[{page,ordinal:i+1,originalSourceSHA:sha(lines[i]),logicalSourceSHA:sha('Logical '+i)}],sourceSHA:sha('Logical '+i),targetSHA:sha(targets[i])})),result:targets};
 const owners=lines.map((s,i)=>({role:'native-extraction-source-items-only',sourceSHA:sha(s),geometrySHA:'geometry'+i,indices:[i]}));
 const list={fnArray:Array.from({length:6001},(_,i)=>i),argsArray:Array.from({length:6001},()=>[])},raw={items:Array.from({length:1501},(_,i)=>({str:i<count?lines[i]:''}))};
 let calls=0,closes=0,geometryConflict=false;const open=bytes=>{calls++;assert.equal(bytes.length,source.length);return {promise:Promise.resolve({numPages:page,getPage:async n=>{assert.equal(n,page);return {rotate:0,getViewport:()=>({}),getOperatorList:async()=>list,getTextContent:async()=>raw,getAnnotations:async()=>[]};}}),destroy:async()=>{closes++;}};};
 const deps={readNativeMainBodyProjection:(v,d,b)=>v===view&&d===doc&&b===body?v:null,nativeItemOwnershipForDocument:()=>({rows:owners}),nativeItemOwnershipForPage:()=>({rows:owners}),denseOwnDataArray,plainBytes:reviewedFixedBytes,copyReviewedFixedBytes,equalBytes:equalReviewedFixedBytes,sha,extractNativePdfPageText:async()=>({section}),recoverNativeDamagedLigatureSource:({unit})=>{const i=units.indexOf(unit);return {source:'Logical '+i,occurrences:[{rawIndex:i,operator:i}]};},reviewedLogicalRoleGeometryCensus:({memberOrdinals:[i]})=>({scopes:[[1,10+i*20,21,20+i*20]],protectedSource:[],conflicts:geometryConflict?[0]:[]})};
 const api=new Function(...Object.keys(deps),code+'\nreturn {captureNativeReviewedDamagedPhysicalIntent,prepareNativeReviewedDamagedPhysicalSource,readNativeReviewedDamagedPhysicalSource};')(...Object.values(deps));
 let live=true;const current=()=>live,holds=[];const intent=api.captureNativeReviewedDamagedPhysicalIntent({doc,body,view,ordinals,current,onHold:r=>holds.push(r)});assert.ok(intent);assert.deepEqual(intent.ordinals,ordinals);
 const proof=await api.prepareNativeReviewedDamagedPhysicalSource({intent,source,open,OPS:{},current,onHold:r=>holds.push(r)});assert.ok(proof,holds.join(","));assert.deepEqual(proof.targets.map(t=>t.ordinal),ordinals);assert.equal(proof.paintAuthority,false);assert.deepEqual([calls,closes],[1,1]);assert.deepEqual(holds,[]);
 geometryConflict=true;assert.equal(await api.prepareNativeReviewedDamagedPhysicalSource({intent,source,open,OPS:{},current,onHold:r=>holds.push(r)}),null);assert.equal(holds.at(-1),'source-geometry-protected-conflict');
 assert.equal(api.captureNativeReviewedDamagedPhysicalIntent({doc,body,view,ordinals:[0,1,2,3,3],current}),null);live=false;assert.equal(api.readNativeReviewedDamagedPhysicalSource(proof,{intent,source}),null);
});


test('actual Fo14 recovered exact current positive single reading can enter independent native physical proof, never receive paint from its reading',async()=>{
 const {boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs'),{readAcceptedPageAssociation,readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs');
 const edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',page=2,ordinal=11,source='3.0 Prepara�on',logical='3.0 Preparation';
 assert.equal(sha(source),'e7218884ca5dbc80b2287c630964c8e50c0dd202970c39b1f874ccff95e679be');
 const exact=readAcceptedPageAssociation({edition,page,kind:'body',source});assert.equal(exact.translation,'3.0 準備工作');
 const raw=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),code=raw.replace(/^import .*?;$/gm,'').replace(/^export /gm,'');
 const lines=Array.from({length:ordinal+1},(_,i)=>i===ordinal?source:'Other '+i),units=lines.map(orig=>({orig,text:orig,tr:null,boxes:[{x:1,y:2,w:3,h:4,noOverlay:false,text:orig}]})),body={label:'p2',lines,result:lines.slice(),unresolved:lines.map(()=>true)},doc={fileDigest:edition,sections:[{p:1,label:'p1'},{p:page,label:body.label,units}]};
 const group={retainedReadingOnly:true,sourceSHA:sha(logical),targetSHA:exact.targetSHA,members:[{page,ordinal:ordinal+1,originalSourceSHA:sha(source),logicalSourceSHA:sha(logical)}]},view={groups:[],splitGroups:[group],result:lines.map((t,i)=>i===ordinal?exact.translation:t)};
 let current=true;const brands=new WeakSet([view]),reader=(v,d,b)=>current&&brands.has(v)&&d===doc&&b===body?v:null;
 const api=new Function('readNativeMainBodyProjection','readAcceptedPageAssociation','readPositiveApprovedSense','sha','denseOwnDataArray','reviewedFixedBytes','copyReviewedFixedBytes','equalReviewedFixedBytes',code+'\nreturn {createReviewedDamagedHostCollection,readReviewedDamagedHostBoundCarriers};')(reader,readAcceptedPageAssociation,readPositiveApprovedSense,sha,denseOwnDataArray,reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes),c=api.createReviewedDamagedHostCollection();
 assert.equal(c.register(doc,body,view,async()=>null),true);
 assert.equal(c.currentView(doc,body,view),true);
 assert.equal(api.readReviewedDamagedHostBoundCarriers(view,doc,new Uint8Array(1)),null);
 assert.equal(c.register(doc,body,{...view},async()=>null),false);
 current=false;assert.equal(c.currentView(doc,body,view),false);current=true;
 const foreign={...view,splitGroups:[{...group,targetSHA:sha('其他錯譯')}],result:view.result.map((v,i)=>i===ordinal?'其他錯譯':v)};brands.add(foreign);
 assert.equal(c.register(doc,body,foreign,async()=>null),false);
 const shared={...view,splitGroups:[{...group,members:[...group.members,{...group.members[0],ordinal:1}]}]};brands.add(shared);
 assert.equal(c.register(doc,body,shared,async()=>null),false);
 doc.fileDigest='f'.repeat(64);assert.equal(c.register(doc,body,view,async()=>null),false);doc.fileDigest=edition;
 body.result[ordinal]='changed';assert.equal(c.register(doc,body,view,async()=>null),false);body.result[ordinal]=source;
 units[0].orig=source;assert.equal(c.register(doc,body,view,async()=>null),false);
});

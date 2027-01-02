import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {bindNativeItemOwnershipDocument,recordNativeItemOwnership} from '../src/native-item-ownership.mjs';
import {compactApprovedSeparateWholeMembers,prepareApprovedWholeNativeCorrectionMembers} from '../src/ordinary-reviewed-retained-group.mjs';
import {readAcceptedPageAssociation,isSupersededCurrentNativeBodyTarget} from '../src/reviewed-accepted-page-associations.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
test('current exact archived whole UI/caption and damaged procedure source reuses its independently verified member vector before inference',()=>{
 for(const [id,page,groups] of [['amat-p5000-rit-teos',5,[[12,13],[18,19]]],['foamtec-18',5,[[14,15,16]]],['foamtec-20',5,[[12,13]]],['yale-kla-p7',4,[[16,17]]]]){
  const p=packs.find(x=>x.id===id),archive=readRetainedSearchablePage(p,page),s=structuredClone(archive.effectiveSourceVariant??p.nativeSkeleton[page-1]),sections=Array.from({length:p.pages},(_,i)=>i+1===page?s:{p:i+1}),doc={fileDigest:p.rawSHA,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,p.rawSHA)},items=[],bindings=new Map(),terms=parseGlossary(glossarySeed),args={doc,section:s,terms,current:()=>true};
  assert.deepEqual(s.units.map(u=>u.orig),archive.body.lines);
  assert.equal(prepareApprovedWholeNativeCorrectionMembers(args).size,0,'copied source graph is not a private raw-owner proof');
  // Controlled private raw owner fixture from retained original geometry.
  // Production separately extracts original source; no PDF rerender here.
  for(const i of groups.flat())for(const b of s.units[i].boxes){bindings.set(b,[items.length]);items.push({str:b.text,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns[0].fontName});}
  recordNativeItemOwnership({items},s,bindings);const out=prepareApprovedWholeNativeCorrectionMembers(args);
  for(const ids of groups){
   const source=ids.map(i=>s.units[i].orig).join(' '),approved=readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body-group',source}),targets=ids.map(i=>archive.rows.find(r=>r.rowId===i).translation),proofs=ids.map(i=>out.get(s.units[i]));
   assert.ok(proofs.every(r=>r?.current()&&r.sourceOnly&&!r.automaticStore&&!r.paintAuthority&&!r.saveAuthority),id+':'+ids);assert.deepEqual(proofs.map(r=>r.text),targets);assert.ok(['',' '].some(sep=>targets.join(sep)===approved.translation));assert.ok(proofs.every(r=>r.wholeSource===source&&r.wholeTarget===approved.translation));
   assert.ok(!prepareApprovedWholeNativeCorrectionMembers({...args,archiveBlocked:u=>u===s.units[ids[0]]}).has(s.units[ids.at(-1)]));
   assert.equal(prepareApprovedWholeNativeCorrectionMembers({...args,doc:{...doc,fileDigest:'f'.repeat(64)}}).size,0);
   if(id==='amat-p5000-rit-teos'&&ids[0]===18)assert.match(proofs[1].text,/選擇 Manual（手動）/u);
  }
  const first=groups[0][0],last=groups[0].at(-1),selected=out.get(s.units[first]);s.units[last].orig=s.units[last].text='Changed source';assert.equal(selected.current(),false);
 }
});

test('actual Stepper p5–p6 approved cross-page source keeps before any reticles clause without learning a fragment',()=>{
 const p=packs.find(x=>x.id==='asml-cornell-stepper-training'),pages=[5,6],archives=pages.map(n=>readRetainedSearchablePage(p,n)),sections=Array.from({length:p.pages},(_,i)=>({p:i+1})),terms=parseGlossary(glossarySeed);
 for(const [i,n] of pages.entries()){sections[n-1]=structuredClone(archives[i].effectiveSourceVariant??p.nativeSkeleton[n-1]);assert.deepEqual(sections[n-1].units.map(u=>u.orig),archives[i].body.lines);}
 const doc={fileDigest:p.rawSHA,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,p.rawSHA)},left=sections[4],right=sections[5],members=[left.units.at(-1),right.units[0]],source=members.map(u=>u.orig).join(' '),approved=readAcceptedPageAssociation({edition:p.rawSHA,page:5,kind:'body-group',source}),args={doc,section:right,terms,current:()=>true};
 assert.ok(approved);assert.match(approved.translation,/在製作任何光罩之前/);
 assert.equal(prepareApprovedWholeNativeCorrectionMembers(args).has(members[1]),false,'copied skeleton is not real source ownership');
 for(const [s,u] of [[left,members[0]],[right,members[1]]]){const items=[],bindings=new Map();for(const b of u.boxes){bindings.set(b,[items.length]);items.push({str:b.text,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns[0].fontName});}recordNativeItemOwnership({items},s,bindings);}
 const got=prepareApprovedWholeNativeCorrectionMembers(args).get(members[1]);assert.ok(got?.current());assert.equal(got.text,archives[1].body.result[0]);assert.equal(got.text,'對準標記。務必在製作任何光罩之前先規劃對準策略，以免重複作業。');
 assert.equal(got.wholeTarget,approved.translation);assert.equal(got.automaticStore,false);assert.equal(got.paintAuthority,false);assert.equal(got.saveAuthority,false);
 assert.equal(prepareApprovedWholeNativeCorrectionMembers({...args,blocked:u=>u===members[0]}).has(members[1]),false);
 assert.equal(prepareApprovedWholeNativeCorrectionMembers({...args,archiveBlocked:u=>u===members[1]}).has(members[1]),false);
 members[0].orig=members[0].text='Changed preceding source';assert.equal(got.current(),false);
});

test('compact PECVD exact reviewed source member boundaries need real original ownership, not a complete prior page archive',()=>{
 const p=packs.find(x=>x.id==='amat-p5000-arizona-pecvd'),page=3,s=structuredClone(p.nativeSkeleton[page-1]),sections=p.nativeSkeleton.map((x,i)=>i===page-1?s:structuredClone(x)),doc={fileDigest:p.rawSHA,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,p.rawSHA)},lines=s.units.map(u=>u.orig),terms=parseGlossary(glossarySeed),args={doc,section:s,terms,current:()=>true},ids=[4,5];
 const compact=compactApprovedSeparateWholeMembers(p.rawSHA,page,lines);assert.equal(compact.length,1);assert.deepEqual(compact[0].rows.map(r=>r.ordinal),ids);assert.equal(compact[0].rows.map(r=>r.target).join(''),readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body-group',source:ids.map(i=>lines[i]).join(' ')}).translation);
 assert.deepEqual(compactApprovedSeparateWholeMembers(p.rawSHA,page,lines.map((s,i)=>i===4?s+' changed':s)),[]);assert.deepEqual(compactApprovedSeparateWholeMembers(p.rawSHA,page,[...lines,...lines]),[]);assert.deepEqual(compactApprovedSeparateWholeMembers('0'.repeat(64),page,lines),[]);
 assert.equal(prepareApprovedWholeNativeCorrectionMembers(args).size,0);
 const items=[],bindings=new Map();for(const i of ids)for(const b of s.units[i].boxes){bindings.set(b,[items.length]);items.push({str:b.text,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns[0].fontName});}recordNativeItemOwnership({items},s,bindings);
 const out=prepareApprovedWholeNativeCorrectionMembers(args);assert.equal(out.size,2);for(const i of ids){const r=out.get(s.units[i]);assert.ok(r.current());assert.equal(r.text,compact[0].rows.find(r=>r.ordinal===i).target);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.equal(r.automaticStore,false);}
 assert.equal(prepareApprovedWholeNativeCorrectionMembers({...args,archiveBlocked:u=>u===s.units[4]}).size,0);s.units[5].orig=s.units[5].text='changed';assert.equal(out.get(s.units[4]).current(),false);
});
test('current original PECVD owner supersedes exact prior target without globally excluding other context',()=>{
 const p=packs.find(x=>x.id==='amat-p5000-arizona-pecvd'),source=p.nativeSkeleton[2].units[7].orig,args={edition:p.rawSHA,page:3,source,targetSHA:'63bccceac3ce049fcf8fdb4e1f524519b1272d06e1427503f9c1c7d2a1a4e258'},a=readAcceptedPageAssociation({...args,kind:'body'});
 assert.equal(isSupersededCurrentNativeBodyTarget(args),true);for(const v of [{...args,targetSHA:a.targetSHA},{...args,edition:'0'.repeat(64)},{...args,page:2},{...args,source:source+' changed'}])assert.equal(isSupersededCurrentNativeBodyTarget(v),false);
});

test('all compact exact prior member boundaries project only through current approved whole authority, no archived target strings',async()=>{
 const {default:catalog}=await import('../src/compact-approved-separate-whole-members.json',{with:{type:'json'}}),{createHash}=await import('node:crypto'),H=x=>createHash('sha256').update(x).digest('hex');
 assert.equal(catalog.entries.length,80);assert.equal(new Set(catalog.entries.map(r=>r.edition+':'+r.page)).size,51);assert.equal(catalog.paintAuthority,false);assert.equal(catalog.saveAuthority,false);
 for(const key of new Set(catalog.entries.map(r=>r.edition+':'+r.page))){const [edition,n]=key.split(':'),page=+n,p=packs.find(x=>x.rawSHA===edition),lines=p.nativeSkeleton[page-1].units.map(u=>u.orig),expected=catalog.entries.filter(x=>x.edition===edition&&x.page===page),actual=compactApprovedSeparateWholeMembers(edition,page,lines);
  assert.equal(actual.length,expected.length,key);for(const r of actual){const e=expected.find(q=>q.sourceSHA===r.sourceSHA);assert.ok(e);assert.equal(H(r.target),e.targetSHA);assert.equal(r.rows.map(x=>x.target).join(e.separator),r.target);assert.deepEqual(r.rows.map(x=>({sourceSHA:H(x.source),targetSHA:H(x.target),characters:x.target.length})),e.members);assert.equal(Object.hasOwn(e,'target'),false);assert.equal(Object.hasOwn(e.members[0],'target'),false);assert.equal(compactApprovedSeparateWholeMembers(edition,page,lines.map((s,i)=>i===r.rows[0].ordinal?s+' changed':s)).some(q=>q.sourceSHA===r.sourceSHA),false);}
 }
});

test('current proven compact member groups win over omitted/older archive only, retain real native source and explicit override',async()=>{
 for(const [id,page,ids]of [['uic-kla-p7',1,[13,14]],['kla-arizona-p15',4,[29,30]],['foamtec-20',5,[12,13]]]){
  const p=packs.find(x=>x.id===id),s=structuredClone(p.nativeSkeleton[page-1]),sections=p.nativeSkeleton.map((x,i)=>i===page-1?s:structuredClone(x)),doc={fileDigest:p.rawSHA,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,p.rawSHA)},terms=parseGlossary(glossarySeed),args={doc,section:s,terms,current:()=>true,archiveBlocked:()=>true,compactBlocked:()=>false},lines=s.units.map(u=>u.orig),source=ids.map(i=>lines[i]).join(' '),g=compactApprovedSeparateWholeMembers(p.rawSHA,page,lines).find(r=>r.source===source);
  assert.ok(g,id);assert.equal(prepareApprovedWholeNativeCorrectionMembers(args).size,0,'caller archive-shaped row has no native source custody');
  const items=[],bindings=new Map();for(const i of ids)for(const b of s.units[i].boxes){bindings.set(b,[items.length]);items.push({str:b.text,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns[0].fontName});}recordNativeItemOwnership({items},s,bindings);
  const out=prepareApprovedWholeNativeCorrectionMembers(args);assert.ok(ids.every(i=>out.get(s.units[i])?.current()),id);assert.deepEqual(ids.map(i=>out.get(s.units[i]).text),g.rows.map(r=>r.target));assert.ok(ids.every(i=>out.get(s.units[i]).paintAuthority===false&&out.get(s.units[i]).saveAuthority===false));
  assert.ok(ids.every(i=>!prepareApprovedWholeNativeCorrectionMembers({...args,compactBlocked:u=>u===s.units[ids[0]]}).has(s.units[i])));s.units[ids[1]].orig=s.units[ids[1]].text='changed';assert.equal(out.get(s.units[ids[0]]).current(),false);
 }
});

test('actual body candidate arbitration gives current exact original approval priority over older packaged/generic same source, not private native roles',async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),H=x=>createHash('sha256').update(x.normalize('NFC').replace(/\s/gu,'')).digest('hex');
 const {prepareAcceptedNativeBodyPage,exactCurrentApprovedNativeBodyAuthority}=await import('../src/reviewed-accepted-page-associations.mjs'),{readApprovedDomainRelation}=await import('../src/approved-domain-relations.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('current:batchCurrent,blocked:(u,accepted)=>batchOverridden(u)||builtIn.has(u)||reviewedMemory.actions.has(u)||((reading=>reading&&!reading.currentNativeApprovedSource)(publicTechnicalPhraseReading'),to=app.indexOf('}):new Map();',from);assert.ok(from>=0&&to>from);
 const callback=app.slice(from,to).split('blocked:')[1];assert.ok(callback.startsWith('(u,accepted)=>'));
 const previous=callback.replace('!exactCurrentApprovedNativeBodyAuthority(accepted,{edition:coverageDoc.fileDigest,page:s.p,source:u.text})&&','true&&');assert.notEqual(previous,callback);
 for(const [id,page,index,oldSHA]of [['uic-kla-p7',1,12,'acb6ac2cc5c816d9fbd935704d6059af1bb71829e57624f727673add5084d51c'],['foamtec-29',2,8,'2b0c67cb645ac9175000f814d41aeabbfe2e41ad570fc86d5ae46d578351ebad']]){
  const p=packs.find(x=>x.id===id),s=structuredClone(p.nativeSkeleton[page-1]),sections=p.nativeSkeleton.map((x,i)=>i===page-1?s:structuredClone(x)),doc={fileDigest:p.rawSHA,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,p.rawSHA)},u=s.units[index],lines=s.units.map(u=>u.orig),terms=parseGlossary(glossarySeed),context={nativeDocumentRef:doc,nativeSectionRef:s,nativePageUnits:s.units,nativePageView:s.view,nativePageRotation:s.view.rotation,nativePageLines:lines,documentDigest:p.rawSHA,sourcePage:page,sourceOrdinal:index,maintenanceContext:true};
  const approved=readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body',source:u.orig});assert.ok(exactCurrentApprovedNativeBodyAuthority(approved,{edition:p.rawSHA,page,source:u.orig}));assert.notEqual(H(approved.translation),oldSHA);const historical=p.body[page-1].result[index];assert.equal(H(historical),oldSHA);assert.equal(readApprovedDomainRelation(u.orig,lines,context),approved.translation);assert.equal(H(readApprovedDomainRelation(u.orig,lines,{...context,documentDigest:undefined})),oldSHA);
  const hits=new Map([[u,{text:historical}]]),empty=new Map(),vars={batchOverridden:()=>false,builtIn:empty,reviewedMemory:{actions:empty},publicTechnicalPhraseReading:()=>null,publicTechnical:null,privateRows:empty,exactCurrentApprovedNativeBodyAuthority,coverageDoc:doc,s,batchReadings:hits,publicSeedReadings:hits,bundledBackfillReadings:hits,readApprovedDomainRelation,renderContext:context};
  const bind=(src,extra={})=>new Function(...Object.keys(vars),'return '+src)(...Object.values({...vars,...extra}));const args={doc,section:s,terms,context,current:()=>true,ordinals:[index]};
  assert.equal(prepareAcceptedNativeBodyPage({...args,blocked:bind(callback)}).size,0,'no private live native owner cannot mint authority');
  const items=[],bindings=new Map();for(const b of u.boxes){bindings.set(b,[items.length]);items.push({str:b.text,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns[0].fontName});}recordNativeItemOwnership({items},s,bindings);
  assert.equal(prepareAcceptedNativeBodyPage({...args,blocked:bind(previous)}).size,0,'old generic/packaged priority wrongly preempted current source');const r=prepareAcceptedNativeBodyPage({...args,blocked:bind(callback)}).get(u);assert.ok(r?.current(),id);assert.equal(r.target,approved.translation);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
  for(const extra of [{batchOverridden:()=>true},{builtIn:hits},{reviewedMemory:{actions:hits}},{publicTechnicalPhraseReading:()=>({})},{privateRows:hits}])assert.equal(prepareAcceptedNativeBodyPage({...args,blocked:bind(callback,extra)}).size,0);
  assert.equal(exactCurrentApprovedNativeBodyAuthority({...approved,targetSHA:'0'.repeat(64)},{edition:p.rawSHA,page,source:u.orig}),false);assert.equal(exactCurrentApprovedNativeBodyAuthority(approved,{edition:p.rawSHA,page:page+1,source:u.orig}),false);
 }
});

test('exact current source native IPA reading no longer held solely for optional approved chemical expansion',async()=>{
 const {prepareAcceptedNativeBodyPage}=await import('../src/reviewed-accepted-page-associations.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 for(const [id,page,index]of [['tel-oxs-appnote',3,3],['foamtec-26',7,7]]){
  const p=packs.find(x=>x.id===id),s=structuredClone(p.nativeSkeleton[page-1]),sections=p.nativeSkeleton.map((x,i)=>i===page-1?s:structuredClone(x)),doc={fileDigest:p.rawSHA,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,p.rawSHA)},u=s.units[index],lines=s.units.map(u=>u.orig),terms=new Map(),context={nativeDocumentRef:doc,nativeSectionRef:s,nativePageUnits:s.units,nativePageView:s.view,nativePageRotation:s.view.rotation,nativePageLines:lines,documentDigest:p.rawSHA,sourcePage:page,sourceOrdinal:index,maintenanceContext:true},approved=readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'body',source:u.orig});
  assert.notEqual(projectRequiredTerminology(u.orig,approved.translation,terms),approved.translation,'previous literal equality wrongly held the accepted IPA reading');
  const items=[],bindings=new Map();for(const b of u.boxes){bindings.set(b,[items.length]);items.push({str:b.text,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns[0].fontName});}recordNativeItemOwnership({items},s,bindings);
  const args={doc,section:s,terms,context,current:()=>true,blocked:()=>false,ordinals:[index]},r=prepareAcceptedNativeBodyPage(args).get(u);assert.ok(r?.current(),id);assert.equal(r.text,approved.translation);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
  const override=new Map([['ipa','使用者自訂']]);override.userKeys=new Set(['ipa']);assert.equal(prepareAcceptedNativeBodyPage({...args,terms:override}).size,0);
 }
});

test('UIC exact current approved native group outranks the actual outdated built-in reviewed fragments at real app admission',async()=>{
 const {lookupReviewedPdfPage}=await import('../src/reviewed-pdf-reuse.mjs'),{createHash}=await import('node:crypto'),{readFile}=await import('node:fs/promises'),H=x=>createHash('sha256').update(x.normalize('NFC').replace(/\s/gu,'')).digest('hex');
 const p=packs.find(x=>x.id==='uic-kla-p7'),page=5,s=structuredClone(p.nativeSkeleton[page-1]),sections=p.nativeSkeleton.map((x,i)=>i===page-1?s:structuredClone(x)),doc={fileDigest:p.rawSHA,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,p.rawSHA)},ids=[6,7,8],lines=s.units.map(u=>u.orig),g=compactApprovedSeparateWholeMembers(p.rawSHA,page,lines).find(r=>r.rows.some(x=>x.ordinal===6)),builtIn=await lookupReviewedPdfPage(p.rawSHA,page,s.units);
 assert.deepEqual(ids.map(i=>H(builtIn.get(s.units[i]))),['fb18d5c5f48aa4313612f9f7103fb1caba5ef4c8bc992526727df38e132f8970','62764f5852cef1ab7ae74bda41837ef7907228f3eb3644b9cf1e61e63eade6cd','438e72fd795485842cc040f472104424d13962ddfe887b1c2bee4fc7ea7c7a6f']);
 const items=[],bindings=new Map();for(const u of s.units)for(const b of u.boxes){bindings.set(b,[items.length]);items.push({str:b.text,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns?.[0]?.fontName??'f'});}recordNativeItemOwnership({items},s,bindings);
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('compactBlocked:(u,whole,target)=>'),end=app.indexOf('}):new Map();',start),expr=app.slice(start+'compactBlocked:'.length,end);
 const corrections=()=>null,empty=()=>false,terms=parseGlossary(glossarySeed),actions=new Map(),privateRows=new Map(),acceptedBodyReadings=new Map();
 const fn=new Function('builtIn','batchOwnerOverridden','sourceConflictFor','catalog','terms','reviewedMemoryOverridePresent','privateEntriesFor','j','scope','exactScope','findScopedCorrection','correctionSnapshot','reviewedMemory','publicTechnicalPhraseReading','publicTechnical','privateRows','acceptedBodyReadings','return '+expr)(builtIn,empty,empty,null,terms,empty,()=>[],null,'fab','exact',corrections,null,{actions},empty,null,privateRows,acceptedBodyReadings);
 const args={doc,section:s,terms,current:()=>true};
 assert(ids.every(i=>!prepareApprovedWholeNativeCorrectionMembers({...args,compactBlocked:u=>builtIn.has(u)}).has(s.units[i])),'old app prevented exact current group');
 const out=prepareApprovedWholeNativeCorrectionMembers({...args,compactBlocked:fn});assert.deepEqual(ids.map(i=>out.get(s.units[i])?.text),g.rows.map(r=>r.target));
 actions.set(s.units[6],true);assert(ids.every(i=>!prepareApprovedWholeNativeCorrectionMembers({...args,compactBlocked:fn}).has(s.units[i])),'explicit current reviewed action still wins');
});

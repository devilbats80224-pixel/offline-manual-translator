// Real public original native source, no raster, no model or private store.
// Target strings are independently reviewed bundled Traditional Chinese only;
// the fixture prints just exact counts.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {PDFDocument,PDFName,PDFArray,PDFRef,PDFRawStream} from 'pdf-lib';
import {prepareReviewedLogicalRolePageOmission,nativeLogicalRolePageOmissionCurrent} from '../src/native-logical-role-page-omission.mjs';
import {prepareDisplayBoundPageOmission} from '../src/pdf-native-scoped-omission.mjs';
import {proveNativeOriginalResourcePreservation} from '../src/native-original-resource-preservation.mjs';
import {exactNonpaintingPageClips,reviewedLogicalRoleGeometryCensus} from '../src/native-logical-role-clip-geometry.mjs';
import {readNativePageResourceWitness,sameAtomicPrimaryNonselectedPages} from '../src/pdf-native-resource-witness.mjs';
import {readPreservedRasterResourceClosure} from '../src/pdf-preserved-raster-resource-closure.mjs';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText,readNativeSeedLegacyOwnerMap} from '../src/native-page-text.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput,prepareOrdinaryExactRecoveredRoleReading,translateSplitClipLogicalInput} from '../src/native-split-clip-runtime.mjs';
import {reviewedLogicalRolePin,reviewedLogicalRoleProjection} from '../src/logical-role-source.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {unrelatedDomainSenseIssues} from '../src/domain-source-sense.mjs';
import {readReviewedLogicalContextBinding,resolveReviewedLogicalSource} from '../src/logical-contextual-source.mjs';
import {reviewedLogicalRolePins} from '../src/logical-role-source-pins.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';

const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of;
const load=bytes=>PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
function cloneContentReference(pdf,page){
 const leaf=pdf.getPage(page-1).node,old=leaf.get(N('Contents')),array=old instanceof PDFRef?pdf.context.lookup(old):old,refs=array instanceof PDFArray?array.asArray():[old],stream=pdf.context.lookup(refs[0]);
 assert.ok(stream instanceof PDFRawStream);refs[0]=pdf.context.register(stream.clone(pdf.context));
 leaf.set(N('Contents'),array instanceof PDFArray?(old instanceof PDFRef?pdf.context.register(pdf.context.obj(refs)):pdf.context.obj(refs)):refs[0]);
}
export async function verifyNativeLogicalRoleSourceFixture(root,{physicalCandidate}={}){
 assert.equal(H(await readFile(path.join(root,'manifest.json'))),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 assert.equal(reviewedLogicalRolePins.length,28);
 let count=0,atomic=0,negatives=0,mappedRoleRows=0,geometryRows=0,geometryClear=0,geometryHeld=0,geometryNegative=0,resourceOrdinary=0,resourcePreserved=0,resourceExact=0,preservationPages=0,preservationRows=0,preservationOldHeld=0,preservationNegatives=0,omissionPages=0,omissionRows=0,omissionForeignDigestHeld=0,omissionNegatives=0,historicalOmissionPages=0;const targets=new Set();
 for(const [id,edition] of [['foamtec-14','6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7'],['tel-oxs-appnote','74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03']]){
  const bytes=await readFile(path.join(root,'fixtures',id+'.pdf'));assert.equal(H(bytes),edition);
  const base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS},task=getDocument({...base,data:new Uint8Array(bytes)}),sections=[],candidates=new Map(),pins=reviewedLogicalRolePins.filter(p=>p.edition===edition);
  try{
   const pdf=await task.promise,metadata=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});
   for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p);try{const raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});sections.push(section);
     if(pins.some(x=>x.page===p)){
      const list=await pg.getOperatorList();candidates.set(p,captureSplitClipNativePage({section,items:raw.items,list,OPS}));
      const single=pins.filter(x=>x.page===p&&x.members.length===1);
      if(single.length){
       const annotations=await pg.getAnnotations({intent:'any'}),originalList=JSON.stringify(list.fnArray),[ordinary,preserved,exact]=await Promise.all([readNativePageResourceWitness({document:metadata,pageNumber:p,ordered:true}),readPreservedRasterResourceClosure(metadata,p),readNativePageResourceWitness({document:metadata,pageNumber:p,ordered:true,scopedOriginalSha:edition})]);
       let clearOnPage=0;const clearOrdinals=[],clearTargets=[];
       for(const pin of single){
        const input={section,raw,list,OPS,memberOrdinals:[pin.ordinal],annotationCount:annotations.length},geometry=reviewedLogicalRoleGeometryCensus(input);
        assert.ok(geometry);assert.equal(geometry.sourceOnly,true);assert.equal(geometry.paintAuthority,false);assert.equal(geometry.physicalAcceptance,'held');assert.ok(geometry.oldConflicts.length>0);assert.ok(geometry.nonpaintingClips.length>0);
        assert.equal(JSON.stringify(list.fnArray),originalList);geometryRows++;if(geometry.conflicts.length)geometryHeld++;else{geometryClear++;clearOnPage++;clearOrdinals.push(pin.ordinal);clearTargets.push(...section.units[pin.ordinal].boxes.map((b,i)=>({original:b.text,scope:geometry.scopes[i]})));}
        resourceOrdinary+=Number(!!ordinary);resourcePreserved+=Number(!!preserved);resourceExact+=Number(!!exact);
        if(geometryRows===1){
         const i=geometry.nonpaintingClips[0],args=list.argsArray[i],painted={fnArray:list.fnArray.slice(),argsArray:list.argsArray.slice()};
         painted.argsArray[i]=[OPS.fill,args[1],args[2]];assert.ok(!exactNonpaintingPageClips(painted,section.view.viewBox,OPS).includes(i));geometryNegative++;
         const malformed={fnArray:list.fnArray.slice(),argsArray:list.argsArray.slice()},path=new Float32Array(args[1][0]);path[4]+=1;malformed.argsArray[i]=[OPS.endPath,[path],args[2]];assert.ok(!exactNonpaintingPageClips(malformed,section.view.viewBox,OPS).includes(i));geometryNegative++;
         const noClip={fnArray:list.fnArray.slice(),argsArray:list.argsArray.slice()};noClip.fnArray[i-1]=OPS.endPath;assert.ok(!exactNonpaintingPageClips(noClip,section.view.viewBox,OPS).includes(i));geometryNegative++;
         const unbalanced={fnArray:[OPS.save,...list.fnArray],argsArray:[[],...list.argsArray]};assert.equal(exactNonpaintingPageClips(unbalanced,section.view.viewBox,OPS),null);geometryNegative++;
         assert.equal(reviewedLogicalRoleGeometryCensus({...input,annotationCount:1}),null);geometryNegative++;
        }
       }
       if(clearOnPage){
        const digest=s=>H(JSON.stringify(s.units.map(u=>[u.text,u.boxes.map(b=>[b.x,b.y,b.w,b.h].map(n=>Math.round(n*1000))),u.boxes.map(b=>b.noOverlay===true)]))),selected=single.filter(pin=>clearOrdinals.includes(pin.ordinal));
        if(selected.some(pin=>pin.pageSHA!==digest(section))){
         const old=readNativeSeedLegacyOwnerMap(section);assert.ok(old?.current(),'historical source-only omission requires parser-authenticated owner graph');
         for(const pin of selected){assert.equal(digest(old.legacy),pin.pageSHA);assert.deepEqual(old.map([pin.ordinal]),[pin.ordinal]);}
         historicalOmissionPages++;
        }
        // The original source is allowed regardless of its file size.
        // A foreign edition is rejected before parsing, while the exact
        // selected owner omission is independently reopened and verified.
        const original=new Uint8Array(bytes),open=data=>getDocument({...base,disableFontFace:true,data}),sourceInput={source:original,sourceSha:edition,pageNumber:p,ordinals:clearOrdinals,open,OPS,current:()=>true};
        let foreignOpens=0;assert.equal(await prepareDisplayBoundPageOmission({source:original,sourceSha:'0'.repeat(64),pageNumber:p,displayRotation:0,targets:clearTargets,OPS,open:()=>{foreignOpens++;throw Error('foreign source must fail before parsing');}}),null);assert.equal(foreignOpens,0);omissionForeignDigestHeld++;
        const omitted=await prepareReviewedLogicalRolePageOmission(sourceInput);assert.ok(omitted,'source-only bounded page omission');
        assert.equal(omitted.binding.sourceOnly,true);assert.equal(omitted.binding.paintAuthority,false);assert.equal(omitted.binding.physicalAcceptance,'held');assert.equal(omitted.binding.selectedContentAcceptance,'native-source-omission-only');
        assert.deepEqual(omitted.binding.ordinals,clearOrdinals);assert.ok(omitted.binding.operators>=clearOnPage&&Number.isSafeInteger(omitted.binding.slotCount)&&omitted.binding.slotCount>=omitted.binding.operators&&Number.isSafeInteger(omitted.binding.decodedBytes)&&omitted.binding.decodedBytes>0);
        assert.ok(await nativeLogicalRolePageOmissionCurrent(omitted,original));assert.equal(H(omitted.bytes),omitted.binding.sha);
        const reopened=await load(omitted.bytes);assert.equal(await sameAtomicPrimaryNonselectedPages(metadata,reopened,p),false);preservationOldHeld++;
        assert.equal(omitted.binding.originalRefs,id==='foamtec-14'?413:457);assert.equal(omitted.binding.originalStreamBytes,id==='foamtec-14'?14747471:14732836);assert.equal(H(original),edition);
        preservationPages++;preservationRows+=clearOnPage;omissionPages++;omissionRows+=clearOnPage;
        if(physicalCandidate)await physicalCandidate({source:original,omission:omitted,pageNumber:p,ordinals:clearOrdinals,open:(data,extra={})=>getDocument({...base,...extra,data}),OPS});
        if(omissionPages===1){
         // Actual original negative: duplicate selection, unknown role,
         // changed source digest and observed stale current are not omissions.
         for(const invalid of [{ordinals:[...clearOrdinals,clearOrdinals.at(-1)]},{ordinals:[0]},{sourceSha:'0'.repeat(64)},{current:()=>false}]){
          assert.equal(await prepareReviewedLogicalRolePageOmission({...sourceInput,...invalid}),null);omissionNegatives++;
         }
         // Controlled ambiguity in the real renderer boundary: duplicate a
         // selected native show instance. Raw-slot/owner proof must refuse,
         // never treat another matching glyph as the selected original.
         const ambiguousOpen=data=>{const task=open(data);return {promise:task.promise.then(doc=>({numPages:doc.numPages,getPage:async n=>{const page=await doc.getPage(n),get=page.getOperatorList.bind(page);page.getOperatorList=async()=>{const list=await get(),at=list.fnArray.findIndex(x=>x===OPS.showText);return {...list,fnArray:[...list.fnArray.slice(0,at),OPS.showText,...list.fnArray.slice(at)],argsArray:[...list.argsArray.slice(0,at),list.argsArray[at],...list.argsArray.slice(at)]};};return page;}})),destroy:()=>task.destroy()};};
         assert.equal(await prepareReviewedLogicalRolePageOmission({...sourceInput,open:ambiguousOpen}),null);omissionNegatives++;
         const byte=omitted.bytes[0];omitted.bytes[0]^=1;assert.equal(await nativeLogicalRolePageOmissionCurrent(omitted,original),false);omitted.bytes[0]=byte;assert.equal(await nativeLogicalRolePageOmissionCurrent(omitted,original),false);omissionNegatives++;
         // Retain one independent no-op clone regression for resource mutation
         // tests, not a duplicate clone for every already-proved page.
         const candidateDoc=await load(original);cloneContentReference(candidateDoc,p);
         const candidate=await candidateDoc.save({useObjectStreams:false});let current=true;const input={source:original,sourceSha:edition,candidate,selectedPage:p,current:()=>current},preservation=await proveNativeOriginalResourcePreservation(input);
         assert.ok(preservation?.originalResourcesPreserved&&preservation.nonselectedPagesPreserved&&preservation.metadataPreserved);assert.equal(preservation.selectedContentReferencesChanged,1);assert.equal(preservation.selectedContentAcceptance,'unknown');assert.equal(preservation.paintAuthority,false);
         const negative=async mutate=>{const d=await load(candidate);await mutate(d);const changed=await d.save({useObjectStreams:false});assert.equal(await proveNativeOriginalResourcePreservation({...input,candidate:changed}),null);preservationNegatives++;};
         // Existing original object/resource, nonselected page and metadata
         // edits must all be caught; no reconstruction or special-case alias.
         await negative(d=>{const obj=d.getPage(p-1).node.Resources().lookup(N('XObject'));const image=obj.lookup(obj.keys()[0]);assert.ok(image instanceof PDFRawStream);image.getContents()[0]^=1;});
         await negative(d=>d.getPage(p===1?1:0).setCropBox(1,1,610,790));
         await negative(d=>d.getPage(p-1).setCropBox(1,1,610,790));
         await negative(d=>d.setTitle('synthetic-metadata-drift'));
         await negative(d=>d.context.register(d.context.obj({Probe:1})));
         await negative(d=>{const other=d.getPage(p===1?1:0).node.get(N('Contents'));d.getPage(p-1).node.set(N('Contents'),other);});
         assert.equal(await proveNativeOriginalResourcePreservation({...input,sourceSha:'0'.repeat(64)}),null);preservationNegatives++;
         current=false;assert.equal(await proveNativeOriginalResourcePreservation(input),null);current=true;preservationNegatives++;
        }
       }
      }
     }}finally{pg.cleanup();}}
   const doc={fileDigest:edition,sections,renderComparison(){}},revision=['fixture'],groupNegatives=[];
   for(const [page,candidate] of candidates){
    const section=sections[page-1];assert.ok(candidate&&bindSplitClipNativePage(candidate,doc,edition));
    const tokens=await prepareSplitClipNativeInputs({candidate,doc,section,edition,source:new Uint8Array(bytes),OPS,revision,readRevision:()=>revision,current:()=>true,open:(data,extra)=>getDocument({...base,...extra,data})});
    for(const pin of pins.filter(x=>x.page===page)){
     const unit=section.units.find(u=>reviewedLogicalRolePin(doc,page,u)===pin),ordinal=section.units.indexOf(unit),token=tokens.find(t=>readSplitClipNativeInput(t,doc,page,unit)?.kind==='damaged-ligature');assert.ok(token,`exact current owner ${id} p${page}, former ${pin.ordinal}, current ${ordinal}`);
     if(ordinal!==pin.ordinal){const history=readNativeSeedLegacyOwnerMap(section);assert.ok(history?.current());assert.deepEqual(history.map(pin.members.map(m=>m.ordinal)),pin.members.map((_,i)=>ordinal+i));assert.notEqual(reviewedLogicalRolePin(doc,page,section.units[pin.ordinal]),pin);mappedRoleRows++;}
     const resolution=resolveScopedLexicalTerms({defaults:parseGlossary(defaultTerms('fab')),current:parseGlossary(defaultTerms('fab'))});
     const terms=resolution.terms;Object.defineProperty(terms,Symbol('document-scoped-terms'),{value:resolution});
     let live=true,override=false;
     const input={doc,page,unit,tokens:[{token,page,unit}],revision,readRevision:()=>revision,current:()=>live,overridden:()=>override,scope:'fab:document-'+edition,terms,context:{documentDigest:edition,sourcePage:page,nativePageLines:section.units.map(u=>u.text),maintenanceContext:true},entries:[]};
     const binding=await readReviewedLogicalContextBinding(input);assert.equal(binding?.sourceSHA,pin.sourceSHA);
     const out=await resolveReviewedLogicalSource(input);assert.equal(out?.targetSHA,pin.targetSHA);assert.equal(H(out.text),pin.targetSHA);assert.equal(out.reviewedLogicalRole,pin.role);
     assert.equal(out.bundledReviewedReading,true);assert.equal(out.ownerReviewedContextualReading,false);assert.ok(out.current());
     for(const k of ['semanticAccepted','verifiedProcedure','paintAuthority','automaticStore','oldMemoryEligible'])assert.equal(out[k],false);
     assert.ok(section.units.every(u=>u.tr===null));count++;targets.add(out.targetSHA);if(pin.members.length===2)atomic++;
     if(pin.members.length===2)groupNegatives.push({input,out,pin,ordinal});
     if(id==='tel-oxs-appnote'&&page===2&&ordinal===0){
      // Existing actual PDF.js token and exact approved title, no additional
      // parser, OCR or model. Ordinary retained role selection is separate
      // from the complete reviewed logical-owner source above.
      const profile=detectDocumentProfile(doc.sections),defaults=parseGlossary(defaultTerms(profile));
      const actualTerms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:verifiedPublicSource(edition)}).terms;
      const nativePageLines=section.units.map(u=>u.text),nativeDocumentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text));
      const adj=n=>sections[n-1]?{page:n,lines:sections[n-1].units.map(u=>u.text)}:null;
      const context={documentDigest:edition,sourcePage:page,nativePageLines,nativeDocumentLines,nativeAdjacentPageLines:{prev:adj(page-1),next:adj(page+1)},maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines)};
      const args={token,doc,page,unit,terms:actualTerms,context,current:()=>true,blocked:()=>false},retained=prepareOrdinaryExactRecoveredRoleReading(args);
      assert.equal(retained?.targetSHA,H('TEL OXS 模組濕式清潔的真空腔室預防保養程序'));
      assert.equal(prepareOrdinaryExactRecoveredRoleReading({...args,blocked:()=>true}),null);
      const draft=await translateSplitClipLogicalInput(token,doc,page,unit,{terms:actualTerms,context,current:()=>true,ordinaryRetainedReading:true,requiredRetainedReading:retained,translate:()=>{throw Error('exact ordinary reviewed source attempted inference');}});
      assert.equal(draft?.targetSHA,retained.targetSHA);assert.equal(draft.reviewedRelation.retainedReadingOnly,true);assert.equal(draft.paintAuthority,false);assert.equal(unit.tr,null);
     }

     if(count===1){
      assert.equal(await resolveReviewedLogicalSource({...input,scope:'foreign'}),null);negatives++;
      // Real application dispatch with actual source token and actual resolver,
      // not an extracted target assertion. A filtered active wrong-sense
      // entry must hold instead of falling through to the bundled reading.
      const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('async function prepareLogicalOwnerPage('),end=app.indexOf('function nativeSplitClipSection(',start);
      assert.ok(start>0&&end>start);
      const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
      const dispatch=new AsyncFunction('j','input','activePrivateEntriesFor','privateEntriesFor','corrections','readSplitClipNativeInput','reviewedMemoryOverride','reviewedMemoryOverridePresent','sourceConflictFor','findScopedCorrection','resolveReviewedLogicalSource','reviewedLogicalRolePin','reviewedLogicalRoleProjection',app.slice(start,end)+'return prepareLogicalOwnerPage(j,input);');
      const j={doc,docConsumables:{},sessionContextualEntries:[]},appInput={doc,section,byUnit:new Map([[unit,token]]),terms,context:input.context,revision,readRevision:()=>revision,current:()=>true,scope:input.scope,exactScope:input.scope},corrections=[];let raw=[],resolveCalls=0;
      const run=()=>dispatch(j,appInput,()=>raw,()=>raw.filter(e=>!unrelatedDomainSenseIssues(e.source,e.translation).length),corrections,readSplitClipNativeInput,()=>false,reviewedMemoryOverridePresent,()=>false,()=>null,async x=>{resolveCalls++;return resolveReviewedLogicalSource(x);},reviewedLogicalRolePin,reviewedLogicalRoleProjection);
      const applied=await run();assert.equal(applied.get(unit)?.reviewed?.targetSHA,pin.targetSHA);assert.equal(resolveCalls,1);
      const memberSource=readSplitClipNativeInput(token,doc,page,unit).source,companion=section.units[ordinal+1];
      assert.notEqual(memberSource,binding.source);assert.ok(companion);
      corrections.push({scope:input.scope,source:memberSource,translation:'大學'});assert.equal((await run()).get(unit)?.reviewed,null);assert.equal(resolveCalls,1);corrections.pop();negatives++;
      corrections.push({scope:input.scope,source:companion.orig,translation:'大學'});assert.equal((await run()).get(unit)?.reviewed,null);assert.equal(resolveCalls,1);corrections.pop();negatives++;
      raw=[{scope:input.scope,source:binding.source,translation:'大學',association:{version:2,edition,page}}];assert.ok(unrelatedDomainSenseIssues(binding.source,raw[0].translation).length);assert.equal((await run()).get(unit)?.reviewed,null);assert.equal(resolveCalls,1);negatives++;
      assert.equal(await resolveReviewedLogicalSource({...input,tokens:[]}),null);negatives++;
      assert.equal(await resolveReviewedLogicalSource({...input,tokens:[{token:{},page,unit}]}),null);negatives++;
      assert.equal(await resolveReviewedLogicalSource({...input,doc:{...doc}}),null);negatives++;
      const other={scope:input.scope,source:binding.source,translation:'大學',association:{page,version:2}};assert.equal(await resolveReviewedLogicalSource({...input,entries:[other]}),null);negatives++;
      override=true;assert.equal(await resolveReviewedLogicalSource(input),null);override=false;negatives++;
      terms.userKeys.add('chamber');terms.set('chamber','不相容術語');assert.equal(await resolveReviewedLogicalSource(input),null);terms.userKeys.delete('chamber');terms.set('chamber',parseGlossary(defaultTerms('fab')).get('chamber'));negatives++;
      live=false;assert.equal(out.current(),false);live=true;assert.equal(out.current(),false);negatives++;
     }
    }
   }
   // Three distinct real group tokens, after the positive source census.
   // Each original graph mutation is observed under its own still-live
   // token; no invalidation of another test is mistaken for a negative.
   if(groupNegatives.length){
    const distinct=groupNegatives.filter((v,i,a)=>a.findIndex(x=>x.pin.page===v.pin.page)===i).slice(-3);assert.equal(distinct.length,3);
    for(const [k,{input,out,pin,ordinal}] of distinct.entries()){
     const section=doc.sections[pin.page-1],member=section.units[ordinal+1];assert.ok(out.current());
     if(k===0){const old=member.boxes[0].x;member.boxes[0].x+=80;assert.equal(await resolveReviewedLogicalSource(input),null);assert.equal(out.current(),false);member.boxes[0].x=old;}
     if(k===1){const old=section.units.splice(ordinal+1,1)[0];assert.equal(await resolveReviewedLogicalSource(input),null);assert.equal(out.current(),false);section.units.splice(ordinal+1,0,old);}
     if(k===2){const old=member.orig;member.orig=member.text='Changed source';assert.equal(await resolveReviewedLogicalSource(input),null);assert.equal(out.current(),false);member.orig=member.text=old;}
     assert.equal(out.current(),false);negatives++;
    }
   }
  }finally{await task.destroy();}
 }
 assert.ok(historicalOmissionPages>=1);assert.ok(mappedRoleRows>=1);
 assert.equal(count,28);assert.equal(atomic,8);assert.equal(targets.size,10);
 assert.deepEqual({geometryRows,geometryClear,geometryHeld,geometryNegative,resourceOrdinary,resourcePreserved,resourceExact},{geometryRows:20,geometryClear:13,geometryHeld:7,geometryNegative:5,resourceOrdinary:0,resourcePreserved:0,resourceExact:1});
 assert.deepEqual({preservationPages,preservationRows,preservationOldHeld,preservationNegatives},{preservationPages:9,preservationRows:13,preservationOldHeld:9,preservationNegatives:8});
 assert.deepEqual({omissionPages,omissionRows,omissionForeignDigestHeld,omissionNegatives},{omissionPages:9,omissionRows:13,omissionForeignDigestHeld:9,omissionNegatives:6});
 return {count,atomic,uniqueTargets:targets.size,negatives,geometryRows,geometryClear,geometryHeld,geometryNegative,resourceOrdinary,resourcePreserved,resourceExact,preservationPages,preservationRows,preservationOldHeld,preservationNegatives,omissionPages,omissionRows,omissionForeignDigestHeld,omissionNegatives,historicalOmissionPages,mappedRoleRows,sourceOnly:true,paintAuthority:false,automaticStore:false};
}

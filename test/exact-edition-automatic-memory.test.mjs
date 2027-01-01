import {readNativeTypedRole} from '../src/native-typed-role-source.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument,nativeItemOwnershipForDocumentPages} from '../src/native-item-ownership.mjs';
import {captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {sealTranslationAssociationPage,translationAssociationProposalsCurrent} from '../src/translation-time-association.mjs';
import {parseGlossary,renderText,verifyAutomaticRelation} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {createDurableMemory} from '../src/local-durable-memory.mjs';
import * as m from '../src/automatic-translation-memory.mjs';
const source='Once the etch is complete, transfer the wafers back into the cassette.';
const title='Example equipment maintenance manual';
const sha=x=>createHash('sha256').update(x).digest('hex');
async function fixture(label=title,count=1){
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
 for(let i=0;i<count;i++){const p=pdf.addPage([900,540]);p.drawText(label,{x:40,y:470,size:12,font});p.drawText(source,{x:40,y:420,size:12,font});}
 return pdf.save({useObjectStreams:false});
}
async function open(bytes){
 const fileDigest=sha(bytes),task=getDocument({data:bytes.slice(),useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{const pdf=await task.promise,sections=[];for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});sections.push(section);}
 return {fileDigest,sections,renderComparison(){},scannedPages:[],nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,fileDigest)};
 }finally{await task.destroy();}
}
const opts=(doc,scope)=>({documentScope:m.automaticRenderingScope(scope),automaticMemoryScope:scope,documentDigest:doc.fileDigest,sourcePage:1,nativePageLines:doc.sections[0].units.map(u=>u.text),nativeDocumentLines:doc.sections[0].units.map(u=>u.text),nativeDocumentRef:doc,maintenanceContext:true,documentMaintenanceContext:true});
test('unknown exact native edition persists verified whole relation via actual app readback and reopens before inference',async()=>{
 const bytes=await fixture(),doc=await open(bytes),s=doc.sections[0],u=s.units[1],terms=parseGlossary(defaultTerms('fab')),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 // The previous title-only detector is RED for this exact native source.
 assert.equal(m.detectAutomaticMemoryScope(doc.sections),null);
 const scope=m.detectAutomaticMemoryScopeForDocument(doc,'fab');assert.equal(scope,'fab:edition-local-'+doc.fileDigest);assert.equal(m.automaticRenderingScope(scope),null);
 const context=opts(doc,scope),draft=await renderText(source,terms,()=>assert.fail('verified source must not invoke provider'),context);
 const target=draft.text;assert.equal(draft.verifiedProcedure,true);assert.equal(await verifyAutomaticRelation(source,target,terms,context),true);
 const revision=['exact'],entry={lines:[title,source],result:[title,target],unresolved:[false,false]},rows=[{unit:s.units[0],source:title,target:title,disposition:'not-verified'},{unit:u,source,target,disposition:'verified-current-relation'}];
 assert.equal(await sealTranslationAssociationPage({doc,section:s,entry,rows,token:captureImageCoverageContext(doc,1,revision),revision,readRevision:()=>revision,current:()=>true,verify:(a,b)=>verifyAutomaticRelation(a,b,terms,context)}),true);
 const proposal={scope,page:0,unit:1,source,translation:target},job={doc,sections:[entry],autoProposals:{rows:[proposal]},automaticScope:scope,profile:'fab',docConsumables:new Map(),glossary:'exact'};
 let disk;
 const move=async f=>{if(f){const next=f(structuredClone(disk));if(next!==undefined)disk=structuredClone(next);}return structuredClone(disk);};
 const instance=()=>createDurableMemory({move,seed:()=>({}),validate:o=>({automatic:o?.automatic??'',corrections:o?.corrections??'',glossary:o?.glossary??''})});
 const vettedMemory=instance();await vettedMemory.start();
 const corrections=[],env={flushCommittedContextualPages:async()=>{},readNativeTypedRole,automaticReuseSourceEligible:m.automaticReuseSourceEligible,fullSopOffline:false,memoryOption:{checkbox:{checked:true}},readyDocument:()=>true,cancelled:false,$:()=>({checked:false}),memoryNeedsRetry:false,jobs:[job],memoryScopeFor:()=> 'fab',memoryEpoch:0,
 automaticMemory:[],automaticMemoryStoredBytes:'',automaticMemoryBasis:{corrections:'',glossary:''},termsFor:()=>terms,activeGlossary:()=>job.glossary,corrections,serializeCorrections:JSON.stringify,
 sourceConflictFor:()=>false,findScopedCorrection:()=>null,captureAutomaticSourceGraph:m.captureAutomaticSourceGraph,translationAssociationProposalsCurrent,
 learnFinishedTranslations:m.learnFinishedTranslations,verifyAutomaticRelation,maintenanceRenderingContext:()=>context,chamberScopeFor:()=>null,serializeAutomaticMemory:m.serializeAutomaticMemory,
 vettedMemory,queueFolderBackup:()=>{},refreshMemory:()=>{}};
 const a=app.indexOf('async function learnFinishedJob('),b=app.indexOf('async function runBatch(',a);assert.ok(a>=0&&b>a);
 await new Function(...Object.keys(env),app.slice(a,b)+'return learnFinishedJob;')(...Object.values(env))(job);
 assert.equal(job.associationBatchState,'readback-confirmed');
 const reopenedStore=await instance().start(),snapshot=reopenedStore.data.automatic,memory=m.readAutomaticMemory(snapshot);
 assert.equal(memory.length,1);assert.ok(!snapshot.includes(source)&&!snapshot.includes(title)&&!snapshot.includes(doc.fileDigest));
 const reopened=await open(bytes),rs=reopened.sections[0],ru=rs.units[1],reScope=m.detectAutomaticMemoryScopeForDocument(reopened,'fab'),ctx=opts(reopened,reScope);
 assert.equal(reScope,scope);
 const helperStart=app.indexOf('async function currentAutomaticHit('),helperEnd=app.indexOf('// Select only exact current native paragraph runs',helperStart);
 assert.ok(helperStart>=0&&helperEnd>helperStart);
 const bindings={syntheticPublic:false,coverageDoc:reopened,alternatePageContext:null,memoryOption:{checkbox:{checked:true}},automaticMemory:memory,automaticReuseSourceEligible:m.automaticReuseSourceEligible,findScopedCorrection:()=>null,correctionSnapshot:[],scope:'fab',exactScope:'fab:document-'+reopened.fileDigest,j:{doc:reopened,automaticScope:reScope},captureAutomaticSourceGraph:m.captureAutomaticSourceGraph,index:0,s:rs,renderContext:ctx,serializeAutomaticMemory:m.serializeAutomaticMemory,terms,pageRevision:()=>revision,coverageRevision:()=>revision,revision,automaticRevision:revision,lookupCurrentAutomaticTranslation:m.lookupCurrentAutomaticTranslation,verifyAutomaticRelation};
 const fn=new Function(...Object.keys(bindings),app.slice(helperStart,helperEnd)+'return currentAutomaticHit;')(...Object.values(bindings));
 const hit=await fn(ru);assert.equal(hit?.text,target);assert.equal(hit.current(),true);
 // Existing correction precedence still wins and a changed exact edition is
 // not a family lookup. Raw or forged digest cannot grant the new scope.
 const guarded= m.captureAutomaticSourceGraph(reopened,scope),verify=(a,b)=>verifyAutomaticRelation(a,b,terms,ctx);
 assert.equal(await m.getAutomaticTranslation(memory,scope,source,verify),null);
 assert.equal(await m.getAutomaticTranslation(memory,scope,source,verify,()=>true),null);
 assert.deepEqual(await m.learnFinishedTranslations([], [proposal],{completed:true,verify:()=>true}),[]);
 const other=await open(await fixture('Different equipment maintenance manual')),otherScope=m.detectAutomaticMemoryScopeForDocument(other,'fab');
 assert.notEqual(otherScope,scope);assert.equal(await m.getAutomaticTranslation(memory,otherScope,source,()=>true,m.captureAutomaticSourceGraph(other,otherScope)),null);
 assert.equal(m.detectAutomaticMemoryScopeForDocument({...reopened,fileDigest:'f'.repeat(64)},'fab'),null);
 assert.equal(m.detectAutomaticMemoryScopeForDocument({...reopened,scannedPages:[1]},'fab'),null);
 assert.equal(m.detectAutomaticMemoryScopeForDocument({...reopened,nativeSourceItemAt:()=>null},'fab'),null);
 assert.equal(m.detectAutomaticMemoryScopeForDocument(await open(await fixture('KLA Tencor P16 Step Profilometer')),'fab'),null);
 assert.equal(m.detectAutomaticMemoryScopeForDocument(await open(await fixture('AMAT P5000 PE-CVD SOP')),'fab'),'fab:amat-p5000-pecvd');
 const correctionFn=new Function(...Object.keys(bindings),app.slice(helperStart,helperEnd)+'return currentAutomaticHit;')(...Object.values({...bindings,findScopedCorrection:()=>target}));
 assert.equal(await correctionFn(ru),null);
 ru.orig='Damaged \ufffd source';assert.equal(guarded(),false);assert.equal(hit.current(),false);ru.orig=source;assert.equal(guarded(),false);
 assert.equal(await verifyAutomaticRelation(source,target,terms,{...ctx,documentDigest:other.fileDigest}),false);
});

test('multi-page exact edition guard compares every actual page and owner, revoking distant change and ABA',async()=>{
 const doc=await open(await fixture(title,24)),scope=m.detectAutomaticMemoryScopeForDocument(doc,'fab');
 assert.ok(scope);const g=m.captureAutomaticSourceGraph(doc,scope);assert.equal(g(),true);
 const old=doc.sections.map((_,i)=>nativeItemOwnershipForDocument(doc,i+1)),bulk=nativeItemOwnershipForDocumentPages(doc);
 assert.deepEqual(bulk,old);assert.equal(bulk.length,24);
 const last=doc.sections.at(-1).units.at(-1),box=last.boxes[0],x=box.x;
 box.x=x+.2;assert.equal(g(),false);box.x=x;assert.equal(g(),false);
 const current=m.captureAutomaticSourceGraph(doc,scope);assert.equal(current(),true);
 const label=doc.sections.at(-1).label;doc.sections.at(-1).label='different';assert.equal(current(),false);
 doc.sections.at(-1).label=label;assert.equal(current(),false);
 const scan=m.captureAutomaticSourceGraph(doc,scope);assert.equal(scan(),true);doc.scannedPages.push(24);assert.equal(scan(),false);doc.scannedPages.pop();assert.equal(scan(),false);
});

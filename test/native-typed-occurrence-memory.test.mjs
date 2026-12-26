import test from 'node:test';
import assert from 'node:assert/strict';
import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument,nativeTypedRoleOwnershipForDocument} from '../src/native-item-ownership.mjs';
import {prepareNativeTypedOccurrence,lookupNativeTypedOccurrence} from '../src/native-typed-occurrence-memory.mjs';
import {captureDocumentSourceContext,captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {learnNativeTypedOccurrenceTranslations,readAutomaticMemory,serializeAutomaticMemory,getAutomaticTranslation} from '../src/automatic-translation-memory.mjs';
const source='• (2) HT9999X-7 Large MiraWIPE® Wiper (12”x24”)';
function fixture({foreignX=400,foreignWidth=25,edition='a'.repeat(64)}={}){
 const item=(str,x,width)=>({str,dir:'ltr',transform:[10,0,0,10,x,100],width,height:10,hasEOL:true,fontName:'F1'});
 const raw={items:[item(source,40,250),item('Foreign raw text',foreignX,foreignWidth)]};
 const box={...nativeLineSourceProjection([raw.items[0]]),noOverlay:false},unit={text:source,orig:source,boxes:[box],tr:null},view={width:600,height:800,rotation:0,viewBox:[0,0,600,800],transform:[1,0,0,-1,0,800]},section={p:1,view,units:[unit]};
 recordNativeItemOwnership(raw,section,new Map([[box,[0]]]));
 const doc={fileDigest:edition,sections:[section],scannedPages:[],renderComparison(){}};
 doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,edition);
 const profile=detectDocumentProfile(doc.sections),terms=parseGlossary(defaultTerms(profile)),lines=[source],revision=['current'],whole=captureDocumentSourceContext(doc),context={nativePageLines:lines,nativeDocumentLines:lines,nativeAdjacentPageLines:{prev:null,next:null},documentDigest:edition,sourcePage:1,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:view,nativePageRotation:0,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(lines)};
 let blocked=false;const args={doc,page:1,unit,profile,terms,context,sourceContext:captureImageCoverageContext(doc,1,revision,whole),readRevision:()=>revision,current:()=>true,blocked:()=>blocked};
 return {args,raw,doc,unit,context,revision,terms,setBlocked:x=>blocked=x};
}
test('exact typed role may bind only the selected original raw owner, not overlapping or unknown foreign native items',async()=>{
 for(const opt of [{foreignX:100},{foreignX:400,foreignWidth:0}]){
  const x=fixture(opt);assert.ok(nativeItemOwnershipForDocument(x.doc,1).rows[0],'ordinary source ownership is not foreign exclusion');
  assert.equal(nativeTypedRoleOwnershipForDocument(x.doc,1,0),null);assert.equal(await prepareNativeTypedOccurrence(x.args),null);
 }
 const x=fixture();assert.ok(nativeTypedRoleOwnershipForDocument(x.doc,1,0));const token=await prepareNativeTypedOccurrence(x.args);assert.ok(token);
 const rows=learnNativeTypedOccurrenceTranslations([],[token]);assert.equal(rows.length,1);
 const stored=readAutomaticMemory(serializeAutomaticMemory(rows));assert.ok(lookupNativeTypedOccurrence(stored,token));
 x.raw.items[1].transform[4]=100;assert.equal(lookupNativeTypedOccurrence(stored,token),null);
 x.raw.items[1].transform[4]=400;assert.equal(lookupNativeTypedOccurrence(stored,token),null);
});
test('typed occurrence key is distinct from generic phrase scope and foreign edition, exact stale/override/role guards deny',async()=>{
 const x=fixture(),token=await prepareNativeTypedOccurrence(x.args);assert.ok(token);
 const memory=learnNativeTypedOccurrenceTranslations([],[token]);assert.equal(memory.length,1);
 assert.equal(await getAutomaticTranslation(memory,'fab:amat-p5000-pecvd',source,()=>true),null);
 const foreign=fixture({edition:'b'.repeat(64)}),other=await prepareNativeTypedOccurrence(foreign.args);assert.ok(other);assert.equal(lookupNativeTypedOccurrence(memory,other),null);
 const wrong=fixture();wrong.context.nativeDocumentLines=['foreign'];assert.equal(await prepareNativeTypedOccurrence(wrong.args),null);
 const overridden=fixture();Object.defineProperty(overridden.terms,'userKeys',{value:new Set(['mirawipe'])});assert.equal(await prepareNativeTypedOccurrence(overridden.args),null);
 const held=fixture();held.setBlocked(true);assert.equal(await prepareNativeTypedOccurrence(held.args),null);
 const stale=fixture(),staleToken=await prepareNativeTypedOccurrence(stale.args);stale.revision[0]='changed';
 assert.equal(lookupNativeTypedOccurrence(memory,staleToken),null);stale.revision[0]='current';assert.equal(lookupNativeTypedOccurrence(memory,staleToken),null);
 assert.deepEqual(learnNativeTypedOccurrenceTranslations([],[token,staleToken]),[],'no partially stale typed batch');
 let report;assert.equal(learnNativeTypedOccurrenceTranslations(memory,[token],{onReport:r=>report=r}),memory);assert.equal(report.alreadyBound,1);
 const wrongTarget=[{...memory[0],translation:'錯誤譯文'}];assert.equal(lookupNativeTypedOccurrence(wrongTarget,token),null);
 assert.deepEqual(learnNativeTypedOccurrenceTranslations(wrongTarget,[token]),[{key:memory[0].key,blocked:true}]);
});

test('packaged worker and semantic version bind the new typed source/context helpers',async()=>{
 const {readFile}=await import('node:fs/promises'),build=await readFile(new URL('../build.mjs',import.meta.url),'utf8');
 const worker=build.slice(build.indexOf('const nativeWorkerFiles='),build.indexOf('const nativePdfWorker=',build.indexOf('const nativeWorkerFiles=')));
 for(const file of ['native-typed-role-source','native-typed-occurrence-memory','upload-coverage','verified-maintenance-literals']){
  assert.ok(worker.includes("'src/"+file+".mjs'"),file);
  assert.ok(build.includes("'"+file+"'"),file);
 }
});

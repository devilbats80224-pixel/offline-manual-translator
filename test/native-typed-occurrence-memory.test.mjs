import test from 'node:test';
import assert from 'node:assert/strict';
import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument,nativeTypedRoleOwnershipForDocument} from '../src/native-item-ownership.mjs';
import {prepareNativeTypedOccurrence,lookupNativeTypedOccurrence} from '../src/native-typed-occurrence-memory.mjs';
import {captureDocumentSourceContext,captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {parseGlossary,renderText,verifyAutomaticRelation} from '../src/core.mjs';
import {readNativeTypedRole} from '../src/native-typed-role-source.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {learnNativeTypedOccurrenceTranslations,readAutomaticMemory,serializeAutomaticMemory,getAutomaticTranslation} from '../src/automatic-translation-memory.mjs';
const source='• (2) HT9999X-7 Large MiraWIPE® Wiper (12”x24”)';
function fixture({foreignX=400,foreignWidth=25,edition='a'.repeat(64),source:sourceOverride=source}={}){
 const source=sourceOverride;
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
 let currentMemory=stored;const hit=lookupNativeTypedOccurrence(stored,token,()=>currentMemory);assert.ok(hit?.current());
 currentMemory=[{...stored[0]},{key:'e'.repeat(64),translation:'其他獨立關聯'}];assert.equal(hit.current(),true);
 currentMemory=[];assert.equal(hit.current(),false);currentMemory=stored;assert.equal(hit.current(),false);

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

test('new printed measured supplies, tool identity and complete heading are separate exact current native occurrence roles',async()=>{
 const samples=[
  ['2.5 packs of 8” x 10” wipers (25/pk), 2.0 Liter of solvent','2.5 包 8” x 10” 擦拭布（25/包）， 2.0 公升溶劑'],
  ['ErgoSafe® Handle, 12” 3 Roll Mill Tool w/ Hook *','ErgoSafe® 握柄，12” 3 輥研磨機工具（附鉤） *'],
  ["Three Roll Mill Cleaning Procedure (Cont'd):",'三輥研磨機清潔程序（續）：']
 ];
 for(const [s,target] of samples){const x=fixture({source:s}),digest=readNativeTypedRole(s);assert.equal(digest?.target,target);assert.equal(digest?.occurrenceOnly,true);
  assert.equal(printedNumericInvariant(s,target).exact,true);let calls=0;const a=await renderText(s,x.terms,()=>{calls++;throw Error('provider forbidden');},x.context);
  assert.equal(calls,0);assert.equal(a.text,target);assert.equal(a.verifiedProcedure,true);assert.equal(a.typedOccurrenceOnly,true);
  const plain=await renderText(s,x.terms,()=>{throw Error('provider forbidden');},{});assert.equal(plain.text,target);assert.equal(plain.verifiedProcedure,false);
  const foreign={...x.context,nativeSectionRef:{...x.context.nativeSectionRef}};assert.equal((await renderText(s,x.terms,()=>{throw Error('provider forbidden');},foreign)).verifiedProcedure,false);
  assert.equal(await verifyAutomaticRelation(s,target,x.terms,{...x.context,automaticMemoryScope:'fab:amat-p5000-pecvd'}),false);
  const token=await prepareNativeTypedOccurrence(x.args);assert.ok(token);
  const stored=learnNativeTypedOccurrenceTranslations([],[token]);assert.equal(stored.length,1);assert.equal(lookupNativeTypedOccurrence(stored,token)?.text,target);
  assert.equal(await getAutomaticTranslation(stored,'fab:amat-p5000-pecvd',s,()=>true),null);
  assert.equal(await prepareNativeTypedOccurrence(fixture({source:s,foreignX:100}).args),null);
 }
 const measured=samples[0];assert.equal(printedNumericInvariant(measured[0],measured[1].replace('）， ','），')).exact,true,'space after punctuation does not alter printed numeric identity');assert.equal(printedNumericInvariant(measured[0],measured[1].replace('25/包','52/包')).exact,false);
 assert.equal(printedNumericInvariant(measured[0],measured[1].replace('公升','毫升')).exact,false);
 assert.equal(printedNumericInvariant('25/pk','25/包').exact,false,'unknown isolated abbreviation does not gain a count role');
 assert.equal(readNativeTypedRole('7 packs of 8” x 10” wipers (25/pk), 2.0 gallons of solvent'),null);
 assert.equal(readNativeTypedRole('ErgoSafe® Handle, 12” 3 Roll Mill Tool w/o Hook'),null);
 assert.equal(readNativeTypedRole('Three Roll Mill Cleaning Procedure for an unknown variant:'),null);
});

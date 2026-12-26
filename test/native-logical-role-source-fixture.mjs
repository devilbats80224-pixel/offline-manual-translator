// Real public original native source, no raster, no model or private store.
// Target strings are independently reviewed bundled Traditional Chinese only;
// the fixture prints just exact counts.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput} from '../src/native-split-clip-runtime.mjs';
import {reviewedLogicalRolePin,reviewedLogicalRoleProjection} from '../src/logical-role-source.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {unrelatedDomainSenseIssues} from '../src/domain-source-sense.mjs';
import {readReviewedLogicalContextBinding,resolveReviewedLogicalSource} from '../src/logical-contextual-source.mjs';
import {reviewedLogicalRolePins} from '../src/logical-role-source-pins.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyNativeLogicalRoleSourceFixture(root){
 assert.equal(H(await readFile(path.join(root,'manifest.json'))),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 assert.equal(reviewedLogicalRolePins.length,28);
 let count=0,atomic=0,negatives=0;const targets=new Set();
 for(const [id,edition] of [['foamtec-14','6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7'],['tel-oxs-appnote','74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03']]){
  const bytes=await readFile(path.join(root,'fixtures',id+'.pdf'));assert.equal(H(bytes),edition);
  const base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS},task=getDocument({...base,data:new Uint8Array(bytes)}),sections=[],candidates=new Map(),pins=reviewedLogicalRolePins.filter(p=>p.edition===edition);
  try{
   const pdf=await task.promise;
   for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p);try{const raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});sections.push(section);
     if(pins.some(x=>x.page===p))candidates.set(p,captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS}));}finally{pg.cleanup();}}
   const doc={fileDigest:edition,sections,renderComparison(){}},revision=['fixture'],groupNegatives=[];
   for(const [page,candidate] of candidates){
    const section=sections[page-1];assert.ok(candidate&&bindSplitClipNativePage(candidate,doc,edition));
    const tokens=await prepareSplitClipNativeInputs({candidate,doc,section,edition,source:new Uint8Array(bytes),OPS,revision,readRevision:()=>revision,current:()=>true,open:(data,extra)=>getDocument({...base,...extra,data})});
    for(const pin of pins.filter(x=>x.page===page)){
     const unit=section.units[pin.ordinal],token=tokens.find(t=>readSplitClipNativeInput(t,doc,page,unit)?.kind==='damaged-ligature');assert.ok(token);
     const resolution=resolveScopedLexicalTerms({defaults:parseGlossary(defaultTerms('fab')),current:parseGlossary(defaultTerms('fab'))});
     const terms=resolution.terms;Object.defineProperty(terms,Symbol('document-scoped-terms'),{value:resolution});
     let live=true,override=false;
     const input={doc,page,unit,tokens:[{token,page,unit}],revision,readRevision:()=>revision,current:()=>live,overridden:()=>override,scope:'fab:document-'+edition,terms,context:{documentDigest:edition,sourcePage:page,nativePageLines:section.units.map(u=>u.text),maintenanceContext:true},entries:[]};
     const binding=await readReviewedLogicalContextBinding(input);assert.equal(binding?.sourceSHA,pin.sourceSHA);
     const out=await resolveReviewedLogicalSource(input);assert.equal(out?.targetSHA,pin.targetSHA);assert.equal(H(out.text),pin.targetSHA);assert.equal(out.reviewedLogicalRole,pin.role);
     assert.equal(out.bundledReviewedReading,true);assert.equal(out.ownerReviewedContextualReading,false);assert.ok(out.current());
     for(const k of ['semanticAccepted','verifiedProcedure','paintAuthority','automaticStore','oldMemoryEligible'])assert.equal(out[k],false);
     assert.ok(section.units.every(u=>u.tr===null));count++;targets.add(out.targetSHA);if(pin.members.length===2)atomic++;
     if(pin.members.length===2)groupNegatives.push({input,out,pin});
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
      const memberSource=readSplitClipNativeInput(token,doc,page,unit).source,companion=section.units[pin.ordinal+1];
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
    for(const [k,{input,out,pin}] of distinct.entries()){
     const section=doc.sections[pin.page-1],member=section.units[pin.ordinal+1];assert.ok(out.current());
     if(k===0){const old=member.boxes[0].x;member.boxes[0].x+=80;assert.equal(await resolveReviewedLogicalSource(input),null);member.boxes[0].x=old;}
     if(k===1){const old=section.units.splice(pin.ordinal+1,1)[0];assert.equal(await resolveReviewedLogicalSource(input),null);section.units.splice(pin.ordinal+1,0,old);}
     if(k===2){const old=member.orig;member.orig=member.text='Changed source';assert.equal(await resolveReviewedLogicalSource(input),null);member.orig=member.text=old;}
     assert.equal(out.current(),false);negatives++;
    }
   }
  }finally{await task.destroy();}
 }
 assert.equal(count,28);assert.equal(atomic,8);assert.equal(targets.size,10);
 return {count,atomic,uniqueTargets:targets.size,negatives,sourceOnly:true,paintAuthority:false,automaticStore:false};
}

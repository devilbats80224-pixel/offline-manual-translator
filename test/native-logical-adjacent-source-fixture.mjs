import packs from '../src/public-draft-result-pack.json'with{type:'json'};
import{readRetainedSearchablePage}from'../src/retained-searchable-archive.mjs';
// Fixed public original, source-only. No target, raw source or font bytes
// in repository, logs, network or durable memory.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {unrelatedDomainSenseIssues} from '../src/domain-source-sense.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput,prepareAdjacentLogicalReading,translateAdjacentLogicalReading} from '../src/native-split-clip-runtime.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyAdjacentLogicalSourceFixture(root){
 assert.equal(H(await readFile(path.join(root,'manifest.json'))),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 let positive=0,negative=0;
 for(const [id,edition,page,first,expected] of [
  ['foamtec-14','6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',1,2,'6e5c9881e23d3867f7266d8101c0a6bf09d9069c69ca0f67750e8cc712e0e7e9'],
  ['tel-oxs-appnote','74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',7,8,null]
 ]){
  const bytes=await readFile(path.join(root,'fixtures',id+'.pdf'));assert.equal(H(bytes),edition);
  const base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS},task=getDocument({...base,data:new Uint8Array(bytes)}),sections=[];
  let candidate;
  try{
   const pdf=await task.promise;
   for(let p=1;p<=pdf.numPages;p++){
    const pg=await pdf.getPage(p);try{const raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});sections.push(section);
     if(p===page)candidate=captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS});
    }finally{pg.cleanup();}
   }
   const doc={fileDigest:edition,sections},revision=['fixture'],section=sections[page-1];assert.ok(candidate&&bindSplitClipNativePage(candidate,doc,edition));
   let sourceChecks=0;
   const claims=await prepareSplitClipNativeInputs({candidate,doc,section,edition,source:new Uint8Array(bytes),OPS,revision,readRevision:()=>revision,current:()=>{sourceChecks++;return true;},open:(data,extra)=>getDocument({...base,...extra,data})});
   assert.ok(claims.length);
   let live=true;const args={doc,page,first,claims,current:()=>live};
   if(expected){
    // The former two physical owners are now one complete authored logical
    // paragraph. The real split-clip source witness must prove its entire
    // recovered content; adjoining the next reference is explicitly invalid.
    const member=section.units[first],token=claims.find(t=>readSplitClipNativeInput(t,doc,page,member)),reading=readSplitClipNativeInput(token,doc,page,member);
    assert.ok(reading);assert.equal(reading.sourceSHA,expected);assert.equal(H(reading.source),expected);assert.equal(reading.paintAuthority,false);assert.equal(reading.automaticStore,false);
    assert.equal(section.units[first+1].orig,'This Document is for Reference Only');assert.equal(prepareAdjacentLogicalReading(args),null);
    const pack=packs.find(p=>p.rawSHA===edition),archive=readRetainedSearchablePage(pack,page);assert.ok(archive);
    assert.equal(archive.body.lines[first],member.orig);assert.equal(archive.body.unresolved[first],false);assert.match(archive.body.result[first],/AMAT PVD TxZ/u);assert.match(archive.body.result[first],/清潔/u);assert.match(archive.body.result[first],/首次復機成功率/u);
    const row=archive.rows.find(r=>r.rowId===first);assert.ok(row&&row.translation===archive.body.result[first]&&row.boxes.length);
    for(const changed of [{claims:[]},{claims:[{}]},{claims:[...claims,claims[0]]},{first:first+1},{doc:{...doc}}]){assert.equal(prepareAdjacentLogicalReading({...args,...changed}),null);negative++;}
    assert.equal(readSplitClipNativeInput(token,{...doc},page,member),null);assert.equal(readSplitClipNativeInput(token,doc,page,section.units[first+1]),null);negative+=2;
    // The real app guard must notice raw correction presence even when the
    // active lookup filters a wrong-sense row. No user corrections are read.
    const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
    const start=app.indexOf('        const logicalGroupSourceBlocked='),sourceGuardEnd=app.indexOf('        // Exact current full source authority',start),blockedStart=app.indexOf('        const logicalGroupBlocked=',sourceGuardEnd),end=app.indexOf('        const logicalGroupClaims=',blockedStart);
    // Project just the two synchronous source-presence guards under test.
    // The intervening real async owner reservation has its own fixture.
    assert.ok(start>=0&&sourceGuardEnd>start&&blockedStart>sourceGuardEnd&&end>blockedStart);
    const scope='fixture-named',exactScope='fixture-exact';
    const memberSource=claims.map(t=>readSplitClipNativeInput(t,doc,page,member)).find(Boolean)?.source;
    assert.ok(memberSource);
    const activeStart=app.indexOf('const activePrivateEntriesFor='),activeEnd=app.indexOf('const exactPrivateSlotsFor=',activeStart);
    assert.ok(activeStart>=0&&activeEnd>activeStart);
    for(const source of [memberSource])for(const where of ['correction','private','sop-rejected','ordinary-off']){
     const row={scope:exactScope,source,translation:where==='sop-rejected'||where==='ordinary-off'?'大學':'無關的錯誤語義',association:{version:2,edition,page}};
     const rows=where==='correction'?[row]:[],privateRows=where==='private'||where==='sop-rejected'?[row]:[];
     const fullSopOffline=where==='sop-rejected',checked=where!=='ordinary-off',j={sessionContextualEntries:privateRows};
     const entries=new Function('fullSopOffline','memoryOption','corrections','unrelatedDomainSenseIssues',app.slice(activeStart,activeEnd)+'return {activePrivateEntriesFor,privateEntriesFor};')(fullSopOffline,{checkbox:{checked}},where==='ordinary-off'?[row]:where==='private'?privateRows:rows,unrelatedDomainSenseIssues);
     if(where==='sop-rejected'){assert.ok(unrelatedDomainSenseIssues(source,row.translation).length);assert.equal(entries.privateEntriesFor(j).length,0);assert.equal(entries.activePrivateEntriesFor(j)[0],row);}
     if(where==='ordinary-off')assert.equal(entries.activePrivateEntriesFor(j).length,0);
     const guard=new Function('sourceConflictFor','catalog','terms','reviewedMemoryOverridePresent','correctionSnapshot','scope','exactScope','privateEntriesFor','activePrivateEntriesFor','j','splitClipOwners','batchOverridden','splitClipByUnit','readSplitClipNativeInput','coverageDoc','s','const publicTechnical=null,publicTechnicalPhraseReading=()=>null,ordinaryRetainedSingles=null;'+app.slice(start,sourceGuardEnd)+app.slice(blockedStart,end)+'return {logicalGroupSourceBlocked,logicalGroupBlocked};')(()=>null,null,null,reviewedMemoryOverridePresent,rows,scope,exactScope,entries.privateEntriesFor,entries.activePrivateEntriesFor,j,new Map(),()=>false,new Map([[member,claims.find(t=>readSplitClipNativeInput(t,doc,page,member))]]),readSplitClipNativeInput,doc,section);
     assert.equal(guard.logicalGroupSourceBlocked(source),where!=='ordinary-off');
     assert.equal(guard.logicalGroupBlocked(member),source===memberSource&&where!=='ordinary-off');
     // The very same pre-provider callback is held for an active refused
     // reviewed-v2 row; a usable target is never read from this presence gate.
     if(where==='sop-rejected'){
      let providerCalls=0;
      const held=prepareAdjacentLogicalReading({...args,current:()=>!guard.logicalGroupSourceBlocked(source)});
      if(held)await translateAdjacentLogicalReading(held,doc,{terms:new Map(),context:{},current:()=>!guard.logicalGroupSourceBlocked(source),translate:async()=>{providerCalls++;return row.translation;}});
      assert.equal(held,null);assert.equal(providerCalls,0);
     }
     negative++;
    }
    assert.ok(section.units.every(u=>u.tr===null));positive++;
   }else {assert.equal(prepareAdjacentLogicalReading(args),null);negative++;}
  }finally{await task.destroy();}
 }
 return {positive,negative,sourceOnly:true,paintAuthority:false,automaticStore:false};
}

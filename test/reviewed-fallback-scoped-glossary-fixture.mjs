import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {bundledReviewedPairSourcePins,bundledReviewedPairIndex} from '../src/reviewed-pair-bundled.mjs';
import {reviewedTargetFallbackPins} from '../src/reviewed-pair-reviewed-target-fallback-pins.mjs';
import {prepareContextBatchPage,contextBatchDraft} from '../src/reviewed-pair-app-bridge.mjs';
import {beginReviewedPairCommit} from '../src/reviewed-pair-index.mjs';
import {captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {sealTranslationAssociationPage,readTranslationAssociationEvidence,liveWholeHistoryEvidenceCurrent} from '../src/translation-time-association.mjs';
import {makeDocumentHistory} from '../src/document-history.mjs';
import {makeWorkspace,readWorkspace} from '../src/workspace.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),fields=['edition','page','ordinal','sourceSHA','targetSHA','target','sourceNativeSHA','sourceGeometrySHA','nativeAnchorSHA','contextSHA','profile','scope','role','state','reviewEvidenceSHA'];
const existing=new Set(reviewedTargetFallbackPins.map(r=>r.key)),pins=bundledReviewedPairSourcePins().filter(r=>existing.has(H(JSON.stringify(fields.map(k=>r[k])))));
const specs=[['foamtec-07',[[7,7],[7,9],[15,7]]],['asml-cornell-job-programming',[[1,3],[4,11],[2,7],[3,7],[5,5],[6,2],[6,4],[7,8],[9,5],[11,4],[13,5],[15,6]]]];
export async function verifyReviewedFallbackScopedGlossaryFixture(root){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const idx=await bundledReviewedPairIndex();let active=0,reopened=0,readback=0,negative=0,relevantHeld=0;
 for(const [id,expected] of specs){
  const original=new Uint8Array(await readFile(path.join(root,'fixtures',id+'.pdf'))),edition=H(original),meta=JSON.parse(manifest).rows.find(r=>r.id===id);assert.equal(edition,meta.sha256);
  let bytes=original,savedBody=null;
  for(const mode of ['ordinary','reopen']){
   if(mode==='reopen'){const w=await readWorkspace(await makeWorkspace([{file:new File([original],'source.pdf',{type:'application/pdf'}),sections:savedBody}],'','fab'));bytes=new Uint8Array(await w.jobs[0].file.arrayBuffer());assert.equal(H(bytes),edition);}
   const task=getDocument({data:bytes.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
   try{const pdf=await task.promise,sections=[];for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent();sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);pg.cleanup();}
    const doc={sections,fileDigest:edition,scannedPages:[],renderComparison(){throw Error('no physical grant')},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}),terms=resolved.terms,documentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text));
    assert.notEqual(terms.size,defaults.size,'actual current catalogue extra terms must exercise old size rejection');
    const entries=sections.map(s=>({label:s.label,lines:s.units.map(u=>u.orig),result:s.units.map(u=>u.orig),unresolved:s.units.map(()=>true)})),revision=['exact scoped prior fallback'],observations=[];
    for(const p of new Set([...expected.map(x=>x[0]),...(id==='asml-cornell-job-programming'?pins.filter(r=>r.edition===edition).map(r=>r.page):[])])){const section=sections[p-1],units=section.units,lines=units.map(u=>u.text),adjacent=d=>{const s=sections[p-1+d];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;},context={nativePageLines:lines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},chamberScope:null,cassetteFeedContext:null,documentDigest:edition,sourcePage:p,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageRotation:section.view.rotation,nativePageView:section.view,nativeDocumentLines:documentLines,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(documentLines),documentScope:scope},blocked=u=>!!(catalogConflict(u.text,catalogue)??scopedLexicalConflict(u.text,resolved)),args={doc,units,context,current:()=>true,overridden:blocked,terms};
     const lookup=await prepareContextBatchPage(idx,args),entry=entries[p-1],rows=units.map(u=>({unit:u,source:u.orig,target:u.orig,disposition:'untranslated'}));
     for(const [,o] of expected.filter(x=>x[0]===p)){const unit=units[o-1],pin=pins.find(r=>r.edition===edition&&r.page===p&&r.ordinal===o),receipt=lookup.get(unit);assert.ok(receipt?.reviewedFallback,'actual scoped fallback must be current');assert.equal(receipt.targetSHA,pin.targetSHA);assert.equal(H(receipt.text),pin.targetSHA);assert.equal(receipt.automaticStore,false);assert.equal(receipt.paintAuthority,false);
      const draft=contextBatchDraft(receipt,unit);assert.ok(draft);const finish=beginReviewedPairCommit(receipt,{doc,unit,target:receipt.text,current:()=>true});assert.ok(finish);const commit=finish({placed:false});assert.ok(commit?.current());assert.equal(unit.tr,null);entry.result[o-1]=receipt.text;rows[o-1]={unit,source:unit.orig,target:receipt.text,disposition:'existing-reviewed-context',proofCurrent:commit.current};observations.push({receipt,unit,context,args,pin,commit});
     }
     // Existing actual target whose relevant glossary changed remains held.
     if(id==='asml-cornell-job-programming')for(const r of pins.filter(r=>r.edition===edition&&r.page===p&&!expected.some(x=>x[0]===p&&x[1]===r.ordinal))){const unit=units[r.ordinal-1],keys=new Set([...defaults.keys(),...terms.keys()]);if([...keys].some(k=>unit.orig.toLowerCase().includes(k.toLowerCase())&&defaults.get(k)!==terms.get(k))){assert.ok(!lookup.get(unit)?.reviewedFallback);relevantHeld++;}}
     const token=captureImageCoverageContext(doc,p,revision);assert.ok(token);assert.equal(await sealTranslationAssociationPage({doc,section,entry,rows,token,revision,readRevision:()=>revision,current:()=>true,verify:()=>false}),true);
    }
    const evidence=readTranslationAssociationEvidence(doc,entries);assert.equal(evidence.flatMap(p=>p.rows).filter(r=>r.reviewedContext).length,expected.length);assert.ok(liveWholeHistoryEvidenceCurrent(evidence,edition,entries));assert.equal(liveWholeHistoryEvidenceCurrent(structuredClone(evidence),edition,entries),false);negative++;
    if(mode==='ordinary'){
     const stores={docs:new Map(),meta:new Map()},history=makeDocumentHistory(async(_mode,fn)=>fn({get:(s,k)=>structuredClone(stores[s].get(k)),all:s=>[...stores[s].values()].map(v=>structuredClone(v)),put:(s,k,v)=>stores[s].set(k,structuredClone(v))})),identity={key:H('scoped fallback '+edition),fileDigest:edition,recipe:H('exact context source')},input={...identity,name:'source.pdf',type:'pdf',completed:true,status:'draft',body:entries,associationEvidence:evidence};
     assert.equal((await history.save(input,{generation:0,associationCurrent:()=>true})).saved,true);assert.deepEqual((await history.get(identity)).record.associationEvidence,evidence);assert.equal((await history.save(input,{generation:0,associationCurrent:()=>true})).saved,true);assert.equal(stores.docs.size,1);readback+=expected.length;savedBody=entries;active+=expected.length;
    }else reopened+=expected.length;
    const chosen=observations.find(r=>[...terms.keys()].some(k=>r.unit.orig.toLowerCase().includes(k.toLowerCase())))??observations[0];assert.ok(chosen);
    const key=[...terms.keys()].find(k=>chosen.unit.orig.toLowerCase().includes(k.toLowerCase()))??chosen.unit.orig.toLowerCase().match(/[a-z]{3,}/u)?.[0];assert.ok(key);assert.ok(terms.userKeys instanceof Set);terms.userKeys.add(key);assert.equal(chosen.commit.current(),false);terms.userKeys.delete(key);assert.equal(chosen.commit.current(),false);negative+=2;
    const blocked=await prepareContextBatchPage(idx,{...chosen.args,overridden:u=>u===chosen.unit});assert.ok(!blocked.has(chosen.unit));negative++;
    const other=observations.find(r=>r!==chosen);assert.ok(other?.commit.current());const altered=other.unit.text;other.unit.text='Foreign context';assert.equal(other.commit.current(),false);other.unit.text=altered;assert.equal(other.commit.current(),false);assert.equal(liveWholeHistoryEvidenceCurrent(evidence,edition,entries),false);negative+=2;
   }finally{await task.destroy();}
  }
 }
 assert.equal(relevantHeld,2);return {actualApprovedCurrent:active,reopened,readback,negative,relevantHeld,automaticStore:false,paintAuthority:false};
}

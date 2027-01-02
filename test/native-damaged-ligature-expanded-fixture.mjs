import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput,translateSplitClipLogicalInput,readSplitClipLogicalOutcome,readSplitClipLogicalDraft,prepareAdjacentLogicalReading,translateAdjacentLogicalReading,readAdjacentLogicalDraft} from '../src/native-split-clip-runtime.mjs';
import {prepareNativeReviewedSplitBodyProjection,prepareNativeReviewedSplitAssociationProjection} from '../src/native-reviewed-split-body-projection.mjs';
import {verifiedEmbeddedBoldTi} from '../src/native-embedded-ti-constituent.mjs';
import {currentCatalogueReadingPins} from '../src/reviewed-reconstructed-reading-pins.mjs';
import {compatibleReviewedParagraphTerms} from '../src/source-semantic-group.mjs';
import {recoveredMaintenanceReading} from '../src/recovered-maintenance-reading.mjs';
import {reviewedReconstructedSingle,reviewedReconstructedGroup} from '../src/reviewed-reconstructed-reading.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {verifyNativeReconstructedHistory} from './native-reconstructed-history-fixture.mjs';
import {verifyNativeDamagedAppGroup} from './native-damaged-logical-app-selection-fixture.mjs';
import {expandedDamagedGroups} from './native-damaged-ligature-expanded-groups.mjs';
import {expandedDamagedGlyphRows} from './native-damaged-ligature-expanded-pins.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');

export async function verifyExpandedDamagedGlyphFixture(root){
 assert.equal(H(await readFile(path.join(root,'manifest.json'))),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 let reviewedWithoutHeuristic=0,heuristicNegatives=0,currentCompatibleWithoutHeuristic=0,currentTermHeldWithoutHeuristic=0,sourceRows=0,translated=0,groupReadings=0,groupHeld=0,appGroups=0,appMembers=0,appIntact=0,appNegatives=0,opens=0,closes=0,providerCalls=0,negatives=0,retainedSingle=0,retainedGroups=0,associationNegatives=0,historySingle=0,historyGroups=0,historyNegative=0,historyOpens=0,historyCloses=0;
 const terms=parseGlossary(defaultTerms('fab')),currentCompatiblePins=[],currentHeldPins=[];let maintenanceTermHeld=0,currentGroupTermHeld=0,currentGroupTermCompatible=0,catalogueSingle=0,catalogueGroup=0,catalogueNegatives=0,catalogueOwnershipNegatives=0;
 for(const [id,edition,records] of expandedDamagedGlyphRows){
  const file=path.join(root,'fixtures',id+'.pdf');assert.equal(await realpath(file),file);
  const bytes=new Uint8Array(await readFile(file));assert.equal(H(bytes),edition);
  const base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS};
  const active=getDocument({...base,data:bytes.slice()}),sections=[],candidates=new Map();
  try{
   const pdf=await active.promise;
   for(let p=1;p<=pdf.numPages;p++){
    const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});
    sections.push(section);
    if(records.some(r=>r[0]===p))candidates.set(p,captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS}));
    pg.cleanup();
   }
   const doc={fileDigest:edition,sections},revision=['exact'];
   const profile=detectDocumentProfile(sections),defaults=parseGlossary(defaultTerms(profile)),activeTerms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:verifiedPublicSource(edition)}).terms;
   for(const [p,candidate] of candidates){
    assert.ok(candidate&&bindSplitClipNativePage(candidate,doc,edition));
    const tokens=await prepareSplitClipNativeInputs({candidate,doc,section:sections[p-1],edition,source:bytes,OPS,revision,readRevision:()=>revision,current:()=>true,open(data,extra){
     assert.equal(extra.fontExtraProperties,true);opens++;
     const task=getDocument({...base,...extra,data});
     return {promise:task.promise,destroy(){closes++;return task.destroy();}};
    }});
    if(id==='tel-oxs-appnote'&&p===1){
     // Actual paired caption uses the already-open exact original native
     // source; no model, new PDF worker or physical paint.
     const section=sections[p-1],unit=section.units[9],mate=section.units[8],token=tokens.find(t=>readSplitClipNativeInput(t,doc,p,unit));
     const proof=readSplitClipNativeInput(token,doc,p,unit);
     assert.equal(proof?.sourceSHA,'7b68fe5510851da3d89100c569d3265e044d8656d95750c376b7a0972dea7330');
     const nativePageLines=section.units.map(u=>u.text),nativeDocumentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text));
     const context={documentDigest:edition,sourcePage:p,nativeAdjacentPageLines:{prev:null,next:{page:2,lines:sections[1].units.map(u=>u.text)}},nativePageLines,nativeDocumentLines,maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines)};
     let mutate=false,foreignMapCalls=0;
     for(const key of ['keys','get']){
      Object.defineProperty(activeTerms,key,{value:()=>{foreignMapCalls++;throw Error('foreign term method called');},configurable:true});
      assert.equal(await translateSplitClipLogicalInput(token,doc,p,unit,{terms:activeTerms,context,current:()=>true,companionCurrent:u=>u===mate,translate:async()=>{providerCalls++;throw Error('foreign map must not invoke provider');}}),null);
      delete activeTerms[key];
     }
     assert.equal(foreignMapCalls,0);
     const reading=await translateSplitClipLogicalInput(token,doc,p,unit,{terms:activeTerms,context,current:()=>true,companionCurrent:u=>{if(mutate)activeTerms.userKeys.add('before');return u===mate;},translate:async()=>{providerCalls++;throw Error('paired comparison must not invoke model');}});
     // Same exact witnessed original owner now has the canonical current
     // cleaning-context label, not the older generic 'after' wording.
     assert.equal(reading?.targetSHA,'3a146d30e34e937e42cd17c908f4cb91a8dffe248f4d7ec061a0f66e46bddbbd');
     assert.equal(reading.reviewedRelation?.kind,'bundled-reviewed-complete-reading');
     assert.equal(reading.reviewedRelation?.retainedReadingOnly,true);
     const body={label:section.label,lines:nativePageLines.slice(),result:nativePageLines.slice(),unresolved:nativePageLines.map(()=>true)};
     const record={token,page:p,ordinal:9,source:proof.source,sourceSHA:proof.sourceSHA};
     const args={doc,body,records:[record],terms:activeTerms,current:()=>true,blocked:()=>false};
     const main=prepareNativeReviewedSplitBodyProjection(args);
     assert.ok(main?.current());assert.equal(H(main.result[9]),reading.targetSHA);assert.equal(main.raw[9],body.result[9]);assert.equal(unit.tr,null);assert.equal(main.paintAuthority,false);assert.equal(prepareNativeReviewedSplitAssociationProjection(args),null);
     assert.ok(activeTerms.userKeys instanceof Set&&!activeTerms.userKeys.has('after'));
     const oldAfter=activeTerms.get('after');activeTerms.set('after','非核准清潔狀態');
     assert.equal(main.current(),false);if(oldAfter===undefined)activeTerms.delete('after');else activeTerms.set('after',oldAfter);assert.equal(main.current(),false);assert.equal(readSplitClipLogicalDraft(token,doc,p,unit),null);
    }
    for(const [_,ordinal,original,recovered,expected] of records.filter(r=>r[0]===p)){
     const unit=sections[p-1].units[ordinal-1];assert.equal(H(unit.orig),original);
     const matches=tokens.filter(t=>readSplitClipNativeInput(t,doc,p,unit));
     assert.equal(matches.length,1,'unique reconstructed source required');
     const proof=readSplitClipNativeInput(matches[0],doc,p,unit);
     assert.equal(proof.sourceSHA,recovered);assert.equal(H(proof.source),recovered);
     assert.equal(proof.sourceOnly,true);assert.equal(proof.paintAuthority,false);assert.equal(proof.automaticStore,false);
     assert.ok(!proof.source.includes('\ufffd')&&unit.orig.includes('\ufffd'));sourceRows++;
     if(expected===null){assert.equal(recoveredMaintenanceReading(proof.source),null);continue;}
     const adjacent=offset=>{const s=sections[p-1+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;};
     const context={documentDigest:edition,sourcePage:p,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},nativePageLines:sections[p-1].units.map(u=>u.text),nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),maintenanceContext:maintenanceContext(sections[p-1].units.map(u=>u.text)),documentMaintenanceContext:maintenanceContext(sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)))};
     if(!context.maintenanceContext&&!context.documentMaintenanceContext){
      reviewedWithoutHeuristic++;
      if(reviewedWithoutHeuristic===1){
       const held=async(overrides,heldTerms=activeTerms)=>translateSplitClipLogicalInput(matches[0],doc,p,unit,{terms:heldTerms,context:{...context,...overrides},current:()=>true,translate:async()=>{providerCalls++;throw Error('held reviewed source must not invoke provider');}});
       for(const changed of [{documentDigest:'0'.repeat(64)},{sourcePage:p+1},{nativeDocumentLines:['foreign']},{nativeAdjacentPageLines:{prev:null,next:null}}]){assert.equal(await held(changed),null);heuristicNegatives++;}
       const key=[...activeTerms.keys()].find(k=>k.length>2&&proof.source.toLowerCase().includes(k.toLowerCase()));assert.ok(key);const changedTerms=new Map(activeTerms);changedTerms.set(key,'非核准用語');assert.equal(await held({},changedTerms),null);assert.equal(readSplitClipLogicalOutcome(matches[0],doc,p,unit)?.state,'active-override-or-source-conflict-held');heuristicNegatives++;
      }
     }
     const translate=async()=>{providerCalls++;throw Error('deterministic reading must not invoke provider');};
     let reading=await translateSplitClipLogicalInput(matches[0],doc,p,unit,{terms:activeTerms,context,current:()=>true,translate});
     const cataloguePin=currentCatalogueReadingPins.find(q=>q.edition===edition&&q.page===p&&q.ordinal===proof.ordinal&&q.sourceSHA===proof.sourceSHA),newTarget=cataloguePin?.targetSHA??(edition.startsWith('74e510')&&p===1&&proof.ordinal===5?'f5d7402fe866a9f5aa8c1be168a549747db53606bb374f54987f26f68dc732cd':expected);
     if(cataloguePin){assert.equal(reading?.targetSHA,newTarget);assert.equal(reading.reviewedRelation?.currentCatalogue,true);catalogueSingle++;}

     if(!context.maintenanceContext&&!context.documentMaintenanceContext){
      if(reading&&!cataloguePin){currentCompatibleWithoutHeuristic++;currentCompatiblePins.push([edition,p,ordinal,original,expected]);}else{
       if(!cataloguePin)assert.equal(readSplitClipLogicalOutcome(matches[0],doc,p,unit)?.state,'active-override-or-source-conflict-held');currentTermHeldWithoutHeuristic++;currentHeldPins.push([edition,p,ordinal,original,expected]);
       // Explicit standalone baseline proof only; production never retries
       // a known refused current term with the old glossary.
       if(!cataloguePin)reading=await translateSplitClipLogicalInput(matches[0],doc,p,unit,{terms,context,current:()=>true,translate});
      }
     }
     if(cataloguePin&&(context.maintenanceContext||context.documentMaintenanceContext))maintenanceTermHeld++;
     if(!reading&&(context.maintenanceContext||context.documentMaintenanceContext)){
      assert.equal(compatibleReviewedParagraphTerms(activeTerms,profile,proof.source),false);
      assert.equal(readSplitClipLogicalOutcome(matches[0],doc,p,unit)?.state,'active-override-or-source-conflict-held');maintenanceTermHeld++;
      // Historical baseline readback only, never a production retry.
      reading=await translateSplitClipLogicalInput(matches[0],doc,p,unit,{terms,context,current:()=>true,translate});
     }
     assert.equal(reading?.targetSHA,newTarget);assert.equal(reading.reviewedRelation?.kind,'bundled-reviewed-complete-reading');assert.equal(reading.reviewedRelation.targetSHA,newTarget);assert.equal(reading.reviewedRelation.sourceSHA,recovered);retainedSingle++;
     if(retainedSingle===1){
      const input={edition,page:p,ordinal:proof.ordinal,originalSourceSHA:proof.originalSourceSHA,source:proof.source};
      for(const changed of [{edition:'0'.repeat(64)},{page:p+100},{ordinal:proof.ordinal+100},{originalSourceSHA:'0'.repeat(64)},{source:proof.source+' x'}]){assert.equal(reviewedReconstructedSingle({...input,...changed}),null);associationNegatives++;}
      // Exact readback is observed through the already live native runtime.
      assert.equal(reading.reviewedRelation.text,reading.text);
     }
     assert.equal(H(reading.text),newTarget);assert.equal(readSplitClipLogicalOutcome(matches[0],doc,p,unit)?.state,'screened');
     assert.ok(reading.sourceOnly&&!reading.paintAuthority&&!reading.automaticStore&&!reading.semanticAccepted);assert.equal(unit.tr,null);translated++;
     if(cataloguePin){const k=[...activeTerms.keys()].find(k=>cataloguePin.terms.some(t=>t[0]===H(k)));assert.ok(k);if(catalogueSingle===1){const before=JSON.stringify([...activeTerms]);assert.ok(activeTerms.userKeys instanceof Set&&!activeTerms.userKeys.has(k));activeTerms.userKeys.add(k);assert.equal(JSON.stringify([...activeTerms]),before);assert.equal(readSplitClipLogicalDraft(matches[0],doc,p,unit),null);activeTerms.userKeys.delete(k);assert.equal(readSplitClipLogicalDraft(matches[0],doc,p,unit),null);catalogueOwnershipNegatives+=2;}else{const old=activeTerms.get(k);activeTerms.set(k,'非核准用語');assert.equal(readSplitClipLogicalDraft(matches[0],doc,p,unit),null);activeTerms.set(k,old);assert.equal(readSplitClipLogicalDraft(matches[0],doc,p,unit),null);catalogueNegatives+=2;}}
    }
    // Use the very same exact source tokens, not a reconstructed test text
    // or a second page worker. The first heading/body indent is measured
    // from its actual style run. An unfinished multi-row source still holds.
    if(id==='foamtec-14')for(const [_,first,sourceHash,targetHash,members] of expandedDamagedGroups.filter(r=>r[0]===p)){
     if(members.length===3){assert.equal(prepareAdjacentLogicalReading({doc,page:p,first,count:2,claims:tokens,current:()=>true}),null);groupHeld++;}
     const group=prepareAdjacentLogicalReading({doc,page:p,first,count:members.length,claims:tokens,current:()=>true});
     if(targetHash===null){assert.equal(group,null);groupHeld++;continue;}
     assert.ok(group&&group.sourceOnly&&!group.paintAuthority&&!group.automaticStore);
     assert.equal(group.sourceSHA,sourceHash);assert.deepEqual(group.members.map(m=>[m.ordinal,m.sourceSHA,m.logicalSourceSHA,m.geometrySHA]),members);
     const adjacent=offset=>{const s=sections[p-1+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;};
     const context={documentDigest:edition,sourcePage:p,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},nativePageLines:sections[p-1].units.map(u=>u.text),nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),maintenanceContext:maintenanceContext(sections[p-1].units.map(u=>u.text)),documentMaintenanceContext:maintenanceContext(sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)))};
     const noProvider=async()=>{providerCalls++;throw Error('deterministic group must not invoke provider');};
     const compatible=compatibleReviewedParagraphTerms(activeTerms,profile,group.source);
     let draft=await translateAdjacentLogicalReading(group,doc,{terms:activeTerms,context,current:()=>true,translate:noProvider});
     const cataloguePin=currentCatalogueReadingPins.find(q=>q.edition===edition&&q.page===p&&q.ordinal===first&&q.sourceSHA===group.sourceSHA),newTarget=cataloguePin?.targetSHA??targetHash;
     if(cataloguePin){assert.equal(draft?.targetSHA,newTarget);assert.equal(draft.reviewedRelation?.currentCatalogue,true);catalogueGroup++;currentGroupTermHeld++;}
     else if(compatible){assert.equal(draft?.targetSHA,targetHash);currentGroupTermCompatible++;}
     else{
      assert.equal(draft,null);assert.equal(readAdjacentLogicalDraft(group,doc),null);currentGroupTermHeld++;
      // This reproof establishes the historical baseline only.
      draft=await translateAdjacentLogicalReading(group,doc,{terms,context,current:()=>true,translate:noProvider});
     }
     assert.equal(draft?.targetSHA,newTarget);assert.equal(draft.reviewedRelation?.kind,'bundled-reviewed-complete-reading');assert.equal(draft.reviewedRelation.targetSHA,newTarget);retainedGroups++;
     if(retainedGroups===1){
      const input={edition,page:p,first,group};
      const changedMembers=group.members.map((m,i)=>i?m:{...m,geometrySHA:'0'.repeat(64)});
      for(const changed of [{edition:'0'.repeat(64)},{first:first+100},{group:{...group,members:group.members.slice(1)}},{group:{...group,members:changedMembers}}]){assert.equal(reviewedReconstructedGroup({...input,...changed}),null);associationNegatives++;}
     }
     assert.equal(H(draft.text),newTarget);assert.equal(readAdjacentLogicalDraft(group,doc),draft);
     assert.ok(draft.sourceOnly&&!draft.paintAuthority&&!draft.automaticStore&&!draft.semanticAccepted);
     for(const m of group.members)assert.equal(sections[p-1].units[m.ordinal].tr,null);
     groupReadings++;
     const app=await verifyNativeDamagedAppGroup({doc,section:sections[p-1],tokens,terms,first,members,targetHash});appGroups++;appMembers+=app.members;appIntact+=app.intact;appNegatives+=app.negativeCompetitors;
     if(cataloguePin){const k=[...activeTerms.keys()].find(k=>cataloguePin.terms.some(t=>t[0]===H(k)));assert.ok(k);if(catalogueGroup===1){const before=JSON.stringify([...activeTerms]);assert.ok(activeTerms.userKeys instanceof Set&&!activeTerms.userKeys.has(k));activeTerms.userKeys.add(k);assert.equal(JSON.stringify([...activeTerms]),before);assert.equal(readAdjacentLogicalDraft(group,doc),null);activeTerms.userKeys.delete(k);assert.equal(readAdjacentLogicalDraft(group,doc),null);catalogueOwnershipNegatives+=2;}else{const old=activeTerms.get(k);activeTerms.set(k,'非核准用語');assert.equal(readAdjacentLogicalDraft(group,doc),null);activeTerms.set(k,old);assert.equal(readAdjacentLogicalDraft(group,doc),null);catalogueNegatives+=2;}}
    }
    const openRestore=()=>prepareSplitClipNativeInputs({candidate,doc,section:sections[p-1],edition,source:bytes,OPS,revision,readRevision:()=>revision,current:()=>true,open(data,extra){
     historyOpens++;const task=getDocument({...base,...extra,data});return {promise:task.promise,destroy(){historyCloses++;return task.destroy();}};
    }});
    const singles=records.filter(r=>r[0]===p&&r[4]),groups=id==='foamtec-14'?expandedDamagedGroups.filter(r=>r[0]===p&&r[3]):[];
    const result=await verifyNativeReconstructedHistory({doc,section:sections[p-1],tokens:await openRestore(),terms,singles,groups,sop:p%2===0});
    historySingle+=result.singles;historyGroups+=result.groups;historyNegative+=result.negative;
    if(groups.length&&historyNegative===1){const missing=await verifyNativeReconstructedHistory({doc,section:sections[p-1],tokens:await openRestore(),terms,singles,groups,negative:true});historyNegative+=missing.negative;}
   }
  }finally{await active.destroy();}
  // Original embedded Bold proof uses a real font from the independently
  // opened source, then refuses wrong actual CID, absent data/map, and
  // single-byte mutation of an authenticated glyph. No font bytes printed.
  if(negatives===0){
   const isolated=getDocument({...base,data:bytes.slice(),disableFontFace:true,fontExtraProperties:true});
   try{const page=await (await isolated.promise).getPage(1),list=await page.getOperatorList();let current=null,selected=null;
    for(const [i,op] of list.fnArray.entries()){
     const args=list.argsArray[i];if(op===OPS.setFont)current=args[0];
     if(op===OPS.showText){const g=args[0].find(g=>g?.unicode==='\ufffd'&&g.width===585);if(g){selected={g,font:page.commonObjs.get(current)};break;}}
    }
    assert.ok(selected&&verifiedEmbeddedBoldTi(selected.font,selected.g));
    const {font,g}=selected,proxy={fontExtraProperties:true,data:font.data,toFontChar:font.toFontChar};
    const badMap=new Map(font.toFontChar);badMap.set(0x19a,badMap.get(0x15d));
    for(const [f,bad] of [[{...proxy,fontExtraProperties:false},g],[{...proxy,data:null},g],[{...proxy,toFontChar:badMap},g],[proxy,{...g,originalCharCode:0x19a}],[proxy,{...g,fontChar:'i'}]]){
     assert.equal(verifiedEmbeddedBoldTi(f,bad),false);negatives++;
    }
    const bytes=font.data.slice(),v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),tables=new Map();
    for(let i=0;i<v.getUint16(4);i++){const a=12+16*i;tables.set(String.fromCharCode(...bytes.slice(a,a+4)),v.getUint32(a+8));}
    const a=tables.get('glyf')+v.getUint32(tables.get('loca')+0x19a*4);bytes[a+20]^=1;
    assert.equal(verifiedEmbeddedBoldTi({...proxy,data:bytes},g),false);negatives++;
   }finally{await isolated.destroy();}
  }
 }
 assert.equal(historySingle,56);assert.equal(historyGroups,7);assert.ok(historyNegative>=2);assert.equal(historyOpens,historyCloses);assert.equal(associationNegatives,9);assert.equal(retainedSingle,56);assert.equal(retainedGroups,7);assert.equal(sourceRows,67);assert.equal(translated,56);assert.equal(groupReadings,7);assert.equal(groupHeld,1);assert.equal(appGroups,7);assert.equal(opens,15);assert.equal(closes,opens);assert.equal(providerCalls,0);assert.equal(negatives,6);
 assert.equal(reviewedWithoutHeuristic,29);assert.equal(currentCompatibleWithoutHeuristic,20);assert.equal(currentTermHeldWithoutHeuristic,9);assert.equal(heuristicNegatives,5);assert.equal(H(JSON.stringify(currentCompatiblePins)),'e724474a5f2e830e2224fa1998d81c6bae717ae8826ef807cc14a1589492a797');assert.equal(H(JSON.stringify(currentHeldPins)),'225ce62c4f63725a28aaa766c06c3ae38407893c327366940342819de46ddb8f');
 assert.ok(maintenanceTermHeld>=5);assert.equal(currentGroupTermHeld,5);assert.equal(currentGroupTermCompatible,2);
 assert.equal(catalogueSingle+catalogueGroup,currentCatalogueReadingPins.length);assert.equal(catalogueOwnershipNegatives,4);assert.equal(catalogueNegatives+catalogueOwnershipNegatives,2*currentCatalogueReadingPins.length);
 return {catalogueSingle,catalogueGroup,catalogueNegatives,catalogueOwnershipNegatives,maintenanceTermHeld,currentGroupTermHeld,currentGroupTermCompatible,reviewedWithoutHeuristic,heuristicNegatives,currentCompatibleWithoutHeuristic,currentTermHeldWithoutHeuristic,compatiblePinsSHA:H(JSON.stringify(currentCompatiblePins)),heldPinsSHA:H(JSON.stringify(currentHeldPins)),heldOrdinals:currentHeldPins.map(x=>[x[1],x[2]]),historySingle,historyGroups,historyNegative,historyOpens,historyCloses,retainedSingle,retainedGroups,associationNegatives,sourceRows,translated,groupReadings,groupHeld,appGroups,appMembers,appIntact,appNegatives,providerCalls,opens,closes,negatives,sourceOnly:true,paintAuthority:false,automaticStore:false};
}

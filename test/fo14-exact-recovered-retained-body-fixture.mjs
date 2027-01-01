import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput,prepareOrdinaryExactRecoveredRoleReading,translateSplitClipLogicalInput,readSplitClipLogicalOutcome,readSplitClipLogicalDraft} from '../src/native-split-clip-runtime.mjs';
import {prepareNativeMainBodyProjection} from '../src/native-main-body-projection.mjs';
import {createReviewedDamagedHostCollection} from '../src/native-reviewed-damaged-host.mjs';
import {prepareNativeReviewedSplitBodyProjection,prepareNativeReviewedSplitAssociationProjection} from '../src/native-reviewed-split-body-projection.mjs';
import {prepareExactRecoveredRetainedBodyReading} from '../src/exact-recovered-retained-body-reading.mjs';
import {parseGlossary} from '../src/core.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const appSource=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');assert.match(appSource,/translateSplitClipLogicalInput\(token,coverageDoc,s\.p,u,\{terms,context:renderContext,ordinaryRetainedReading:!fullSopOffline&&!syntheticPublic&&!__LITE__/u);
const edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',bytes=new Uint8Array(await readFile(process.argv[2])),base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS};
assert.equal(createHash('sha256').update(bytes).digest('hex'),edition);
const t=getDocument({...base,data:bytes.slice()});
try{
 const pdf=await t.promise,sections=[];let candidate;
 for(let i=1;i<=pdf.numPages;i++){const pg=await pdf.getPage(i),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:i,OPS});sections.push(section);if(i===2)candidate=captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS});pg.cleanup();}
 const doc={fileDigest:edition,sections},revision=['exact'],defaults=parseGlossary(defaultTerms(detectDocumentProfile(sections))),terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:verifiedPublicSource(edition)}).terms;assert.ok(bindSplitClipNativePage(candidate,doc,edition));
 const tokens=await prepareSplitClipNativeInputs({candidate,doc,section:sections[1],edition,source:bytes,OPS,revision,readRevision:()=>revision,current:()=>true,open:(data,extra)=>getDocument({...base,...extra,data})});
 const nativePageLines=sections[1].units.map(u=>u.text),nativeDocumentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),adjacent=i=>({page:i+1,lines:sections[i].units.map(u=>u.text)});
 const context={documentDigest:edition,sourcePage:2,nativePageLines,nativeDocumentLines,nativeAdjacentPageLines:{prev:adjacent(0),next:adjacent(2)},maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines)};
 const out=[];for(const i of [5,9,11,12,13]){const unit=sections[1].units[i],token=tokens.find(t=>readSplitClipNativeInput(t,doc,2,unit)),args={token,doc,page:2,unit,terms,current:()=>true,blocked:()=>false};
  const r=prepareExactRecoveredRetainedBodyReading(args);assert.ok(r?.current(),'exact current reading '+i);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.ok(!r.source.includes('\ufffd'));assert.ok(prepareExactRecoveredRetainedBodyReading({...args,blocked:()=>true})===null);assert.ok(prepareExactRecoveredRetainedBodyReading({...args,unit:sections[1].units[0]})===null);
  const reserved=prepareOrdinaryExactRecoveredRoleReading({token,doc,page:2,unit,terms,context,current:()=>true,blocked:()=>false});assert.equal(reserved?.targetSHA,r.targetSHA);assert.equal(prepareOrdinaryExactRecoveredRoleReading({token,doc,page:2,unit,terms,context,current:()=>true,blocked:()=>true}),null);
  let requests=0;const actual=await translateSplitClipLogicalInput(token,doc,2,unit,{terms,context,ordinaryRetainedReading:true,requiredRetainedReading:reserved,current:()=>true,translate:async()=>{requests++;throw Error('Known recovered source must not call provider');}});
  assert.equal(actual?.targetSHA,r.targetSHA,'actual ordinary logical route '+i+' / '+JSON.stringify(readSplitClipLogicalOutcome(token,doc,2,unit)));assert.equal(requests,0);assert.equal(actual.paintAuthority,false);assert.equal(actual.automaticStore,false);
  const body={label:sections[1].label,lines:nativePageLines.slice(),result:nativePageLines.slice(),unresolved:nativePageLines.map(()=>true)},record={token,page:2,ordinal:i,source:r.source,sourceSHA:r.sourceSHA},projectionArgs={doc,body,records:[record],terms,current:()=>true,blocked:()=>false};
  const projection=prepareNativeReviewedSplitBodyProjection(projectionArgs);assert.equal(projection?.result[i],r.text);assert.equal(projection.raw[i],unit.orig);assert.equal(projection.paintAuthority,false);assert.equal(unit.tr,null);
  if(actual.reviewedRelation.retainedReadingOnly){assert.equal(prepareNativeReviewedSplitAssociationProjection(projectionArgs),null);assert.equal(projection.splitGroups[0].retainedReadingOnly,true);const main=prepareNativeMainBodyProjection({doc,body,records:[],current:()=>true,splitProjection:projection});assert.ok(main?.current());assert.equal(createReviewedDamagedHostCollection().register(doc,body,main,()=>null),false);}
  const wrongContext={...context,nativeAdjacentPageLines:{prev:null,next:null}};assert.equal(await translateSplitClipLogicalInput(token,doc,2,unit,{terms,context:wrongContext,current:()=>true,translate:async()=>{throw Error('wrong context');}}),null);
  out.push([i,r.sourceSHA,r.targetSHA]);if(i===5)assert.match(r.text,/氣體盒/);
  const prior=terms.get('chamber');terms.set('chamber','其他');assert.equal(r.current(),false);assert.equal(readSplitClipLogicalDraft(token,doc,2,unit),null);assert.equal(projection.current(),false);if(prior===undefined)terms.delete('chamber');else terms.set('chamber',prior);assert.equal(r.current(),false);
 }
 console.log(JSON.stringify({sourceSHA:edition,actualRecovered:out,sourceRenders:0,modelCalls:0,paintAuthority:false}));
}finally{await t.destroy();}

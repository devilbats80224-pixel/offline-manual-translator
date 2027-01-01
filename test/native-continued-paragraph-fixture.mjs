import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText,readNativeSeedLegacyOwnerMap} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument} from '../src/native-item-ownership.mjs';
import {nativeParagraphMemberEstablished,parseGlossary,splitLong,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {nativeSemanticGroupsForPage,nativeSemanticGroupCurrent,completeParagraphParts,translateNativeContinuedParagraph,screenNativeSemanticGroup,commitContinuedParagraphReading} from '../src/source-semantic-group.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {bindNativeParagraphPhysicalReading} from '../src/native-paragraph-physical-runtime.mjs';
import {prepareReviewedNativeParagraphAdaptiveSource,prepareReviewedCompletePairAdaptiveSource,prepareOrdinaryDraftNativeParagraphAdaptiveSource,readAdaptiveParagraphSource} from '../src/native-ordinary-primary-adaptive-source.mjs';
import {captureOrdinaryDraftNativeOwner} from '../src/ordinary-native-draft-owner.mjs';
import {prepareAdaptiveReviewedCompleteGroupSourceOmission} from '../src/pdf-native-scoped-omission.mjs';
import {bundledReviewedPairIndex,bundledReviewedPairSourcePins,readCurrentReviewedPairPhysicalCandidate,matchesBundledApprovedCompleteNativeProse} from '../src/reviewed-pair-bundled.mjs';
import {prepareContextBatchPage} from '../src/reviewed-pair-app-bridge.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),edition='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042';
const expected=[
 [1,[5,6,7],'69c6aa067aa658dbf768218f0954ea913ae44fc08e9dc6cd853634789c2d8fdf'],
 [2,[1,2],'f6a16a6cf37d1dfbb83278450345c639e587407dbe7b40ed15737632652d6039'],
 [2,[4,5],'f18d1bb97519ec669a5a54fb44473c0df33640a8a317face78172107a359d9bd'],
 [4,[7],'3aadb05d6888764d1b7b37742490b9003c8fbb879e2ef477fb63636bf6026e74'],
 [6,[2,3],'465c20450a8c89963b4e1fe31596bd59ad583b3196414c5ddcca8989d7457fdf'],
 [6,[6,7],'1edce077d8e8ae0d4f8de2c5f238723fee981793966f000c009c47decf46b9c1'],
 [10,[3,4,5],'6262b540def7bb4dd3eb61f3f4aba4e4e72680787331be234fe57183786c6522'],
 [11,[2,3],'84ef7be63dfc9d2d6eba527d69d0a6b8b73ab693f4c8bd8b2130f76811fbd680']
];
const held=[
 [1,5,'7f99c5081cfb50c93337fead1809ff5d93f956e1c8fa4e418e149ff6a934be7e'],[1,6,'04df046dbabc3d628fd27087b0fe9ad997428e24bf683a7e96025b30b372b71f'],
 [2,2,'a16ffb6f7b5d85704a0a7f05e7aa53e2c491b7d9aba77e2e2290efebc2056a6b'],[2,4,'b227a1b14940c5151423bbd619d9d7fbb6c2f0708b82c46c152d3de716b93662'],
 [4,7,'3aadb05d6888764d1b7b37742490b9003c8fbb879e2ef477fb63636bf6026e74'],[6,2,'e9a8be5b178b4e4b595b86965879da5c9b2cc06628f2def3ea8f37ce803390b1'],
 [6,6,'d711f6c7f186bd24e2790b8900a4669bd872d8ca776ca17586fcc50a4d9b5c68'],[10,3,'15da50f3148081b0e4b132c221b59ddd7468726089c737aaec661df4f70942b5'],
 [10,4,'ed2992327fc08b789a50f0bcb26c7147306974c1d280a90fa5d5cc300c6b594c'],[11,2,'e9dc1fd5fdc5fd7af1378b9ec7ace3c402cc59b8e306af918ade71615518de8d']
];
// Separate actual source: an ordinary multi-line body is split early by
// the extractor's conservative heading-word boundary. Physical owners stay intact.
export async function verifyShortNativeContinuationFixture(root){
 const path=join(await realpath(root),'fixtures','foamtec-13.pdf'),bytes=await readFile(path);
 const digest='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899';
 assert.equal(H(bytes),digest);
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent();
  const {section:currentSection}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS});
  const map=readNativeSeedLegacyOwnerMap(currentSection);assert.ok(map?.current());const section=map.legacy;
  const currentDoc={fileDigest:digest,sections:[currentSection],renderComparison:true};currentDoc.nativeSourceItemAt=bindNativeItemOwnershipDocument(currentDoc.sections,digest);
  const sections=[section],doc={fileDigest:digest,sections,renderComparison:true};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,digest);
  const ordinals=[17,18],members=ordinals.map(i=>section.units[i]);
  const memberHashes=['490741a4c543103887b1ef38a99b8dcb2d8a2485c42f7d8b39c6dd64fd2b3437','d417fe9ee1748637a07dfad5105ba31597d23bc9fc54f72be1d236c582b45fd6'];
  assert.deepEqual(members.map(m=>H(m.text)),memberHashes);assert.deepEqual(members.map(m=>m.boxes.length),[4,2]);
  assert.deepEqual(ordinals.map(i=>nativeItemOwnershipForDocument(doc,1).rows[i].sourceSHA),memberHashes);
  const group=nativeSemanticGroupsForPage(doc,0).find(g=>g.role==='native-continued-paragraph'&&JSON.stringify(g.members.map(m=>m.ordinal))===JSON.stringify(ordinals));
  assert.ok(group,'actual bounded short body must have one logical source reading');
  assert.equal(H(group.source),'1223098a3bbf2d9b5d71e3ac8b5532860bdffa181454ca04682a4be43f680ae1');
  assert.equal(group.sourceProvenance,'native-item-bound');assert.equal(nativeSemanticGroupCurrent(group,doc),true);
  const authored=nativeSemanticGroupsForPage(currentDoc,0).find(x=>H(x.source)===H(group.source));assert.ok(authored&&nativeSemanticGroupCurrent(authored,currentDoc)&&authored.sourceProvenance==='native-item-bound');
  const oldOwner=nativeItemOwnershipForDocument(doc,1),newOwner=nativeItemOwnershipForDocument(currentDoc,1);
  assert.deepEqual(authored.members.flatMap(m=>newOwner.rows[m.ordinal].indices),ordinals.flatMap(i=>oldOwner.rows[i].indices));
  const parts=completeParagraphParts(group.source);assert.ok(parts&&parts.join('')===group.source);assert.ok(members.every(m=>m.tr===null));
  const accepted=readAcceptedPageAssociation({edition:digest,page:1,kind:'body',source:group.source}),positive=readPositiveApprovedSense(group.source,{edition:digest,page:1,kind:'body'});
  assert.equal(accepted?.targetSHA,'584694d8ce62b121376c61a38b560974de668aa642806eb0ab9c08f85b749540');assert.equal(positive?.scope,'exact-source-origin');assert.equal(positive.targetSHA,accepted.targetSHA);
  const typed=[];let controlledCalls=0;
  const reading=await translateNativeContinuedParagraph(group,doc,{current:()=>true,translate:part=>renderText(part,parseGlossary(defaultTerms('fab')),()=>{controlledCalls++;return null},{nativePageLines:section.units.map(u=>u.text),maintenanceContext:maintenanceContext(section.units.map(u=>u.text))}),observeFailure:value=>typed.push(value)});
  assert.equal(controlledCalls,0);assert.deepEqual(typed,[]);assert.equal(H(reading?.text),accepted.targetSHA);assert.equal(reading.sourceOnly,true);assert.equal(reading.paintAuthority,false);assert.equal(reading.automaticMemory,false);assert.ok(members.every(m=>m.tr===null));
  const first=members[0].boxes[0],old=first.x;first.x+=.01;assert.equal(nativeSemanticGroupCurrent(group,doc),false);first.x=old;
  return {groups:1,members:2,currentMembers:authored.members.length,approvedExactSourceReuseWithoutProvider:1,sourceOnly:true,paintAuthority:false,semanticAcceptance:'unknown'};
 }finally{await task.destroy();}
}
// Source-only proof of an existing, still-unapproved full target. This
// fixture binds the actual original members and catalog target by hashes;
// it grants neither a reviewed pin nor physical or automatic memory authority.
export async function verifyConditionalFindNativeParagraph(doc){
 assert.equal(doc.fileDigest,edition);
 const page=10,ordinals=[8,9],sourceSHA='c3062879b15dbf906f789cbe4a6ef988b2dbd7933140da6c65a7897cfb488f66',targetSHA='202eecc59ee021df10fe8d73f9e71aa6d9324e201e92defa10e7df047aebace2';
 const section=doc.sections[page-1],members=ordinals.map(i=>section.units[i]);
 const group=nativeSemanticGroupsForPage(doc,page-1).find(g=>g.role==='native-continued-paragraph'&&JSON.stringify(g.members.map(m=>m.ordinal))===JSON.stringify(ordinals));
 assert.ok(group);assert.equal(H(group.source),sourceSHA);assert.equal(nativeSemanticGroupCurrent(group,doc),true);
 const catalogue=JSON.parse(await readFile(new URL('../src/public-reconstructed-body-catalog.json',import.meta.url),'utf8'));
 const pages=catalogue.filter(p=>p.edition===edition&&p.page===page);assert.equal(pages.length,1);
 const rows=pages[0].members.filter(m=>m.sourceSHA===sourceSHA);assert.equal(rows.length,1);
 const row=rows[0];assert.equal(row.targetSHA,targetSHA);assert.equal(H(row.target),targetSHA);assert.deepEqual(row.nativeIndices,ordinals);
 const owner=nativeItemOwnershipForDocument(doc,page);
 for(const [i,u] of members.entries()){assert.equal(owner.rows[ordinals[i]].sourceSHA,H(u.text));assert.equal(u.tr,null);}
 assert.equal(conditionScreen(group.source,row.target),true);
 const proof=screenNativeSemanticGroup(group,doc,{text:row.target},{maintenance:maintenanceContext(section.units.map(u=>u.text))});
 assert.equal(proof?.reading,'whole-reading-screened');assert.equal(proof.semanticAcceptance,'unknown');assert.equal(proof.placementAcceptance,'unknown');assert.equal(proof.automaticMemory,false);
 assert.ok(members.every(u=>u.tr===null));return {sourceSHA,targetSHA,sourceOnly:true,semanticAcceptance:'unknown',paintAuthority:false,automaticMemory:false};
}
// Actual prior-reviewed complete native p1 group. The independent original
// transcript has 209 raw slots and one source-owned emphasis decoration.
// This is source-only omission/reopen, not target paint or Save acceptance.
export async function verifyPriorReviewedDecoratedCompleteSource(doc,input){
 const source=new Uint8Array(input),page=1,section=doc.sections[0],group=nativeSemanticGroupsForPage(doc,0).find(g=>H(g.source)==='69c6aa067aa658dbf768218f0954ea913ae44fc08e9dc6cd853634789c2d8fdf');
 assert.ok(group);assert.deepEqual(group.members.map(m=>m.ordinal),[5,6,7]);assert.equal(H(source),edition);
 let model=0,opens=0,closes=0;
 const open=(data,extra={})=>{opens++;const t=getDocument({data,useSystemFonts:false,disableFontFace:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS,...extra});return {promise:t.promise,destroy(){closes++;return t.destroy();}}};
 const reading=await translateNativeContinuedParagraph(group,doc,{current:()=>true,translate:()=>{model++;return null;},reviewedTerms:parseGlossary(defaultTerms('litho')),reviewedProfile:'litho',reviewedPinnedOnly:true});
 assert.ok(reading?.reviewedPinnedParagraph);assert.equal(H(reading.text),'cb973e6bc91736f21a54410532ca85106fbdb7034bd0b71528dba781d94e1252');assert.equal(model,0);
 assert.equal(commitContinuedParagraphReading(reading,doc,()=>true),true);
 const body={lines:section.units.map(u=>u.text),result:section.units.map(u=>u.text),unresolved:section.units.map(()=>true)},token=bindNativeParagraphPhysicalReading({doc,reading,body,current:()=>true});assert.ok(token);
 const targets=group.members.flatMap(m=>section.units[m.ordinal].boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]})));
 const common={source,sourceSha:edition,doc,group,reading,marks:[],open,OPS,pageNumber:page,targets,displayRotation:0,current:()=>true};
 for(const bad of [{reading:{...reading}},{targets:targets.slice(1)},{isolatedIndex:1,targets:[targets[0]]},{current:()=>false}]){
  assert.equal(await prepareAdaptiveReviewedCompleteGroupSourceOmission({...common,...bad}),null);assert.equal(opens,0);
 }
 const stages=[],proof=await prepareReviewedNativeParagraphAdaptiveSource({token,doc,section,source,open,OPS,current:()=>true,onStage:s=>stages.push(s)});
 // The old artificial 15-line group spans two actual authored
 // paragraphs. Its source relation is still preserved, but a current
 // physical rewrite must not accept the historical owner graph.
 assert.equal(proof,null);assert.ok(stages.includes('ordinary-primary-source-rebind-held'));assert.equal(opens,closes);assert.equal(model,0);
 return {sourceSHA:H(group.source),targetSHA:H(reading.text),sourceLines:targets.length,historicalPhysicalRejected:true,stage:stages.at(-1),negatives:5,sourceOnly:true,paintAuthority:false,model,opens,closes};
}
// Five exact previously approved complete ordinary body owners from
// actual current Preview receipt. The existing provider-free reviewed
// relation is reminted post-commit; raw graph/pixels remain separate.
export async function verifyReviewedCompletePairAdaptiveSources(doc,input,currentDoc=doc){
 const source=new Uint8Array(input),sections=doc.sections,pairDoc={fileDigest:edition,sections,scannedPages:[],renderComparison(){throw Error('source-only');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
 const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(pairDoc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}).terms,index=await bundledReviewedPairIndex();
 assert.equal(H(source),edition);let opens=0,closes=0,negatives=0;
 const open=(data,extra={})=>{opens++;const t=getDocument({data,useSystemFonts:false,disableFontFace:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS,...extra});return {promise:t.promise,destroy(){closes++;return t.destroy();}}};
 const rows=[];
 for(const [page,ordinal,targetSHA] of [[3,5,'dc6fe0142903bd41b117f486ead8ac98ba9762716106d73647cf3b42828ee813'],[4,5,'c9d6c892a62ff1c62981f1497f53e1fddb4880478d5fe93aedc824d6e6cfd5ac'],[5,3,'d926217c2a6c96829493dfc93e0372f23b582c9281efb0b07191a90a4d09e51e'],[9,4,'48bd634bbd198591d89edac3691c541122869b63d63652f15b8dc54c40f79889'],[12,1,'57c9dbcb9b1c4a7d7640c627625dc6c4b7b307ae2f5a8661d44c1daa722dd7f7']]){
  const section=sections[page-1],unit=section.units[ordinal-1],lines=section.units.map(u=>u.text),adj=i=>sections[i]?{page:i+1,lines:sections[i].units.map(u=>u.text)}:null;
  const context={nativeAdjacentPageLines:{prev:adj(page-2),next:adj(page)},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(sections.flatMap(s=>s.units.map(u=>u.text))),documentScope:scope,documentDigest:edition,sourcePage:page,sourceOrdinal:ordinal-1,nativePageLines:lines,nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),nativeDocumentRef:pairDoc,nativeSectionRef:section,nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view};
  const pin=bundledReviewedPairSourcePins().find(r=>r.edition===edition&&r.page===page&&r.ordinal===ordinal&&r.sourceSHA===H(unit.orig)&&r.targetSHA===targetSHA&&r.state==='approved-complete');assert.ok(pin);
  const lookup=()=>prepareContextBatchPage(index,{doc:pairDoc,units:section.units,current:()=>true,terms,context,overridden:u=>u!==unit});
  const first=(await lookup()).get(unit);assert.equal(first?.targetSHA,targetSHA);assert.equal(unit.tr,null);unit.put(first.text);
  try{
   const receipt=(await lookup()).get(unit);assert.equal(receipt?.targetSHA,targetSHA);assert.ok(matchesBundledApprovedCompleteNativeProse({edition,page,ordinal:ordinal-1,source:unit.orig,target:unit.tr}));
   const approved=await readCurrentReviewedPairPhysicalCandidate(receipt,{doc:pairDoc,unit,target:unit.tr,terms});assert.ok(approved?.current());assert.equal(approved.paintAuthority,false);
   const stages=[],args={doc:pairDoc,section,ordinal:ordinal-1,source,open,OPS,terms,context,current:()=>true,onStage:s=>stages.push(s),committedTarget:unit.tr,receipt};
   if(page===3){const before=opens;for(const bad of [{receipt:{...receipt}},{committedTarget:'錯誤譯文'},{current:()=>false}]){assert.equal(await prepareReviewedCompletePairAdaptiveSource({...args,...bad}),null);assert.equal(opens,before);negatives++;}}
   const proof=await prepareReviewedCompletePairAdaptiveSource(args),q=proof&&readAdaptiveParagraphSource(proof);
   const currentSection=currentDoc.sections[page-1],map=readNativeSeedLegacyOwnerMap(currentSection),mapped=map?.map([ordinal-1])??(currentSection===section?[ordinal-1]:null);
   if(currentSection!==section&&mapped?.length===1&&mapped[0]!==ordinal-1){assert.equal(q,null);assert.ok(stages.includes('ordinary-primary-source-rebind-held'));assert.equal(H(currentSection.units[mapped[0]].text),pin.sourceSHA);const n=mapped[0],u=currentSection.units[n],lines=currentSection.units.map(x=>x.text),currentContext={...context,sourceOrdinal:n,nativePageLines:lines,nativeDocumentRef:currentDoc,nativeSectionRef:currentSection,nativePageUnits:currentSection.units,nativePageRotation:currentSection.view.rotation,nativePageView:currentSection.view};
    const body={lines,result:lines.slice(),unresolved:lines.map(()=>false)},currentStages=[];u.put(first.text);body.result[n]=first.text;
    try{const ordinaryDraftOwner=captureOrdinaryDraftNativeOwner({doc:currentDoc,section:currentSection,body,ordinal:n,terms,context:currentContext,current:()=>true});assert.ok(ordinaryDraftOwner,'current source owner for shifted reviewed original');
     const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({doc:currentDoc,section:currentSection,ordinal:n,source,open,OPS,terms,context:currentContext,current:()=>true,committedTarget:first.text,ordinaryDraftOwner,onStage:s=>currentStages.push(s)}),proof=token&&readAdaptiveParagraphSource(token);
     assert.ok(proof?.sourceOnly&&proof.paintAuthority===false&&proof.draftOnly,'current native source '+currentStages.at(-1));assert.equal(proof.targetSha,targetSHA);assert.equal(H(proof.cleanPdf),proof.cleanSha);const isolated=await proof.readIsolatedClean(0);assert.ok(isolated);u.put(null);assert.equal(proof.current(),false);u.put(first.text);assert.equal(proof.current(),false);
     rows.push({page,ordinal,currentOrdinal:n+1,sourceSHA:pin.sourceSHA,targetSHA,sourceOnly:true,historicalPhysicalRejected:true,stage:stages.at(-1),currentDraftPhysical:true,clean:proof.cleanSha,isolated:H(isolated)});
    }finally{u.put(null);}negatives++;continue;}
   if([3,4,5].includes(page)){assert.ok(q,'current approved ordinary source must complete bounded omission '+stages.at(-1));assert.equal(q.sourceOnly,true);assert.equal(q.paintAuthority,false);assert.equal(q.targetSha,targetSHA);assert.ok(stages.includes('ordinary-primary-resource-graph-current'));const one=await q.readIsolatedClean(0);assert.ok(one);assert.equal(H(q.cleanPdf),q.cleanSha);rows.push({page,ordinal,sourceSHA:pin.sourceSHA,targetSHA,sourceLines:q.sourceScopes.length,clean:q.cleanSha,isolated:H(one),sourceOnly:true});unit.put(null);assert.equal(q.current(),false);unit.put(first.text);assert.equal(q.current(),false);negatives++;}
   else rows.push({page,ordinal,sourceSHA:pin.sourceSHA,targetSHA,sourceOnly:true,physicalSource:!!q,stage:stages.at(-1)});
  }finally{unit.put(null);}
 }
 assert.equal(opens,closes);return {rows,negatives,opens,closes,paintAuthority:false,model:0};
}
export async function verifyNativeContinuedParagraphFixture(root){
 root=await realpath(root);
 const path=join(root,'fixtures','asml-cornell-stepper-training.pdf'),manifest=await readFile(join(root,'manifest.json'));
 assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 assert.equal(await realpath(path),path);const bytes=await readFile(path);assert.equal(H(bytes),edition);
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1,units:[]}));
  for(let page=1;page<=pdf.numPages;page++){const pg=await pdf.getPage(page),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS});sections[page-1]=section;}
  const currentDoc={fileDigest:edition,sections,renderComparison:true};currentDoc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
  // Historical source-only tests use the parser's actual raw-derived
  // historical owners, not a demand that current authored paragraphs
  // retain artificial six-line subdivisions. Current coverage is tested
  // separately on the same original raw source.
  const historicalSections=sections.map(section=>{const m=readNativeSeedLegacyOwnerMap(section);if(!m)return section;assert.ok(m.current());return m.legacy;});
  const doc={fileDigest:edition,sections:historicalSections,renderComparison:true};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(historicalSections,edition);
  const currentCoverage=[];
  for(const [page,indices,sha] of expected){
   const historical=historicalSections[page-1],current=sections[page-1],prior=nativeItemOwnershipForDocument(doc,page),now=nativeItemOwnershipForDocument(currentDoc,page);
   const raw=indices.flatMap(i=>prior.rows[i].indices),wanted=new Set(raw),currentIndices=now.rows.flatMap((r,i)=>r.indices.some(n=>wanted.has(n))?[i]:[]);
   assert.ok(currentIndices.length);assert.deepEqual(currentIndices.flatMap(i=>now.rows[i].indices),raw);
   assert.equal(H(indices.map(i=>historical.units[i].text).join(' ')),sha);
   assert.equal(H(currentIndices.map(i=>current.units[i].text).join(' ')),sha);
   const groups=nativeSemanticGroupsForPage(currentDoc,page-1).filter(g=>g.members.some(m=>currentIndices.includes(m.ordinal)));
   assert.deepEqual(groups.flatMap(g=>g.members.map(m=>m.ordinal)).sort((a,b)=>a-b),currentIndices);
   assert.ok(groups.every(g=>nativeSemanticGroupCurrent(g,currentDoc)&&g.sourceProvenance==='native-item-bound'));
   currentCoverage.push({page,historical:indices,current:currentIndices,sourceSHA:sha});
  }
  assert.ok(currentCoverage.some(x=>x.historical.length!==x.current.length));
  for(const [page,i,sha] of held){const u=historicalSections[page-1].units[i],r=nativeItemOwnershipForDocument(doc,page).rows[i];assert.equal(H(u.text),sha);assert.equal(r.sourceSHA,sha);assert.equal(u.boxes.length,6);assert.equal(u.tr,null);}
  let groups=0,requests=0,covered=0,eligibleJoinedGroups=0;const independentlyEstablished=[];
  for(const [page,indices,sha] of expected){
   const section=historicalSections[page-1],group=indices.length===1?nativeSemanticGroupsForPage(doc,page-1).find(g=>g.role==='native-multiline-unit'&&g.members[0]?.ordinal===indices[0]&&g.members.length===1):nativeSemanticGroupsForPage(doc,page-1).find(g=>g.role==='native-continued-paragraph'&&JSON.stringify(g.members.map(m=>m.ordinal))===JSON.stringify(indices));
   assert.ok(group,'all expected closed source paragraphs are bound');assert.equal(group.sourceProvenance,'native-item-bound');assert.equal(H(group.source),sha);assert.equal(nativeSemanticGroupCurrent(group,doc),true);
   if(groups===0){
    const seen=[];let controlledCalls=0;
    const reading=await translateNativeContinuedParagraph(group,doc,{current:()=>true,translate:part=>renderText(part,parseGlossary(defaultTerms('litho')),()=>{controlledCalls++;return null},{nativePageLines:section.units.map(u=>u.text),maintenanceContext:maintenanceContext(section.units.map(u=>u.text))}),observeFailure:value=>seen.push(value)});
    assert.equal(reading,null);assert.ok(controlledCalls>=1);assert.equal(seen.length,1);assert.equal(seen[0].stage,'local-renderer');
   }
   const parts=completeParagraphParts(group.source);assert.ok(parts&&parts.length>=2&&parts.every(p=>p.length<=550));assert.equal(parts.join(''),group.source);requests+=parts.length;groups++;
   if(indices.length>1){
    const terms=parseGlossary(defaultTerms('litho')),lines=section.units.map(u=>u.text),context={nativePageLines:lines,nativeDocumentLines:historicalSections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),nativeAdjacentPageLines:{prev:historicalSections[page-2]?{page:page-1,lines:historicalSections[page-2].units.map(u=>u.text)}:null,next:historicalSections[page]?{page:page+1,lines:historicalSections[page].units.map(u=>u.text)}:null},documentDigest:edition,sourcePage:page,maintenanceContext:maintenanceContext(lines)};
    let blocked=false;const establishedSources=[];
    for(const ordinal of indices){
     const text=section.units[ordinal].text,parts=(text.length>550?completeParagraphParts(text):null)??splitLong(text);
     if(await nativeParagraphMemberEstablished(text,terms,context)){blocked=true;establishedSources.push(text);}
     if(parts.length>1){let all=true;for(const part of parts)if(!await nativeParagraphMemberEstablished(part,terms,context)){all=false;break;}if(all){blocked=true;establishedSources.push(...parts);}}
    }
    if(!blocked)eligibleJoinedGroups++;
    else{
     // New independently established semantics can legitimately veto the
     // historical fragment join. Record the exact source and current approved
     // target, rather than forcing the historical number of model-eligible
     // groups. The original complete source group/native geometry above
     // remains required whether or not it still needs inference.
     const witnesses=[];
     for(const source of new Set(establishedSources)){
      const occurrence=readAcceptedPageAssociation({edition,page,kind:'body',source}),positive=readPositiveApprovedSense(source,{edition,page,kind:'body'});
      if(!occurrence||positive?.scope!=='exact-source-origin'||positive.targetSHA!==occurrence.targetSHA)continue;
      const actual=await renderText(source,terms,()=>assert.fail('current exact source must not request model'),context);
      assert.equal(H(actual.text),occurrence.targetSHA);assert.notEqual(actual.untranslated,true);assert.ok(!actual.issue);
      witnesses.push({sourceSHA:H(source),targetSHA:occurrence.targetSHA});
     }
     independentlyEstablished.push({page,sourceSHA:sha,witnesses});
     assert.ok(witnesses.length>0,'native fragment preflight requires actual current independently approved semantic source');
    }
   }
   covered+=held.filter(([p,i])=>p===page&&indices.includes(i)).length;
   const u=section.units[indices[0]],box=u.boxes[0],old=box.x;box.x+=.01;assert.equal(nativeSemanticGroupCurrent(group,doc),false);box.x=old;
  }
  assert.equal(groups,8);assert.equal(covered,10);assert.equal(eligibleJoinedGroups+independentlyEstablished.length,expected.filter(([,ids])=>ids.length>1).length);
  // The formerly inference-dependent actual David W. Mann source now
  // has an independently accepted exact current reading. Preserve its source
  // owner, and prove reuse without calling the provider. Invalid partial
  // padding is independently exercised on genuinely unapproved source in
  // compact-protected-retry.test.mjs; this known row must not re-run it.
  const ownPartial=historicalSections[0].units[8],ownPartialSHA='6e4728ffc2fc61d96ce55ff3c39425c9234ab7fb1affa88b163fc2de9673cb18';
  assert.equal(H(ownPartial.text),ownPartialSHA);assert.equal(nativeItemOwnershipForDocument(doc,1).rows[8].sourceSHA,ownPartialSHA);
  const partialLines=historicalSections[0].units.map(u=>u.text),accepted=readAcceptedPageAssociation({edition,page:1,kind:'body',source:ownPartial.text}),positive=readPositiveApprovedSense(ownPartial.text,{edition,page:1,kind:'body'});
  assert.equal(accepted?.targetSHA,'daae20b9d58af8910032f2d08f3b3c194eae7de6aa9e4b1dc7dedfde97547c57');assert.equal(positive?.scope,'exact-source-origin');assert.equal(positive.targetSHA,accepted.targetSHA);
  let modelCalls=0;
  const partial=await renderText(ownPartial.text,parseGlossary(defaultTerms('litho')),()=>{modelCalls++;return null;},{nativePageLines:partialLines,nativeDocumentLines:historicalSections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),documentDigest:edition,sourcePage:1,maintenanceContext:maintenanceContext(partialLines)});
  assert.equal(modelCalls,0);assert.equal(H(partial.text),accepted.targetSHA);assert.notEqual(partial.untranslated,true);assert.equal(ownPartial.tr,null);
  const conditionalFind=await verifyConditionalFindNativeParagraph(doc);
  const priorDecorated=await verifyPriorReviewedDecoratedCompleteSource(doc,bytes);
  const approvedPairAdaptive=await verifyReviewedCompletePairAdaptiveSources(doc,bytes,currentDoc);
  const shortBody=await verifyShortNativeContinuationFixture(root);assert.equal(shortBody.members,2);
  return {edition,groups,coveredOriginalHeldRows:covered,requests,eligibleJoinedGroups,shortBody,conditionalFind,priorDecorated,approvedPairAdaptive,approvedExactSourceReuseWithoutProvider:1,independentlyEstablished,currentCoverage,sourceOnly:true,paintAuthority:false,semanticAcceptance:'unknown'};
 }finally{await task.destroy();}
}

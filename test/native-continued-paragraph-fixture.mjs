import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument} from '../src/native-item-ownership.mjs';
import {nativeParagraphMemberEstablished,parseGlossary,splitLong,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {nativeSemanticGroupsForPage,nativeSemanticGroupCurrent,completeParagraphParts,translateNativeContinuedParagraph,screenNativeSemanticGroup,commitContinuedParagraphReading} from '../src/source-semantic-group.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {bindNativeParagraphPhysicalReading} from '../src/native-paragraph-physical-runtime.mjs';
import {prepareReviewedNativeParagraphAdaptiveSource,prepareReviewedCompletePairAdaptiveSource,readAdaptiveParagraphSource} from '../src/native-ordinary-primary-adaptive-source.mjs';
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
  const {section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS});
  const sections=[section],doc={fileDigest:digest,sections,renderComparison:true};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,digest);
  const ordinals=[17,18],members=ordinals.map(i=>section.units[i]);
  const memberHashes=['490741a4c543103887b1ef38a99b8dcb2d8a2485c42f7d8b39c6dd64fd2b3437','d417fe9ee1748637a07dfad5105ba31597d23bc9fc54f72be1d236c582b45fd6'];
  assert.deepEqual(members.map(m=>H(m.text)),memberHashes);assert.deepEqual(members.map(m=>m.boxes.length),[4,2]);
  assert.deepEqual(ordinals.map(i=>nativeItemOwnershipForDocument(doc,1).rows[i].sourceSHA),memberHashes);
  const group=nativeSemanticGroupsForPage(doc,0).find(g=>g.role==='native-continued-paragraph'&&JSON.stringify(g.members.map(m=>m.ordinal))===JSON.stringify(ordinals));
  assert.ok(group,'actual bounded short body must have one logical source reading');
  assert.equal(H(group.source),'1223098a3bbf2d9b5d71e3ac8b5532860bdffa181454ca04682a4be43f680ae1');
  assert.equal(group.sourceProvenance,'native-item-bound');assert.equal(nativeSemanticGroupCurrent(group,doc),true);
  const parts=completeParagraphParts(group.source);assert.ok(parts&&parts.join('')===group.source);assert.ok(members.every(m=>m.tr===null));
  const typed=[];let controlledCalls=0;
  assert.equal(await translateNativeContinuedParagraph(group,doc,{current:()=>true,translate:part=>renderText(part,parseGlossary(defaultTerms('fab')),()=>{controlledCalls++;return null},{nativePageLines:section.units.map(u=>u.text),maintenanceContext:maintenanceContext(section.units.map(u=>u.text))}),observeFailure:value=>typed.push(value)}),null);
  assert.ok(controlledCalls>=1);assert.equal(typed.length,1);assert.equal(typed[0].stage,'local-renderer');assert.ok(typeof typed[0].issue==='string');assert.ok(members.every(m=>m.tr===null));
  const first=members[0].boxes[0],old=first.x;first.x+=.01;assert.equal(nativeSemanticGroupCurrent(group,doc),false);first.x=old;
  return {groups:1,members:2,controlledNoResponseObservation:typed[0],sourceOnly:true,paintAuthority:false,semanticAcceptance:'unknown'};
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
 assert.ok(proof);const q=readAdaptiveParagraphSource(proof);
 assert.equal(q.sourceOnly,true);assert.equal(q.paintAuthority,false);assert.equal(q.sourceScopes.length,15);assert.equal(q.sourceUnderlineGroups.flat().length,1);
 assert.equal(q.cleanSha,'271b2d91bbf1ffb30142fc22639dfa61ddd2ecfa0b9c9eea16e52d54eb4f1b8d');assert.equal(H(q.cleanPdf),q.cleanSha);
 assert.ok(stages.includes('ordinary-primary-adaptive-owned-underline-probe-current'));assert.ok(stages.includes('ordinary-primary-resource-graph-current'));
 const isolated=await q.readIsolatedClean(0);assert.ok(isolated);assert.equal(H(isolated),'8dc3c82f029500a49233fa5200203f636a29886278802fbe75515cac84bf33d0');
 body.unresolved[5]=false;assert.equal(q.current(),false);body.unresolved[5]=true;assert.equal(q.current(),false);assert.equal(readAdaptiveParagraphSource(proof),null);assert.equal(opens,closes);assert.equal(model,0);
 return {sourceSHA:H(group.source),targetSHA:H(reading.text),sourceLines:15,underline:1,combined:q.cleanSha,isolated:H(isolated),negatives:5,sourceOnly:true,paintAuthority:false,model,opens,closes};
}
// Five exact previously approved complete ordinary body owners from
// actual current Preview receipt. The existing provider-free reviewed
// relation is reminted post-commit; raw graph/pixels remain separate.
export async function verifyReviewedCompletePairAdaptiveSources(doc,input){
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
   if([3,4,5].includes(page)){assert.ok(q,'current approved ordinary source must complete bounded omission');assert.equal(q.sourceOnly,true);assert.equal(q.paintAuthority,false);assert.equal(q.targetSha,targetSHA);assert.ok(stages.includes('ordinary-primary-resource-graph-current'));const one=await q.readIsolatedClean(0);assert.ok(one);assert.equal(H(q.cleanPdf),q.cleanSha);rows.push({page,ordinal,sourceSHA:pin.sourceSHA,targetSHA,sourceLines:q.sourceScopes.length,clean:q.cleanSha,isolated:H(one),sourceOnly:true});unit.put(null);assert.equal(q.current(),false);unit.put(first.text);assert.equal(q.current(),false);negatives++;}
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
  const doc={fileDigest:edition,sections,renderComparison:true};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
  for(const [page,i,sha] of held){const u=sections[page-1].units[i],r=nativeItemOwnershipForDocument(doc,page).rows[i];assert.equal(H(u.text),sha);assert.equal(r.sourceSHA,sha);assert.equal(u.boxes.length,6);assert.equal(u.tr,null);}
  let groups=0,requests=0,covered=0,eligibleJoinedGroups=0;
  for(const [page,indices,sha] of expected){
   const section=sections[page-1],group=indices.length===1?nativeSemanticGroupsForPage(doc,page-1).find(g=>g.role==='native-multiline-unit'&&g.members[0]?.ordinal===indices[0]&&g.members.length===1):nativeSemanticGroupsForPage(doc,page-1).find(g=>g.role==='native-continued-paragraph'&&JSON.stringify(g.members.map(m=>m.ordinal))===JSON.stringify(indices));
   assert.ok(group,'all expected closed source paragraphs are bound');assert.equal(group.sourceProvenance,'native-item-bound');assert.equal(H(group.source),sha);assert.equal(nativeSemanticGroupCurrent(group,doc),true);
   if(groups===0){
    const seen=[];let controlledCalls=0;
    const reading=await translateNativeContinuedParagraph(group,doc,{current:()=>true,translate:part=>renderText(part,parseGlossary(defaultTerms('litho')),()=>{controlledCalls++;return null},{nativePageLines:section.units.map(u=>u.text),maintenanceContext:maintenanceContext(section.units.map(u=>u.text))}),observeFailure:value=>seen.push(value)});
    assert.equal(reading,null);assert.ok(controlledCalls>=1);assert.equal(seen.length,1);assert.equal(seen[0].stage,'local-renderer');
   }
   const parts=completeParagraphParts(group.source);assert.ok(parts&&parts.length>=2&&parts.every(p=>p.length<=550));assert.equal(parts.join(''),group.source);requests+=parts.length;groups++;
   if(indices.length>1){
    const terms=parseGlossary(defaultTerms('litho')),lines=section.units.map(u=>u.text),context={nativePageLines:lines,nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),nativeAdjacentPageLines:{prev:sections[page-2]?{page:page-1,lines:sections[page-2].units.map(u=>u.text)}:null,next:sections[page]?{page:page+1,lines:sections[page].units.map(u=>u.text)}:null},documentDigest:edition,sourcePage:page,maintenanceContext:maintenanceContext(lines)};
    let blocked=false;
    for(const ordinal of indices){
     const text=section.units[ordinal].text,parts=(text.length>550?completeParagraphParts(text):null)??splitLong(text);
     if(await nativeParagraphMemberEstablished(text,terms,context))blocked=true;
     if(parts.length>1){let all=true;for(const part of parts)if(!await nativeParagraphMemberEstablished(part,terms,context)){all=false;break;}if(all)blocked=true;}
    }
    if(!blocked)eligibleJoinedGroups++;
   }
   covered+=held.filter(([p,i])=>p===page&&indices.includes(i)).length;
   const u=section.units[indices[0]],box=u.boxes[0],old=box.x;box.x+=.01;assert.equal(nativeSemanticGroupCurrent(group,doc),false);box.x=old;
  }
  assert.equal(groups,8);assert.equal(covered,10);assert.equal(eligibleJoinedGroups,7);
  // Separate actual native source; the historical rejected paired target
  // contains an ordered strict subset (one of two marker identities, with
  // short zero-padding). Recreate only its transport shape, not its text.
  // Reuse the already decoded original page and do not call a provider.
  const ownPartial=sections[0].units[8],ownPartialSHA='6e4728ffc2fc61d96ce55ff3c39425c9234ab7fb1affa88b163fc2de9673cb18';
  assert.equal(H(ownPartial.text),ownPartialSHA);assert.equal(nativeItemOwnershipForDocument(doc,1).rows[8].sourceSHA,ownPartialSHA);
  const partialLines=sections[0].units.map(u=>u.text),partialTrace=[];
  const partial=await renderText(ownPartial.text,parseGlossary(defaultTerms('litho')),async(q,reason)=>{
   const ids=[...q.matchAll(/QZXMNAB(\d{4})CDXZQ/gu)].map(m=>m[1]),letter=[...q.matchAll(/QZXMNK([A-HJ-NP-Z])XZQ/gu)].map(m=>m[1]);
   partialTrace.push({reason,ids,letter});
   if(ids.length===2&&ids[0]==='0000'&&ids[1]==='0001')return '中文 QZXMNAB000CDXZQ。';
   return null;
  },{nativePageLines:partialLines,nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),documentDigest:edition,sourcePage:1,maintenanceContext:maintenanceContext(partialLines)});
  const compactCalls=partialTrace.filter(c=>c.reason==='compact-retry');assert.equal(compactCalls.length,1);assert.deepEqual(compactCalls[0].letter,['A','B']);
  assert.equal(partial.untranslated,true);assert.equal(ownPartial.tr,null);
  const conditionalFind=await verifyConditionalFindNativeParagraph(doc);
  const priorDecorated=await verifyPriorReviewedDecoratedCompleteSource(doc,bytes);
  const approvedPairAdaptive=await verifyReviewedCompletePairAdaptiveSources(doc,bytes);
  const shortBody=await verifyShortNativeContinuationFixture(root);assert.equal(shortBody.members,2);
  return {edition,groups,coveredOriginalHeldRows:covered,requests,eligibleJoinedGroups,shortBody,conditionalFind,priorDecorated,approvedPairAdaptive,strictPartialPaddingTransportReproof:1,sourceOnly:true,paintAuthority:false,semanticAcceptance:'unknown'};
 }finally{await task.destroy();}
}

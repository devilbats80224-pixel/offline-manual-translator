// Actual current TEL selected main native source proof, run52125540535 (16 exact
// independently observed main owners). No render, model, Save/export or publication.
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput,readSplitClipLogicalDraft} from '../src/native-split-clip-runtime.mjs';
import {restoreReconstructedReadingPage} from '../src/reconstructed-history-reading.mjs';
import {prepareNativeReviewedSplitBodyProjection} from '../src/native-reviewed-split-body-projection.mjs';
import {prepareNativeMainBodyProjection} from '../src/native-main-body-projection.mjs';
import {captureNativeReviewedDamagedPhysicalIntent,prepareNativeReviewedDamagedPhysicalSource,deriveNativeReviewedDamagedPhysicalSubset} from '../src/native-reviewed-damaged-physical-source.mjs';
import {classifyNativeLogicalRolePaintInputs,prepareReviewedLogicalRolePageOmission,nativeReviewedDamagedPageOmissionCurrent,readReviewedDamagedOmissionShowEvidence} from '../src/native-logical-role-page-omission.mjs';
import {reviewedLogicalRoleGeometryCensus,exactNonpaintingPageClips} from '../src/native-logical-role-clip-geometry.mjs';
import {atomicSourceProtectedGeometry} from '../src/pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {recoverNativeDamagedLigatureSource} from '../src/native-damaged-ligature-source.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {boundedSourceSHA256 as H} from '../src/bounded-source-sha.mjs';
const selected=[
[1,4,"8bd133cfd550642d00ecb79a79b3c7186aa25775005ba1fbd4e9f03d11d0651b","94910b1979b43c724b10ea2dc2ace23d008dcc3b1cea6653068dc015cb42b05e","5fd334f386e66c7c264ea7791c47fbfec56fa72145564f98d5c2864b631674ea"],
[1,5,"07f6348232fa8fe7781d56d0db77330205eb126c30c5a0f8e5ecbf0f26b282e0","580fbf18d4232c86c4623a7949b42ca8943dbbd9c769625eb8cd41f631577c27","fab94b7b2f8e4a9d912e44c0f3f65a642bf510647e61e3df1e390ef6c8248351"],
[1,9,"4d745a714164f1b46bfa8dccd3c471f32952b3eb781b9fc1d9119f4bf8dd3939","7b68fe5510851da3d89100c569d3265e044d8656d95750c376b7a0972dea7330","ade39a88c14e55685a77f58f958227ed7d105394722293b106e8324979f5107b"],
[1,11,"a10450e47a5eb4b5576be93e5da0c4c33a88078b18d222e3e18d9b45e309d949","9b9623820f01c15c4e95ce6c89e38b185ecfee7bbb5f6a787ec4398f13145d72","a22ca6a620aeecc5711a6915b3c51fd3abf33195d6d21dddb79072bdc9109d79"],
[2,4,"4cdbc095f6f7ce1a44c499887492ec51ed6cd150dfc789547ab5852441a854d2","fa8f6bc1ef94266006f5af83fb980b36e0e703227178189da10560d45ced406c","c9763d6c8502656cf4728a607db45180e82e45a93d4cafc4b8f812dab64db244"],
[2,5,"0ed5e26323f1cc083a120bbcf710833b0c6a172e65034c5fcbf9309b6c872a51","ff44ab7b7b0e5923425b2f15a491c2869bf6199fc0c550745e36a7caf6920ffa","1e151c655d545a712e78c0e734fc5ca0447e1bc36b53aad60212232af2eb30fa"],
[2,8,"5443415ba4063c7a8986dd7900fe1f3deada39d7cb6a2994716ca443e1b9875b","14f71d498c3da36bb69bf01d1064e6160a371b261262a772d317dd2923ab4443","38ffeb1276ff9072a74ffdfbe3bb4e076f3d9a8208e0121edcfcc32e7687ea02"],
[3,4,"c42b04f873fa3202b24c0cdba7311c88125ebefe4ebf76ce86373064422c1104","12e39fd9354c2918644e5b8d1a46c530e2c792223b741e8ac8cb194e72cfecd4","77f04b269817d397737e255955f5ece3341ce517bd500e5e043545f838771b09"],
[3,5,"61915118a4700d28853be28d15101fdba2878818ff4d620c56cfbdcc1e5f8219","52bb100ca8e1c782cc8259a8b1c18eebb17b9163ecbe0682e245bd5774c31797","23886fa2242113d2a7cb408463c841482799de1b0821752ff94e4872f2722cb3"],
[4,3,"46b0c435caa21e67dc951f89dc806cc55ad947135d66d509e23c7cbee7e0e9e0","9265acea105384e558ffafc310c7d4b406388a2d0cc56b83575bfb0059576812","65c2f3943fc5e78c07a6e74378b3f034efe412f281b29692a7d99f32db5f6ffe"],
[4,4,"a965709ec13fcc1d8e8ea182757bd03570f1b8db8cd71e98c61f9e92f114861b","3efadc1b4be7793d851a821db56f6790ed7aa524e17206e960b0fcd768cdd09c","2b9358c98ce401b585c1ce5aa74d72953b984145e25c683393523979965d873e"],
[5,3,"3cfcdad8f284c6fd5fd145d0fb75de14234817f8382ba03c817450c14e682e1e","3fe1e9a1e98dbd5424b94fba8e4bf9ac1bc58bfb53ed55e7b4c1bdc774285c42","91070a418c2295c4d36e42a6744d4eca4b6ec8cb82f241650d329918126f2fda"],
[5,4,"eb2916714db67f2fbdbefa4aa3de41862870cd17e6634be02c844d914427dc8c","597db6794f1873908a90cfc5406dc1b06988a67352ce5696a4c09bd6548f3e3e","149ae4fec33f5b395829c01f6faae706ff4f332236a1472743a3de777fcacab5"],
[6,6,"4269490199ac65b31b7bb245f5e45ec35027bd1bcdcc1a5e4dbbd399999c57e0","56990213cf4122cbd8d7f38671833a956fffb838aa5594f1f3139c8f7968591f","6440a731b2977bbfda7080daeb394e19f4349dadcc3869361e1fba688991d064"],
[7,5,"adb314426bc9718ecca891700b20dbf691de82783d345654367e8e3e1fa7d2b5","6ee07e02341fa1ddb02e63ff415f67fa2588196d156fd46459424901bd052724","b3862b417bf23abd4853f88f6a18d86740c2db5c68c4e270327456650d54cf50"],
[7,7,"b1149a5c8e1e915b8a4c532342122cb6e83bde81d73c101736ef3b9e8d5f5817","876c58dc15507c697c9a6bfc5e74e9ce4aa22a930db4193d4970b18ac0ef00e5","594e9ef1f1ec226e787b6e1fa44b72b6b0c59ea85ed8dbaa295c9c8ea0eff518"]
];
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
// Initial independent native census uses actual retained source geometry and
// operator records. Counts are separation diagnostics, never an ink/paint proof.
function census(section,raw,list,annotationCount,ordinals){
 const owners=nativeItemOwnershipForPage(section)?.rows,box=section.view.viewBox,clips=exactNonpaintingPageClips(list,box,OPS);
 if(!owners||!clips)return ordinals.map(ordinal=>({ordinal,available:false}));
 const copy={fnArray:list.fnArray.slice(),argsArray:list.argsArray};for(const i of clips)copy.fnArray[i]=OPS.endPath;
 const selectedRaw=new Set(ordinals.flatMap(i=>owners[i]?.indices??[])),rasters=rasterBounds(list,OPS);
 return ordinals.map(ordinal=>{
  const q=reviewedLogicalRoleGeometryCensus({section,raw,list,OPS,memberOrdinals:[ordinal],annotationCount});
  if(!q||!owners[ordinal])return {ordinal,available:false};
  const protectedRecords=atomicSourceProtectedGeometry(raw,new Set(owners[ordinal].indices),copy,box,OPS,{records:true});
  if(!protectedRecords)return {ordinal,available:false};
  const classes={selectedNative:0,otherNative:0,vector:0,raster:0};
  for(const v of protectedRecords)if(q.scopes.some(x=>overlap(x,v.scope))){
   if(v.kind==='native')classes[selectedRaw.has(v.index)?'selectedNative':'otherNative']++;
   else if(v.kind==='vector')classes.vector++;
  }
  for(const b of rasters)if(q.scopes.some(x=>overlap(x,b)))classes.raster++;
  return {ordinal,available:true,conflictingLines:q.conflicts.length,classes};
 });
}
export function closedTelDirectSelection(page,multi,save,heldFive=false,page5Only=false,page1Only=false){
 if(!(page1Only===false||page1Only===true&&page5Only===false&&heldFive===false&&multi===true&&page===null&&save===false)||!(page5Only===false||page5Only===true&&heldFive===false&&multi===true&&page===null&&save===false)||!(heldFive===false||heldFive===true&&multi===true&&page===null)||!(multi===false||multi===true&&page===null)||!(save===false||save===true&&(page===2||multi===true&&page===null))||!(page===null||page===2))throw Error('closed TEL direct selection');
 return multi?(page1Only?[1]:page5Only?[5]:heldFive?[2,6,3,5,7]:[2,4,6,3,5,7]):page===2?[2]:null;
}
export async function probeCurrentReviewedDamagedMainSourceInput({manifest,source,hashBytes,getDocument,OPS,VerbosityLevel,createCanvas,assert,directPreviewPage=null,directMultiPreview=false,directSavePage2=false,directHeldFive=false,directPage5Only=false,directPage1Only=false,onStage=()=>{}}={}){
 onStage('source-identity');const directPages=closedTelDirectSelection(directPreviewPage,directMultiPreview,directSavePage2,directHeldFive,directPage5Only,directPage1Only);
 assert.equal(await hashBytes(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const meta=JSON.parse(new TextDecoder().decode(manifest)).rows.find(r=>r.id==='tel-oxs-appnote'),edition=await hashBytes(source);
 assert.equal(edition,meta.sha256);assert.equal(source.length,meta.bytes);
 const sections=[],candidates=new Map(),initial=new Map(),base={disableFontFace:false,useSystemFonts:directPages!==null,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS},task=getDocument({...base,data:source.slice()});
 let opens=0,closes=0;
 const open=(data,extra={})=>{opens++;const t=getDocument({...base,...extra,data});return {promise:t.promise,destroy(){closes++;return t.destroy()}}};
 try{
  onStage('source-document-open');const pdf=await task.promise;assert.equal(pdf.numPages,7);
  for(let p=1;p<=pdf.numPages;p++){
   onStage('source-native-text');const pg=await pdf.getPage(p),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p,OPS});
   sections.push(section);
   if(directPages!==null&&!directPages.includes(p)){pg.cleanup();continue;}
   onStage('source-selected-operators');const list=await pg.getOperatorList();
   if(p===2){
    // Same actual source row and operators in browser-default font mode.
    // A real glyph path must not be inferred from this missing proof.
    const u=section.units[4];assert.equal(H(u.orig),selected.find(r=>r[0]===2&&r[1]===4)[2]);
    // The historical source-only Node negative is a diagnostic, not
    // a required failure of the real browser renderer. The direct path
    // still independently reproves the complete exact selected source.
    if(directPages===null)assert.equal(recoverNativeDamagedLigatureSource({section,unit:u,raw,list,OPS,resolveFont:id=>pg.commonObjs.get(id),resolvePath:(f,c)=>pg.commonObjs.get(f.loadedName+'_path_'+c)?.path}),null);
   }
   onStage('source-selected-capture');const c=captureSplitClipNativePage({section,items:raw.items,list,OPS});assert.ok(c);candidates.set(p,c);
   // The initial independent census is the old source-only diagnostic.
   // Direct Preview instead runs the *actual product* selected-source
   // transaction below, which independently reopens annotations, native
   // owner geometry, raw operators and current source. Do not duplicate
   // or substitute that required runtime proof with a second test census.
   if(directPages===null){
    onStage('source-selected-annotations');const ordinals=selected.filter(r=>r[0]===p).map(r=>r[1]),annotations=await pg.getAnnotations({intent:'any'});
    onStage('source-selected-owner-census');initial.set(p,{sourceViewport:[view.width,view.height],members:census(section,raw,list,annotations.length,ordinals)});
   }else initial.set(p,{sourceViewport:[view.width,view.height],diagnostic:'actual-product-source-transaction-required'});
   onStage('source-selected-cleanup');pg.cleanup();
  }
 }finally{await task.destroy();}
 onStage('source-document-context');const doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){throw Error('source-only fixture must not render');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
 const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}),terms=resolved.terms,rev=['actual source proof only'],documentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text));
 const pages=[];
 for(const p of directPages??[...candidates.keys()]){const candidate=candidates.get(p);
  if(directPages!==null&&!directPages.includes(p))continue;
  const section=sections[p-1],lines=section.units.map(u=>u.text),expected=selected.filter(r=>r[0]===p),ordinals=expected.map(r=>r[1]),adjacent=offset=>{const s=sections[p-1+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;},context={documentDigest:edition,sourcePage:p,nativePageLines:lines,nativeDocumentLines:documentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(documentLines),documentScope:scope};
  let pageStage='source-selected-split';const mark=s=>{pageStage=s;onStage(s);};try{
  mark('source-selected-split');assert.ok(bindSplitClipNativePage(candidate,doc,edition));
  const tokens=await prepareSplitClipNativeInputs({candidate,doc,section,edition,source,OPS,revision:rev,readRevision:()=>rev,current:()=>true,open}),byUnit=new Map();
  for(const t of tokens)for(const u of section.units)if(readSplitClipNativeInput(t,doc,p,u)){assert.ok(!byUnit.has(u));byUnit.set(u,t);}
  const body={label:section.label,lines:lines.slice(),result:lines.slice(),unresolved:lines.map((_,i)=>ordinals.includes(i))};
  const blocked=(u,s)=>Boolean(catalogConflict(s,catalogue)??scopedLexicalConflict(s,resolved));
  mark('source-selected-semantic');const restored=await restoreReconstructedReadingPage({doc,section,byUnit,owners:new Map(),terms,context,stored:body,current:()=>true,storedCurrent:()=>true,blocked,blockedIntact:async()=>null});
  const exact=restored.records.map(r=>[p,r.ordinal,H(section.units[r.ordinal].orig),r.sourceSHA,readSplitClipLogicalDraft(r.token,doc,p,section.units[r.ordinal])?.targetSHA]).sort((a,b)=>a[1]-b[1]);
  const report={page:p,ordinals,memberCensus:initial.get(p),actualMainIdentity:JSON.stringify(exact)===JSON.stringify(expected),proofStage:'semantic-main-reproof-held',holds:[]};
  pages.push(report);
  if(!report.actualMainIdentity)continue;
  mark('source-selected-main');const split=prepareNativeReviewedSplitBodyProjection({doc,body,records:restored.records,terms,current:()=>true,blocked}),view=prepareNativeMainBodyProjection({doc,body,records:[],current:()=>true,splitProjection:split});
  if(!view?.current()||!ordinals.every(i=>view.splitGroups.some(g=>g.members.length===1&&g.members[0].ordinal===i+1&&g.targetSHA===H(view.result[i])))){report.proofStage='main-projection-held';continue;}
  const onHold=(stage,ordinal,detail)=>report.holds.push({stage,...(Number.isSafeInteger(ordinal)?{ordinal}:{}),...(detail&&stage==='omission-line-unique-show'?{detail}:{})});
  let currentCalls=0,mutateCurrent=null;const hostCurrent=()=>{currentCalls++;mutateCurrent?.();return true;};
  mark('source-selected-intent');const intent=captureNativeReviewedDamagedPhysicalIntent({doc,body,view,ordinals,current:hostCurrent,onHold});report.proofStage='intent-held';if(!intent)continue;
  mark('source-selected-physical-source');const proof=await prepareNativeReviewedDamagedPhysicalSource({intent,source,open,OPS,current:hostCurrent,onHold});report.proofStage='native-source-held';if(!proof)continue;
  assert.deepEqual(proof.targets.map(t=>[t.ordinal,t.originalSourceSHA,t.logicalSourceSHA,t.targetSHA]),expected.map(r=>r.slice(1)));
  if(directPages?.includes(p))report.memberCensus={sourceViewport:initial.get(p).sourceViewport,actualProductSourceCurrent:true,members:proof.targets.map(t=>({ordinal:t.ordinal,sourceScopeCount:t.scopes.length,protectedScopeCount:t.protectedSource.length,geometrySHA:t.geometrySHA}))};
  mark('source-selected-omission');let omission=await prepareReviewedLogicalRolePageOmission({source,sourceSha:edition,pageNumber:p,ordinals,open,OPS,current:hostCurrent,reviewedDamagedSource:proof,reviewedDamagedIntent:intent,onHold});
  report.proofStage='native-omission-held';const omissionCurrent=!!omission&&await nativeReviewedDamagedPageOmissionCurrent(omission,source);
  if([2,4,6].includes(p))assert.ok(omissionCurrent,'browser-default current reviewed source omission must explicitly request glyph paths');
  // Actual current p3/5/7 original whole native/show transcript is equal
  // only after the three observed authored presentation glyphs are
  // expanded on the show side. Full source omission still requires the
  // unchanged exact raw-probe, numeric transcript and graph readback.
  const exactLigatureOperators=new Map([[3,8],[5,9],[7,5]]).get(p);
  if(exactLigatureOperators!==undefined){assert.ok(omissionCurrent,'exact authored ligature source must complete native omission');assert.equal(omission.binding.operators,exactLigatureOperators);}

  if(!omissionCurrent)continue;
  report.proofStage='native-omission-current';report.omissionOperators=omission.binding.operators;
  // The current reviewed complete labels keep their exact authored bold
  // prefix and plain body. Actual source style is not paint acceptance.
  mark('source-selected-style');report.styleSource=await classifyNativeLogicalRolePaintInputs(omission,source,open,OPS);
  if(p>=2)assert.deepEqual(report.styleSource,{eligible:ordinals,held:[]},'exact current reviewed source leading-label style must bind without dropping emphasis');report.omissionSourceOnly=omission.binding.sourceOnly===true&&omission.binding.paintAuthority===false;report.ownedShowEvidence=await readReviewedDamagedOmissionShowEvidence(omission,source);assert.ok(report.ownedShowEvidence?.length===ordinals.length);
  const callsBefore=currentCalls;assert.ok(await nativeReviewedDamagedPageOmissionCurrent(omission,source));assert.equal(currentCalls-callsBefore,2,'same exact host policy only once per pre/post current checkpoint');report.currentPolicyCalls=currentCalls-callsBefore;
  if(exactLigatureOperators!==undefined){assert.ok(report.ownedShowEvidence.every(r=>r.lines.every(l=>l.exactOwner===true&&l.ligatureExpansionUsed===true&&l.sourceOnly===true)));assert.equal(report.ownedShowEvidence.flatMap(r=>r.lines).reduce((n,l)=>n+l.operatorCount,0),exactLigatureOperators);}
  if(directPages?.includes(p)){
   let physicalProof=proof,expectedPhysical=expected;
   if(report.styleSource?.held?.length&&report.styleSource.eligible.length>0){
    const subset=deriveNativeReviewedDamagedPhysicalSubset({proof,intent,source,ordinals:report.styleSource.eligible});assert.ok(subset);
    mark('source-selected-style-subset-omission');omission=await prepareReviewedLogicalRolePageOmission({source,sourceSha:edition,pageNumber:p,ordinals:subset.intent.ordinals,open,OPS,current:hostCurrent,reviewedDamagedSource:subset.proof,reviewedDamagedIntent:subset.intent,onHold});
    if(!omission||!await nativeReviewedDamagedPageOmissionCurrent(omission,source))continue;
    physicalProof=subset.proof;expectedPhysical=expected.filter(r=>subset.intent.ordinals.includes(r[1]));report.retainedStyleOrdinals=subset.heldOrdinals;report.physicalSelectedOrdinals=subset.intent.ordinals;
   }
   mark('source-selected-direct-canvas');
   assert.equal(typeof createCanvas,'function');const {prepareReviewedDamagedLogicalRolePreview,readReviewedDamagedLogicalRolePreviewHost,verifyReviewedDamagedLogicalRoleVisiblePreview,proveReviewedDamagedDirectLayoutSave}=await import('../src/native-logical-role-physical-candidate.mjs'),{readReviewedVisiblePreviewPageAtScale}=await import('../src/pdf-native-display-replacement.mjs'),{mergeReviewedDamagedPreviewPixels,unionReviewedDamagedRegions,projectReviewedDamagedMergedRegions}=await import('../src/native-reviewed-damaged-host.mjs');
   const renderOpen=(b,extra={})=>open(b,{...extra,useSystemFonts:true}),scale=1200/792,at=performance.now(),stages=[],allowed=new Set(['source-style','target-fit','adaptive-role-flow-original','adaptive-role-flow-clean','adaptive-role-flow-plan','adaptive-role-flow-current','visible','preview-read-original','preview-read-clean','preview-read-combined-hidden','direct-canvas-glyphs','direct-canvas-independent-glyphs','direct-canvas-glyph-layer','direct-canvas-glyph-layer-current','direct-canvas-glyph-layer-background-held','direct-canvas-layer-background-held','direct-canvas-compositor-source-background-identity','direct-canvas-layer-authored-opaque-color-held','direct-canvas-layer-authored-white-edge-held','direct-canvas-compositor-scope-overlap-ink','direct-canvas-glyph-layer-input-held','direct-canvas-glyph-layer-tile-held','direct-canvas-glyph-layer-independent-alpha-held','direct-canvas-glyph-layer-current-held','direct-canvas-glyph-layer-create-held','direct-canvas-glyph-layer-write-held','direct-canvas-glyph-layer-output-held','direct-canvas-glyph-layer-reopen-held','direct-canvas-glyph-layer-page-shape-held','direct-canvas-glyph-layer-image-raw-held','direct-canvas-glyph-layer-terminal-held','direct-canvas-glyph-layer-render-held','direct-canvas-glyph-layer-tile-shape-held','direct-canvas-glyph-layer-tile-axis-held','direct-canvas-glyph-layer-tile-area-held','direct-canvas-glyph-layer-tile-aggregate-held','direct-canvas-glyph-layer-tile-geometry-held','direct-canvas-glyph-layer-tile-ink-held','direct-canvas-glyph-layer-tile-alpha-held','direct-canvas-pixel-proof','direct-canvas-current','direct-canvas-layer-compose-held','direct-canvas-layer-mask-white-held','direct-canvas-layer-mask-owner-held','direct-canvas-layer-color-repeat-held','direct-canvas-layer-authored-color-held','direct-canvas-compositor-authored-compositor-delta','direct-canvas-compositor-visible-carrier-delta','direct-canvas-compositor-exterior-delta','direct-canvas-compositor-protected-delta','direct-canvas-compositor-scope-geometry','direct-canvas-compositor-source-ink-mixture','direct-canvas-compositor-target-clean-nonwhite','direct-canvas-compositor-target-original-nonwhite','direct-canvas-compositor-source-dark-count','direct-canvas-compositor-target-dark-count','direct-canvas-compositor-authored-mask-coverage','visible-fit-floor','visible-ink-boundary','visible-ink-density','visible-damaged-row-held','visible-damaged-bold-proof-held','visible-damaged-punctuation-held','visible-damaged-current-held','visible-damaged-segment-held','visible-damaged-painter-exception']);
   const token=await prepareReviewedDamagedLogicalRolePreview({source,omission,open:renderOpen,OPS,createCanvas,displayScale:scale,onStage:s=>{if(allowed.has(s))stages.push({stage:s,elapsedMs:Math.round(performance.now()-at)});}});
   report.directPreview={status:'held',elapsedMs:Math.round(performance.now()-at),stages,sourceOnly:false,physicalAcceptance:'held',saveVerified:false,wholeDocumentSemanticAcceptance:false};
   if(!token)continue;
   const host=readReviewedDamagedLogicalRolePreviewHost(token,source),frame=host?.readFrame?.();if(!host||!frame||host.binding.directCanvas!==true||!host.current()||host.read()!==null)continue;
   const original=await readReviewedVisiblePreviewPageAtScale(b=>renderOpen(b,{disableFontFace:false,fontExtraProperties:true}),source,p,createCanvas,undefined,scale);
   if(!original||!host.current()||original.renders.length!==1||!original.renders[0].viewportTransform||JSON.stringify(original.renders[0].viewportTransform)!==JSON.stringify(frame.transform))continue;
   const o=original.renders[0],raw=new Uint8Array(o.pixels.buffer,o.pixels.byteOffset,o.pixels.byteLength),before=createCanvas(frame.w,frame.h),after=createCanvas(frame.w,frame.h);
   try{
    for(const [c,bytes] of [[before,raw],[after,frame.pixels]]){const g=c.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true}),d=g.createImageData(frame.w,frame.h);d.data.set(bytes);g.putImageData(d,0,0);}
    if(!await verifyReviewedDamagedLogicalRoleVisiblePreview({token,source,before,after})||!host.current())continue;
    const project=q=>{const pts=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(x=>o.point(...x));return [Math.floor(Math.min(...pts.map(x=>x[0]))),Math.floor(Math.min(...pts.map(x=>x[1]))),Math.ceil(Math.max(...pts.map(x=>x[0]))),Math.ceil(Math.max(...pts.map(x=>x[1])))];};
    const protectedSource=physicalProof.targets[0].protectedSource.filter(q=>physicalProof.targets.every(t=>t.protectedSource.some(x=>JSON.stringify(x)===JSON.stringify(q))));
    const boxes=protectedSource.map(project).map(q=>[Math.max(0,q[0]),Math.max(0,q[1]),Math.min(frame.w,q[2]),Math.min(frame.h,q[3])]).filter(q=>q[0]<q[2]&&q[1]<q[3]),merged=mergeReviewedDamagedPreviewPixels(raw,raw.slice(),frame.pixels,frame.w,frame.h,boxes);if(!merged||!host.current())continue;
    const groups=host.groups.map(g=>({ordinal:g.ordinal,sourceSHA:H(section.units[g.ordinal].orig),targetSHA:g.targetSHA,rects:g.sourceScopes&&g.targetScopes?unionReviewedDamagedRegions([...g.sourceScopes,...g.targetScopes].map(project)):host.rows.filter(r=>r.ordinal===g.ordinal).map(r=>project(r.scope))}));
    const ownerProof=await projectReviewedDamagedMergedRegions({original:raw,base:raw.slice(),merged:merged.merged,width:frame.w,height:frame.h,groups,changed:merged.changed});
    if(!ownerProof||!host.current()||ownerProof.length!==expectedPhysical.length||!ownerProof.every((g,i)=>g.ordinal===expectedPhysical[i][1]&&g.sourceSHA===expectedPhysical[i][2]&&g.targetSHA===expectedPhysical[i][4]&&g.changedPixels>0))continue;
    report.directPreview={...report.directPreview,status:'current-selected-owners',elapsedMs:Math.round(performance.now()-at),width:frame.w,height:frame.h,sourceFrameSHA:await hashBytes(raw),targetFrameSHA:await hashBytes(frame.pixels),layoutSHA:host.binding.layoutSHA,changedPixels:merged.changed,owners:ownerProof.map(g=>({ordinal:g.ordinal,sourceSHA:g.sourceSHA,targetSHA:g.targetSHA,beforeRegionSha:g.beforeRegionSha,afterRegionSha:g.afterRegionSha,changedPixels:g.changedPixels})),physicalAcceptance:'verified-selected-owners',saveVerified:false,wholeDocumentSemanticAcceptance:false};
    if(directSavePage2===true&&p===2){
     const saveAt=performance.now(),saveStages=[],saveAllowed=new Set(['direct-save-layout','direct-save-layout-held','direct-save-graph','direct-save-graph-held','direct-save-authored','direct-save-authored-held','direct-save-reopen','direct-save-native-readback','direct-save-pixel','direct-save-current']);
     const exactLayout=host.binding.layoutSHA==='fb23fa27dc0d647118a5609f57ff928492fb217c36de34c2d296cf37ed84e100',proof=exactLayout?await proveReviewedDamagedDirectLayoutSave({token,source,open:renderOpen,createCanvas,onStage:s=>{if(saveAllowed.has(s))saveStages.push({stage:s,elapsedMs:Math.round(performance.now()-saveAt)});}}):null;
     report.directSave={status:proof?.saveVerified===true?'same-layout-selected-owners':'held',exactLayout,elapsedMs:Math.round(performance.now()-saveAt),stages:saveStages,proof:proof??null,saveVerified:proof?.saveVerified===true,wholeDocumentSemanticAcceptance:false};
    }
   }finally{before.width=before.height=after.width=after.height=1;}
  }
  if(p===7&&directPages===null){
   const originalByte=omission.bytes[0],at=currentCalls;
   mutateCurrent=()=>{if(currentCalls-at===2)omission.bytes[0]^=1;};
   assert.equal(await nativeReviewedDamagedPageOmissionCurrent(omission,source),false);assert.equal(currentCalls-at,2);assert.notEqual(omission.bytes[0],originalByte);
   mutateCurrent=null;omission.bytes[0]=originalByte;assert.equal(await nativeReviewedDamagedPageOmissionCurrent(omission,source),false);report.terminalMutationHeld=true;
  }
  }catch(error){if(directMultiPreview!==true)throw error;const observed=pages.find(q=>q.page===p);if(observed){observed.firstRefusal=pageStage;observed.sourceProofException=true;}else pages.push({page:p,ordinals,actualMainIdentity:false,firstRefusal:pageStage,sourceProofException:true});}
 }
 assert.equal(opens,closes);assert.equal(pages.length,directPages===null?7:directPages.length);
 const result={sourceSHA:edition,expected:directPages===null?16:selected.filter(r=>directPages.includes(r[0])).length,identityMatched:pages.filter(p=>p.actualMainIdentity).reduce((n,p)=>n+p.ordinals.length,0),pages,opens,closes,sourceOnly:directPages===null,paintAuthority:false,physicalAcceptance:'held',providerCalls:0};
 return directPages===null?result:directMultiPreview===true?{...result,selectedPages:directPages,selectedPage2SaveVerified:pages.find(p=>p.page===2)?.directSave?.saveVerified===true,physicalAcceptance:pages.every(p=>!p.sourceProofException&&p.directPreview?.physicalAcceptance==='verified-selected-owners'&&p.directPreview?.owners?.length===p.ordinals.length)?'verified-selected-owners':'held',saveVerified:false,wholeDocumentSemanticAcceptance:false}:{...result,page:2,physicalAcceptance:pages[0].directPreview?.physicalAcceptance??'held',saveVerified:pages[0].directSave?.saveVerified===true,wholeDocumentSemanticAcceptance:false};
}

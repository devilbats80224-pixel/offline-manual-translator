// One bounded fresh source-only PDF realm for structural candidates.
// Neither the active renderer nor the original native source rows are changed.
import {prepareExactRecoveredRetainedBodyReading,prepareExactRecoveredRetainedGroupReading} from './exact-recovered-retained-body-reading.mjs';
import {splitClipNativeCandidate,splitClipNativeSource} from './native-split-clip-source.mjs';
import {repeatedNativeGlyphCandidate,repeatedNativeGlyphLogicalSource} from './native-repeated-glyph-logical-source.mjs';
import {recoverNativeDamagedLigatureSource,possibleDamagedLigatureGlyph} from './native-damaged-ligature-source.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {nativeSourceGraph} from './source-graphic-inventory.mjs';
import {nativeAssociationGraphOwn,captureDocumentSourceContext,captureImageCoverageContext,pageSourceContextCurrent,ownPageSourceContextCurrent,screenReading} from './upload-coverage.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {bindNativeRecoveredTranslationAuthority} from './native-recovered-translation-authority.mjs';
import {createOptionalPdfArtworkWait} from './pdf-optional-artwork.mjs';
import {parseGlossary,renderText} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {admitsDomainSentence,guardDomainSenseDraft} from './domain-candidate-admission.mjs';
import {recoveredMaintenanceReading} from './recovered-maintenance-reading.mjs';
import {reviewedReconstructedSingle,hasReviewedMergedOwnerVariant,reviewedReconstructedGroup,currentReviewedReconstructedCatalogue,reviewedReconstructedSingleTargetCompatible} from './reviewed-reconstructed-reading.mjs';
import {completeParagraphParts,screenClosedSourceOnlyDraft,screenRecoveredStructuredSourceOnlyDraft,compatibleReviewedParagraphTerms} from './source-semantic-group.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {maintenanceContext} from './translation-quality.mjs';
import technicalPhrases from './public-technical-phrase-pack.json' with {type:'json'};
import {contextualPageDigest} from './private-contextual-reviewed-batch.mjs';
import {captureScopedLexicalResultCurrent,resolveScopedLexicalTerms} from './scoped-lexical-resolution.mjs';
import {deriveConsumableTerms} from './document-consumables.mjs';
import {applyCatalogFacts} from './public-catalog.mjs';
import {reviewedCorpusTerms} from './verified-corpus-terms.mjs';
import {verifiedPublicSource} from './verified-public-query.mjs';
import {comparisonCaptionPair,createComparisonCaptionCurrent} from './native-comparison-caption-source.mjs';
const candidates=new WeakMap(),draftInputs=new WeakMap(),boundDamagedPages=new WeakMap(),boundRotatedPages=new WeakMap();
const graph=s=>JSON.stringify(nativeSourceGraph(s));
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const canonicalGraph=s=>{
 const fonts=new Map();
 return JSON.stringify(nativeSourceGraph(s),(k,v)=>{
  // PDF.js document-local font aliases may vary across fresh realms. Keep
  // exact occurrence equivalence/order, not the arbitrary document ID.
  if(k==='fontName'&&typeof v==='string'){
   if(!fonts.has(v))fonts.set(v,fonts.size);return fonts.get(v);
  }
  return v;
 });
};
const identicalCandidate=(a,b)=>!!a&&!!b&&a.source===b.source&&a.originalSource===b.originalSource&&a.geometry===b.geometry&&same(a.rawIndices,b.rawIndices)&&same(a.operators,b.operators)&&same(a.glyphChars,b.glyphChars);
const damagedLexical=s=>s.replace(/\s/gu,'').replace(/[\uFB00-\uFB06]/gu,c=>c.normalize('NFKC'));
const splits=u=>typeof u.orig==='string'&&u.orig.length>2&&u.orig.length<=240&&u.orig.length%2===0&&u.orig.slice(0,u.orig.length/2)===u.orig.slice(u.orig.length/2)&&u.boxes?.length===1;
const damaged=u=>typeof u.orig==='string'&&u.orig.length<=4096&&u.orig.includes('\ufffd')&&u.text===u.orig;
export function mayHaveSplitClipNativeRows(section){
 return Array.isArray(section?.units)&&(section.view?.rotation===90&&section.units.some(splits)||section.view?.rotation===0&&section.units.some(damaged));
}
// A cheap structural selector only. Actual shape, constituent t/i/f evidence
// and full raw/native custody remain the independently reviewed helper.
function damagedStructure(section,unit,items,stream){
 const ordinal=section.units.indexOf(unit),owner=nativeItemOwnershipForPage(section)?.rows[ordinal];
 if(!owner||owner.sourceSHA!==boundedSourceSHA256(unit.orig)||owner.role!=='native-extraction-source-items-only'||!owner.indices.length||!stream)return null;
 const occurrences=[],glyphs=[],fontNames=[],fontRoles=[];let lastEnd=-1;
 for(const rawIndex of owner.indices){
  const item=items[rawIndex];if(typeof item?.str!=='string')return null;
  if(!item.str.includes('\ufffd'))continue;
  const needle=damagedLexical(item.str),hits=[];
  for(let j=stream.literal.indexOf(needle);j>=0;j=stream.literal.indexOf(needle,j+1)){if(stream.seq.slice(j,j+needle.length).every(x=>x.font===item.fontName))hits.push(j);if(hits.length>1)return null;}
  if(hits.length!==1||hits[0]<lastEnd)return null;lastEnd=hits[0]+needle.length;
  const selected=stream.seq.slice(hits[0],lastEnd).filter(x=>x.c==='\ufffd');
  if(selected.length!==(item.str.match(/\ufffd/gu)?.length??0)||selected.some(x=>!possibleDamagedLigatureGlyph(x.g)))return null;
  for(const x of selected){occurrences.push([rawIndex,x.n]);glyphs.push([x.g.fontChar,x.g.width]);if(!fontNames.includes(x.font))fontNames.push(x.font);fontRoles.push(fontNames.indexOf(x.font));}
 }
 if(!occurrences.length||occurrences.length!==(unit.orig.match(/\ufffd/gu)?.length??0))return null;
 return Object.freeze({ownerSHA:owner.sourceSHA,geometrySHA:owner.geometrySHA,indices:Object.freeze(owner.indices.slice()),occurrences:Object.freeze(occurrences.map(Object.freeze)),glyphs:Object.freeze(glyphs.map(Object.freeze)),fontNames:Object.freeze(fontNames),fontRoles:Object.freeze(fontRoles)});
}
const damagedSame=(a,b)=>{if(!a||!b)return false;const {fontNames:fa,...aa}=a,{fontNames:fb,...bb}=b;return fa.length===fb.length&&JSON.stringify(aa)===JSON.stringify(bb);};
function damagedStream(list,OPS){
 try{const snap=adjacentOperatorSnapshot(list);if(!snap)return null;const seq=[],needed=new Map();let font=null,stack=[];
 for(const [n,op] of snap.list.fnArray.entries()){const a=snap.list.argsArray[n];
  if(op===OPS.save)stack.push(font);else if(op===OPS.restore){if(!stack.length)return null;font=stack.pop();}
  else if(op===OPS.setFont){if(!Array.isArray(a)||typeof a[0]!=='string'||!Number.isFinite(a[1])||a[1]<=0)return null;font=a[0];}
  else if([OPS.paintFormXObjectBegin,OPS.paintFormXObjectEnd,OPS.beginGroup,OPS.endGroup].includes(op))return null;
  else if(op===OPS.showText){if(!font||!Array.isArray(a?.[0]))return null;for(const g of a[0]){if(typeof g==='number')continue;if(typeof g?.unicode!=='string')return null;
   for(const c of damagedLexical(g.unicode)){if(seq.length>=30000)return null;seq.push({c,g,font,n});}
   if(['t','i','f','\ufffd'].includes(g.unicode)){if(!needed.has(font))needed.set(font,new Set());needed.get(font).add(g.fontChar);}
  }}
 }
 const literal=seq.map(x=>x.c).join('');if(stack.length||literal.length!==seq.length)return null;return {seq,literal,needed};}catch{return null;}
}
export function captureSplitClipNativePage({section,items,list,OPS}={}){
 try{
  if(!mayHaveSplitClipNativeRows(section)||!nativeAssociationGraphOwn({fileDigest:'source',sections:[section]})||!Array.isArray(items)||items.length>1500)return null;
  const stream=section.view.rotation===0?damagedStream(list,OPS):null;
  const selected=section.units.flatMap((unit,ordinal)=>{
   if(section.view.rotation===0){const c=damaged(unit)?damagedStructure(section,unit,items,stream):null;return c?[Object.freeze({ordinal,unit,c,kind:'damaged-ligature'})]:[];}
   if(typeof unit.orig!=='string'||unit.orig.length%2||unit.orig.slice(0,unit.orig.length/2)!==unit.orig.slice(unit.orig.length/2))return [];
   const input={unit,items,list,OPS,rotation:section.view.rotation};
   const repeated=['overprint','multi-clip'].map(kind=>repeatedNativeGlyphCandidate({...input,kind})).filter(Boolean);
   if(repeated.length===1)return [Object.freeze({ordinal,unit,c:repeated[0],kind:repeated[0].kind})];
   if(repeated.length)return [];
   const c=splitClipNativeCandidate(input);return c?[Object.freeze({ordinal,unit,c,kind:'split-clip'})]:[];
  });
  if(!selected.length||selected.length>(section.view.rotation===0?32:8))return null;
  const token=Object.freeze({});candidates.set(token,{section,selected:Object.freeze(selected),units:section.units.slice(),graph:graph(section),canonical:canonicalGraph(section)});return token;
 }catch{return null;}
}
export function bindSplitClipNativePage(token,doc,edition){
 const r=candidates.get(token);
 if(!r||r.doc||!/^[a-f0-9]{64}$/u.test(edition??'')||doc?.sections?.[r.section.p-1]!==r.section)return false;
 r.doc=doc;r.edition=edition;
 if(r.selected.every(x=>x.kind!=='damaged-ligature')){let pages=boundRotatedPages.get(doc);if(!pages){pages=new Map();boundRotatedPages.set(doc,pages);}pages.set(r.section.p,{token,valid:true});}
 if(r.selected.some(x=>x.kind==='damaged-ligature')){let pages=boundDamagedPages.get(doc);if(!pages){pages=new Map();boundDamagedPages.set(doc,pages);}pages.set(r.section.p,{token,valid:true});}
 return true;
}
export function splitClipCandidateUnits(token,doc,section){
 try{const r=candidates.get(token);return r&&r.doc===doc&&r.edition===doc.fileDigest&&r.section===section&&same(r.units,section.units)&&r.graph===graph(section)?r.selected.map(x=>x.unit):[];}catch{return [];}
}
// Structural current damaged owner only; no glyph recovery, translation,
// layout, approval or native Save authority. Observed drift is terminal.
export function currentNativeDamagedClipCandidate(doc,section,unit){
 const binding=boundDamagedPages.get(doc)?.get(section?.p),r=binding&&candidates.get(binding.token);
 if(!r||!binding.valid)return false;
 try{binding.valid=r.doc===doc&&r.section===section&&doc.sections?.[section.p-1]===section&&r.edition===doc.fileDigest&&same(r.units,section.units)&&r.graph===graph(section);
  return binding.valid&&r.selected.some(q=>q.kind==='damaged-ligature'&&q.unit===unit&&section.units[q.ordinal]===unit);
 }catch{return binding.valid=false;}
}
// No authority from a copied candidate, source bytes, font callback or JSON
// token alone. The actual method owning immutable bytes supplies the loader.
// Reading-only structural membership for known rotated repeated source.
export function currentNativeRotatedClipCandidate(doc,section,unit){
 const binding=boundRotatedPages.get(doc)?.get(section?.p),r=binding&&candidates.get(binding.token);
 if(!r||!binding.valid)return false;
 try{binding.valid=r.doc===doc&&r.section===section&&section.view?.rotation===90&&doc.sections?.[section.p-1]===section&&r.edition===doc.fileDigest&&same(r.units,section.units)&&r.graph===graph(section);
 return binding.valid&&r.selected.some(q=>q.kind!=='damaged-ligature'&&q.unit===unit&&section.units[q.ordinal]===unit);
 }catch{return binding.valid=false;}
}
export async function prepareSplitClipNativeInputs({candidate,doc,section,edition,source,OPS,open,revision,readRevision,current=()=>false,signal}={}){
 const r=candidates.get(candidate);
 if(!r||r.doc!==doc||r.edition!==edition||r.section!==section||doc?.fileDigest!==edition||!/^[a-f0-9]{64}$/u.test(edition??'')||!(source instanceof Uint8Array)||!source.length||source.length>60*1024*1024||
   typeof open!=='function'||typeof readRevision!=='function'||signal?.aborted)return [];
 const page=section.p,whole=captureDocumentSourceContext(doc),context=captureImageCoverageContext(doc,page,revision,whole);
 let active=true,graphBound=false;
 const live=()=>{
  if(!active)return false;
  try{active=!signal?.aborted&&current()&&doc.fileDigest===edition&&doc.sections[page-1]===section&&same(r.units,section.units)&&
    ownPageSourceContextCurrent(context,doc,page,readRevision())&&(graphBound||graph(section)===r.graph);if(active)graphBound=true;}catch{active=false;}
  return active;
 };
 if(!live())return [];
 let task,pg,timer,abort;
 const controller=new AbortController();
 let stop;
 const stopped=new Promise(resolve=>{stop=resolve;});
 const cancel=()=>{controller.abort();stop(null);};
 const wait=async promise=>{
  const value=await Promise.race([Promise.resolve(promise),stopped]);
  if(value===null||controller.signal.aborted||!live())throw Error('source proof expired');return value;
 };
 let prepared=[];
 try{
  timer=setTimeout(cancel,12000);abort=cancel;signal?.addEventListener('abort',abort,{once:true});
  const bytes=source.slice(),hash=await wait(crypto.subtle.digest('SHA-256',bytes));
  if(Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')!==edition||!live())return [];
  // The original active renderer options are not affected by this one fresh
  // document. Its pages are never rendered, and its font paths never persist.
  task=open(bytes,{disableFontFace:true,useSystemFonts:false,isEvalSupported:false,...(r.selected.some(x=>x.kind==='damaged-ligature')?{fontExtraProperties:true}:{})});
  const pdf=await wait(task.promise);if(pdf.numPages!==doc.sections.length)return [];
  pg=await wait(pdf.getPage(page));if(pg.rotate!==section.view.rotation)return [];
  const raw=await wait(pg.getTextContent()),list=await wait(pg.getOperatorList());
  const isolated=await wait(extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS}));
  if(!isolated?.section||canonicalGraph(isolated.section)!==r.canonical)return [];
  const artwork=createOptionalPdfArtworkWait({signal:controller.signal,shouldStop:()=>!live()}),fonts=new Map(),paths=new Map();
  const ligatureStream=pg.rotate===0?damagedStream(list,OPS):null;
  if(ligatureStream){
   const neededFonts=new Set(r.selected.flatMap(({ordinal,kind})=>kind==='damaged-ligature'?damagedStructure(isolated.section,isolated.section.units[ordinal],raw.items,ligatureStream)?.fontNames??[]:[]));
   // Exact same-font constituent paths only, using the one isolated
   // original worker. Keep typed arrays for the reviewed glyph-shape helper.
   for(const [id,chars] of ligatureStream.needed){
    if(!neededFonts.has(id))continue;
    if(chars.size>128||fonts.size>=32)throw Error('source font proof budget');
    const font=await wait(artwork.read(pg.commonObjs,id));fonts.set(id,font);
    if(font.loadedName!==id||font.disableFontFace!==true)continue;
    const glyphs=new Map();paths.set(font,glyphs);
    for(const ch of chars){
     if(typeof ch!=='string'||ch.length>8)throw Error('source glyph identity');
     const obj=await wait(artwork.read(pg.commonObjs,font.loadedName+'_path_'+ch));
     if(!obj?.path||obj.path.length>4096||!ArrayBuffer.isView(obj.path))throw Error('source glyph path');
     glyphs.set(ch,obj.path.slice());
    }
   }
  }
  for(const {ordinal,unit,c,kind} of r.selected){
   const isolatedUnit=isolated.section.units[ordinal],input={unit:isolatedUnit,items:raw.items,list,OPS,rotation:pg.rotate};
   if(kind==='damaged-ligature'){
    const candidate=damagedStructure(isolated.section,isolatedUnit,raw.items,ligatureStream);
    if(!damagedSame(candidate,c)||!live())continue;
    const proof=recoverNativeDamagedLigatureSource({section:isolated.section,unit:isolatedUnit,raw,list,OPS,resolveFont:id=>fonts.get(id),resolvePath:(f,ch)=>paths.get(f)?.get(ch)});
    if(!proof||proof.previousSourceSHA!==c.ownerSHA||proof.sourceGeometrySHA!==c.geometrySHA||JSON.stringify(proof.occurrences.map(x=>[x.rawIndex,x.operator]))!==JSON.stringify(c.occurrences)||!live())continue;
    prepared.push({ordinal,unit,source:proof.source,sourceSHA:proof.sourceSHA,originalSourceSHA:proof.previousSourceSHA,operators:Object.freeze([...new Set(proof.occurrences.map(x=>x.operator))]),rawIndices:Object.freeze([...new Set(proof.occurrences.map(x=>x.rawIndex))]),kind});
    continue;
   }
   if(kind==='overprint'||kind==='multi-clip'){
    const fresh=repeatedNativeGlyphCandidate({...input,kind});
    if(!identicalCandidate(c,fresh)||c.glyphGraph!==fresh.glyphGraph||!live())continue;
    let font=fonts.get(fresh.fontName);
    if(!font){font=await wait(artwork.read(pg.commonObjs,fresh.fontName));fonts.set(fresh.fontName,font);}
    if(!font||font.loadedName!==fresh.fontName||font.disableFontFace!==true)continue;
    const glyphs=new Map();
    for(const ch of fresh.glyphChars){
     const path=await wait(artwork.read(pg.commonObjs,font.loadedName+'_path_'+ch));
     if(!path?.path||!ArrayBuffer.isView(path.path)||path.path.length>8192){glyphs.clear();break;}
     glyphs.set(ch,path.path.slice());
    }
    if(glyphs.size!==fresh.glyphChars.length||!live())continue;
    const proof=repeatedNativeGlyphLogicalSource({...input,kind,resolveFont:id=>id===font.loadedName?font:null,resolvePath:(f,ch)=>f===font?glyphs.get(ch):null});
    if(!proof||proof.source!==c.source||proof.sourceSHA!==boundedSourceSHA256(c.source)||proof.previousSourceSHA!==boundedSourceSHA256(unit.orig)||!same(proof.operators,c.operators)||!same(proof.rawIndices,c.rawIndices)||!live())continue;
    prepared.push({ordinal,unit,source:proof.source,sourceSHA:proof.sourceSHA,originalSourceSHA:proof.previousSourceSHA,operators:proof.operators,rawIndices:proof.rawIndices,kind,sourceRole:'label-or-incomplete'});
    continue;
   }
   const fresh=splitClipNativeCandidate(input);if(!identicalCandidate(c,fresh))continue;
   let font=fonts.get(fresh.fontName);
   if(!font){font=await wait(artwork.read(pg.commonObjs,fresh.fontName));fonts.set(fresh.fontName,font);}
   if(!font||font.disableFontFace!==true||font.loadedName!==fresh.fontName)continue;
   let glyphs=paths.get(font);if(!glyphs){glyphs=new Map();paths.set(font,glyphs);}
   let complete=true;
   for(const ch of fresh.glyphChars){
    if(typeof ch!=='string'||ch.length>8){complete=false;break;}
    if(glyphs.has(ch))continue;
    const path=await wait(artwork.read(pg.commonObjs,font.loadedName+'_path_'+ch));
    if(!path?.path||path.path.length>8192){complete=false;break;}
    glyphs.set(ch,Object.freeze(Array.from(path.path)));
   }
   if(!complete||!live())continue;
   const accepted=splitClipNativeSource({...input,resolveFont:id=>id===font.loadedName?font:null,resolvePath:(f,ch)=>f===font?glyphs.get(ch):null});
   if(!accepted||accepted.source!==c.source||accepted.originalSource!==unit.orig||!same(accepted.operators,c.operators)||!same(accepted.rawIndices,c.rawIndices))continue;
   const sourceSHA=boundedSourceSHA256(accepted.source),originalSourceSHA=boundedSourceSHA256(unit.orig);
   if(!sourceSHA||!originalSourceSHA||sourceSHA===originalSourceSHA)continue;
   prepared.push({ordinal,unit,source:accepted.source,sourceSHA,originalSourceSHA,operators:accepted.operators,rawIndices:accepted.rawIndices,kind});
  }
 }catch{prepared=[];}
 finally{
  clearTimeout(timer);signal?.removeEventListener('abort',abort);
  try{pg?.cleanup();}catch{}
  try{await task?.destroy();}catch{prepared=[];}
 }
 if(!live())return [];
 return prepared.map(row=>{
  const token=Object.freeze({});draftInputs.set(token,{row,doc,page,live});return token;
 });
}
export function readSplitClipNativeInput(token,doc,page,unit){
 const r=draftInputs.get(token);
 if(!r||r.doc!==doc||r.page!==page||r.row.unit!==unit||!r.live())return null;
 return Object.freeze({...r.row,sourceOnly:true,paintAuthority:false,automaticStore:false,oldMemoryEligible:false});
}

// Manufacturer spelling is a verified printed literal, not a translated
// sentence or replacement art. Require exact live preceding native owner and
// current bundled/current term agreement; a bare acronym never qualifies.
export function readSplitClipPrintedManufacturer(token,doc,page,unit,terms){
 try{
  const proof=readSplitClipNativeInput(token,doc,page,unit);
  if(!proof||proof.kind!=='overprint'||proof.source!=='AMAT'||unit.orig!=='AMATAMAT'||!(terms instanceof Map)||
    parseGlossary(defaultTerms('fab')).get('amat')!=='AMAT'||terms.get('amat')!=='AMAT')return null;
  const section=doc.sections[page-1],owners=nativeItemOwnershipForPage(section)?.rows;
  // At most the immediately preceding two physical native rows (one
  // intervening row allowed), exactly one full manufacturer mention.
  const earlier=section.units.slice(Math.max(0,proof.ordinal-2),proof.ordinal);
  const matches=earlier.filter(prior=>{
   const owner=owners?.[section.units.indexOf(prior)];
   return typeof prior.orig==='string'&&prior.orig===prior.text&&/\bApplied\s+Materials\b/iu.test(prior.orig)&&
    owner?.role==='native-oriented-extraction-source-items-only'&&owner.sourceSHA===boundedSourceSHA256(prior.orig)&&owner.indices.length>0;
  });
  if(matches.length!==1)return null;
  if(!readSplitClipNativeInput(token,doc,page,unit))return null;
  return Object.freeze({source:proof.source,text:proof.source,sourceSHA:proof.sourceSHA,role:'verified-printed-manufacturer-literal',sourceOnly:true,paintAuthority:false,automaticStore:false,oldMemoryEligible:false});
 }catch{return null;}
}

// A physically duplicated original never acquires a replacement merely
// because its logical input was reconstructed. No legacy lookup or store key.
export function splitClipHeldPhysicalDraft(unit,token,doc,page){
 const reading=token?readSplitClipNativeInput(token,doc,page,unit):null;
 if(token&&!reading)return null;
 return Object.freeze({u:unit,a:Object.freeze({text:unit.text,caution:true,review:true,untranslated:true,issue:'native-split-clip-source-only',sourceOnlyCandidate:true,nativeSplitClip:true}),remembered:null,builtinText:null,autoHit:null,splitClipInput:token??null});
}

// One fresh logical reading can use the ordinary bounded draft renderer
// without ever making the damaged physical text a TM key. Short recovered
// fragments are not complete translation inputs; hold until grouped context
// is proved. Nothing here can create a verified/automatic/placement result.
const logicalDrafts=new WeakMap(),logicalAttemptOutcomes=new WeakMap();
export function readSplitClipLogicalIdentity(token,doc,page,unit){
 try{
  const proof=readSplitClipNativeInput(token,doc,page,unit);
  if(proof?.kind!=='damaged-ligature')return null;
  const owner=nativeItemOwnershipForPage(doc.sections[page-1])?.rows[proof.ordinal];
  if(!owner||owner.sourceSHA!==proof.originalSourceSHA||!proof.rawIndices.every(i=>owner.indices.includes(i)))return null;
  const ownerSHA=boundedSourceSHA256(JSON.stringify(['native-logical-attempt-v1',doc.fileDigest,page,proof.ordinal,owner.sourceSHA,owner.geometrySHA,owner.indices,owner.lineItemSHAs]));
  if(!ownerSHA||!readSplitClipNativeInput(token,doc,page,unit))return null;
  return Object.freeze({edition:doc.fileDigest,page,ordinal:proof.ordinal,ownerSHA,originalSourceSHA:proof.originalSourceSHA,logicalSourceSHA:proof.sourceSHA});
 }catch{return null;}
}
export function readSplitClipLogicalOutcome(token,doc,page,unit){
 try{
  const attempt=logicalAttemptOutcomes.get(token);
  if(!attempt?.state||!attempt.live())return null;
  const identity=readSplitClipLogicalIdentity(token,doc,page,unit);
  return identity?Object.freeze({...identity,state:attempt.state}):null;
 }catch{return null;}
}
// Only the exact reviewed fallback may use a false heuristic. Rebuild
// its original page, adjacent pages and first-two-page context from the
// independently bound document, never from a caller's asserted domain.
function exactReviewedReconstructedContext(doc,page,context){
 try{const sections=doc.sections,lines=sections[page-1].units.map(u=>u.text),documentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text));
  const adjacent=offset=>{const s=sections[page-1+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;};
  return context.documentDigest===doc.fileDigest&&context.sourcePage===page&&same(context.nativePageLines,lines)&&same(context.nativeDocumentLines,documentLines)&&
   JSON.stringify(context.nativeAdjacentPageLines)===JSON.stringify({prev:adjacent(-1),next:adjacent(1)})&&context.maintenanceContext===maintenanceContext(lines)&&context.documentMaintenanceContext===maintenanceContext(documentLines);
 }catch{return false;}
}
// A public technical pack may include an exact reviewed non-sentence label.
// Re-prove the paired native caption instead of converting arbitrary pack
// members to primary readings. The returned role is only the current logical
// reading; the normal independently scoped damaged renderer owns all paint.
function comparisonCaptionPin(doc,page,proof){
 const source=proof?.source,target=source==='Before'?'之前':source==='After'?'之後':null;
 if(!target||proof.kind!=='damaged-ligature')return null;
 const pins=technicalPhrases.filter(g=>g.edition===doc.fileDigest&&g.page===page&&g.pageCount===doc.sections.length&&g.rotation===0&&g.rows?.length===1);
 const candidates=pins.filter(g=>g.rows[0].index===proof.ordinal&&g.rows[0].sourceSHA===proof.originalSourceSHA&&g.rows[0].target===target&&g.rows[0].targetSHA===boundedSourceSHA256(target));
 return candidates.length===1?candidates[0]:null;
}
export function hasReviewedComparisonCaptionCandidate(token,doc,page,unit){
 try{return !!comparisonCaptionPin(doc,page,readSplitClipNativeInput(token,doc,page,unit));}catch{return false;}
}
async function prepareComparisonCaptionRelation(token,doc,page,unit,proof,{terms,context,current,companionCurrent}){
 try{
  const pin=comparisonCaptionPin(doc,page,proof),source=proof.source,target=pin?.rows[0].target;
  if(!pin||typeof companionCurrent!=='function'||!current()||!exactReviewedReconstructedContext(doc,page,context)||
    !reviewedReconstructedSingleTargetCompatible({edition:doc.fileDigest,page,ordinal:proof.ordinal,originalSourceSHA:proof.originalSourceSHA,source,targetSHA:pin.rows[0].targetSHA}))return null;
  const section=doc.sections[page-1],units=section.units,ordinal=proof.ordinal,before=source==='Before',mateOrdinal=ordinal+(before?1:-1),mate=units[mateOrdinal],mateText=before?'After':'Before';
  if(!mate||mate.orig!==mate.text||mate.text!==mateText||units[ordinal]!==unit||unit.orig!==unit.text||
    units.filter(u=>u.orig===unit.orig).length!==1||units.filter(u=>u.orig===mateText).length!==1||units.some(u=>u!==unit&&u.orig===source)||
    !comparisonCaptionPair({left:'Before',right:'After',leftBoxes:(before?unit:mate).boxes,rightBoxes:(before?mate:unit).boxes,source,target}))return null;
  const native=nativeItemOwnershipForPage(section),a=native?.rows?.[ordinal],b=native?.rows?.[mateOrdinal],hash=boundedSourceSHA256(mateText);
  if(!a||!b||a.role!=='native-extraction-source-items-only'||b.role!=='native-extraction-source-items-only'||a.sourceSHA!==proof.originalSourceSHA||b.sourceSHA!==hash||
    !a.indices?.length||!b.indices?.length||!proof.rawIndices?.length||!proof.rawIndices.every(i=>a.indices.includes(i))||a.indices.some(i=>b.indices.includes(i)))return null;
  const lexicalCurrent=captureScopedLexicalResultCurrent(terms);if(!lexicalCurrent?.())return null;
  const snapshotTerms=new Map(Map.prototype.entries.call(terms)),profile=detectDocumentProfile(doc.sections);
  if(!compatibleReviewedParagraphTerms(snapshotTerms,profile,source)||!compatibleReviewedParagraphTerms(snapshotTerms,profile,mateText)||!lexicalCurrent())return null;
  const roleGeometry=JSON.stringify([unit.boxes,mate.boxes,a.geometrySHA,b.geometrySHA,a.indices,b.indices]),termBytes=JSON.stringify([...Map.prototype.entries.call(terms)]),descriptor=Object.getOwnPropertyDescriptor(terms,'userKeys'),keys=descriptor?.value;
  const relevant=k=>typeof k!=='string'||!k.trim()||source.toLowerCase().includes(k.toLowerCase())||mateText.toLowerCase().includes(k.toLowerCase());
  const sealed=()=>{try{
   const d=Object.getOwnPropertyDescriptor(terms,'userKeys'),now=nativeItemOwnershipForPage(section);
   return doc.sections[page-1]===section&&section.units===units&&units[ordinal]===unit&&units[mateOrdinal]===mate&&
    unit.orig===unit.text&&mate.orig===mateText&&mate.text===mateText&&
    now?.rows?.[ordinal]?.role===a.role&&now?.rows?.[ordinal]?.sourceSHA===a.sourceSHA&&now?.rows?.[mateOrdinal]?.role===b.role&&now?.rows?.[mateOrdinal]?.sourceSHA===b.sourceSHA&&JSON.stringify([unit.boxes,mate.boxes,now.rows[ordinal].geometrySHA,now.rows[mateOrdinal].geometrySHA,now.rows[ordinal].indices,now.rows[mateOrdinal].indices])===roleGeometry&&
    Object.getPrototypeOf(terms)===Map.prototype&&JSON.stringify([...Map.prototype.entries.call(terms)])===termBytes&&!!d===!!descriptor&&(!d||Object.hasOwn(d,'value')&&d.value===keys)&&
    (keys===undefined||keys instanceof Set&&Object.getPrototypeOf(keys)===Set.prototype&&![...Set.prototype.values.call(keys)].some(relevant))&&
    exactReviewedReconstructedContext(doc,page,context)&&detectDocumentProfile(doc.sections)===profile&&lexicalCurrent();
  }catch{return false;}};
  const live=createComparisonCaptionCurrent(sealed,[current,()=>companionCurrent(mate),()=>readSplitClipNativeInput(token,doc,page,unit)?.sourceSHA===proof.sourceSHA]);
  if(!live()||await contextualPageDigest(section)!==pin.pageSHA||!live())return null;
  return Object.freeze({kind:'bundled-reviewed-comparison-caption',edition:doc.fileDigest,page,ordinal,sourceSHA:proof.sourceSHA,targetSHA:pin.rows[0].targetSHA,text:target,current:live,sourceOnly:true,paintAuthority:false,automaticStore:false});
 }catch{return null;}
}
// Exact reviewed retained readings may use the document's authenticated
// canonical terminology, not arbitrary new local or caller-selected terms.
function compatibleExactRecoveredTerms(doc,source,terms){
 try{
  const profile=detectDocumentProfile(doc.sections);
  if(compatibleReviewedParagraphTerms(terms,profile,source))return true;
  if(!verifiedPublicSource(doc.fileDigest))return false;
  const defaults=parseGlossary(defaultTerms(profile)),trusted=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),reviewed:reviewedCorpusTerms(doc.sections,doc.fileDigest),reviewedAuthoritative:true}).terms;
  const lower=source.toLowerCase(),relevant=k=>typeof k!=='string'||!k.trim()||lower.includes(k.toLowerCase());
  return [...new Set([...terms.keys(),...trusted.keys()])].every(k=>!relevant(k)||terms.get(k)===trusted.get(k));
 }catch{return false;}
}
// Exact current ordinary retained single-source reading may compete with a
// bundled multi/typed role, but only after the same full source/context and
// canonical lexical checks used by the logical translation consumer.
const ordinaryRetainedRoleReadings=new WeakMap();
export function prepareOrdinaryExactRecoveredRoleReading({token,doc,page,unit,terms,context,current,blocked}={}){
 try{
  const proof=readSplitClipNativeInput(token,doc,page,unit);
  if(proof?.kind!=='damaged-ligature'||typeof current!=='function'||typeof blocked!=='function'||!current()||!exactReviewedReconstructedContext(doc,page,context)||!compatibleExactRecoveredTerms(doc,proof.source,terms))return null;
  const read=prepareExactRecoveredRetainedBodyReading({token,doc,page,unit,terms,current,blocked});
  if(!read?.current())return null;
  ordinaryRetainedRoleReadings.set(read,{token,doc,page,unit,terms,context});return read;
 }catch{return null;}
}
export async function translateSplitClipLogicalInput(token,doc,page,unit,{terms,context,translate,current=()=>false,companionCurrent=()=>false,ordinaryRetainedReading=false,requiredRetainedReading=null}={}){
 try{
 const proof=readSplitClipNativeInput(token,doc,page,unit);
 if(!proof||proof.kind!=='damaged-ligature'||typeof translate!=='function'||!(terms instanceof Map)||Object.getPrototypeOf(terms)!==Map.prototype||['keys','get','entries','values',Symbol.iterator].some(k=>Object.hasOwn(terms,k))||!current())return null;
 if(logicalDrafts.has(token)){const prior=logicalDrafts.get(token);return prior.terms===terms&&prior.context===context&&prior.ordinaryRetainedReading===ordinaryRetainedReading&&prior.requiredRetainedReading===requiredRetainedReading&&prior.live()?prior.promise:null;}
 const source=proof.source;
 let diagnosticValid=true;
 const attempt={state:null,live:()=>{try{return diagnosticValid=diagnosticValid&&current()===true&&!!readSplitClipNativeInput(token,doc,page,unit);}catch{return diagnosticValid=false;}}};
 logicalAttemptOutcomes.set(token,attempt);
 // A damaged maintenance heading can hide the page/document keyword
 // heuristic. An existing independently reviewed exact reconstructed
 // relation is stronger than that heuristic, but only at its original
 // edition/page/owner and with current relevant glossary compatibility.
 const maintenance=context?.maintenanceContext||context?.documentMaintenanceContext;
 let relation=reviewedReconstructedSingle({edition:doc.fileDigest,page,ordinal:proof.ordinal,originalSourceSHA:proof.originalSourceSHA,source,terms});
 let catalogueReading=null,archiveReading=null;
 // Independently approved recovered source-owner catalogue is already
 // used by the ordinary physical compositor. The logical path must select
 // that same exact current reading before any older grammar or provider.
 // Complete original document/adjacent context and live lexical/owner
 // guards are mandatory; this still grants neither paint nor storage.
 if(requiredRetainedReading){
  const bound=ordinaryRetainedRoleReadings.get(requiredRetainedReading);
  if(ordinaryRetainedReading!==true||!bound||bound.token!==token||bound.doc!==doc||bound.page!==page||bound.unit!==unit||bound.terms!==terms||bound.context!==context||!requiredRetainedReading.current()||!exactReviewedReconstructedContext(doc,page,context)||!compatibleExactRecoveredTerms(doc,source,terms)){attempt.state='source-context-held';return null;}
  archiveReading=requiredRetainedReading;
  relation=Object.freeze({...archiveReading,kind:'bundled-reviewed-complete-reading',retainedArchive:true,retainedReadingOnly:true});
 }else if(exactReviewedReconstructedContext(doc,page,context)&&compatibleExactRecoveredTerms(doc,source,terms)){
  // A current exact original-source approval is language authority in both
  // ordinary and SOP modes. Historic retained-only candidates remain ordinary.
  archiveReading=prepareExactRecoveredRetainedBodyReading({token,doc,page,unit,terms,current,blocked:()=>false,currentOriginOnly:ordinaryRetainedReading!==true});
  if(archiveReading?.current()&&(archiveReading.sourceApprovedExactOrigin===true||relation?.targetSHA!==archiveReading.targetSHA))relation=Object.freeze({...archiveReading,kind:'bundled-reviewed-complete-reading',retainedArchive:true,retainedReadingOnly:true});
  else if(relation?.retainedArchive!==true)archiveReading=null;
 }
 if(!relation&&hasReviewedMergedOwnerVariant({edition:doc.fileDigest,page,ordinal:proof.ordinal,originalSourceSHA:proof.originalSourceSHA,source})){attempt.state='active-override-or-source-conflict-held';return null;}
 if(relation){
  if(!maintenance&&!exactReviewedReconstructedContext(doc,page,context)){attempt.state='source-context-held';return null;}
  if(relation.mergedOwnerVariant){
   if(!relation.current()||!exactReviewedReconstructedContext(doc,page,context)){attempt.state='source-context-held';return null;}
  }else if(relation.retainedArchive){
   if(!exactReviewedReconstructedContext(doc,page,context)){attempt.state='source-context-held';return null;}
   archiveReading??=prepareExactRecoveredRetainedBodyReading({token,doc,page,unit,terms,current,blocked:()=>false});
   if(!archiveReading?.current()||archiveReading.targetSHA!==relation.targetSHA||archiveReading.text!==relation.text||!(relation.retainedReadingOnly?compatibleExactRecoveredTerms(doc,source,terms):compatibleReviewedParagraphTerms(terms,detectDocumentProfile(doc.sections),source))){attempt.state='active-override-or-source-conflict-held';return null;}
  }else if(!compatibleReviewedParagraphTerms(terms,detectDocumentProfile(doc.sections),source)){
   if(!exactReviewedReconstructedContext(doc,page,context)){attempt.state='source-context-held';return null;}
   catalogueReading=currentReviewedReconstructedCatalogue(relation,{doc,source,terms,current:()=>current()===true&&!!readSplitClipNativeInput(token,doc,page,unit)});
   if(!catalogueReading){attempt.state='active-override-or-source-conflict-held';return null;}
   relation=catalogueReading;
  }
 }
 const comparisonRelation=!relation?await prepareComparisonCaptionRelation(token,doc,page,unit,proof,{terms,context,current,companionCurrent}):null;
 if(comparisonRelation)relation=comparisonRelation;
 const deterministic=archiveReading??comparisonRelation??(relation?.mergedOwnerVariant?relation:null)??(maintenance?recoveredMaintenanceReading(source):relation);
 if(source.includes('\ufffd')||!deterministic&&(source.length>550||(source.match(/[A-Za-z]{2,}/gu)?.length??0)<4||completeParagraphParts(source)?.length!==1)){attempt.state='source-not-admissible';return null;}
 const section=doc.sections[page-1],lines=section.units.map(u=>u.text);
 if(!same(context?.nativePageLines,lines)||context.documentDigest!==doc.fileDigest||context.sourcePage!==page||lines[proof.ordinal]!==unit.orig){attempt.state='source-context-held';return null;}
 const termStamp=JSON.stringify([...terms]),contextStamp=()=>JSON.stringify([context.nativePageLines,context.nativeAdjacentPageLines,context.nativeDocumentLines,context.maintenanceContext,context.documentMaintenanceContext,context.chamberScope,context.cassetteFeedContext,context.documentScope,context.documentDigest,context.sourcePage]),contextBytes=contextStamp(),logicalLines=lines.slice();logicalLines[proof.ordinal]=source;
 const logicalDocumentLines=Array.isArray(context.nativeDocumentLines)?context.nativeDocumentLines.slice():null;
 if(logicalDocumentLines&&page<=2){const offset=page===2?doc.sections[0].units.length:0;if(logicalDocumentLines[offset+proof.ordinal]!==unit.orig){attempt.state='source-context-held';return null;}logicalDocumentLines[offset+proof.ordinal]=source;}
 const logicalContext={maintenanceContext:context.maintenanceContext,documentMaintenanceContext:context.documentMaintenanceContext,chamberScope:context.chamberScope,
  cassetteFeedContext:context.cassetteFeedContext,documentScope:context.documentScope,documentDigest:doc.fileDigest,sourcePage:page,
  nativeAdjacentPageLines:context.nativeAdjacentPageLines,nativePageLines:Object.freeze(logicalLines),nativeDocumentLines:logicalDocumentLines?Object.freeze(logicalDocumentLines):null,
  allowSentenceRetry:false,allowInstructionRetry:false,verifiedFailedAnchorRetry:null,contextualRetry:null};
 let valid=true,requests=0,providerFailed=false,retryHeld=false;
 const live=()=>{if(!valid)return false;try{valid=(catalogueReading?catalogueReading.current():current()&&!!readSplitClipNativeInput(token,doc,page,unit))&&(!archiveReading||archiveReading.current())&&(!comparisonRelation||comparisonRelation.current())&&(!relation?.mergedOwnerVariant||relation.current())&&JSON.stringify([...terms])===termStamp&&contextStamp()===contextBytes;}catch{valid=false;}return valid;};
 bindNativeRecoveredTranslationAuthority(logicalContext,{edition:doc.fileDigest,page,role:'body',original:unit.orig,originalSHA:proof.originalSourceSHA,logical:source,logicalSHA:proof.sourceSHA,live});
 const record={live,terms,context,ordinaryRetainedReading,requiredRetainedReading,target:null,promise:null};logicalDrafts.set(token,record);
 // This is already a sticky exact source, terms and context guard.
 attempt.live=live;
 record.promise=(async()=>{
  try{
   if(!live())return null;
   const answer=deterministic?{text:relation?.text??deterministic.text,review:true,verifiedProcedure:false,untranslated:false}:await renderText(source,terms,async(text,reason)=>{
    if(!live())throw Error('logical source draft budget held');
    if(requests!==0){retryHeld=true;throw Error('logical source draft budget held');}
    requests++;let response;try{response=await translate(text,reason,logicalContext);}catch(e){providerFailed=true;throw e;}
    if(!live())throw Error('logical source changed');return response;
   },logicalContext);
   if(!live()||!answer||answer.untranslated||answer.issue||typeof answer.text!=='string'||!answer.text.trim()||
     answer.text===source||!/[\p{Script=Han}]/u.test(answer.text)||guardDomainSenseDraft(source,answer).issue||
     screenReading(source,answer.text,{maintenance:logicalContext.maintenanceContext,nativePageLines:logicalContext.nativePageLines}).state!=='reading-screen-clear'||
     !admitsDomainSentence(source,answer.text)||!(archiveReading?archiveReading.current()&&archiveReading.source===source&&answer.text===archiveReading.text&&archiveReading.targetSHA===boundedSourceSHA256(answer.text)&&(relation?.retainedReadingOnly===true||screenClosedSourceOnlyDraft(source,answer.text,{maintenance:logicalContext.maintenanceContext})):comparisonRelation?comparisonRelation.current()&&answer.text===comparisonRelation.text:relation?.mergedOwnerVariant?relation.current()&&answer.text===relation.text&&screenClosedSourceOnlyDraft(source,answer.text,{maintenance:logicalContext.maintenanceContext}):catalogueReading?catalogueReading.current()&&answer.text===catalogueReading.text:deterministic?screenRecoveredStructuredSourceOnlyDraft(source,answer.text,{maintenance:logicalContext.maintenanceContext}):screenClosedSourceOnlyDraft(source,answer.text,{maintenance:logicalContext.maintenanceContext}))){attempt.state=providerFailed?'provider-attempt-failed':retryHeld?'draft-retry-budget-held':requests?'draft-attempted-qa-reject':'provider-not-asked';return null;}
   const targetSHA=boundedSourceSHA256(answer.text);
   if(!targetSHA||!live())return null;
   attempt.state='screened';
   const reading={sourceSHA:proof.sourceSHA,targetSHA,text:answer.text,sourceOnly:true,review:true,semanticAccepted:false,paintAuthority:false,automaticStore:false,oldMemoryEligible:false};
   const reviewedRelation=relation?.targetSHA===targetSHA?relation:null;
   record.target=Object.freeze({...reading,...(reviewedRelation?{reviewedRelation}:{})});
   return record.target;
  }catch{if(live())attempt.state=providerFailed?'provider-attempt-failed':retryHeld?'draft-retry-budget-held':requests?'draft-attempt-error':'provider-not-asked';return null;}
 })();
 return record.promise;
 }catch{return null;}
}
export function readSplitClipLogicalDraft(token,doc,page,unit){
 // The private draft live fence already re-reads this exact original
 // input (including catalogue/companion callbacks), so a separate full
 // source graph read immediately before it is redundant.
 const input=draftInputs.get(token),r=logicalDrafts.get(token);
 return input?.doc===doc&&input.page===page&&input.row.unit===unit&&r?.target&&r.live()&&r.target.sourceSHA===input.row.sourceSHA?r.target:null;
}

// A corrected logical fragment may acquire only a *whole adjacent reading*
// capability from ordered original native owners and exact current glyph
// tokens. This is not an ordinary row target, TM key or physical paint plan.
const adjacentLogicalReadings=new WeakMap();
// Never invoke methods, accessors or iterators supplied by the caller.
function adjacentClaimsSnapshot(claims){
 if(!Array.isArray(claims)||Object.getPrototypeOf(claims)!==Array.prototype)return null;
 const length=Object.getOwnPropertyDescriptor(claims,'length')?.value;
 if(!Number.isSafeInteger(length)||length<1||length>32||Reflect.ownKeys(claims).length!==length+1)return null;
 const refs=[];
 for(let i=0;i<length;i++){
  const d=Object.getOwnPropertyDescriptor(claims,String(i));
  if(!d||!Object.hasOwn(d,'value'))return null;
  refs.push(d.value);
 }
 return refs;
}
const adjacentClaimsCurrent=(claims,refs)=>{
 const now=adjacentClaimsSnapshot(claims);
 return !!now&&now.length===refs.length&&refs.every((r,i)=>r===now[i]);
};
const overlapLogical=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
const logicalBoxOK=(b,v,selected=true)=>b&&[b.x,b.y,b.w,b.h].every(Number.isFinite)&&b.w>0&&b.h>0&&b.x>=0&&b.y>=0&&b.x+b.w<=v.width&&b.y+b.h<=v.height&&(!selected||b.noOverlay===false);
const logicalLeading=(a,b)=>Math.abs(a.x-b.x)<=Math.min(3,Math.min(a.h,b.h)*.3)&&Math.abs(a.h-b.h)<=Math.min(2,Math.min(a.h,b.h)*.2)&&a.y-b.y>=Math.max(a.h,b.h)&&a.y-b.y<=Math.max(a.h,b.h)*1.65;
const logicalFont=(b,end)=>{const rs=b.styleRuns;return Array.isArray(rs)&&rs.length?rs[end?rs.length-1:0]?.fontName:null;};
// A printed numbered heading can start at the section-number margin while
// its body continuation aligns with the original heading-label run. Admit
// that measured hanging indent only for an exact complete role grammar,
// not merely because text looks related. All ownership, leading, overlap
// and original geometry checks below remain independently required.
function structuredHangingLeading(a,lines,source,members){
 if(a.boxes.length!==1||lines.length<2||!recoveredMaintenanceReading(source))return false;
 const first=lines[0],right=lines[1],runs=first.styleRuns,body=logicalFont(first,true);
 if(!Array.isArray(runs)||runs.length<3||!/^\d{1,2}\.\d{1,2}$/u.test(runs[0]?.text??'')||!body||runs[1]?.fontName===body||
    typeof runs[1]?.text!=='string'||!runs.slice(1,-1).some(r=>typeof r.text==='string'&&r.text.trim().endsWith(':'))||
    !Number.isFinite(runs[1].x)||right.x-first.x<=0||right.x-first.x>3*right.h||Math.abs(right.x-runs[1].x)>.5||
    Math.abs(first.x-runs[0].x)>.5||!logicalLeading({...first,x:right.x},right))return false;
 // A separately printed final word can complete an explicit DI Water
 // material in a three-member exact grammar. The font change is permitted
 // only for that final one-word run at the same measured leading/indent;
 // do not infer an arbitrary fragment or physically overwrite emphasis.
 const materialTail=members?.length===3&&members[2].orig==='Water.'&&members[2].boxes.length===1&&
  /\bDI$/u.test(members[1].orig.trim())&&/\bDI Water\.$/u.test(source)&&lines.at(-1)===members[2].boxes[0]&&
  lines.at(-1).styleRuns?.length===1&&logicalFont(lines.at(-1),false)===runs[0].fontName;
 return lines.slice(1).every((q,i)=>Math.abs(q.x-right.x)<=Math.min(3,Math.min(q.h,right.h)*.3)&&
  (logicalFont(q,false)===body||materialTail&&q===lines.at(-1))&&(!i||logicalLeading(lines[i],q)));
}
function logicalAdjacentProjection(doc,page,first,claims,count=2){
 try{
  if(!nativeAssociationGraphOwn(doc)||!Number.isSafeInteger(page)||!Number.isSafeInteger(first)||first<0||![2,3].includes(count)||!Array.isArray(claims)||claims.length>32)return null;
  const s=doc.sections[page-1],v=s?.view,units=s?.units;if(s?.p!==page||v?.rotation!==0||!Array.isArray(units)||first+count>units.length||v.viewBox?.[0]!==0||v.viewBox?.[1]!==0)return null;
  const owners=nativeItemOwnershipForPage(s),members=units.slice(first,first+count),[a,b]=members,indices=[],logical=[],bindings=[];
  const map=new Map();
  for(const token of claims){const r=draftInputs.get(token);if(!r||r.doc!==doc||r.page!==page||map.has(r.row.unit)||!readSplitClipNativeInput(token,doc,page,r.row.unit))return null;map.set(r.row.unit,token);}
  let corrected=0;
  for(const [k,u] of members.entries()){
   const owner=owners?.rows[first+k];
   if(!owner||owner.role!=='native-extraction-source-items-only'||owner.sourceSHA!==boundedSourceSHA256(u.orig)||u.orig!==u.text||!Array.isArray(u.boxes)||!u.boxes.length||u.boxes.length>8||u.boxes.some(x=>!logicalBoxOK(x,v)))return null;
   if(owner.indices.some(n=>indices.length&&n<=indices.at(-1)))return null;
   indices.push(...owner.indices);
   let text=u.orig;
   if(text.includes('\ufffd')){
    const token=map.get(u),proof=readSplitClipNativeInput(token,doc,page,u);
    if(!proof||proof.kind!=='damaged-ligature'||proof.originalSourceSHA!==owner.sourceSHA||proof.rawIndices.some(n=>!owner.indices.includes(n))||proof.source.includes('\ufffd')||proof.sourceSHA!==boundedSourceSHA256(proof.source))return null;
    text=proof.source;corrected++;
   }
   logical.push(text);bindings.push([owner.sourceSHA,owner.geometrySHA,owner.indices,owner.lineItemSHAs,boundedSourceSHA256(text)]);
  }
  if(!corrected||logical.slice(0,-1).some((part,i)=>/[.!?;:]$/u.test(part.trim())||!(/^[a-z][a-zA-Z]/u.test(logical[i+1].trim()))&&!(count===3&&i===1&&/^[A-Za-z]+\.$/u.test(logical[i+1].trim()))))return null;
  const lines=members.flatMap(u=>u.boxes),firstBox=lines[0],left=a.boxes.at(-1),right=b.boxes[0];
  const source=logical.join(' ');
  if(count===3&&!recoveredMaintenanceReading(source))return null;
  if(!logicalFont(left,true)||logicalFont(left,true)!==logicalFont(right,false)||
    lines.some((q,i)=>Math.abs(q.x-firstBox.x)>Math.min(3,Math.min(q.h,firstBox.h)*.3)||i>0&&!logicalLeading(lines[i-1],q))&&!structuredHangingLeading(a,lines,source,members))return null;
  // Refuse any competing original owner crossing the same physical region,
  // even if it was not itself independently owned.
  if(units.some((u,i)=>(i<first||i>=first+count)&&(!Array.isArray(u.boxes)||u.boxes.some(q=>!logicalBoxOK(q,v,false)||lines.some(x=>overlapLogical(x,q))))))return null;
  // A preceding source member may not silently become an omitted prefix.
  const before=units[first-1];
  if(before&&logicalLeading(before.boxes.at(-1),a.boxes[0])&&!/[.!?]$/u.test(before.orig.trim()))return null;
  const parts=completeParagraphParts(source);
  if(!recoveredMaintenanceReading(source)&&(parts?.length!==1||parts[0]!==source))return null;
  return {source,sourceSHA:boundedSourceSHA256(source),members:Object.freeze(members.map((u,i)=>Object.freeze({page,ordinal:first+i,sourceSHA:bindings[i][0],logicalSourceSHA:bindings[i][4],geometrySHA:bindings[i][1]}))),binding:JSON.stringify(bindings)};
 }catch{return null;}
}
export function prepareAdjacentLogicalReading({doc,page,first,claims,count=2,current=()=>false}={}){
 try{
  const refs=adjacentClaimsSnapshot(claims);
  if(!refs||typeof current!=='function'||current()!==true||!adjacentClaimsCurrent(claims,refs))return null;
  const section=doc.sections[page-1],whole=captureDocumentSourceContext(doc),context=captureImageCoverageContext(doc,page,[],whole),projection=logicalAdjacentProjection(doc,page,first,refs,count);
  if(!context||!projection||!adjacentClaimsCurrent(claims,refs))return null;
  const token=Object.freeze({source:projection.source,sourceSHA:projection.sourceSHA,members:projection.members,sourceOnly:true,paintAuthority:false,automaticStore:false,oldMemoryEligible:false});
  const state={doc,page,first,count,section,claims,refs,projection,context,current,valid:true};adjacentLogicalReadings.set(token,state);
  return readAdjacentLogicalReading(token,doc)?token:null;
 }catch{return null;}
}
export function readAdjacentLogicalReading(token,doc){
 const r=adjacentLogicalReadings.get(token);if(!r||!r.valid||r.doc!==doc)return null;
 try{
  const live=()=>adjacentClaimsCurrent(r.claims,r.refs)&&r.current()===true&&adjacentClaimsCurrent(r.claims,r.refs)&&doc.sections[r.page-1]===r.section&&pageSourceContextCurrent(r.context,doc,r.page,[]);
  if(!live())return (r.valid=false,null);
  const p=logicalAdjacentProjection(doc,r.page,r.first,r.refs,r.count);
  if(!p||p.binding!==r.projection.binding||p.source!==token.source||!live())return (r.valid=false,null);
  return token;
 }catch{r.valid=false;return null;}
}

// Intact members of a proved mixed group have no damaged-glyph token.
// Expose their exact member identity only while the whole group is current.
export function readAdjacentLogicalIntactMember(token,doc,page,unit){
 try{
  const group=readAdjacentLogicalReading(token,doc),section=doc?.sections?.[page-1],ordinal=section?.units?.indexOf(unit);
  const members=group?.members.filter(m=>m.page===page&&m.ordinal===ordinal)??[];
  if(members.length!==1||unit.orig!==unit.text||unit.orig.includes('\ufffd')||members[0].sourceSHA!==members[0].logicalSourceSHA||
     boundedSourceSHA256(unit.orig)!==members[0].sourceSHA)return null;
  return Object.freeze({page,ordinal,source:unit.orig,sourceSHA:members[0].sourceSHA,sourceOnly:true,paintAuthority:false,automaticStore:false});
 }catch{return null;}
}
// No target is ever assigned to a physical member. Share the one bounded
// complete-source review request and keep its result on the group token.
const adjacentLogicalDrafts=new WeakMap();
export async function translateAdjacentLogicalReading(token,doc,{terms,context,translate,current=()=>false,ordinaryRetainedReading=false}={}){
 try{
  if(!readAdjacentLogicalReading(token,doc)||!(terms instanceof Map)||typeof translate!=='function'||!current())return null;
  const prior=adjacentLogicalDrafts.get(token);
  if(prior)return prior.terms===terms&&prior.context===context&&prior.ordinaryRetainedReading===ordinaryRetainedReading&&prior.live()?prior.promise:null;
  const r=adjacentLogicalReadings.get(token),lines=r.section.units.map(u=>u.text),termStamp=JSON.stringify([...terms]),contextStamp=()=>JSON.stringify([context.nativePageLines,context.nativeAdjacentPageLines,context.nativeDocumentLines,context.maintenanceContext,context.documentMaintenanceContext,context.chamberScope,context.cassetteFeedContext,context.documentScope,context.documentDigest,context.sourcePage]),stamp=contextStamp();
  if(!same(context.nativePageLines,lines)||context.documentDigest!==doc.fileDigest||context.sourcePage!==r.page)return null;
  const source=token.source,logicalLines=lines.slice();logicalLines.splice(r.first,r.count,source);
  const logicalDocumentLines=Array.isArray(context.nativeDocumentLines)?context.nativeDocumentLines.slice():null;
  if(logicalDocumentLines&&r.page<=2){
   const at=(r.page===2?doc.sections[0].units.length:0)+r.first;
   if(!same(logicalDocumentLines.slice(at,at+r.count),lines.slice(r.first,r.first+r.count)))return null;
   logicalDocumentLines.splice(at,r.count,source);
  }
  // Prefer the separately reviewed complete exact source group in ordinary
  // reading, including when the generic maintenance grammar cannot classify
  // the whole paragraph. No individual member or Store authority follows.
  const retained=ordinaryRetainedReading===true&&exactReviewedReconstructedContext(doc,r.page,context)&&compatibleExactRecoveredTerms(doc,source,terms)?prepareExactRecoveredRetainedGroupReading({token,doc,terms,current,blocked:()=>false}):null;
  let candidate=retained?Object.freeze({...retained,edition:doc.fileDigest,page:r.page,ordinal:r.first,kind:'bundled-reviewed-complete-reading',retainedReadingOnly:true}):reviewedReconstructedGroup({edition:doc.fileDigest,page:r.page,first:r.first,group:token});
  let catalogueReading=null;
  // Known reviewed group targets may not bypass a changed relevant glossary
  // through deterministic maintenance classification. No alternate-provider
  // call or old glossary retry can silently revive this exact held relation.
  if(candidate&&!retained&&!compatibleReviewedParagraphTerms(terms,detectDocumentProfile(doc.sections),source)){
   if(!exactReviewedReconstructedContext(doc,r.page,context))return null;
   catalogueReading=currentReviewedReconstructedCatalogue(candidate,{doc,source,terms,current:()=>current()===true&&!!readAdjacentLogicalReading(token,doc)});
   if(!catalogueReading)return null;
   candidate=catalogueReading;
  }
  const deterministic=retained??((context.maintenanceContext||context.documentMaintenanceContext)?recoveredMaintenanceReading(source):null);
  const options={maintenanceContext:context.maintenanceContext,documentMaintenanceContext:context.documentMaintenanceContext,documentScope:context.documentScope,chamberScope:context.chamberScope,cassetteFeedContext:context.cassetteFeedContext,documentDigest:doc.fileDigest,sourcePage:r.page,sourceOrdinal:r.first,nativePageLines:Object.freeze(logicalLines),nativeDocumentLines:logicalDocumentLines?Object.freeze(logicalDocumentLines):null,nativeAdjacentPageLines:context.nativeAdjacentPageLines,allowSentenceRetry:false,allowInstructionRetry:false,verifiedFailedAnchorRetry:null,contextualRetry:null};
  let valid=true,calls=0;const live=()=>{try{return valid=valid&&(catalogueReading?catalogueReading.current():current()===true&&!!readAdjacentLogicalReading(token,doc))&&(!retained||retained.current())&&JSON.stringify([...terms])===termStamp&&contextStamp()===stamp;}catch{return valid=false;}};
  const original=r.section.units.slice(r.first,r.first+r.count).map(u=>u.orig).join(' ');
  bindNativeRecoveredTranslationAuthority(options,{edition:doc.fileDigest,page:r.page,role:'body-group',original,originalSHA:boundedSourceSHA256(original),logical:source,logicalSHA:token.sourceSHA,live});
  const record={terms,context,ordinaryRetainedReading,live,promise:null,target:null};adjacentLogicalDrafts.set(token,record);
  record.promise=(async()=>{try{
   if(!live())return null;
   const relation=deterministic?candidate:null;
   const answer=deterministic?{text:relation?.text??deterministic.text,review:true,verifiedProcedure:false,untranslated:false}:await renderText(source,terms,async(text,reason)=>{if(!live()||calls++!==0)throw Error('group reading held');const x=await translate(text,reason,options);if(!live())throw Error('group reading changed');return x;},options);
   if(!live()||!answer||answer.issue||answer.untranslated||!(retained?retained.current()&&answer.text===retained.text&&retained.targetSHA===boundedSourceSHA256(answer.text):catalogueReading?catalogueReading.current()&&answer.text===catalogueReading.text:deterministic?screenRecoveredStructuredSourceOnlyDraft(source,answer.text,{maintenance:context.maintenanceContext===true}):screenClosedSourceOnlyDraft(source,answer.text,{maintenance:context.maintenanceContext===true}))||guardDomainSenseDraft(source,answer).issue||screenReading(source,answer.text,{maintenance:context.maintenanceContext===true,nativePageLines:logicalLines}).state!=='reading-screen-clear')return null;
   const targetSHA=boundedSourceSHA256(answer.text);if(!targetSHA||!live())return null;
   const reading={text:answer.text,targetSHA,sourceSHA:token.sourceSHA,sourceOnly:true,semanticAccepted:false,paintAuthority:false,automaticStore:false,oldMemoryEligible:false};
   const reviewedRelation=relation?.targetSHA===targetSHA?relation:null;
   return record.target=Object.freeze({...reading,...(reviewedRelation?{reviewedRelation}:{})});
  }catch{return null;}})();
  return record.promise;
 }catch{return null;}
}
export function readAdjacentLogicalDraft(token,doc){
 const r=adjacentLogicalDrafts.get(token);return readAdjacentLogicalReading(token,doc)&&r?.live()&&r.target?r.target:null;
}

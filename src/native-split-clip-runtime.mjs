// One bounded fresh source-only PDF realm for structural candidates.
// Neither the active renderer nor the original native source rows are changed.
import {splitClipNativeCandidate,splitClipNativeSource} from './native-split-clip-source.mjs';
import {repeatedNativeGlyphCandidate,repeatedNativeGlyphLogicalSource} from './native-repeated-glyph-logical-source.mjs';
import {recoverNativeDamagedLigatureSource,possibleDamagedLigatureGlyph} from './native-damaged-ligature-source.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {nativeSourceGraph} from './source-graphic-inventory.mjs';
import {nativeAssociationGraphOwn,captureDocumentSourceContext,captureImageCoverageContext,pageSourceContextCurrent,screenReading} from './upload-coverage.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {createOptionalPdfArtworkWait} from './pdf-optional-artwork.mjs';
import {parseGlossary,renderText} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {admitsDomainSentence,guardDomainSenseDraft} from './domain-candidate-admission.mjs';
import {completeParagraphParts,screenClosedSourceOnlyDraft} from './source-semantic-group.mjs';
const candidates=new WeakMap(),draftInputs=new WeakMap();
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
// A cheap structural selector only. Actual shape, constituent t/i evidence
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
   if(['t','i','\ufffd'].includes(g.unicode)){if(!needed.has(font))needed.set(font,new Set());needed.get(font).add(g.fontChar);}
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
 r.doc=doc;r.edition=edition;return true;
}
export function splitClipCandidateUnits(token,doc,section){
 try{const r=candidates.get(token);return r&&r.doc===doc&&r.edition===doc.fileDigest&&r.section===section&&same(r.units,section.units)&&r.graph===graph(section)?r.selected.map(x=>x.unit):[];}catch{return [];}
}
// No authority from a copied candidate, source bytes, font callback or JSON
// token alone. The actual method owning immutable bytes supplies the loader.
export async function prepareSplitClipNativeInputs({candidate,doc,section,edition,source,OPS,open,revision,readRevision,current=()=>false,signal}={}){
 const r=candidates.get(candidate);
 if(!r||r.doc!==doc||r.edition!==edition||r.section!==section||doc?.fileDigest!==edition||!/^[a-f0-9]{64}$/u.test(edition??'')||!(source instanceof Uint8Array)||!source.length||source.length>60*1024*1024||
   typeof open!=='function'||typeof readRevision!=='function'||signal?.aborted)return [];
 const page=section.p,whole=captureDocumentSourceContext(doc),context=captureImageCoverageContext(doc,page,revision,whole);
 let active=true;
 const live=()=>{
  if(!active)return false;
  try{active=!signal?.aborted&&current()&&doc.fileDigest===edition&&doc.sections[page-1]===section&&same(r.units,section.units)&&
    nativeAssociationGraphOwn(doc)&&graph(section)===r.graph&&pageSourceContextCurrent(context,doc,page,readRevision());}catch{active=false;}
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
  task=open(bytes,{disableFontFace:true,useSystemFonts:false,isEvalSupported:false});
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
const logicalDrafts=new WeakMap();
export async function translateSplitClipLogicalInput(token,doc,page,unit,{terms,context,translate,current=()=>false}={}){
 try{
 const proof=readSplitClipNativeInput(token,doc,page,unit);
 if(!proof||proof.kind!=='damaged-ligature'||typeof translate!=='function'||!(terms instanceof Map)||!current())return null;
 if(logicalDrafts.has(token)){const prior=logicalDrafts.get(token);return prior.terms===terms&&prior.context===context&&prior.live()?prior.promise:null;}
 const source=proof.source;
 if(source.length>550||source.includes('\ufffd')||(source.match(/[A-Za-z]{2,}/gu)?.length??0)<4||completeParagraphParts(source)?.length!==1)return null;
 const section=doc.sections[page-1],lines=section.units.map(u=>u.text);
 if(!same(context?.nativePageLines,lines)||context.documentDigest!==doc.fileDigest||context.sourcePage!==page||lines[proof.ordinal]!==unit.orig)return null;
 const termStamp=JSON.stringify([...terms]),contextStamp=()=>JSON.stringify([context.nativePageLines,context.nativeAdjacentPageLines,context.nativeDocumentLines,context.maintenanceContext,context.documentMaintenanceContext,context.chamberScope,context.cassetteFeedContext,context.documentScope,context.documentDigest,context.sourcePage]),contextBytes=contextStamp(),logicalLines=lines.slice();logicalLines[proof.ordinal]=source;
 const logicalDocumentLines=Array.isArray(context.nativeDocumentLines)?context.nativeDocumentLines.slice():null;
 if(logicalDocumentLines&&page<=2){const offset=page===2?doc.sections[0].units.length:0;if(logicalDocumentLines[offset+proof.ordinal]!==unit.orig)return null;logicalDocumentLines[offset+proof.ordinal]=source;}
 const logicalContext={maintenanceContext:context.maintenanceContext,documentMaintenanceContext:context.documentMaintenanceContext,chamberScope:context.chamberScope,
  cassetteFeedContext:context.cassetteFeedContext,documentScope:context.documentScope,documentDigest:doc.fileDigest,sourcePage:page,
  nativeAdjacentPageLines:context.nativeAdjacentPageLines,nativePageLines:Object.freeze(logicalLines),nativeDocumentLines:logicalDocumentLines?Object.freeze(logicalDocumentLines):null,
  allowSentenceRetry:false,allowInstructionRetry:false,verifiedFailedAnchorRetry:null,contextualRetry:null};
 let valid=true,requests=0;
 const live=()=>{if(!valid)return false;try{valid=current()&&!!readSplitClipNativeInput(token,doc,page,unit)&&JSON.stringify([...terms])===termStamp&&contextStamp()===contextBytes;}catch{valid=false;}return valid;};
 const record={live,terms,context,target:null,promise:null};logicalDrafts.set(token,record);
 record.promise=(async()=>{
  try{
   if(!live())return null;
   const answer=await renderText(source,terms,async(text,reason)=>{
    if(!live()||requests!==0)throw Error('logical source draft budget held');
    requests++;const response=await translate(text,reason,logicalContext);
    if(!live())throw Error('logical source changed');return response;
   },logicalContext);
   if(!live()||!answer||answer.untranslated||answer.issue||typeof answer.text!=='string'||!answer.text.trim()||
     answer.text===source||!/[\p{Script=Han}]/u.test(answer.text)||guardDomainSenseDraft(source,answer).issue||
     screenReading(source,answer.text,{maintenance:logicalContext.maintenanceContext,nativePageLines:logicalContext.nativePageLines}).state!=='reading-screen-clear'||
     !admitsDomainSentence(source,answer.text)||!screenClosedSourceOnlyDraft(source,answer.text,{maintenance:logicalContext.maintenanceContext}))return null;
   const targetSHA=boundedSourceSHA256(answer.text);
   if(!targetSHA||!live())return null;
   record.target=Object.freeze({sourceSHA:proof.sourceSHA,targetSHA,text:answer.text,sourceOnly:true,review:true,semanticAccepted:false,paintAuthority:false,automaticStore:false,oldMemoryEligible:false});
   return record.target;
  }catch{return null;}
 })();
 return record.promise;
 }catch{return null;}
}
export function readSplitClipLogicalDraft(token,doc,page,unit){
 const proof=readSplitClipNativeInput(token,doc,page,unit),r=logicalDrafts.get(token);
 return proof&&r?.target&&r.live()&&r.target.sourceSHA===proof.sourceSHA?r.target:null;
}

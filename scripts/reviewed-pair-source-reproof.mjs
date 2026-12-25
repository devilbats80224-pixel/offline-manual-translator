// Source-only bulk deterministic reproof of exact typed audit candidates.
// No translation provider, OCR, page rasterization, browser, app storage,
// public publication or owner approval. The optional output is hash-only and
// explicitly provisional; the existing bundled registry remains unchanged.
import {createHash} from 'node:crypto';
import {readFile,realpath,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {normalizeSourcePage,identifyReviewedPdf} from '../src/public-reviewed-identification.mjs';
import {detectDocumentChamber} from '../src/chamber-context.mjs';
import {cassetteFeedProcedureContext} from '../src/procedure-zh.mjs';
import {maintenanceContext,translationIssues} from '../src/translation-quality.mjs';
import {renderText,verifyAutomaticRelation,verifySavedProcedure,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {automaticReuseSourceEligible} from '../src/automatic-translation-memory.mjs';
import {captureReviewedPairDocument,compileReviewedPairRecords,buildReviewedPairIndex,lookupReviewedPairs} from '../src/reviewed-pair-index.mjs';
import {readExactAuditBatch,classifyReviewedPairAudit} from './reviewed-pair-audit-intake.mjs';
import {bundledReviewedPairSourcePins} from '../src/reviewed-pair-bundled.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),need=(x,reason)=>{if(!x)throw Error(reason);},hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const norm=x=>x.normalize('NFC').replace(/\s+/gu,' ').trim();
const validNative=x=>x&&typeof x.text==='string'&&x.text.length<=20000&&[x.x,x.y,x.w,x.h].every(Number.isFinite)&&x.w>=0&&x.h>0;
export function exactSourceAnchor(items,source){
 // Independently apply the same native contiguous witness used by the
 // exact fixed-product audit (32 source items, six lines, no fuzzy match).
 const needle=norm(source),matches=[];if(!needle)return null;
 for(let i=0;i<items.length;i++){
  const start=items[i];if(!validNative(start)||start.upright!==true)continue;
  let joined='',lineStart=start,lines=1;
  for(let j=i;j<Math.min(items.length,i+32);j++){
   const v=items[j],last=items[j-1];if(!validNative(v)||v.upright!==true)break;
   if(j>i){
    if(Math.abs(v.y-last.y)<=1.25){if(v.x<last.x-.3||v.x>last.x+last.w+Math.max(8,last.h))break;}
    else{const down=last.y-v.y;if(++lines>6||down<last.h*.45||down>Math.max(last.h,v.h)*2.4||Math.abs(v.x-lineStart.x)>Math.max(12,start.h*2))break;lineStart=v;}
   }
   joined=norm(joined+' '+v.text);if(!needle.startsWith(joined))break;
   if(joined===needle){const span=items.slice(i,j+1);matches.push({start:i,end:j,itemsSha:J(span),boxes:span.map(({x,y,w,h})=>[x,y,w,h])});break;}
  }
 }
 return matches.length===1?J(matches[0]):null;
}
function nativeItems(raw,view){
 return raw.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{
  const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height,points=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([a,b])=>view.convertToViewportPoint(a,b));
  return {text:i.str,x,y,w,h,pixelBox:[Math.min(...points.map(q=>q[0])),Math.min(...points.map(q=>q[1])),Math.max(...points.map(q=>q[0])),Math.max(...points.map(q=>q[1]))],upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};
 });
}
export async function reprovePriorityRelation(source,targetSHA,terms,context,observed=()=>{}){
 try{
  let calls=0;
  const provider=()=>{calls++;observed();throw Error('source-only reproof cannot invoke inference');};
  const draft=await renderText(source,terms,provider,context);
  if(calls||draft?.verifiedProcedure!==true||draft.review||draft.issue||draft.untranslated||draft.pageBoundRecovery||typeof draft.text!=='string'||H(draft.text)!==targetSHA)return null;
  if(!admitsDomainSentence(source,draft.text)||!printedNumericInvariant(source,draft.text).exact||translationIssues(source,draft.text,true).length)return null;
  if(context.documentScope&&automaticReuseSourceEligible(context.documentScope,source)&&await verifyAutomaticRelation(source,draft.text,terms,context))return {state:'verified-relation',text:draft.text};
  if(await verifySavedProcedure(source,draft.text,terms,context))return {state:'context-verified-relation',text:draft.text};
  return null;
 }catch{return null;}
}
function contextFor(document,token,page){
 const sections=document.sections,index=page-1,s=sections[index],lines=s.units.map(u=>u.orig),front=sections.slice(0,2).flatMap(x=>x.units.map(u=>u.orig));
 const adjacent=offset=>{const p=sections[index+offset];return p?{page:p.p,lines:p.units.map(u=>u.orig)}:null;};
 return {nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(front),
  chamberScope:token.profile==='fab'?detectDocumentChamber(sections,token.profile)?.scope??null:null,cassetteFeedContext:cassetteFeedProcedureContext(sections,document.publicManual),documentScope:token.scope,documentDigest:document.fileDigest,sourcePage:page,nativePageLines:lines,
  nativeDocumentRef:document,nativeSectionRef:s,nativePageUnits:s.units,nativePageRotation:s.view?.rotation,nativePageView:s.view,nativeDocumentLines:front};
}
export async function reproveAuditBatch({auditDirectory,indexSHA,fixtureDirectory,onProgress=()=>{}}){
 const {pages,identity}=readExactAuditBatch(auditDirectory,indexSHA),queue=classifyReviewedPairAudit(pages,bundledReviewedPairSourcePins()).queue.filter(x=>x.disposition==='deterministic-reproof-required');
 const manifestFile=resolve(fixtureDirectory,'manifest.json'),rawManifest=await readFile(manifestFile);need(H(rawManifest)===identity.manifestSha,'fixture-manifest');
 const manifest=JSON.parse(rawManifest),byEdition=new Map(manifest.rows.map(r=>[r.sha256,r]));need(byEdition.size===manifest.rows.length,'fixture-duplicate-edition');
 const grouped=new Map();for(const r of queue){const a=grouped.get(r.edition)??[];a.push(r);grouped.set(r.edition,a);}
 const records=[],held=[],stats={candidateRows:queue.length,documents:grouped.size,nativePageRead:0,nativeAnchorExact:0,deterministicTargetExact:0,verifiedRelation:0,contextVerifiedRelation:0,compiled:0,lookupReproved:0,providerRejected:0};
 const hold=(r,reason)=>held.push({edition:r.edition,page:r.page,ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,reason});
 let done=0;
 for(const [edition,rows] of grouped){
  const fixture=byEdition.get(edition);need(fixture&&typeof fixture.id==='string'&&/^[a-z0-9-]{1,100}$/u.test(fixture.id)&&Number.isSafeInteger(fixture.pages)&&fixture.pages>0,'fixture-identity');
  const file=resolve(fixtureDirectory,'fixtures',fixture.id+'.pdf');need(await realpath(file)===file,'fixture-path');const bytes=await readFile(file);
  need(bytes.length===fixture.bytes&&H(bytes)===edition,'fixture-edition');
  const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise,sections=[],identityPages=[],native=new Map();need(pdf.numPages===fixture.pages,'fixture-pages');
   for(let p=1;p<=pdf.numPages;p++){
    const pg=await pdf.getPage(p);try{
     const raw=await pg.getTextContent(),view=pg.getViewport({scale:1});sections.push((await extractNativePdfPageText({pg,raw,view,p,OPS})).section);identityPages.push(normalizeSourcePage({view:pg.view,rotate:pg.rotate,items:raw.items}));stats.nativePageRead++;
     if(rows.some(r=>r.page===p)){const items=nativeItems(raw,pg.getViewport({scale:2}));native.set(p,{items,sourceNativeSHA:J(items),sourceGeometrySHA:J([pg.view,pg.rotate])});}
    }finally{pg.cleanup();}
   }
   const document={fileDigest:edition,sections,renderComparison(){},publicManual:await identifyReviewedPdf(identityPages)},token=captureReviewedPairDocument(document,{current:()=>true});
   if(!token){for(const r of rows)hold(r,'source-context-unavailable');continue;}
   const terms=parseGlossary(defaultTerms(token.profile)),accepted=new Map(),entries=[],contexts=new Map();
   for(const r of rows){
    const section=sections[r.page-1],unit=section?.units[r.ordinal-1],proof=native.get(r.page);
    if(!unit||typeof unit.orig!=='string'||unit.orig!==unit.text||H(unit.orig)!==r.sourceSHA||proof?.sourceNativeSHA!==r.sourceNativeSHA||proof?.sourceGeometrySHA!==r.sourceGeometrySHA||exactSourceAnchor(proof.items,unit.orig)!==r.nativeAnchorSHA){hold(r,'source-anchor-held');continue;}
    stats.nativeAnchorExact++;
    if(!contexts.has(r.page))contexts.set(r.page,contextFor(document,token,r.page));
    const context={...contexts.get(r.page),sourceOrdinal:r.ordinal-1},draft=await reprovePriorityRelation(unit.orig,r.targetSHA,terms,context,()=>stats.providerRejected++);
    if(!draft){hold(r,'deterministic-target-held');continue;}stats.deterministicTargetExact++;
    const record={edition,page:r.page,ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,target:null,sourceNativeSHA:r.sourceNativeSHA,sourceGeometrySHA:r.sourceGeometrySHA,nativeAnchorSHA:r.nativeAnchorSHA,
     role:'complete-native-prose',state:draft.state,reviewEvidenceSHA:indexSHA,unit};
    entries.push(record);accepted.set(unit,{r,draft,context});
   }
   if(!entries.length)continue;
   const compiled=await compileReviewedPairRecords(token,entries,{verifySourceReview:async(record,source,unit)=>{
    const item=accepted.get(unit);return item&&H(source)===record.sourceSHA&&item.r.nativeAnchorSHA===record.nativeAnchorSHA&&record.state===item.draft.state&&H(item.draft.text)===record.targetSHA?{state:record.state,text:item.draft.text}:null;
   }});
   if(!compiled){for(const {r} of accepted.values())hold(r,'context-compile-held');continue;}
   const byKey=new Map(compiled.records.map(r=>[r.page+':'+r.ordinal,r]));
   const pin=new Map(compiled.records.map(r=>[J(r),r.state])),index=await buildReviewedPairIndex(compiled.records,{verifyReview:r=>pin.get(J(r))??null});
   const lookup=await lookupReviewedPairs(index,token,entries.map(r=>r.unit),{verifyRelation:async(source,targetSHA,unit,record)=>{
    const item=accepted.get(unit);if(!item)return null;const draft=await reprovePriorityRelation(source,targetSHA,terms,item.context,()=>stats.providerRejected++);return draft?.state===record.state?draft.text:null;
   }});
   const found=new Set((lookup??[]).map(r=>r.unit));
   for(const [unit,{r}] of accepted){const record=byKey.get(r.page+':'+r.ordinal);if(!record){hold(r,'context-compile-held');continue;}stats.compiled++;
    if(!found.has(unit)){hold(r,'runtime-relookup-held');continue;}
    records.push(record);stats.lookupReproved++;if(record.state==='verified-relation')stats.verifiedRelation++;else stats.contextVerifiedRelation++;
   }
  }finally{await task.destroy();done++;onProgress({documentsDone:done,totalDocuments:grouped.size,rowsReproved:records.length});}
 }
 need(records.length+held.length===queue.length,'complete-candidate-cardinality');
 return {schema:'provisional-reviewed-pair-source-reproof-v1',identity,stats,records,held,approval:'independent-peer-review-required',automaticStore:false,paintAuthority:false};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 try{
  need(process.argv.length===6&&hex(process.argv[3]),'usage');
  const result=await reproveAuditBatch({auditDirectory:process.argv[2],indexSHA:process.argv[3],fixtureDirectory:process.argv[4],onProgress:p=>{if(p.documentsDone%10===0)console.log(JSON.stringify({stage:'source-only-progress',...p}));}});
  const output=JSON.stringify(result)+'\n';await writeFile(process.argv[5],output,{flag:'wx',mode:0o600});
  const byReason=Object.fromEntries([...new Set(result.held.map(r=>r.reason))].map(reason=>[reason,result.held.filter(r=>r.reason===reason).length]));
  console.log(JSON.stringify({stage:'source-only-complete',stats:result.stats,held:byReason,receiptSHA:H(output),approval:result.approval,automaticStore:false,paintAuthority:false}));
 }catch(e){console.error(JSON.stringify({stage:'source-only-held',reason:['fixture-manifest','fixture-edition','fixture-pages','fixture-path','fixture-identity','complete-candidate-cardinality','usage'].includes(e.message)?e.message:'source-or-receipt-held'}));process.exitCode=1;}
}

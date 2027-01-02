// Targeted source-only recovery of repeated textual observations whose
// strict QA global text-span search was ambiguous. Never admit unbound
// content merely because an already-reviewed source/target string matches.
import {createHash} from 'node:crypto';
import {readFile,realpath,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {normalizeSourcePage,identifyReviewedPdf} from '../src/public-reviewed-identification.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {captureReviewedPairDocument,compileReviewedPairRecords,buildReviewedPairIndex,lookupReviewedPairs} from '../src/reviewed-pair-index.mjs';
import {bundledReviewedPairSourcePins,bundledReviewedPairRoleProof} from '../src/reviewed-pair-bundled.mjs';
import {readExactAuditBatch} from './reviewed-pair-audit-intake.mjs';
import {exactSourceAnchorCandidates,nativeItems,contextFor,reproveResidualRelation} from './reviewed-pair-source-reproof.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),need=(x,r)=>{if(!x)throw Error(r);},hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const locator=r=>r.edition+':'+r.page+':'+r.ordinal,pair=r=>r.sourceSHA+':'+r.targetSHA;
const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-5;
const overlap=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1e-5&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1e-5;
const valid=b=>b&&[b.x,b.y,b.w,b.h].every(Number.isFinite)&&b.w>0&&b.h>0;
// The existing global source-span observation must be unavailable. Two
// conservative alternatives share one physical-owner gate: duplicate span
// disambiguation, or exact native single-line concatenation. The latter
// reproduces original extraction's physical gap spacing, not a new fuzzy
// normalized source rule.
function lineOwner(items,unit,units){
 if(!unit||!Array.isArray(units)||units.filter(x=>x===unit).length!==1||typeof unit.orig!=='string'||unit.text!==unit.orig||!Array.isArray(unit.boxes)||unit.boxes.length!==1)return null;
 const box=unit.boxes[0];if(!valid(box)||box.noOverlay!==false||!Array.isArray(box.styleRuns)||!box.styleRuns.length)return null;
 if(units.some(u=>u!==unit&&(!Array.isArray(u.boxes)||u.boxes.some(b=>!valid(b)||overlap(b,box)))))return null;
 return box;
}
// PDF decimal transforms may differ by one ten-thousandth of a point on
// the same native line. This alternative is restricted to the joined
// source proof and reconstructs the original full line height; it is not
// used for repeated/global span disambiguation.
const nearJoinedBaseline=(y,base)=>Number.isFinite(y)&&Number.isFinite(base)&&Math.abs(y-base)<=.000100001;
function ownsSpan(items,span,box,joined=false){
 if(!span.length||span.some(i=>!i.upright||!(joined?nearJoinedBaseline(i.y,box.y):near(i.y,box.y))))return false;
 if(!near(Math.min(...span.map(i=>i.x)),box.x)||!near(Math.max(...span.map(i=>i.x+i.w)),box.x+box.w)||!near(Math.max(...span.map(i=>i.h+(joined?Math.max(0,i.y-box.y):0))),box.h))return false;
 const runs=span.filter(i=>/[\p{L}\d]/u.test(i.text));
 if(runs.length!==box.styleRuns.length||runs.some((r,i)=>{const v=box.styleRuns[i];return r.text!==v.text||!near(r.x,v.x)||!near(r.y,v.y)||!near(r.w,v.w);}))return false;
 const set=new Set(span);
 return !items.some(i=>!set.has(i)&&valid(i)&&overlap(i,box));
}
export function exactRepeatedOccurrenceAnchor(items,unit,units){
 try{
  const box=lineOwner(items,unit,units);if(!box)return null;
  const matches=exactSourceAnchorCandidates(items,unit.orig);if(matches.length<2)return null;
  const candidates=matches.filter(m=>ownsSpan(items,items.slice(m.start,m.end+1),box));
  return candidates.length===1?J(candidates[0]):null;
 }catch{return null;}
}
export function exactJoinedOccurrenceAnchor(items,unit,units){
 try{
  const box=lineOwner(items,unit,units);if(!box||exactSourceAnchorCandidates(items,unit.orig).length!==0)return null;
  const candidates=[];
  for(let start=0;start<items.length;start++){
   const first=items[start];if(!valid(first)||!first.upright||!near(first.x,box.x)||!near(first.y,box.y))continue;
   let text='';
   for(let end=start;end<Math.min(items.length,start+32);end++){
    const a=items[end],prev=items[end-1];
    if(!valid(a)||!a.upright||!nearJoinedBaseline(a.y,box.y)||a.x<box.x-1e-5||a.x+a.w>box.x+box.w+1e-5||end>start&&a.x<prev.x-1e-5)break;
    if(end>start){
     const gap=a.x-prev.x-prev.w;
     if(text&&!/^[®™℠]/u.test(a.text.trim())&&!/\s$/u.test(text)&&!/^\s/u.test(a.text)&&gap>Math.min(.72,Math.max(.20,prev.h*.075)))text+=' ';
    }
    text+=a.text;
    if(text.trim()!==unit.orig)continue;
    const span=items.slice(start,end+1);
    if(ownsSpan(items,span,box,true))candidates.push({start,end,itemsSha:J(span),boxes:span.map(({x,y,w,h})=>[x,y,w,h])});
   }
  }
  return candidates.length===1?J(candidates[0]):null;
 }catch{return null;}
}
export async function reproveKnownRepeatedOccurrences({auditDirectory,indexSHA,heldFile,heldSHA,fixtureDirectory}){
 const bytes=await readFile(heldFile);need(H(bytes)===heldSHA,'held-receipt-sha');const residual=JSON.parse(bytes);
 need(residual.schema==='provisional-reviewed-pair-source-reproof-v1'&&residual.approval==='independent-peer-review-required'&&residual.automaticStore===false&&residual.paintAuthority===false,'held-receipt-shape');
 const {pages,identity}=readExactAuditBatch(auditDirectory,indexSHA);need(JSON.stringify(residual.identity)===JSON.stringify(identity),'held-receipt-audit');
 const prior=bundledReviewedPairSourcePins(),known=new Set(prior.filter(x=>x.state!=='source-only').map(pair)),priorLoc=new Set(prior.map(locator)),byRow=new Map();
 for(const p of pages)for(const r of p.rows)if(r.kind==='body')byRow.set(locator({...r,edition:p.edition,page:p.page}),{p,r});
 const queue=residual.held.filter(h=>h.reason==='unbound-source-anchor-held'&&known.has(pair(h))&&!priorLoc.has(locator(h)));
 const grouped=new Map(),seen=new Set();for(const h of queue){
  const k=locator(h),hit=byRow.get(k);need(hit&&hit.r.sourceSHA===h.sourceSHA&&hit.r.targetSHA===h.targetSHA&&hit.r.sourceAnchorSHA===null&&hex(hit.p.sourceNativeSHA)&&hex(hit.p.sourceGeometrySHA)&&hit.r.category==='chineseScreenClear'&&!hit.r.qaFlags.length&&!seen.has(k),'held-source-identity');seen.add(k);
  const a=grouped.get(h.edition)??[];a.push({...h,sourceNativeSHA:hit.p.sourceNativeSHA,sourceGeometrySHA:hit.p.sourceGeometrySHA});grouped.set(h.edition,a);
 }
 const manifest=await readFile(resolve(fixtureDirectory,'manifest.json'));need(H(manifest)===identity.manifestSha,'fixture-manifest');const fixtures=new Map(JSON.parse(manifest).rows.map(r=>[r.sha256,r]));
 const stats={candidateRows:queue.length,documents:grouped.size,pagesRead:0,sourceGeometryExact:0,oldAmbiguous:0,oldNoSpan:0,oldUnique:0,joinedAnchorExact:0,duplicateAnchorExact:0,occurrenceAnchorExact:0,deterministicTargetExact:0,compiled:0,lookupReproved:0,providerRejected:0};
 const records=[],held=[],roleProofs=new Map(),hold=(r,reason)=>held.push({edition:r.edition,page:r.page,ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,reason});
 for(const [edition,rows] of grouped){
  const f=fixtures.get(edition);need(f&&/^[a-z0-9-]{1,100}$/u.test(f.id),'fixture-identity');const file=resolve(fixtureDirectory,'fixtures',f.id+'.pdf');need(await realpath(file)===file,'fixture-path');const bytes=await readFile(file);need(bytes.length===f.bytes&&H(bytes)===edition,'fixture-edition');
  const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise,sections=[],identityPages=[],native=new Map();need(pdf.numPages===f.pages,'fixture-pages');
   for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p);try{
    const raw=await pg.getTextContent(),view=pg.getViewport({scale:1});sections.push((await extractNativePdfPageText({pg,raw,view,p,OPS})).section);identityPages.push(normalizeSourcePage({view:pg.view,rotate:pg.rotate,items:raw.items}));stats.pagesRead++;
    if(rows.some(r=>r.page===p)){const items=nativeItems(raw,pg.getViewport({scale:2}));native.set(p,{items,sourceNativeSHA:J(items),sourceGeometrySHA:J([pg.view,pg.rotate]),rotation:pg.rotate});}
   }finally{pg.cleanup();}}
   const doc={fileDigest:edition,sections,renderComparison(){},publicManual:await identifyReviewedPdf(identityPages)},token=captureReviewedPairDocument(doc,{current:()=>true});
   if(!token){for(const r of rows)hold(r,'source-context-unavailable');continue;}
   const terms=parseGlossary(defaultTerms(token.profile)),contexts=new Map(),accepted=new Map(),entries=[];
   for(const r of rows){
    const section=sections[r.page-1],unit=section?.units[r.ordinal-1],proof=native.get(r.page);
    if(!unit||unit.orig!==unit.text||H(unit.orig)!==r.sourceSHA||proof?.rotation!==0||proof.sourceNativeSHA!==r.sourceNativeSHA||proof.sourceGeometrySHA!==r.sourceGeometrySHA){hold(r,'source-identity-held');continue;}
    stats.sourceGeometryExact++;const count=exactSourceAnchorCandidates(proof.items,unit.orig).length;
    if(count===0)stats.oldNoSpan++;else if(count===1){stats.oldUnique++;hold(r,'prior-anchor-inconsistent');continue;}else stats.oldAmbiguous++;
    const anchor=count===0?exactJoinedOccurrenceAnchor(proof.items,unit,section.units):exactRepeatedOccurrenceAnchor(proof.items,unit,section.units);
    if(!anchor){hold(r,count===0?'exact-native-join-held':'occurrence-geometry-held');continue;}
    stats.occurrenceAnchorExact++;if(count===0)stats.joinedAnchorExact++;else stats.duplicateAnchorExact++;
    if(!contexts.has(r.page))contexts.set(r.page,contextFor(doc,token,r.page));const context={...contexts.get(r.page),sourceOrdinal:r.ordinal-1};
    const draft=await reproveResidualRelation(unit.orig,r.targetSHA,terms,context,()=>stats.providerRejected++);if(!draft){hold(r,'deterministic-target-held');continue;}stats.deterministicTargetExact++;
    entries.push({edition,page:r.page,ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,target:null,sourceNativeSHA:r.sourceNativeSHA,sourceGeometrySHA:r.sourceGeometrySHA,nativeAnchorSHA:anchor,role:draft.role,state:draft.state,reviewEvidenceSHA:heldSHA,unit});
    accepted.set(unit,{r,draft,context,anchor});
   }
   if(!entries.length)continue;
   const compiled=await compileReviewedPairRecords(token,entries,{verifySourceReview:(r,source,unit)=>{const a=accepted.get(unit);return a&&H(source)===r.sourceSHA&&a.anchor===r.nativeAnchorSHA&&a.draft.state===r.state&&H(a.draft.text)===r.targetSHA?{state:r.state,text:a.draft.text}:null;}});
   if(!compiled){for(const a of accepted.values())hold(a.r,'context-compile-held');continue;}
   const signatures=new Map(compiled.records.map(r=>[J(r),r.state])),index=await buildReviewedPairIndex(compiled.records,{verifyReview:r=>signatures.get(J(r))??null});
   const lookup=await lookupReviewedPairs(index,token,entries.map(r=>r.unit),{verifyRelation:async(source,targetSHA,unit,record)=>{const a=accepted.get(unit);if(!a)return null;const d=await reproveResidualRelation(source,targetSHA,terms,a.context,()=>stats.providerRejected++);return d?.state===record.state&&d.role===record.role?d.text:null;}});
   const found=new Set((lookup??[]).map(r=>r.unit)),compiledLoc=new Map(compiled.records.map(r=>[locator(r),r]));
   for(const [unit,a] of accepted){const record=compiledLoc.get(locator(a.r));if(!record){hold(a.r,'context-compile-held');continue;}stats.compiled++;
    if(!found.has(unit)){hold(a.r,'runtime-relookup-held');continue;}
    if(a.draft.roleProof){const old=prior.find(p=>p.contextSHA===record.contextSHA&&p.role===record.role),oldProof=old&&bundledReviewedPairRoleProof(old),current=roleProofs.get(record.contextSHA);if(oldProof&&J(oldProof)!==J(a.draft.roleProof)||current&&J(current)!==J(a.draft.roleProof)){hold(a.r,'role-proof-conflict-held');continue;}roleProofs.set(record.contextSHA,a.draft.roleProof);}
    records.push(record);stats.lookupReproved++;
   }
  }finally{await task.destroy();}
 }
 need(records.length+held.length===queue.length,'complete-candidate-cardinality');return {schema:'provisional-reviewed-pair-occurrence-reproof-v1',identity,heldSHA,stats,records,held,roleProofs:Object.fromEntries(roleProofs),approval:'independent-peer-review-required',automaticStore:false,paintAuthority:false};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 try{need(process.argv.length===8,'usage');const result=await reproveKnownRepeatedOccurrences({auditDirectory:process.argv[2],indexSHA:process.argv[3],heldFile:process.argv[4],heldSHA:process.argv[5],fixtureDirectory:process.argv[6]});const text=JSON.stringify(result)+'\n';await writeFile(process.argv[7],text,{flag:'wx',mode:0o600});const held=Object.fromEntries([...new Set(result.held.map(r=>r.reason))].map(reason=>[reason,result.held.filter(r=>r.reason===reason).length]));console.log(JSON.stringify({stage:'source-only-repeated-occurrence-complete',stats:result.stats,held,receiptSHA:H(text),automaticStore:false,paintAuthority:false}));}
 catch{console.error('source-only repeated occurrence held: exact source or receipt identity invalid');process.exitCode=1;}
}

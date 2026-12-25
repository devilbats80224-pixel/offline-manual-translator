import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {lookupReviewedPdfPage} from '../src/reviewed-pdf-reuse.mjs';
import {revalidateReviewedPdfPage,captureReviewedMemorySource,reviewedMemoryOverridePresent,reviewedMemoryShouldRefresh} from '../src/reviewed-memory-revalidation.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
const edition='4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61';
const sourceSHA='4d090c6a61018eb5ec263dcc5e0be2587e1feef23b6457294540fb02f7a72716';
const priorSHA='85376e74a8beafb9b7f8520d00176600b758155244dd9cfbaf2d81605dcef109';
const targetSHA='08b36e4eb90962046ca206562f37b1bb818677c6691263d45574dbe9766d4ace';
export async function verifyReviewedMemorySourceFixture(root){
 const p=join(await realpath(root),'fixtures','foamtec-01.pdf');
 assert.equal(await realpath(p),p);const bytes=await readFile(p);assert.equal(H(bytes),edition);
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const d=await task.promise,pg=await d.getPage(7);assert.equal(d.numPages,8);assert.equal(pg.rotate,0);
  const raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:7,OPS});
  const pages=[];
  for(let n=1;n<=d.numPages;n++){
   if(n===7){pages.push(section);continue;}
   const p=await d.getPage(n);
   const {section:other}=await extractNativePdfPageText({pg:p,raw:await p.getTextContent(),view:p.getViewport({scale:1}),p:n,OPS});
   pages.push(other);
  }
  const doc={fileDigest:edition,sections:pages};
  const units=section.units,u=units[10];
  assert.equal(u.text,u.orig);assert.equal(H(u.text),sourceSHA);
  assert.equal(H(JSON.stringify(u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true]))),'3311405a3a2f92c20ab043719abe3ace155cc58b5c92ab038d3c2450327e7626');
  const old=await lookupReviewedPdfPage(edition,7,units);assert.equal(H(old.get(u)),priorSHA);
  assert.deepEqual(translationIssues(u.text,old.get(u),true),['mirawipe-material-role','changed-trademark']);
  const args={edition,page:7,units,terms:parseGlossary(defaultTerms('fab')),profile:'fab',
   context:{documentDigest:edition,sourcePage:7,nativePageLines:units.map(x=>x.text),maintenanceContext:true,documentMaintenanceContext:true}};
  let liveProfile='fab',revision='initial',liveTerms=args.terms;
  const bind=()=>captureReviewedMemorySource({doc,section,terms:args.terms,profile:'fab',
   current:()=>true,revision:()=>[revision],readTerms:()=>liveTerms,readProfile:()=>liveProfile});
  const run=overrides=>revalidateReviewedPdfPage({...args,sourceCurrent:bind(),...overrides});
  const next=await run(),action=next.actions.get(u);
  assert.equal(H(action.prior),priorSHA);assert.equal(H(action.draft.text),targetSHA);assert.equal(next.readings.get(u),action.draft.text);
  assert.ok(action.draft.verifiedProcedure&&!action.draft.review&&!action.draft.untranslated&&action.draft.pageBoundRecovery);
  assert.deepEqual(translationIssues(u.text,action.draft.text,true),[]);assert.ok(printedNumericInvariant(u.text,action.draft.text).exact&&admitsDomainSentence(u.text,action.draft.text));
  assert.equal((u.text.match(/MiraWIPE[®™]/gu)??[]).length,2);assert.equal((action.draft.text.match(/MiraWIPE[®™]/gu)??[]).length,2);
  const previousGrammar=action.draft.text.replace('相較於廠內標準擦拭布','和廠內標準擦拭布相比')
   .replace('去除更多沉積物。因此，使用','多去除多少沉積物。因此，用')
   .replace(/MiraWIPE® 高纖無塵布(?=[^M]*$)/u,'MiraWIPE®')
   .replace('進行最終擦拭，是保養中最關鍵的步驟','做最後一道擦拭，是保養中最關鍵的一步');
  assert.equal(H(previousGrammar),'62b012793226035e86bdba0fbd8d3671dc307242bc1cfeb57053dae9c34f6dae');
  assert.deepEqual(translationIssues(u.text,previousGrammar,true),['mirawipe-material-role']);
  assert.equal(reviewedMemoryShouldRefresh(action,u.text,previousGrammar),true);
  assert.equal(reviewedMemoryShouldRefresh(action,u.text,action.draft.text),false);
  assert.equal((action.draft.text.match(/高纖無塵布/gu)??[]).length,2);
  assert.equal(next.current(),true);
  const before=units[0].orig;units[0].orig='foreign';assert.equal(next.current(),false);units[0].orig=before;assert.equal(next.current(),false);
  const absentContext=await run({context:null});assert.equal(absentContext.actions.get(u).draft.untranslated,true);assert.equal(absentContext.readings.has(u),false);
  const mutated=await run();mutated.readings.set(u,'foreign');assert.equal(mutated.current(),false);mutated.readings.set(u,action.draft.text);assert.equal(mutated.current(),false);
  const foreign=await run({edition:'0'.repeat(64)});assert.equal(foreign.actions.size,0);assert.equal(foreign.readings.size,0);
  await assert.rejects(()=>run({current:()=>false}),/source context changed/u);
  const shifted=[...units];[shifted[9],shifted[10]]=[shifted[10],shifted[9]];
  assert.equal((await run({units:shifted,context:{...args.context,nativePageLines:shifted.map(x=>x.text)}})).actions.has(u),false);
  for(const [obj,key,value] of [[doc,'fileDigest','0'.repeat(64)],[section,'p',8],[u.boxes[0],'x',u.boxes[0].x+10],[pages[0].units[0],'orig','foreign']]){
   const checked=await run(),prior=obj[key];assert.equal(checked.current(),true);
   obj[key]=value;assert.equal(checked.current(),false);obj[key]=prior;assert.equal(checked.current(),false);
  }
  for(const [change,restore] of [[()=>{liveProfile='litho';},()=>{liveProfile='fab';}],[()=>{revision='changed';},()=>{revision='initial';}],[()=>{liveTerms=new Map(args.terms);liveTerms.set('foreign','foreign');},()=>{liveTerms=args.terms;}]]) {
   const checked=await run();assert.equal(checked.current(),true);change();assert.equal(checked.current(),false);restore();assert.equal(checked.current(),false);
  }
  const inFlight=run(),previous=u.boxes[0].x;u.boxes[0].x+=10;
  await assert.rejects(()=>inFlight,/source context changed/u);u.boxes[0].x=previous;
  const named='fab:amat-endura-buffer',exact='fab:document-'+edition;
  let overrides=[];
  const override=x=>reviewedMemoryOverridePresent(overrides,named,exact,x.text);
  for(const scope of [named,exact]){
   overrides=[{scope,source:u.text,translation:action.draft.text}];
   const held=await run({overridden:override});
   assert.equal(held.readings.has(u),false);assert.equal(held.actions.get(u).draft.untranslated,true);
   assert.equal(held.actions.get(u).draft.verifiedProcedure,undefined);
  }
  overrides=[];const warm=await run({overridden:override});assert.equal(warm.current(),true);
  overrides=[{scope:exact,source:u.text,translation:action.draft.text}];assert.equal(warm.current(),false);overrides=[];assert.equal(warm.current(),false);
  const pending=run({overridden:override});overrides=[{scope:named,source:u.text,translation:action.draft.text}];
  await assert.rejects(()=>pending,/source context changed/u);overrides=[];
  return {edition,page:7,ordinal:11,sourceSHA,priorSHA,targetSHA,exactSource:1,corrected:1,printedOccurrences:2,negatives:18,model:0,paintAuthority:false,automaticStoreEligible:false};
 }finally{await task.destroy();}
}

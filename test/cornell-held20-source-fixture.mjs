import {compileReconstructedFixture} from './source-extraction-closure.mjs';
// Exact hash-only locator proof for previously held Cornell source paragraphs.
// Reviewer candidate only. No target text, runtime admission, learning or paint.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,realpath,lstat} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {contextualPageDigest,contextualUnitNeighbors as v2Neighbors} from '../src/private-contextual-reviewed-batch.mjs';
import {contextualSemanticPageDigest,contextualUnitNeighbors as v3Neighbors} from '../src/semantic-contextual-review-contract.mjs';
import locators from './cornell-held20-source-locators.json' with {type:'json'};
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import reconstructedCatalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant,printedNumericTokens} from '../src/printed-literal-policy.mjs';
import {admitsDomainSentence,guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import {prepareDisplayBoundPageOmission,prepareAdaptiveMicroUnitSourceOmission} from '../src/pdf-native-scoped-omission.mjs';
import {proveNativeOriginalResourcePreservation} from '../src/native-original-resource-preservation.mjs';

const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x));
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const quant=b=>b.map(x=>Math.round(x*1000));
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
freeze(locators);
const currentCornellTarget=m=>{
 if(m.sourceSHA==='465c20450a8c89963b4e1fe31596bd59ad583b3196414c5ddcca8989d7457fdf'){
  assert.equal(m.joinedCandidateTargetSHA,'e35b3997bcc4bf76e220704148937f1f5ec1236f9861635280e004692becdae6');return 'cce0cfce794ea4d8004c8c976bbfdb90a4abaffde1b5fd53cdfaeecaba0b700c';
 }
 if(m.sourceSHA==='23f12ecfc919ca36a59c4449ac10ce1237af029d961573589bce29c4691565ac'){
  assert.equal(m.joinedCandidateTargetSHA,'2448a0d2ba295050e3f77b85e8928bca5d43a05c40d95f84d2da422b016e583e');return '32bceef62229eda41d59e6bd884054cf754a0058cb2171548a7c4af8edf4c3ea';
 }
 return m.joinedCandidateTargetSHA;
};


export function verifyCornellLocatorPartition(page){
 if(!page||!Number.isInteger(page.page)||!Array.isArray(page.members)||!page.members.length)return false;
 let last=-1;
 for(const g of page.members){
  if(!hex(g.sourceSHA)||!hex(g.joinedCandidateTargetSHA)||!Array.isArray(g.rows)||g.rows.length<1||g.rows.length>2)return false;
  for(const [i,r] of g.rows.entries()){
   if(!Number.isSafeInteger(r.index)||r.index<=last||i&&r.index!==last+1||
      ![r.sourceSHA,r.priorTargetSHA,r.candidateTargetSHA,r.entrySHA,r.neighborSHA,r.geometrySHA].every(hex)||
      r.priorTargetSHA===r.candidateTargetSHA||![2,3].includes(r.version))return false;
   last=r.index;
  }
  if(g.rows.length===1&&g.sourceSHA!==g.rows[0].sourceSHA)return false;
 }
 return true;
}
export async function verifyCornellHeldPage({doc,raw,section}){
 try{
  if(doc.fileDigest!==locators.edition||doc.sections.length!==locators.pageCount||doc.sections[section.p-1]!==section)return false;
  const page=locators.pages.find(x=>x.page===section.p);
  if(!page||!verifyCornellLocatorPartition(page)||section.view.rotation!==page.rotation||raw.items.length!==page.rawCount||
     J(raw.items.map(u=>[u.str,u.dir,u.transform,u.width,u.height,u.hasEOL]))!==page.rawSHA||
     J([section.p,section.view.rotation,section.units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])])])!==page.nativeSHA)return false;
  if(await contextualPageDigest(section)!==page.pageV2||await contextualSemanticPageDigest(section)!==page.pageV3)return false;
  for(const g of page.members){
   const pieces=[];
   for(const r of g.rows){
    const u=section.units[r.index];if(!u||u.text!==u.orig||H(u.text)!==r.sourceSHA||section.units.filter(v=>v.text===u.text).length!==1||
      J(u.boxes.map(b=>quant([b.x,b.y,b.w,b.h])))!==r.geometrySHA||
      J(await(r.version===2?v2Neighbors:v3Neighbors)(doc,section,r.index))!==r.neighborSHA)return false;
    pieces.push(u.text);
   }
   if(H(pieces.join(' '))!==g.sourceSHA)return false;
  }
  return true;
 }catch{return false;}
}

// Exact reviewed targets remain supplemental; this exercises the existing
// application reading adapter on actual source rows with synthetic current
// revision/correction inputs, not a browser or a new authority path.
export async function verifyCornellReviewedPage({doc,args,token,proof,entry}){
 const page=locators.pages.find(p=>p.page===args.section.p);
 if(args.edition!==locators.edition)return {groups:0,negatives:0,restored:0};
 assert.ok(page&&await verifyCornellHeldPage({doc,raw:args.raw,section:args.section}));
 assert.equal(entry.nativeGroups,true);assert.equal(Object.hasOwn(entry,'primaryGroups'),false);
 assert.equal(proof.readings.length,page.members.length);
 const aliases=new Set((entry.legacyCompleteGroups??[]).map(g=>g.sourceSHA)),unaliased=page.members.filter(m=>!aliases.has(m.sourceSHA));
 for(const m of page.members)assert.equal(proof.readings.filter(r=>r.sourceSHA===m.sourceSHA).length,1);
 assert.equal(proof.affected,page.members.reduce((n,m)=>n+m.rows.length,0));
 assert.deepEqual(proof.affectedRows,page.members.flatMap(m=>m.rows.map(({index,sourceSHA})=>({index,sourceSHA}))));
 assert.equal(readPublicReconstructedPrimaryGroups(proof,{edition:args.edition,section:args.section,sections:doc.sections}),null);
 assert.equal(sealPublicReconstructedBodyDocument(token,doc.sections),false);
 let negatives=0;
 const micro=page.members.find(m=>m.sourceSHA==='c3062879b15dbf906f789cbe4a6ef988b2dbd7933140da6c65a7897cfb488f66');
 if(micro){
  const targets=micro.rows.flatMap(r=>args.section.units[r.index].boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]}))),open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS,...extra}),opts={source:args.source,sourceSha:args.edition,pageNumber:args.section.p,displayRotation:0,open,OPS,current:()=>true},oldStages=[];
  assert.equal(await prepareDisplayBoundPageOmission({...opts,targets,onStage:x=>oldStages.push(x)}),null);assert.equal(oldStages.at(-1),'source-glyph-group');
  for(const [rows,count] of [[targets,3],[[targets[1]],1]]){
   const q=await prepareAdaptiveMicroUnitSourceOmission({...opts,targets:rows});assert.ok(q);assert.equal(q.binding.microUnitIdentityCount,count);assert.equal(q.binding.paintAuthority,false);assert.ok(q.binding.selectedRawSHAs.length===rows.length);
   const graph=await proveNativeOriginalResourcePreservation({omission:q,source:args.source,sourceSha:args.edition,candidate:q.bytes,selectedPage:args.section.p,current:()=>true});assert.equal(graph?.originalRefs,440);assert.equal(graph.candidateSHA,q.binding.sha);
  }
  const changed=targets.map((t,i)=>i===1?{...t,original:t.original.replace('μm','nm')}:t);
  assert.equal(await prepareAdaptiveMicroUnitSourceOmission({...opts,targets:changed}),null);
 }
 for(const [i,m] of page.members.entries()){
  const reading=proof.readings[i],record=entry.members[i];
  assert.equal(record.sourceSHA,m.sourceSHA);assert.equal(H(reading.source),m.sourceSHA);
  assert.equal(H(reading.target),currentCornellTarget(m));assert.equal(record.targetSHA,currentCornellTarget(m));
  assert.deepEqual(record.nativeIndices??[record.index],m.rows.map(r=>r.index));
  assert.deepEqual(translationIssues(reading.source,reading.target,true),[]);
  assert.ok(printedNumericInvariant(reading.source,reading.target).exact&&admitsDomainSentence(reading.source,reading.target));
  assert.equal(reading.sourceOnly,true);assert.equal(reading.ownerApproved,false);assert.equal(reading.automaticStore,false);assert.equal(reading.paintAuthority,false);
  for(const r of m.rows){const u=args.section.units[r.index],orig=u.orig;u.orig='foreign';assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);u.orig=orig;negatives+=2;}
 }
 const section=args.section,cloned={...section,units:section.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))},sections=doc.sections.slice();sections[section.p-1]=cloned;
 const restoredArgs={...args,raw:structuredClone(args.raw),section:cloned,sections};
 const restoredToken=await preparePublicReconstructedBodyReading(restoredArgs),restored=readPublicReconstructedBodyReading(restoredToken);
 assert.ok(restored);assert.deepEqual(restored.readings.map(r=>[H(r.source),H(r.target)]),unaliased.map(m=>[m.sourceSHA,currentCornellTarget(m)]));
 assert.equal(readPublicReconstructedPrimaryGroups(restored,{edition:args.edition,section:cloned,sections}),null);
 const part=cloned.units.pop();assert.equal(await preparePublicReconstructedBodyReading(restoredArgs),null);cloned.units.push(part);negatives++;
 const wrong=new Uint8Array(args.source);wrong[0]^=1;assert.equal(await preparePublicReconstructedBodyReading({...args,source:wrong}),null);negatives++;
 assert.equal(await preparePublicReconstructedBodyReading({...args,edition:'0'.repeat(64)}),null);negatives++;
 const altered=structuredClone(reconstructedCatalog),changed=altered.find(g=>g.edition===args.edition&&g.page===section.p);changed.members[0].target+=' 999';
 const compile=await compileReconstructedFixture();
 const bad=compile(altered).preparePublicReconstructedBodyReading;
 assert.equal(await bad(args),null);negatives++;
 // Fresh and restored reading-only adapter, no replacement of ordinary body,
 // malformed partial body and explicit scoped correction rejected.
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);assert.ok(a>=0&&b>a);
 let revision=0,override=false;
 const bindings={coverageRevision:()=>[revision],termsFor:()=>new Map(),memoryScopeFor:()=> 'litho',fileCorrectionScope:()=> 'litho:document-'+args.edition,scopeFor:()=> 'litho',
  sourceConflictFor:()=>false,findScopedCorrection:()=>override?'explicit correction':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readPublicPrimaryBodyReading:()=>null};
 const run=new Function(...Object.keys(bindings),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(bindings));
 for(const [sourceSection,graph,sourceToken] of [[section,doc.sections,token],[cloned,sections,restoredToken]]){
  const body={label:sourceSection.label,lines:sourceSection.units.map(u=>u.text),result:sourceSection.units.map(u=>u.orig)};
  const job={doc:{fileDigest:args.edition,sections:graph,publicReconstructedBodyReadingAt:p=>p===section.p?readPublicReconstructedBodyReading(sourceToken):null},sections:[body]};
  const original=J(body),card=await run(job,body);assert.ok(card?.current());assert.deepEqual(card.section.result.map(H),unaliased.map(currentCornellTarget));assert.equal(J(body),original);
  const tail=body.result.pop();assert.equal(await run(job,body),null);body.result.push(tail);negatives++;
  override=true;assert.equal(await run(job,body),null);override=false;negatives++;
  revision++;assert.equal(card.current(),false);negatives++;
 }
 assert.ok(readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading(args)));
 return {groups:page.members.length,negatives,restored:1};
}

export async function proveCornellHeldSources(root,{expectedReading=true}={}){
 const fixtureRoot=await realpath(resolve(root)),manifest=await readFile(join(fixtureRoot,'manifest.json'));
 assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const entry=JSON.parse(manifest).rows.filter(x=>x.id==='asml-cornell-stepper-training');
 assert.equal(entry.length,1);assert.equal(entry[0].sha256,locators.edition);assert.equal(entry[0].pages,locators.pageCount);
 const sourcePath=join(fixtureRoot,'fixtures',entry[0].id+'.pdf'),stat=await lstat(sourcePath);
 assert.ok(stat.isFile()&&!stat.isSymbolicLink()&&await realpath(sourcePath)===sourcePath);
 const bytes=new Uint8Array(await readFile(sourcePath));
 assert.equal(bytes.length,entry[0].bytes);assert.equal(H(bytes),locators.edition);
 const task=getDocument({data:bytes.slice(),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 const doc={fileDigest:locators.edition,sections:[]},rawPages=[];let negatives=0,readings=0,restored=0;
 try{
  const pdf=await task.promise;assert.equal(pdf.numPages,locators.pageCount);
  for(let p=1;p<=pdf.numPages;p++){
   const pg=await pdf.getPage(p);
   try{const raw=await pg.getTextContent();rawPages.push(raw);doc.sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);}
   finally{pg.cleanup();}
  }
  for(const page of locators.pages){
   const section=doc.sections[page.page-1],raw=rawPages[page.page-1],args={doc,raw,section};
   assert.equal(await verifyCornellHeldPage(args),true);
   const actualArgs={source:bytes,edition:locators.edition,pageCount:locators.pageCount,raw,section,sections:doc.sections};
   const token=await preparePublicReconstructedBodyReading(actualArgs);
   if(!expectedReading){assert.equal(token,null);continue;}
   const proof=readPublicReconstructedBodyReading(token);assert.ok(proof,'exact reviewed reading must be available');
   const result=await verifyCornellReviewedPage({doc,args:actualArgs,token,proof,entry:reconstructedCatalog.find(g=>g.edition===locators.edition&&g.page===section.p)});
   readings+=result.groups;negatives+=result.negatives;restored+=result.restored;
   const first=page.members[0].rows[0].index,unit=section.units[first],orig=unit.orig,text=unit.text;
   unit.orig='foreign';assert.equal(await verifyCornellHeldPage(args),false);unit.orig=orig;negatives++;
   unit.orig=unit.text='foreign';assert.equal(await verifyCornellHeldPage(args),false);unit.orig=orig;unit.text=text;negatives++;
   const box=unit.boxes[0],x=box.x;box.x+=0.5;assert.equal(await verifyCornellHeldPage(args),false);box.x=x;negatives++;
   const item=raw.items.find(i=>i.str.length),rawText=item.str;item.str+='!';assert.equal(await verifyCornellHeldPage(args),false);item.str=rawText;negatives++;
   assert.equal(await verifyCornellHeldPage({...args,doc:{...doc,fileDigest:'0'.repeat(64)}}),false);negatives++;
   const copy=structuredClone(page);copy.members[0].rows.push(copy.members[0].rows[0]);assert.equal(verifyCornellLocatorPartition(copy),false);negatives++;
   for(const member of page.members.filter(m=>m.rows.length===2)){
    const changed=structuredClone(page),m=changed.members.find(g=>g.sourceSHA===member.sourceSHA);m.rows.reverse();assert.equal(verifyCornellLocatorPartition(changed),false);negatives++;
    const second=section.units[member.rows[1].index],prior=second.text;second.text=second.orig='foreign';assert.equal(await verifyCornellHeldPage(args),false);second.text=second.orig=prior;negatives++;
   }
   assert.equal(await verifyCornellHeldPage(args),true);
  }
 }finally{await task.destroy();}
 const groups=locators.pages.flatMap(p=>p.members);
 assert.equal(groups.length,16);assert.equal(groups.flatMap(g=>g.rows).length,20);
 assert.equal(locators.semanticApproval,false);assert.equal(locators.ownerApproved,false);
 if(expectedReading)assert.equal(readings,16);else assert.equal(readings,0);
 return {cornellHeldSourceLocators:{pages:locators.pages.length,groups:groups.length,physicalRows:20,reviewedReadings:readings,sourceOnlyRestorePages:restored,negatives,sourceOnly:true,ownerApproved:false,paintAuthority:false,automaticStore:false,model:0}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)console.log(JSON.stringify(await proveCornellHeldSources(process.argv[2])));

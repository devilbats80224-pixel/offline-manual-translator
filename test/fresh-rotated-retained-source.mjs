import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {registerHooks} from 'node:module';
// Actual original source SHOW proof must work in the clean-derived product,
// where historical whole-body draft/alignment catalogues are absent.
const hook=registerHooks({load(url,ctx,next){
 if(url.endsWith('/src/public-retained-reading-alignment.json'))return{format:'json',source:JSON.stringify({schema:'public-exact-retained-source-alignment-v1',sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,rows:[],existingRecoveredGroups:[],directRows:[],currentRecoveredReadingClearances:[],currentRetainedOperationalCorrections:[]}),shortCircuit:true};
 if(url.endsWith('/src/public-historical-draft-catalog.json'))return{format:'json',source:JSON.stringify({schema:'public-exact-historical-draft-v1',approval:'unapproved-draft',automaticStore:false,paintAuthority:false,rows:[],recoveredGroups:[],separateDispositions:{},bulkDraftMeta:{}}),shortCircuit:true};return next(url,ctx);
}});
const {prepareFreshRotatedRetainedSource,bindFreshRotatedRetainedDocument,readFreshRotatedRetainedSource,projectFreshRotatedRetainedBody}=await import('../src/ordinary-rotated-preview-source.mjs');
const {readRetainedReadingCoverage,readCurrentRetainedOrdinaryGroups}=await import('../src/retained-reading-alignment.mjs');
const {prepareBundledHistoricalDraftPage}=await import('../src/public-historical-draft-reading.mjs');
const {lookupReviewedPdfPage}=await import('../src/reviewed-pdf-reuse.mjs');hook.deregister();
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const bytes=await readFile(process.argv[2]),sha=createHash('sha256').update(bytes).digest('hex'),pack=packs.find(q=>q.id==='foamtec-04');
assert.equal(sha,pack.rawSHA);assert.equal(bytes.length,pack.rawBytes);
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),commitStart=app.indexOf('const freshRotatedCommitted='),commitEnd=app.indexOf('const fullRawTokens=',commitStart),commit=new Function('drafts','j','s','entry','associationRows','projectFreshRotatedRetainedBody','focus','syntheticPublic','immediateWholeOwners','readFreshRotatedRetainedSource','noteImmediateSemanticComparison',app.slice(commitStart,commitEnd));
assert.ok(commitStart>=0&&commitEnd>commitStart);
const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS});
try{
 const pdf=await task.promise,doc={fileDigest:sha,sections:Array(pdf.numPages)},proof=[],projectedBody=[];let readingGroups=0,readingMembers=0;
 for(const n of [1,2,3]){
  const page=await pdf.getPage(n),raw=await page.getTextContent(),view=page.getViewport({scale:1}),list=await page.getOperatorList(),{section}=await extractNativePdfPageText({pg:page,raw,view,p:n,OPS});doc.sections[n-1]=section;
  const groups=prepareFreshRotatedRetainedSource({edition:sha,section,page,raw,list,OPS,viewport:view});assert.ok(groups,'whole current group proof missing p'+n);
  assert.equal(groups.length,2);assert.ok(groups.every(g=>g.approvedSourceCandidate?.current()));
  const priorLegacy=prepareBundledHistoricalDraftPage({doc,section,terms:new Map(),maintenance:true,current:()=>true,blocked:()=>false});
  assert.equal(priorLegacy?.readRecoveredGroups().length??0,0,'old ordinary historical path cannot admit rotated raw ownership');
  const legacy=await lookupReviewedPdfPage(sha,n,section.units);assert.equal(groups.flatMap(g=>g.indices).filter(i=>legacy.has(section.units[i])).length,0);assert.ok(groups.every(g=>g.current()&&g.paintAuthority===false&&g.saveAuthority===false&&g.automaticStore===false));
  page.cleanup();assert.equal(readFreshRotatedRetainedSource(doc,section).length,0);assert.equal(bindFreshRotatedRetainedDocument(doc),true);assert.equal(readFreshRotatedRetainedSource(doc,section),groups);assert.equal(readFreshRotatedRetainedSource({...doc},section).length,0);assert.equal(bindFreshRotatedRetainedDocument({...doc}),false);
  const row={label:section.label,lines:section.units.map(u=>u.orig),result:section.units.map(u=>u.orig),unresolved:section.units.map(()=>true),review:true};
  const selected=new Map(groups.flatMap(g=>g.indices.map(i=>[i,g]))),drafts=section.units.map((u,i)=>({u,freshRotatedGroup:selected.get(i),fallbackCurrent:()=>true})),associationRows=section.units.map((u,i)=>Object.freeze({unit:u,source:u.orig,target:u.orig,disposition:'untranslated'}));
  const nativeOnly=section.units.findIndex((u,i)=>!selected.has(i));
  if(nativeOnly>=0){row.result[nativeOnly]='對照';row.unresolved[nativeOnly]=false;associationRows[nativeOnly]=Object.freeze({...associationRows[nativeOnly],target:'對照',disposition:'not-verified'});}
  const entry={...row,result:row.result.slice(),unresolved:row.unresolved.slice()},job={doc,incomplete:selected.size};
  const compared=[];commit(drafts,job,section,entry,associationRows,projectFreshRotatedRetainedBody,false,false,new Set(),readFreshRotatedRetainedSource,(_j,e)=>compared.push(e));assert.equal(compared.length,groups.length);
  assert.equal(job.incomplete,0);assert.equal(entry.retainedReadingAlignment.groups.length,groups.length);
  for(const [i,g] of selected){assert.equal(associationRows[i].disposition,'source-only');assert.equal(associationRows[i].target,entry.result[i]);}
  if(nativeOnly>=0){assert.equal(associationRows[nativeOnly].target,'對照');assert.equal(entry.result[nativeOnly],'對照');}
  const projected=projectFreshRotatedRetainedBody({doc,section,row,groups,current:()=>true});
  assert.equal(projected.retainedReadingAlignment.groups.length,2);projectedBody[n-1]=projected;const placement=readCurrentRetainedOrdinaryGroups({doc,page:n,body:projectedBody,current:()=>true});assert.equal(placement.length,groups.length);assert.ok(placement.every(g=>g.current()&&g.disposition==='reading-complete'&&!g.paintAuthority));readingGroups+=placement.length;readingMembers+=placement.flatMap(g=>g.indices).length;
  for(const g of groups){assert.equal(projected.result[g.indices[0]],g.target);assert.ok(g.indices.slice(1).every(i=>projected.result[i]===''));assert.ok(g.indices.every(i=>section.units[i].tr===null&&projected.unresolved[i]));}
  const blocked=projectFreshRotatedRetainedBody({doc,section,row,groups,current:()=>true,blocked:i=>groups[0].indices.includes(i)});assert.equal(blocked.retainedReadingAlignment?.groups.length??0,1);
  assert.equal(readFreshRotatedRetainedSource({...doc,fileDigest:'0'.repeat(64)},section).length,0);
  const stale=raw.items[0].str;raw.items[0].str='changed';assert.equal(readFreshRotatedRetainedSource(doc,section).length,0);assert.ok(placement.every(g=>!g.current()));assert.equal(readCurrentRetainedOrdinaryGroups({doc,page:n,body:projectedBody,current:()=>true}).length,0);raw.items[0].str=stale;assert.equal(readFreshRotatedRetainedSource(doc,section).length,0);
  proof.push({page:n,groups:groups.map(g=>({members:g.indices.length,sourceSHA:g.sourceSHA,targetSHA:g.targetSHA})),sourceOnly:true});
 }
 const summary=readRetainedReadingCoverage({edition:sha,body:projectedBody});assert.equal(readingGroups,6);assert.equal(readingMembers,40);assert.equal(summary.groups,0,'revoked raw source cannot retain reading authority');console.log(JSON.stringify({groups:readingGroups,members:readingMembers,revokedGroups:summary.groups,proof}));
}finally{await task.destroy();}

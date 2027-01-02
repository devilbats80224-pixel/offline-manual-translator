// Actual canonical fixture, source-only, no renderer/translation/model.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';import {createHash} from 'node:crypto';import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,splitClipCandidateUnits,currentNativeDamagedClipCandidate,mayHaveSplitClipNativeRows} from '../src/native-split-clip-runtime.mjs';
import {readBundledDraftResult,readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
import {captureRetainedDamagedSourceDraftPlan} from '../src/retained-draft-local-overrides.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const expected=[[0,4,5,9,11],[0,3,4,5,8],[0,2,4,5],[0,2,3,4,5],[0,2,3,4],[0,2,6],[0,5,7,11]];
export async function verifyRetainedDamagedDraftSourceFixture(root){
 const filename=path.join(root,'fixtures','tel-oxs-appnote.pdf');assert.equal(await realpath(filename),filename);
 const bytes=await readFile(filename),sha=createHash('sha256').update(bytes).digest('hex'),pack=packs.find(x=>x.id==='tel-oxs-appnote');assert.equal(sha,pack.rawSHA);assert.equal(bytes.length,pack.rawBytes);
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 const sections=[],tokens=new Map();try{const pdf=await task.promise;assert.equal(pdf.numPages,7);
  for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});sections.push(section);assert.ok(mayHaveSplitClipNativeRows(section));const token=captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS});assert.ok(token);tokens.set(p,token);pg.cleanup();}
  const doc={fileDigest:sha,sections,nativeSplitClipCandidatesAt:p=>splitClipCandidateUnits(tokens.get(p),doc,sections[p-1])};
  for(const [p,token] of tokens)assert.ok(bindSplitClipNativePage(token,doc,sha));
  const active=readBundledDraftResult({source:{id:pack.id,key:pack.edition},origin:verifiedCanonicalPublicSourceOrigin(sha,bytes.length,7),sections,recipe:pack.recipe});assert.ok(active);
  // Verify the exact current source-derived archive and historical damaged
  // source readings independently. Old physical source has not changed;
  // the ordinary active archive intentionally projects refined targets.
  const activeOverrides={body:active.body.map(r=>r.lines.map(()=>null)),images:active.images.map(r=>r.lines.map(()=>null))};
  assert.deepEqual(active.completedFramePages,[1,2,3,4,5,6,7]);{
   const ordinary=captureRetainedDamagedSourceDraftPlan({doc,prior:active,overrides:activeOverrides,blocked:()=>false,current:()=>true,archiveEligible:()=>true});
   assert.ok(ordinary?.current());for(let p=1;p<=7;p++){assert.ok(ordinary.archive(p)?.current());assert.equal(ordinary.has(p,expected[p-1][0]),false);}
  }
  const prior=readEarlyBundledDraft({sha,bytes:bytes.length,recipe:pack.recipe,frames:[]});assert.ok(prior);
  const overrides={body:prior.body.map(r=>r.lines.map(()=>null))},args={doc,prior,overrides,blocked:()=>false,current:()=>true};
  const proof=captureRetainedDamagedSourceDraftPlan(args);assert.ok(proof?.current());let candidates=0,ordinary=0,unresolved=0;
  for(const [i,s] of sections.entries()){assert.deepEqual(doc.nativeSplitClipCandidatesAt(s.p).map(u=>s.units.indexOf(u)),expected[i]);for(const [ordinal,u] of s.units.entries()){
   assert.equal(u.tr,null);const r=proof.read(s.p,ordinal);if(!expected[i].includes(ordinal)){assert.equal(r,null);ordinary++;continue;}
   assert.ok(currentNativeDamagedClipCandidate(doc,s,u));assert.equal(proof.sourceBlocked(u.orig),true);assert.equal(r.source,u.orig);assert.equal(r.target,prior.body[i].result[ordinal]);assert.equal(r.paintAuthority,false);assert.equal(r.semanticApproved,false);assert.equal(r.automaticStore,false);assert.equal(r.saveAuthority,false);candidates++;if(r.unresolved)unresolved++;
  }}assert.equal(candidates,30);assert.equal(ordinary,43);assert.equal(unresolved,2);assert.equal(prior.images.length,7);
  const u=sections[0].units[0],target=prior.body[0].result[0];
  assert.equal(captureRetainedDamagedSourceDraftPlan({...args,blocked:x=>x===u.orig}),null);overrides.body[0][0]={manual:'其他'};assert.equal(captureRetainedDamagedSourceDraftPlan(args),null);overrides.body[0][0]=null;
  assert.equal(captureRetainedDamagedSourceDraftPlan({...args,prior:{...prior}}),null);prior.body[0].result[0]='其他';assert.equal(proof.current(),false);prior.body[0].result[0]=target;assert.equal(proof.current(),false);
  const revised=captureRetainedDamagedSourceDraftPlan(args);assert.ok(revised?.current());u.tr=target;assert.equal(revised.current(),false);u.tr=null;assert.equal(revised.current(),false);
  return {candidates,ordinary,unresolved,images:7,sourceOnly:true,paintAuthority:false,automaticStore:false};
 }finally{await task.destroy();}
}

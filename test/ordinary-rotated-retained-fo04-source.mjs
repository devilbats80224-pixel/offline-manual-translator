import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,splitClipCandidateUnits,currentNativeRotatedClipCandidate,mayHaveSplitClipNativeRows} from '../src/native-split-clip-runtime.mjs';
import {readBundledDraftResult} from '../src/reviewed-results-pack.mjs';
import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
import {captureRetainedDamagedSourceDraftPlan} from '../src/retained-draft-local-overrides.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const bytes=await readFile(process.argv[2]),sha=createHash('sha256').update(bytes).digest('hex'),pack=packs.find(x=>x.id==='foamtec-04');assert.equal(sha,pack.rawSHA);assert.equal(bytes.length,pack.rawBytes);
const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS}),sections=[],tokens=new Map();
try{
 const pdf=await task.promise;assert.equal(pdf.numPages,11);
 for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});sections.push(section);if(mayHaveSplitClipNativeRows(section)){const token=captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS});if(token)tokens.set(p,token);}pg.cleanup();}
 const doc={fileDigest:sha,sections,nativeSplitClipCandidatesAt:p=>splitClipCandidateUnits(tokens.get(p),doc,sections[p-1])};for(const t of tokens.values())assert.ok(bindSplitClipNativePage(t,doc,sha));
 const prior=readBundledDraftResult({source:{id:pack.id,key:pack.edition},origin:verifiedCanonicalPublicSourceOrigin(sha,bytes.length,11),sections,recipe:pack.recipe});assert.ok(prior);
 const overrides={body:prior.body.map(r=>r.lines.map(()=>null))},args={doc,prior,overrides,blocked:()=>false,current:()=>true},plan=captureRetainedDamagedSourceDraftPlan(args);
 const selected=sections.flatMap(s=>doc.nativeSplitClipCandidatesAt(s.p).map(u=>({p:s.p,ordinal:s.units.indexOf(u),u,s})));
 assert.deepEqual(selected.map(({p,ordinal})=>[p,ordinal]),[[2,9],[3,7],[3,12],[4,10],[5,10],[5,14],[6,3],[6,8],[7,4],[8,8],[9,21],[10,3],[10,11],[11,4],[11,11],[11,15]]);assert.ok(plan?.current());for(const r of selected){assert.equal(currentNativeRotatedClipCandidate(doc,r.s,r.u),true);assert.equal(plan.rotated(r.p,r.ordinal),true);assert.equal(plan.has(r.p,r.ordinal),false);assert.equal(plan.read(r.p,r.ordinal),null);assert.equal(prior.body[r.p-1].unresolved[r.ordinal],true);assert.equal(r.u.tr,null);}
 const r=selected[0];assert.equal(captureRetainedDamagedSourceDraftPlan({...args,blocked:s=>s===r.u.orig}),null);
 overrides.body[r.p-1][r.ordinal]={manual:'其他'};assert.equal(plan.current(),false);assert.equal(captureRetainedDamagedSourceDraftPlan(args),null);
 console.log(JSON.stringify({sourceSHA:sha,pages:11,selected:selected.map(({p,ordinal})=>[p,ordinal]),sourceOnly:true,paintAuthority:false,renderedPages:0}));
}finally{await task.destroy();}

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {captureDocumentSourceContext,captureImageCoverageContext,pageSourceContextCurrent} from '../src/upload-coverage.mjs';
import {verifiedPageDraft} from '../src/page-draft-revision.mjs';
import {sealTranslationAssociationPage,readTranslationAssociationEvidence} from '../src/translation-time-association.mjs';

const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const start=app.indexOf('        let evidence=reusesAhead.get(i);');
const end=app.indexOf("bodyStage='page-commit';updateBodyProgress(bodyStage);let drafts=revokeStaleFallbackOwnerDrafts",start);
assert.ok(start>=0&&end>start);
// Exercise the exact production selector and current source closure. The
// controlled inference below reproduces page-three revocation while page
// two's first speculative draft is still pending, then the real bounded
// verifiedPageDraft selects its new current revision.
const select=new Function('ctx','return (async()=>{const {j,s,i,signal,reusesAhead,refreshDocumentCatalog,pageRevision,coverageRevision,computePageDrafts,verifiedPageDraft,pageSourceContextCurrent,alternateDocumentContext}=ctx;let cancelled=false;'+app.slice(start,end)+'return {evidence,associationDoc,associationRevision,associationToken,currentAssociation};})()');
function setup(){
 const sections=Array.from({length:3},(_,i)=>({p:i+1,units:[{text:'Invented source '+i,orig:'Invented source '+i,boxes:[{x:10,y:20,w:100,h:12}]}]}));
 const doc={fileDigest:'a'.repeat(64),sections,renderComparison(){}},j={doc},s=sections[1],i=1;
 const whole=captureDocumentSourceContext(doc),signal=new AbortController().signal;
 assert.ok(whole);
 let revision=['old correction'],recomputes=0;
 const make=guarded=>({revision:revision.slice(),guarded,drafts:[{target:revision[0]}],association:{doc,section:s,revision:revision.slice(),token:captureImageCoverageContext(doc,s.p,revision,whole)}});
 const old=make(true),reusesAhead=new Map([[i,old]]);
 const ctx={j,s,i,signal,reusesAhead,refreshDocumentCatalog:()=>{},pageRevision:()=>revision.slice(),coverageRevision:()=>revision.slice(),verifiedPageDraft,pageSourceContextCurrent,alternateDocumentContext:whole,computePageDrafts:async(n,count)=>{assert.equal(n,i);assert.equal(count,1);recomputes++;reusesAhead.set(n,make(false));}};
 return {doc,s,old,ctx,make,recomputes:()=>recomputes,revise:v=>revision=[v]};
}
test('revoked ahead draft cannot strand publication on previous association token; selected plan exact reproof',async()=>{
 const x=setup();x.revise('fresh corrected reading');
 assert.equal(pageSourceContextCurrent(x.old.association.token,x.doc,x.s.p,x.ctx.coverageRevision(x.ctx.j)),false,'old loop token fails after real revocation');
 const p=await select(x.ctx);assert.equal(x.recomputes(),1);assert.equal(p.evidence.drafts[0].target,'fresh corrected reading');assert.notEqual(p.associationToken,x.old.association.token);assert.equal(p.currentAssociation(),true);
 const entry={lines:x.s.units.map(u=>u.text),result:['新譯文']},rows=[{unit:x.s.units[0],source:entry.lines[0],target:entry.result[0],disposition:'not-verified'}];
 assert.equal(await sealTranslationAssociationPage({doc:p.associationDoc,section:x.s,entry,rows,token:p.associationToken,revision:p.associationRevision,readRevision:()=>x.ctx.coverageRevision(x.ctx.j),current:p.currentAssociation,verify:()=>false}),true);
 x.revise('revoked again');assert.equal(p.currentAssociation(),false);assert.deepEqual(readTranslationAssociationEvidence(x.doc,[{},entry]),[]);
});
test('selected proof cannot be recaptured after source drift, foreign page or changed coverage revision',async()=>{
 const x=setup();x.revise('fresh');x.s.units[0].boxes[0].x++;await assert.rejects(select(x.ctx),/譯文關聯來源或詞庫已變動/);
 const y=setup();y.ctx.reusesAhead.get(y.ctx.i).association.section=y.doc.sections[0];await assert.rejects(select(y.ctx),/譯文關聯來源或詞庫已變動/);
 const z=setup();z.ctx.coverageRevision=()=>['foreign independent options'];await assert.rejects(select(z.ctx),/譯文關聯來源或詞庫已變動/);
 const m=setup();delete m.ctx.reusesAhead.get(m.ctx.i).association;await assert.rejects(select(m.ctx),/譯文關聯來源或詞庫已變動/);
});
test('unchanged ahead page retains its exact initial token and does not run an unnecessary retry',async()=>{
 const x=setup(),p=await select(x.ctx);assert.equal(x.recomputes(),0);assert.equal(p.associationToken,x.old.association.token);assert.equal(p.currentAssociation(),true);
});

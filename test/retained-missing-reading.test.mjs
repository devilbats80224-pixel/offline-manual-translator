import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
test('real retained restore loop no longer abandons genuinely missing ordinary source',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const part=app.slice(app.indexOf('async function restoreBundledDraftReading'),app.indexOf('async function prepareLazyDraftPage'));
 assert.match(part,/if\(unresolved\[k\]\)\{\s*const fresh=await resolveRetainedMissingBodyDraft/u);
 assert.match(part,/if\(fresh\)\{result\[k\]=fresh.text;unresolved\[k\]=false;[\s\S]*?stage.push\(\{u,text:fresh.text\}\)/u);
});
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,captureNativeItemOwnershipRowsForDocument} from '../src/native-item-ownership.mjs';
import {createHash} from 'node:crypto';
import {resolveRetainedMissingBodyDraft,resolveRetainedKnownBodyReading} from '../src/retained-missing-body-reading.mjs';
const en='Keep the chamber dry for 5 minutes.',zh='使腔室保持乾燥 5 分鐘。';
async function fixture(source=en){
 const pdf=await PDFDocument.create({updateMetadata:false}),font=await pdf.embedFont(StandardFonts.Helvetica);
 pdf.addPage([Math.max(400,source.length*8),200]).drawText(source,{x:30,y:100,font,size:12});
 const bytes=await pdf.save(),edition=createHash('sha256').update(bytes).digest('hex'),task=getDocument({data:bytes.slice(),verbosity:VerbosityLevel.ERRORS}),pg=await (await task.promise).getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS});
 const sections=[section],doc={fileDigest:edition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},unit=section.units[0],owner=captureNativeItemOwnershipRowsForDocument(doc,1,[0])?.get(0);assert.equal(unit.orig,source);assert.ok(owner?.current());
 let active=true,calls=0;const job={doc};
 const args={job,doc,section,ordinal:0,unit,owner,context:{maintenanceContext:true,nativePageLines:[source]},revisionKey:'exact-revision',unresolved:true,excluded:false,recorded:source,installedSourceCurrent:()=>true,current:()=>active,resolve:async()=>{calls++;return {text:zh,caution:true};}};
 return {args,calls:()=>calls,revoke:()=>active=false,close:()=>task.destroy()};
}
test('actual intact native source resolves once, including concurrent restore; preserves review-only provenance and numeric source',async()=>{
 const f=await fixture();try{
 const [a,b]=await Promise.all([resolveRetainedMissingBodyDraft(f.args),resolveRetainedMissingBodyDraft(f.args)]);
 assert.ok(a);assert.equal(a.text,zh);assert.equal(a, b);assert.equal(f.calls(),1);assert.ok(a.caution&&a.review&&a.sourceOnly);assert.equal(a.automaticStore,false);assert.equal(a.paintAuthority,false);
 assert.equal(await resolveRetainedMissingBodyDraft(f.args),a);assert.equal(f.calls(),1);
 f.revoke();assert.equal(await resolveRetainedMissingBodyDraft(f.args),null);
 }finally{await f.close();}
});
test('no requests for complete, existing Chinese, grouped, absent exact source, forged or stale ordinary owner; failed output not retried',async()=>{
 const f=await fixture();try{
 for(const changed of [{unresolved:false},{recorded:zh},{excluded:true},{installedSourceCurrent:()=>false},{owner:null},{current:()=>false}])assert.equal(await resolveRetainedMissingBodyDraft({...f.args,...changed}),null);
 assert.equal(f.calls(),0);
 let bad=0;const args={...f.args,revisionKey:'bad-revision',resolve:async()=>{bad++;return {text:'使腔室保持乾燥 6 分鐘。'};}};
 assert.equal(await resolveRetainedMissingBodyDraft(args),null);assert.equal(await resolveRetainedMissingBodyDraft(args),null);assert.equal(bad,1);
 let stale=0;assert.equal(await resolveRetainedMissingBodyDraft({...f.args,revisionKey:'changed-during-provider',resolve:async()=>{stale++;f.revoke();return {text:zh};}}),null);assert.equal(stale,1);
 }finally{await f.close();}
});
test('actual restore branch publishes one accepted target only, with explicit unresolved failure',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),span=app.slice(app.indexOf('async function restoreBundledDraftReading'),app.indexOf('async function prepareLazyDraftPage')),a=span.indexOf('if(unresolved[k]){\n    const fresh=await resolveRetainedMissingBodyDraft'),b=span.indexOf('if(currentFilenameFooter',a);assert.ok(a>=0&&b>a);
 const branch=span.slice(a,b),run=new Function('v','resolver','return (async()=>{ const {job:j,doc,section:s,unit:u,context,owner}=v;const k=0,scope="",exactScope="",prior={},missingOwners=new Map([[0,owner]]),missingExcluded=new Set(),grouped=new Set(),special=null,change=null,missingRevision=v.revisionKey,blocked=()=>false,specialPlan={has:()=>false,rotated:()=>false},activePrivateEntriesFor=()=>[],reviewedMemoryOverridePresent=()=>false,recorded=v.recorded,retainedInstalledBodySource=v.installedSourceCurrent,valid=v.current,recoverThroughLocalPublicReference=v.resolve,resolveRetainedMissingBodyDraft=resolver,result=[recorded],unresolved=[true],stage=[];let caution=false,kept=0;for(let n=0;n<1;n++){'+branch+'}return {result,unresolved,stage,caution,kept};})()');
 const f=await fixture();try{
 const ok=await run(f.args,resolveRetainedMissingBodyDraft);assert.deepEqual(ok.result,[zh]);assert.deepEqual(ok.unresolved,[false]);assert.equal(ok.stage.length,1);assert.equal(ok.stage[0].u,f.args.unit);assert.equal(ok.kept,0);assert.equal(f.calls(),1);
 const held=await run({...f.args,revisionKey:'failed-provider',resolve:async()=>({text:en,untranslated:true})},resolveRetainedMissingBodyDraft);assert.deepEqual(held.result,[en]);assert.deepEqual(held.unresolved,[true]);assert.equal(held.stage.length,0);assert.equal(held.kept,1);
 }finally{await f.close();}
});

test('literal and damaged or rotated source never dispatch an ordinary model',async()=>{
 const literal=await fixture('RIT SMFL');try{assert.equal(await resolveRetainedMissingBodyDraft(literal.args),null);assert.equal(literal.calls(),0);}finally{await literal.close();}
 const f=await fixture();try{
 const u=f.args.unit,original=u.orig;u.orig=u.text=original+'\ufffd';assert.equal(await resolveRetainedMissingBodyDraft({...f.args,recorded:u.orig}),null);assert.equal(f.calls(),0);
 }finally{await f.close();}
 const r=await fixture();try{r.args.section.view.rotation=90;assert.equal(await resolveRetainedMissingBodyDraft(r.args),null);assert.equal(r.calls(),0);}finally{await r.close();}
});

import installedPack from '../src/public-draft-result-pack.json' with {type:'json'};
import {parseGlossary,glossarySeed} from '../src/core.mjs';
test('four actual retained body source rows obtain deterministic current readings from actual native owner without new provider requests',async()=>{
 for(const [id,page,ordinal] of [['foamtec-09',3,14],['foamtec-19',2,13],['foamtec-20',2,15],['foamtec-20',5,9]]){
  const p=installedPack.find(x=>x.id===id),row=p.body[page-1],source=row.lines[ordinal],f=await fixture(source);
  try{
   const args={...f.args,terms:parseGlossary(glossarySeed),context:{...f.args.context,nativePageLines:row.lines,sourceOrdinal:ordinal},recorded:row.result[ordinal]};
   const result=await resolveRetainedKnownBodyReading(args);assert.ok(result,id+' p'+page);assert.equal(f.calls(),0);assert.equal(result.sourceOnly,true);assert.equal(result.paintAuthority,false);assert.equal(await resolveRetainedKnownBodyReading(args),result);
   if(id==='foamtec-20'&&page===2){assert.ok(result.text.includes('豐美國際'));assert.ok(!/。\s*水$/u.test(result.text));}
   f.revoke();assert.equal(await resolveRetainedKnownBodyReading(args),null);
  }finally{await f.close();}
 }
});
test('a semantically accepted historical Han draft cannot cause provider work, but a concretely changed printed value may make exactly one current attempt',async()=>{
 const f=await fixture();try{
  assert.equal(await resolveRetainedMissingBodyDraft({...f.args,recorded:zh,qualityRejected:true}),null);assert.equal(f.calls(),0);
  const args={...f.args,recorded:'使腔室保持乾燥 6 分鐘。',qualityRejected:true};
  assert.ok(await resolveRetainedMissingBodyDraft(args));assert.ok(await resolveRetainedMissingBodyDraft(args));assert.equal(f.calls(),1);
 }finally{await f.close();}
});

test('six previously rejected complete real source texts run through current owner recovery without inference or new authority',async()=>{
 for(const [id,page,ordinal] of [['asml-cornell-stepper-training',4,3],['asml-cornell-stepper-training',5,2],['asml-cornell-stepper-training',6,4],['tel-oxs-sop',2,15],['tel-oxs-sop',2,17],['foamtec-35',2,6]]){
  const p=installedPack.find(x=>x.id===id),row=p.body[page-1],source=row.lines[ordinal],f=await fixture(source);
  try{const args={...f.args,terms:parseGlossary(glossarySeed),context:{...f.args.context,maintenanceContext:!id.includes('cornell'),nativePageLines:row.lines},recorded:row.result[ordinal]};
   const result=await resolveRetainedKnownBodyReading(args);assert.ok(result,id+' p'+page);assert.equal(f.calls(),0);assert.equal(result.sourceOnly,true);assert.equal(result.paintAuthority,false);assert.equal(result.automaticStore,false);assert.equal(await resolveRetainedKnownBodyReading({...args,excluded:true}),null);
   f.revoke();assert.equal(await resolveRetainedKnownBodyReading(args),null);
  }finally{await f.close();}
 }
});
test('ordinary exact current owned method-continuation reading is reusable for display, never strict semantic/native approval',async()=>{const p=installedPack.find(d=>d.id==='foamtec-29'),row=p.body[5],source=row.lines[9],f=await fixture(source);try{const args={...f.args,terms:parseGlossary(glossarySeed),context:{...f.args.context,nativePageLines:row.lines},ordinary:true,recorded:row.result[9]};const r=await resolveRetainedKnownBodyReading(args);assert.ok(r?.sourceOnly);assert.equal(r.text,row.result[9]);assert.equal(r.semanticApproved,false);assert.equal(r.automaticStore,false);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.equal(f.calls(),0);assert.equal(await resolveRetainedKnownBodyReading({...args,ordinary:false}),null);assert.equal(await resolveRetainedKnownBodyReading({...args,excluded:true}),null);const user=new Map(args.terms);Object.defineProperty(user,'userKeys',{value:new Set(['sponge'])});assert.equal(await resolveRetainedKnownBodyReading({...args,terms:user,revisionKey:'user-edit'}),null);f.revoke();assert.equal(await resolveRetainedKnownBodyReading(args),null);}finally{await f.close();}});

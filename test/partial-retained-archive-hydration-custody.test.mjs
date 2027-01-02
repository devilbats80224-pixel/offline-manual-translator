import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import * as api from '../src/reviewed-results-pack.mjs';
test('actual partial source-derived archive survives lazy/real source restoration only with exact raw source and no current overrides',async()=>{
 assert.equal(typeof api.readCurrentSourceDerivedArchiveRestorePage,'function');
 for(const [id,page] of [['foamtec-29',2],['foamtec-29',7],['tel-rie-pc',1],['tel-rie-pc',2],['tel-rie-pc',6],['tel-rie-pc',9],['foamtec-33',4]]){
  const p=packs.find(x=>x.id===id),prior=api.readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),section={...structuredClone(p.nativeSkeleton[page-1]),p:page},current=()=>true;
  const bodyOverrides=prior.body[page-1].lines.map(()=>null),imageOverrides=prior.images[page-1].lines.map(()=>null);
  const input={prior,documentSHA:p.rawSHA,section,bodyOverrides,imageOverrides,blocked:()=>false,current},r=api.readCurrentSourceDerivedArchiveRestorePage(input);
  assert.ok(r?.current(),id+' p'+page);assert.equal(r.body,prior.body[page-1]);assert.equal(r.image,prior.images[page-1]);
  assert.ok((await api.readBundledCompletedVisualFrame(prior,page,{body:r.body,image:r.image,geometry:section.view,current:r.current}))?.current());
  const bad=structuredClone(section);bad.units[0].orig+='changed';assert.equal(api.readCurrentSourceDerivedArchiveRestorePage({...input,section:bad}),null);
  const changed=bodyOverrides.slice();changed[0]={manual:'校正'};assert.equal(api.readCurrentSourceDerivedArchiveRestorePage({...input,bodyOverrides:changed}),null);
  assert.equal(api.readCurrentSourceDerivedArchiveRestorePage({...input,blocked:()=>true}),null);
  assert.equal(api.readCurrentSourceDerivedArchiveRestorePage({...input,documentSHA:'0'.repeat(64)}),null);
  assert.equal(api.readCurrentSourceDerivedArchiveRestorePage({...input,current:()=>false}),null);
 }
});

test('one actual correction invalidates only that source owner, not unrelated independently verified readings from the same page',()=>{
 const p=packs.find(x=>x.id==='foamtec-29'),page=2,prior=api.readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),section={...structuredClone(p.nativeSkeleton[page-1]),p:page};
 const body=prior.body[page-1],bodyOverrides=body.lines.map(()=>null),imageOverrides=prior.images[page-1].lines.map(()=>null);bodyOverrides[0]={manual:'局部修正'};
 const args={prior,documentSHA:p.rawSHA,section,bodyOverrides,imageOverrides,blocked:()=>false,current:()=>true};
 assert.equal(api.readCurrentSourceDerivedArchiveRestorePage(args),null,'changed full frame cannot be reused as whole-page output');
 const retained=api.readCurrentSourceDerivedArchiveUnchangedRows(args);assert.ok(retained?.current());assert.equal(retained.read(0,body.lines[0],body.result[0]),null);
 const kept=body.lines.flatMap((s,i)=>retained.read(i,s,body.result[i])?[i]:[]);assert.ok(kept.length>1);
 const i=kept[0],q=retained.read(i,body.lines[i],body.result[i]);assert.equal(q.target,body.result[i]);assert.equal(q.sourceOnly,true);assert.equal(q.paintAuthority,false);assert.equal(q.saveAuthority,false);
 assert.equal(retained.read(i,body.lines[i],body.result[i]+'wrong'),null);bodyOverrides[i]={manual:'再修改'};assert.equal(retained.read(i,body.lines[i],body.result[i]),null);
 assert.equal(api.readCurrentSourceDerivedArchiveUnchangedRows({...args,prior:{...prior}}),null);
});

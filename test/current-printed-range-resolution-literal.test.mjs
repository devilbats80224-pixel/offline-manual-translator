import test from'node:test';import assert from'node:assert/strict';import{printedNumericInvariant}from'../src/printed-literal-policy.mjs';import packs from'../src/public-draft-result-pack.json' with{type:'json'};
test('actual Arizona range/resolution table cell is preserved verbatim without interpreting ambiguous A',()=>{const s='327um/0.1953125A',units=packs.find(p=>p.id==='kla-arizona-p15').nativeSkeleton[7].units,context={nativePageUnits:units,sourceOrdinal:12};assert.equal(printedNumericInvariant(s,s).exact,false);assert.equal(printedNumericInvariant(s,s,context).exact,true);for(const t of ['327mm/0.1953125A','327um/0.1953124A','327um/0.1953125Å','327um/0.1953125 A','範圍 327um/0.1953125A'])assert.equal(printedNumericInvariant(s,t,context).exact,false,t);const bad=structuredClone(units);bad[11].orig=bad[11].text='Pressure';assert.equal(printedNumericInvariant(s,s,{nativePageUnits:bad,sourceOrdinal:12}).exact,false);});
test('actual source-bound range/resolution and named tool cells are complete printed readings, not English omissions',async()=>{
 const {printedLiteralPolicy}=await import('../src/printed-literal-policy.mjs'),{readApprovedDomainRelation}=await import('../src/approved-domain-relations.mjs'),{inspectOrdinaryVisualPage}=await import('../src/ordinary-visual-completion.mjs');
 const cases=[['kla-arizona-p15',8,12,'327um/0.1953125A'],['foamtec-13',1,11,'*AMAT PRODUCER® CVD']];
 for(const [id,page,i,source] of cases){
  const p=packs.find(x=>x.id===id),native=structuredClone(p.nativeSkeleton[page-1]),lines=native.units.map(u=>u.orig),doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,n)=>n===page-1?native:{})};
  const ctx={documentDigest:p.rawSHA,sourcePage:page,sourceOrdinal:i,nativePageUnits:native.units,nativePageLines:lines,nativeSectionRef:native,nativePageView:native.view,nativePageRotation:0,nativeDocumentRef:doc};
  assert.equal(lines[i],source);assert.equal(printedLiteralPolicy(source,ctx).approved,true,id);assert.equal(readApprovedDomainRelation(source,lines,ctx),source,id);
  const body={lines,result:lines.slice(),unresolved:lines.map(()=>false)},image={lines:[],result:[],unresolved:[]},frame={page,sourceSHA:p.rawSHA,current:()=>true,rows:lines.map((s,rowId)=>({rowId,source:s,translation:s,boxes:[[0,rowId*12,10,rowId*12+10]]})),layout:[],overflow:[]};
  const evidence=()=>inspectOrdinaryVisualPage({page,frame,body,image,nativeSection:native,nativeDocumentRef:doc}).evidence;
  assert.ok(!evidence().bodyReadingHeld.includes(i),id+' same actual literal must clear only its reading hold');
  assert.equal(printedLiteralPolicy(source).approved,false,'unscoped source not accepted as a verified table cell');
  const previous=i-1;native.units[previous].orig=native.units[previous].text=lines[previous]='other field';assert.equal(printedLiteralPolicy(source,ctx).approved,false);assert.ok(evidence().bodyReadingHeld.includes(i),'different field retains hold');
 }
});

test('the exact authored profilometer profile shape is a printed table symbol, never the pronoun I',async()=>{
 const {printedLiteralPolicy}=await import('../src/printed-literal-policy.mjs'),{readApprovedDomainRelation}=await import('../src/approved-domain-relations.mjs'),{screenReading}=await import('../src/upload-coverage.mjs');
 for(const [id,page] of [['kla-arizona-p15',8],['kla-tencor-utah',7]]){
  const p=packs.find(x=>x.id===id),native=structuredClone(p.nativeSkeleton[page-1]),lines=native.units.map(u=>u.orig),source='-I¯I_I-',i=14,ctx={documentDigest:p.rawSHA,sourcePage:page,sourceOrdinal:i,nativePageUnits:native.units,nativePageLines:lines,nativeSectionRef:native,nativePageView:native.view,nativePageRotation:0};
  assert.equal(lines[i],source);assert.equal(printedLiteralPolicy(source,ctx).approved,true,id);assert.equal(readApprovedDomainRelation(source,lines,ctx),source,id);
  assert.equal(screenReading(source,source,ctx).state,'exact-printed-literal');assert.equal(screenReading(source,'-我 我 -我',ctx).state,'quality-screen');
  assert.equal(printedLiteralPolicy(source).approved,false);assert.equal(readApprovedDomainRelation(source,lines),null);
  for(const mutate of [n=>{n.units[13].orig=n.units[13].text='Person'},n=>{n.units[14].boxes[0].x=n.units[13].boxes[0].x},n=>{n.units[14].boxes[0].y++},n=>{n.units[14].boxes[0].noOverlay=true}]){
   const changed=structuredClone(native);mutate(changed);const current={...ctx,nativePageUnits:changed.units,nativePageLines:changed.units.map(u=>u.orig),nativeSectionRef:changed,nativePageView:changed.view};
   assert.equal(readApprovedDomainRelation(source,current.nativePageLines,current),null,id);assert.equal(printedLiteralPolicy(source,current).approved,false);
  }
 }
});

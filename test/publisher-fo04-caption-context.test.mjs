import test from 'node:test';
import assert from 'node:assert/strict';
import {readApprovedDomainRelation,refreshApprovedDomainReading} from '../src/approved-domain-relations.mjs';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
const digest='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c';
const cases=[
 {page:4,prior:'from wet',source:['cleaning','half of','chamber.'],parts:['清潔','半個','Chamber。'],whole:'清潔 Chamber 的一半範圍'},
 {page:7,source:['Slit valve','area before','wet clean.'],parts:['狹縫閥','區域（','濕式清潔前）'],whole:'濕式清潔前的狹縫閥區域'},
 {page:10,source:['Total','amount of','waste'],parts:['廢棄物','總','量'],whole:'廢棄物總量'},
 {page:10,prior:'products for',source:['entire','chamber','clean.'],parts:['整個','Chamber','的清潔作業'],whole:'整個 Chamber 的清潔作業'},
];
const noModel=()=>assert.fail('reviewed public source group unexpectedly invoked model');
test('four real hosted context errors and wording corrections use shared fresh/restore/verification paths',async()=>{
 for(const c of cases){
  const opts={documentDigest:digest,sourcePage:c.page};const lines=[...(c.prior?[c.prior]:[]),...c.source],ctx={...opts,nativePageLines:lines};
  for(const [i,row] of c.source.entries()){
   assert.equal(readApprovedDomainRelation(row,lines,opts),c.parts[i]);
   const fresh=await renderText(row,new Map(),noModel,ctx);assert.equal(fresh.text,c.parts[i]);assert.equal(fresh.verifiedProcedure,true);
   assert.equal(refreshApprovedDomainReading(row,'錯誤舊譯文',lines,opts),c.parts[i]);
   assert.equal(await verifySavedProcedure(row,c.parts[i],new Map(),ctx),true);
  }
  const joined=c.source.join(' '),l=[...(c.prior?[c.prior]:[]),joined],jctx={...opts,nativePageLines:l};
  assert.equal(readApprovedDomainRelation(joined,l,opts),c.whole);
  assert.equal((await renderText(joined,new Map(),noModel,jctx)).text,c.whole);
 }
});
test('foreign digest/page, reordered, missing/duplicated source rows and wrong leading role do not acquire exact caption relation',()=>{
 for(const c of cases){
  const ctx={documentDigest:digest,sourcePage:c.page},lines=[...(c.prior?[c.prior]:[]),...c.source],row=c.source[0],expected=c.parts[0];
  assert.notEqual(readApprovedDomainRelation(row,lines,{...ctx,documentDigest:'f'.repeat(64)}),expected);
  assert.notEqual(readApprovedDomainRelation(row,lines,{...ctx,sourcePage:c.page+1}),expected);
  assert.notEqual(readApprovedDomainRelation(row,lines.slice(0,-1),ctx),expected);
  assert.notEqual(readApprovedDomainRelation(row,[...lines,row],ctx),expected);
  assert.notEqual(readApprovedDomainRelation(row,[...(c.prior?[c.prior]:[]),...c.source.slice().reverse()],ctx),expected);
  if(c.prior)assert.notEqual(readApprovedDomainRelation(row,['other heading',...c.source],ctx),expected);
 }
});

test('future unseen exact approved domain context is reusable without generic unrelated fragment leakage',()=>{
 const c=cases[1],rows=['AMAT Etch Chamber','Vacuum Chamber PM Technique',...c.source],ctx={documentDigest:'b'.repeat(64),sourcePage:2};
 assert.equal(readApprovedDomainRelation(c.source[0],rows,ctx),c.parts[0]);
 assert.equal(readApprovedDomainRelation(c.source.join(' '),['AMAT Etch Chamber','Vacuum Chamber PM Technique',c.source.join(' ')],ctx),c.whole);
 assert.notEqual(readApprovedDomainRelation(c.source[0],['Hotel wet cleaning',...c.source],ctx),c.parts[0]);
 assert.notEqual(readApprovedDomainRelation(c.source[0],['AMAT Etch Chamber','Vacuum Chamber PM Technique',c.source[0],'',...c.source.slice(1)],ctx),c.parts[0]);
 assert.equal(readApprovedDomainRelation(c.source[0],[c.source[0],'',...c.source.slice(1)],{documentDigest:digest,sourcePage:c.page}),c.parts[0]);
});

test('exact malformed printed p9 group gets reviewed wording, never individual overlap or unseen edition',()=>{
 const lines=['pads. The','result','lts are a','cleaner','chamber','containing'],ctx={documentDigest:digest,sourcePage:9};
 assert.equal(readApprovedDomainRelation('resultlts are a',lines,ctx),'結果是');
 assert.notEqual(readApprovedDomainRelation('result',lines,ctx),'結果是');
 assert.notEqual(readApprovedDomainRelation('resultlts are a',lines.slice(1),ctx),'結果是');
 assert.notEqual(readApprovedDomainRelation('resultlts are a',[...lines,...lines],ctx),'結果是');
 assert.notEqual(readApprovedDomainRelation('resultlts are a',lines,{...ctx,documentDigest:'f'.repeat(64)}),'結果是');
});

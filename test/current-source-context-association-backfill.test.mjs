import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {readFile} from 'node:fs/promises';
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};import proofs from '../src/current-source-context-association-proof.json' with {type:'json'};import manuals from '../src/public-draft-result-pack.json' with {type:'json'};import manifest from '../src/public-draft-first-preview-manifest.json' with {type:'json'};
import {currentAuthoredInlineFrameRevisions,retiredAuthoredInlineVisualFrame} from '../src/current-authored-inline-frame-revision.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import r9 from '../src/current-r9-independent-source-owner-approval.json' with {type:'json'};
const H=v=>createHash('sha256').update(v).digest('hex');
test('new source-bound complete associations use genuine current archived rows and source scope, never standalone fragments',async()=>{
 const current=new Map(),frames=new Map();for(const edition of new Set(proofs.proofs.map(q=>q.edition))){const d=manuals.find(d=>d.rawSHA===edition),shard=manifest.shards.find(s=>s.edition===edition);assert.ok(d&&shard);const raw=await readFile(new URL('../src/'+shard.file,import.meta.url));assert.equal(H(raw),shard.sha256);for(const f of JSON.parse(raw))if(f.schema==='public-draft-page-frame-v1')frames.set(edition+':'+f.page,f);
 const prior=readEarlyBundledDraft({sha:edition,bytes:d.rawBytes,recipe:d.recipe});assert.ok(prior);const retired=currentAuthoredInlineFrameRevisions.filter(r=>r.edition===edition);for(const r of retired){const old=frames.get(edition+':'+r.page);assert.ok(retiredAuthoredInlineVisualFrame(old,d),'only exact audited old source frame is retired');assert.ok(!prior.completedFramePages.includes(r.page),'retired visual frame stays unavailable for current preview/Save');}const expected=Array.from({length:d.pages},(_,i)=>i+1).filter(p=>!retired.some(r=>r.page===p));assert.deepEqual(prior.completedFramePages,expected,'unrelated current archived visual frames preserved; old exact retired scope excluded');current.set(edition,prior);}
 const pairs=new Map(pack.pairs.flatMap(p=>p.origins.map(o=>[o.evidenceSHA,{p,o}]))),sourceRole=new Set();let acrossPages=0;
 for(const q of proofs.proofs){const {evidenceSHA,...witness}=q;assert.equal(H(JSON.stringify(witness)),evidenceSHA);const pair=pairs.get(evidenceSHA);assert.ok(pair);assert.equal(pair.p.sourceSHA,q.sourceSHA);assert.equal(pair.p.targetSHA,q.targetSHA);assert.equal(pair.o.edition,q.edition);assert.equal(pair.o.page,q.page);assert.equal(pair.o.kind,q.kind);const a=[],b=[];
 for(const m of q.members){const f=frames.get(q.edition+':'+m.page);assert.ok(f?.complete);assert.ok(current.get(q.edition).completedFramePages.includes(m.page),'independent association witness still has actual current frame');for(const [k,v] of Object.entries(m.frame))assert.equal(f[k],v);const row=current.get(q.edition)[m.kind==='image'?'images':'body'][m.page-1];assert.equal(H(row.lines[m.ordinal]),m.sourceSHA);assert.equal(H(row.result[m.ordinal]),m.targetSHA);assert.equal(row.unresolved?.[m.ordinal]??false,false);a.push(row.lines[m.ordinal]);b.push(row.result[m.ordinal]);}
 const s=a.join(' '),t=b.join('');assert.equal(H(s),q.sourceSHA);assert.equal(H(t),q.currentReadingTargetSHA);assert.equal(pair.p.translation.replace(/\s+/gu,''),t.replace(/\s+/gu,''));const hit=readAcceptedPageAssociation({edition:q.edition,page:q.page,kind:q.kind,source:s});const superseded=r9.rows.find(r=>r.priorPairOrdinal===117&&r.priorEvidenceSHA===q.evidenceSHA&&r.sourceSHA===q.sourceSHA&&r.edition===q.edition&&r.page===q.page);if(superseded){assert.equal(hit?.translation,pack.pairs[superseded.pairOrdinal].translation);assert.equal(hit?.evidenceSHA,superseded.evidenceSHA);}else assert.equal(hit?.translation,pair.p.translation);assert.equal(hit?.paintAuthority,false);assert.equal(hit?.saveAuthority,false);assert.equal(hit?.automaticStore,false);assert.equal(readAcceptedPageAssociation({edition:q.edition,page:q.page,kind:q.kind,source:s+' other'}),null);const sk=[q.edition,q.page,q.kind,q.sourceSHA].join(':');assert.ok(!sourceRole.has(sk));sourceRole.add(sk);
 if(q.members.some(m=>m.page!==q.page)){acrossPages++;const after=readAcceptedPageAssociation({edition:q.edition,page:q.members.at(-1).page,kind:q.kind,source:s});if(after)assert.equal(after.translation.replace(/\s+/gu,''),t.replace(/\s+/gu,''),'existing independently approved opposite source-span page has same actual meaning/reading');assert.equal(readAcceptedPageAssociation({edition:q.edition,page:q.page,kind:'body-group',source:a[0]}),null);}}
 assert.ok(acrossPages>=4);const utah=manuals.find(d=>d.id==='kla-tencor-utah').rawSHA;const held='7.2.5 An average measurement may be made by splitting each cursor line into two lines each which measures an average height between the two cursor lines.';const hit=readAcceptedPageAssociation({edition:utah,page:4,kind:'body-group',source:held});assert.equal(hit?.translation,'7.2.5 進行平均量測時，可將每條游標線拆分為兩條，分別量測每組兩條游標線之間的平均高度。');assert.ok(!pack.pairs.some(p=>p.translation.includes('每個線各可進行')&&p.sourceSHA===H(held)));
});

test('Fo33 p9 exact current independently retained stepper-motor instruction becomes one source-qualified relationship, no generic copied origin',async()=>{
 const {readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs');
 const m=manuals.find(d=>d.id==='foamtec-33'),page=9,ordinal=9,source=m.body[page-1].lines[ordinal],target=m.body[page-1].result[ordinal],scope={edition:m.rawSHA,page,kind:'body'},sourceSHA=H(source),targetSHA=H(target);
 assert.equal(sourceSHA,'603ac7f53689858ce390d748695d9b2ce19288c48184fe11290085f87d7505d4');assert.equal(targetSHA,'45fd18cba420954c3682d4d8ea75b2e14089b9cd945cb87813a2b8deaee01005');
 assert.equal(pack.pairs.filter(p=>p.sourceSHA===sourceSHA).length,1);
 const r=readAcceptedPageAssociation({...scope,source}),positive=readPositiveApprovedSense(source,scope);
 assert.equal(r?.translation,target);assert.equal(positive?.scope,'exact-source-origin');assert.equal(positive?.translation,target);assert.equal(r?.paintAuthority,false);assert.equal(r?.saveAuthority,false);assert.equal(r?.automaticStore,false);
 assert.equal(readAcceptedPageAssociation({...scope,page:page+1,source}),null);assert.equal(readAcceptedPageAssociation({...scope,source:source+' other'}),null);
 const witness=proofs.proofs.filter(q=>q.edition===scope.edition&&q.page===page&&q.sourceSHA===sourceSHA);assert.equal(witness.length,1);assert.equal(witness[0].members[0].ordinal,ordinal);assert.equal(witness[0].evidenceSHA,r.evidenceSHA);
});

test('TEOS page 1 adds only the two independently qualified existing source pair origins',async()=>{
 const {readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs');
 const m=manuals.find(d=>d.id==='amat-p5000-rit-teos'),scope={edition:m.rawSHA,page:1,kind:'body'};
 for(const [ordinal,pairIndex,originCount] of [[4,1995,6],[15,2263,2]]){
  const source=m.body[0].lines[ordinal],target=m.body[0].result[ordinal],p=pack.pairs[pairIndex];
  assert.equal(p.sourceSHA,H(source));assert.equal(p.targetSHA,H(target));assert.equal(pack.pairs.filter(x=>x.sourceSHA===p.sourceSHA&&x.targetSHA===p.targetSHA).length,1);
  const a=readAcceptedPageAssociation({...scope,source});assert.equal(a?.translation,target);assert.equal(a?.paintAuthority,false);assert.equal(a?.saveAuthority,false);assert.equal(a?.automaticStore,false);
  assert.equal(readPositiveApprovedSense(source,scope)?.scope,'exact-source-origin');assert.equal(p.origins.length,originCount);
  const q=proofs.proofs.find(x=>x.evidenceSHA===a.evidenceSHA);assert.equal(q?.members[0].ordinal,ordinal);assert.equal(q?.freshQualification.captureSHA,'9a90c5bdea062a0485560e099232157d9109a2eb6356e8fdd7d76e8fb057a066');assert.equal(q?.freshQualification.reviewSHA,'713dd064c20781a35adfc7c12d3a31d17305e425a3577c9b752439f8ba5bea34');
  assert.equal(readAcceptedPageAssociation({...scope,source:source+' other'}),null);assert.equal(readAcceptedPageAssociation({...scope,edition:'0'.repeat(64),source}),null);
  assert.equal(readAcceptedPageAssociation({...scope,page:8,source}),null);
 }
});

test('Fo35 current qualified adjacent wordmark adds one complete source origin without claiming old International or visual Save',async()=>{
 const {verifyCurrentQualifiedGraphicOrigin,verifyCurrentQualifiedGraphicOriginMembership}=await import('../scripts/verify-current-qualified-graphic-origin.mjs');
 const {readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs');
 const q=proofs.graphicOrigins?.[0];assert.ok(q,'current independently qualified graphic evidence');
 assert.equal(proofs.graphicOrigins.length,1);assert.ok(verifyCurrentQualifiedGraphicOrigin(q));assert.equal(q.pairIndex,94);
 const p=pack.pairs[q.pairIndex],scope={edition:q.edition,page:q.page,kind:q.kind};
 assert.equal(p.origins.length,61);assert.equal(pack.pairs.filter(x=>x.sourceSHA===q.sourceSHA&&x.targetSHA===q.targetSHA).length,1);
 const original={sourceSHA:q.sourceSHA,targetSHA:q.targetSHA,target:q.target,status:'verified-train-eligible',origins:p.origins.filter(o=>o.evidenceSHA!==q.evidenceSHA)};
 assert.equal(verifyCurrentQualifiedGraphicOriginMembership(q,pack,[original]),true);
 const hit=readAcceptedPageAssociation({...scope,source:q.source});assert.equal(hit?.translation,q.target);assert.equal(hit?.evidenceSHA,q.evidenceSHA);assert.equal(hit?.paintAuthority,false);assert.equal(hit?.saveAuthority,false);assert.equal(hit?.automaticStore,false);assert.equal(readPositiveApprovedSense(q.source,scope)?.scope,'exact-source-origin');
 for(const change of [{edition:'0'.repeat(64)},{page:2},{captureSHA:'0'.repeat(64)},{reviewSHA:'1'.repeat(64)},{source:'International',sourceSHA:H('International')},{members:q.members.slice(1)},{paintAuthority:true},{saveAuthority:true},{automaticStore:true},{protectedRegions:q.protectedRegions.map((r,i)=>i? r:{...r,afterSHA:'0'.repeat(64),changedPixels:1})}]){
  const {evidenceSHA,...w}={...q,...change};assert.equal(verifyCurrentQualifiedGraphicOrigin({...w,evidenceSHA:H(JSON.stringify(w))}),false);
 }
 const duplicate=structuredClone(pack);duplicate.pairs[q.pairIndex].origins.push({...p.origins.find(o=>o.evidenceSHA===q.evidenceSHA)});assert.equal(verifyCurrentQualifiedGraphicOriginMembership(q,duplicate,[original]),false);
 assert.equal(verifyCurrentQualifiedGraphicOriginMembership(q,pack,[{...original,origins:p.origins}]),false);
 assert.equal(readAcceptedPageAssociation({...scope,source:q.source+' other'}),null);assert.equal(readAcceptedPageAssociation({...scope,edition:'0'.repeat(64),source:q.source}),null);
});

test('actual corrected Stepper p6 member stays scoped to its proved cross-page source group, never a global fragment',async()=>{
 const {readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs'),q=proofs.proofs.find(x=>x.scopeOnly===true),parent=proofs.proofs.find(x=>x.evidenceSHA===q.parentGroupEvidenceSHA);
 assert.equal(proofs.proofs.filter(x=>x.scopeOnly===true).length,1);
 assert.equal(q.page,6);assert.equal(q.qualifiedCaptureSHA,'e3bd1485751914b000d3d35c89939350c5797d6bb80529f6a7c4a204cbf867a2');assert.equal(q.qualifiedReviewSHA,'42e21ea00586689222bbb40596d884a63431468881bf0094de8063a8376e5251');
 assert.equal(parent.kind,'body-group');assert.equal(parent.edition,q.edition);assert.deepEqual(parent.members.find(x=>x.page===6&&x.ordinal===0),q.members[0]);
 const source='alignment marks. Be certain to design your alignment strategy well in advance of making any reticles to avoid having to duplicate your efforts.',target='對準標記。務必在製作任何光罩之前先規劃對準策略，以免重複作業。';
 assert.equal(H(source),q.sourceSHA);assert.equal(H(target),q.targetSHA);
 assert.equal(readAcceptedPageAssociation({edition:q.edition,page:q.page,kind:q.kind,source})?.translation,target);
 const hit=readPositiveApprovedSense(source,{edition:q.edition,page:q.page,kind:q.kind});assert.equal(hit.translation,target);assert.equal(hit.scope,'exact-source-origin');assert.equal(hit.paintAuthority,false);assert.equal(hit.saveAuthority,false);assert.equal(hit.automaticStore,false);
 assert.equal(readPositiveApprovedSense(source)?.status,'approved-scope-required');assert.equal(readPositiveApprovedSense(source,{edition:q.edition,page:5,kind:q.kind})?.status,'approved-scope-required');
 assert.equal(readAcceptedPageAssociation({edition:q.edition,page:q.page,kind:q.kind,source:source+' other'}),null);
});

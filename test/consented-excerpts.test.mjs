import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createConsentedExcerptFallback,planConsentedExcerpts,inspectConsentedExcerpts} from '../src/public-sentence-fallback.mjs';
const source='The inspection surface has a uniform finish.';
const lookalike='Surface finish varies with the sample texture.';
const answer='檢查表面的光潔度均勻。';
const mock=(text=answer)=>new Response(JSON.stringify({responseStatus:200,responseData:{translatedText:text}}));
const job=(texts=[source],{name='local-manual.pdf',unresolved=texts.map(()=>true)}={})=>({
 file:{name},doc:{fileDigest:Promise.resolve('7'.repeat(64)),sections:[{p:1,units:texts.map(text=>({text}))}]},
 sections:[{lines:texts.slice(),unresolved}],
});
test('unlisted exact source is only sent as a shown short draft after consent, never replayed, with no metadata',async()=>{
 const j=job(),plan=planConsentedExcerpts(j),calls=[];
 assert.deepEqual(plan.map(x=>x.text),[source]);
 const client=createConsentedExcerptFallback({fetcher:async (url,opts)=>{calls.push([url,opts]);return mock();}});
 assert.equal(await client.request(j,plan[0]),null);assert.equal(calls.length,0);
 assert.equal(client.grant(j,plan),1);
 assert.equal(await client.request(j,{...plan[0]}),null,'Unapproved object cannot supply a sentence');
 assert.equal(await client.request(job(),plan[0]),null,'Cannot switch document');
 const actual=await client.request(j,plan[0]);
 assert.ok(actual?.includes('均勻'),actual);
 assert.equal(await client.request(j,plan[0]),null);
 assert.equal(client.grant(j,plan),0,'One explicit batch per in-memory document');
 assert.equal(calls.length,1);
 const [u,o]=calls[0];
 assert.equal(u.origin,'https://api.mymemory.translated.net');
 assert.deepEqual([...u.searchParams],[['q',source],['langpair','en|zh-TW']]);
 assert.equal(o.referrerPolicy,'no-referrer');assert.equal(o.credentials,'omit');assert.equal(o.body,undefined);
});
test('sensitive display labels or source markers block the document; identifiers, URLs, FN, and approved rows do not send',async()=>{
 const unsafe=['The unit has serial data in the service report.','The password is meaningless here.',
 'Open the address https://example.invalid/document.','Descriptive maintenance record PFA 231.',
 'Call the engineer at alice@example.invalid.','Contact John Smith for the maintenance report.',
 'The work request is for ACME-FAB.','The manual referenced is fab-procedure.pdf.',
 'Refer to the internal report with the procedure.','The account code is AB-431.',
 'The layer label appears on the widget. Second sentence should never be joined.',
 'The certificate directs us to www.example.invalid.','Riley submitted this form yesterday.','A long text '+('segment '.repeat(70))+'ends here.'];
 assert.deepEqual(planConsentedExcerpts(job([source,'FOR INTERNAL USE ONLY'])),[]);
 assert.deepEqual(planConsentedExcerpts(job([source],{name:'機密-說明.pdf'})),[]);
 assert.deepEqual(planConsentedExcerpts(job([source],{unresolved:[false]})),[]);
 assert.deepEqual(planConsentedExcerpts(job(unsafe)),[]);
 const j=job([source,lookalike,source]),plan=planConsentedExcerpts(j);
 assert.deepEqual(plan.map(p=>p.text),[source,lookalike]);
 const changed=job();changed.sections[0].lines=['Different document data.'];
 assert.deepEqual(planConsentedExcerpts(changed),[]);
});
test('cancellation/switch aborts active request and discards a late draft; wrong source and unsafe response never pass',async()=>{
 const j=job(),plan=planConsentedExcerpts(j);let release,signal;
 const client=createConsentedExcerptFallback({fetcher:async(_u,o)=>{signal=o.signal;return await new Promise(r=>release=r);}});
 assert.equal(client.grant(j,plan),1);
 const p=client.request(j,plan[0]);await Promise.resolve();client.revoke();assert.equal(signal.aborted,true);
 release(mock());assert.equal(await p,null);
 const next=job(),list=planConsentedExcerpts(next),other=createConsentedExcerptFallback({fetcher:async()=>mock('務必立即開機。')});
 other.grant(next,list);assert.equal(await other.request(next,list[0]),null);
 const edited=job(),ready=planConsentedExcerpts(edited),skip=createConsentedExcerptFallback({fetcher:async()=>{throw Error('must not call');}});
 skip.grant(edited,ready);edited.doc.sections[0].units[0].text='A different text.';
 assert.equal(await skip.request(edited,ready[0]),null);
});

test('short technical captions may retain checked terminology, seconds, or omit the final period',async()=>{
 const inputs=[source,'The cleaning cloth is MiraWIPE.','The sample is made of PFA.','Typical settling time is 15 s'];
 const expected=['檢查表面的光潔度均勻。','清潔布為 MiraWIPE。','試片材質為 PFA。','典型穩定時間為 15 s'];
 const j=job(inputs),plan=planConsentedExcerpts(j),calls=[];
 assert.deepEqual(plan.map(x=>x.text),inputs);
 const client=createConsentedExcerptFallback({fetcher:async u=>{
  const q=u.searchParams.get('q');calls.push(q);return mock(expected[inputs.indexOf(q)]);
 }});
 assert.equal(client.grant(j,plan),4);
 for(const [i,row] of plan.entries())assert.equal(await client.request(j,row),expected[i]);
 assert.deepEqual(calls,inputs);
});

test('unsent candidates have local-only reason counts; attempted bad units/products cannot be drafts',async()=>{
 const texts=['Typical settling time is 15 s','The sample is made of PFA.',
  'The site access code is 15 s.','The operator must wear eye protection.',
  'The sample label is AB-431.','The inspection surface has a uniform finish.'];
 const j=job(texts);j.doc.sections[0].units[5].text='Different source bound to this slot.';
 const report=inspectConsentedExcerpts(j);
 assert.deepEqual(report.excluded,{private:1,safety:1,format:1,mismatch:1,limit:0});
 assert.deepEqual(report.list.map(r=>r.text),texts.slice(0,2));
 assert.deepEqual(inspectConsentedExcerpts(job([source,'INTERNAL USE ONLY'])).list,[]);
 const outbound=[];
 const client=createConsentedExcerptFallback({fetcher:async(u,o)=>{
  outbound.push([u.searchParams.get('q'),o.body]);return mock(u.searchParams.get('q')===texts[0]?'典型穩定時間為 15 ms':'試片材質為 PTFE。');
 }});
 assert.deepEqual(await client.requestOutcome(j,report.list[0]),{state:'not-sent'});
 assert.equal(client.grant(j,report.list),2);
 assert.deepEqual(await client.requestOutcome(j,report.list[0]),{state:'no-usable-draft'});
 assert.deepEqual(await client.requestOutcome(j,report.list[1]),{state:'no-usable-draft'});
 assert.deepEqual(outbound,[[texts[0],undefined],[texts[1],undefined]]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareVerifiedPublicExcerpt} from '../src/verified-public-query.mjs';
const known='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
const text='After Scotchbrite';
const paragraph='Example equipment heading. '+text+'\nContinue to the next step.';
const ctx={documentDigest:known,sections:[{units:[{text:paragraph}]}],page:1,text};
test('lets an actual text excerpt from a verified public source be researched directly',()=>{
 const p=prepareVerifiedPublicExcerpt(ctx);
 assert.equal(p.query,text);
 assert.equal(p.publicSource,'https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-2300-electrode.pdf');
 assert.equal(p.page,1);
 assert.equal(prepareVerifiedPublicExcerpt({...ctx,text:text+' Continue to the next step.'}).query,text+' Continue to the next step.');
});
test('respects verified original+exact text, never using private filenames or adjacent data',()=>{
 for(const unsafe of [{...ctx,documentDigest:'f'.repeat(64),fileName:'lam-2300-electrode.pdf'},
  {...ctx,text:text+' PRIVATE_715149_QA'}, {...ctx,page:2}, {...ctx,sections:[]}, {...ctx,text:'odd'},
  {...ctx,text:text+'\u202E'}, {...ctx,text:paragraph.repeat(30)}]){
  assert.equal(prepareVerifiedPublicExcerpt(unsafe),null);
 }
});

test('searches the public excerpt in a real open literature index, saves only bounded links and applies corroborated names',async()=>{
 const {researchVerifiedPublicExcerpt,applyCorroboratedPublicTerms,cleanPublicResearch}=await import('../src/public-excerpt-research.mjs');
 const source='Inspect the graphite electrode in the oxide etch chamber.';
 const onPage={documentDigest:known,page:1,sections:[{units:[{text:source}]}],text:source};
 const queries=[];
 const fetcher=async (url,options)=>{queries.push([url,options]);return new Response(JSON.stringify({message:{items:[
  {DOI:'10.1234/etch32',title:['Plasma oxide etch characterization with a graphite electrode'],publisher:'Publisher'},
  {DOI:'javascript:alert(1)',title:['Graphite electrode plasma etch'],publisher:'Fake'},
 ]}}),{headers:{'content-type':'application/json'}});};
 const result=await researchVerifiedPublicExcerpt(onPage,fetcher);
 assert.equal(queries.length,1);
 assert.equal(new URL(queries[0][0]).searchParams.get('query.bibliographic'),source);
 assert.equal(queries[0][1].credentials,'omit');assert.equal(queries[0][1].referrerPolicy,'no-referrer');
 assert.equal(result.links.length,1);
 assert.equal(result.links[0].url,'https://doi.org/10.1234/etch32');
 assert.ok(!JSON.stringify(result).includes(source),'not storing the source sentence itself in the term database');
 assert.equal(applyCorroboratedPublicTerms(known,onPage.sections,cleanPublicResearch([result])).get('graphite electrode'),'石墨電極');
 assert.equal(applyCorroboratedPublicTerms('f'.repeat(64),onPage.sections,[result]).size,0);
 assert.equal(await researchVerifiedPublicExcerpt({...onPage,documentDigest:'0'.repeat(64)},()=>assert.fail('private document must not query')),null);
 assert.equal(await researchVerifiedPublicExcerpt(onPage,async()=>new Response('{"message":{"items":[]}}',{headers:{'content-type':'application/json'}})),null);
});

test('the automatic path prefers a real technical passage and never a similar private file',async()=>{
 const {choosePublicResearchExcerpt}=await import('../src/public-excerpt-research.mjs');
 const line='Inspect the graphite electrode in the oxide etch chamber.';
 const fixture=[
  {u:{text:'Graphite electrode notes.docx'},a:{untranslated:true}},
  {u:{text:'General safety and other information'},a:{review:true}},
  {u:{text:line},a:{review:false}},
 ];
 const pages=[{units:fixture.map(d=>d.u)}];
 const chosen=choosePublicResearchExcerpt(known,pages,1,fixture);
 assert.equal(chosen.text,line);
 assert.equal(choosePublicResearchExcerpt('1'.repeat(64),pages,1,fixture),null);
 assert.equal(choosePublicResearchExcerpt(known,pages,1,[fixture[0]]),null);
});

test('two independently verified public PM editions can automatically research different unresolved passages',async()=>{
 const {choosePublicResearchExcerpts}=await import('../src/public-excerpt-research.mjs');
 const scopes=[
  ['288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3','tel-rie-chamber-clean.pdf'],
  ['c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3','amat-wxp-wxz-chamber-pm.pdf'],
 ];
 const phrases=[
   'Evaluate polymer deposits near the edge of the chamber plate.',
   'Check if the material accumulates inside the exhaust channel.',
 ];
 const rows=phrases.map(text=>({u:{text},a:{untranslated:true}}));
 const duplicate={u:{text:phrases[0].toUpperCase()},a:{untranslated:true}};
 const privateLine={u:{text:'The technician uses the access password internal_example for lookup.'},a:{untranslated:true}};
 const privateSerial={u:{text:'Record the machine serial number ZX7781 before equipment inspection.'},a:{untranslated:true}},restricted={u:{text:'Confidential chamber inspection procedure for internal use only.'},a:{untranslated:true}};
 const units=[...rows,duplicate,privateLine,privateSerial,restricted].map(x=>x.u);
 const sections=[{units}];
 for(const [documentDigest,basename] of scopes){
  const proof=prepareVerifiedPublicExcerpt({documentDigest,sections,page:1,text:phrases[0]});
  assert.ok(proof?.publicSource.endsWith('/'+basename));
  assert.deepEqual(choosePublicResearchExcerpts(documentDigest,sections,1,[...rows,duplicate,privateLine,privateSerial,restricted]).map(r=>r.text).sort(),[...phrases].sort());
  assert.equal(prepareVerifiedPublicExcerpt({documentDigest,sections,page:1,text:privateLine.u.text}),null);assert.equal(prepareVerifiedPublicExcerpt({documentDigest,sections,page:1,text:privateSerial.u.text}),null);assert.equal(prepareVerifiedPublicExcerpt({documentDigest,sections,page:1,text:restricted.u.text}),null);
 }
 assert.deepEqual(choosePublicResearchExcerpts('f'.repeat(64),sections,1,rows),[]);
});

test('admits Arizona P15 paragraphs only for the byte-exact public edition and still filters sensitive text',()=>{
 const sha='762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3';
 const source='https://mfc.arizona.edu/sites/default/files/2025-09/Tencor-Profilometer-SOP-MFC.pdf';
 const pass='Compare the height at the two measurement positions.';
 const input={documentDigest:sha,page:1,text:pass,sections:[{units:[{text:pass}]}]};
 assert.deepEqual(prepareVerifiedPublicExcerpt(input),{query:pass,publicSource:source,page:1});
 assert.equal(prepareVerifiedPublicExcerpt({...input,documentDigest:sha.slice(0,-1)+'0'}),null);
 const unsafe=['Use the password TEST-ONLY-123 before scan.','Contact operator@example.test for scan access.','Read local-run.pdf for the job.'];
 for(const phrase of unsafe)assert.equal(prepareVerifiedPublicExcerpt({...input,text:phrase,sections:[{units:[{text:phrase}]}]}),null);
 assert.equal(prepareVerifiedPublicExcerpt({...input,text:'Some unrelated synthetic instructions.'}),null);
});


test('actual failed public source chooser retains all distinct eligible rows above former default count',async()=>{
 const {choosePublicResearchExcerpts}=await import('../src/public-excerpt-research.mjs');
 const documentDigest='288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3',units=Array.from({length:19},(_,i)=>({text:'Review semiconductor chamber reference item '+(i+1)+' for inspection.'})),sections=[{units}],rows=units.map(u=>({u,a:{untranslated:true}}));
 assert.equal(choosePublicResearchExcerpts(documentDigest,sections,1,[...rows,rows[0]]).length,units.length);
 assert.deepEqual(new Set(choosePublicResearchExcerpts(documentDigest,sections,1,rows).map(x=>x.text)),new Set(units.map(x=>x.text)));
});

import assert from 'node:assert/strict';
import test from 'node:test';
import * as research from '../src/public-excerpt-research.mjs';

const first='f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677';
const next='d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3';
const other='1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51';
const term='Defect reduction';
const en='Reduce wafer defects in the plasma etch chamber.';
const sections=[{units:[{text:en},{text:term}]}];
const otherSections=[{units:[{text:'Check the vacuum chamber after the metal etch cleaning.'},{text:'Defect reduction is a process objective.'}]}];
const offTopic=[{units:[{text:'Defect reduction for cast steel in a mechanical workshop.'}]}];
const fetchEvidence=async(url)=>{
 assert.equal(new URL(url).searchParams.get('query.bibliographic'),'defect reduction semiconductor wafer plasma etch');
 return new Response(JSON.stringify({message:{items:[
  {DOI:'10.1109/asmc64512.2025.11010698',title:['A New and Innovative In situ Plasma Etch Pin-up Clean for Defect Reduction and Process Simplification']}
 ]}}),{headers:{'content-type':'application/json'}});
};
test('a genuinely new exact domain term is learned from agency evidence plus literature and reused across two public manuals',async()=>{
 const draft=research.choosePublicResearchExcerpt(first,sections,1,[{u:{text:term},a:{review:false}}]);
 assert.ok(draft,'public source-specific language finder should select a new term without a previous seed or review flag');
 const proof=await research.researchVerifiedPublicExcerpt(draft,fetchEvidence);
 assert.ok(proof?.learned?.some(r=>r.en==='defect reduction' && r.row===31283));
 const restored=research.cleanPublicResearch(JSON.parse(JSON.stringify([proof])));
 assert.equal(research.applyCorroboratedPublicTerms(first,sections,restored).has('defect reduction'),false,'standalone title is not independently scoped by a remote citation');
 assert.equal(research.applyCorroboratedPublicTerms(next,otherSections,restored).has('defect reduction'),false);
 assert.equal(research.applyCorroboratedPublicTerms(next,[{units:[{text:'Defect reduction in the semiconductor plasma etch chamber.'}]}],[]).get('defect reduction'),'減少缺陷','fixed current source proof is independent of citations');
 assert.equal(research.applyCorroboratedPublicTerms(other,offTopic,restored).has('defect reduction'),false);
 assert.equal(research.applyCorroboratedPublicTerms('0'.repeat(64),sections,restored).has('defect reduction'),false);
});

test('rejects a tempting glossary overlap in an unrelated domain and an uncorroborated title',async()=>{
 const off=['Use light pressure during installation.','Lock chamber used in cast steel.', 'Defect reduction in a boiler line.'];
 for(const text of off){
  const sections=[{units:[{text}]}];
  assert.equal(research.preflightPublicMaintenanceQuery(first,sections),null);
 }
 const entry=research.preflightPublicMaintenanceQuery(first,[{p:1,units:[{text:en}]},{p:2,units:[{text:term}]}]);
 assert.equal(entry?.discoverTerm,'defect reduction','preflight must reserve the first search for the novel term on a later page');
 assert.equal(entry?.page,2);
 const weak=await research.researchVerifiedPublicExcerpt(entry,async()=>new Response(JSON.stringify({
  message:{items:[{DOI:'10.1234/cast-steel',title:['Defect reduction in cast steel and industrial boilers']}]}
 }),{headers:{'content-type':'application/json'}}));
 assert.ok(!weak?.learned?.length);
 assert.equal(research.preflightPublicMaintenanceQuery('0'.repeat(64),entry.sections),null);
});

test('a newly encountered vacuum seal is checked and reused only for eligible etch manuals',async()=>{
 const source=[{p:1,units:[{text:'Semiconductor plasma etch chamber: inspect the vacuum seal.'}]}];
 const nextSource=[{p:1,units:[{text:'Check the vacuum seal of the metal etch chamber.'}]}];
 const otherUse=[{p:1,units:[{text:'Check the vacuum seal of a leather dye boiler.'}]}];
 const [entry]=research.preflightPublicMaintenanceQueries(first,source);
 assert.equal(entry?.discoverTerm,'vacuum seal','The verified public source must queue both vacuum words as one term');
 const calls=[];
 const found=await research.researchVerifiedPublicExcerpt(entry,async(url,opts)=>{
  calls.push([new URL(url).searchParams.get('query.bibliographic'),opts.method,opts.body,opts.referrerPolicy]);
  return new Response(JSON.stringify({message:{items:[{
   DOI:'10.1016/s1350-4789(96)80021-3',title:['Protective collar for a vacuum seal in a plasma etch reactor']
  }]}}),{headers:{'content-type':'application/json'}});
 });
 assert.deepEqual(calls,[['vacuum seal semiconductor wafer plasma etch','GET',undefined,'no-referrer']]);
 assert.deepEqual(found?.learned,[{en:'vacuum seal',row:134350,scope:'semiconductor-plasma-etch'}]);
 const restored=research.cleanPublicResearch(JSON.parse(JSON.stringify([found])));
 assert.equal(research.applyCorroboratedPublicTerms(next,nextSource,restored).get('vacuum seal'),'真空密封');
 assert.equal(research.applyCorroboratedPublicTerms(next,otherUse,restored).has('vacuum seal'),false);
 assert.deepEqual(research.preflightPublicMaintenanceQueries('0'.repeat(64),source),[]);
 assert.deepEqual(research.preflightPublicMaintenanceQueries(next,otherUse),[]);
});

test('a learned term survives 32 new citation-only results and an offline reload',async()=>{
 const src=[{p:1,units:[{text:'Semiconductor plasma etch chamber: inspect the vacuum seal.'}]}];
 const affected=[{p:1,units:[{text:'Check the vacuum seal of the metal etch chamber.'}]}];
 const otherUse=[{p:1,units:[{text:'Check the vacuum seal of a leather dye boiler.'}]}];
 const entry=research.preflightPublicMaintenanceQuery(first,src);
 const receipt=await research.researchVerifiedPublicExcerpt(entry,async()=>new Response(JSON.stringify({message:{items:[{
  DOI:'10.1016/s1350-4789(96)80021-3',title:['Protective collar for a vacuum seal in a plasma etch reactor']
 } ]}}),{headers:{'content-type':'application/json'}}));
 assert.equal(research.applyCorroboratedPublicTerms(next,affected,[receipt]).get('vacuum seal'),'真空密封');
 const ref=Array.from({length:32},(_,i)=>({...receipt,queryKey:(i+1024).toString(16).padStart(64,'0'),matches:[],learned:[]}));
 const ledger=new Map([[research.publicEvidenceKey,JSON.stringify([receipt])]]);
 const storage={getItem:k=>ledger.get(k),setItem:(k,v)=>ledger.set(k,v)};
 const load=research.loadPublicResearchState??(s=>({history:research.cleanPublicResearch(JSON.parse(s.getItem(research.publicEvidenceKey)))}));
 const save=research.savePublicResearchState??((s,st,value)=>{st.history=research.cleanPublicResearch([...st.history,value]);s.setItem(research.publicEvidenceKey,JSON.stringify(st.history));});
 const live=load(storage);
 for(const value of ref)save(storage,live,value);
 const offline=load(storage);
 assert.equal(offline.history.length,32);
 assert.ok(offline.history.every(row=>!row.learned?.length));
 assert.equal(research.applyCorroboratedPublicTerms(next,affected,offline.history,offline.accepted).get('vacuum seal'),'真空密封','verified vocabulary must not be evicted by citation-only history');
 assert.equal(research.applyCorroboratedPublicTerms(next,otherUse,offline.history,offline.accepted).has('vacuum seal'),false);
 assert.equal(offline.accepted.length,1);
 const bogus={...receipt,queryKey:'f'.repeat(64),learned:[{en:'vacuum seal',row:134351,scope:'semiconductor-plasma-etch'}]};
 save(storage,offline,bogus);
 assert.equal(load(storage).accepted.length,1,'wrong agency row cannot replace the accepted term');
});

test('a failed vocabulary write never advances and erases the legacy on-disk citation list',()=>{
 const legacy={digest:first,source:'https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-4520-oxide-etch.pdf',page:1,queryKey:'c'.repeat(64),links:[{doi:'10.1016/s1350-4789(96)80021-3',title:'Protective collar for a vacuum seal in a plasma etch reactor'}],matches:[],learned:[{en:'vacuum seal',row:134350,scope:'semiconductor-plasma-etch'}]};
 const raw=JSON.stringify([legacy]), ledger=new Map([[research.publicEvidenceKey,raw]]);
 const storage={getItem:k=>ledger.get(k),setItem:(k,v)=>{if(k===research.publicCandidateEvidenceKey)throw Error('Quota exceeded');ledger.set(k,v);}};
 const state=research.loadPublicResearchState(storage);
 assert.equal(state.accepted.length,1);
 for(let i=0;i<40;i++){
  const value={...legacy,queryKey:(i+1000).toString(16).padStart(64,'0'),learned:[]};
  assert.equal(research.savePublicResearchState(storage,state,value),false);
 }
 assert.equal(ledger.get(research.publicEvidenceKey),raw);
 assert.equal(research.loadPublicResearchState(storage).accepted.length,1);
});

test('stale legacy reference never certifies an unrelated same-term local occurrence or writes approval',()=>{
 const legacy={digest:first,source:'https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-4520-oxide-etch.pdf',page:1,queryKey:'c'.repeat(64),links:[{doi:'10.1016/s1350-4789(96)80021-3',title:'Protective collar for a vacuum seal in a plasma etch reactor'}],matches:[],learned:[{en:'vacuum seal',row:134350,scope:'semiconductor-plasma-etch'}]};
 const raw=JSON.stringify([legacy]),ledger=new Map([[research.publicAcceptedEvidenceKey,raw]]);
 const storage={getItem:k=>ledger.get(k),setItem:(k,v)=>ledger.set(k,v)};
 const state=research.loadPublicResearchState(storage);
 assert.equal(ledger.get(research.publicAcceptedEvidenceKey),raw);assert.equal(ledger.has(research.publicCandidateEvidenceKey),false);
 const good={units:[{text:'Inspect the vacuum seal in the semiconductor plasma etch chamber.'}]};
 const mixed=[good,{units:[{text:'Check the vacuum seal of the leather dye boiler.'}]}];
 assert.equal(research.applyCorroboratedPublicTerms(first,mixed,state.history,state.accepted).has('vacuum seal'),false);
 const ambiguous=[good,{units:[{text:'Check the vacuum seal.'}]}];
 assert.equal(research.applyCorroboratedPublicTerms(first,ambiguous,state.history,state.accepted).has('vacuum seal'),false);
 assert.equal(research.applyCorroboratedPublicTerms(first,[good],[],[]).get('vacuum seal'),'真空密封');
 assert.equal(research.savePublicResearchState(storage,state,legacy),true);assert.equal(ledger.get(research.publicAcceptedEvidenceKey),raw);
 assert.ok(ledger.has(research.publicCandidateEvidenceKey));
});

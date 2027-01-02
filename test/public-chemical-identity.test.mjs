import test from 'node:test';
import assert from 'node:assert/strict';
import {approvedChemicalIds,failedChemicalBindings,currentFailedChemicalBinding,lookupChemicalIdentity,cleanChemicalIdentities,applyVerifiedChemicalTerms} from '../src/public-chemical-identity.mjs';
const document=(...lines)=>[{units:lines.map(text=>({text}))}];
const waterline='Tool serial 67-63-0. private-id=PRIVATE-U90, file=secret.pdf';
const verified={CID:3776,MolecularFormula:'C3H8O',Title:'Isopropanol'};
const response=(...rows)=>new Response(JSON.stringify({PropertyTable:{Properties:rows}}),{headers:{'content-type':'application/json'}});
test('recognize only registered chemicals in explicit CAS context, not serials or arbitrary private strings',()=>{
 assert.deepEqual(approvedChemicalIds(document(waterline,'CAS 141-43-5','CAS No. 67-63-0','CAS: 108-88-3','CAS 67-63-00','CAS 67-63-0-private')),['141-43-5','67-63-0']);
 assert.deepEqual(approvedChemicalIds(document('CAS No. 67-63-0'),['67-63-0']),[]);
 assert.deepEqual(approvedChemicalIds(document(waterline)),[]);
});
test('background identity lookup sends only the exact publicly registered identifier, no credentials, body or referrer',async()=>{
 const inputs=[];
 const row=await lookupChemicalIdentity('67-63-0',async (...a)=>{inputs.push(a);return response(verified);});
 assert.deepEqual(cleanChemicalIdentities([row]),[row]);
 const [[url,options]]=inputs;
 assert.equal(url,'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/67-63-0/property/Title,MolecularFormula/JSON');
 assert.equal(options.method,'GET');assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');
 assert.equal(options.redirect,'error');assert.equal(options.body,undefined);
 await assert.rejects(()=>lookupChemicalIdentity('PRIVATE-U90',()=>assert.fail('must never fetch arbitrary term')));
});
test('mismatched, ambiguous, unconfirmed or changed identity provides no reusable terms',async()=>{
 assert.equal(await lookupChemicalIdentity('67-63-0',async()=>response({...verified,CID:70})),null);
 assert.equal(await lookupChemicalIdentity('67-63-0',async()=>response(verified,verified)),null);
 assert.deepEqual(cleanChemicalIdentities([{cas:'67-63-0',cid:3776,formula:'C3H8O',source:'https://bad.example/wrong'}]),[]);
 const right=await lookupChemicalIdentity('67-63-0',async()=>response(verified));
 assert.equal(applyVerifiedChemicalTerms(document('CAS 67-63-0'),[right]).get('isopropyl alcohol'),'異丙醇');
 assert.equal(applyVerifiedChemicalTerms(document('CAS 67-63-0'),[right]).has('ipa'),false);
 assert.equal(applyVerifiedChemicalTerms(document(waterline),[right]).size,0);
});
test('automatic CAS lookup requires failed current owner and exact same-section public identity',()=>{
 const doc=document('CAS 141-43-5','Monoethanolamine','Unrelated unknown material');
 const [cas,alias,foreign]=doc[0].units;
 assert.deepEqual(failedChemicalBindings(doc,[]),[]);
 assert.deepEqual(failedChemicalBindings(doc,[foreign]),[]);
 assert.deepEqual(failedChemicalBindings(doc,[{text:alias.text}]),[]);
 const [binding]=failedChemicalBindings(doc,[alias]);
 assert.equal(binding.cas,'141-43-5');
 assert.equal(currentFailedChemicalBinding(doc,binding),true);
 assert.deepEqual(failedChemicalBindings(doc,[alias],['141-43-5']),[]);
 assert.deepEqual(failedChemicalBindings([{units:[cas]},{units:[alias]}],[alias]),[]);
 alias.text='Different chemical';
 assert.equal(currentFailedChemicalBinding(doc,binding),false);
});

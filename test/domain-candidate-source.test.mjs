import test from 'node:test';
import assert from 'node:assert/strict';
import {parseGlossary,renderText,tokens} from '../src/core.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';

test('unrelated senses never enter the parsed domain candidate index',()=>{
 const map=parseGlossary('etch tool = 牽引工具\nScotchBrite = 大學\nYale University = 耶魯大學\ntraction tool = 牽引工具\nother etch tools = 其他牽引工具\nscotch-brite residual = 大學殘留物');
 assert.equal(map.get('etch tool'),'蝕刻設備');
 assert.equal(map.get('scotchbrite'),'Scotch-Brite');
 assert.equal(map.has('other etch tools'),false);
 assert.equal(map.has('scotch-brite residual'),false);
 assert.equal(map.has('yale university'),false);
 assert.equal(map.has('traction tool'),false);
});
test('source and catalogue candidates are admitted before lexical precedence/conflict',()=>{
 const defaults=new Map();
 const current=new Map([['etch tool','牽引工具'],['scotchbrite','大學'],['inspection of etch tools','牽引工具檢查']]);
 const reviewed=new Map([['etch tool','蝕刻設備'],['after scotchbrite','用 Scotch-Brite 清潔後']]);
 const catalogue=new Map([['after scotchbrite','大學後'],['scotch-brite residual','Scotch-Brite 留下的殘屑']]);
 const r=resolveScopedLexicalTerms({defaults,current,reviewed,catalogue,reviewedValidated:true,catalogueValidated:true});
 assert.equal(r.terms.get('etch tool'),'蝕刻設備');
 assert.equal(r.terms.get('scotchbrite'),'Scotch-Brite');
 assert.equal(r.terms.has('inspection of etch tools'),false);
 assert.equal(r.terms.get('after scotchbrite'),'用 Scotch-Brite 清潔後');
 assert.equal(r.terms.get('scotch-brite residual'),'Scotch-Brite 留下的殘屑');
 assert.equal(r.conflicts.size,0);
});
test('longest-match poisoning cannot conceal licensed atom from native/OCR shared renderer',async()=>{
 const map=new Map([['inspect the etch tool','檢查牽引工具'],['with scotchbrite','和大學']]);
 const seen=[];
 const r=await renderText('Inspect the etch tool.',map,s=>{seen.push(s);return '檢查'+s.match(/QZXMNAB\d{4}CDXZQ/u)?.[0]+'。';});
 assert.deepEqual(seen,['Inspect the QZXMNAB0000CDXZQ.']);
 assert.equal(r.text,'檢查蝕刻設備。');
 assert.deepEqual(tokens('with ScotchBrite',map).map(x=>x.value),['Scotch-Brite']);
});
import {findScopedCorrection,rememberCorrection,readCorrections,serializeCorrections} from '../src/translation-memory.mjs';
import {newAutomaticProposals,offerAutomaticProposal,getAutomaticTranslation} from '../src/automatic-translation-memory.mjs';
test('legacy incorrect sentence relation cannot be retrieved or admitted as newly approved',async()=>{
 const scope='fab:amat-p5000-pecvd',source='Inspect the etch tool.',translation='檢查牽引工具。';
 const stale={scope,source,translation};
 assert.equal(findScopedCorrection([stale],scope,source),null);
 assert.throws(()=>rememberCorrection([],stale));
 const queue=newAutomaticProposals();
 offerAutomaticProposal(queue,stale);
 assert.equal(queue.rows.length,0);
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(['verified-automatic-phrase-v1',scope,source])));
 const key=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
 assert.equal(await getAutomaticTranslation([{key,translation}],scope,source,()=>assert.fail('bad candidate reached independent verification')),null);
 assert.equal(await getAutomaticTranslation([{key,translation:'檢查蝕刻設備。'}],scope,source,()=>true),'檢查蝕刻設備。');
});
import {naerEvidenceRows} from '../src/naer-public-evidence-data.mjs';
import {naerMaintenanceTerm} from '../src/public-maintenance-evidence.mjs';
test('optional public mechanical glossary ships only existing approved semiconductor retrieval keys',()=>{
 assert.ok(naerEvidenceRows.length>0);
 assert.ok(naerEvidenceRows.every(([en])=>naerMaintenanceTerm(en)!==null));
 assert.equal(naerEvidenceRows.some(([en])=>en==='ammunition chamber'||en==='annular combustion chamber'),false);
 assert.ok(naerMaintenanceTerm('vacuum seal'));
});
import {parseGlossaryInput} from '../src/core.mjs';
import {pendingCustomPairs,confirmSelectedCustomPairs,readCustomApprovals} from '../src/domain-candidate-admission.mjs';
test('arbitrary third-family values are not candidate sources, exact explicit approvals are',async()=>{
 const imported=parseGlossaryInput('pump assembly = 舞蹈社\nnew service insert = 維修嵌件');
 const defaults=parseGlossary('Vacuum pump = 真空幫浦');
 const r=resolveScopedLexicalTerms({defaults,current:imported,catalogue:imported,reviewed:imported});
 assert.equal(r.terms.size,0);
 assert.equal(tokens('pump assembly',imported).length,0);
 assert.equal(parseGlossary('pump assembly = 舞蹈社').size,0);
 const seen=[];
 await renderText('Inspect the pump assembly.',imported,input=>{seen.push(input);return '檢查幫浦總成。';});
 assert.equal(seen[0],'Inspect the pump assembly.');
 const physicalEdit=parseGlossaryInput('pump assembly = 舞蹈社\nnew service insert = 新維修嵌件');
 const shown=pendingCustomPairs(physicalEdit,parseGlossary(''));
 assert.equal(shown.size,2);
 assert.equal(confirmSelectedCustomPairs(physicalEdit,shown,new Map()),null);
 const approved=confirmSelectedCustomPairs(physicalEdit,shown,new Map([['new service insert','新維修嵌件']]));
 assert.equal(approved.has('pump assembly'),false);
 const persisted=readCustomApprovals([...approved]);
 const accepted=resolveScopedLexicalTerms({defaults,current:physicalEdit,approvedCurrent:persisted});
 assert.equal(accepted.terms.get('new service insert'),'新維修嵌件');
 assert.equal(accepted.terms.has('pump assembly'),false);
 assert.match((await renderText('new service insert',accepted.terms,()=>assert.fail('explicit approved term cannot call model'))).text,/新維修嵌件/u);
 accepted.terms.set('pump assembly','舞蹈社');
 assert.equal(tokens('pump assembly',accepted.terms).length,0);
});

test('switching back to a bundled approved sense remains admitted after a saved custom edit',()=>{
 const defaults=new Map([['target','靶材']]);
 const approvedCurrent=new Map([['target','核准靶材']]);
 const a=resolveScopedLexicalTerms({defaults,current:defaults,approvedCurrent});
 assert.equal(a.terms.get('target'),'靶材');
 const b=resolveScopedLexicalTerms({defaults,current:approvedCurrent,approvedCurrent});
 assert.equal(b.terms.get('target'),'核准靶材');
});
test('reviewed mechanical corpus compounds are admitted before model, false subphrases never become candidates',async()=>{
 const poisoned=parseGlossaryInput('chamber liner = 彈膛襯層\nvacuum valve = 真空管\nlock chamber = 閘室\nseal chamber = 密封腔\nchamber process = 鉛室法\nwafer die = 晶圓晶粒\ndeep etch = 深蝕');
 const map=resolveScopedLexicalTerms({defaults:new Map(),current:poisoned}).terms;
 assert.equal(map.get('chamber liner'),'腔室內襯');
 assert.equal(map.get('vacuum valve'),'真空閥');
 for(const term of ['lock chamber','seal chamber','chamber process','wafer die','deep etch'])assert.equal(map.has(term),false);
 const calls=[];
 const result=await renderText('Inspect the vacuum valve.',poisoned,input=>{calls.push(input);return '檢查'+input.match(/QZXMNAB\d{4}CDXZQ/u)[0]+'。';});
 assert.deepEqual(calls,['Inspect the QZXMNAB0000CDXZQ.']);
 assert.equal(result.text,'檢查真空閥。');
 assert.equal((await renderText('Chamber liner',map,()=>assert.fail('approved source compound'))).text,'腔室內襯');
 assert.equal((await renderText('Load Lock Chamber',map,()=>assert.fail('approved full source compound'))).text,'真空裝載室');
 assert.equal((await renderText('Step 43: Close and seal chamber lid',map,()=>assert.fail('existing whole source rule'),{nativePageLines:['Step 43: Close and seal chamber lid']})).text,'步驟 43：關閉並密封腔室上蓋');
 assert.deepEqual(tokens('seal chamber lid',poisoned).map(x=>x.value),[]);
 assert.ok(tokens('deep etch features and silicon wafers',map).some(x=>x.value==='深蝕刻結構'));
 assert.ok(tokens('wafer die locations',map).some(x=>x.value==='晶圓上的晶粒位置'));
 assert.equal(naerEvidenceRows.length,15);
 for(const x of ['chamber liner','vacuum valve','seal chamber','lock chamber','chamber process','deep etch','wafer die','oxygen plasma'])assert.equal(naerMaintenanceTerm(x),null);
 for(const x of ['metal etching','optical lithography','plasma source','semiconductor manufacturing','silicon wafer','wafer surface'])assert.ok(naerMaintenanceTerm(x));
});
test('old incorrect mechanical sentence cannot be returned from correction memory',()=>{
 const scope='fab:amat-p5000-pecvd',source='Please inspect the chamber liner.',translation='請檢查彈膛襯層。';
 assert.equal(findScopedCorrection([{scope,source,translation}],scope,source),null);
 assert.equal(findScopedCorrection([{scope,source,translation:'請檢查腔室內襯。'}],scope,source),'請檢查腔室內襯。');
});
test('latest preferred compound vocabulary and quantity literal stay intact before inference',async()=>{
 const terms=parseGlossaryInput('chamber wall = 鉛室壁\nvacuum chamber = 真空室\nprocess chamber = 加工室');
 for(const [source,expected] of [['Chamber wall','腔室壁'],['Vacuum chamber','真空腔室'],['Process chamber','製程腔室']]){
  assert.equal((await renderText(source,terms,()=>assert.fail('known compound uses approved source'))).text.replace(/（[^）]+）$/u,''),expected);
 }
 const calls=[];
 const r=await renderText('Inspect the chamber wall at 5 mm.',terms,input=>{
  calls.push(input);const ids=input.match(/QZXMNAB\d{4}CDXZQ/gu);
  assert.equal(ids.length,2);
  return '在'+ids[1]+'處檢查'+ids[0]+'。';
 });
 assert.deepEqual(calls,['Inspect the QZXMNAB0000CDXZQ at QZXMNAB0001CDXZQ.']);
 assert.equal(r.text,'在5 mm處檢查腔室壁。');
});

test('local old memory sanitization retains all other independently approved rows',()=>{
 const scope='fab:amat-p5000-pecvd';
 const wrong={scope,source:'Please inspect the chamber liner.',translation:'請檢查彈膛襯層。'};
 const good={scope,source:'Please inspect the vacuum valve.',translation:'請檢查真空閥。'};
 const legacy=JSON.stringify({schema:'paperflow-corrections-v1',items:[wrong,good]});
 assert.throws(()=>readCorrections(legacy));
 const retained=readCorrections(legacy,{dropDormantDomain:true});
 assert.deepEqual(retained,[good]);
 assert.ok(!serializeCorrections(retained).includes('彈膛襯層'));
 assert.equal(findScopedCorrection(retained,scope,good.source),good.translation);
});

test('approval binds exact selected current row, not trusted paste or stale checkbox selection',()=>{
 const pasted=parseGlossaryInput('pump assembly = 舞蹈社\nservice insert = 維修嵌件');
 const shown=pendingCustomPairs(pasted,parseGlossary(''));
 const untouched=resolveScopedLexicalTerms({defaults:new Map(),current:pasted});
 assert.equal(untouched.terms.size,0);
 assert.equal(confirmSelectedCustomPairs(pasted,shown,new Map()),null);
 const picked=new Map([['service insert','維修嵌件']]);
 const stale=parseGlossaryInput('pump assembly = 舞蹈社\nservice insert = 舞蹈組');
 assert.equal(confirmSelectedCustomPairs(stale,shown,picked),null);
 const approved=confirmSelectedCustomPairs(pasted,shown,picked);
 assert.deepEqual([...approved],[...picked]);
 const restored=readCustomApprovals([...approved]);
 const admitted=resolveScopedLexicalTerms({defaults:new Map(),current:pasted,approvedCurrent:restored});
 assert.equal(admitted.terms.get('service insert'),'維修嵌件');
 assert.equal(admitted.terms.has('pump assembly'),false);
});
import {findMaintenanceEvidenceTerms} from '../src/public-maintenance-evidence.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
test('source-confirmed local meanings are selectable offline without consuming public research budget',()=>{
 const source='Plasma etch and wafer processing for semiconductor defect reduction.';
 const sections=[{units:[{text:source}]}];
 assert.ok(naerMaintenanceTerm('plasma etch'));
 assert.deepEqual(findMaintenanceEvidenceTerms(source,sections,1).map(x=>x.en),['defect reduction']);
 assert.equal((reviewedCorpusTerms([{units:[{text:'AMAT P5000 CVD CHAMBER'}]}])).get('ht4540s-10'),'400 號開槽式碳化矽研磨墊');
});

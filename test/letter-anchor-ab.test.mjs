import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildLetterPlan,restoreCompared,verifyLetterNativeCustody} from './letter-anchor-ab-source.mjs';
const source='Inspect the AB-042 before removing the CD-052.';
const terms=new Map(),plan=buildLetterPlan(source,terms);
test('zero-free complete marker identities, exact order and count only; no production permission',()=>{
 assert.equal(plan.seq.length,2);
 const [a,b]=plan.seq.map(s=>s[1]);const [x,y]=plan.seq.map(s=>s[0]);
 assert.ok(!/\d/u.test(a+b));assert.notEqual(a,b);
 const good='移除 '+b+' 前檢查 '+a+'。';
 // Restoration in original anchor order is mandatory even if a rearranged
 // target is grammatical. No positional guessing, no residual source prose.
 assert.equal(restoreCompared(source,plan,good,'letter'),null);
 const correct='檢查 '+a+'，須於移除 '+b+' 前完成。';
 const actual=restoreCompared(source,plan,correct,'letter');
 assert.equal(restoreCompared(source,plan,'檢查 '+a+' 後移除 '+b+'。','letter'),null);
 // Existing numeric/meaning checks are not a semantic certification. An
 // independently reviewed actual target remains required after any PASS.
 assert.equal(actual,'檢查 AB-042，須於移除 CD-052 前完成。');
 assert.equal(restoreCompared(source,plan,'檢查 '+x+'，須於移除 '+y+' 前完成。','legacy'),actual);
 for(const invalid of ['檢查 '+a,'檢查 '+a+a+' 後才能移除 '+b+'。','檢查 '+a.replace('K','Z')+' 後才能移除 '+b+'。','檢查 '+a+' 後才能移除 '+b+'。 do not','檢查 '+a+' 後才能移除 '+b+'。 999','檢查 '+a+' 後才能移除 '+b+'。 '+x,'檢查 '+a.slice(0,-1)+' 後才能移除 '+b+'。'])assert.equal(restoreCompared(source,plan,invalid,'letter'),null);
 assert.equal(restoreCompared(source,plan,'檢查 '+x.replace('0000','000')+' 後才能移除 '+y+'。','legacy'),null);
 assert.equal(buildLetterPlan('Do QZXMN now.',terms),null);
});

test('actual retained source/geometry/unique native anchor pins reject foreign custody',()=>{
 const H=x=>createHash('sha256').update(x).digest('hex'),text='Invented source row.',geometry=[[0,0,300,400],0],item={text,x:10,y:20,w:30,h:10,pixelBox:[20,40,80,60],upright:true},items=[item];
 const pin={ordinal:1,sourceSHA:H(text),sourceNativeSHA:H(JSON.stringify(items)),sourceGeometrySHA:H(JSON.stringify(geometry)),anchorSHA:H(JSON.stringify({start:0,end:0,itemsSha:H(JSON.stringify(items)),boxes:[[10,20,30,10]]}))};
 assert.equal(verifyLetterNativeCustody(pin,items,geometry,[text]),true);
 for(const key of ['sourceSHA','sourceNativeSHA','sourceGeometrySHA','anchorSHA'])assert.equal(verifyLetterNativeCustody({...pin,[key]:'0'.repeat(64)},items,geometry,[text]),false);
 assert.equal(verifyLetterNativeCustody(pin,items,geometry,[text,text]),false);
 assert.equal(verifyLetterNativeCustody(pin,[{...item,x:11}],geometry,[text]),false);
});
test('hosted comparator keeps packed CSP and serves no source modules over HTTP',async()=>{
 const {readFile}=await import('node:fs/promises');
 const script=await readFile(new URL('./letter-anchor-ab-hosted.mjs',import.meta.url),'utf8');
 const check=s=>s.includes("globalThis.__letterABOpen=()=>createAuxiliaryEngine()")&&s.includes("await context.addInitScript({content:owner.outputFiles[0].text})")&&s.includes("verified-package-source-owner")&&s.includes("await exactSource('package-lock.json')")&&s.includes("r.request().isNavigationRequest()&&r.request().method()==='GET'&&url.href===origin+'/'")&&s.includes("if(req.url==='/')")&&!/bypassCSP|import\(['"]\/src\/engine|modules\.has\(req\.url\)/u.test(s);
 assert.equal(check(script),true);
 for(const mutant of [script+'\nconst bypassCSP=true;',script.replace("globalThis.__letterABOpen()","import('/src/engine.mjs')"),script.replace("await context.addInitScript({content:owner.outputFiles[0].text})","await context.addInitScript({content:'noop'})"),script.replace("if(req.url==='/')","if(true)")])assert.equal(check(mutant),false);
});

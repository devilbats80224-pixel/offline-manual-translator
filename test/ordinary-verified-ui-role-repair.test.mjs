import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {ordinaryRequiredBodyRepairPlan,applyOrdinaryRequiredBodyRepairs,inspectOrdinaryVisualPage} from '../src/ordinary-visual-completion.mjs';
import {recordNativeItemOwnership} from '../src/native-item-ownership.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
test('actual TEOS approved complete source UI mode/menu corrects only wrong scoped current member readings, never document manuals',()=>{
 const p=packs.find(x=>x.id==='amat-p5000-rit-teos'),page=5,a=readRetainedSearchablePage(p,page),s=structuredClone(a.effectiveSourceVariant??p.nativeSkeleton[page-1]),lines=s.units.map(u=>u.orig),body={lines,result:lines.map((_,i)=>p.body[page-1].result[i]??'')},terms=parseGlossary(glossarySeed),ids=[12,13,18,19];
 body.result[12]='6.5.3 請確保熱交換器已開啟。前往系統、監控設施、暖氣';body.result[13]='熱交換器框架（Exchanger Frame）、HX1 並選擇 On（開啟）。（液位將顯示 Low）';body.result[18]='6.5.5 確認系統處於 Manual Mode（手動模式）。System State（系統狀態）旁應顯示';body.result[19]='手動。如果沒有,則轉到系統、控制系統和選擇手冊。';
 const args={body,terms,edition:p.rawSHA,page},plan=ordinaryRequiredBodyRepairPlan(args).filter(r=>ids.includes(r.ordinal));assert.deepEqual(plan.map(r=>r.ordinal),ids);assert.deepEqual(plan.map(r=>r.target),ids.map(i=>a.rows.find(r=>r.rowId===i).translation));
 assert.equal(ordinaryRequiredBodyRepairPlan({...args,edition:'f'.repeat(64)}).filter(r=>ids.includes(r.ordinal)).length,0);
 assert.equal(ordinaryRequiredBodyRepairPlan({...args,blocked:(_s,n)=>n===19}).filter(r=>r.ordinal===18||r.ordinal===19).length,0);assert.equal(ordinaryRequiredBodyRepairPlan({...args,blocked:source=>source.includes('System State')&&source.includes('select Manual')}).filter(r=>r.ordinal===18||r.ordinal===19).length,0);
 const custom=new Map(terms);Object.defineProperty(custom,'userKeys',{value:new Set(['manual'])});assert.equal(ordinaryRequiredBodyRepairPlan({...args,terms:custom}).filter(r=>r.ordinal===18||r.ordinal===19).length,0);
 const unrelated={lines:['Read the equipment manual.','Select Manual from the file list.'],result:['閱讀設備手冊。','從檔案清單選擇手冊。']};assert.deepEqual(ordinaryRequiredBodyRepairPlan({...args,body:unrelated}),[]);
 const image={lines:[],result:[]},frame={page,sourceSHA:p.rawSHA,current:()=>true,rows:ids.map((n,i)=>({rowId:n,memberOrdinals:[n],source:lines[n],translation:body.result[n],boxes:[[100,100+i*20,800,118+i*20]]})),layout:[],overflow:[]},wrong=inspectOrdinaryVisualPage({page,frame,body,image,nativeSection:s,terms});
 assert.ok(ids.every(n=>wrong.evidence.bodyRequiredReadingCorrections.includes(n)));assert.equal(wrong.complete,false);
 assert.deepEqual(applyOrdinaryRequiredBodyRepairs({...args,section:s,current:()=>true}),[],'copied source is not a native repair receipt');
 const items=[],bindings=new Map();for(const i of ids){s.units[i].tr=body.result[i];for(const b of s.units[i].boxes){bindings.set(b,[items.length]);items.push({str:b.text,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns[0].fontName});}}
 recordNativeItemOwnership({items},s,bindings);const changed=applyOrdinaryRequiredBodyRepairs({...args,section:s,current:()=>true});assert.deepEqual(changed.map(r=>r.ordinal),ids);assert.ok(ids.every(n=>s.units[n].tr===body.result[n]));assert.equal(wrong.current(),false,'old rendered frame does not inherit repaired source reading or placement');
 assert.equal(ordinaryRequiredBodyRepairPlan(args).filter(r=>ids.includes(r.ordinal)).length,0);
});

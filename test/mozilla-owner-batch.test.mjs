import test from 'node:test';import assert from 'node:assert/strict';
import {translateMozillaSourceVector,createMozillaPageBatch,runOrderedMozillaOwners} from '../src/mozilla-owner-batch.mjs';
test('one true vector call, independent exact source order, per-owner failure and unchanged neighbors',()=>{
 let calls=0,deleted=0;
 class Vector{constructor(){this.a=[];}push_back(v){this.a.push(v);}delete(){deleted++;}}
 const engine={VectorString:Vector,VectorResponseOptions:Vector};
 const service={translate(model,messages,options){calls++;assert.deepEqual(messages.a,['Known unknown one','Unknown empty','Unknown wrong owner','Unknown four']);assert.equal(options.a.length,4);return {size:()=>4,get:i=>({getOriginalText:()=>i===2?'Foreign source':messages.a[i],getTranslatedText:()=>['第一','', '外來','第四'][i]}),delete(){deleted++;}}}};
 const requireTarget=s=>{if(!s){const e=Error();e.code='MOZILLA_EMPTY_TARGET';throw e;}return s;};
 const output=translateMozillaSourceVector({engine,service,model:{},sources:['Known unknown one','Unknown empty','Unknown wrong owner','Unknown four',''],requireTarget});
 assert.equal(calls,1);assert.equal(deleted,3);assert.deepEqual(output.map(r=>[r.ok,r.target??null,r.code??null]),[[true,'第一',null],[false,null,'MOZILLA_EMPTY_TARGET'],[false,null,'MOZILLA_VECTOR_ITEM_HELD'],[true,'第四',null],[false,null,'MOZILLA_VECTOR_ITEM_HELD']]);
});
test('relation hits never enter model batch; only distinct source/context misses submitted once, ordered current results',async()=>{
 const known=new Map([['Wafer','晶圓']]),context={},units=['Wafer','Remove the ring.','Close the chamber.','Inspect the screw.'].map(text=>({text})),calls=[];let current=true;
 const batch=createMozillaPageBatch(async rows=>{calls.push(rows);return rows.map(({text})=>({ok:true,target:{'Remove the ring.':'移除環','Close the chamber.':'關閉腔室','Inspect the screw.':'檢查螺絲'}[text]}));},{current:()=>current});
 const result=await runOrderedMozillaOwners(units,u=>known.get(u.text)??batch.request(u.text,{source:u,context,area:'body',reason:'primary'}));
 await batch.close();assert.deepEqual(result,['晶圓','移除環','關閉腔室','檢查螺絲']);assert.equal(calls.length,1);assert.deepEqual(calls[0].map(r=>r.text),units.slice(1).map(u=>u.text));assert.ok(calls[0].every((r,i)=>r.provenance.source===units[i+1]&&r.provenance.context===context));
 let sent=0;const stale=createMozillaPageBatch(async()=>{sent++;return [];},{current:()=>current});const p=stale.request('foreign',{source:{},context});current=false;await assert.rejects(p,{name:'AbortError'});await stale.close();assert.equal(sent,0);
});
test('individual refusal does not replay or steal another owner and stale in-flight output is never published',async()=>{
 const context={},a={},b={};let n=0;const batch=createMozillaPageBatch(async()=>{n++;return [{ok:false,code:'MOZILLA_EMPTY_TARGET'},{ok:true,target:'可讀譯文'}];});
 const p=batch.request('A',{source:a,context}),q=batch.request('B',{source:b,context});let [r,s]=await Promise.allSettled([p,q]);assert.equal(r.status,'rejected');assert.equal(r.reason.code,'MOZILLA_EMPTY_TARGET');assert.equal(s.value,'可讀譯文');assert.equal(n,1);await batch.close();
 let release,entered,live=true;const started=new Promise(r=>entered=r);const x=createMozillaPageBatch(async()=>{entered();await new Promise(r=>release=r);return [{ok:true,target:'舊譯文'}];},{current:()=>live});const pending=x.request('A',{source:a,context});await started;live=false;release();await assert.rejects(pending,{name:'AbortError'});await x.close();
});

test('same exact model wire and captured context reuse local raw draft only; foreign context is independent',async()=>{let requests=0;const a={},b={},ctx={},foreign={};const batch=createMozillaPageBatch(async rows=>{requests+=rows.length;return rows.map(()=>({ok:true,target:'同一模型字串'}));});const r=await Promise.all([batch.request('same',{source:a,context:ctx,area:'body',reason:'primary'}),batch.request('same',{source:b,context:ctx,area:'body',reason:'primary'}),batch.request('same',{source:b,context:foreign,area:'body',reason:'primary'})]);assert.equal(requests,2);assert.equal(r.length,3);assert.equal(await batch.request('same',{source:a,context:ctx,area:'body',reason:'sentence-retry'}),'同一模型字串');assert.equal(requests,2);await batch.close();});

test('device-adaptive owner window keeps a single transport and admits exactly ordered bounded batches',async()=>{
 const {chooseMozillaOwnerWindow,createMozillaPageBatch,runOrderedMozillaOwners}=await import('../src/mozilla-owner-batch.mjs');assert.equal(chooseMozillaOwnerWindow({cores:12,memory:8}),8);assert.equal(chooseMozillaOwnerWindow({cores:8,memory:8,mobile:true}),8);assert.equal(chooseMozillaOwnerWindow({cores:8,memory:8,mobile:false}),8);assert.equal(chooseMozillaOwnerWindow({cores:12,memory:undefined,mobile:true}),2);assert.equal(chooseMozillaOwnerWindow({cores:2,memory:1,mobile:true}),2);
 let active=0,max=0;const sizes=[],context={},rows=Array.from({length:10},(_,i)=>({text:'source'+i,meta:{source:{},context}}));const batch=createMozillaPageBatch(async rows=>{max=Math.max(max,++active);sizes.push(rows.length);await new Promise(r=>setTimeout(r,2));active--;return rows.map(r=>({ok:true,target:'譯'+r.text}));},{width:3});
 const result=await runOrderedMozillaOwners(rows,r=>batch.request(r.text,r.meta),{width:3});await batch.close();assert.deepEqual(result,rows.map(r=>'譯'+r.text));assert.equal(max,1);assert.ok(sizes.every(n=>n<=3));assert.equal(sizes.reduce((a,b)=>a+b,0),10);assert.throws(()=>createMozillaPageBatch(()=>{}, {width:99}),/window invalid/);
});

test('adaptive owner vector uses actual engine window feedback, exact ordered owners and one serialized dispatch regardless of device category',async()=>{
 const {createAdaptiveMozillaOwnerController,mozillaOwnerWorkCost,chooseMozillaOwnerWindow}=await import('../src/mozilla-owner-batch.mjs');const context={},inputs=Array.from({length:12},(_,i)=>({text:'source'+i,meta:{source:{i},context}}));let active=0,max=0,lag=0,ticks=0,pressure=false;const sizes=[],controller=createAdaptiveMozillaOwnerController({owners:inputs.length,bytes:20e6,cores:12,memory:undefined,now:()=>ticks,sampleLoopDelay:async()=>lag,readPressure:()=>pressure});
 assert.equal(controller.snapshot().width,1);const transport=createMozillaPageBatch(async rows=>{max=Math.max(max,++active);sizes.push(rows.length);ticks+=10;await new Promise(r=>setTimeout(r,1));active--;if(sizes.length===3){pressure=true;lag=70;}return rows.map(r=>({ok:true,target:'譯'+r.text}));},{width:chooseMozillaOwnerWindow({cores:12,memory:undefined})});
 try{const result=await runOrderedMozillaOwners(inputs,r=>transport.request(r.text,r.meta),{width:2,controller,costOf:r=>mozillaOwnerWorkCost(r.text)});assert.deepEqual(result,inputs.map(r=>'譯'+r.text));}finally{await transport.close();}
 assert.deepEqual(sizes.slice(0,3),[1,1,2]);assert.ok(sizes.slice(3).every(n=>n===1));assert.equal(max,1);assert.equal(sizes.reduce((a,b)=>a+b,0),inputs.length);
 const strong=createAdaptiveMozillaOwnerController({owners:80,bytes:20e6,cores:12,memory:8,readPressure:()=>false,sampleLoopDelay:async()=>0});assert.equal(strong.snapshot().ceiling,8);for(let i=0;i<12;i++)await strong.observe({elapsedMs:20,costs:[mozillaOwnerWorkCost('exact source owner'),mozillaOwnerWorkCost('another owner')]});assert.equal(strong.snapshot().width,8);assert.equal(strong.available({first:0,last:79,costAt:i=>mozillaOwnerWorkCost('source'+i),activeBytes:strong.snapshot().budget-16*1024*1024}),1,'already reserved source page work prevents a second owner slot');
 const weak=createAdaptiveMozillaOwnerController({owners:80,bytes:20e6,cores:2,memory:2,readPressure:()=>false,sampleLoopDelay:async()=>0});assert.equal(weak.snapshot().ceiling,1);
});

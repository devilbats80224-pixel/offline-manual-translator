import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ordinaryEquipmentPlan,createOrdinaryEquipmentLookup,ordinarySearchLink} from '../src/ordinary-equipment-lookup.mjs';
const known='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
const lines=['Manufacturer: Example Fabrication Tools','Model: AMAT 5500 TXZ','Vendor P/N: HT179080D',
 'Part number: XYZ-P22','Technical term: vacuum chamber calibration',
 'Serial number: HT888888','Asset tag: AMAT 2000','Password: HT667788',
 'https://example.invalid Model: AMAT 2400'];
const input=(digest='f'.repeat(64),text=lines)=>({file:{name:'synthetic.pdf'},doc:{fileDigest:digest,sections:[{units:text.map(text=>({text}))}]}});
const response=v=>new Response(JSON.stringify(v),{headers:{'Content-Type':'application/json'}});
test('ordinary equipment source bind is independent of public-file digest/logo and excludes unit/private fields',()=>{
 const j=input(),a=ordinaryEquipmentPlan(j);
 assert.deepEqual(ordinaryEquipmentPlan(input(known)),a);
 for(const item of ['Example Fabrication Tools','AMAT 5500 TXZ','HT179080D','XYZ-P22','vacuum chamber calibration'])
  assert.ok(a.some(r=>r.query===item),JSON.stringify(a));
 for(const bad of ['HT888888','AMAT 2000','HT667788','AMAT 2400'])assert.ok(!a.some(r=>r.query===bad));
 assert.deepEqual(ordinaryEquipmentPlan(input(null,[...lines,'FOR INTERNAL USE ONLY'])),[]);
 assert.deepEqual(ordinaryEquipmentPlan({...j,file:{name:'機密手冊.pdf'}}),[]);
 const ordinaryNumbers=ordinaryEquipmentPlan(input(null,['Model: 2300','Vendor P/N: 0010-14616','Serial number: 0010-14618']));
 assert.deepEqual(ordinaryNumbers.map(x=>x.query),['0010-14616','2300']);
 const part=a.find(x=>x.query==='XYZ-P22');
 assert.equal(new URL(ordinarySearchLink(j,part)).searchParams.get('q'),'XYZ-P22');
 assert.equal(ordinarySearchLink(j,{kind:'product-search',query:'HT888888'}),null);
});
test('explicit current file consent can call supported providers, no-hit stops, similar records are not adopted',async()=>{
 const all=[],j=input(),plan=ordinaryEquipmentPlan(j);
 const service=createOrdinaryEquipmentLookup({fetcher:async (raw,options)=>{
  const url=new URL(raw);all.push(url);
  assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');assert.equal(options.body,undefined);
  if(url.pathname.includes('/search')){
   assert.equal(url.searchParams.get('search'),'HT179080D');
   return response([{title:'HT179080',subtype:'product',url:'https://www.foamtecintlwcc.com/product/ht179080/',id:9}]);
  }
  if(url.pathname.includes('/media')){
   assert.equal(url.searchParams.get('search'),'amat-5500-txz');
   return response([]);
  }
  assert.equal(url.searchParams.get('query.bibliographic'),'vacuum chamber calibration');
  return response({message:{items:[
   {DOI:'10.1234/design.1',title:['Vacuum chamber calibration testing']},
   {DOI:'10.1234/unrelated.1',title:['A quiet holiday']}
  ]}});
 }});
 service.select(j);
 const part=plan.find(x=>x.query==='HT179080D'),model=plan.find(x=>x.query==='AMAT 5500 TXZ');
 assert.equal(await service.run({job:j,item:part}),null);
 assert.equal(await service.run({job:input(known),item:part,approved:true}),null);
 assert.equal(await service.run({job:j,item:Object.freeze({kind:'catalog-part',query:'HT888888'}),approved:true}),null);
 assert.equal(all.length,0);
 assert.deepEqual((await service.run({job:j,item:part,approved:true})).items,[]);
 assert.equal(await service.run({job:j,item:part,approved:true}),null);
 assert.deepEqual((await service.run({job:j,item:model,approved:true})).items,[]);
 const result=await service.run({job:j,item:plan.find(x=>x.query==='vacuum chamber calibration'),approved:true});
 assert.equal(result.items.length,1);assert.equal(result.items[0].url,'https://doi.org/10.1234/design.1');
 assert.equal(Object.hasOwn(result,'learned'),false);assert.equal(all.length,3);
});
test('scope switch cancels before another HTTP request and suppresses late data',async()=>{
 let release,wire,attempts=0;
 const j=input(),sku=ordinaryEquipmentPlan(j).find(x=>x.query==='HT179080D');
 const service=createOrdinaryEquipmentLookup({fetcher:async (_u,o)=>{attempts++;wire=o.signal;return await new Promise(r=>release=r);}});
 service.select(j);
 const task=service.run({job:j,item:sku,approved:true});
 await Promise.resolve();service.select(input(known));assert.equal(wire.aborted,true);
 release(response([{id:8,title:'HT179080D',subtype:'product',url:'https://www.foamtecintlwcc.com/product/ht179080d/'}]));
 assert.equal(await task,null);assert.equal(attempts,1);
});

test('all independently named public SKU candidates survive prior count cutoffs',async()=>{
 const rows=Array.from({length:20},(_,i)=>'Vendor P/N: HT'+(90000000+i)),j=input(null,[...rows,'Serial number: HT99999999']),plan=ordinaryEquipmentPlan(j),sent=[];
 assert.equal(plan.length,rows.length);
 const service=createOrdinaryEquipmentLookup({fetcher:async raw=>{sent.push(new URL(raw).searchParams.get('search'));return response([]);}});
 service.select(j);
 for(const item of plan)assert.deepEqual((await service.run({job:j,item,approved:true})).items,[]);
 assert.deepEqual(sent,rows.map(r=>r.split(': ')[1]));
 assert.equal(await service.run({job:j,item:plan[0],approved:true}),null);
});

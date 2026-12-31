import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {publicTrailingUrlRows} from '../src/public-trailing-url-host-intent.mjs';
import {acceptCurrentUrlPair,findCurrentUrlPair,currentUrlPlacementComplete} from './public-url-current-archive-proof.mjs';
const source='View “How to” instructional videos on http://www.foamtecintlwcc.com/flash/';
const url='http://www.foamtecintlwcc.com/flash/';
test('current real URL reading checks original link and instruction meaning on both modes, not the old translated fingerprint or row wording',()=>{
 const docs=packs.filter(p=>publicTrailingUrlRows(p.rawSHA));assert.equal(docs.length,13);
 for(const p of docs)for(const ordinary of [true,false]){
  for(const row of publicTrailingUrlRows(p.rawSHA)){
   const prefix=row.kind==='trailing-url-prefix';
   const pair={edition:p.rawSHA,row,ordinary,source:prefix?source:'Step 3:'};
   const good=prefix?['觀看操作教學影片：'+url,'瀏覽操作教學影片：'+url,'操作教學影片：'+url]:['步驟 3：','第 3 步：'];
   const bad=prefix?['其他影片：'+url,'不要觀看操作教學影片：'+url,'觀看操作教學影片：'+url.replace('/flash/','/wrong/'),url,'觀看操作教學影片：'+url+'文字']:['步驟 4：','第 3 頁：','Step 3:','步驟：'];
   for(const target of good)assert.equal(acceptCurrentUrlPair({...pair,target}),true,p.id+' '+target);
   for(const target of bad)assert.equal(acceptCurrentUrlPair({...pair,target}),false,p.id+' '+target);
   assert.equal(acceptCurrentUrlPair({...pair,source:pair.source+' altered',target:good[0]}),false);
  }
 }
});

test('source-qualified URL and step resolve unique current rows after grouping changes; duplicates and missing translations fail',()=>{
 const p=packs.find(p=>p.id==='foamtec-31'),rows=publicTrailingUrlRows(p.rawSHA),args={edition:p.rawSHA,row:rows[0]},body={source:['unrelated',source,'Step 3:'],target:['其他','觀看操作教學影片：'+url,'第 3 步：']};
 assert.equal(findCurrentUrlPair({...args,body})?.index,1);
 assert.equal(findCurrentUrlPair({...args,row:rows[1],body})?.index,2);
 assert.equal(findCurrentUrlPair({...args,body:{source:[source,source],target:[body.target[1],body.target[1]]}}),null);
 assert.equal(findCurrentUrlPair({...args,body:{source:body.source,target:['其他','','第 3 步：']}}),null);
});

import {preparePublicTrailingUrlHostIntent,verifyPublicTrailingUrlWireText} from '../src/public-trailing-url-host-intent.mjs';
import {createHash} from 'node:crypto';
test('native intent authenticates the current valid target hash and rejects wrong meaning or forged target digest',async()=>{
 const p=packs.find(p=>p.id==='foamtec-31'),edition=p.rawSHA,rows=publicTrailingUrlRows(edition);
 const units=Array.from({length:14},(_,i)=>({orig:'other '+i,text:'other '+i,tr:'其他',boxes:[{x:5,y:5+i*10,w:100,h:8}]}));
 for(const r of rows){const text=r.kind==='trailing-url-prefix'?source:'Step 3:';units[r.rowIndex]={orig:text,text,tr:r.kind==='trailing-url-prefix'?'瀏覽操作教學影片：'+url:'第 3 步：',boxes:[{x:5,y:5+r.rowIndex*10,w:100,h:8}]};}
 const section={p:2,view:{rotation:0,viewBox:[0,0,612,792]},units},sections=[{p:1,units:[]},section];
 const plan=await preparePublicTrailingUrlHostIntent({edition,section,sections});assert.ok(plan);assert.equal(plan.current(),true);
 const h=s=>createHash('sha256').update(s).digest('hex');assert.equal(plan.rows[0].targetSHA,h(units[rows[0].rowIndex].tr));assert.notEqual(plan.rows[0].targetSHA,rows[0].targetSHA);
 assert.equal(await verifyPublicTrailingUrlWireText(edition,plan.rows),true);
 const forged=structuredClone(plan.rows);forged[0].targetSHA='0'.repeat(64);assert.equal(await verifyPublicTrailingUrlWireText(edition,forged),false);
 const wrong=structuredClone(plan.rows);wrong[0].localized=wrong[0].current='不要觀看操作教學影片：'+url;wrong[0].targetSHA=h(wrong[0].current);assert.equal(await verifyPublicTrailingUrlWireText(edition,wrong),false);
 const shift={orig:'reflowed previous row',text:'reflowed previous row',tr:'前段',boxes:[{x:5,y:5,w:100,h:8}]};units.unshift(shift);const shifted=await preparePublicTrailingUrlHostIntent({edition,section,sections});assert.ok(shifted);assert.equal(shifted.rows[0].rowIndex,rows[0].rowIndex+1);assert.equal(await verifyPublicTrailingUrlWireText(edition,shifted.rows),true);units.shift();
 units[rows[0].rowIndex].tr=wrong[0].current;assert.equal(plan.current(),false);assert.equal(await preparePublicTrailingUrlHostIntent({edition,section,sections}),null);
});

test('current placed text accepts natural reflow independent of pixel, size or old renderer; missing and held source fails',()=>{
 const pairs=[{index:4},{index:9}],e={page:2,rendered:true,partial:false,bodySearchCovered:[4,9],bodyUnresolved:[],bodyTranslationMissing:[],bodyPlacementMissing:[],bodyReadingHeld:[]};
 assert.equal(currentUrlPlacementComplete({...e,changedPixels:0,renderer:'adaptive',width:1234},pairs),true);
 for(const change of [{rendered:false},{partial:true},{page:1},{bodySearchCovered:[4]},{bodyUnresolved:[9]},{bodyPlacementMissing:[4]},{bodyReadingHeld:[9]},{bodyTranslationMissing:[4]}])assert.equal(currentUrlPlacementComplete({...e,...change},pairs),false);
});

test('SOP direct current mounted owner is equivalent placement evidence, not necessarily the old native intent/queue route',async()=>{
 const {currentUrlMountedPlacementComplete}=await import('./public-url-current-archive-proof.mjs');
 const edition='a'.repeat(64),p={index:4,source,target:'觀看操作教學影片：'+url},hash=s=>createHash('sha256').update(s).digest('hex');
 const r={ordinal:4,sourceSha:hash(p.source),targetSha:hash(p.target),changedPixels:1,sourceLines:1,targetLines:3};
 const receipt={schema:'current-preview-frame-v1',edition,page:2,current:true,width:932,height:1200,adaptive:{schema:'adaptive-owner-preview-placement-v1',edition,page:2,rows:[r]}};
 assert.equal(currentUrlMountedPlacementComplete(receipt,[p],edition),true);
 for(const wrong of [{...receipt,page:1},{...receipt,edition:'b'.repeat(64)},{...receipt,current:false},{...receipt,adaptive:{...receipt.adaptive,rows:[]}},{...receipt,adaptive:{...receipt.adaptive,rows:[{...r,targetSha:'c'.repeat(64)}]}},{...receipt,adaptive:{...receipt.adaptive,rows:[r,r]}}])assert.equal(currentUrlMountedPlacementComplete(wrong,[p],edition),false);
});

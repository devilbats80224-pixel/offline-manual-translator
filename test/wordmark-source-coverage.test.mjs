import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewedRasterWordmarkAsset,verifiedRasterWordmark,wordmarkOcrMemberCovered,reviewedWordmarkPageMaySkipScan} from '../src/reviewed-figure-scope.mjs';
const asset={width:353,height:173,digest:'2b19003ff9dfe50b12d2968c5751405816c29a8f94e807f15944e15768c2fcf6'};
const source=reviewedRasterWordmarkAsset(asset),anchor=[10,20,363,193],tiles=verifiedRasterWordmark({asset,anchor}),logo={approved:source,anchor,tiles};
const view=([l,b,r,t])=>({x:l,y:b,w:r-l,h:t-b});
const inside=i=>{const r=view(tiles[i].box);return {x:r.x+1,y:r.y+1,w:r.w-2,h:r.h-2};};
test('only exact OCR member inside its own proven native wordmark strip can be omitted as duplicate',()=>{
 for(const [text,i] of [['Foamtec International',0],['International',0],['Wilshire Contamination Control Division',1],['cleaning critical surfaces',2]]){
  assert.equal(wordmarkOcrMemberCovered({text,rect:inside(i)},logo,view),true);
  assert.equal(wordmarkOcrMemberCovered({text,rect:{...inside(i),x:-100}},logo,view),false,'same exact text elsewhere');
  assert.equal(wordmarkOcrMemberCovered({text,rect:{...inside(i),x:view(tiles[i].box).x-1}},logo,view),false,'partial overlap is not owner containment');
  assert.equal(wordmarkOcrMemberCovered({text,rect:inside((i+1)%3)},logo,view),false,'different source strip');
  assert.equal(wordmarkOcrMemberCovered({text,rect:inside(i)},{...logo,tiles:null},view),false,'asset match alone has no independent geometry');
 }
 assert.equal(wordmarkOcrMemberCovered({text:'Wilshire recommends inspecting the filter.',rect:inside(1)},logo,view),false);
 assert.equal(wordmarkOcrMemberCovered({text:'Use IPA for cleaning critical surfaces.',rect:inside(2)},logo,view),false);
 assert.equal(wordmarkOcrMemberCovered({text:'International',rect:inside(0)},{...logo,approved:{...source}},view),false,'copied catalogue record is not native asset proof');
});
const clear={rasterCount:1,vector:false,annotation:false,annotationCount:0,annotationUnknown:false,unboundRaster:false,tiny:0};
const mark={anchor,imageCount:1};
test('one exact logo cannot close other actual graphic source owners on a page',()=>{
 assert.equal(reviewedWordmarkPageMaySkipScan(mark,clear),true);
 for(const inventory of [{...clear,rasterCount:2},{...clear,annotation:true,annotationCount:1},{...clear,annotationUnknown:true},{...clear,vector:true},{...clear,unboundRaster:true},{...clear,tiny:1},null]){
  assert.equal(reviewedWordmarkPageMaySkipScan(mark,inventory),false);
 }
 assert.equal(reviewedWordmarkPageMaySkipScan({...mark,imageCount:2},clear),false);
});
test('actual app scan dispatch keeps the exact logo but scans all other page owners',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.ok(layout.includes('found.labels.filter(x=>!wordmarkOcrMemberCovered(x,nativeLogo,rect))'));
 assert.doesNotMatch(app,/if\(data\.wordmark&&\/wilshire\|cleaning critical surfaces/);
 const begin=app.indexOf('async function scanImageRange('),end=app.indexOf('function appendImageSection(',begin);
 assert.ok(begin>=0&&end>begin);
 const scan=Function('deps','const {activeGlossary,catalogStamp,current,$,reviewedNativeOcrPage,isPublicTechnicalImagePage,bulkClaimAt,graphicSourceUnknownAt,reviewedWordmarkPageMaySkipScan,vendorWordmarkCaption,coverageRevision,fullSopOffline,syntheticPublic,memoryScopeFor,cancelled}=deps;return ('+app.slice(begin,end).trim()+')')({
  activeGlossary:()=>'-',catalogStamp:()=>'-',current:null,$:id=>{assert.equal(id,'profile');return {value:'fab'};},reviewedNativeOcrPage:()=>false,isPublicTechnicalImagePage:()=>false,bulkClaimAt:()=>[],graphicSourceUnknownAt:()=>0,
  reviewedWordmarkPageMaySkipScan,vendorWordmarkCaption:{source:'exact logo',translation:'標記'},coverageRevision:()=>[0],fullSopOffline:false,syntheticPublic:true,memoryScopeFor:()=>null,cancelled:false
 });
 const go=async(inventory,imageCount)=>{
  const calls=[],consumed=[],job={doc:{fileDigest:'x',graphicInventoryAt:()=>inventory,scanIllustrations:async(_recognize,lo,hi)=>calls.push([lo,hi])},
   reviewedWordmarks:new Map([[1,{anchor,imageCount}]])};
  await scan(job,1,1,(page,record)=>consumed.push({page,record}),()=>false,{signal:{aborted:false}});
  return {calls,consumed};
 };
 const exact=await go(clear,1);assert.equal(exact.calls.length,0);assert.equal(exact.consumed[0].record.wordmark.verifiedPlacement,true);
 for(const [inventory,count] of [[{...clear,rasterCount:2},2],[{...clear,annotation:true,annotationCount:1},1],[{...clear,vector:true},1],[null,1]]){
  const held=await go(inventory,count);assert.deepEqual(held.calls,[[1,1]]);assert.equal(held.consumed.length,0);
 }
});

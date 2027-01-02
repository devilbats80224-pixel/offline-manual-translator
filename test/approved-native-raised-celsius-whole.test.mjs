import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {nativeLineSourceProjection,recordNativeItemOwnership,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {recordNativeRaisedDegreeGroups,nativeRaisedDegreeGroups} from '../src/native-raised-degree-groups.mjs';
import {readCurrentApprovedNativeWholeGroups} from '../src/approved-native-group-source.mjs';
import {prepareReconstructedFullRawDrafts,commitReconstructedFullRawDrafts,readCommittedExactSupplementalWhole,prepareNativeMainBodyProjection} from '../src/native-main-body-projection.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const pack=packs.find(p=>p.id==='amat-p5000-rit-teos'),page=2,ids=[7,8,9];
function fixture(mutate=()=>{}){
 const lines=pack.body[page-1].lines.slice();
 const items=lines.map((str,i)=>({str,dir:'ltr',transform:[12,0,0,12,30,1250-i*30],width:160,height:12,hasEOL:true,fontName:'F1'}));
 Object.assign(items[7],{transform:[12,0,0,12,30,1000],hasEOL:false});
 Object.assign(items[8],{transform:[8.04,0,0,8.04,190,1005.52],width:4,height:8.04,hasEOL:false});
 Object.assign(items[9],{transform:[12,0,0,12,194,1000],width:150,hasEOL:true});
 mutate(items);
 const raw={items},section={p:page,label:'PDF 第 2 頁',view:{width:600,height:1400,rotation:0,viewBox:[0,0,600,1400],transform:[1,0,0,-1,0,1400]},units:items.map(r=>({orig:r.str,text:r.str,tr:null,boxes:[{...nativeLineSourceProjection([r]),noOverlay:false,styleRuns:[{text:r.str,fontName:r.fontName,x:r.transform[4],y:r.transform[5],w:r.width}]}]}))};
 recordNativeItemOwnership(raw,section,new Map(section.units.map((u,i)=>[u.boxes[0],[i]])));
 recordNativeRaisedDegreeGroups(raw,section);
 const doc={fileDigest:pack.rawSHA,sections:[{p:1,units:[]},section],scannedPages:[],renderComparison(){}};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,pack.rawSHA);
 return {doc,section,raw,lines};
}
const group=x=>readCurrentApprovedNativeWholeGroups(x.doc,page).find(g=>g.ordinals.join()===ids.join());
const args=x=>({doc:x.doc,section:x.section,terms:new Map(),profile:'fab',current:()=>true,committedCurrent:()=>true,committedWholeCurrent:()=>true,blocked:()=>false,blockedApprovedGroup:()=>false,established:async()=>false,automatic:async()=>false,translate:async()=>{assert.fail('approved current exact group cannot guess');}});
test('authored raised Celsius TEOS whole approval passes original native source numeric screen without changing underlying source',async()=>{
 const x=fixture();assert.ok(nativeRaisedDegreeGroups(x.section).some(g=>g.memberOrdinals.join()===ids.join()));const g=group(x);assert.ok(g?.current());
 assert.equal(printedNumericInvariant(g.source,g.expectedTarget).exact,false);assert.ok(g.qaSource?.includes('390°C'));assert.equal(printedNumericInvariant(g.qaSource,g.expectedTarget).exact,true);
 for(const badTarget of [g.expectedTarget.replace('390°C','391°C'),g.expectedTarget.replace('390°C','390°F')])assert.equal(printedNumericInvariant(g.qaSource,badTarget).exact,false);
 const body={label:x.section.label,lines:x.lines.slice(),result:x.lines.slice(),unresolved:x.lines.map(()=>true)};
 const projection=prepareNativeMainBodyProjection({doc:x.doc,body,records:[],current:()=>true,approvedWhole:{terms:new Map(),profile:'fab',current:()=>true,blocked:()=>false}});assert.ok(projection?.current());assert.equal(projection.result[7],g.expectedTarget);assert.deepEqual(body.result,x.lines);
 const tokens=await prepareReconstructedFullRawDrafts(args(x)),token=tokens.get(x.section.units[7]);assert.ok(token?.approvedCurrentGroup);assert.equal(tokens.get(x.section.units[8]),token);assert.equal(tokens.get(x.section.units[9]),token);
 assert.equal(commitReconstructedFullRawDrafts({doc:x.doc,body,tokens:[...new Set(tokens.values())]}),true);assert.equal(readCommittedExactSupplementalWhole({doc:x.doc,body,ordinals:ids})?.target,g.expectedTarget);
 x.raw.items[8].transform[5]=1000;assert.equal(g.current(),false);assert.equal(token.current(),false);assert.equal(projection.current(),false);
});
test('unraised or foreign Celsius letter stays unchanged/raw and never admits the whole target by source shape alone',async()=>{
 for(const change of [r=>r[8].transform[5]=1000,r=>r[8].fontName='FOREIGN',r=>r[9].str='F.'+r[9].str.slice(2)]){
  const x=fixture(change);assert.equal(nativeRaisedDegreeGroups(x.section).some(g=>g.memberOrdinals.join()===ids.join()),false);
  const g=group(x);assert.equal(g?.qaSource,undefined);
  const tokens=await prepareReconstructedFullRawDrafts(args(x));assert.equal(tokens.has(x.section.units[7]),false);
 }
});

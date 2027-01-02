import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {nativeLineSourceProjection,recordNativeItemOwnership,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {readCurrentApprovedNativeWholeGroups} from '../src/approved-native-group-source.mjs';
import {prepareReconstructedFullRawDrafts,commitReconstructedFullRawDrafts,readCommittedExactSupplementalWhole} from '../src/native-main-body-projection.mjs';
import {screenReading} from '../src/upload-coverage.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
const pack=packs.find(p=>p.id==='rit-asml'),page=8,ids=[17,18];
function fixture({foreign=false,sourceChanged=false}={}){
 const lines=pack.body[page-1].lines.slice();if(sourceChanged)lines[17]+='!';
 const items=lines.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,35,1200-i*20],width:Math.min(str.length*3,520),height:10,hasEOL:true,fontName:'F1'})),raw={items};
 const section={p:page,label:'PDF 第 8 頁',view:{width:600,height:1400,rotation:0,viewBox:[0,0,600,1400],transform:[1,0,0,-1,0,1400]},units:items.map(item=>({text:item.str,orig:item.str,tr:null,boxes:[{...nativeLineSourceProjection([item]),noOverlay:false}]}))};
 recordNativeItemOwnership(raw,section,new Map(section.units.map((u,i)=>[u.boxes[0],[i]])));
 const sections=structuredClone(pack.nativeSkeleton);sections[page-1]=section;const doc={fileDigest:foreign?'0'.repeat(64):pack.rawSHA,sections,scannedPages:[],renderComparison(){}};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,doc.fileDigest);
 return {doc,section,lines,raw};
}
const group=x=>readCurrentApprovedNativeWholeGroups(x.doc,page).find(g=>g.ordinals.join()===ids.join());
const args=x=>({doc:x.doc,section:x.section,terms:new Map(),profile:detectDocumentProfile(x.doc.sections),current:()=>true,committedCurrent:()=>true,committedWholeCurrent:()=>true,blocked:()=>false,blockedApprovedGroup:()=>false,established:async()=>false,automatic:async()=>false,translate:async()=>{assert.fail('known exact native source must not generate');}});
test('current exact whole native lithography source confirms optional mask meaning before generic ambiguity screen; no new model guess',async()=>{
 const x=fixture(),g=group(x);assert.ok(g?.current());assert.equal(detectDocumentProfile(x.doc.sections),'litho');assert.deepEqual(screenReading(g.source,g.expectedTarget,{maintenance:true}).issues,['mask-sense-unconfirmed']);
 const tokens=await prepareReconstructedFullRawDrafts(args(x)),token=tokens.get(x.section.units[17]);assert.ok(token?.approvedCurrentGroup);assert.equal(tokens.get(x.section.units[18]),token);
 const body={label:x.section.label,lines:x.lines.slice(),result:x.lines.slice(),unresolved:x.lines.map(()=>true)};
 assert.ok(commitReconstructedFullRawDrafts({doc:x.doc,body,tokens:[...new Set(tokens.values())]}));assert.equal(readCommittedExactSupplementalWhole({doc:x.doc,body,ordinals:ids})?.target,g.expectedTarget);
 x.raw.items[17].str+='!';assert.equal(token.current(),false);
});
test('missing/changed original scope and unrelated raw mask source still cannot acquire the approved group',async()=>{
 for(const flags of [{foreign:true},{sourceChanged:true}]){const x=fixture(flags);assert.equal(group(x),undefined);assert.equal((await prepareReconstructedFullRawDrafts(args(x))).has(x.section.units[17]),false);}
 const x=fixture(),g=group(x);assert.equal(screenReading(g.source,g.expectedTarget.replace('光罩','口罩'),{maintenance:true}).state,'quality-screen');
 assert.equal(screenReading('A mask is optional.','光罩為選用項目。',{maintenance:true}).state,'quality-screen');
});

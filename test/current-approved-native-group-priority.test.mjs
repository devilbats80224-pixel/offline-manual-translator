import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {readCurrentApprovedNativeWholeGroups,hasCurrentApprovedNativeWholeRecipe} from '../src/approved-native-group-source.mjs';
import {prepareReconstructedFullRawDrafts,commitReconstructedFullRawDrafts,readCommittedExactSupplementalWhole,prepareNativeMainBodyProjection} from '../src/native-main-body-projection.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';

function fixture(){
 const p=packs.find(x=>x.id==='tel-rie-pc'),b=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).body[0];
 const lines=b.lines.slice(),items=lines.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,35,1200-i*20],width:Math.min(str.length*3,520),height:10,hasEOL:true,fontName:'F1'})),raw={items};
 const section={p:1,label:'PDF 第 1 頁',view:{width:600,height:1400,rotation:0,viewBox:[0,0,600,1400],transform:[1,0,0,-1,0,1400]},units:items.map(item=>({text:item.str,orig:item.str,tr:null,boxes:[{...nativeLineSourceProjection([item]),noOverlay:false}]}))};
 recordNativeItemOwnership(raw,section,new Map(section.units.map((u,i)=>[u.boxes[0],[i]])));
 const doc={fileDigest:p.rawSHA,sections:[section],scannedPages:[],renderComparison(){}};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,p.rawSHA);
 const profile=detectDocumentProfile(doc.sections),terms=parseGlossary(defaultTerms(profile));return {doc,section,raw,profile,terms,body:{label:section.label,lines,result:lines.slice(),unresolved:lines.map(()=>true)}};
}
test('exact current historical-chart whole native source bypasses only legacy fragment admission, not actual current source/override',async()=>{
 const x=fixture(),group=readCurrentApprovedNativeWholeGroups(x.doc,1).find(q=>q.ordinals.join(',')==='15,16');assert.ok(group?.current());
 let legacyCalls=0,modelCalls=0,override=false;
 const args={doc:x.doc,section:x.section,terms:x.terms,profile:x.profile,current:()=>true,committedCurrent:()=>true,blocked:()=>{legacyCalls++;return true;},established:async()=>true,automatic:async()=>false,translate:async()=>{modelCalls++;assert.fail('known exact group must not ask model');}};
 assert.equal((await prepareReconstructedFullRawDrafts(args)).size,0,'old fragment wins under old single blocker');
 const selected=await prepareReconstructedFullRawDrafts({...args,blockedApprovedGroup:()=>override}),token=selected.get(x.section.units[15]);
 assert.ok(token?.approvedCurrentGroup);assert.equal(selected.get(x.section.units[16]),token);assert.equal(modelCalls,0);assert.ok(legacyCalls>0);
 assert.equal(commitReconstructedFullRawDrafts({doc:x.doc,body:x.body,tokens:[...new Set(selected.values())]}),true);
 assert.equal(readCommittedExactSupplementalWhole({doc:x.doc,body:x.body,ordinals:[15,16]})?.target,group.expectedTarget);
 override=true;assert.equal(token.current(),false);override=false;assert.equal(token.current(),false);
 const y=fixture(),negative={...args,doc:y.doc,section:y.section,terms:y.terms,profile:y.profile,blockedApprovedGroup:u=>u===y.section.units[15]};
 assert.equal((await prepareReconstructedFullRawDrafts(negative)).has(y.section.units[15]),false);
 y.raw.items[15].transform[4]++;assert.equal((await prepareReconstructedFullRawDrafts({...negative,blockedApprovedGroup:()=>false})).has(y.section.units[15]),false);
});
test('actual application resolves exact current group before old paragraph and historical draft, retaining claimed source checks',async()=>{
 const s=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=s.indexOf('blockedApprovedGroup:');assert.ok(a>0);
 const admission=s.slice(a,s.indexOf('established:async u=>',a));for(const required of ['splitClipUnits.has','acceptedBodyReadings.has','batchOverridden','logicalGroupSourceBlocked','findScopedCorrection','privateRows','primaryOnly','verifiedInstitutionHeaderLiteral'])assert.ok(admission.includes(required));
 assert.ok(!admission.includes('paragraphByUnit.has')&&!admission.includes('historicalDraftReadings.has'));
 const start=s.indexOf('const currentWhole=fullRawDrafts.get(u)'),old=s.indexOf('const recoveredHistorical=recoveredHistoricalOwners.get(u)',start),paragraph=s.indexOf('const grouped=await paragraphDraft(u,lane)',start);
 assert.ok(start>0&&old>start&&paragraph>old);
 const actual=s.slice(start,old),unit={text:'original'},proof={approvedCurrentGroup:true,current:()=>true};
 const read=new Function('fullRawDrafts','u',actual+'return null;');assert.equal(read(new Map([[unit,proof]]),unit)?.fullRawDraft,proof);
 assert.throws(()=>read(new Map([[unit,{...proof,current:()=>false}]]),unit));assert.equal(read(new Map([[unit,{...proof,approvedCurrentGroup:false}]]),unit),null);
});


test('actual DOM mount admits current independent approved whole source with no legacy paragraph, split or raw reconstruction dependency',async()=>{
 const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=source.indexOf('function mountMainBodyProjection('),end=source.indexOf('// Reopening a workspace',start);
 assert.ok(start>0&&end>start);
 const p=packs.find(x=>x.id==='foamtec-33'),lines=p.nativeSkeleton[4].units.map(u=>u.orig);
 const fixture=()=>{
  const items=lines.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,35,1200-i*20],width:Math.min(str.length*3,520),height:10,hasEOL:true,fontName:'F1'})),raw={items};
  const section={p:5,label:'PDF 第 5 頁',view:{width:600,height:1400,rotation:0,viewBox:[0,0,600,1400],transform:[1,0,0,-1,0,1400]},units:items.map(item=>({text:item.str,orig:item.str,tr:null,boxes:[{...nativeLineSourceProjection([item]),noOverlay:false}]}))};
  recordNativeItemOwnership(raw,section,new Map(section.units.map((u,i)=>[u.boxes[0],[i]])));
  const sections=Array.from({length:13},(_,i)=>i===4?section:{p:i+1,label:'PDF 第 '+(i+1)+' 頁',units:[]}),doc={fileDigest:p.rawSHA,sections,scannedPages:[],renderComparison(){throw Error('no paint');}};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,p.rawSHA);
  const profile=detectDocumentProfile(sections),terms=parseGlossary(defaultTerms(profile)),body={label:section.label,lines:lines.slice(),result:lines.slice(),unresolved:lines.map((s,i)=>i>=13)};
  const j={doc,sections:[body]},pre={before(n){this.note=n;}},el={querySelector(){return pre;}},cards=new Map(),paragraph=new Map(),split=new Map();let blocked=false,calls=0;
  const refresh=r=>{calls++;const q=prepareNativeMainBodyProjection({doc,body,records:[],current:()=>true,approvedWhole:{terms,profile,current:()=>true,blocked:()=>blocked}});r.projection=q;return q;};
  const mount=new Function('current','publicReviewedCrossPageSourcePages','nativeParagraphReadings','nativeSplitClipReadings','hasCurrentApprovedNativeWholeRecipe','document','visibleNativeMainBodyCards','refreshMainBodyProjection',source.slice(start,end)+'\nreturn mountMainBodyProjection;')(j,[],paragraph,split,hasCurrentApprovedNativeWholeRecipe,{createElement:()=>({dataset:{}})},cards,refresh);
  return {doc,section,raw,body,j,pre,el,cards,mount,block(){blocked=true;},calls:()=>calls};
 };
 const x=fixture(),g=readCurrentApprovedNativeWholeGroups(x.doc,5).find(r=>r.ordinals.join(',')==='13,14,15');assert.ok(g?.current());assert.equal(g.sourceSHA,'8094e3d53cc01b2feee3eafbfc5ceecbbd37523c08678da576d4f121a0ad9ca0');
 const actual=x.mount(x.el,x.j,x.body);assert.ok(actual?.current());assert.equal(x.calls(),1);assert.equal(x.cards.size,1);assert.equal(actual.result[13],g.expectedTarget);assert.deepEqual(actual.result.slice(14),['','']);assert.deepEqual(x.body.result.slice(13),lines.slice(13));assert.equal(actual.groups[0].approvedNativeWholeSource,true);
 const done=fixture();done.body.unresolved.fill(false);assert.equal(done.mount(done.el,done.j,done.body),null);assert.equal(done.calls(),0);
 const foreign=fixture();foreign.doc.fileDigest='a'.repeat(64);assert.equal(foreign.mount(foreign.el,foreign.j,foreign.body),null);assert.equal(foreign.calls(),0);
 const stale=fixture();stale.raw.items[13].transform[4]++;assert.equal(stale.mount(stale.el,stale.j,stale.body),null);assert.equal(stale.calls(),1);
 const override=fixture();override.block();assert.equal(override.mount(override.el,override.j,override.body),null);assert.equal(override.calls(),1);
});

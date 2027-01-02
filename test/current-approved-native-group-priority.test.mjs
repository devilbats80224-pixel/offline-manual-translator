import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {readCurrentApprovedNativeWholeGroups} from '../src/approved-native-group-source.mjs';
import {prepareReconstructedFullRawDrafts,commitReconstructedFullRawDrafts,readCommittedExactSupplementalWhole} from '../src/native-main-body-projection.mjs';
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

// Existing native fixture caller already extracted all source pages. Never
// open or render a second original. These are exact observed current body
// fragment targets, not a new approval, paint, or native Save fixture.
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readExactAuthoredTailVariant} from '../src/exact-authored-tail-variant.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {currentOrdinaryCompleteSupplementGroups} from '../src/ordinary-complete-supplement-source.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
export function verifyRitP7CurrentWholeSource(doc){
 if(doc.fileDigest!=='311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9')return 0;
 const p=packs.find(x=>x.rawSHA===doc.fileDigest),section=doc.sections[6],body=structuredClone(readExactAuthoredTailVariant(p,7).body),liveDoc={...doc,nativeSourceItemAt:bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest)},terms=parseGlossary(glossarySeed);
 body.result[9]='6.4.11 若要對已塗佈光阻的測試晶圓進行不對準曝光，請選擇 F、E 或 M';
 body.result[10]='under Batch Type to enter a non-production mode. If you 不得 want any variation, set the increment to zero. Next select the Alignment Button and choose None for alignment. When you run the job, the 步進式曝光機 will expose a blank 晶圓 with no marks. This is useful to verify a 步進式曝光機 job or new 光罩 on test 晶圓.';
 body.result[18]='6.6.2 將光罩盒垂直提高 2 cm，讓前端向上傾斜，再';body.result[19]='以 45 度角移離步進式曝光機。務必托住光罩盒底部，避免光罩掉出。';
 body.result[26]='6.7.1 To remove all 晶圓 from the machine, select Batch Control from the Main';body.result[27]=p.body[6].result[27];body.unresolved[10]=body.unresolved[26]=true;
 assert.deepEqual(section.units.map(u=>u.orig),body.lines);
 const prior=section.units.map(u=>u.tr),ids=[9,10,18,19,26,27];let live=true;
 try{
  for(const i of ids)section.units[i].tr=body.unresolved[i]?null:body.result[i];
  const input={doc:liveDoc,section,body,terms,current:()=>live},groups=currentOrdinaryCompleteSupplementGroups(input);
  for(const members of [[9,10],[18,19],[26,27]]){
   const g=groups.find(q=>q.ordinals.join()===members.join()),source=members.map(i=>body.lines[i]).join(' '),a=readAcceptedPageAssociation({edition:p.rawSHA,page:7,kind:'body-group',source});
   assert.ok(g?.current(),'actual current exact original native owner and adjacent boundary');assert.equal(g.target,a.translation);assert.equal(g.requiredWholeReading,true);assert.equal(g.localVisualOnly,true);
  }
  const boundary=groups.find(q=>q.ordinals.join()==='26,27'),refs=liveDoc.sections;
  // A replacement document view is rejected without mutating the original
  // fixture's native ownership ledger used by later independent checks.
  liveDoc.sections=refs.slice();assert.equal(boundary.current(),false);liveDoc.sections=refs;assert.equal(boundary.current(),false);
  live=false;assert.ok(groups.every(g=>!g.current()));return 3;
 }finally{for(const [i,u] of section.units.entries())u.tr=prior[i];}
}

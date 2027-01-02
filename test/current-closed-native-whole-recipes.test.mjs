import test from 'node:test';import assert from 'node:assert/strict';
import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {readPublicReconstructedFullRawGroups,hasCurrentClosedNativeWholeRecipe} from '../src/public-reconstructed-body-reading.mjs';
import {prepareReconstructedFullRawDrafts,commitReconstructedFullRawDrafts,readCommittedExactSupplementalWhole,readCommittedExactSupplementalGroups} from '../src/native-main-body-projection.mjs';
import {readNitrideResidueExplanation} from '../src/narrative-zh.mjs';
import {readFinalWipingCombination} from '../src/cleaning-context.mjs';
import {parseGlossary,renderText} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';import {maintenanceContext} from '../src/translation-quality.mjs';
import {captureDocumentSourceContext,captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {prepareVerifiedContextualGroupLearning,lookupVerifiedContextualGroupMemory,reprovePendingVerifiedContextualGroupProposal} from '../src/verified-contextual-memory.mjs';
import {retainPendingVerifiedAssociation} from '../src/pending-verified-association.mjs';
import {learnVerifiedContextualTranslations,serializeAutomaticMemory,readAutomaticMemory} from '../src/automatic-translation-memory.mjs';
const fragments=[
 'Processes that deposit a nitride passivation layer develop residue',
 'inside the chamber that is extremely difficult to remove. This residue is so difficult to remove that many users choose to only',
 'wet wipe the chamber. The residue is so difficult and time-consuming to remove with Scotch-Brite®',
 'that its removal is not worth the contamination that would be introduced by Scotch-Brite®.'
];
function fixture({foreign=false,edition='f'.repeat(64)}={}){
 const lines=['Preventive maintenance procedure',...fragments,'Separate footer.'],items=lines.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,40,700-i*20],width:Math.min(str.length*4,510),height:10,hasEOL:true,fontName:'F1'})),raw={items};
 const view={width:600,height:800,rotation:0,viewBox:[0,0,600,800],transform:[1,0,0,-1,0,800]},units=items.map(item=>({text:item.str,orig:item.str,tr:null,boxes:[{...nativeLineSourceProjection([item]),noOverlay:false}]})),section={p:1,label:'PDF 第 1 頁',view,units};
 recordNativeItemOwnership(raw,section,new Map(units.flatMap((u,i)=>foreign&&i===2?[]:[[u.boxes[0],[i]]])));const doc={fileDigest:edition,sections:[section],scannedPages:[],renderComparison(){}};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,edition);
 const profile=detectDocumentProfile(doc.sections),terms=parseGlossary(defaultTerms(profile));terms.set('nitride passivation layer','氮化物鈍化層');terms.set('wet wipe','濕擦');
 const revision=['current'],sourceProof=captureImageCoverageContext(doc,1,revision,captureDocumentSourceContext(doc)),context={nativePageLines:lines,nativeDocumentLines:lines,nativeAdjacentPageLines:{prev:null,next:null},documentDigest:edition,sourcePage:1,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageView:view,nativePageRotation:0,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(lines)};
 const source=fragments.join(' '),target=readNitrideResidueExplanation(source),ordinals=[1,2,3,4],body={label:section.label,lines:lines.slice(),result:lines.slice(),unresolved:lines.map(()=>true)};
 return {doc,section,profile,terms,context,sourceProof,revision,unit:units[1],source,target,ordinals,body,raw};
}
test('complete current native source recipe is independent of old catalogue, exact owner and new semantic target CAS',async t=>{
 const y=fixture(),rawGroups=readPublicReconstructedFullRawGroups(null,{doc:y.doc,page:1});assert.equal(rawGroups.length,1);assert.equal(rawGroups[0].current(),true);
 y.raw.items[2].transform[4]++;assert.equal(rawGroups[0].current(),false);y.raw.items[2].transform[4]--;assert.equal(rawGroups[0].current(),false);
 const x=fixture();assert.ok(x.target);assert.equal(hasCurrentClosedNativeWholeRecipe(x.section),true);
 const groups=readPublicReconstructedFullRawGroups(null,{doc:x.doc,page:1});assert.equal(groups.length,1);assert.deepEqual(groups[0].ordinals,x.ordinals);assert.equal(groups[0].source,x.source);assert.equal(groups[0].paintAuthority,false);
 assert.deepEqual(readPublicReconstructedFullRawGroups(null,{doc:fixture({foreign:true}).doc,page:1}),[]);
 let calls=0,committedChecks=0;const selected=await prepareReconstructedFullRawDrafts({doc:x.doc,section:x.section,terms:x.terms,profile:x.profile,current:()=>true,committedCurrent:()=>true,committedWholeCurrent:()=>{committedChecks++;return true;},blocked:()=>false,established:async()=>false,automatic:async()=>false,translate:async s=>renderText(s,x.terms,()=>{calls++;throw Error('provider forbidden');},x.context)});
 assert.equal(calls,0);assert.equal(selected.size,4);const tokens=[...new Set(selected.values())];assert.equal(tokens.length,1);
 assert.equal(commitReconstructedFullRawDrafts({doc:x.doc,body:x.body,tokens}),true);
 const current=readCommittedExactSupplementalWhole({doc:x.doc,body:x.body,ordinals:x.ordinals});assert.equal(current?.target,x.target);assert.equal(current.paintAuthority,false);
 const input={doc:x.doc,page:1,ordinals:x.ordinals,source:x.source,profile:x.profile,terms:x.terms,context:x.context,sourceProof:x.sourceProof,readRevision:()=>x.revision,current:()=>true,blocked:()=>false};
 const before=committedChecks;const token=await prepareVerifiedContextualGroupLearning(input,{body:x.body,target:x.target});assert.ok(token);const priorChecks=committedChecks-before;
 const groupReceipt=readCommittedExactSupplementalGroups({doc:x.doc,body:x.body})[0];assert.ok(groupReceipt?.current());
 const beforeReuse=committedChecks,reused=await prepareVerifiedContextualGroupLearning(input,{body:x.body,target:x.target,committedSupplemental:groupReceipt});assert.ok(reused);const reuseChecks=committedChecks-beforeReuse;
 assert.ok(reuseChecks<priorChecks,'same current verified group should avoid redundant full owner lookup');t.diagnostic(JSON.stringify({priorCommittedOwnerChecks:priorChecks,reusedCommittedOwnerChecks:reuseChecks}));
 assert.equal(await prepareVerifiedContextualGroupLearning(input,{body:x.body,target:x.target,committedSupplemental:{...groupReceipt}}),null,'a copied group receipt cannot claim already validated scope');
 assert.deepEqual(learnVerifiedContextualTranslations([], [reused]),learnVerifiedContextualTranslations([], [token]));
 const pending=new Map(),storage={get length(){return pending.size;},key:i=>[...pending.keys()][i]??null,getItem:k=>pending.get(k)??null,setItem:(k,v)=>pending.set(k,v),removeItem:k=>pending.delete(k)};assert.equal(await retainPendingVerifiedAssociation(storage,token),true);
 const reopened=fixture({edition:'e'.repeat(64)}),newInput={...input,doc:reopened.doc,terms:reopened.terms,context:reopened.context,sourceProof:reopened.sourceProof,readRevision:()=>reopened.revision};
 const candidate=await reprovePendingVerifiedContextualGroupProposal(storage,[],newInput);assert.equal(candidate?.text,x.target);assert.equal(candidate?.automaticStore,false);
 assert.equal(await reprovePendingVerifiedContextualGroupProposal(storage,[],{...newInput,blocked:()=>true}),null);
 const stored=readAutomaticMemory(serializeAutomaticMemory(learnVerifiedContextualTranslations([],[token])));assert.equal(stored.length,1);assert.equal((await lookupVerifiedContextualGroupMemory(stored,input))?.text,x.target);
 assert.equal(readCurrent(x,groups),true);x.section.units[2].boxes[0].x++;assert.equal(readCurrent(x,groups),false);x.section.units[2].boxes[0].x--;assert.equal(readCurrent(x,groups),false);
});
const readCurrent=(x,groups)=>groups[0].current();
test('complete final-wiping combination and closed residue tradeoff preserve all literal identities and reject omitted qualifiers',async()=>{
 const s='For the final wipe, a combination of HT9210S MiraWIPE® Wiper, HT9211 UltraSOLV® Wiper, HT9212 and HT9213 UltraSOLV® Swabs should be used. Please ensure you follow the usage procedures as outlined in the 9200 “How to” document.';
 const t=readFinalWipingCombination(s);assert.ok(t);assert.equal(printedNumericInvariant(s,t).exact,true);
 let calls=0;const a=await renderText(s,parseGlossary(defaultTerms('fab')),()=>{calls++;throw Error('provider forbidden');});assert.equal(calls,0);assert.equal(a.text,t);assert.equal(a.verifiedProcedure,true);
 assert.equal(readFinalWipingCombination(s.replace(' and HT9213','')),null);assert.equal(readFinalWipingCombination(s.replace('9200 “How to”','the guide')),null);assert.equal(readNitrideResidueExplanation(fragments.join(' ').replace('not worth','worth')),null);
});

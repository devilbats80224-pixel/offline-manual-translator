import {currentRequiredReadingEquivalent} from './current-required-reading-equivalence.mjs';
// Actual current reconstructed native source plus an exact bundled reviewed
// complete target: reading only, not a native row, learning or paint grant.
import knownCatalogue from './known-recovered-retained-reading-catalog.json' with {type:'json'};
import {readSplitClipNativeInput,readSplitClipLogicalIdentity,prepareAdjacentLogicalReading,readAdjacentLogicalReading} from './native-split-clip-runtime.mjs';
import {captureReviewedReconstructedTermIntent} from './reconstructed-history-reading.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
const edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7';
// Only complete genuine public source targets, independently recovered from
// actual native printed glyphs; no damaged text as a memory key.
const rows=[
 [5,'a2fd171c9b9690e4c6c61a342c87d30644299411ef60c50d2a90beb2e97f9eb2','4c09aa3791153d06104b9c6f75e358153e5abf39825dc73c8c366d27d4e495c1','60d7037b42b49bfae2c54ef5e40f5e8444483af18635c66f50b59ede3fa4edfa','機型：AMAT PVD TxZ 腔室。製程殘留物：PVD 製程產生的殘留物。真空腔室元件：腔室、上蓋、氣體盒、靜電吸盤（ESC）。'],
 [9,'db5709096a7b9371eed9ddf4d295efab722ef32107c91d3c39a0957d626a4314','477187262df18d5efafbe19c75418891500b3c44770ca2d89b8670a78ebc77d9','557095c96b07d409d82428e3085c1084acb38aa90e7f1f5b1676151b9d0a8930','真空腔室預防保養（PM）程序應用說明'],
 [11,'8f8073fd278369b6180058460c00230a650b915aec5072c932dcb1ebbbdd3640','e7218884ca5dbc80b2287c630964c8e50c0dd202970c39b1f874ccff95e679be','0431dbae3d0284470b1600f43d9fbbc1c465d46d515b87b1cf87f0ec4b4d6e64','3.0 準備工作'],
 [12,'840d5cc41037729f519e6dc8f6cbe9fce4b32b2547214b78ad44e87870a64e30','b77e6a263f3533537cc1b1261621e52593b95ae50a6e7ac2a7d5f8148ef0e5e7','4215ff5c242c59758b6e21c74d1d5fb08a96b010852d902ceea9691ad949b052','安全準備：遵循所有相關安全與程序規範，準備 AMAT PVD TxZ 腔室的清潔工作。'],
 [13,'32b700cd09e7e53a59c855271d735ef3808b8468cbb19c1f5750de9f1bf278bd','855e3f822e7fbbcab717e7a7037d23a80d662efd6118b216116178c5a44159d1','f3db931ba70ba0e9ad66e4b0e36b91b538f8c6389a68b2d6859c42c21cc815bd','初始設定：']
];
const pins=new Map(rows.map(([ordinal,ownerSHA,originalSourceSHA,logicalSourceSHA,text])=>[JSON.stringify([edition,2,ordinal]),Object.freeze({ownerSHA,originalSourceSHA,logicalSourceSHA,text,targetSHA:sha(text)})]));
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const knownPins=new Map();
if(knownCatalogue.schema==='exact-reviewed-recovered-retained-body-source-v1'&&knownCatalogue.sourceOnly===true&&knownCatalogue.paintAuthority===false&&knownCatalogue.automaticStore===false){
 for(const r of knownCatalogue.records??[]){
  if(!Array.isArray(r)||r.length!==7)continue;
  const [edition,page,ordinal,originalSourceSHA,logicalSourceSHA,targetSHA,priorReviewedTargetSHA]=r,text=knownCatalogue.targets?.[targetSHA],key=JSON.stringify([edition,page,ordinal]);
  if(![edition,originalSourceSHA,logicalSourceSHA,targetSHA,priorReviewedTargetSHA].every(hex)||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(ordinal)||ordinal<0||typeof text!=='string'||sha(text)!==targetSHA||pins.has(key)||knownPins.has(key))continue;
  knownPins.set(key,Object.freeze({originalSourceSHA,logicalSourceSHA,text,targetSHA,priorReviewedTargetSHA}));
 }
}
// New source-only readings include independently captured owner provenance.
// The renderer's owner SHA depends on which PDF pages loaded fonts first;
// only the fresh token's owner identity can bind this actual current realm.
// Edition/page/ordinal and original/logical source hashes remain exact.
for(const r of knownCatalogue.witnessedRecords??[]){
 if(!Array.isArray(r)||r.length!==8)continue;
 const [edition,page,ordinal,ownerSHA,originalSourceSHA,logicalSourceSHA,targetSHA,priorSHA]=r,text=knownCatalogue.targets?.[targetSHA],key=JSON.stringify([edition,page,ordinal]);
 if(![edition,ownerSHA,originalSourceSHA,logicalSourceSHA,targetSHA,priorSHA].every(hex)||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(ordinal)||ordinal<0||sha(text)!==targetSHA||pins.has(key)||knownPins.has(key))continue;
 knownPins.set(key,Object.freeze({witnessedOwnerSHA:ownerSHA,originalSourceSHA,logicalSourceSHA,text,targetSHA}));
}
const contexts=new Map((knownCatalogue.contextMembers??[]).map(r=>[JSON.stringify(r.slice(0,3)),r]));
export function prepareExactRecoveredRetainedBodyReading({token,doc,page,unit,terms,current,blocked,currentOriginOnly=false}={}){
 try{
  if(typeof current!=='function'||typeof blocked!=='function'||!(terms instanceof Map)||!current())return null;
  const proof=readSplitClipNativeInput(token,doc,page,unit),identity=readSplitClipLogicalIdentity(token,doc,page,unit);
  if(!identity||proof?.kind!=='damaged-ligature'||doc.sections[page-1].units[identity.ordinal]!==unit||identity.originalSourceSHA!==sha(unit.orig))return null;
  const key=JSON.stringify([identity.edition,page,identity.ordinal]),section=doc.sections[page-1],raw=unit.orig,readCurrentOrigin=()=>{
   if(section.units.filter(u=>u.orig===raw).length!==1)return null;
   const r=readAcceptedPageAssociation({edition:identity.edition,page,kind:'body',source:raw}),positive=r&&readPositiveApprovedSense(raw,{edition:identity.edition,page,kind:'body'});
   return positive?.scope==='exact-source-origin'&&positive.targetSHA===r.targetSHA&&r.sourceSHA===identity.originalSourceSHA?r:null;
  };
  const exactOrigin=readCurrentOrigin(),cataloguePin=pins.get(key)??knownPins.get(key);
  if(currentOriginOnly&&!exactOrigin)return null;
  // The logical source spelling comes only from the independently minted
  // current glyph recovery token. The complete approved relation is already
  // bound to the exact raw occurrence; no new spelling or fragment is learned.
  const compatiblePin=!cataloguePin||cataloguePin.originalSourceSHA===identity.originalSourceSHA&&cataloguePin.logicalSourceSHA===identity.logicalSourceSHA;
  // The current exact source-origin target supersedes an older catalogue
  // wording only after matching the same independently recovered source.
  const approvedFallback=exactOrigin&&compatiblePin&&(!cataloguePin||cataloguePin.targetSHA!==exactOrigin.targetSHA||cataloguePin.ownerSHA&&cataloguePin.ownerSHA!==identity.ownerSHA)?Object.freeze({originalSourceSHA:identity.originalSourceSHA,logicalSourceSHA:identity.logicalSourceSHA,text:exactOrigin.translation,targetSHA:exactOrigin.targetSHA}):null;
  const pin=approvedFallback??cataloguePin;
  const approvedOrigin=exactOrigin?.targetSHA===pin?.targetSHA&&exactOrigin?.translation===pin?.text?exactOrigin:null;
  if(currentOriginOnly&&!approvedOrigin)return null;
  if(!pin||!hex(identity.ownerSHA)||pin.ownerSHA&&pin.ownerSHA!==identity.ownerSHA||['originalSourceSHA','logicalSourceSHA'].some(k=>pin[k]!==identity[k])||sha(proof.source)!==pin.logicalSourceSHA)return null;
  const context=contexts.get(key),neighbor=context&&doc.sections[page-1].units[context[3]],originCurrent=()=>{if(!approvedOrigin)return true;const r=readCurrentOrigin();return r?.targetSHA===approvedOrigin.targetSHA&&r.evidenceSHA===approvedOrigin.evidenceSHA&&r.translation===approvedOrigin.translation;},contextCurrent=()=>originCurrent()&&(!context||neighbor&&doc.sections[page-1].units[context[3]]===neighbor&&neighbor.orig===context[6]&&sha(neighbor.orig)===context[4]&&sha(context[7])===context[5]&&!blocked(neighbor,neighbor.orig));
  if(!contextCurrent())return null;
  const source=proof.source,text=pin.text,termIntent=captureReviewedReconstructedTermIntent(terms,source),stamp=JSON.stringify([...Map.prototype.entries.call(terms)]);
  if(!termIntent||!printedNumericInvariant(source,text).exact||!admitsDomainSentence(source,text)||!conditionScreen(source,text)||!exactBrandOrder(source,text)||!currentRequiredReadingEquivalent(source,text,projectRequiredTerminology(source,text,terms),terms))return null;
  let valid=true;const live=()=>{if(!valid)return false;try{
   const now=readSplitClipLogicalIdentity(token,doc,page,unit),read=readSplitClipNativeInput(token,doc,page,unit);
   return valid=current()===true&&contextCurrent()&&termIntent()&&JSON.stringify([...Map.prototype.entries.call(terms)])===stamp&&!blocked(unit,unit.orig)&&!blocked(unit,source)&&now?.edition===identity.edition&&now?.page===page&&now?.ordinal===identity.ordinal&&now.ownerSHA===identity.ownerSHA&&['originalSourceSHA','logicalSourceSHA'].every(k=>now[k]===pin[k])&&read?.source===source&&current()===true;
  }catch{return valid=false;}};
  return live()?Object.freeze({...identity,source,text,sourceSHA:pin.logicalSourceSHA,targetSHA:pin.targetSHA,sourceOnly:true,review:true,semanticAccepted:false,paintAuthority:false,saveAuthority:false,automaticStore:false,oldMemoryEligible:false,...(approvedOrigin?{sourceApprovedExactOrigin:true,sourceEvidenceSHA:approvedOrigin.evidenceSHA}:{}),current:live}):null;
 }catch{return null;}
}

// Complete adjacent logical groups, never independent fragmented rows.
const groupPins=new Map();
for(const r of knownCatalogue.groups??[]){
 if(!Array.isArray(r)||r.length!==7)continue;
 const [edition,page,first,sourceSHA,targetSHA,priorSHA,members]=r,text=knownCatalogue.targets?.[targetSHA];
 if(![edition,sourceSHA,targetSHA,priorSHA].every(hex)||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(first)||first<0||!Array.isArray(members)||members.length<2||members.length>3||members.some((m,i)=>!Array.isArray(m)||m.length!==4||m[0]!==first+i||!m.slice(1).every(hex))||sha(text)!==targetSHA)continue;
 const k=JSON.stringify([edition,page,first]);if(groupPins.has(k))continue;
 groupPins.set(k,Object.freeze({sourceSHA,targetSHA,text,members:Object.freeze(members.map(m=>Object.freeze(m.slice())))}));
}
// Reuse the same independently minted adjacent token in the logical lane.
// The physical lane still obtains its own current owner witness.
export function prepareExactRecoveredRetainedGroupReading({token,doc,terms,current,blocked}={}){
 try{
  if(!(terms instanceof Map)||typeof current!=='function'||typeof blocked!=='function'||!current())return null;
  const r=readAdjacentLogicalReading(token,doc);if(!r||!r.members.length)return null;
  const page=r.members[0].page,first=r.members[0].ordinal,section=doc.sections[page-1],pin=groupPins.get(JSON.stringify([doc.fileDigest,page,first]));
  if(!pin||r.sourceSHA!==pin.sourceSHA||sha(r.source)!==pin.sourceSHA||JSON.stringify(r.members.map(m=>[m.ordinal,m.sourceSHA,m.logicalSourceSHA,m.geometrySHA]))!==JSON.stringify(pin.members))return null;
  const members=pin.members.map(m=>section.units[m[0]]),source=r.source,text=pin.text,intent=captureReviewedReconstructedTermIntent(terms,source),termStamp=JSON.stringify([...Map.prototype.entries.call(terms)]);
  if(!intent||!printedNumericInvariant(source,text).exact||!admitsDomainSentence(source,text)||!conditionScreen(source,text)||!exactBrandOrder(source,text)||projectRequiredTerminology(source,text,terms)!==text)return null;
  let valid=true;const live=()=>{if(!valid)return false;try{return valid=current()===true&&intent()&&JSON.stringify([...Map.prototype.entries.call(terms)])===termStamp&&readAdjacentLogicalReading(token,doc)===r&&members.every((u,i)=>section.units[pin.members[i][0]]===u&&!blocked(u,u.orig)&&!blocked(u,source))&&current()===true;}catch{return valid=false;}};
  return live()?Object.freeze({ordinal:first,ordinals:Object.freeze(pin.members.map(m=>m[0])),source,text,sourceSHA:pin.sourceSHA,targetSHA:pin.targetSHA,token,current:live,sourceOnly:true,review:true,paintAuthority:false,saveAuthority:false,automaticStore:false}):null;
 }catch{return null;}
}
export function prepareExactRecoveredRetainedGroups({doc,section,byUnit,terms,current,blocked}={}){
 const out=[];
 try{
  if(!(byUnit instanceof Map)||!(terms instanceof Map)||typeof current!=='function'||typeof blocked!=='function'||!current()||doc.sections[section.p-1]!==section)return out;
  const claims=[...byUnit.values()];
  for(const [first]of section.units.entries()){
   const pin=groupPins.get(JSON.stringify([doc.fileDigest,section.p,first]));if(!pin)continue;
   const token=prepareAdjacentLogicalReading({doc,page:section.p,first,count:pin.members.length,claims,current});
   const reading=token&&prepareExactRecoveredRetainedGroupReading({token,doc,terms,current,blocked});
   if(reading)out.push(reading);
  }
 }catch{return [];}
 return Object.freeze(out);
}

// A still-current complete, source-qualified whole group may reserve its
// genuine physical members before generic partial reading selection. Never
// split the known target; existing independent member/user authority wins.
export function prepareExactApprovedRecoveredWholeReservations({doc,section,byUnit,terms,current,blocked,independent}={}){
 const out=[];
 try{
  if(!(byUnit instanceof Map)||!(terms instanceof Map)||typeof current!=='function'||typeof blocked!=='function'||typeof independent!=='function'||current()!==true||doc.sections[section.p-1]!==section)return out;
  const scope={edition:doc.fileDigest,page:section.p,kind:'body-group'},claims=[...byUnit.values()],cohort=new Set();
  for(const [first] of section.units.entries()){
   const pin=groupPins.get(JSON.stringify([doc.fileDigest,section.p,first]));if(!pin)continue;
   const members=pin.members.map(m=>section.units[m[0]]);if(members.some((u,k)=>!u||u.orig!==u.text||sha(u.orig)!==pin.members[k][1]||cohort.has(u)||u.orig.includes('�')&&!byUnit.has(u))||!members.some(u=>u.orig.includes('�')))continue;
   const raw=members.map(u=>u.orig).join(' '),exact=readAcceptedPageAssociation({...scope,source:raw}),positive=readPositiveApprovedSense(raw,scope);
   if(!exact||positive?.scope!=='exact-source-origin'||exact.targetSHA!==pin.targetSHA||exact.translation!==pin.text||positive.targetSHA!==exact.targetSHA||
      section.units.filter((_,i)=>section.units.slice(i,i+members.length).map(u=>u.orig).join(' ')===raw).length!==1)continue;
   let valid=true;const live=()=>{try{return valid=valid&&current()===true&&doc.sections[section.p-1]===section&&members.every((u,k)=>section.units[pin.members[k][0]]===u&&u.orig===u.text&&sha(u.orig)===pin.members[k][1]&&!independent(u)&&!blocked(u,u.orig)&&!blocked(u,raw)&&!readAcceptedPageAssociation({edition:scope.edition,page:scope.page,kind:'body',source:u.orig}));}catch{return valid=false;}};
   if(!live())continue;
   const token=prepareAdjacentLogicalReading({doc,page:section.p,first,count:pin.members.length,claims,current:live}),reading=token&&prepareExactRecoveredRetainedGroupReading({token,doc,terms,current:live,blocked});
   if(!reading?.current()||reading.targetSHA!==exact.targetSHA||!live())continue;
   members.forEach(u=>cohort.add(u));out.push(Object.freeze({...reading,current:()=>live()&&reading.current()&&live()}));
  }
 }catch{return [];}
 return Object.freeze(out);
}
// Current exact known intact source rows; do not turn a generic Before
// token into a global cleaning-label dictionary entry. The edition/page/
// ordinal and exact source, independent live owner/term guard are required.
export function prepareExactRetainedIntactReading({doc,section,ordinal,unit,terms,current,blocked}={}){
 try{const records=(knownCatalogue.intactRecords??[]).filter(r=>r[0]===doc.fileDigest&&r[1]===section.p&&r[2]===ordinal);
 if(records.length!==1||doc.sections[section.p-1]!==section||section.units[ordinal]!==unit||typeof unit.orig!=='string'||unit.orig.includes('\ufffd')||unit.orig!==unit.text||!(terms instanceof Map)||typeof blocked!=='function'||typeof current!=='function')return null;
 const r=records[0],source=unit.orig,text=knownCatalogue.targets[r[4]],intent=captureReviewedReconstructedTermIntent(terms,source);
 if(sha(source)!==r[3]||sha(text)!==r[4]||!intent||!printedNumericInvariant(source,text).exact||!admitsDomainSentence(source,text)||!conditionScreen(source,text)||!exactBrandOrder(source,text)||projectRequiredTerminology(source,text,terms)!==text)return null;
 let live=true;const check=()=>live=live&&current()&&intent()&&doc.sections[section.p-1]===section&&section.units[ordinal]===unit&&unit.orig===source&&unit.text===source&&!blocked(unit,source);
 return check()?Object.freeze({source,text,sourceOnly:true,visualDraftOnly:true,saveAuthority:false,current:check}):null;
 }catch{return null;}
}

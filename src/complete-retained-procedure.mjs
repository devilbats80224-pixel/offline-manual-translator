// Complete source-only readings for printed optical/maintenance procedures.
// Exact full prose is reusable, independent of an older draft's wording.
// No authority to paint, learn, or resolve partial adjacent source rows.
import {captureReviewedReconstructedTermIntent} from './reconstructed-history-reading.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {admitsDomainSentence,guardDomainSenseDraft} from './domain-candidate-admission.mjs';
import {translationIssues} from './translation-quality.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
const full=new Map([
 ['Another important choice is the photoresist you will use. You must select a photoresist which is designed to work with the particular exposure wavelength used by your selected tool.','另一項重要選擇是採用的光阻。必須選擇適用於所選設備特定曝光波長的光阻。'],
 ['Design of your pattern in CAD should always be done at wafer level, meaning you should design at the final size of the features on the device. Do not consider the lens reduction as this will be taken care of during the mask making process. This allows you to use your design on any tool, from contact aligner to direct write or on any stepper. It also prevents you from making all-too- common errors in design. You should only consider the field size and resolution limits of the exposure tool.','CAD 圖案設計應一律以晶圓尺寸為準，也就是依元件上圖形的最終尺寸進行設計。不要考慮鏡頭縮小倍率，這會在光罩製作過程中處理。如此可將設計用於任何設備，包括接觸式對準機、直寫曝光設備或任何步進曝光機，也能避免常見的設計錯誤。只需要考慮曝光設備的視場尺寸和解析度限制。'],
 ['GCA Keys must be printed first to allow alignment of subsequent layers. They can be included in the first device layer if the first layer process will yield highly visible marks; the keys will be viewed in the optical alignment microscope so high contrast is desired. If the marks will be covered or damaged in processing, new marks should be made at that time. Therefore, it is best to design patterns that protect the marks when possible.','必須先印製 GCA Key 標記，才能對準後續圖層。若第一層元件製程能產生清楚可見的標記，可將 Key 標記包含在第一層；標記會透過光學對準顯微鏡觀察，因此希望有高對比度。若製程會遮蓋或損壞標記，屆時應製作新標記。所以設計圖案時應盡可能保護標記。'],
]);
export function readCompleteRetainedProcedure(source,terms,context={}){
 try{
  if(typeof source!=='string'||source.length>1800||source.includes('\ufffd')||!(terms instanceof Map))return null;
  const intent=captureReviewedReconstructedTermIntent(terms,source);if(!intent)return null;
  const s=source.trim().replace(/\s+/gu,' ');let target=full.get(s);
  let m=s.match(/^(\d{1,2})\. Visual Inspection: Use the Black (PolyCHECK[®™]) Wiper for a [“"]GO\/NO-GO[”"] test around the ESC\. Follow up with a (MiraSAT[®™]) after (PolyCHECK[®™]) to ensure complete cleaning\.$/u);
  // Preserve source brand occurrence order: the second sentence uses
  // MiraSAT before PolyCHECK in the English, even if Chinese time clause
  // reads differently. Keep both literal brand mentions.
  if(m&&m[2]===m[4])target=m[1]+'. 目視檢查：使用黑色 '+m[2]+' 擦拭布在靜電吸盤（ESC）周圍進行 GO/NO-GO（合格／不合格）測試。接著使用 '+m[3]+' 擦拭布（於 '+m[4]+' 檢查後），確保徹底清潔。';
  m=s.match(/^(\d{1,2})\. Load Lock Area Cleaning: Wipe down the load lock area with a (MiraSAT[®™]) using (HPM) wiping techniques, top-to-bottom, back-to-front\.$/u);
  if(m)target=m[1]+'. 裝卸載鎖腔區域清潔：使用 '+m[2]+' 擦拭布，採用 '+m[3]+' 擦拭手法，由上到下、由後到前擦拭裝卸載鎖腔區域。';
  m=s.match(/^Remove all necessary parts from within (Metal Etch Chamber|Chamber)$/u);
  if(m&&(m[1]==='Metal Etch Chamber'||context.maintenanceContext||context.documentMaintenanceContext))target='從'+(m[1]==='Metal Etch Chamber'?'金屬蝕刻腔室':'腔室')+'內取出所有必要零件。';
  if(!target)return null;
  target=projectRequiredTerminology(source,target,terms,{retainHeldReading:true});
  if(!intent()||guardDomainSenseDraft(source,{text:target}).issue||!printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length||!admitsDomainSentence(source,target,context)||!conditionScreen(source,target)||!exactBrandOrder(source,target)||!acceptsApprovedEtchText(source,target)||!acceptsApprovedBrandText(source,target))return null;
  return Object.freeze({text:target,caution:true,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}

// Two existing independently reviewed complete singletons have an intact
// current owner but strict whole-document preparation is deferred in ordinary
// preview. Reuse exact source/neighbor identity without strict native or
// whole-group authority, never a source fragment or another edition.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const singletonPins=[
 ['c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3',7,6,7,'01047cd3be47c382e0f14d69e4d5def4dd380512a0e6fe8ac5982f2f57e118a9','1c5a75492ab7d1428285e8b9c6358db276fd64392d1e275531b256cb372760f3',null,'使用額外以 IPA 沾濕的 HT5790S MiraWIPES® 高纖無塵布，擦拭所有放回 WxP 腔室的防護罩及備用零件。'],
 ['27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b',1,22,30,'c37c5ca6854757fc1f05d22880d01275e4130b2757f13f976615b5ff9d40d03a','b085f039c8ab3db284e2963f8f53d1fcdde7a34d886216fbacaf45dfdf2c6ba3','af78f769c6aa7a6a1eb0a145b6db9fc4d6430753329e204c14977a255ba55b89','必須先決定是否要對晶圓執行乾式鈍化及光阻去除。']
];
export function readOrdinaryReviewedSingletonProcedure({edition,page,ordinal,source,lines,terms,ordinary=false}={}){
 try{
  if(ordinary!==true||!Array.isArray(lines)||lines[ordinal]!==source||typeof source!=='string'||!(terms instanceof Map))return null;
  const pin=singletonPins.find(p=>p[0]===edition&&p[1]===page&&p[2]===ordinal&&p[3]===lines.length&&p[4]===sha(source)&&p[5]===sha(lines[ordinal-1])&&p[6]===(lines[ordinal+1]===undefined?null:sha(lines[ordinal+1])));
  const intent=pin&&captureReviewedReconstructedTermIntent(terms,source);if(!intent)return null;
  const text=projectRequiredTerminology(source,pin[7],terms,{retainHeldReading:true});
  if(!intent()||guardDomainSenseDraft(source,{text}).issue||!printedNumericInvariant(source,text).exact||translationIssues(source,text,true).length||!admitsDomainSentence(source,text,{maintenanceContext:true})||!conditionScreen(source,text)||!exactBrandOrder(source,text)||!acceptsApprovedEtchText(source,text)||!acceptsApprovedBrandText(source,text))return null;
  return Object.freeze({text,caution:true,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}

// The terminal Cornell continuation is a genuine two-page original source,
// not a standalone guessed sentence. The ordinary page needs just the
// independently reviewed right-side words; the existing strict whole
// cross-page proof and visible full reading remain separate.
import {readReviewedCrossPageCurrent,readReviewedCrossPageOrdinarySuffixCurrent} from './public-reconstructed-body-reading.mjs';
export function readOrdinaryReviewedCrossPageSuffix({doc,page,ordinal,source,terms,ordinary=false,blocked}={}){
 try{
  if(ordinary!==true||typeof blocked!=='function'||doc?.fileDigest!=='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042'||page!==14||ordinal!==0||sha(source)!=='ee3cbbf8b274f355f72a72c3e7d6aa7fa938c268a32f49f8c9718d1f74df4445')return null;
  const strict=doc.publicCrossPageReviewedReadingAt?.(page-1),ordinaryProof=strict?null:doc.publicOrdinaryCrossPageSuffixSourceAt?.(page-1),proof=strict??ordinaryProof;
  const readCurrent=strict?readReviewedCrossPageCurrent:readReviewedCrossPageOrdinarySuffixCurrent;
  if(!proof||readCurrent(proof,doc)!==proof||sha(proof.source)!=='2b8aea91ebafbc6fe7282b42da9c370c751eb6b12de758ff62eb3972be2bdb35'||sha(proof.target)!=='b2f8dd263c0ce05ea947b9b28293f787fef8b100c2852199fafe07c418f1d075'||proof.members.length!==2||proof.members[0].page!==13||proof.members[1].page!==page||proof.members[1].index!==ordinal)return null;
  const [left,right]=proof.members.map((m,i)=>i===0&&!strict?doc.sections[m.page-1].units.at(-1):doc.sections[m.page-1].units[m.index]),intent=captureReviewedReconstructedTermIntent(terms,proof.source),marker='操作人員應努力提升這些技能。';
  if(!intent||right.orig!==source||left.orig+' '+source!==proof.source||proof.target.split(marker).length!==2)return null;
  const text=proof.target.slice(proof.target.indexOf(marker)),termStamp=JSON.stringify([...terms]);
  if(projectRequiredTerminology(source,text,terms,{retainHeldReading:true})!==text||!printedNumericInvariant(source,text).exact||translationIssues(source,text,true).length||!admitsDomainSentence(source,text)||!conditionScreen(source,text)||!exactBrandOrder(source,text)||!acceptsApprovedEtchText(source,text)||!acceptsApprovedBrandText(source,text))return null;
  let active=true;const current=()=>{try{return active=active&&intent()&&JSON.stringify([...terms])===termStamp&&readCurrent(proof,doc)===proof&&left.orig===left.text&&right.orig===right.text&&right.orig===source&&left.orig+' '+source===proof.source&&blocked(left.orig)===false&&blocked(right.orig)===false&&blocked(proof.source)===false;}catch{return active=false;}};
  return current()?Object.freeze({text,current,caution:true,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false}):null;
 }catch{return null;}
}

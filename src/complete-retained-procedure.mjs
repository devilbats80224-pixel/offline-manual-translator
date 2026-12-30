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
 ["Fig 19: Scrubbing areas throughout valve by hand","圖 19：手動刷洗閥門各處。"],
 ["When cleaning of the Degas Heater is complete, move on to scrubbing the upper region of the Degas Chamber walls using the same technique described above; WIPE – SCRUB – WIPE (See Fig 17, 18 & 19)","完成除氣加熱器的清潔後，使用前述相同手法刷洗除氣腔室內壁上方區域：擦拭－刷洗－擦拭（見圖 17、18、19）。"],
 ["Using the same technique as described above, scrub entire cool ring with the exception of the wafer picks (See Fig 39, 40, 41 & 42)","依前述相同手法刷洗整個冷卻環，但不包括晶圓支撐指（見圖 39、40、41、42）。"],
 ["When scrub of cool ring is complete, saturate HT5790S MiraWIPE® with IPA and perform a complete cool ring wipe down (See Fig 44 & 45)","冷卻環刷洗完成後，將 HT5790S MiraWIPE® 高纖無塵布以 IPA 充分浸透，徹底擦拭冷卻環（見圖 44、45）。"],
 ["Using DI water, lightly dampen UltraSOLV® Sponge and HT4536D 360 Grit Diamond ScrubPAD, ensuring items are only lightly dampened and not dripping with DI water (See Fig 6)","用去離子水稍微沾濕 UltraSOLV® 無塵清潔海綿及 HT4536D 360 Grit 鑽石研磨墊（Diamond ScrubPAD），確保兩者僅微濕且無去離子水滴落（見圖 6）。"],
 ["1+ hours using ScotchBrite®, IPA and fab wipers","使用 ScotchBrite® 研磨布、IPA 及廠內擦拭布，耗時 1+ 小時。"],
 ["With fresh MiraWIPES® and IPA, thoroughly wipe down all areas throughout VAT valve","使用新的 MiraWIPES® 高纖無塵布及 IPA，徹底擦拭 VAT 閥門各處。"],
 ["Fig 21: Turbo pump seal, “DO NOT SCRUB” unless replacing turbo pump","圖 21：渦輪幫浦密封件，除非更換渦輪幫浦，否則「不得刷洗」。"],
 ["Move the pedestal to process position to access areas below and around the ESC. Using a fresh UltraSOLV® ScrubPAD, lightly scrub the vertical walls of the pedestal to remove excess residue. As build-up is loosened, follow with Sponge wipe for maximum effectiveness. Remember to unload the UltraSOLV® ScrubPAD frequently to increase cleaning efficiency. Repeat above for remaining pedestal areas","將基座移至製程位置，以便觸及 ESC 下方及周圍區域。使用新的 UltraSOLV® ScrubPAD 研磨墊輕刷基座垂直壁面，清除多餘殘留物。沉積物鬆動後，用海綿擦拭以達最佳清潔效果。請務必經常清除 UltraSOLV® ScrubPAD 研磨墊附著的沉積物，以提高清潔效率。對基座其餘區域重複上述操作。"],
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
 ["40328dda117a2b4d8c16b962d95bfd19b81482e5a6d7b556da4692ab63972589",6,7,12,"fb79f481ddf3f77eba8f6dcb8bc5195fbe8f64a1447d27366ed7774822431b40","362a1bdcbc640197ad605a2cd94cebe1fdd0eb8d1da718fe5c9f9f0361996069","2dd4dc74684d3de0126e53b27ff095b04607c2eaae05a25bf827ea9fe82ed90c","為進一步提升效率，務必將所有要裝回 AMAT Endura® 機台的備用零件，用以 IPA 沾濕的 HT5790S MiraWIPES® 高纖無塵布擦拭乾淨。"],
 ["91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4",6,9,23,"20af2e12959760f2dc3868ebc37efd1e5d3e0c91db30306d662379c54c99c1cb","362a1bdcbc640197ad605a2cd94cebe1fdd0eb8d1da718fe5c9f9f0361996069","abb8793978529df0550f5cdc08e54bbbd8c9cea1793ee5e77ea343819f0ab8ba","完成保養的刷洗階段後，將去離子水換成新的去離子水，再用新的去離子水沖洗 UltraSOLV® 無塵清潔海綿。"],
 ["cdbbb2b056c4b96c6743f881d3f8bfde0c1ede949a8d6f70f1948b507b293178",5,14,17,"c2adfbc08f709f955190050da77811a769fb1dadb4cf8dfa4a0cb72dc789973b","1c298bcd53ada50f2c09be24d86071ddb4d57193de3f062241fc7165c0e40915","1164779e1f7388d433a6377353f7527d36b3bbd6ef7dc51aa567955e9dcd7582","清潔腔室後再使用 ScrubPAD 研磨墊，因為研磨墊會變軟，在 VAT 閥門內較容易操作。"],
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

import {readVerifiedDiskUnloadRelation} from './native-typed-role-source.mjs';
// Source-specific wording, not document-specific identities. Keep title
// leaders, part roles, material, optionality and coordinate literals intact.
const dotLeader=/^(\d{1,3}\.\s+)Scan and Data Analysis Procedures(\.{3,180})(\d{1,3})$/iu;
const dfas=/^Placement of (DFAS) marks is very flexible\. Any location within or around the die is acceptable as long as there is an exclusion area of at least a few hundred microns around the mark\. One recommended strategy is to place one of each of the four mark variations in every die, each at the same (XY) vectors but with varying signs; i\.e\. (\([+-]\d+(?:\.\d+)?,[+-]\d+(?:\.\d+)?\)(?:, \([+-]\d+(?:\.\d+)?,[+-]\d+(?:\.\d+)?\)){3})\.$/iu;
export function readVerifiedMaintenanceLiteral(input,{maintenanceContext=false}={}){
 const original=input.trim();
 const wetCleanCost=original.match(/^(MiraSAT[®™]?) Combined w\/ (Foamtec)[’']s (HPM) Technique Reduces the Cost of Wet Cleans$/iu);
 if(wetCleanCost)return wetCleanCost[1]+' 搭配 '+wetCleanCost[2]+' 的 '+wetCleanCost[3]+' 技術，可降低濕式清潔成本。';
 const ownershipCost=original.match(/^(MiraSAT[®™]?) enables reduced cost of ownership:$/iu);
 if(ownershipCost)return ownershipCost[1]+' 有助於降低持有成本：';
 const toc=original.match(dotLeader);
 if(toc)return toc[1]+'掃描與資料分析步驟'+toc[2]+toc[3];
 const recommend=original.replace(/\s+/gu,' ').match(dfas);
 if(recommend){
  const [,mark,axis,list]=recommend;
  const pairs=[...list.matchAll(/\(([+-])(\d+(?:\.\d+)?),([+-])(\d+(?:\.\d+)?)\)/gu)];
  if(pairs.length!==4||new Set(pairs.map(x=>x[1]+x[3])).size!==4||
     pairs.some(x=>x[2]!==pairs[0][2]||x[4]!==pairs[0][4]||Number(x[2])<=0||Number(x[4])<=0))return null;
  return mark+' 標記的位置很有彈性。只要標記周圍至少留出幾百微米的排除區，晶粒內或周圍的位置都可以。建議在每顆晶粒放齊四種標記，每種各一個；'+axis+' 位移量相同，正負號不同，例如 '+list+'。';
 }
 if(!maintenanceContext)return null;
 const s=original.replace(/\s+/gu,' ').replace(/[.]$/u,'');
 // Preserve the explicit upper heater boundary and negative fluid restriction.
 if(/^concentrate on scrubbing only the top portion of chamber walls \(the areas above heater\) and do not allow DI water to run below heater$/iu.test(s))return '只著重刷洗腔室壁上方（加熱器上方的區域），不可讓去離子水流至加熱器下方。';
 // Apparent initial nonabsorption is not inability to ever absorb; the
 // next sentence explicitly requires water penetration to saturate fibers.
 const microfiber=s.match(/^the microfiber characteristics of the (MiraWIPE[®™]?) will appear not to absorb DI water\. The DI water must be worked into the tight microfiber in order to saturate with DI water$/iu);
 if(microfiber)return microfiber[1]+' 高纖無塵布的超細纖維特性使它看似不吸收去離子水。必須讓去離子水充分滲入緊密超細纖維，使其完全浸潤。';

 // Preserve the named substrate, fluid and order. Moistened tool/work
 // areas do not establish a solvent unless the source explicitly names it.
 const wetAbrasive=s.match(/^with dampen(?:ed)? (UltraSOLV[®™]?) ([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?), (?:proceed to )?scrub off deposition from moistened area$/iu);
 if(wetAbrasive)return '用沾濕的 '+wetAbrasive[1]+' '+wetAbrasive[2]+' 鑽石研磨墊（'+wetAbrasive[3]+'）刷除已沾濕區域的沉積物。';
 const immediateWipe=s.match(/^be prepared to wipe the scrubbed portion of the (chamber|e-chuck) with the dampened (UltraSOLV[®™]?) Sponge immediately after scrubbing with the ([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?), ensuring not to let the wet deposition dry onto the chamber wall$/iu);
 if(immediateWipe){
  const [,surface,brand,grade,pad]=immediateWipe;
  const target=surface.toLowerCase()==='chamber'?' Chamber ':'靜電吸盤';
  return '準備在用 '+grade+' 鑽石研磨墊（'+pad+'）刷洗完後，立刻用沾濕的 '+brand+' 無塵清潔海綿擦拭'+target+'已刷洗的區域。不要讓還濕的沉積物乾在 Chamber 內壁。';
 }
 const rinsePair=s.match(/^continue to return (UltraSOLV[®™]?) Sponge and ([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?) (?:to|into) the container of DI water to rinse free of deposition$/iu);
 if(rinsePair)return '持續將 '+rinsePair[1]+' 無塵清潔海綿和 '+rinsePair[2]+' 鑽石研磨墊（'+rinsePair[3]+'）放回去離子水容器，沖掉沉積物。';
 const extraSwab=s.match(/^in addition to using the (MiraWIPES[®™]?),? apply (IPA) to the (HT[0-9]{4,8}[A-Z]{0,3}-[0-9]{1,3}) (UltraSOLV[®™]? Foam Swab|MiraSWABS[®™]?) and wipe all of the hard to reach areas(, o-ring grooves and pressure gauge channel| and o-ring grooves)$/iu);
 if(extraSwab){
  const [,wipe,fluid,sku,tool,locations]=extraSwab;
  if(/^UltraSOLV/iu.test(tool)!==locations.startsWith(','))return null;
  return '除了使用 '+wipe+' 高纖無塵布，也將 '+fluid+' 加到 '+sku+' '+tool+
    (/^UltraSOLV/iu.test(tool)?' 泡棉拭棒':' 無塵清潔棉棒')+'，擦拭所有不易碰到的區域'+
    (locations.startsWith(',')?'、O-ring 溝槽及壓力計通道。':'及 O-ring 溝槽。');
 }
 const wetZone=s.match(/^(Use|With) (HT[0-9]{4,8}[A-Z]{0,3}) (ScrubPAD[®™]?) lightly dampened with DI water (to|begin to) SCRUB the moistened area within (XGEN|LAM ETCH) Chamber to remove deposition buildup$/iu);
 if(wetZone){
  const [,lead,sku,tool,action,model]=wetZone;
  if((lead.toLowerCase()==='with')!==(action.toLowerCase()==='begin to'))return null;
  return '用稍微沾過去離子水的 '+sku+' '+tool+' 研磨墊，'+(action.toLowerCase()==='begin to'?'開始':'')+
   '刷洗 '+model+' Chamber 內已沾濕的區域，去除堆積的沉積物。';
 }
 const optionalMethods=s.match(/^to help unload (ScrubPAD[®™]?) and (UltraSOLV[®™]?) Sponge of deposition,? continually return them back into container of DI water as necessary\. It will also be effective to un-?load the (ScrubPAD[®™]?) of deposition by pulling across the (UltraSOLV[®™]?) Sponge in one direction$/iu);
 if(optionalMethods&&optionalMethods[1]===optionalMethods[3]&&optionalMethods[2]===optionalMethods[4])
  return '為了清除 '+optionalMethods[1]+' 研磨墊和 '+optionalMethods[2]+' 無塵清潔海綿上的沉積物，視需要反覆把兩者放回盛有去離子水的容器。也可以把研磨墊沿同一方向拉過 '+optionalMethods[2]+' 海綿表面，清除研磨墊上的沉積物。';
 const attachedDisk=s.match(/^take dampened ([1-9]\d{1,3} Grit) (Diamond ScrubDISK[®™]?) attached to (ErgoSCRUB[®™]?) and (scrub decel column within high current implanter|proceed to scrub areas throughout the (Quantum[®™]? X|Quantum[–-]X[®™]?) Process Chamber)$/iu);
 if(attachedDisk){
  const [,grade,disk,handle,,machine]=attachedDisk;
  return '使用沾濕的 '+grade+' 鑽石研磨盤（'+disk+'，已裝在 '+handle+' 握柄上），'+
    (machine?'接著刷洗 '+machine+' 製程 Chamber 各處。':'刷洗高電流離子佈植機內的減速柱。');
 }
 const wxpWall=s.match(/^using the dampened ([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?), scrub deposition from moistened area on (WxP) chamber wall$/iu);
 if(wxpWall)return '用沾濕的 '+wxpWall[1]+' 鑽石研磨墊（'+wxpWall[2]+'）刷除 '+wxpWall[3]+' Chamber 內壁已沾濕區域的沉積物。';
 const needPull=s.match(/^remove deposition buildup from (ScrubPAD[®™]?) by pulling (ScrubPAD[®™]?) across dampened (UltraSOLV[®™]?) Sponge, as necessary$/iu);
 if(needPull&&needPull[1]===needPull[2])return '視需要把 '+needPull[1]+' 研磨墊拉過沾濕的 '+needPull[3]+' 無塵清潔海綿表面，清除研磨墊上堆積的沉積物。';
 const loadedLiner=s.match(/^as (Diamond ScrubPAD[®™]?) appears to load up with deposition, pull (ScrubPAD[®™]?) across damp (UltraSOLV[®™]?) Sponge\. This will help keep (ScrubPAD[®™]?) effectively removing oxide deposition from chamber liner$/iu);
 if(loadedLiner&&loadedLiner[1]==='Diamond '+loadedLiner[2]&&loadedLiner[2]===loadedLiner[4])
  return '當鑽石研磨墊（'+loadedLiner[1]+'）看起來開始堆積沉積物時，把 '+loadedLiner[2]+' 研磨墊拉過沾濕的 '+loadedLiner[3]+' 無塵清潔海綿表面。這樣可讓研磨墊維持清除 Chamber 內襯氧化物沉積的效果。';
 const codedChamber=s.match(/^as (Diamond ScrubPAD[®™]?) appears to load up with deposition, pull (ScrubPAD[®™]?) across damp (HT[0-9]{4,8}[A-Z]{0,3}(?:-[0-9]{1,3})?) (UltraSOLV[®™]?) Sponge\. This will help keep (ScrubPAD[®™]?) effectively removing oxide deposition from chamber$/iu);
 if(codedChamber&&codedChamber[1]==='Diamond '+codedChamber[2]&&codedChamber[2]===codedChamber[5])
  return '當鑽石研磨墊（'+codedChamber[1]+'）看起來開始堆積沉積物時，把 '+codedChamber[2]+' 研磨墊拉過沾濕的 '+codedChamber[3]+' '+codedChamber[4]+' 無塵清潔海綿表面。這樣可讓研磨墊維持清除 Chamber 內氧化物沉積的效果。';
 const twistDisk=readVerifiedDiskUnloadRelation(s);if(twistDisk)return twistDisk;
 const onePass=s.match(/^as ([1-9]\d{1,3} Grit) (Diamond ScrubPAD[®™]?) becomes loaded with deposition, pull in one motion across (UltraSOLV[®™]?) Sponge( to unload)?$/iu);
 if(onePass)return '當 '+onePass[1]+' 鑽石研磨墊（'+onePass[2]+'）上堆積沉積物時，把研磨墊一次拉過 '+onePass[3]+' 無塵清潔海綿表面'+(onePass[4]?'，清除墊上的沉積物。':'。');
 const fold=s.match(/^as (\d{2,4} Grit) (Diamond ScrubPAD[®™]?) becomes softer throughout PM fold in half and gently clean slotted areas on (buffer) lid$/iu);
 if(fold)return '保養過程中，'+fold[1]+' 鑽石研磨墊（'+fold[2]+'）變軟時，把研磨墊對折，再輕輕清潔 Buffer 上蓋有槽的區域。';
 const protect=s.match(/^using a wiper and plastic bag, cap the pump tube and openings to avoid particle and moisture drop contamination issues \(Fig\.? (\d{1,3}[-–]\d{1,3})\)$/iu);
 if(protect){
  const [a,b]=protect[1].split(/[-–]/u).map(Number);
  if(!a||a>=b)return null;
  return '用擦拭布和塑膠袋封住泵浦管及開口，避免微粒和水滴落入造成污染（圖 '+protect[1]+'）。';
 }
 if(/^below is an example of the particles left behind in a chamber after the final wipe portion of the PM was performed using the current fab wiper$/iu.test(s))
   return '以下示例是用廠內原有的擦拭布完成保養最後一道擦拭後，Chamber 內仍殘留的微粒。';
 const ring=s.match(/^the following shows how much more deposition the (MiraWIPE[®™]?) was able to remove from a small section of the silicone ring after a complete wiped down with the standard fab wiper$/iu);
 if(ring)return '以下比較顯示：先用廠內標準擦拭布完整擦過後，'+ring[1]+' 高纖無塵布仍能從矽膠環的一小段多擦掉多少沉積物。';
 if(/^wafer chuck is covered with standard clean room wipers$/iu.test(s))return '晶圓吸盤已用標準無塵室擦拭布覆蓋。';
 const unload=s.match(/^the same sponge can also be used to [“"]unload[”"] the (ScrubPAD[®™]?) for maximum effectiveness$/iu);
 if(unload)return '也可以用同一塊海綿清除 '+unload[1]+' 研磨墊上的沉積物，讓研磨墊維持最佳清潔效果。';
 return null;
}

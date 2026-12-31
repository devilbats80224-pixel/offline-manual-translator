import {cleaningPart,cleaningLiquid,cleaningTool} from './supply-labels.mjs';

// A shortcut is valid only when each role can be translated without guessing.
const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase();
const numberWords={one:'一',two:'兩',three:'三',four:'四',five:'五',six:'六',seven:'七',eight:'八',nine:'九',ten:'十'};
function renderConsumablePreparation(source){
 const figure=source.match(/\s*\(see fig(?:ure)?s?\.?\s+(\d+[a-z]?(?:\s*(?:&|and|,)\s*\d+[a-z]?){0,5})\)$/iu);
 const input=figure?source.slice(0,figure.index).trimEnd():source;
 const suffix=figure?'見圖 '+figure[1].split(/\s*(?:&|and|,)\s*/iu).join('、')+'。':'';
 let m=input.match(/^continue (?:to rinse|rinsing) (.+?) with (DI water|UPW) as (?:the )?sponge begins? to load up with (deposition|residue)$/iu);
 if(m){
   const tool=cleaningTool(m[1]),liquid=cleaningLiquid(m[2]);
   if(tool&&liquid&&/\bsponge$/iu.test(m[1]))
     return tool+'開始沾附'+(/^deposition$/iu.test(m[3])?'沉積物':'殘留物')+'時，繼續用'+liquid+'沖洗。'+suffix;
 }
 m=input.match(/^take (.+?) and lightly dampen with (DI water|IPA|UPW)$/iu);
 if(m){
   const tool=cleaningTool(m[1]),liquid=cleaningLiquid(m[2]);
   if(tool&&liquid)return '取'+(/^[A-Z0-9]/u.test(tool)?' ':'')+tool+'，用'+liquid+'稍微沾濕。'+suffix;
 }
 m=input.match(/^using (?:an? |the )?lightly dampened (.+?),?\s+wipe (.+)$/iu);
 if(m){
   const tool=cleaningTool(m[1]),part=cleaningPart(m[2]);
   if(tool&&part)return '用稍微沾濕的'+tool+'擦拭'+part+(suffix?'（'+suffix.slice(0,-1)+'）':'')+'。';
 }
 m=input.match(/^(?:after scrubbing (?:the )?(.+?)|once scrubbing off buildup throughout (?:the )?(.+?) is complete),\s*(saturate|soak)\s+(?:the )?(one |a single )?(.+?)\s+(?:with|in)\s+(DI water|IPA|UPW)\s+and\s+(?:do|perform)\s+an?\s+(initial|final)\s+wipe(?:\s+down)?(?:\s+of\s+(?:the )?(.+))?$/iu);
 if(m){
   const target=m[1]??m[2],part=cleaningPart(target),material=cleaningTool(m[5]),liquid=cleaningLiquid(m[6]);
   if(part&&material&&liquid&&(!m[8]||same(target,m[8]))){
     const wipe=/^initial$/iu.test(m[7])?'再初步擦拭'+part:'再對'+part+'做最後一道擦拭';
     return part+'擦洗完畢後，用'+liquid+'浸透'+(m[4]?'一片':'')+material+'，'+wipe+'。'+suffix;
   }
 }
 return null;
}

// Public guide for the same rules used below, written as reusable patterns,
// not copied sentences or machine-specific operating requirements.
export const cleaningPhraseGuide=Object.freeze([
 ['刷洗及擦拭順序','原文指定先擦拭、再刷洗、最後再擦拭時，保持次序；只有原文明確限定才寫「只刷洗」。'],
 ['手持工具與耗材分開','寫明手握的是筆身、碰零件的是套在筆身上的帶子；鬆脫沉積物用海綿接住，不延伸為跨次或跨腔室沿用。'],
 ['清潔研磨墊或研磨帶','沾上沉積物時，依原文工具清掉墊面或帶面；不套用晶圓卸載用語，也不帶入別份手冊的料號或號數。'],
 ['耗材微濕','以原文指定的液體稍微沾濕指定耗材；不把微濕改成浸透。'],
 ['擦拭與沖洗','用微濕的耗材擦拭指定部件；海綿沾附沉積物或殘留物時，依原文繼續沖洗。'],
 ['先刷洗再擦拭','刷洗完指定部件後，依原文液體浸透擦拭布。初步擦拭和最後一道擦拭分開處理。'],
 ['全腔擦拭','保留先吸塵或先刷洗的前提，以及指定的耗材和完整擦拭範圍。'],
 ['升降環嵌件','從本段讀出嵌件數量、部位及清潔工具，不沿用別份手冊的數量。'],
 ['刷洗後吸塵','原文明確指出要吸塵時，保留刷洗範圍與鬆動的微粒，不翻成擦拭。'],
 ['研磨墊往單一方向清理','保持海綿、研磨墊和泥狀殘渣三者的角色，不自行加力道或改耗材。'],
 ['海綿沖洗與廢液收集','只有原文寫明沖洗、擰乾與有害廢棄物容器時，才三項都寫。'],
 ['清掉研磨墊上的殘留物','原文明確寫到單方向拉過海綿墊時，寫清楚被清潔的是研磨墊；不把兩者角色互換。'],
 ['先吸塵再用海綿擦拭','明確是移除鬆脫微粒時，把 vacuuming 譯為吸塵，不與抽真空混用。'],
 ['裝回前準備','若原文指定先擰乾海綿或先用合規設備清理腔室，譯文不得顛倒前後。'],
]);
// The vessel contains the measured liquid; neither tool is an applicator in
// this clause. Admit only a complete, source-explicit relation and named tools.
export function renderDiWaterPlacement(source){
 const input=source.trim().replace(/\s+/gu,' ').replace(/[.]$/u,'');
 const m=input.match(/^(?:(?<step>Step \d{1,3}[:.]|\d{1,3}[.)])\s+)?(?:place|put) (?:the |an? )?(?<sponge>(?:[A-Z]{2,6}\d[A-Z0-9-]* )?UltraSOLV[®™]? Sponge)\s+(?:and|&)\s+(?:the |an? )?(?<grade>\d{1,4} Grit) (?<pad>Diamond ScrubPAD[®™]?) (?:in|into) (?:the |an? )?container (?:containing|(?:filled )?with) (?:(?<approx>approximately|about|approx\.?) )?(?<quantity>\d{1,4}(?:\.\d{1,4})? (?:liters?|litres?|mL|L)) of DI water(?:\s*\(\s*(?:see|refer to) fig(?:ure)?\.?\s+(?<figure>\d{1,3}[a-z]?)\s*\))?$/iu);
 if(!m)return null;
 const {step,sponge,grade,pad,approx,quantity,figure}=m.groups;
 const spongeName=cleaningTool(sponge),padName=cleaningTool(pad);
 if(!spongeName||!padName||Number(quantity.split(' ')[0])<=0||Number(grade.split(' ')[0])<=0)return null;
 return (step?step+' ':'')+'將 '+spongeName+'和 '+grade+' '+padName+'放進裝有'+(approx?'約':'')+' '+quantity+' 去離子水的容器。'+(figure?'見圖 '+figure+'。':'');
}

export function readCompletedDomeBeltPreparation(input){
 if(typeof input!=='string')return null;
 // A complete authored reference may wrap to a short final native line.
 // Keep every source figure number and exact printed part number.
 const domeBelt=input.match(/^when completed with HDP Dome Scrub, take (HT4536DW?(?:-1)?) (\d+ grit) (Diamond ScrubBELT[®™]?) and place onto (FTPEN-1)\. Lightly dampen with DI water \(See Fig(?:ure)?s?\.? (\d+(?:\s*(?:,|&|and)\s*\d+)*)\)\.?$/iu);
 if(domeBelt)return '完成 HDP 圓頂刷洗後，取 '+domeBelt[1]+' '+domeBelt[2].replace(/grit/iu,'Grit')+' 鑽石研磨帶（'+domeBelt[3]+'），裝到 '+domeBelt[4]+' 上。以去離子水稍微潤濕（見圖 '+domeBelt[5].match(/\d+/g).join('、')+'）。';

 return null;
}
export function renderCleaningProcedure(input){
 const diWaterPlacement=renderDiWaterPlacement(input);
 if(diWaterPlacement)return diWaterPlacement;
 // Final wiping with a count and a named cleaning medium explicitly keeps
 // the two consumables separate. No wetting, concentration or material may
 // be inferred, and a warning/exception is not dropped by a partial match.
 const finalRange=input.match(/^finally,?\s+wipe down (?:the )?([A-Za-z ]{2,48}?) with ([1-9]\d{0,2})(\s*[-–—]\s*)([1-9]\d{0,2})\s+([A-Z]{2,6}\d[A-Z0-9-]*\s+[A-Za-z][A-Za-z®™ ]{2,42}\s+wipers?) and (IPA|isopropyl alcohol|DI water|UPW)$/iu);
 if(finalRange&&+finalRange[2]<=+finalRange[4]){
   const [,object,low,separator,high,material,medium]=finalRange;
   const component=cleaningPart(object),tool=cleaningTool(material);
   const liquid=cleaningLiquid(/^isopropyl alcohol$/iu.test(medium)?'IPA':medium);
   if(component&&tool&&liquid)return '最後，用 '+low+separator+high+' 片 '+tool+'搭配'+liquid+'，擦拭'+component+'。';
 }

 // Keep inch marks paired with both exact dimensions; a mismatched unit,
 // unknown pad, or trailing restriction must still use the guarded draft path.
 const area=input.match(/^using (?:an? |the )?lightly dampened (.+?)(?:,)?\s+scrub an approximate (\d{1,3}(?:\.\d{1,3})?)["”″]\s*[x×]\s*(\d{1,3}(?:\.\d{1,3})?)["”″] portion of (?:the )?(.+)$/iu);
 if(area){
  const tool=cleaningTool(area[1]),part=cleaningPart(area[4]);
  if(tool&&part&&/\bscrubpad[®™]?$/iu.test(area[1])&&+area[2]>0&&+area[3]>0)
   return '用稍微沾濕的'+(/^[A-Z0-9]/u.test(tool)?' ':'')+tool+'刷洗'+part+'上約 '+area[2]+' × '+area[3]+' 英吋的範圍。';
 }
 const inspect=input.match(/^after wiping (?:the )?entire (.+?) with (.+?) and (DI water|IPA|UPW),\s*do a thorough inspection of (?:the )?entire (.+?),?\s+looking for areas containing process build[ -]?up that may have been missed during (?:the )?initial scrub$/iu);
 if(inspect){
  const chamber=inspect[1].toLowerCase()==='chamber'?inspect[4]:inspect[1];
  const part=cleaningPart(chamber),tool=cleaningTool(inspect[2]),liquid=cleaningLiquid(inspect[3]);
  if(part&&tool&&liquid&&/chamber$/iu.test(chamber)&&(same(inspect[1],inspect[4])||same(inspect[1],'chamber')||same(inspect[4],'chamber')))
   return '用'+tool+'和'+liquid+'把整個'+part+'擦拭完後，仔細檢查整個腔室，找出第一次刷洗可能漏掉的製程沉積物。';
 }
 const align=input.match(/^ensure to align (?:the )?lift ring in accordance with (AMAT|Applied Materials)(?:[’']s|(?<=s)[’']) recommendation using (?:the )?(.+? Chamber) Lift Ring Alignment Fixture$/iu);
 if(align){
  const part=cleaningPart(align[2]);
  if(part)return '依應用材料（'+align[1]+'）的建議，用'+part+'的升降環校準治具對準升降環。';
 }
 // Match the three roles separately so a different wiper or chamber
 // never inherits this stopping condition. Do not relax "saturated".
 const replace=input.match(/^replace (deposition|residue)[ -]saturated (.+?) with a fresh (.+?) as (?:necessary|needed),?\s*and (?:continue|keep) wiping (?:the )?(.+?) until (.+?) (?:is no longer able to remove|no longer removes) process film from (?:the )?(.+)$/iu);
 if(replace){
  const tool=cleaningTool(replace[2]),fresh=cleaningTool(replace[3]),stopping=cleaningTool(replace[5]),part=cleaningPart(replace[4]);
  if(tool&&fresh&&stopping&&part&&/miraWIPE[®™]?$/iu.test(replace[2])&&/chamber$/iu.test(replace[4])
    &&same(replace[2],replace[3])&&same(replace[2],replace[5])
    &&(same(replace[4],replace[6])||same(replace[6],'chamber'))){
   const dirt=/^residue$/iu.test(replace[1])?'殘留物':'沉積物';
   return '視需要更換沾滿'+dirt+'的'+tool+'，換上新的'+fresh+'後繼續擦拭'+part+'，直到'+stopping+'不再從腔室擦下製程薄膜。';
  }
 }
 const reinstall=input.match(/^when (?:the )?lift ring has been properly reinstalled into (?:the )?(.+?),\s*perform a final wipe using (?:an? )?(DI water|IPA|UPW)[ -]saturated (.+)$/iu);
 if(reinstall){
  const part=cleaningPart(reinstall[1]),liquid=cleaningLiquid(reinstall[2]),tool=cleaningTool(reinstall[3]);
  if(part&&liquid&&tool&&/chamber$/iu.test(reinstall[1])&&/miraWIPE[®™]?$/iu.test(reinstall[3]))
   return '升降環正確裝回'+part+'後，使用以'+liquid+'浸透的'+tool+'做最後一道擦拭。';
 }
 // The named liquid wets the abrasive, not the workpiece. Leave the
 // material, grit/part number and previous-pass condition bound to the source.
 const second=input.match(/^moisten (?:the |a )?second (.+?) with (DI water|IPA|UPW) and (?:proceed to )?scrub off (?:the )?process (build[ -]?up|residue) (?:that was )?missed during (?:the )?initial scrub of (?:the )?(.+)$/iu);
 if(second){
  const tool=cleaningTool(second[1]),fluid=cleaningLiquid(second[2]),part=cleaningPart(second[4]);
  if(tool&&fluid&&part&&/\bscrubpad[®™]?$/iu.test(second[1]))
   return '用'+fluid+'沾濕第二片 '+tool+'，刷掉第一次刷洗'+part+'時漏掉的製程'+(/^residue$/iu.test(second[3])?'殘留物':'沉積物')+'。';
 }
 const rotate=input.match(/^ensure to rotate (?:the )?(.+?) around (?:the )?(.+?) as you scrub to prevent straining a single area on (?:the )?(ScrubBELT[®™]?) causing it to break$/iu);
 if(rotate){
  const belt=cleaningTool(rotate[1]),pen=cleaningTool(rotate[2]);
  if(belt&&pen&&/\bscrubbelt[®™]?$/iu.test(rotate[1])&&/\bscrubwright[®™]? pen$/iu.test(rotate[2]))
   return '刷洗時務必把 '+belt+'繞著'+pen+'轉動，使各處輪流受力，避免 '+rotate[3]+' 研磨帶的單一區域一直受力而斷裂。';
 }
 const ports=input.match(/^1[.)] make sure to wipe all pump ports, slit valves and o[- ]ring surfaces[.]?\s+2[.)] wipe (?:the )?top reflector plate with (?:an? )?freshly (DI water|IPA|UPW)[ -]saturated (.+)$/iu);
 if(ports){
  const fluid=cleaningLiquid(ports[1]),tool=cleaningTool(ports[2]);
  if(fluid&&tool&&/miraWIPE[®™]?$/iu.test(ports[2]))
   return '1. 務必擦拭所有抽氣口、狹縫閥與 O 型環表面。 2. 用剛以'+fluid+'浸透的'+tool+'擦拭上方的反射板。';
 }
 // Normalized maintenance grammar. Only the roles and conditions explicitly
 // present in the current source are used; no model-specific SKU or recipe.
 if(/^vacuum the scrubbed areas to (?:ensure final removal of|remove) (?:the )?loosened particles$/iu.test(input))
   return '把刷過的區域吸塵，清掉已刷鬆的微粒。';
 const sludge=input.match(/^to clear (?:the )?(scrubpad[®™]?) of sludge,\s*wipe lightly,?\s+in one direction,?\s+with (?:an? |the )?(ultrasolv[®™]? sponge)$/iu);
 if(sludge){
   const marks=(x)=>/[®™]/u.test(x);
   const pad=marks(sludge[1])?'研磨墊（'+sludge[1]+'）':'研磨墊';
   const sponge=marks(sludge[2])?'無塵清潔海綿（'+sludge[2]+'）':'無塵清潔海綿';
   return '把'+pad+'在'+sponge+'上往同一方向輕輕擦，清掉墊上沾到的泥狀殘渣。';
 }
 // An explicitly printed sponge part number remains attached to the
 // sponge. Keep rinse and wetting distinct, and do not add drying,
 // disposal chemistry, or a destination other than the specified vessel.
 const identifiedWaste=input.match(/^unload (?:the )?(UltraSOLV[®™]?) ([A-Z]{2,6}\d[A-Z0-9-]{1,23}) sponge by (rinsing out|moistening) with (DI water) and (?:wringing|ringing) out into (?:an? |the )?HazMat container$/iu);
 if(identifiedWaste){
   const [,brand,sku,action,fluid]=identifiedWaste;
   const verb=/^rinsing out$/iu.test(action)?'沖洗':'沾濕';
   return '用'+cleaningLiquid(fluid)+verb+'無塵清潔海綿（'+brand+' '+sku+'）。再把海綿擰出的液體收進有害廢棄物容器，清掉海綿上沾附的沉積物。';
 }
 const unidirectionalResidue=input.match(/^unload (?:the )?(ScrubPAD[®™]?) of deposition by wiping (?:the )?(UltraSOLV[®™]?) ([A-Z]{2,6}\d[A-Z0-9-]{1,23}) sponge with (?:the )?(ScrubPAD[®™]?) in one direction$/iu);
 if(unidirectionalResidue&&same(unidirectionalResidue[1],unidirectionalResidue[4])){
   return '用清潔研磨墊（'+unidirectionalResidue[4]+'）沿單一方向擦過無塵清潔海綿（'+unidirectionalResidue[2]+' '+unidirectionalResidue[3]+'），清掉墊上沾附的沉積物。';
 }
 const spongeWaste=input.match(/^unload (?:the )?(ultrasolv[®™]? sponge) by rinsing out with (DI water) and (?:wringing|ringing) out into (?:an? |the )?hazmat container$/iu);
 if(spongeWaste){
   const sponge=/[®™]/u.test(spongeWaste[1])?'無塵清潔海綿（'+spongeWaste[1]+'）':'無塵清潔海綿';
   return '用'+cleaningLiquid(spongeWaste[2])+'沖掉'+sponge+'上的殘渣，再擰乾海綿，讓擰出的液體流進有害廢棄物容器。';
 }

 // These forms are sourced from independent cleaning manuals. A motion
 // on one listed material cannot imply reuse or a different material.
 // Manufacturer guidance distinguishes cleaning a loaded abrasive from
 // wiping the chamber and from the wafer-unload operation.
 const loadedPad=input.match(/^(?:when|as) (?:the )?(ScrubPAD[®™]?) loads? up with (deposition|residue),?\s*pull(?: (?:the )?(ScrubPAD[®™]?))? across (?:the )?(UltraSOLV[®™]?) sponge to unload (?:the )?(ScrubPAD[®™]?) to (?:keep the|maintain (?:its|the)) function and efficiency$/iu);
 if(loadedPad&&(!loadedPad[3]||same(loadedPad[1].replace(/[®™]/gu,''),loadedPad[3].replace(/[®™]/gu,'')))){
  const dirt=/^deposition$/iu.test(loadedPad[2])?'沉積物':'殘留物';
  return '研磨墊（'+loadedPad[1]+'）沾滿'+dirt+'時，把研磨墊拉過無塵清潔海綿（'+loadedPad[4]+'），清掉墊上的'+dirt+'，維持研磨墊的功能和效率。';
 }
 const loadedSponge=input.match(/^(?:when|as) (?:the )?(UltraSOLV[®™]?) sponge becomes loaded with (deposition|residue),?\s*rinse(?: it)? in (?:a |the )?container of DI water$/iu);
 if(loadedSponge){
  const dirt=/^deposition$/iu.test(loadedSponge[2])?'沉積物':'殘留物';
  return '無塵清潔海綿（'+loadedSponge[1]+'）沾滿'+dirt+'時，放進裝有去離子水的容器裡沖洗。';
 }
 const padAcross=input.match(/^pull (?:the )?(ScrubPAD[®™]?) across (?:the )?(UltraSOLV[®™]?) sponge in one direction to remove (deposition|residue) from the pad$/iu);
 if(padAcross){
   const dirt=/^deposition$/iu.test(padAcross[3])?'沉積物':'殘留物';
   return '把研磨墊（'+padAcross[1]+'）沿同一方向拉過 '+padAcross[2]+' 海綿墊，去掉研磨墊上沾到的'+dirt+'。';
 }
 const loose=input.match(/^after vacuuming the chamber, wipe it with (?:a |the )?lightly dampened (UltraSOLV[®™]?) sponge to remove loose (particles|residue)$/iu);
 if(loose)return '先把腔室吸塵，再用微濕的 '+loose[1]+' 海綿墊擦拭，清掉鬆脫的'+(/^particles$/iu.test(loose[2])?'微粒':'殘留物')+'。';

 const domeBelt=readCompletedDomeBeltPreparation(input);if(domeBelt!==null)return domeBelt;

 // The two printed 360-grit belt SKUs are distinct; never normalize the W.
 const attachBelt=input.match(/^put (HT4536DW?-1) (360 grit Diamond ScrubBELT[®™]?) onto (?:the )?(FTPEN-1) (ScrubWRIGHT[®™]? Pen),? and (?:proceed to )?scrub the edges and tight corners throughout (?:the )?(Degas Chamber)$/iu);
 if(attachBelt)return '把 '+attachBelt[1]+' 360 號鑽石研磨帶（'+attachBelt[2].replace(/^360 grit /iu,'')+'）套在 '+attachBelt[3]+' 清潔筆（'+attachBelt[4]+'）上，再刷洗除氣腔室（'+attachBelt[5]+'）各處的邊緣和狹窄角落。';
 const pen=input.match(/^put (HT4536DW-1) (360 grit Diamond ScrubBELT[®™]?) onto (?:the )?(FTPEN-1) (ScrubWRIGHT[®™]? Pen) and,? using the same technique as (Diamond ScrubPAD[®™]?),? scrub the edges and tight corners throughout (?:the )?(Degas Chamber)$/iu);
 if(pen)return '把 '+pen[1]+' 360 號鑽石研磨帶（'+pen[2].replace(/^360 grit /iu,'')+'）套在 '+pen[3]+' 筆身（'+pen[4]+'）上。照前面用鑽石研磨墊（'+pen[5]+'）的方式，握住筆身，用研磨帶那一端刷洗除氣腔室（'+pen[6]+'）各處的邊緣和狹窄角落。';
 const pads=input.match(/^carefully place \(?(\d{1,2})\)? to \(?(\d{1,2})\)? standard fab wipers underneath (?:the )?(Degas Heater Assembly) to capture any excess moisture$/iu);
 if(pads&&+pads[1]>0&&+pads[1]<=+pads[2]){
  const count=pads[1]===pads[2]?pads[1]:pads[1]+'～'+pads[2];
  return '小心將 '+count+' 片晶圓廠常用的無塵擦拭布墊在除氣加熱器總成（'+pads[3]+'）下方，吸收多餘水分。';
 }
 const onlyUpper=input.match(/^concentrate on scrubbing only the top portion of chamber walls \(the areas above (?:the )?heater\)$/iu);
 if(onlyUpper)return '只刷洗腔室內壁位於加熱器上方的部分。';
 const wipeScrubWipe=input.match(/^when cleaning of (?:the )?(Degas Heater) is complete, move on to scrubbing the upper region of (?:the )?(Degas Chamber) walls using the same technique described above; wipe\s*[-–—]\s*scrub\s*[-–—]\s*wipe$/iu);
 if(wipeScrubWipe)return '清潔完除氣加熱器（'+wipeScrubWipe[1]+'）後，照前面的順序「先擦拭、再刷洗、最後再擦拭」，清潔除氣腔室（'+wipeScrubWipe[2]+'）內壁上方。';
 if(/^the completion of this step may take some extra time, as these grooves probably have not been effectively cleaned during previous PM['’]s$/iu.test(input))
  return '這一步可能會多花一點時間，因為先前保養時，這些溝槽可能沒清乾淨。';
 const finalWipe=input.match(/^to complete an effective final wipe procedure of PM on the 3rd generation (Degas Heater Assembly), fold (?:the )?([A-Z]{1,5}\d[A-Z0-9-]*) (UltraSOLV[®™]? Foam Wiper) into quarters, lightly dampen with (IPA) and pull across entire surface of (Degas Heater Assembly)$/iu);
 if(finalWipe&&same(finalWipe[1],finalWipe[5])){
  const fluid=cleaningLiquid(finalWipe[4]);
  if(fluid)return '第 3 代除氣加熱器總成（'+finalWipe[1]+'）做最後一道擦拭時，將 '+finalWipe[2]+' 無塵泡棉擦拭片（'+finalWipe[3]+'）對摺兩次，稍微沾濕'+fluid+'，再拉動擦拭片，把總成的整個表面擦過一遍。';
 }
 const preparation=renderConsumablePreparation(input);
 if(preparation)return preparation;
 let rinse=input.match(/^rinse out (?:the )?(.+?) with (DI water|IPA|UPW) and wipe (?:the )?entire (.+?) in preparation for (?:the )?inspection(?: step)?$/iu);
 if(rinse){
  const tool=cleaningTool(rinse[1]),fluid=cleaningLiquid(rinse[2]),part=cleaningPart(rinse[3]);
  if(tool&&fluid&&part&&/sponge$/iu.test(rinse[1])){
   const noun=/^chamber$/iu.test(rinse[3])?'腔室':part;
   return '先用'+fluid+'把'+(/^[A-Z0-9]/u.test(tool)?' ':'')+tool+'沖乾淨，再把整個'+noun+'擦一遍，準備檢查。';
  }
 }
 let m=input.match(/^after vacuuming (?:the )?(.+?), perform a complete wipe of the chamber using additional (DI water|IPA|UPW) saturated (.+)$/iu);
 if(m){
  const part=cleaningPart(m[1]),fluid=cleaningLiquid(m[2]),tool=cleaningTool(m[3]);
  if(part&&/chamber$/iu.test(m[1])&&fluid&&tool)return part+'吸塵完成後，再取以'+fluid+'浸透的'+tool+'，將整個腔室擦拭一遍。';
  return null;
 }
 m=input.match(/^when (?:the )?entire (.+?) has been scrubbed, saturate (a single )?(.+?) with (DI water|IPA|UPW) and wipe (?:throughout )?(?:the )?entire (.+)$/iu);
 if(m){
  const part=cleaningPart(m[1]),tool=cleaningTool(m[3]),fluid=cleaningLiquid(m[4]);
  if(part&&/chamber$/iu.test(m[1])&&tool&&fluid&&same(m[1],m[5]))
   return part+'整個刷洗完畢後，用'+fluid+'浸透'+(m[2]?'一片':'')+tool+'，將'+part+'擦拭一遍。';
  return null;
 }
 m=input.match(/^when (?:the )?scrub of (?:the )?(.+?) is complete, saturate (?:the )?(.+?) with (DI water|IPA|UPW) and perform a complete (.+?) wipe down$/iu);
 if(m){
  const part=cleaningPart(/^lift ring$/iu.test(m[1])?'Lift Ring':m[1]),tool=cleaningTool(m[2]),fluid=cleaningLiquid(m[3]);
  if(part&&tool&&fluid&&same(m[1],m[4]))
   return part+'刷洗完畢後，用'+fluid+'浸透'+(/^[A-Z0-9]/u.test(tool)?' ':'')+tool+'，將'+part+'完整擦拭一遍。';
  return null;
 }
 m=input.match(/^once scrubbing all the process buildup throughout (?:the )?(.+?) is complete, saturate (?:the )?(.+?) with (DI water|IPA|UPW) and perform a complete chamber wipe down$/iu);
 if(m){
  const part=cleaningPart(m[1]),tool=cleaningTool(m[2]),fluid=cleaningLiquid(m[3]);
  if(part&&/chamber$/iu.test(m[1])&&tool&&fluid)
   return part+'各處的製程沉積物刷除後，以'+fluid+'浸透'+tool+'，將整個腔室擦拭一遍。';
  return null;
 }
 m=input.match(/^use (.+?) to clean the ([a-z]+|\d+) lift ring inserts along (?:the )?edge of (?:the )?(.+)$/iu);
 if(m){
  const tool=cleaningTool(m[1]),part=cleaningPart(m[3]);
  const qty=numberWords[m[2].toLowerCase()]??(/^\d+$/u.test(m[2])?m[2]:null);
  if(tool&&part&&/heater assembly$/iu.test(m[3])&&qty)return '用'+tool+'清潔'+part+'邊緣的'+qty+'個升降環嵌件。';
  return null;
 }
 m=input.match(/^(?:ensure to )?(?:wring|ring) as much moisture as possible out of (?:the )?sponge before continuing to wipe (?:the )?(.+)$/iu);
 if(m){
  const part=cleaningPart(m[1]);
  if(part&&/heater$/iu.test(m[1]))return '繼續擦拭'+part+'前，務必將海綿擰乾，盡量去除水分。';
  return null;
 }
 m=input.match(/^(?:prior to|before) placing the clean lift ring back into (?:the )?(.+?), vacuum out (?:the )?(.+?) using a certified fab vacuum$/iu);
 if(m){
  const part=cleaningPart(m[1]);
  if(part&&same(m[1],m[2])&&/chamber$/iu.test(m[1]))return '將清潔後的升降環（Lift Ring）裝回'+part+'前，先用經晶圓廠認證的吸塵設備清理腔室。';
  return null;
 }
 return null;
}

// Cleaning setup and its figure are different roles. A model-free reading
// requires a complete clause or a contiguous, fully recognized row sequence;
// never borrow the quantity, liquid or tools from another panel or procedure.
const abrasiveBathHead=String.raw`(?:(Step\s+\d+)\s*:\s*)?place\s+([A-Z]{2,6}\d[A-Z0-9-]{0,16})\s+(UltraSOLV[®™]?)\s+Sponge(?:\s*,\s*|\s+and\s+)(?:(UltraSOLV[®™]?)\s+)?(\d{2,4}\s+Grit)\s+Diamond\s+(ScrubPAD[®™]?)\s+in`;
const abrasiveBathTail=String.raw`(?:a\s+|the\s+)?container\s+with\s+(?:(approximately|about)\s+)?(\d+(?:\.\d+)?\s+(?:liters?|litres?|mL|L))\s+of\s+(DI Water)\s*\(\s*see\s+fig(?:ure)?\.?\s+(\d{1,3}[a-z]?)\s*\)\.?`;
const abrasiveBathCaptionLead=String.raw`fig(?:ure)?\.?\s+(\d{1,3}[a-z]?)\s*:\s*(\d{2,4}\s+Grit)\s+Diamond`;
const abrasiveBathCaptionMid=String.raw`(ScrubPAD[®™]?)\s*,\s*Sponge\s*(?:&|and)\s*(\d+(?:\.\d+)?\s+(?:liters?|litres?|mL|L))`;
const abrasiveBathCaptionTail=String.raw`(DI Water)\.?`;
const anchored=x=>new RegExp('^'+x+'$','iu');
const bathHead=anchored(abrasiveBathHead),bathTail=anchored(abrasiveBathTail),bath=anchored(abrasiveBathHead+String.raw`\s+`+abrasiveBathTail);
const captionLead=anchored(abrasiveBathCaptionLead),captionMid=anchored(abrasiveBathCaptionMid),captionTail=anchored(abrasiveBathCaptionTail);
const bathCaption=anchored([abrasiveBathCaptionLead,abrasiveBathCaptionMid,abrasiveBathCaptionTail].join(String.raw`\s+`));
const bathLine=x=>typeof x==='string'?x.trim().replace(/\s+/gu,' '):'';
function bathActionStart([step,sku,sponge,printedQualifier,grit,pad]){
 return (step?'步驟 '+step.match(/\d+/u)[0]+'：':'')+'把 '+sku+' '+sponge+' 無塵清潔海綿與 '+
  (printedQualifier?printedQualifier+' ':'')+grit+' 鑽石研磨墊（'+pad+'）放入';
}
function bathActionEnd([approx,amount,water,figure]){
 return '裝有'+(approx?'約 ':' ')+amount+' 去離子水（'+water+'）的容器（見圖 '+figure+'）。';
}
const captionStart=([figure,grit])=>'圖 '+figure+'：'+grit+' 鑽石';
const captionMiddle=([pad,amount])=>'研磨墊（'+pad+'）、海綿及 '+amount+' ';
const captionEnd=([water])=>'去離子水（'+water+'）';

export function readVerifiedAbrasivePreparation(source,pageLines){
 const t=bathLine(source);
 if(/^clean\s+(?:the\s+)?chamber\s+back\s+to\s+bare\s+metal[.]?$/iu.test(t))
  return {text:'把 Chamber 清潔到露出金屬本色。',caution:true};
 const whole=t.match(bath);
 if(whole)return {text:bathActionStart(whole.slice(1,7))+bathActionEnd(whole.slice(7)),caution:true};
 const fullCaption=t.match(bathCaption);
 if(fullCaption)return {text:captionStart(fullCaption.slice(1,3))+captionMiddle(fullCaption.slice(3,5))+captionEnd(fullCaption.slice(5)),caution:false};
 if(!Array.isArray(pageLines)||pageLines.length>180||
    !(bathHead.test(t)||bathTail.test(t)||captionLead.test(t)||captionMid.test(t)||captionTail.test(t)))return null;
 const rows=pageLines.map(bathLine);
 const matches=[];
 for(let i=0;i<rows.length;i++){
  const [a,b,c]=rows.slice(i,i+3);
  if(t!==a&&t!==b&&t!==c)continue;
  let x=a?.match(bathHead),y=b?.match(bathTail);
  if(x&&y&&(t===a||t===b))matches.push({text:t===a?bathActionStart(x.slice(1)):bathActionEnd(y.slice(1)),caution:true});
  x=a?.match(captionLead);y=b?.match(captionMid);const z=c?.match(captionTail);
  if(x&&y&&z)matches.push({text:t===a?captionStart(x.slice(1)):t===b?captionMiddle(y.slice(1)):captionEnd(z.slice(1)),caution:false});
 }
 return matches.length===1?matches[0]:null;
}

// Complete final-wiping combination. Every printed SKU and material role,
// both swab models, and the referenced document title remain literal.
export function readFinalWipingCombination(source){
 if(typeof source!=='string'||source.length>650)return null;
 const parts=source.trim().replace(/\s+/gu,' ').split(/\.\s+/u);
 if(parts.length!==2||!parts[1].endsWith('.'))return null;
 const m=parts[0].match(/^(?:for final wiping|for the final wipe), a combination of (HT\s*\d{3,6}[A-Z]?) (MiraWIPES?[®™]?) wiper, (HT\s*\d{3,6}[A-Z]?) (UltraSOLV[®™]?) wiper, (HT\s*\d{3,6}[A-Z]?) and (HT\s*\d{3,6}[A-Z]?) (UltraSOLV[®™]?) swabs should be used$/iu);
 const ref=parts[1].match(/^please (?:be sure to|ensure you) follow the usage procedures as outlined in the (\d{3,6}) [“"](How to)[”"] document\.$/iu);
 if(!m||!ref||m[4]!==m[7]||new Set([m[1],m[3],m[5],m[6]]).size!==4)return null;
 return '最後一道擦拭應搭配使用 '+m[1]+' '+m[2]+' 高纖無塵布、'+m[3]+' '+m[4]+' 擦拭布，以及 '+m[5]+' 和 '+m[6]+' '+m[7]+' 清潔拭子。請務必依照 '+ref[1]+'「'+ref[2]+'（操作方法）」文件所列的使用程序。';
}

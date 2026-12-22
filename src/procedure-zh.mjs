import {readAbrasiveResidueProcedure} from './abrasive-residue-procedure.mjs';
import {publicReviewedPdf} from './public-reviewed-identification.mjs';
import {readVerifiedCleaningClause} from './verified-maintenance-phrases.mjs';
import {renderCleaningProcedure} from './cleaning-context.mjs';
import {renderMaintenancePattern} from './maintenance-patterns.mjs';
import {readSupplyLabel} from './supply-labels.mjs';
// Only rewrite recognized clauses. Unknown verbs or qualifications go to the draft translator.
const entities={
 'shield':'遮罩','ceramic insulator':'陶瓷絕緣件','cover':'外蓋','indicator':'指示燈',
 'alarm':'警報','chamber':'腔室','o-ring':'O 型環','wafer':'晶圓','reticle':'光罩',
 'interlock':'連鎖保護','valve':'閥','connector':'接頭',
};
const verbs={check:'確認',verify:'確認',inspect:'檢查',remove:'拆下',load:'裝載',unload:'卸載',install:'安裝',clean:'清潔'};
const states={'turns off':'熄滅','remains active':'仍未解除','is closed':'已關閉','is confirmed':'已確認'};
const gerunds={installing:'安裝',cleaning:'清潔',removing:'拆下',loading:'裝載',unloading:'卸載'};
const conditionalActions={'stop the operation':'停止操作','do not resume operation':'不可恢復操作'};
const keyGloss={
 'man load':'手動裝載','focus':'對焦','level':'整平','start':'開始','cancel':'取消',
 'stop':'停止','recipe edit':'編輯配方','scan':'掃描','load wafer':'裝載晶圓',
};
const figurePanel={'analysis window':'分析視窗','xy toolbar':'XY 工具列','xy window':'XY 視窗','scan window':'掃描視窗','recipe editor':'配方編輯器'};
const display=x=>{const a=entities[x.toLowerCase()];return a?a+'（'+x+'）':null;};
const word=(m,x)=>m[x.toLowerCase()]??null;
const join=(v,n)=>v+(/^[A-Z0-9]/u.test(n)?' ':'')+n;
const rainbowPrintedStopEdition=publicReviewedPdf.find(r=>r.id==='mit-lam-rainbow');
export function cassetteFeedProcedureContext(sections,identity){
 // Independent nearby text must establish processing mode and the origin;
 // a filename, control label or isolated sentence is not context evidence.
 const text=sections.slice(0,3).flatMap(s=>s.units.slice(0,100)).map(u=>u.text)
    .join(' ').normalize('NFKC').replace(/\s+/gu,' ');
 const transfer=/\bsingle[- ]wafer processor\b/iu.test(text)
    && /\bautomatic mode\b.{0,140}\bcassette[- ]to[- ]cassette (?:wafer )?transfer\b/iu.test(text)
    && /\b(?:picks?|takes?|removes?|withdraws?)\b.{0,42}\bwafer\b.{0,30}\bfrom (?:the )?(?:load|input) cassette\b/iu.test(text);
 if(!transfer)return null;
 const currentFeedButton=/\bpress (?:the )?STOP (?:push )?button after (?:the )?first wafer (?:is starting to load|begins loading|starts loading)\b/iu.test(text);
 const accepted=identity?.id===rainbowPrintedStopEdition?.id&&identity?.key===rainbowPrintedStopEdition?.key;
 return {transfer:true,corroboratedPrintTransposition:Boolean(currentFeedButton&&accepted)};
}
const feedStopFrame=/^the (STOP|FEED HOLD) command only prevents? (other|additional) wafers from (?:the )?(load|input) cassette (from|form) (going through|entering) (?:the )?(system|tool) for processing[.]?$/iu;
export const isCassetteFeedLimitStatement=source=>feedStopFrame.test(source.trim().replace(/\s+/gu,' '));
export function readCassetteFeedLimit(source,context){
 const m=source.trim().replace(/\s+/gu,' ').match(feedStopFrame);
 if(!m)return null;
 const printed=m[4].toLowerCase()==='form';
 if(context?.transfer!==true||printed&&!context.corroboratedPrintTransposition)
   return {text:source,caution:true,review:true,untranslated:true,issue:'unverified-cassette-feed-context'};
 const part=m[2].toLowerCase()==='other'?'其他':'後續',target=m[6].toLowerCase()==='tool'?'設備':'系統';
 return {text:m[1].toUpperCase()+' 指令只會阻止'+part+'晶圓從進料晶圓匣送入'+target+'處理。',
    caution:true,review:printed,verifiedProcedure:true,...(printed?{issue:'corroborated-printed-form-for-from'}:{})};
}
// These operation roles are not interchangeable: blanket wiping, rewetting
// the sponge, wiping a measured area, and scrubbing existing residue.
function dampBufferLidProcedure(input){
 const sponge=brand=>brand+' 無塵清潔海綿',lid='緩衝區上蓋';
 const beforeDry=input.match(/^before (?:the )?area being scrubbed dries out, take (?:the )?dampened (UltraSOLV[®™]?) sponge and wipe off deposition from (?:the )?buffer lid$/iu);
 if(beforeDry)return '在刷洗區域變乾前，用沾濕的 '+sponge(beforeDry[1])+'擦掉'+lid+'的沉積物。';
 let m=input.match(/^using (?:the|a) dampened (UltraSOLV[®™]?) sponge,? wipe down all areas throughout (?:the )?buffer lid$/iu);
 if(m)return '用沾濕的 '+sponge(m[1])+'擦拭'+lid+'的所有區域。';
 m=input.match(/^continue to re-soak and dampen the (UltraSOLV[®™]?) sponge as (?:necessary|needed)$/iu);
 if(m)return '視需要再次浸泡並沾濕 '+sponge(m[1])+'。';
 m=input.match(/^with a dampened (UltraSOLV[®™]?) sponge,? wipe a ([1-9][0-9]?(?:”|″|")) to ([1-9][0-9]?(?:”|″|")) scrubbing area on the buffer lid$/iu);
 if(m&&m[2].slice(-1)===m[3].slice(-1)&&parseInt(m[2],10)<=parseInt(m[3],10))
   return '用沾濕的 '+m[1].replace(/®$/u,'')+' 無塵海綿擦拭'+lid+' '+m[2]+' 到 '+m[3]+' 刷洗區。';
 m=input.match(/^using (?:the|a) dampened ([1-9][0-9]{1,3} Grit) (Diamond ScrubPAD[®™]?), scrub deposition from (?:the )?moistened area on (?:the )?buffer lid [(]See Fig[.]? ([1-9][0-9]{0,2}[a-z]?)[)]$/iu);
 if(m)return '用沾濕的 '+m[1]+' 鑽石研磨墊（'+m[2]+'）刷除'+lid+'已沾濕區域的沉積物（見圖 '+m[3]+'）。';
 return null;
}
export function readProcedureZh(text) {
 const verified=readVerifiedCleaningClause(text)??readAbrasiveResidueProcedure(text);
 if(verified)return verified;
 const input=text.trim().replace(/\s+/gu,' ').replace(/[.!]$/u,'');
 const dampened=dampBufferLidProcedure(input);
 if(dampened)return dampened;
 // "Recipe" in exact controller/menu clauses is a machine program, not a food recipe.
 const [,step,clause]=input.match(/^(?:(\d{1,2}(?:\.\d{1,2}){1,5})\s+)?(.+)$/u)??[];
 if(clause){
   const prefix=step?step+' ':'';
   if(/^adjust recipe parameters as needed$/iu.test(clause))return prefix+'視需要調整配方參數。';
   if(/^create a new recipe$/iu.test(clause))return prefix+'建立新配方。';
   const menu=clause.match(/^go to the (Recipe) menu$/iu);
   if(menu)return prefix+'開啟 '+menu[1]+'（配方）選單。';
   const save=clause.match(/^select (Save As) to save your new recipe$/iu);
   if(save)return prefix+'選擇 '+save[1]+'（另存新檔），儲存剛建立的配方。';
   const open=clause.match(/^click (?:on )?the (Open) button or go to the (Recipe) menu to open an existing recipe(?:\.\s+see fig(?:ure)?\.?\s+(\d{1,3}[a-z]?))?$/iu);
   if(open)return prefix+'按 '+open[1]+'（開啟）按鈕，或從 '+open[2]+'（配方）選單開啟現有配方。'+(open[3]?'見圖 '+open[3]+'。':'');
 }
 // Prefer exact, complete restrictions over model guesses about the stage or stylus.
 const onlyFlat=/^only flat wafers and flat glass are allowed$/iu;
 const noHolders=/^you may not use dishes or other holders on the stage$/iu;
 const raisedRisk=/^other samples with raised points may damage the stylus$/iu;
 const restriction=part=>{
   if(onlyFlat.test(part))return '僅可使用平整的晶圓或平板玻璃。';
   if(noHolders.test(part))return '不可在樣品載台（Stage）上使用皿盤或其他樣品固定座。';
   if(raisedRisk.test(part))return '表面有凸起的其他樣品可能損壞觸針（Stylus）。';
   return null;
 };
 if(clause){
   const notice=clause.match(/^((?:NOTE:\s*){1,2})(.+)$/iu);
   const blocks=(notice?.[2]??clause).split(/\.\s+(?=[A-Z])/u);
   const matched=blocks.map(restriction);
   if(matched.every(Boolean))return (step?step+' ':'')+(notice?'注意：':'')+matched.join('');
   // Use the original UI strings and accept only a fully identified scan plot
   // or pair of step-height landmarks; generic Level/Meas words do not qualify.
   const level=clause.match(/^use (Level) to level the scan plot using two areas of equal height$/iu);
   if(level)return (step?step+' ':'')+'用 '+level[1]+'（整平），以兩塊等高區域為基準把掃描曲線調平。';
   const measure=clause.match(/^place the two (Meas) markers at the top and bottom of the step to measure step height$/iu);
   if(measure)return (step?step+' ':'')+'把兩個 '+measure[1]+'（量測）標記分別對準台階頂部和底部，量出階差高度。';
   const zoom=clause.match(/^use the (ZOOM IN) or (ZOOM OUT) buttons to view an image more clearly$/iu);
   if(zoom)return (step?step+' ':'')+'可按 '+zoom[1]+'（放大）或 '+zoom[2]+'（縮小），讓影像看得更清楚。';
 }
 if(clause){
   const navigation=clause.match(/^make sure that the computer is on the (Main Menu),\s*if not select (0 Exit)\.\s*do not exit from the (Main Menu)$/iu);
   if(navigation)return (step?step+' ':'')+'確認電腦目前顯示 '+navigation[1]+'（主選單）。若不在主選單，請選擇 '+navigation[2]+'。不要從主選單離開。';
   const supply=clause.match(/^in the service chase behind the tool,\s*make sure the ASML (N2|N₂) is on and the ASML vacuum pump is on$/iu);
   if(supply)return (step?step+' ':'')+'在機台後方的維修通道內，確認 ASML 的氮氣（'+supply[1]+'）供應已開啟，真空泵也在運轉。';
 }
 if(clause){
   const masking=clause.match(/^mask\s+(?:the\s+)?(areas|surfaces)\s+that\s+(?:are not to|will not(?: to)?)\s+be\s+(coated|painted)(,\s*such as\s*:)?$/iu);
   if(masking)return (step?step+' ':'')+'請遮蔽不需'+(/^painted$/iu.test(masking[2])?'上漆':'塗佈')+'的'+(/^surfaces$/iu.test(masking[1])?'表面':'區域')+(masking[3]?'，例如：':'。');
   const heading=clause.match(/^masking procedures(?: to follow)? prior to applying ([A-Z][A-Z\d-]{1,35}[®™℠](?:\s+[A-Z\d][A-Z\d-]{0,12})?):$/iu);
   if(heading)return (step?step+' ':'')+'使用 '+heading[1]+' 前的遮蔽步驟：';
 }
 const rinseOrWipe=input.match(/^(?:(\d{1,3}[.)]{1,2})\s+)?rinse the area with water or take a water[- ]soaked rag and wipe up the area until it is clean$/iu);
 if(rinseOrWipe)return (rinseOrWipe[1]?rinseOrWipe[1]+' ':'')+'用水沖洗該處，或用浸過水的抹布把該處擦乾淨。';
 const waitBar=input.match(/^(?:(\d{1,2}(?:\.\d{1,2}){1,5})\s+)?wait\s+(?:(about|at least)\s+)?(\d{1,3}(?:\.\d+)?)\s+(seconds?|minutes?)\s+for\s+the\s+(yellow|red|green|blue)\s+bar\s+at\s+the\s+(bottom|top)\s+of\s+the\s+screen\s+to\s+disappear$/iu);
 if(waitBar){
   const [,id,estimate,value,unit,color,direction]=waitBar,qualifier=estimate?.toLowerCase();
   const palette={yellow:'黃',red:'紅',green:'綠',blue:'藍'};
   return (id?id+' ':'')+(qualifier==='at least'?'至少等':'等'+(qualifier==='about'?'約':''))+' '+value+(/^second/iu.test(unit)?' 秒':' 分鐘')+'，直到畫面'+(direction.toLowerCase()==='top'?'上':'下')+'方的'+palette[color.toLowerCase()]+'色進度條消失。';
 }
 const removeSample=input.match(/^(?:(\d{1,2}(?:\.\d{1,2}){1,5})\s+)?do not remove the sample without first moving the chuck out by selecting (MAN LOAD)$/iu);
 if(removeSample)return (removeSample[1]?removeSample[1]+' ':'')+'必須先選擇 '+removeSample[2]+'（手動裝載），等夾盤（Chuck）移出後，才能取下樣品。';
 const centerSample=input.match(/^(?:(\d{1,2}(?:\.\d{1,2}){1,5})\s+)?place\s+(?:the\s+)?sample\s+in\s+the\s+(?:middle|center)\s+of\s+the\s+chuck(?:\.\s+see\s+fig(?:ure)?\.?\s+(\d{1,3}[a-z]?)(?:,\s*(sample loading))?)?$/iu);
 if(centerSample)return (centerSample[1]?centerSample[1]+' ':'')+'將樣品放在夾盤（Chuck）中央。'+(centerSample[2]?'見圖 '+centerSample[2]+(centerSample[3]?'（樣品裝載）':'')+'。':'');
 const repeatByNumber=input.match(/^(?:(\d{1,3}[.)])\s+)?repeat steps?\s+(\d{1,3}(?:\s*,\s*\d{1,3}){0,8}\s*,?\s+(?:and|&)\s+\d{1,3})\s+(?:until|till) you are done$/iu);
 if(repeatByNumber){
   const order=repeatByNumber[2].match(/\d+/gu);
   return (repeatByNumber[1]?repeatByNumber[1]+' ':'')+'依序重複步驟 '+order.join('、')+'，直到完成。';
 }
 const moreDeposition=input.match(/^([a-z][:.])?\s*if you have more depositions,?\s+run the (?:the )?one from step (\d{1,3})$/iu);
 if(moreDeposition)return (moreDeposition[1]?moreDeposition[1]+' ':'')+'如果還有下一次鍍膜，執行步驟 '+moreDeposition[2]+' 所用的程序。';
 const pattern=renderMaintenancePattern(input)??renderCleaningProcedure(input);
 if(pattern)return pattern;
 const versions=input.match(/^for an accurate explanation,\s*this procedure refers to both (\d+)(?:st|nd|rd|th)\s*(?:&|and)\s*(\d+)(?:st|nd|rd|th) generation (Degas Heater Assembl(?:y(?:s)?|ies))$/iu);
 if(versions&&versions[1]!==versions[2]){
   return '為了說明清楚，本程序同時涵蓋第 '+versions[1]+' 代與第 '+versions[2]+' 代的除氣加熱器總成（'+versions[3]+'）。';
 }
 const setup=input.match(/^using proper procedures and safety guidelines,? prepare (?:the )?(AMAT|Applied Materials) (Endura[®™]?) (Degas Chamber|Preclean Chamber) for (wet clean(?:ing)?|dry clean(?:ing)?)$/iu);
 if(setup){
   const [,maker,model,part,method]=setup;
   return '依正確程序與安全規範，做好應用材料（'+maker+'）'+model+' '+(/^degas/iu.test(part)?'除氣腔室':'預清洗腔室')+'（'+part+'）'+(/^wet/iu.test(method)?'濕式':'乾式')+'清潔前的準備。';
 }
 const stage=input.match(/^(?:properly )?(?:stage|place) ([A-Z]{2,5}\d[A-Z0-9-]*)\s+(CushionPAD[®™]?) on (?:a |the )?flat workstation and place (?:the )?(lift ring|shield|cover) on top of (?:the )?(CushionPAD[®™]?)$/iu);
 if(stage&&stage[2].toLowerCase().replace(/[®™]/gu,'')===stage[4].toLowerCase().replace(/[®™]/gu,'')){
   const tool=readSupplyLabel(stage[2]),part=entities[stage[3].toLowerCase()]??(stage[3].toLowerCase()==='lift ring'?'升降環':null);
   if(tool&&part)return '在平整的工作台上放好 '+stage[1]+' '+tool+'，再將'+part+'放在防護墊上。';
 }
 // Scope “unload” to residue only when the sentence describes rinsing a
 // cleaning sponge and scrubbing with a named abrasive; never override cargo.
 const repeatScrub=input.match(/^repeat steps? (\d+)\s*[-–—]\s*(\d+),\s*scrubbing the remaining areas of (?:the )?(Degas Heater|heater|chamber),\s*ensuring to rinse (?:the )?(UltraSOLV[®™]? Sponge) and unload (?:the )?((?:\d+ Grit )?Diamond Scrub(?:PAD|BELT)[®™]?) as necessary$/iu);
 if(repeatScrub){
   const [,from,to,where,sponge,abrasive]=repeatScrub;
   const part={'degas heater':'除氣加熱器',heater:'加熱器',chamber:'腔室'}[where.toLowerCase()];
   const sp=readSupplyLabel(sponge),ab=readSupplyLabel(abrasive);
   if(+from<=+to&&sp&&ab){
     const currentTarget=part+'（'+where+'）剩下的部位';
     const start='重複步驟 '+from+'～'+to+'，';
     // The verified Degas 7–13 sequence names this pad as the tool on
     // the heater in step 9 and cleaning the pad itself as step 12.
     if(from==='7'&&to==='13'&&/^Degas Heater$/iu.test(where)&&/^360 Grit Diamond ScrubPAD[®™]?$/iu.test(abrasive))
       return start+'用 '+ab+'刷洗'+currentTarget+'。視需要沖洗'+sp+'，也把研磨墊沾到的沉積物清掉。';
     return start+'刷洗'+currentTarget+'。視需要沖洗'+sp+'，並清掉沾在'+ab+'上的沉積物。';
   }
 }
 const waferMotion=input.match(/^(load|unload) the (wafer|cassette|reticle|FOUP)$/iu);
 if(waferMotion){
   const what={wafer:'晶圓',cassette:'晶圓盒',reticle:'光罩',foup:'前開式晶圓傳送盒'}[waferMotion[2].toLowerCase()];
   return (waferMotion[1].toLowerCase()==='load'?'裝載':'卸載')+what+'（'+waferMotion[2]+'）。';
 }
 const applicator=input.match(/^apply\s+(?:(?:the|some)\s+)?(cleaner|cleaning solution|IPA|DI water|solvent)\s+(?:to|onto)\s+(?:(?:the|a)\s+)?(cloth|wiper|swab|pad|sponge)$/iu);
 if(applicator){
   const fluid={'cleaner':'清潔劑','cleaning solution':'清洗液',ipa:'異丙醇（IPA）','di water':'去離子水（DI Water）',solvent:'溶劑'}[applicator[1].toLowerCase()];
   const target={cloth:'擦拭布',wiper:'擦拭布',swab:'清潔棉棒',pad:'清潔墊',sponge:'海綿'}[applicator[2].toLowerCase()];
   return '將'+fluid+'塗在'+target+'上。';
 }
 const opticalKey=input.match(/^(?:(\d{1,2}(?:\.\d{1,2}){1,4})\s+)?(?:prior to|before) loading (?:your |the )?mask,\s*(?:verify|confirm)\s+(CH\d+)\s+is green on the\s+(CIC)\s+controller$/iu);
 if(opticalKey)return (opticalKey[1]?opticalKey[1]+' ':'')+'裝載光罩（mask）前，確認 '+opticalKey[3]+' 控制器上的 '+opticalKey[2]+' 亮綠燈。';
 const barrier=input.match(/^do not allow\s+(?:the\s+)?(DI water|IPA|UPW)\s+to (?:run|flow)\s+(below|under(?:neath)?|into|inside)\s+(?:the\s+)?(heater|chamber|lift ring)$/iu);
 if(barrier){
   const fluid={'di water':'去離子水（DI Water）',ipa:'異丙醇（IPA）',upw:'超純水（UPW）'}[barrier[1].toLowerCase()];
   const part={heater:'加熱器',chamber:'腔室','lift ring':'升降環'}[barrier[3].toLowerCase()];
   const inside=/^in/iu.test(barrier[2]);
   return '不可讓'+fluid+(inside?'流入':'流到')+part+(inside?'內':'下方')+'。';
 }
 const keyStep=input.match(/^(?:(\d{1,3}(?:\.\d{1,3}){1,5})\s+)?(press|click|select)\s+(?:the\s+)?([A-Za-z][A-Za-z0-9 ]{0,40}?)(\s+button)?(?:\.\s+(?:see|refer to)\s+fig(?:ure)?\.?\s+(\d{1,3}[a-z]?)(?:\s*,\s*([A-Za-z ]{1,25}))?)?$/iu);
 if(keyStep){
   const [,id,verb,rawKey,button,figure,name]=keyStep;
   const gloss=keyGloss[rawKey.toLowerCase()], panel=name&&figurePanel[name.toLowerCase()];
   if(gloss&&(!name||panel))
     return (id?id+' ':'')+(verb.toLowerCase()==='press'?'按下 ':'點選 ')+rawKey+'（'+gloss+'）'+(button?'按鈕':'')+'。'+(figure?'見圖 '+figure+(panel?'（'+panel+'）':'')+'。':'');
 }
 const service=input.match(/^using proper procedures and safety guidelines remove (degas heater lift ring|ceramic insulator|shield) from (?:the )?(heater assembly|chamber)$/iu);
 if(service){
   const component={
     'degas heater lift ring':'除氣加熱器（Degas Heater）的升降環（Lift Ring）',
     'ceramic insulator':'陶瓷絕緣件（Ceramic Insulator）',
     shield:'遮罩（Shield）',
   }[service[1].toLowerCase()];
   const location={'heater assembly':'加熱器總成（Heater Assembly）',chamber:'腔室（Chamber）'}[service[2].toLowerCase()];
   return '依正確程序及安全規範，從'+location+'拆下'+component+'。';
 }
 let r=input.match(/^(before|after)\s+(\w+)\s+the\s+([a-z-]+(?:\s+[a-z-]+){0,2}),\s+(\w+)\s+the\s+([a-z-]+(?:\s+[a-z-]+){0,2})$/iu);
 if(r){
   const [v,a,w,b]=[word(gerunds,r[2]),display(r[3]),word(verbs,r[4]),display(r[5])];
   if(v&&a&&w&&b)return join(v,a)+(r[1].toLowerCase()==='before'?'前，先':'後，')+join(w,b)+'。';
 }
 r=input.match(/^do not\s+(\w+)\s+the\s+([a-z-]+(?:\s+[a-z-]+){0,2})\s+until the\s+([a-z-]+(?:\s+[a-z-]+){0,2})\s+(turns off|is closed|is confirmed)$/iu);
 if(r){
   const [a,b,c,d]=[word(verbs,r[1]),display(r[2]),display(r[3]),word(states,r[4])];
   if(a&&b&&c&&d)return c+d.replace(/^已/u,'')+'前，不可'+join(a,b)+'。';
 }
 r=input.match(/^(do not\s+)?(\w+)\s+the\s+([a-z-]+(?:\s+[a-z-]+){0,2})\s+(unless|only after)\s+the\s+([a-z-]+(?:\s+[a-z-]+){0,2})\s+(turns off|is closed|is confirmed)$/iu);
 if(r&&Boolean(r[1])===(r[4].toLowerCase()==='unless')){
   const [v,a,b,st]=[word(verbs,r[2]),display(r[3]),display(r[5]),word(states,r[6])];
   if(v&&a&&b&&st){
     if(r[1])return b+'未'+st.replace(/^已/u,'')+'前，不可'+join(v,a)+'。';
     return '等'+b+st.replace(/^已/u,'')+'後，才能'+join(v,a)+'。';
   }
 }
 r=input.match(/^if the\s+([a-z-]+(?:\s+[a-z-]+){0,2})\s+(remains active|turns off|is closed),\s+(.+)$/iu);
 if(r){
   const [a,b,c]=[display(r[1]),word(states,r[2]),word(conditionalActions,r[3])];
   if(a&&b&&c)return '如果'+a+b+'，'+c+'。';
 }
 return null;
}

// A complete two-clause procedure with explicit process/part/operation.
// This is not a partial keyword substitution: modifiers, restrictions and
// unknown arguments go through the ordinary whole-sentence path.
export function readWaferTransferAfter(source){
 const match=source.trim().match(/^(?:(\d{1,3}[.)])\s+)?(.+?)[.]?$/u);
 if(!match)return null;
 const prefix=match[1]?match[1]+' ':'',body=match[2].replace(/\s+/gu,' ');
 const complete=body.match(/^(?:when|once) (?:the )?(deposition|etch|etching|coating) (?:is (?:done|complete|completed)|(?:has )?finished),? (?:move|transfer) (?:the )?(wafers?) back (?:into|to|in) (?:the )?(load lock|cassette|wafer tray)$/iu);
 const location={'load lock':'真空裝載室',cassette:'晶圓盒','wafer tray':'晶圓承盤'};
 if(complete){
  const [,process,object,destination]=complete.map(x=>x.toLowerCase());
  const stages={deposition:'薄膜沉積',etch:'蝕刻',etching:'蝕刻',coating:'塗佈'};
  const wafers=object==='wafers'?'這些晶圓':'晶圓';
  return prefix+stages[process]+'完成後，將'+wafers+'移回'+location[destination]+'。';
 }
 const returned=body.match(/^(?:when|once) (?:the )?wafers (?:are back in|have returned to) (?:the )?(wafer tray|cassette),? (open|close) (?:the )?vacuum valve to (?:the )?load lock$/iu);
 if(returned){
  const [,dest,action]=returned.map(x=>x.toLowerCase());
  return prefix+'晶圓回到'+location[dest]+'後，再'+(action==='open'?'開啟':'關閉')+'真空裝載室的真空閥。';
 }
 return null;
}

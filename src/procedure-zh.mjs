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
export function readProcedureZh(text) {
 const input=text.trim().replace(/\s+/gu,' ').replace(/[.!]$/u,'');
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
   if(+from<=+to&&sp&&ab)return '重複步驟 '+from+'～'+to+'，擦洗'+part+'（'+where+'）其餘區域。視需要沖洗'+sp+'，並清除'+ab+'上的沉積物。';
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

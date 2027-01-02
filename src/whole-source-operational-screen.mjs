import {conditionalAbsentPrintedBarcode} from './conditional-printed-barcode.mjs';
import {maintenanceRoleMeaningContradiction} from './maintenance-role-terms.mjs';
// Common exact operational polarity, direction, conditions and printed brand-order
// checks for independently scoped whole-source readings. No authority or provider.
import {approvedBrandTerm} from './approved-consumable-brands.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {exactSequentialBeforeCount,exactNegativeUntilBeforeCount} from './mozilla-operational-equivalence.mjs';
const conditions=[
 [/\bbefore\b/giu,/(?:之前|以前|前)/gu],
 [/\bafter\b/giu,/(?:之後|以後|後)/gu],
 [/\buntil\b/giu,/(?:直到|直至|為止|待|等到)/gu],
 [/\bunless\b/giu,/除非/gu],
 [/\bnot yet\b/giu,/(?:尚未|還未|仍未|還沒|還沒有)/gu],
 [/\bif\b/giu,/(?:如果|若|假如|倘若|(?<!例)如(?:有|需|遇))/gu],
 [/\b(?:when|while)\b/giu,/(?:當|之時|時|期間|同時)/gu],
 [/\b(?:do\s+not|never|must\s+not|shall\s+not)\b/giu,/(?:不得|禁止|勿|切勿|不可|不應|不要|必須不)/gu],
];
// Explicit operational negation and direction roles: preserve polarity and
// order without treating ordinary material names (e.g. 不鏽鋼) as negation.
// A physically constrained object cannot fit into/through its aperture.
// This is a separate inability role, not an instruction or prohibition.
const physicalFitInability=/\b(?:stylus|probe|wafer|part|component) will not fit (?:into|in|through|within) (?:the|a|an) (?:feature|opening|aperture|slot|hole|recess|chamber)\b/giu;
const operationalPolarity=(s,zh)=>[...s.matchAll(zh?
 /(?:不得|禁止|切勿|勿|不可(?!靠)|不應|不要|不必|無需|無須|無法|不(?:清潔|擦拭|檢查|移動|轉動|安裝|拆除|使用|沖洗|乾燥))/gu:
 /\b(?:do\s+not|never|must\s+not|shall\s+not|should\s+not|need\s+not|no\s+need\s+to|(?:not\s+able\s+to|will\s+not\s+be\s+able\s+to)|cannot|can['’]t)\b/giu)].length;
const directionRoles=(s,zh)=>{
 const re=zh? /逆時針|順時針|向左|往左|向右|往右|向內|往內|向外|往外|(?:由|從|自)上(?:往|而|到|至|向)下|向上|往上|向下|(?<!前)往下|(?<=前)往下(?!一(?:個|頁|層|步|項|站|張|筆))|(?:由|從|自)後(?:往|而|向|到|至)前/gu:
 /\b(?:counter[ -]?clockwise|anti[ -]?clockwise|clockwise|(?:move|turn|slide|push|pull)\s+(?:to\s+the\s+)?(?:left|right)|inwards?|outwards?|upwards?|downwards?|top[- ]\s*(?:to[- ]\s*(?:bottom|bo�om|down)|down)|back[- ](?:to[- ])?front|(?:slide\s+(?:[A-Za-z0-9-]+[®™]?\s+){1,5}down\s+into|scrub\s+down\s+into|work(?:ing)?\s+from\s+(?:the\s+)?highest\s+point\s+down)|(?:lift(?:ing)?(?!\s+ring\s+wipe[- ]down\b)|lower(?:ing)?|tilt(?:ing)?|turn(?:ing)?|rotat(?:e|ing)|mov(?:e|ing)|scroll(?:ing)?)\s+(?:the\s+)?(?:[A-Za-z]+\s+){0,3}(?:straight\s+)?(?:up|down))\b/giu;
 return Array.from(s.matchAll(re),m=>{
 const x=m[0].toLowerCase();
 if(/逆時針|counter|anti/u.test(x))return 'ccw';if(/順時針|clockwise/u.test(x))return 'cw';
 if(/左|left/u.test(x))return 'left';if(/右|right/u.test(x))return 'right';
 if(/內|inward/u.test(x))return 'in';if(/外|outward/u.test(x))return 'out';
 if(/(?:由|從|自)後|back[- ]/u.test(x))return 'back-front';
 if(/(?:由|從|自)上(?:往|而|到|至|向)下|top[- ]/u.test(x))return 'down';
 if(/上|(?:^|\s)up(?:wards?)?$/u.test(x))return 'up';return 'down';
 });
};
// The target lexical inability 找不到 is not a prohibition, nor an
// interchangeable negative for any other verb. Permit this exact spelling
// only when its original conditional find role is independently paired at
// the same whole-sentence boundary, with no competing polarity in that pair.
// Never use a count alone to repair missing or displaced semantic content.
function conditionalFindInability(source,target){
 try{
  const en=/^if\s+(you|we)\s+(?:cannot|can['’]t)\s+find\b/iu;
  const zh=/^(?:如果|若|假如|倘若)\s*(?:(?:您|你|我們)\s*)?找不到/u;
  if(!/\b(?:cannot|can['’]t)\s+find\b/iu.test(source)||!target.includes('找不到')||
     source.length>2400||target.length>4800||typeof Intl.Segmenter!=='function')return 0;
  const sentences=(lang,s)=>Array.from(new Intl.Segmenter(lang,{granularity:'sentence'}).segment(s),v=>v.segment.trim()).filter(Boolean);
  const left=sentences('en',source),right=sentences('zh-Hant',target);
  if(!left.length||left.length!==right.length||left.length>64)return 0;
  let count=0,expected=0;
  for(const [i,a] of left.entries()){
   const b=right[i],prefix=a.match(en),alias=b.match(zh),occurrences=[...b.matchAll(/找不到/gu)].length;
   if(prefix)expected++;
   if(!prefix&&!occurrences)continue;
   if(!prefix||!alias||occurrences!==1||operationalPolarity(a,false)!==1||operationalPolarity(b,true)!==0||
      /\b(?:not|never|cannot|can['’]t|without|unless|unable|avoid)\b/iu.test(a.slice(prefix[0].length))||
      /未能|不能|不可能|沒有|沒法|無法/u.test(b.slice(alias[0].length)))return 0;
   const comma=a.indexOf(','),other=b.search(/[，,]/u);
   let boundary=comma,next=comma+1;
   // Some original instructions omit the comma. Only an unambiguous
   // repeated subject + obligation modal can supply that exact boundary.
   // It must still be an obligation at the Chinese main-clause start.
   if(comma<0){
    const later=[...a.matchAll(/\b(you|we)\s+(?:will\s+need\s+to|must|need\s+to|have\s+to)\b/giu)].filter(m=>m.index>prefix[0].length);
    if(later.length!==1||later[0][1].toLowerCase()!==prefix[1].toLowerCase()||
       !/^(?:(?:則|就)\s*)?(?:(?:您|你|我們)\s*)?(?:必須|須|需要|需)/u.test(b.slice(other+1).trim()))return 0;
    boundary=next=later[0].index;
   }
   if(boundary<=prefix[0].length||other<=alias[0].length||!a.slice(next).trim()||!b.slice(other+1).trim()||
      !printedNumericInvariant(a,b).exact||!printedNumericInvariant(a.slice(0,boundary),b.slice(0,other)).exact||
      !printedNumericInvariant(a.slice(next),b.slice(other+1)).exact)return 0;
   count++;
  }
  return count===expected?count:0;
 }catch{return 0;}
}
// A conditional preference about variations is not a prohibition. The
// exact negative desire, zero increment and conditional/action boundary
// must align in the same sentence; no credit for a displaced/mixed role.
function conditionalNoVariationPreference(source,target){
 try{
  const en=/^if\s+(you|we)\s+do\s+not\s+want\s+any\s+variations?\s*,\s*set\s+(?:the\s+)?increment\s+to\s+zero[.]$/iu;
  const opposite=/^if\s+(?:you|we)\s+(?:do\s+)?want\s+any\s+variations?\s*,\s*set\s+(?:the\s+)?increment\s+to\s+zero[.]$/iu;
  const zh=/^(?:如果|若|假如|倘若)\s*(?:(您|你|我們)\s*)?不希望有任何變異[，,]\s*請?(?:將)?增量設(?:定)?(?:為|成)零。$/u;
  if(source.length>2400||target.length>4800||!target.includes('不希望')||!/\bif\s+(?:you|we)\s+(?:do\s+not\s+|(?:do\s+)?)want\s+any\s+variations?\b/iu.test(source)||typeof Intl.Segmenter!=='function')return 0;
  const sentences=(lang,s)=>Array.from(new Intl.Segmenter(lang,{granularity:'sentence'}).segment(s),v=>v.segment.trim()).filter(Boolean);
  const left=sentences('en',source),right=sentences('zh-Hant',target);
  const pairedIntent=left.some(a=>en.test(a))&&target.includes('不希望');
  if(!left.length||left.length!==right.length||left.length>64)return pairedIntent?-1:0;
  let expected=0,count=0,mismatch=false;
  for(const [i,a] of left.entries()){
   const b=right[i],from=a.match(en),to=b.match(zh),desires=[...b.matchAll(/不希望/gu)].length;
   if(to&&opposite.test(a))return -1;
   if(from)expected++;
   if(from||to||pairedIntent&&desires){
    if(!from||!to||desires!==1||to[1]&&((from[1].toLowerCase()==='we')!==(to[1]==='我們'))||
       operationalPolarity(a,false)!==1||operationalPolarity(b,true)!==0||!printedNumericInvariant(a,b).exact){mismatch=true;continue;}
    count++;
   }
  }
  return !mismatch&&count===expected?count:pairedIntent?-1:0;
 }catch{return 0;}
}
// Chinese can express a completed 'when' condition with a first-clause
// temporal 後. It is not a replacement for arbitrary when/while or a
// reversed before/after instruction. Keep the completed role, printed
// condition anchors and sentence order independent of punctuation style.
function completedWhenAfterCondition(source,target){
 try{
  if(!/\bwhen\b/iu.test(source)||!/後[，,]/u.test(target)||source.length>2400||target.length>4800||typeof Intl.Segmenter!=='function')return 0;
  const sentences=(lang,s)=>Array.from(new Intl.Segmenter(lang,{granularity:'sentence'}).segment(s),v=>v.segment.trim()).filter(Boolean);
  const left=sentences('en',source),right=sentences('zh-Hant',target);
  if(!left.length||left.length!==right.length||left.length>64)return 0;
  const anchorPairs=[
   [/\bchamber\b/iu,/(?:腔室|腔體)/u],
   [/\bturbo\s+pump\b/iu,/渦輪(?:分子)?(?:泵|幫浦)/u],
   [/\broughing\s+up\b/iu,/粗化/u],
   [/\bcleaning\b/iu,/清潔/u],
   [/\bscrub(?:bing)?\b/iu,/刷洗/u],
   [/\b(?:inspection|inspecting)\b/iu,/檢查/u],
   [/\bdeposition\b/iu,/沉積物/u],
   [/\bassembly\b/iu,/(?:組件|組裝件)/u],
   [/\b(?:entire|throughout)\b/iu,/(?:整個|全部|各處|全)/u],
   [/\bsufficiently\b/iu,/(?:充分|足夠|足以)/u],
  ];
  let count=0;
  for(const [i,a] of left.entries()){
   const b=right[i],en=a.match(/^when\s+([^,]{3,240}),\s*\S/iu),zh=b.match(/^([^，,。；]{2,180}後)[，,]\s*\S/u);
   if(!en||!zh||[...a.matchAll(/\b(?:when|while)\b/giu)].length!==1||/(?:當|之時|時|期間|同時)/u.test(b))continue;
   const condition=en[1],translated=zh[1];
   const finished=condition.match(/^(?:finished|completed)\s+with\s+([^,]+)$/iu);
   const explicitAction=/\b(?:roughing\s+up|cleaning|scrub(?:bing)?|inspection|inspecting)\b/iu.test(condition);
   // A bare finished-with object does not state cleaning, calibration or
   // another action. Require the matching neutral object-work completion,
   // unless the actual source itself names the completion action.
   const neutralFinished=!!finished&&(
     /^turbo\s+pump\s+chamber$/iu.test(finished[1])&&/^完成\s*渦輪(?:分子)?(?:泵|幫浦)腔室(?:的)?(?:作業|工作)?後$/u.test(translated)||
     /^(?:[A-Z0-9-]+\s+)?chamber$/u.test(finished[1])&&/^完成\s*(?:[A-Z0-9-]+\s+)?腔室(?:的)?(?:作業|工作)?後$/u.test(translated));
   const actionComplete=/^[^,]+\s+(?:is|are)\s+(?:complete|completed|finished)$/iu.test(condition)&&explicitAction;
   const completed=neutralFinished||((!!finished&&explicitAction||actionComplete)&&/^完成[^，,。；]{1,170}後$/u.test(translated));
   const removed=/^deposition\s+(?:has|have)\s+been\s+sufficiently\s+removed(?:\s+[^,]+)?$/iu.test(condition)&&
     /^[^，,。；]*(?:已)?(?:充分|足夠|足以)(?:清除|去除|移除)後$/u.test(translated);
   if((!completed&&!removed)||/\b(?:not|never|before|unless|until|if)\b/iu.test(condition)||/(?:尚未|仍未|還未|沒有|不得|不必|未完成|未清除|未去除|之前|以前|先)/u.test(translated))continue;
   const anchors=anchorPairs.filter(([src])=>src.test(condition));
   if(!anchors.length||!anchors.every(([,zh])=>zh.test(translated))||
      !printedNumericInvariant(condition,translated).exact||!exactBrandOrder(condition,translated)||
      operationalPolarity(condition,false)!==operationalPolarity(translated,true)||
      JSON.stringify(directionRoles(condition,false))!==JSON.stringify(directionRoles(translated,true)))continue;
   // Preserve explicitly printed uppercase model/identifier tokens. This
   // bounded role is not a claim that all other target words are correct.
   const models=[...condition.matchAll(/(?<![A-Za-z0-9-])[A-Z][A-Z0-9-]{2,}(?![A-Za-z0-9-])/gu)].map(m=>m[0]);
   const literalTokens=s=>[...s.matchAll(/(?<![A-Za-z0-9-])[A-Z][A-Z0-9-]{2,}(?![A-Za-z0-9-])/gu)].map(m=>m[0]);
   if(JSON.stringify(models)!==JSON.stringify(literalTokens(translated)))continue;
   count++;
  }
  return count;
 }catch{return 0;}
}
// Explicit cessation of an ability is not a positive or prohibited action.
// Bind the temporal trigger to its own source clause. The common full-target
// admission still checks brands, numbers, actual source and semantic review.
const noLongerAbility=/\b(?:no\s+longer\s+(?:is|are|was|were)\s+able\s+to|(?:is|are|was|were)\s+no\s+longer\s+able\s+to)\b/giu;
function noLongerAbilityRole(source,target){
 const sourceHits=[...source.matchAll(noLongerAbility)];if(!sourceHits.length)return 0;
 const explicit=/(?:再也(?:無法|未能|不能)|(?:無法|未能|不能)再|已(?:經)?(?:無法|未能|不能)|不再)/gu;
 const targetHits=[...target.matchAll(/(?:再也(?:無法|未能|不能)|(?:無法|未能|不能)再|已(?:經)?(?:無法|未能|不能)|無法|未能|不能|不再)/gu)];
 if(targetHits.length!==sourceHits.length)return -1;
 for(const [i,hit]of sourceHits.entries()){
  const t=targetHits[i],sourcePrefix=source.slice(0,hit.index),targetPrefix=target.slice(0,t.index);
  // A natural "until unable" expresses when the ability ceases; otherwise
  // the target must explicitly retain the "no longer" temporal qualifier.
  const beforeUntil=/\buntil\b[^.;!?]*$/iu.test(sourcePrefix),afterUntil=/(?:直到|直至|待|等到)[^。；！？]*$/u.test(targetPrefix);
  if(beforeUntil!==afterUntil||!beforeUntil&&![...t[0].matchAll(explicit)].length)return -1;
  const sourceTail=source.slice(hit.index+hit[0].length),targetTail=target.slice(t.index+t[0].length);
  // Only this independently supported remove action can confer this
  // new semantic credit. Do not infer another operation from polarity.
  if(!/^\s*remove\b/iu.test(sourceTail))return -1;
  const fromChamber=/^\s*remove\b[^.;!?]*\bfrom\s+(?:the\s+)?chamber\b/iu.test(sourceTail);
  const directRemoval=/^[ \t]*(?:去除|清除|移除|除去)/u;
  const chamberRemoval=/^[ \t]*(?:從腔室(?:內|中)?[ \t]*(?:去除|清除|移除|除去)|(?:去除|清除|移除|除去)[ \t]*腔室(?:內|中|的))/u;
  const wipeRemoval=/^[ \t]*(?:從腔室(?:內|中)?[ \t]*)?(?:擦下|擦除|擦掉)/u;
  const explicitWipe=/\b(?:wi(?:pe|ping|pes)|MiraWIPE)\b/iu.test(sourcePrefix)&&/^\s*remove\s+process\s+film\b/iu.test(sourceTail);
  if(t[0]==='不再'&&!(beforeUntil&&explicitWipe&&fromChamber))return -1;
  if(fromChamber?!chamberRemoval.test(targetTail)&&!(explicitWipe&&/^\s*從腔室/u.test(targetTail)&&wipeRemoval.test(targetTail)):!directRemoval.test(targetTail)&&!(explicitWipe&&wipeRemoval.test(targetTail)))return -1;
 }
 return sourceHits.length;
}
// A measured marker-width adjustment may be contingent on need. Bind
// the natural Traditional Chinese necessity qualifier to the same action
// and object, not a generic count of unrelated conditional words.
function necessaryMarkerWidthCondition(source,target){
 try{
  const sourceRole=/(?:^|[，,:;])\s*(?:(?:expand(?:ing)?|increas(?:e|ing)|widen(?:ing)?)\s+(?:the\s+)?width\s+of\s+(?:the\s+)?(?:bar|marker|line)\s+if\s+necessary|if\s+necessary\s*,?\s*(?:expand|increase|widen)\s+(?:the\s+)?width\s+of\s+(?:the\s+)?(?:bar|marker|line))\b/giu;
  const targetRole=/(?:^|[，,。；;])\s*(?:必要時|有需要時|視需要|若有必要時|如有必要時)\s*(?:可\s*)?(?:加大|擴大|增加)\s*(?:標記線|量測線|測量線|游標條|游標線)\s*(?:的\s*)?寬度(?=\s*(?:[。；，,;！？!?]|$))/gu;
  if(![...source.matchAll(sourceRole)].length||source.length>2400||target.length>4800||typeof Intl.Segmenter!=='function')return 0;
  const parts=(lang,text)=>Array.from(new Intl.Segmenter(lang,{granularity:'sentence'}).segment(text),v=>v.segment.trim()).filter(Boolean);
  const en=parts('en',source),zh=parts('zh-Hant',target);if(en.length!==zh.length||en.length>64)return 0;
  let count=0;
  for(let i=0;i<en.length;i++){
   const a=[...en[i].matchAll(sourceRole)],b=[...zh[i].matchAll(targetRole)];
   if(!a.length&&!b.length)continue;
   if(a.length!==b.length||!printedNumericInvariant(en[i],zh[i]).exact||!exactBrandOrder(en[i],zh[i]))return 0;
   count+=a.length;
  }
  return count;
 }catch{return 0;}
}

// An initial verification question is not an operational if-condition.
// Credit only a paired affirmative inquiry at the same sentence boundary;
// every other actual condition remains independently counted and checked.
function verificationQuestionIfCount(source,target){
 try{
  const en=/^\s*(?:\d+(?:\.\d+)*[.)]\s*)?(?:check|verify|determine)\s+if\s+([^,;.!?]+)[.!?]?$/iu;
  const zh=/^\s*(?:\d+(?:\.\d+)*[.)]\s*)?(?:請\s*)?(?:確認|檢查|判斷)\s*([^，；。！？]+?)是否\s*([^，；。！？]+)[。！？]?$/u;
  if(source.length>2400||target.length>4800||!source.match(/\b(?:check|verify|determine)\s+if\b/iu)||!target.includes('是否')||typeof Intl.Segmenter!=='function'||!printedNumericInvariant(source,target).exact||!exactBrandOrder(source,target))return 0;
  const parts=(lang,text)=>Array.from(new Intl.Segmenter(lang,{granularity:'sentence'}).segment(text),v=>v.segment.trim()).filter(Boolean);
  const left=parts('en',source),right=parts('zh-Hant',target);if(left.length!==right.length||left.length>64)return 0;
  let count=0;
  for(const [i,a] of left.entries()){
   const b=right[i],m=a.match(en),n=b.match(zh),srcIf=[...a.matchAll(/\bif\b/giu)].length,realIf=[...b.matchAll(/(?:如果|若|假如|倘若)/gu)].length;
   if(m||n){
    if(!m||!n||srcIf!==1||realIf||[...b.matchAll(/是否/gu)].length!==1||
       /\b(?:not|never|cannot|can['’]t|without|unless|avoid)\b/iu.test(m[1])||
       /(?:不|無|未|沒|禁止|勿)/u.test(n[1]+n[2])||
       !printedNumericInvariant(a,b).exact||!exactBrandOrder(a,b))return 0;
    count++;
   }else if(srcIf){
    // A genuine condition must have its own marker in its paired sentence.
    // Keep explicit affirmative/negative condition polarity before the
    // action boundary as well; an inquiry cannot absorb this other role.
    if(srcIf!==1||realIf!==1||!/^if\s+/iu.test(a)||!/^(?:如果|若|假如|倘若)/u.test(b))return 0;
    const i1=a.indexOf(','),i2=b.search(/[，,]/u);
    if(i1<0||i2<0||!a.slice(i1+1).trim()||!b.slice(i2+1).trim()||
       /\b(?:not|never|cannot|can['’]t|without)\b/iu.test(a.slice(0,i1))!==/(?:不|無|未|沒)/u.test(b.slice(0,i2))||
       !printedNumericInvariant(a,b).exact||!exactBrandOrder(a,b))return 0;
   }
  }
  return count;
 }catch{return 0;}
}

// Navigation to a named equipment screen followed by a status inquiry
// ("check if Pump On") is not a conditional instruction. The literal
// displayed state and Chinese operational polarity must both agree.
function printedPumpStatusInquiry(source,target){
 const m=source.match(/^(?:\d+(?:\.\d+)+[.)]?\s+)?Go to\s+[^.!?]{1,240}\s+and check if (Pump (On|Off))[.]?$/u);
 if(!m)return 0;
 if(target.split(m[1]).length!==2||(target.match(/是否/gu)??[]).length!==1||/如果|倘若|假如/u.test(target)||
    !printedNumericInvariant(source,target).exact||!exactBrandOrder(source,target))return -1;
 const at=target.indexOf(m[1]),boundary=target.slice(0,at).search(/(?:確認|檢查|查看|查核)\s*是否/u);
 if(boundary<0||!/進入|前往|切換至|開啟/u.test(target.slice(0,boundary)))return -1;
 const clause=target.slice(boundary,at);
 if(!/(?:幫浦|泵)/u.test(clause)||/未|不|沒有|無法/u.test(clause))return -1;
 const positive=/(?:開啟|啟動|運轉|開著)/u.test(clause),negative=/(?:關閉|停止|停機)/u.test(clause);
 return m[2]==='On'?positive&&!negative?1:-1:negative&&!positive?1:-1;
}

// A numbered navigation inquiry may end in the first word of a
// following real if-clause. Preserve the actual UI labels and the pending
// conditional connector; the next native owner remains separately checked.
function navigationStepVerificationInquiry(source,target,adjacent){
 const m=source.match(/^(?:\d+(?:\.\d+)+[.)]?\s+)?(?:You can |Please )?check if (?:this step|the operation) is working by going to (Wafer) and (Monitor Handler)\.(?:\s+(If))?$/u);
 if(!m)return 0;
 const tail=target.match(/[。.]\s*(如果|若|假如|倘若)\s*$/u);
 if(m[3]&&(!adjacent||!/^this step is working, numbers on each axis should be changing\./u.test(adjacent.source??'')||!/(?:此|這)(?:個)?步驟正常[，,]各軸[^。；]*數字[^。；]*(?:變動|變化)/u.test(adjacent.target??'')||!conditionScreen(adjacent.source,adjacent.target)))return 0;
 if(Boolean(tail)!==Boolean(m[3])||target.split(m[1]).length!==2||target.split(m[2]).length!==2||target.indexOf(m[1])>=target.indexOf(m[2])||
    (target.match(/是否/gu)??[]).length!==1||!/(?:進入|前往|開啟|切換至)/u.test(target)||!/(?:確認|檢查|查核|查看)/u.test(target)||
    !/(?:步驟|操作)[^。；]{0,20}是否(?:正常(?:運作)?|有效|運作)/u.test(target)||/不正常|無法|未運作|離開/u.test(target)||
    !printedNumericInvariant(source,target).exact||!exactBrandOrder(source,target))return -1;
 return 1;
}

function completedUiWhenCondition(source,target){
 try{
  if(!/\bwhen\s+(?:(?:you|the\s+operator)\s+(?:are|is)\s+)?finished\b/iu.test(source)||!/(?:完成|結束)後/u.test(target)||source.length>2400||target.length>4800||typeof Intl.Segmenter!=='function')return 0;
  const lines=(lang,s)=>Array.from(new Intl.Segmenter(lang,{granularity:'sentence'}).segment(s),r=>r.segment.trim()).filter(Boolean);
  const en=lines('en',source),zh=lines('zh-Hant',target);if(en.length!==zh.length)return 0;let count=0;
  const controls=/\b(?:Accept|Exit|Apply|Next|Main Menu)\b/g;
  for(let i=0;i<en.length;i++){const a=en[i],b=zh[i];
   if(!/\bwhen\s+(?:(?:you|the\s+operator)\s+(?:are|is)\s+)?finished\b/iu.test(a))continue;
   if((a.match(/\b(?:when|while)\b/giu)??[]).length!==1||/\b(?:before|unless|until|if|never|not)\b/iu.test(a)||/(?:尚未|還未|未完成|之前|以前|不得|不要)/u.test(b))continue;
   const actions=[...a.matchAll(/\b(?:click|select|press)\b/giu)],labels=[...a.matchAll(controls)].map(m=>m[0]),targets=[...b.matchAll(controls)].map(m=>m[0]);
   if(!actions.length||!labels.length||JSON.stringify(labels)!==JSON.stringify(targets)||[...b.matchAll(/(?:點選|選擇|按下|按一下|按一次|連續選擇)/gu)].length<actions.length||[...b.matchAll(/(?:完成|結束)後/gu)].length!==1||!printedNumericInvariant(a,b).exact||!exactBrandOrder(a,b)||operationalPolarity(a,false)!==operationalPolarity(b,true))continue;
   count++;
  }return count;
 }catch{return 0;}
}
// Optional necessity, preference and availability are distinct conditional
// roles. Credit only the corresponding affirmative alias and a matching
// action in the same actual sentence. Do not convert arbitrary if clauses.
function exactOptionalIfAliasCount(source,target){
 try{
  if(source.length>2400||target.length>4800||typeof Intl.Segmenter!=='function')return 0;
  const parts=(lang,s)=>Array.from(new Intl.Segmenter(lang,{granularity:'sentence'}).segment(s),v=>v.segment.trim()).filter(Boolean),left=parts('en',source),right=parts('zh-Hant',target);
  if(!left.length||left.length!==right.length||left.length>64)return 0;
  const actions=[[/\b(?:use|used|using)\b/iu,/(?:使用|採用|運用)/u],[/\brecommend\b/iu,/建議/u],[/\bremove\b/iu,/(?:清除|去除|移除)/u],[/\bedit\b/iu,/(?:編輯|修改)/u],[/\bcover\b/iu,/覆蓋/u],[/\b(?:increase|expanding|expand|widen)\b/iu,/(?:增加|加大|擴大)/u]];
  const aliases={needed:/(?:如有需要|有需要時|必要時)/gu,necessary:/(?:必要時|如有需要|有需要時)/gu,desired:/(?:視需要|如有需要|依需要)/gu,available:/如有可用/gu};let count=0;
  for(const [i,a]of left.entries()){const b=right[i],hits=[...a.matchAll(/\bif\s+(needed|necessary|desired|available)\b/giu)];if(hits.length!==1||[...a.matchAll(/\bif\b/giu)].length!==1||[...b.matchAll(/(?:如果|若|假如|倘若)/gu)].length||[...b.matchAll(aliases[hits[0][1].toLowerCase()])].length!==1||!actions.some(([u,v])=>u.test(a)&&v.test(b))||!printedNumericInvariant(a,b).exact||!exactBrandOrder(a,b)||operationalPolarity(a,false)!==operationalPolarity(b,true))continue;count++;}
  return count;
 }catch{return 0;}
}
// Complete source work followed by a new action is expressed naturally as
// 完成…後 or …刷洗完畢後. Independently pair the FIRST named operation,
// object, exact printed quantities/IDs and the new-action boundary. Never
// infer unspecified cleaning from a bare finished-with-equipment phrase.
function exactCompletedOperationPrefix(source,target){
 try{
  if(source.length>2400||target.length>4800)return 0;
  const a=source.match(/^(?:(?:step\s+)?\d+(?:\.\d+)*[.:)]?\s+)?when\s+([^,]{2,240}),\s*\S/iu),b=target.match(/^([^，,。；]{2,180}後)[，,]\s*\S/u);if(!a||!b)return 0;
  const condition=a[1],zh=b[1];if(/\b(?:not|never|before|unless|until|if|while)\b/iu.test(condition)||/(?:尚未|仍未|還未|沒有|不得|不必|未完成|未清除|未去除|之前|以前|完成前)/u.test(zh)||/(?:當|之時|期間|同時)/u.test(zh))return 0;
  const roles=[[/\b(?:scrub|scrubbed|scrubbing)\b/iu,/刷洗/u],[/\b(?:clean|cleaned|cleaning)\b/iu,/清潔|清洗/u],[/\b(?:wipe|wiped|wiping|wipe[- ]down)\b/iu,/擦拭/u],[/\bPM\b/u,/(?:PM|保養)/u],[/\breinstalled\b/iu,/(?:裝回|重新安裝)/u],[/\bscan\b/iu,/掃描/u],[/\bdeposition\b/iu,/沉積/u],[/\bremoved\b/iu,/(?:去除|清除|移除)/u]];
  const explicit=/^(?:finished|completed)\s+with\b/iu.test(condition)||/\b(?:is|are)\s+(?:complete|completed|finished|done)\b/iu.test(condition)||/\b(?:has|have)\s+been\s+(?:(?:entirely|properly|thoroughly|sufficiently)\s+)?(?:scrubbed|cleaned|wiped|reinstalled|removed)\b/iu.test(condition);
  const named=roles.filter(([u])=>u.test(condition));
  if(!explicit||!named.length||!named.every(([,v])=>v.test(zh)))return 0;
  const owners=[[/\bchamber\b/iu,/腔室/u],[/\bdome\b/iu,/圓頂/u],[/\bcool\s+ring\b/iu,/冷卻環/u],[/\bdegas\s+heater\b/iu,/除氣加熱器/u],[/\bdecel\s+column\b/iu,/減速柱/u],[/\bceramic\b/iu,/陶瓷/u],[/\bhot\s+plate\b/iu,/加熱板/u],[/\bwafer\b/iu,/晶圓/u],[/\bentire\b/iu,/(?:整個|整支|整根|全部|完整|完全)/u],[/\bthroughout\b/iu,/(?:整個|整支|整根|全部|完整|完全|各處|全)/u],[/\bassembly\b/iu,/(?:組件|組裝件)/u],[/\bsufficiently\b/iu,/(?:充分|足夠|足以)/u]];
  if(owners.some(([u,v])=>u.test(condition)&&!v.test(zh)))return 0;
  const prefix=a[0].slice(0,a[0].lastIndexOf(',')),tokens=x=>[...x.matchAll(/(?<![A-Za-z0-9-])[A-Z][A-Z0-9-]{2,}(?![A-Za-z0-9-])/gu)].map(m=>m[0]);
  if(JSON.stringify(tokens(condition))!==JSON.stringify(tokens(zh))||!printedNumericInvariant(prefix,zh).exact||!exactBrandOrder(condition,zh)||operationalPolarity(condition,false)!==operationalPolarity(zh,true)||JSON.stringify(directionRoles(condition,false))!==JSON.stringify(directionRoles(zh,true)))return 0;
  return 1;
 }catch{return 0;}
}
// Exact simultaneous twist-and-pull motion, not sequential twisting then
// pulling, and never an unspecified while clause. Keep original in/out
// action and exact current quantities/brand order independently checked.
function exactParallelTwistPull(source,target){
 const a=[...source.matchAll(/\b(?:continue\s+to\s+)?twist\s+while\s+pulling\b/giu)],b=[...target.matchAll(/(?:一邊|一面)(?:持續)?(?:轉動|旋轉)[、，,]\s*(?:一邊|一面)(?:來回)?(?:抽動|拉動)/gu)];
 return a.length===1&&b.length===1&&[...source.matchAll(/\bwhile\b/giu)].length===1&&(!/\bin\s+and\s+out\b/iu.test(source)||/(?:來回|進出)/u.test(b[0][0]))&&printedNumericInvariant(source,target).exact&&exactBrandOrder(source,target)?1:0;
}
// A measured equipment recovery outcome can explicitly require no chamber
// conditioning. Unlike an instruction to not use a component, the source
// uses a noun phrase; require the independently meaningful same negative
// role, not any occurrence of the English word "no".
function exactNoRecoveryConditioning(source,target){
 const cue=/\brecovery\s+time\b/iu.test(source)&&/\b(?:particles?|wafer|chamber|machine|tool|equipment)\b/iu.test(source),a=[...source.matchAll(/\bno\s+(?:chamber\s+)?conditioning\b/giu)];
 if(!cue||!a.length)return 0;
 if(a.length!==1||[...target.matchAll(/(?:無須|無需|不必)(?:進行)?(?:腔室|設備)(?:預處理|調理|預調理)/gu)].length!==1||/(?:必須|需要|須先)(?:進行)?(?:腔室|設備)(?:預處理|調理|預調理)/u.test(target.replace(/(?:無須|無需|不必)(?:進行)?(?:腔室|設備)(?:預處理|調理|預調理)/gu,'')))return -1;
 return 1;
}
// A tool benefit can remove the need for a material, without prohibiting
// its use. Bind the material alternatives and the claimed removal action;
// count only the equivalent no-need role, not a generic negation alias.
function exactEliminatedMaterialUse(source,target){
 const en=source.match(/^(?:[•●]\s*)?([A-Za-z][A-Za-z0-9 ®™-]{1,80})\s*[–—-]\s*eliminates? the use of (Scotch[-‑– ]?Brite[®™]?) and\/or ceramic scrap(?:p)?ers? to remove slurry build[ -]?up from ([A-Z][A-Z0-9-]*) equipment[.]?$/iu);
 if(!en)return 0;
 const zh=target.match(/^(?:[•●]\s*)?(.+?)\s*[：:–—-]\s*(無須(?:再)?使用|無需(?:再)?使用|不必(?:再)?使用|省去(?:再)?使用)\s*(Scotch[-‑– ]?Brite[®™]?)\s*(?:菜瓜布|研磨布|研磨百潔布)?\s*(?:及|和|與)[／/](?:或)\s*陶瓷刮刀[，,]\s*(?:即可|便可|就能)(?:去除|清除|移除)\s*([A-Z][A-Z0-9-]*)\s*設備(?:上|中)(?:累積的|堆積的)(?:研磨液|研漿)(?:殘留物|殘留)[。.]?$/u);
 const actionFirst=target.match(/^(?:[•●]\s*)?(.+?)\s*[：:]\s*(?:清除|移除|去除)\s*([A-Z][A-Z0-9-]*)\s*設備(?:的|上|中)(?:累積的|堆積的)?(?:研磨液|研漿)(?:沉積物|殘留物|殘留)[，,]\s*(?:不再需要使用|不必再使用|無須再使用|無需再使用)\s*(Scotch[-‑– ]?Brite[®™]?)\s*(?:菜瓜布|研磨布|研磨百潔布)?\s*(?:及|和|與)[／/]或\s*陶瓷刮刀[。.]?$/u);
 if(actionFirst&&actionFirst[1].includes(en[1].trim())&&actionFirst[2]===en[3]&&approvedBrandTerm(actionFirst[3])===approvedBrandTerm(en[2])&&printedNumericInvariant(source,target).exact&&exactBrandOrder(source,target))return operationalPolarity(target,true);
 if(!zh||!zh[1].startsWith(en[1])||approvedBrandTerm(en[2])!==approvedBrandTerm(zh[3])||zh[4]!==en[3]||!printedNumericInvariant(source,target).exact||!exactBrandOrder(source,target))return -1;
 return zh[2].startsWith('省去')?0:1;
}
// Closed maintenance condition roles. Recognize the operation itself, not
// simply the presence of a Chinese conditional particle. Keep other source
// conditions and independent number/brand checks active.
function naturalMaintenanceConditions(source,target){
 const result={conditional:0,temporal:0,polarity:0,invalid:false};
 const pair=(en,zh,credit,contrary)=>{
  if(!en.test(source))return;
  if(contrary?.test(target)){result.invalid=true;return;}
  if(zh.test(target))result[credit]++;
 };
 // Maintained moisture is the condition for better abrasive effectiveness.
 pair(/\bwill be more effective if kept moist throughout (?:the )?scrub(?:bing)? procedure\b/iu,
 /(?:整個|全程)[^。；]{0,20}刷洗(?:過程|程序)?[^。；]{0,18}保持濕潤[^。；]{0,12}(?:可提升|提高|更有效|效果更好|效果更佳)/u,'conditional',/保持乾燥|降低效果/u);
 // Physical deterioration is evidenced by inability to remove deposits;
 // not effectively removing is not an instruction to prohibit removal.
 pair(/\bnot effectively removing deposition\b/iu,/(?:無法|未能|不能)有效(?:去除|移除|清除)沉積物/u,'polarity',/可以有效(?:去除|移除|清除)沉積物/u);
 // In-water squeezing is simultaneous with immersion, not after removal.
 pair(/\bsqueezing (?:them )?while submersed\b/iu,/(?:在水中|浸在水中|浸沒時)[^。；]{0,10}(?:擰擠|擠壓|擠揉|擠水)/u,'temporal',/離水後|取出後[^。；]{0,10}(?:擰擠|擠壓)/u);
 // Two independent completed named operations must both be retained.
 pair(/^when [A-Z0-9-]+ dome scrub is complete and edge of [A-Z0-9-]+ dome is properly cleaned,/iu,
 /^(?:完成|做完)[^，,。；]{0,30}圓頂刷洗(?:並|且|及)(?:妥善|充分)(?:清潔|清洗)圓頂邊緣後[，,]/u,'temporal',/未完成|尚未清潔|未清潔|圓頂邊緣前/u);
 // Completion and just-before closure are two roles, never alternatives.
 pair(/^when entire buffer PM is completed and just before the buffer lid is closed,/iu,
 /^(?:Buffer|緩衝腔)\s*(?:全部|整個|完整)\s*(?:PM|保養)\s*完成後[，,]\s*在?(?:關閉|蓋上)\s*(?:Buffer|緩衝腔)\s*(?:上蓋|蓋板)前[，,]/u,'temporal',/(?:關閉|蓋上)\s*(?:Buffer|緩衝腔)\s*(?:上蓋|蓋板)(?:之?後|以後)|尚未完成/u);
 // The moisture requirement prohibits dripping, not all wetting.
 const moisture=/\bensure (?:the )?items are only lightly dampened and not dripping with DI water\b/iu;
 if(moisture.test(source)){
  const match=target.match(/(?:只|僅)(?:要|需)?(?:微濕|稍微沾濕)[，,；]?\s*(?:不得|不可|勿|不要|切勿)滴(?:去離子)?水/u);
  if(!match)result.invalid=true;else result.polarity+=operationalPolarity(match[0],true);
 }
 // A relative clause restricts optional additional parts to those already
 // processed in the existing procedure, not all parts.
 pair(/\badditional parts if normally scrubbed using your current procedure\b/iu,
 /(?:現行|既有|目前的)程序(?:通常|平常)(?:也)?(?:會|須|需)?刷洗的其他(?:零件|部件)/u,'conditional',/任何其他(?:零件|部件)|全部其他(?:零件|部件)/u);
 // A key point not to let wet deposition dry is a prohibition in Chinese.
 const wetDry=/\b(?:key point is (?:to not|not to) let|do not let|ensur(?:e|ing) not to let) the wet deposition dry onto the chamber wall\b/giu;
 const matches=[...source.matchAll(wetDry)];
 if(matches.length){
  // A prohibition can read 不要讓, 務必避免 or 確保…不會 in
  // natural Traditional Chinese. Require the actual wet residue and wall;
  // absence or reversal is a real semantic failure, not a typography gate.
  const zh=/(?:不得|不可|不要|切勿)讓(?:濕潤的|還濕的|未乾的)沉積物乾(?:在|附著於)腔室(?:內)?壁|(?:務必)?避免(?:讓)?(?:濕潤的|還濕的|未乾的)沉積物乾(?:在|附著於)腔室(?:內)?壁|確保(?:濕潤的|還濕的|未乾的)沉積物不會在腔室(?:內)?壁乾(?:掉|燥)?/gu;
  const hits=[...target.matchAll(zh)];
  if(hits.length!==matches.length||/(?:允許|可以)(?:讓)?(?:濕潤的|還濕的|未乾的)沉積物乾/u.test(target))result.invalid=true;
  else result.polarity+=hits.reduce((n,m)=>n+operationalPolarity(m[0],true),0)-matches.reduce((n,m)=>n+operationalPolarity(m[0],false),0);
 }
 return result;
}
// A standalone affirmative decision to perform an operation is whether,
// not an if-trigger. No competing or trailing conditional clause can use
// this alias to omit its actual condition.
function operationalChoiceIfCount(source,target){
 // The scanner's displayed XY origin is an exhaustive choice of start,
 // center or end, not a conditional safety action. Accept only the same
 // three authored positions in the same order and the exact XY owner.
 const originChoice=/^(?:[a-z]\.\s+)?Show position:\s*Determine if the origin in the XY screen is the start, center, or end of a scan\.$/iu;
 if(originChoice.test(source)){
  const zh=/^(?:[a-z]\.\s*)?顯示位置(?:（Show position）|\(Show position\))?[：:]\s*(?:決定|判斷|確認|判定)\s*XY\s*畫面(?:中)?的原點(?:是|為|位於)掃描(?:的)?起點[、，,]中心(?:點)?(?:或|還是)終點。$/u;
  return zh.test(target)&&printedNumericInvariant(source,target).exact&&exactBrandOrder(source,target)?1:0;
 }

 const en=/^You must first decide if you want to perform ([^,.!?]+)\.$/iu;
 const zh=/^(?:您|你)?必須先決定是否要?[^，。！？]+。$/u;
 return en.test(source)&&zh.test(target)&&[...source.matchAll(/\bif\b/giu)].length===1&&[...target.matchAll(/是否/gu)].length===1&&!/[不無未沒]/u.test(target)&&!/(?:如果|若|假如|倘若)/u.test(target)&&printedNumericInvariant(source,target).exact&&exactBrandOrder(source,target)?1:0;
}
// The exact automatic wafer orientation role removes an optional manual
// prerequisite, not a safety prohibition. The following authored machine
// action must remain present. Other do-not conditions still count normally.
function automaticOrientationOptionalRole(source,target){
 const from=/\bthe wafers do not have to be oriented prior to loading, the system will orient them automatically\./iu;
 if(!from.test(source))return {count:0,alias:0};
 const m=target.match(/(?:載入|裝載)前[，,]?\s*(不必|無須|無需|不需要)(?:先)?(?:對)?晶圓進行定向[，,；]\s*系統(?:會|將)?自動(?:完成|進行)?(?:晶圓)?定向。/u);
 if(!m)return {count:-1,alias:0};return {count:1,alias:m[1]==='不需要'?1:0};
}
// Inactivity is a state condition, not an imperative prohibition. The
// source/target both identify the unused interval and any authored on/off
// state. Only the corresponding generic Chinese negation count is mapped.
function inactiveEquipmentCondition(source,target){const en=/\b(?:when|while)\s+(?:(?:it|they)\s+(?:is|are)\s+)?not in use\b/giu,zh=/(?:在)?(?:不使用|未使用|未啟用|閒置|停用)(?:之)?時/gu;const from=[...source.matchAll(en)],to=[...target.matchAll(zh)];if(!from.length)return /\b(?:when|while)\s+(?:(?:it|they)\s+(?:is|are)\s+)?in use\b/iu.test(source)&&to.length?-1:0;if(from.length!==to.length)return -1;const states=[...source.matchAll(/\b(?:left|kept|remain(?:s|ed)?)\s+(on|off)\b/giu)].map(m=>m[1].toLowerCase());if(states.length){const actual=[...target.matchAll(/(?:維持|保持|保留|一般)\s*(?:在)?(關閉|停止|關掉|開啟|開著|運轉|啟動)/gu)].map(m=>/關閉|停止|關掉/u.test(m[1])?'off':'on');if(!sameRoles(states,actual))return -1;}return to.reduce((n,m)=>n+operationalPolarity(m[0],true),0);}
const sameRoles=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Not reachable is an actual passive inability, distinct from a directive.
function passiveReachability(source,target){const from=[...source.matchAll(/\b(still\s+)?not reachable\b/giu)],to=[...target.matchAll(/(仍|依然|尚)?無法(?:觸及|接觸|碰觸|到達|抵達)/gu)];if(!from.length)return 0;if(from.length!==to.length||from.some((m,i)=>Boolean(m[1])!==Boolean(to[i][1])))return -1;return to.reduce((n,m)=>n+operationalPolarity(m[0],true),0);}

// Natural operational role equivalence is tied to the original clause
// and its actual action / object, never arbitrary counts or modal inversion.
const potentialReach=/\bmay not (?:be able to )?(?:effectively )?reach\b/giu;
const potentialReachZh=/(?:可能|或許|也許)(?:仍)?(?:無法|未能|不能)(?:有效)?(?:觸及|接觸|碰觸|到達)/gu;
export function projectPotentialReachability(source,target,terms=null){
 if(typeof source!=='string'||typeof target!=='string'||[...source.matchAll(potentialReach)].length!==1||[...target.matchAll(potentialReachZh)].length||
  terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&/\b(?:may|reach|able)\b/iu.test(k)))return target;
 const hits=[...target.matchAll(/無法(?:有效)?(?:觸及|接觸|碰觸|到達)/gu)];
 if(hits.length!==1||/(?:絕對|必定|一定|完全)無法/u.test(target))return target;
 const hit=hits[0];return target.slice(0,hit.index)+'可能'+target.slice(hit.index);
}
function exactNaturalOperationalRoles(source,target){
 const result={before:0,after:0,conditional:0,temporal:0,polarity:0,negativeAlias:0,until:0,invalid:false};
 const paired=(en,zh,role,check=()=>true)=>{
  if(!en.test(source))return;
  if(!zh.test(target)||!check()){result.invalid=true;return;}
  result[role]++;
 };
 // Ordinary no-necessity and protective caution should be checked by
 // their actual meanings, not by a raw English/Chinese negation count.
 const optionalClean=/\b(?:no need to|need not) clean\b/giu;
 const optionalRows=[...source.matchAll(optionalClean)];
 if(optionalRows.length){
  const hits=[...target.matchAll(/(?:不需要|不需|不用|不必|無需|無須|毋須|毋庸)\s*(?:再|進行|另外|作)*\s*(?:清潔|清洗)/gu)];
  if(hits.length!==optionalRows.length){result.invalid=true;return result;}
  result.polarity+=hits.reduce((n,m)=>n+operationalPolarity(m[0],true)-1,0);
 }
 const excessWater=/\bensure not to put excessive DI water on (?:the )?chamber body\b/iu;
 if(excessWater.test(source)){
  const hits=target.split(/[。；;]/u).filter(c=>/(?:去離子水|DI water)/iu.test(c)&&/(?:腔室本體|腔室本身|腔室主體)/u.test(c)&& /(?:切勿|不可|不得|不要|勿|避免)[^。；]{0,45}(?:過多|過量|太多|過度)/u.test(c));
  if(hits.length!==1){result.invalid=true;return result;}
  result.polarity+=operationalPolarity(hits[0],true);
 }
 const cautionSeal=/\bbe careful of the o[-’']?ring seal\b/iu;
 if(cautionSeal.test(source)){
  const clauses=target.split(/[。；;]/u).filter(c=>/(?:注意|小心|留意|避免)/u.test(c)&&/(?:O[- ]?ring|O型|O 形|O形)[^。；，,]{0,16}(?:密封|密封圈|密封環)/iu.test(c));
  if(clauses.length!==1){result.invalid=true;return result;}
  result.polarity+=operationalPolarity(clauses[0],true);
 }
 const possible=[...source.matchAll(potentialReach)];
 if(possible.length){
  const found=[...target.matchAll(potentialReachZh)];
  if(found.length!==possible.length||possible.some((m,i)=>/effectively/iu.test(m[0])&&!/有效/u.test(found[i][0]))){result.invalid=true;return result;}
  result.polarity+=found.reduce((n,m)=>n+operationalPolarity(m[0],true),0);
 }
 const aliasOnly=(en,zh,role,check=()=>true)=>{if(en.test(source)&&zh.test(target)&&check())result[role]++;};
 // Complete current equipment roles with equivalent Chinese temporal forms.
 // These patterns bind the action, equipment and order, not mere word counts.
 aliasOnly(/^\d+\.\s*When the deposition is done,? move the wafer back into the load lock[.]?$/iu,
 /^(?:\d+\.\s*)?(?:薄膜)?沉積完成後[，,]\s*(?:請)?將晶圓(?:移回|送回)(?:真空裝載室|裝載鎖腔室|裝卸載鎖腔)[。.]?$/u,'temporal',()=>printedNumericInvariant(source,target).exact);
 aliasOnly(/^(?:For\s+)?depositions greater than \d+(?:\.\d+)?\s*(?:um|μm|µm), the wafer must be removed for a chamber clean after every \d+(?:\.\d+)?\s*(?:um|μm|µm) of deposition[.]?$/iu,
 /^沉積(?:厚度)?超過\s*\d+(?:\.\d+)?\s*(?:um|μm|µm)\s*時[，,]\s*每沉積\s*\d+(?:\.\d+)?\s*(?:um|μm|µm)\s*(?:必須|須)取出晶圓並清潔腔室[。.]?$/u,'after',()=>printedNumericInvariant(source,target).exact);
 aliasOnly(/^\d+(?:\.\d+)+ Chamber Pump Down - Make sure that chamber is pumped down before turning on the lamps[.]?$/u,
 /^\d+(?:\.\d+)+\s*腔室抽真空[：:－-]\s*(?:務必)?確認腔室已完成抽真空後才可開啟燈管[。.]?$/u,'before',()=>printedNumericInvariant(source,target).exact);
 // Where this exact source explicitly prohibits removing the sample
 // before the named loading control moves the chuck out, the Chinese
 // "must first ... only then" is the same negative order, not permission
 // for either action in the opposite order.
 const sample=/^Do not remove the sample without first moving the chuck out by selecting MAN LOAD[.]?$/u;
 if(/^Remove the sample without first moving the chuck out by selecting MAN LOAD[.]?$/iu.test(source)&&/必須先選擇\s*MAN LOAD/u.test(target)){result.invalid=true;return result;}
 if(/^\d+(?:\.\d+)+ Chamber Pump Down - Make sure that chamber is pumped down after turning on the lamps[.]?$/u.test(source)&&/腔室已完成抽真空後才可開啟燈管/u.test(target)){result.invalid=true;return result;}
 if(/\bClose the reticle box and make sure it is secured after lifting\./u.test(source)&&/關閉光罩盒並確認固定後才可提起/u.test(target)){result.invalid=true;return result;}
 if(sample.test(source)&&/^必須先選擇\s*MAN LOAD（手動裝載）[，,]\s*等(?:夾盤（Chuck）|夾盤)移出後[，,]\s*才能取下樣品[。.]?$/u.test(target)&&printedNumericInvariant(source,target).exact)result.negativeAlias++;
 const doorway=/^Do not open the door until this motion is completed[.]?$/iu;
 if(doorway.test(source)&&/^(?:此|該)動作完成前(?:不得|切勿|不可|禁止)(?:開啟|打開)門[。.]?$/u.test(target))result.until++;
 // One complete conditional staff inquiry. Do not treat "not sure"
 // as a second standalone prohibition or omit the duty to ask staff.
 const uncertainty=/\bIf you are not sure about a wafer please ask a staff member[.]?$/iu;
 if(uncertainty.test(source)&&/若無法確認晶圓狀況[，,]\s*請詢問工作人員[。.]?$/u.test(target))result.polarity++;
 // Explicit complete lamp protection permits an equivalent mandatory
 // wait expressed in the target. Source C is still printed separately.
 aliasOnly(/^C\. Warning! Do not energize lamps before chamber is pumped down!$/u,
 /^C[。.][ \t]*警告！燈管不得先通電，必須等到腔室完成抽真空！$/u,'before');
 // A closed, separately meaningful safety clause: secure the reticle box
 // before lifting, without imposing a second target temporal word.
 aliasOnly(/\bClose the reticle box and make sure it is secured before lifting\./u,
 /關閉光罩盒並確認固定後才可提起[。.]?/u,'before');
 // Descriptive design capability is not a prohibition. The source's
 // does-not-need role and the target's explicit absence of necessity
 // must refer to the same wafer-mark inclusion action.
 const optionalMarks=/\bthe user does not need to include wafer marks in their pattern design\b/iu;
 if(optionalMarks.test(source)){
  const equivalent=target.match(/使用者(?:不必|無須|無需|不需要)(?:(?:將)?晶圓標記(?:納入|包含在|加入)(?:圖案|圖形)設計|在(?:圖案|圖形)設計中(?:加入|納入|包含)晶圓標記)/u);
  if(!equivalent){result.invalid=true;return result;}
  result.polarity+=operationalPolarity(equivalent[0],true);
 }
 // Complete source-bound X-Y scan-window interaction. The Chinese
 // location context is a valid while-clause, not a different control.
 aliasOnly(/^\d+(?:\.\d+)+ To change the scan length while in the X-Y window, click and drag the cursor over the feature to be scanned\. See Figure \d+, XY Window\.$/u,
 /^\d+(?:\.\d+)+\s*若要在\s*X-Y\s*視窗改變掃描長度[，,]\s*點選並拖曳游標跨越要掃描的特徵[。.]\s*參見圖\s*\d+（XY\s*視窗）[。.]?$/u,'temporal',()=>printedNumericInvariant(source,target).exact);
 // A complete operation followed by a named wipe, then a genuinely
 // optional bake. The source's bare completion is not an extra action.
 paired(/^When complete,? wipe (?:the )?(?:quartz piece|quartz plate|quartz part) with [^.;!?]+, then bake if possible[.]?$/iu,
 /^(?:完成後|完畢後)[，,][^。；;]*擦拭[^。；;]*(?:石英零件|石英片|石英部件|石英件)[^。；;]*[；;，,]\s*(?:若可行|如果可行|如有可能|若可以)(?:[，,]\s*(?:再|接著)|則|便|就)(?:進行)?(?:烘烤|烘焙)/u,'temporal');
 // Waiting for a named initialization is a prerequisite to selecting
 // a menu option, not selecting first and subsequently waiting.
 paired(/^(?:\d+\.\s*)?Wait for the (?:system|controller|software) to initialize before selecting a menu option[.]?$/iu,
 /^(?:\d+\.\s*)?等待(?:系統|控制器|軟體)(?:完成初始化|初始化完成)後[，,]\s*(?:再|才)(?:選擇|選取)(?:選單|功能表)(?:項目|選項)[。.]?$/u,'before');
 // Independent physical motion: straight lowering and no tilt.
 const tilt=/\blower(?:ing)? (?:it|the (?:box|part|component|assembly)) straight down without tilting (?:it|the (?:box|part|component|assembly))\b/iu;
 if(tilt.test(source)){
  const noTilt=[...target.matchAll(/(?:切勿|不得|不要|不可|不應|勿)傾斜|(?:保持)?不傾斜/gu)];
  if(noTilt.length!==1||!/(?:垂直(?:向下|往下)|直直(?:向下|往下))/u.test(target)){result.invalid=true;return result;}
  result.polarity+=operationalPolarity(noTilt[0][0],true);
 }
 // Finished-work condition on actual storage, not pre-operation storage.
 paired(/(?:\b(?:reticle box|mask box|cassette|protective cover) should be stored on (?:the )?(?:stepper|tool|equipment) when finished|\bwhen finished, (?:the )?(?:reticle box|mask box|cassette|protective cover) should be stored on (?:the )?(?:stepper|tool|equipment))[.!]?$/iu,
 /(?:完成後|作業完畢後)[，,]?\s*(?:應|要|宜|須)(?:將)?(?:光罩盒|光罩匣|晶圓匣|防護蓋|保護蓋)(?:存放|放置|放回)在(?:步進式曝光機|設備|機台)上/u,'temporal');
 // A visibility-gated UI choice requires exclusive selection only when
 // the printed alignment marks are actually visible in the specified area.
 paired(/\bonly if [^.!?]{0,160}marks will be visible within (?:the )?dark gray areas shown in (?:the )?alignment definition diagram/iu,
 /(?:僅|只)(?:能)?在[^。；]{0,150}(?:標記|Marks)[^。；]{0,150}(?:深灰色區域)[^。；]{0,80}(?:可見|看得見)時[，,]\s*才(?:可|能)(?:選取|選擇)/u,'conditional');
 // A complete contamination prohibition names each prohibited printed
 // material; its noun-led English "No" is an operational prohibition.
 if(/\bNo photoresist, gold or copper\./u.test(source)){
  const excluded=[...target.matchAll(/(?:禁止|不得|不可)\s*(?:有|使用)?光阻[、，,]\s*金(?:或|及|和)銅[。.]?/gu)];
  if(excluded.length!==1){result.invalid=true;return result;}
  result.polarity+=1;
 }
 // The condition of a component never previously removed and cleaned
 // is preserved by 從未; demanding an extra 前 would change natural wording.
 paired(/\bif (?:the )?lift ring has not been removed and cleaned before\b/iu,
 /(?:若|如果|倘若)升降環(?:（Lift Ring）|\s*\(Lift Ring\))?(?:從未|未曾|尚未)拆下(?:並|再)?清潔/u,'before');
 // A completed scrub on the same named lift ring is a prerequisite, not
 // simultaneous handling. Do not give temporal credit to 完成前.
 paired(/^when scrub of (?:the )?lift ring is complete,\s*[^,]/iu,
 /^升降環(?:（Lift Ring）|\s*\(Lift Ring\))?刷洗(?:完畢|完成)後[，,]/u,'temporal');
 // Repeated deposition every measured 1um is a temporal trigger, not an
 // inclusive maximum or one isolated cleaning. Whole numeric invariants
 // separately retain strict comparison and every repeated quantity.
 paired(/\bmaximum deposition in a single run is \d+(?:\.\d+)?\s*(?:um|μm|µm)\. For depositions greater than \d+(?:\.\d+)?\s*(?:um|μm|µm), the wafer must be removed for a chamber clean after every \d+(?:\.\d+)?\s*(?:um|μm|µm) of deposition[.]?$/iu,
 /最大沉積(?:厚度)?(?:為|是)\s*\d+(?:\.\d+)?\s*(?:um|μm|µm)[。.]\s*沉積(?:厚度)?超過\s*\d+(?:\.\d+)?\s*(?:um|μm|µm)\s*時[，,]\s*每沉積\s*\d+(?:\.\d+)?\s*(?:um|μm|µm)\s*(?:必須|須)取出晶圓並清潔腔室/u,'after',()=>printedNumericInvariant(source,target).exact);
 return result;
}
// Ordinary descriptive capability and natural condition clauses are not
// imperative prohibitions. Match the stated limit and corresponding object.
// Source-scoped lithography contrast and coordinated incompatibility.
 // A contrast is not a requirement for simultaneous operation. A second
 // coordinated "nor can" is a real second prohibition, not a redundant glyph.
function descriptiveEquipmentRoles(source,target){
 let temporal=0,polarity=0,alias=0,invalid=false;
 const pair=(en,zh,kind)=>{if(!en.test(source))return;const match=zh.exec(target);if(!match){invalid=true;return;}if(kind==='contrast'||kind==='completed-export')temporal++;else {polarity++;if(kind==='capability'&&!operationalPolarity(match[0],true))alias++;}};
 pair(/\bDUV photoresists cannot be used with i-line or g-line exposure tools, nor can i-line or g-line resist be used at 248nm\b/iu,
 /DUV\s*光阻(?:不可|不得|禁止)用於\s*i-line\s*(?:或|及)\s*g-line\s*曝光設備[，,；;]\s*i-line\s*(?:或|及)\s*g-line\s*光阻(?:也|亦)?(?:不可|不得|禁止)用於\s*248\s*nm/u,'polarity');
 pair(/\bGCA steppers both use a 5[”"] reticle while the ASML uses a 6[”"] reticle/iu,
 /GCA\s*步進曝光機(?:都|皆|均)使用\s*5\s*[”"吋]\s*光罩[，,；;]\s*(?:而|相較之下|但)\s*ASML\s*使用\s*6\s*[”"吋]\s*光罩/u,'contrast');
 pair(/\beach exposure has a different focus value while all die have the same dose value/iu,
 /每次曝光(?:具有|使用|採用|對應)(?:不同|各異)(?:的)?(?:焦點|對焦)值[，,；;]\s*(?:而|但)所有晶粒(?:的)?(?:曝光)?劑量值(?:均|皆|都)?相同/u,'contrast');
 pair(/\barrays shown follow the GCA protocol, while the ASML software works somewhat differently/iu,
 /(?:所示|圖中)(?:的)?陣列(?:遵循|依照|採用)\s*GCA\s*(?:規則|協定|程序)[，,；;]\s*(?:而|但)\s*ASML\s*軟體(?:運作|操作)(?:略有|稍有|稍微)不同/u,'contrast');
 pair(/\buse of optical microscopes, while for DUV processing the use of SEM inspection is required/iu,
 /(?:使用|包括|包含)\s*光學顯微鏡[^。；;]*[，,；;]\s*(?:而)?\s*DUV\s*製程(?:則)?(?:需|須|必須)(?:要)?使用\s*SEM\s*檢查/u,'contrast');
 pair(/\ba key on the left side of the die has a negative X Key Offset value, while a key on the right side of the die has a positive X key offset\b/iu,
 /晶粒左側的(?:對準標記|Key)(?:具有|為)負\s*X\s*Key Offset(?:（[^）]+）)?\s*值[，,；;]\s*(?:而|但)右側的(?:對準標記|Key)(?:則)?(?:具有|為)正\s*X\s*Key Offset\s*值/u,'contrast');
 pair(/\bcontact mask aligners could not achieve adequate alignment across wafers\b/iu,
 /接觸式光罩對準機(?:無法|未能|不能)(?:獲得|達到|實現)(?:足夠(?:的)?\s*(?:整片|全片)?晶圓對準(?:精度|準確度)|晶圓各位置(?:所需|必要)(?:的)?對準(?:精度|準確度))/u,'capability');
 pair(/\bno ability to compensate for scaling and orthogonality changes caused by processing or introduced by mask making variations\b/iu,
 /(?:(?:無法|未能|不能)補償(?:製程(?:造成|導致)|製程變異)(?:或|及)光罩製作(?:差異|變異)(?:引入|造成|導致)(?:的)?(?:比例|縮放)(?:與|及|和)正交性變化|(?:不具備|沒有|缺乏)補償製程(?:或|及)光罩製作(?:差異|變異)(?:引入|造成|導致)(?:的)?(?:比例|縮放)(?:與|及|和)正交性變化(?:的)?能力)/u,'capability');
 pair(/\bwhen the CAD data is exported as a GDSII file any layer names will be lost\b/iu,
 /CAD\s*資料(?:匯出|輸出)(?:成|為|至)\s*GDSII\s*檔案(?:之)?後[，,]\s*(?:所有|任何)圖層名稱(?:都|皆|均)?(?:會|將)遺失/u,'completed-export');
 pair(/\bFoamtec's specially designed RPS Kit products are tailored for cleaning heavy buildup, while their specialty tools make it easy to access the RPS edge and ignitor areas/iu,
 /Foamtec\s*(?:專門|專為|特別)(?:設計)?的\s*RPS\s*清潔套(?:組|件)(?:適合|專供|用於)(?:清除|清潔|去除)大量堆積物[，,；;]\s*(?:而)?專用工具(?:可|能|可輕鬆|能輕鬆)(?:接觸|到達|深入)\s*RPS\s*邊緣(?:和|及|與)點火器(?:部位|區域)/u,'contrast');
 return {temporal,polarity,alias,invalid};
}
function descriptiveProseRoles(source,target){
 let polarity=0,conditional=0,preference=0,invalid=false;
 const role=(en,zh)=>{if(en.test(source)){if(zh.test(target))polarity++;else invalid=true;}};
 role(/\bno true curves were possible\b/iu,/(?:無法|不能|無法實現|不能形成)(?:形成|製作|產生|實現)?真正(?:的)?曲線/u);
 if(/\btoo large to determine the final values\b/iu.test(source)){
  // This is the measurement-resolution limit, not an imperative. Natural
  // Chinese may say the step is insufficient to determine the value rather
  // than 'cannot determine'. Count only an actual operational polarity if
  // that equivalent target wording itself carries one.
  const limitation=target.match(/(?:太大|過大)[^。；]{0,24}(?:無法|不能|不足以)(?:確定|決定|判定)最終(?:數)?值/u);
  if(limitation)polarity+=operationalPolarity(limitation[0],true);else invalid=true;
 }
 if(/\bparticularly if there is surface roughness\b/iu.test(source)&&/尤其(?:是)?表面粗糙(?:之)?時/u.test(target))conditional++;
 if(/\bonly (?:be used )?if there is a transparent layer more than [\d.]+μm thick, or if the substrate itself is transparent\b/iu.test(source)){
  if(/僅在透明層厚度(?:超過|大於)[^，。；]+[，、]?\s*或基材本身透明(?:之)?時/u.test(target))conditional+=2;
  else invalid=true;
 }
 if(/\bNo backside coated wafers, only wafers with clean backs may be processed in this tool\b/iu.test(source)){
  if(/(?:禁止|不可|不得)使用背面有鍍膜的晶圓[^。；]*[。；][^。；]*(?:僅能|只能)處理背面乾淨的晶圓/u.test(target))polarity++;
  else invalid=true;
 }
 if(/\bNo polyimide or SU8 may be processed in this tool\b/iu.test(source)){
  if(/(?:禁止|不可|不得)處理聚醯亞胺或 SU8/u.test(target))polarity++;
  else invalid=true;
 }
 if(/\bquick test that is done without a job\b/iu.test(source)){
  if(/(?:不使用|不用|無須|不必)(?:建立)?作業即可執行[^。；]*快速測試/u.test(target))polarity+=operationalPolarity(target.match(/(?:不使用|不用|無須|不必)(?:建立)?作業/u)?.[0]??'',true);
  else invalid=true;
 }
 if(/\bdo not expect scrubpad and sponge to appear loaded with deposition\b/iu.test(source)){
  if(/研磨墊及海綿看起來(?:未必|不一定)會附著大量沉積物/u.test(target)&&/仍(?:務必|應|須)[^。；]{0,40}清除[^。；]{0,45}沉積物/u.test(target))preference++;
  else invalid=true;
 }
 if(/\bdo not want to send any other wafers through the system\b/iu.test(source)){
  if(/不(?:希望|想(?:要)?)其他晶圓(?:進入|通過|送入)系統/u.test(target))preference++;
  else invalid=true;
 }
 if(/\buntil all MiraWIPES® no longer remove any more deposition\b/iu.test(source)){
  if(/(?:直到|直至)[^。；]{0,75}(?:無法再|再也無法|不再)(?:擦下|擦除|擦掉|去除|清除)(?:任何|更多)?沉積物/u.test(target)){
   if(/(?:直到|直至)[^。；]{0,75}(?:無法再|再也無法)(?:擦下|擦除|擦掉|去除|清除)(?:任何|更多)?沉積物/u.test(target))polarity++;
  }else invalid=true;
 }
 return {polarity,conditional,preference,invalid};
}
export function conditionScreen(source,target,adjacent=null){
 // Preserve the complete printed destination; a different URL path is
 // not a wording variation. For an instructional-video link, preserve the
 // requested viewing action and purpose, without fixing a single phrase.
 const urls=t=>[...t.matchAll(/https?:\/\/[^\s<>"'，。；！？、）】]+/giu)].map(m=>m[0].replace(/[.,;!?)]$/u,''));
 const sourceUrls=urls(source);if(sourceUrls.length&&JSON.stringify(sourceUrls)!==JSON.stringify(urls(target)))return false;
 if(/^view\b[^.!?]{0,100}\binstructional videos?\b/iu.test(source)&&(!/(?:教學|操作說明|指導|指南)/u.test(target)||!/(?:影片|視頻|視訊|錄影)/u.test(target)||!(/(?:觀看|瀏覽|查看|查閱|觀賞|參考|閱覽|觀閱)/u.test(target)||/^\s*(?:操作|使用|實作)?(?:教學|操作說明|指導|指南)(?:影片|視頻|視訊|錄影)\s*[：:]\s*https?:\/\//u.test(target))))return false;
 // Check actual operational meaning, not matching sentence length,
 // emphasis geometry or a single Chinese spelling. In particular a safety
 // instruction cannot become a generic phrase, and an imperative cannot
 // become an optional question. Allow ordinary Taiwanese alternatives.
 if(/\bsafety guidelines?\b/iu.test(source)&&!/(?:安全|安衛)/u.test(target))return false;
 if(/\bthorough and effective\b/iu.test(source)&&(!/(?:徹底|完整|全面|充分|確實)/u.test(target)||!/(?:有效|成效|確實)/u.test(target)))return false;
 if(/^\s*(?:\d+(?:\.\d+)*[.)]?\s+)?(?:go to|select|click|press|perform)\b/iu.test(source)&&!/[?？]/u.test(source)&&/(?:嗎|呢|是否要)\s*[?？]/u.test(target))return false;
 if(maintenanceRoleMeaningContradiction(source,target))return false;
 // A completed-work condition is not interchangeable with an unfinished/before condition.
 if(/\bwhen\s+(?:(?:you|the\s+operator)\s+(?:are|is)\s+)?finished\b/iu.test(source)&&/(?:尚未完成|還未完成|未完成時|完成前|完成之前|完成以前)/u.test(target))return false;
 // Explicit inability is not a prohibition. Preserve the established
 // polarity count and require the corresponding inability wording only
 // when this exact English role is present; other sources retain old rules.
 const ceased=noLongerAbilityRole(source,target);if(ceased<0)return false;
 const ceasedIdioms=ceased?[...target.matchAll(/不再(?=[ \t]*(?:從腔室(?:內|中)?[ \t]*)?(?:擦下|擦除|擦掉|去除|清除|移除|除去))/gu)].length:0;
 const fit=[...source.matchAll(physicalFitInability)].length,inability=[...source.matchAll(/\b(?:not\s+able\s+to|will\s+not\s+be\s+able\s+to)\b/giu)].length+ceased,aliases=(inability+fit?[...target.matchAll(/未能|不能/gu)].length:0)+ceasedIdioms;
 if(fit&&[...target.matchAll(/(?:無法|未能|不能)[ \t]*(?:進入|穿過|放入|置入|裝入|嵌入)/gu)].length<fit)return false;
 if(inability+fit&&[...target.matchAll(/無法|未能|不能/gu)].length+ceasedIdioms<inability+fit)return false;
 const preference=conditionalNoVariationPreference(source,target),absentBarcode=conditionalAbsentPrintedBarcode(source,target);if(preference<0||absentBarcode<0)return false;
 const noConditioning=exactNoRecoveryConditioning(source,target);if(noConditioning<0)return false;
 const eliminatedUse=exactEliminatedMaterialUse(source,target);if(eliminatedUse<0)return false;
 const natural=naturalMaintenanceConditions(source,target),exactNatural=exactNaturalOperationalRoles(source,target),orientation=automaticOrientationOptionalRole(source,target),inactive=inactiveEquipmentCondition(source,target),unreachable=passiveReachability(source,target);if(natural.invalid||exactNatural.invalid||orientation.count<0||inactive<0||unreachable<0)return false;
 // Availability and necessity are distinct engineering conditions.
 // A material is used if obtainable, not whenever the operator considers it necessary.
 if(/^\s*if available\s*[,，]/iu.test(source)){
  const clause=target.split(/[，,。；;!?！？]/u,1)[0];
  if(!/(?:如|若|如果|倘若|假如)\s*(?:有|可|能|取得|備有|能夠取得|現場有|現場備有)/u.test(clause)||/(?:有需要|必要|需求)/u.test(clause))return false;
 }
 const prose=descriptiveProseRoles(source,target),lithography=descriptiveEquipmentRoles(source,target);if(prose.invalid||lithography.invalid)return false;
 // Actual care-not-to-touch surface caution: match both the affirmative
 // avoidance and explicit negative Chinese forms without guessing polarity.
 let reticleCarePolarity=0;
 if(/\b(?:use care|take care|be careful) not to touch the surface of the reticle\b/iu.test(source)){
  const care=target.match(/(?:勿|不要|不得|禁止|不可|不應|避免)(?:觸碰|碰觸|接觸)光罩(?:的)?表面/u);
  if(!care)return false;reticleCarePolarity=operationalPolarity(care[0],true);
 }
 // An explicitly allowed sample-material list followed by “may not use”
 // is a prohibition, not speculative inability. Preserve both materials,
 // the forbidden holder types, the stage and the prohibition in order.
 const materialRestriction=/\bonly flat wafers and flat glass are allowed[.]\s*you may not use dishes or other holders on the stage[.]/iu.test(source);
 const materialTarget=materialRestriction?target.match(/(?:僅|只)(?:可|能|允許|限)[^。；]{0,12}平整(?:的)?晶圓(?:及|與|和|或)(?:平板|平整(?:的)?)玻璃[^。；]{0,6}[。；]\s*(?:(?:不得|不可|禁止|切勿|勿)在(?:樣品)?載台(?:上)?使用|(?:樣品)?載台(?:上)?(?:不允許|不得|不可|禁止)使用)(?:皿盤|盤皿|容器|培養皿)(?:或|及|以及)(?:其他)?(?:樣品)?固定座/u):null;
 if(materialRestriction&&!materialTarget)return false;
 const materialAlias=materialTarget&&operationalPolarity(materialTarget[0],true)===0?1:0;
 const sourceCount=operationalPolarity(source,false)+(materialRestriction?1:0)+reticleCarePolarity+lithography.polarity+prose.polarity-prose.preference+fit+ceased-preference-absentBarcode+noConditioning+eliminatedUse+natural.polarity+inactive+unreachable+exactNatural.polarity-exactNatural.negativeAlias,targetCount=operationalPolarity(target,true)+materialAlias+aliases+orientation.alias+lithography.alias;
 const completedWhen=Math.max(completedWhenAfterCondition(source,target)+completedUiWhenCondition(source,target),exactCompletedOperationPrefix(source,target))+exactParallelTwistPull(source,target);
 const markerWidth=necessaryMarkerWidthCondition(source,target);
 // The exact marker-width role was already separately specified. A generic
 // optional-action alias cannot authorize increasing a different object (or
 // an explicitly negated action), even when another conditional word exists.
 const markerWidthPresent=/\b(?:width\s+of\s+(?:the\s+)?(?:bar|marker|line)\b[^.;!?]{0,100}\bif\s+necessary\b|if\s+necessary\b[^.;!?]{0,100}\bwidth\s+of\s+(?:the\s+)?(?:bar|marker|line)\b)/iu.test(source);
 if(markerWidthPresent&&!markerWidth)return false;
 const necessaryWidth=Math.max(markerWidth,exactOptionalIfAliasCount(source,target));
 const pumpInquiry=printedPumpStatusInquiry(source,target);if(pumpInquiry<0)return false;
 const navigationInquiry=navigationStepVerificationInquiry(source,target,adjacent);if(navigationInquiry<0)return false;
 const inquiryIf=Math.max(verificationQuestionIfCount(source,target),pumpInquiry,navigationInquiry)+operationalChoiceIfCount(source,target);
 const otherExact=JSON.stringify(directionRoles(source,false))===JSON.stringify(directionRoles(target,true))&&conditions.every(([en,zh],i)=>[...source.matchAll(en)].length-(i===conditions.length-1?preference+orientation.count+absentBarcode+prose.preference+exactNatural.negativeAlias:0)-(i===6?Math.max(completedWhen,natural.temporal,exactNatural.temporal)+lithography.temporal:0)<=[...target.matchAll(zh)].length+(i===0?exactSequentialBeforeCount(source,target)+exactNatural.before:i===1?exactNatural.after:i===2?exactNegativeUntilBeforeCount(source,target)+exactNatural.until:i===5?necessaryWidth+inquiryIf+natural.conditional+exactNatural.conditional+prose.conditional:0))&&
 !(/\bbefore\b/iu.test(source)&&!/\bafter\b/iu.test(source)&&/之後|以後/u.test(target))&&
 !(/\bafter\b/iu.test(source)&&!/\bbefore\b/iu.test(source)&&/之前|以前/u.test(target));
 if(!otherExact)return false;
 if(sourceCount===targetCount)return true; // preserve every old acceptance
 const exactFind=conditionalFindInability(source,target);
 return exactFind>0&&sourceCount===targetCount+exactFind;
}
// Publisher all-capital typography can represent the same reviewed
// consumable identity as its mixed-case trademark spelling. Match only
// established complete branded tokens and preserve each actual trademark.
const exactCaseBrandNames=new Map([['ultrasolv','UltraSOLV'],['scrubtip','ScrubTIP']]);
const canonicalBrandToken=printed=>{const m=printed.match(/^([A-Za-z]+)([®™℠])$/u),known=m&&exactCaseBrandNames.get(m[1].toLowerCase());if(known)return known+m[2];const canonical=approvedBrandTerm(printed);return canonical&&canonical.toLowerCase()===printed.toLowerCase()?canonical:printed;};
export const exactBrandOrder=(source,target)=>{
 const tokenRows=t=>Array.from(t.matchAll(/(?<![A-Za-z0-9-])[A-Za-z][A-Za-z0-9-]{1,}[®™℠](?![A-Za-z0-9-])/gu),m=>({at:m.index,token:canonicalBrandToken(m[0])})),left=tokenRows(source),right=tokenRows(target),tokens=rows=>rows.map(r=>r.token),a=tokens(left),b=tokens(right);
 // English equipment + attachment is naturally modifier-first Chinese.
 // Normalize only an independently spelled w/ / with / fitted role and its
 // exact inverse grammatical construction; neither brand may be swapped in
 // role, dropped, repeated, or moved across another source brand.
 const src=[...source.matchAll(/(?<![A-Za-z0-9-])([A-Za-z][A-Za-z0-9-]{1,}[®™℠])[ \t]+(?:w\/|with|equipped with|fitted with)[ \t]*([A-Za-z][A-Za-z0-9-]{1,}[®™℠])(?![A-Za-z0-9-])/giu)];
 // Comparative fronting is normal Taiwan Chinese: "as compared with
 // B" may lead the translation as "與 B 相比，使用 A …". A/B must
 // remain the exact compared/use roles, each present once; never reorder
 // a list or allow another brand to become the comparison reference.
 if(!src.length){
  if(sameRoles(a,b))return true;
  if(left.length!==2||right.length!==2||a[0]===a[1]||a[0]!==b[1]||a[1]!==b[0])return false;
  const sourceUse=source.slice(0,left[0].at),sourceCompare=source.slice(left[0].at+left[0].token.length,left[1].at),sourceTail=source.slice(left[1].at+left[1].token.length);
  const targetPrefix=target.slice(0,right[0].at),targetUse=target.slice(right[0].at+right[0].token.length,right[1].at);
  return /\b(?:the use of|using|use)\s+(?:the\s+)?$/iu.test(sourceUse)&&/\bas compared (?:with|to)\s*$/iu.test(sourceCompare)&&/^\s*[.!?]?\s*$/u.test(sourceTail)&&/^\s*(?:與|和)\s*$/u.test(targetPrefix)&&/^\s*相比[，,、\s]*使用\s*$/u.test(targetUse);
 }
 const expected=src.map(m=>[canonicalBrandToken(m[1]),canonicalBrandToken(m[2])]),recognized=[...target.matchAll(/(?:裝有|配有|搭載|配備|裝配有)[ \t]*([A-Za-z][A-Za-z0-9-]{1,}[®™℠])[ \t]*的[ \t]*([A-Za-z][A-Za-z0-9-]{1,}[®™℠])(?![A-Za-z0-9-])/gu)];
 const used=new Set();for(const m of recognized){const pair=[canonicalBrandToken(m[2]),canonicalBrandToken(m[1])],matching=expected.flatMap((q,i)=>sameRoles(q,pair)?[i]:[]);if(matching.length!==1||used.has(matching[0]))return false;const start=right.findIndex(r=>r.at===m.index+m[0].indexOf(m[1])),end=right.findIndex(r=>r.at===m.index+m[0].lastIndexOf(m[2]));if(start<0||end!==start+1)return false;used.add(matching[0]);[b[start],b[end]]=[b[end],b[start]];}
 return sameRoles(a,b);
};

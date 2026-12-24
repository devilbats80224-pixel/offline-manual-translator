// Comparisons are intentionally limited to explicit, non-converted units
// and complete commands with well-defined equipment names.
const dimensional=String.raw`(?<![A-Za-z0-9.,])([-+−]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][-+−]?\d+)?)\s*(°\s*[CF]|mTorr|Torr|kPa|MPa|Pa|milliseconds?|ms|seconds?|sec(?:s)?|minutes?|mins?|hours?|hrs?|s|h|毫秒|秒(?:鐘)?|分鐘|分|小時)(?![A-Za-z0-9])`;
const normNum=n=>n.replace('−','-').toLowerCase();
function unit(raw){
 const s=raw.toLowerCase().replace(/\s+/gu,'');
 if(/^°[cf]$/u.test(s))return s;
 if(/^(?:milliseconds?|ms|毫秒)$/u.test(s))return 'ms';
 if(/^(?:s|sec(?:s)?|seconds?|秒(?:鐘)?)$/u.test(s))return 's';
 if(/^(?:mins?|minutes?|分鐘|分)$/u.test(s))return 'min';
 if(/^(?:h|hrs?|hours?|小時)$/u.test(s))return 'h';
 // SI prefixes are case-sensitive: mPa is not MPa.
 return raw;
}
function unitPairs(value){
 const plain=value.normalize('NFKC').replace(/(?<=\d),(?=\d{3}(?:\D|$))/gu,'')
  // Written-out duration aliases are case-insensitive; printed SI symbols remain case-sensitive.
  .replace(/(?<![A-Za-z])(?:milliseconds?|seconds?|minutes?|hours?)(?![A-Za-z])/giu,m=>m.toLowerCase());
 const pairs=[...plain.matchAll(new RegExp(dimensional,'gu'))].map(m=>[normNum(m[1]),unit(m[2])]);
 pairs.push(...[...plain.matchAll(/([攝華])氏\s*([-+−]?(?:\d+(?:\.\d+)?|\.\d+))\s*度/gu)].map(m=>[normNum(m[2]),m[1]==='攝'?'°c':'°f']));
 return pairs;
}
// Reuse the exact current unit parser in ordered generic-draft QA. Its
// spelling equivalences are semantic units only, never numeric conversions.
export function explicitNumberUnitPairs(text){return unitPairs(text).map(pair=>Object.freeze(pair.slice()));}
export function numberUnitConflict(source,candidate){
 const expected=unitPairs(source);
 // Avoid silently changing conversions or expanding ambiguous single-unit
 // ranges. Scope this check to explicit separable value/unit pairs.
 if(new Set(expected.map(x=>x[1])).size<2)return false;
 const got=unitPairs(candidate).map(x=>x.join('|'));
 for(const pair of expected){
  const i=got.indexOf(pair.join('|'));
  if(i<0)return true;
  got.splice(i,1);
 }
 return false;
}
const enPlaces='load lock|cassette|wafer tray|process chamber';
const zhPlaces='真空裝載室|裝卸載鎖腔|裝載鎖定腔|裝載室|晶圓盒|晶圓卡匣|晶圓承盤|晶圓托盤|製程腔室|製程腔';
// Printed technical symbols are identifiers, not prose. Keep the original
// numerical group including sign, decimal, range or tolerance. This check
// compares the literal spelling (case matters) and ignores only white space.
const measurementNumber=String.raw`(?:±[ \t\u00a0]*|[-+−])?(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)(?:[Ee][-+−]?\d+)?`;
const measurementUnit=String.raw`(?:(?:mJ|J|mW|W)\/(?:cm|mm|m)[²³]|N\s*[·⋅-]\s*m|lbf[·⋅-](?:in|ft)|(?:in|ft)[·-]lb|mTorr|Torr|mPa|MPa|kPa|Pa|°\s*[CF]|[μµu]m|nm|mm|cm|km|mL|µL|μL|uL|[kM]?Hz|[km]?W|mA|kV|V|Ω|%|rpm|sccm|mg|kg|min|ms|secs?|s|h|A)`;
const printedPattern=new RegExp(String.raw`(?<![A-Za-z0-9.,])${measurementNumber}(?:\s*(?:±|[-–—~～])\s*${measurementNumber})?\s*${measurementUnit}(?![A-Za-z0-9])`,'gu');
export function printedEngineeringLiteralRanges(text){
 return [...text.matchAll(printedPattern)].map(m=>[m.index,m.index+m[0].length]);
}
function printedPairs(text){
 return printedEngineeringLiteralRanges(text).map(([start,end])=>text.slice(start,end).replace(/\s+/gu,''));
}
const isolatedMeasurement=new RegExp(String.raw`^${measurementNumber}(?:\s*(?:±|[-–—~～])\s*${measurementNumber})?\s*${measurementUnit}$`,'u');
export function isStandalonePrintedNotation(source){
 const text=source.trim();
 return isolatedMeasurement.test(text)||
       /^(?:IPA|5500 TXZ®?\*?|LAM 2300(?: EXELAN FLEX)?|Endura®?\*?|HT\d{3,}[A-Z0-9]*(?:-[A-Z0-9]+){0,3})$/iu.test(text);
}
export function printedMeasurementConflict(source,candidate){
 const current=printedPairs(candidate);
 for(const expected of printedPairs(source)){
   const index=current.indexOf(expected);
   if(index<0)return true;
   current.splice(index,1);
 }
 return false;
}
const transferPattern=new RegExp(String.raw`^(?:(\d{1,3}[.)])\s+)?(?:transfer|move) (?:the )?(wafers?) from (?:the )?(empty )?(${enPlaces}) (?:into|to) (?:the )?(empty )?(${enPlaces})[.]?$`,'iu');
const zhTransfer=new RegExp(String.raw`(?:從|由)\s*(?:空的?|空置的?)?(${zhPlaces})\s*(?:[（(][^）)]{1,48}[）)])?\s*(?:將晶圓|把晶圓)?\s*(?:移入|移到|移至|轉入|轉移到|轉移至|搬到|搬入)\s*(?:空的?|空置的?)?(${zhPlaces})`,'u');
const placeZh={'load lock':'真空裝載室',cassette:'晶圓盒','wafer tray':'晶圓承盤','process chamber':'製程腔室'};
const placeEn={'真空裝載室':'load lock','裝卸載鎖腔':'load lock','裝載鎖定腔':'load lock','裝載室':'load lock',
 '晶圓盒':'cassette','晶圓卡匣':'cassette','晶圓承盤':'wafer tray','晶圓托盤':'wafer tray','製程腔室':'process chamber','製程腔':'process chamber'};
const parseTransfer=source=>source.trim().replace(/\s+/gu,' ').match(transferPattern);
export function transferRoleConflict(source,candidate){
 const a=parseTransfer(source),b=candidate.match(zhTransfer);
 if(!a||!b)return false;
 const from=a[4].toLowerCase(),to=a[6].toLowerCase();
 return from!==to&&placeEn[b[1]]===to&&placeEn[b[2]]===from;
}
export function renderExplicitWaferTransfer(source){
 const match=parseTransfer(source);
 if(!match)return null;
 const [,step,object,emptyFrom,from,emptyTo,to]=match;
 const a=from.toLowerCase(),b=to.toLowerCase();
 if(a===b)return null;
 return (step?step+' ':'')+'將'+(object.toLowerCase()==='wafers'?'這些晶圓':'晶圓')+
   '從'+(emptyFrom?'空的':'')+placeZh[a]+'移入'+(emptyTo?'空的':'')+placeZh[b]+'。';
}
export function renderExplicitTemperatureHold(source){
 const match=source.trim().replace(/\s+/gu,' ').match(/^(?:(\d{1,3}[.)])\s+)?hold (?:the )?(pump|oven|fixture) at ([-+−]?\d+(?:\.\d+)?)\s*°\s*([CF]) for (\d+(?:\.\d+)?) (seconds?|minutes?|hours?)[.]?$/iu);
 if(!match)return null;
 const [,step,object,temp,scale,duration,time]=match;
 const nouns={pump:'幫浦',oven:'烘箱',fixture:'治具'};
 const timeZh={s:'秒',min:'分鐘',h:'小時'};
 return (step?step+' ':'')+'將'+nouns[object.toLowerCase()]+'維持在 '+temp+' °'+scale.toUpperCase()+'，共 '+duration+' '+timeZh[unit(time)]+'。';
}

// Labels are UI text: preserve the exact English caption along with its
// Chinese role. Bind both clicks before accepting; never assign destination
// to the selected wafer or move the safety-qualified form into this rule.
export function renderExplicitWaferMoveMenu(source){
 const text=source.trim().replace(/\s+/gu,' ');
 const m=text.match(/^(?:(\d{1,3}[.):])\s+)?(?:click(?: on)?|select) (?:the|your) wafer and (?:click|select|choose) (Source for move)(?:[.,;]\s*|\s+)(?:then )?(?:click(?: on)?|select) an empty slot in (?:the )?load lock and (?:click|select|choose) (Destination for move)[.]?(?: (repeat for (?:the )?(?:the )?rest of (?:the|your) wafers)[.]?)?$/iu);
 if(!m)return null;
 const [,step,from,to,repeat]=m;
 return (step?step+' ':'')+'點選晶圓，再選「移動來源（'+from+'）」。接著點選真空裝載室的空槽，再選「移動目的地（'+to+'）」。'+
  (repeat?'其餘晶圓也照這個方式處理。':'');
}

// Same menu label has unrelated meanings. Render only complete, source-bound
// roles, and never manufacture a missing clearance instruction.
export function renderScopedHomeSentence(source,scope){
 if(!scope)return null;
 const input=source.trim().replace(/\s+/gu,' ');
 if(/^open the home page from the main menu[.]$/iu.test(input))
  return {text:'從主選單開啟首頁。',caution:false,review:false,verifiedProcedure:true};
 if(scope!=='fab:amat-p5000-chamber-a-teos')return null;
 const text=renderRobotAxisHomeClearance(input);
 return text?{text,caution:true,review:false,verifiedProcedure:true}:null;
}

// One canonical full command, shared by the prior scoped procedure and
// later page-context relations. Neither a shorter command nor an altered
// clearance condition can acquire the approved complete translation.
export function renderRobotAxisHomeClearance(source){
 const input=source.trim().replace(/\s+/gu,' ');
 const axis=input.match(/^(?:(\d{1,3}(?:\.\d{1,3}){1,5}[.]?) )?Select (Home all Robot Axes) and confirm\. Keep clear of wafer handler as it moves\.$/iu);
 if(!axis)return null;
 return (axis[1]?axis[1]+' ':'')+'選擇「'+axis[2]+'」（所有機器人軸歸原點）並確認。晶圓搬送機構移動時，請保持距離。';
}


// The TEOS procedure approval is a document role, not a generic sentence
// translation. Foreign or unscoped PDFs may show an independently composed
// Chinese reading, but cannot borrow the TEOS verified procedure or learn it.
export function renderUnscopedRobotAxisHomeDraft(source,context={}){
 if(context.documentScope==='fab:amat-p5000-chamber-a-teos'||!renderRobotAxisHomeClearance(source))return null;
 const input=source.trim().replace(/\s+/gu,' '),axis=input.match(/^(?:(\d{1,3}(?:\.\d{1,3}){1,5}[.]?) )?Select (Home all Robot Axes) and confirm\. Keep clear of wafer handler as it moves\.$/iu);
 if(!axis)return null;
 return {text:(axis[1]?axis[1]+' ':'')+'選取所有機器人軸歸原點（'+axis[2]+'）並確認。晶圓搬送機構移動時，請遠離。',caution:true,review:true};
}

// Verified positive form of a single equipment interlock. All three
// operations must remain in the same source/target relationship.
export function readExactSampleRemovalInterlock(text){
 const input=text.trim().replace(/\s+/gu,' ').replace(/[.!]$/u,'');
 const m=input.match(/^(?:(\d{1,2}(?:\.\d{1,2}){1,5})\s+)?do not remove the sample without first moving the chuck out by selecting (MAN LOAD)$/iu);
 return m?(m[1]?m[1]+' ':'')+'必須先選擇 '+m[2]+'（手動裝載），等夾盤（Chuck）移出後，才能取下樣品。':null;
}

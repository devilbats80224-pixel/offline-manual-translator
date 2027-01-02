import {measuredWiperInnerPackCount} from './measured-consumable-pack.mjs';
// Comparisons are intentionally limited to explicit, non-converted units
// and complete commands with well-defined equipment names.
// Exact names of already supported printed dimensions; there is no unit
// conversion, prefix case folding, or generic English-word exemption.
const aliases=new Map([
 ['V',['volt','volts','伏特']],['kV',['kilovolt','kilovolts']],['mV',['millivolt','millivolts']],
 ['A',['ampere','amperes','amp','amps','安培']],['mA',['milliampere','milliamperes','milliamp','milliamps']],
 ['W',['watt','watts','瓦特']],['mW',['milliwatt','milliwatts']],['kW',['kilowatt','kilowatts','千瓦','千瓦特']],
 ['Ω',['ohm','ohms','歐姆']],['Hz',['hertz','赫茲']],['kHz',['kilohertz']],['MHz',['megahertz']],
 ['Pa',['pascal','pascals','帕斯卡']],['kPa',['kilopascal','kilopascals']],['MPa',['megapascal','megapascals']],['mPa',['millipascal','millipascals']],
 ['Torr',['torr']],['mTorr',['millitorr']],['bar',['bar','bars']],['psi',['pound per square inch','pounds per square inch','磅力每平方英吋']],
 ['°c',['degree celsius','degrees celsius','攝氏度']],['°f',['degree fahrenheit','degrees fahrenheit','華氏度']],
 ['pm',['picometer','picometers','picometre','picometres','皮米']],['nm',['nanometer','nanometers','nanometre','nanometres','奈米']],['μm',['micrometer','micrometers','micrometre','micrometres','micron','microns','微米']],
 ['mm',['millimeter','millimeters','millimetre','millimetres','毫米']],['cm',['centimeter','centimeters','centimetre','centimetres','公分']],['in',['inch','inches','英吋']],
 ['sccm',['standard cubic centimeter per minute','standard cubic centimeters per minute','standard cubic centimetre per minute','standard cubic centimetres per minute','標準立方公分每分鐘']],
 ['slm',['standard liter per minute','standard liters per minute','standard litre per minute','standard litres per minute','標準公升每分鐘']],
 ['%',['percent','per cent']],['km',['kilometer','kilometers','kilometre','kilometres','公里']],
 ['mL',['milliliter','milliliters','millilitre','millilitres','毫升']],['L',['liter','liters','litre','litres','公升']],['mg',['milligram','milligrams','毫克']],['kg',['kilogram','kilograms','公斤']],
 ['rpm',['revolution per minute','revolutions per minute','轉/分鐘']],['oz',['ounce','ounces','盎司']],
 // Ambiguous customary volumes retain only their exact unit name. Never
 // infer US/imperial volume or convert gallons/barrels into other units.
 ['gallon',['gallon','gallons']],['barrel',['barrel','barrels']],['fluid-ounce',['fluid ounce','fluid ounces','液量盎司']],['gallon',['加侖']],['m',['meter','meters','metre','metres','公尺']],['J',['joule','joules','焦耳']],['mJ',['millijoule','millijoules']],['N·m',['newton meter','newton meters','newton metre','newton metres','newton-meter','newton-meters','牛頓公尺','牛頓米']],['lbf·in',['pound-force inch','pound-force inches']],['lbf·ft',['pound-force foot','pound-force feet']],
].flatMap(([canonical,names])=>names.map(name=>[name,canonical])));
const aliasPattern=names=>[...names].sort((a,b)=>b.length-a.length).map(x=>x.replace(/\s+/g,String.raw`\s+`)).join('|');
const writtenUnit=new RegExp(String.raw`(?<![A-Za-z])(?:${aliasPattern([...aliases.keys()].filter(x=>/^[a-z -]+$/u.test(x)))}|milliseconds?|seconds?|minutes?|hours?|per|square|cubic|squared|cubed)(?![A-Za-z])`,'giu');
// "in" is also a preposition. Admit it only in an explicit dimensional
// position, not "2 in the chamber" or an arbitrary ordinary English clause.
const inchSymbol=String.raw`in(?=\s*(?:$|[.,;:!?）)\]×]|(?:long|wide|thick|diameter|length|width|height|distance)\b))`;
// These non-SI spellings occur in technical shorthand; keep printed case
// exact and map only these known forms semantically. SI symbols stay exact.
const nonSiShorthand=new Map([['PSI','psi'],['SCCM','sccm'],['SLM','slm'],['RPM','rpm'],['TORR','Torr']]);
const scalarUnit=String.raw`N\s*[·⋅-]\s*m|lbf[·⋅-](?:in|ft)|°\s*[CF]|mTorr|Torr|TORR|mPa|MPa|kPa|Pa|psi|PSI|bar|(?:[kM]?Hz)|[km]?W|mA|kV|mV|V|A|Ω|[μµu]m|pm|nm|mm|cm|km|${inchSymbol}|mL|ml|L|mJ|J|mg|kg|m|rpm|RPM|fl[.]?\s+oz[.]?|oz|sccm|SCCM|slm|SLM|%|milliseconds?|ms|seconds?|sec(?:s)?|minutes?|mins?|hours?|hrs?|s|h|毫秒|秒(?:鐘)?|分鐘|分|小時|${aliasPattern(aliases.keys())}`;
const termPattern=new RegExp(String.raw`^(?:(square|cubic)\s+|(平方|立方))?(${scalarUnit})(?:(\^[0-9]+|[0-9]+)|\s+(squared|cubed))?(?![A-Za-z0-9])`,'u');
const quantityPattern=/(?<![A-Za-z0-9.])(?<!\d,)([-+−]?(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)(?:[eE][-+−]?\d+)?)\s*/gu;
const compoundSeparator=/^\s*(?:\/|per(?![A-Za-z])|每)\s*/u;
// Explicit wafer count per hour is one rate, not a scalar wafer count.
// Keep this narrowly closed to the witnessed English and Taiwan unit forms;
// no inferred denominator, alternate time base, or generic count exemption.
// Explicit event occurrence rate, not an inferred periodic frequency.
const eventRateEn=/^(?:times?\s+per\s+(second|minute|hour))(?![A-Za-z])/iu;
const eventRateZh=/每[ \t]*(秒鐘?|分鐘|小時)[ \t]*((?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?))[ \t]*次/gu;
const eventTime={second:'s',minute:'min',hour:'h','秒':'s','秒鐘':'s','分鐘':'min','小時':'h'};
const waferThroughput=/^(?:wafers?\s+(?:per\s+hour)(?![A-Za-z])|wafers?\s*\/\s*hour(?![A-Za-z])|片\s*晶圓\s*\/\s*小時)/iu;
// Exact existing engineering-density notation plus bounded common explicit
// rates. No arbitrary unit algebra, no conversion or inferred denominator.
const areaBases=['nm','μm','mm','cm','m'];
const areaUnits=new Set(areaBases.flatMap(u=>[u+'^2',u+'^3']));
const compounds=new Set([
 ...['V','kV','mV'].flatMap(n=>['mm','cm','m'].map(d=>n+'/'+d)),
 ...['mL','L'].flatMap(n=>['s','min','h'].map(d=>n+'/'+d)),
 ...['mJ','J','mW','W'].flatMap(n=>['cm','mm','m'].flatMap(d=>[n+'/'+d+'^2',n+'/'+d+'^3'])),
 ...['A','mA'].flatMap(n=>['cm','mm','m'].map(d=>n+'/'+d+'^2')),
 ...['Pa','kPa','MPa','mPa','Torr','mTorr','psi','bar','nm','μm','mm','cm','m'].flatMap(n=>['s','min'].map(d=>n+'/'+d)),
]);
function unitSymbolPattern(c){return c.split('/').map(x=>{const power=x.match(/^(.*)\^([23])$/u),base=(power?power[1]:x).replace('μm','[μµu]m');return base+(power?power[2]==='2'?String.raw`(?:²|\^2|2)`:String.raw`(?:³|\^3|3)`:'');}).join(String.raw`\s*[/／]\s*`);}
const compoundSymbolPattern=[...compounds,...areaUnits].sort((a,b)=>b.length-a.length).map(unitSymbolPattern).join('|');
const exponentSymbolPattern=[...compounds,...areaUnits].filter(v=>/\^[23]$/u.test(v)).sort((a,b)=>b.length-a.length).map(unitSymbolPattern).join('|');
// Strip a structural exponent only inside a complete printed value+unit.
// Bare labels like cm2/cm3 are not measured dimensions and keep their digits.
const compoundExponents=new RegExp(String.raw`(?<![A-Za-z0-9.,])(?:[-+−±][ \t]*)?(?:\d+(?:[.,]\d+)*|\.\d+)(?:[Ee][-+−]?\d+)?\s*(?:${exponentSymbolPattern})(?![A-Za-z0-9])`,'gu');
export function stripCompoundExponents(text){return text.replace(compoundExponents,m=>m.replace(/(?:²|³|\^[23]|[23])$/u,''));}
const normNum=n=>n.replace('−','-').toLowerCase();
function unit(raw){
 if(nonSiShorthand.has(raw))return nonSiShorthand.get(raw);
 if(/^N\s*[·⋅-]\s*m$/u.test(raw))return 'N·m';
 if(/^lbf[·⋅-](?:in|ft)$/u.test(raw))return 'lbf·'+raw.slice(-2);
 if(/^fl[.]?\s+oz[.]?$/u.test(raw))return 'fluid-ounce';
 const key=raw.toLowerCase().trim().replace(/\s+/gu,' '),s=key.replace(/\s+/gu,'');
 if(aliases.has(key))return aliases.get(key);
 if(/^[μµu]m$/u.test(raw))return 'μm';
 if(raw==='ml')return 'mL';
 if(/^°[cf]$/u.test(s))return s;
 if(/^(?:milliseconds?|ms|毫秒)$/u.test(s))return 'ms';
 if(/^(?:s|sec(?:s)?|seconds?|秒(?:鐘)?)$/u.test(s))return 's';
 if(/^(?:mins?|minutes?|分鐘|分)$/u.test(s))return 'min';
 if(/^(?:h|hrs?|hours?|小時)$/u.test(s))return 'h';
 // SI prefixes are case-sensitive: mPa is not MPa.
 return raw;
}
function termAt(text,at){
 const m=termPattern.exec(text.slice(at));if(!m)return null;
 const prefix=m[1]??m[2],suffix=m[4]??m[5],power=x=>/^(?:square|平方|squared|\^?2)$/u.test(x)?2:/^(?:cubic|立方|cubed|\^?3)$/u.test(x)?3:0;
 const base=unit(m[3]),p=prefix?power(prefix):suffix?power(suffix):0,canonical=p?base+'^'+p:base;
 return {end:at+m[0].length,canonical,unresolved:!!(prefix&&suffix||((prefix||suffix)&&(!p||!areaUnits.has(canonical))))};
}
function separatorAt(text,at){const m=compoundSeparator.exec(text.slice(at));return m?at+m[0].length:null;}
function precedingDenominator(text,at){
 const start=Math.max(0,at-128),left=text.slice(start,at),mark=left.lastIndexOf('每');if(mark<0)return null;
 const rest=left.slice(mark+1),lead=rest.match(/^\s*/u)[0].length,term=termAt(rest,lead);
 if(term&&!rest.slice(term.end).trim())return term;
 // Explicit but unrecognised dimensional prefix (not an ordinary 每次/每片
 // count or prose) remains unresolved instead of allowing a scalar target.
 return /^(?:平方|立方)[^\s，。；]{1,24}\s*$/u.test(rest.trimStart())||/^[A-Za-z][A-Za-z0-9/^.-]{0,24}\s*$/u.test(rest.trimStart())?{canonical:'unknown',unresolved:true}:null;
}
function unitPairs(value){
 const plain=value.replace(/[²³]/gu,m=>m==='²'?'^2':'^3').normalize('NFKC').replace(/(?<=\d),(?=\d{3}(?:\D|$))/gu,'')
  .replace(writtenUnit,m=>m.toLowerCase());
 const pairs=[];let consumed=0;const packageCount=measuredWiperInnerPackCount(plain),eventChinese=new Map([...plain.matchAll(eventRateZh)].map(m=>[m.index+m[0].indexOf(m[2]),{index:m.index,end:m.index+m[0].length,pair:[normNum(m[2]),'event/'+eventTime[m[1]]]}]));
 for(const m of plain.matchAll(quantityPattern)){
  if(m.index<consumed)continue;
  const eventChineseHit=eventChinese.get(m.index);if(eventChineseHit){pairs.push({index:eventChineseHit.index,pair:eventChineseHit.pair});consumed=eventChineseHit.end;continue;}
  if(packageCount&&m.index===packageCount.index){pairs.push({index:m.index,pair:[normNum(m[1]),'count/pack']});consumed=packageCount.end;continue;}
  // A hyphen after a positive numeral followed by an explicit written volume
  // is an English compound separator (1-liter / 1- liter), not a sign,
  // range, or permission to convert the quantity. Other unit forms remain strict.
  const lexicalVolume=Number(m[1])>0&&/^-\s*(?=lit(?:er|re)s?\b)/u.exec(plain.slice(m.index+m[0].length));
  const start=m.index+m[0].length+(lexicalVolume?lexicalVolume[0].length:0),t=termAt(plain,start),prefix=precedingDenominator(plain,m.index);
  const event=eventRateEn.exec(plain.slice(start));
  if(event){pairs.push({index:m.index,pair:[normNum(m[1]),'event/'+eventTime[event[1].toLowerCase()]]});consumed=start+event[0].length;continue;}
  const throughput=waferThroughput.exec(plain.slice(start));
  if(throughput){
   const end=start+throughput[0].length,rest=plain.slice(end);
   const valid=Number.isFinite(Number(m[1]))&&Number(m[1])>0&&!prefix&&separatorAt(plain,end)===null&&!/^\s*(?:\^[0-9]+|squared\b|cubed\b)/u.test(rest);
   pairs.push({index:m.index,pair:[normNum(m[1]),valid?'wafer/h':'unresolved-compound']});consumed=end;continue;
  }
  if(!t){
   // An explicit lexical numerator/denominator shape is evidence of an
   // unreviewed compound, even when its numerator is outside our unit set.
   // Ordinary count prose and numeric fractions do not match this shape.
   const unknown=/^(?:[A-Za-z][A-Za-z0-9-]{0,30}|[\p{Script=Han}]{1,12})?\s*(?:\/|per(?![A-Za-z])|每)\s*[\p{L}°]/u.test(plain.slice(start));
   if(prefix||unknown)pairs.push({index:m.index,pair:[normNum(m[1]),'unresolved-compound']});
   continue;
  }
  let canonical=t.canonical,unresolved=t.unresolved,end=t.end;
  const at=separatorAt(plain,end);
  if(at!==null||prefix){
   const d=at!==null?termAt(plain,at):prefix;
   if(!d||prefix&&at!==null)unresolved=true;
   else{canonical+='/'+d.canonical;unresolved||=d.unresolved||!compounds.has(canonical);if(at!==null)end=d.end;}
   if(separatorAt(plain,end)!==null)unresolved=true;
  }
  if(/^\s*(?:\^[0-9]+|squared\b|cubed\b)/u.test(plain.slice(end)))unresolved=true;
  pairs.push({index:m.index,pair:[normNum(m[1]),unresolved?'unresolved-compound':canonical]});consumed=end;
 }
 pairs.push(...[...plain.matchAll(/([攝華])氏\s*([-+−]?(?:\d+(?:\.\d+)?|\.\d+))\s*度/gu)].map(m=>({index:m.index,pair:[normNum(m[2]),m[1]==='攝'?'°c':'°f']})));
 pairs.push(...[...plain.matchAll(/百分之\s*([-+−]?(?:\d+(?:\.\d+)?|\.\d+))/gu)].map(m=>({index:m.index,pair:[normNum(m[1]),'%']})));
 return pairs.sort((a,b)=>a.index-b.index).map(x=>x.pair);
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
const measurementUnit=String.raw`(?:${compoundSymbolPattern}|(?:mJ|J|mW|W)\/(?:cm|mm|m)[²³]|N\s*[·⋅-]\s*m|lbf[·⋅-](?:in|ft)|(?:in|ft)[·-]lb|mTorr|Torr|TORR|mPa|MPa|kPa|Pa|psi|PSI|bar|°\s*[CF]|[μµu]m|pm|nm|mm|cm|km|${inchSymbol}|mL|ml|L|µL|μL|uL|[kM]?Hz|[km]?W|mA|kV|mV|V|Ω|%|rpm|RPM|oz|sccm|SCCM|slm|SLM|mg|kg|min|ms|secs?|s|h|A)`;
const printedPattern=new RegExp(String.raw`(?<![A-Za-z0-9.,])${measurementNumber}(?:\s*(?:±|[-–—~～])\s*${measurementNumber})?\s*${measurementUnit}(?![A-Za-z0-9])`,'gu');
export function printedEngineeringLiteralRanges(text){
 return [...text.matchAll(printedPattern)].map(m=>[m.index,m.index+m[0].length]);
}
// Shared native positive action ranges. Engineering symbols retain exact
// original spelling; an explicit event rate retains count and time basis;
// spelled picometre maps to the same verified SI prefix+metre symbol pm,
// without numerical conversion (BIPM SI prefixes and SI base metre).
export function sourceBoundNativeQuantityActions(text){
 const out=printedEngineeringLiteralRanges(text).map(([start,end])=>({start,end,target:text.slice(start,end),role:'printed-engineering-literal'}));
 for(const m of text.matchAll(quantityPattern)){const start=m.index,end0=start+m[0].length,event=eventRateEn.exec(text.slice(end0));
  if(event){const unit=eventTime[event[1].toLowerCase()],display={s:'秒',min:'分鐘',h:'小時'}[unit];out.push({start,end:end0+event[0].length,target:'每'+display+' '+m[1]+' 次',role:'explicit-event-rate'});continue;}
  const t=termAt(text,end0);if(t?.canonical==='pm'&&!t.unresolved&&/^picomet(?:er|re)s?(?![A-Za-z])/iu.test(text.slice(end0)))out.push({start,end:t.end,target:m[1]+' pm',role:'exact-spelled-si-picometre'});
 }
 return out.sort((a,b)=>a.start-b.start||b.end-a.end).filter((x,i,a)=>!a.slice(0,i).some(y=>y.start<=x.start&&y.end>=x.end));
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

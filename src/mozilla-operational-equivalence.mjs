// Exact source/target operational-role equivalences. Literal word counts
// alone cannot distinguish a Chinese negative-until fronted condition or
// a before-action expressed as "then X, next Y". Every credited alternative
// is a complete observed paired clause, not a permission to omit conditions.
import {printedNumericInvariant} from './printed-literal-policy.mjs';
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
const noun={pressure:'壓力',temperature:'溫度',voltage:'電壓','measured value':'(?:量測值|測量值)','mounting surface':'(?:安裝面|安裝表面)','contact surface':'(?:接觸面|接觸表面)',wear:'(?:磨損|磨耗)',corrosion:'腐蝕',cracks:'(?:裂縫|裂痕)',valve:'閥門','protective cover':'(?:保護蓋|防護蓋)',pump:'(?:泵|幫浦)',motor:'馬達'};
const quantity='[0-9]+(?:\\.[0-9]+)? (?:kPa|Pa|MPa|V|mV|°C|°F)';
const gap='[0-9]+(?:\\.[0-9]+)? (?:mm|cm|nm|μm)';
const id='[A-Z][A-Z0-9]*[-][A-Z0-9]+(?:[-][A-Z0-9]+)*';
const punct='[，,]\\s*',stop='[。.]?';
const sentencePairs=(source,target)=>{
 if(typeof Intl.Segmenter!=='function')return null;
 const rows=(t,l)=>[...new Intl.Segmenter(l,{granularity:'sentence'}).segment(t)].map(x=>x.segment);
 const a=rows(source,'en'),b=rows(target,'zh-Hant');return a.length===b.length?a.map((x,i)=>[x,b[i]]):null;
};
const actionWord={open:'(?:打開|開啟)',close:'關閉',closed:'(?:閉合|關閉|關上)'};
const stateWord={'has dropped':'(?:已)?降至','has risen':'(?:已)?升至',is:'(?:為|是)?'};
function negativeUntilPair(source,target,allowInclusiveAlias=false){
 const en=new RegExp('^Do not (open|close) the (valve|protective cover) until the (pressure|temperature|voltage) (has dropped|has risen|is) (below|above) ('+quantity+')[.]?$','u'),m=source.trim().match(en);if(!m)return null;
 const [_,act,obj,subject,state,compare,value]=m,v=esc(value),strict=compare==='below'?'低於':'高於',suffix=compare==='below'?'以下':'以上';
 const comparison=strict+'\\s*'+v+(allowInclusiveAlias?'|'+v+'\\s*'+suffix:'');
 const zh=new RegExp('^在'+noun[subject]+stateWord[state]+'(?:'+comparison+')\\s*(?:之前|以前|前)'+punct+'(?:請勿|切勿|不得(?:（Do not）|[(]Do not[)])?|不要|不可)'+actionWord[act]+noun[obj]+stop+'$','u');
 if(!zh.test(target.trim())||!printedNumericInvariant(source,target).exact)return null;
 return {act,obj,subject,state,compare,value};
}
export function exactNegativeUntilBeforeCount(source,target){
 const pairs=sentencePairs(source,target);if(!pairs)return 0;
 return pairs.reduce((n,[a,b])=>n+(negativeUntilPair(a,b)?1:0),0);
}
// Exact complete terminal sequence with independently identified source
// record/inspection and subsequent installation/retention actions.
export function exactSequentialBeforeCount(source,target){
 const en=new RegExp('(?:^|,\\s*)then record the (measured value|pressure|temperature|voltage) and inspect the (mounting surface|contact surface) for signs of (wear|corrosion|cracks) before you install the model ('+id+') assembly with the specified ('+gap+') gap and keep the (protective cover|valve) (closed|open)[.]?$','u');
 const m=source.trim().match(en);if(!m||!printedNumericInvariant(source,target).exact)return 0;
 const [,measured,surface,trait,model,width,obj,state]=m;
 const inspect='(?:並)?檢查'+noun[surface]+'(?:是否有|有無)'+noun[trait]+'跡象';
 const installation='安裝(?:具有指定\\s*'+esc(width)+'\\s*間隙的\\s*'+esc(model)+'\\s*型?組件|型號\\s*'+esc(model)+'\\s*組件[（(]指定\\s*'+esc(width)+'\\s*間隙[）)])';
 const retain='(?:並)?保持'+noun[obj]+(state==='closed'?actionWord.closed:'(?:開啟|打開)');
 const zh=new RegExp('(?:然後|接著)記錄'+noun[measured]+punct+inspect+punct+'再'+installation+punct+retain+stop+'$','u');
 return zh.test(target.trim())?1:0;
}
function repairedErrorCondition(source,target){
 const en=new RegExp('^If the display shows error ('+id+'), stop the (pump|motor) and keep the (protective cover|valve) (closed|open)[.]?$','u'),m=source.trim().match(en);if(!m)return null;
 const [,code,device,obj,state]=m,keep=state==='closed'?actionWord.closed:'(?:開啟|打開)';
 // A duplicated display verb and displaced comma may be normalized only
 // when the complete existing model clause binds the exact code and both
 // actual ordered actions. Unknown/inverted conditions remain untouched.
 const zh=new RegExp('^(?:如果|若)(?:顯示器顯示|顯示顯示)錯誤(?:[，,]\\s*|\\s+)'+esc(code)+'(?:[，,]\\s*|\\s+)(?:請)?停止'+noun[device]+'並保持'+noun[obj]+keep+stop+'$','u');
 if(!zh.test(target.trim())||!printedNumericInvariant(source,target).exact)return null;
 return '如果顯示器顯示錯誤 '+code+'，請停止'+(device==='pump'?'幫浦':'馬達')+'並保持'+(obj==='protective cover'?'防護蓋':'閥門')+(state==='closed'?'關閉':'開啟')+'。';
}
export function normalizeMozillaOperationalReading(source,target){
 if(typeof source!=='string'||typeof target!=='string')return target;
 const pairs=sentencePairs(source,target);if(!pairs)return target;let changed=false;
 const result=pairs.map(([a,b])=>{
  const p=negativeUntilPair(a,b,true);if(p){
   const state=p.state==='has dropped'?'降至':p.state==='has risen'?'升至':'',strict=p.compare==='below'?'低於':'高於';
   const current='在'+noun[p.subject]+state+strict+' '+p.value+'之前，不得'+(p.act==='open'?'打開':'關閉')+(p.obj==='valve'?'閥門':'防護蓋')+'。';
   changed=true;return current+(b.match(/\s+$/u)?.[0]??'');
  }
  const fixed=repairedErrorCondition(a,b);if(fixed){changed=true;return fixed+(b.match(/\s+$/u)?.[0]??'');}
  return b;
 }).join('');
 return changed&&printedNumericInvariant(source,result).exact?result:target;
}

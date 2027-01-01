// Exact mechanical and maintenance outcome roles in ordinary source text.
// This is not an English-to-Chinese generator and creates no approval,
// learning, native-paint or Save authority. Only repair a uniquely
// identified wrong term in a current candidate whose source role is clear.
const pins='(?:guide[ -]+pins?)';
const qualifier='(?:(?:the|both|all|each|fully|completely|two|[0-9]+)\\s+){0,3}';
const directionRx=new RegExp('\\b(retract|extend)(?:s|ing)?\\s+'+qualifier+pins+'\\b','giu');
const stateRx=new RegExp('\\b'+pins+'\\s+(?:(?:are|is|were|was|remain(?:s)?|stay(?:s)?|have\\s+been|has\\s+been|must\\s+be|fully|completely)\\s+){0,4}(retracted|extended)\\b','giu');
const guideObject='(?:導引銷|導向銷|定位銷|導銷|導引針|導向針|導向栓)';
const pull='(?:縮回|收回|退回|回縮|縮入|收縮)';
const push='(?:伸出|推出|外伸|伸展)';
const ambiguity='(?:伸縮|來回伸縮)';
const roleWords={retract:pull,extend:push,ambiguous:ambiguity};
const knownWrongDefect=/(?:減少性向和化度|缺陷還原|瑕疵還原)/gu;
const correctDefect=/(?:減少|降低|減輕|縮減|減縮|抑制)(?:製程|表面|產品|晶圓)?(?:缺陷|瑕疵|不良)|(?:缺陷|瑕疵|不良)(?:的)?(?:減少|降低|減輕|縮減|減縮|抑制)/gu;
const wrongRecovery=/(?:改善|提升)(?:工具回收率|工具回收|工具找回|機台恢復)(?!效率)/gu;
const correctRecovery=/(?:改善|提升|增進|提高|加快|促進)(?:設備|機台|製程機台)?(?:復機|復線|恢復運作|恢復生產|重新運作)|(?:設備|機台)?(?:復機|復線|恢復運作|恢復生產)(?:獲得|得到)?(?:改善|提升|加快)/gu;
const quoted=(text,at,len)=>[...text.matchAll(/"[^"\n]{1,160}"|“[^”\n]{1,160}”|「[^」\n]{1,160}」|『[^』\n]{1,160}』|(?<![A-Za-z])'[^'\n]{1,160}'(?![A-Za-z])/gu)].some(m=>m.index<at+len&&m.index+m[0].length>at);
const safeHits=(text,pattern)=>[...text.matchAll(pattern)].filter(m=>!quoted(text,m.index,m[0].length));
const isRetrieval=source=>/\b(?:recover\w*\s+(?:a|the|your)\s+tools?|tool\s+(?:retrieval|recycling|inventory)|storage\s+(?:cabinet|room)|lost\s+tool)\b/iu.test(source);
const maintenance=source=>/\b(?:semiconductor|wafer|etch(?:ing)?|chamber|process\s+tool|equipment|machine|particle|scrub(?:bing)?|wipe(?:s|d|r|rs)?|clean(?:ing|ed|s)?|preventive\s+maintenance|PM)\b/iu.test(source);
const defects=/\b(?:defect\s+reduction|reduc(?:e|es|ing)\s+(?:the\s+)?defects)\b/giu;
const recovery=/\b(?:improv(?:e|es|ed|ing)\s+(?:the\s+)?tool\s+recovery|tool\s+recovery\s+improv(?:e|es|ed|ement))\b/giu;
// A stopper installed in a mechanical channel is not an electrical plug.
// A caption describing deposit buildup is not a command to create deposition.
const stopperSource=/\b(?:place|placing|insert|inserting|put)\b[^.;!?\n]{0,80}\bfoam\s+plug\b\s+(?:in|into)\s+(?:the\s+)?(?:[a-z][a-z-]*\s+){0,4}(?:channel|port|opening|hole)\b/giu;
const pipeStopper=/\bHT6638\s+Pipe Plugs?\b/giu;
const wrongPipeStopper=/(?:管插頭|管路插頭)/gu;
const correctPipeStopper=/(?:管路塞|管塞|管堵頭|管路堵頭)/gu;
const wrongStopper=/(?:泡棉插頭|泡沫插頭)/gu;
const correctStopper=/(?:泡棉塞|泡沫塞|海綿塞)/gu;
const depositionCaption=/^Fig(?:ure)?\s+(\d+):\s*Area where deposition may be built-up[.!]?$/iu;
const wrongDeposition=/可建立沉積區域/gu;
function captionNumberMatches(source,target){const m=source.match(depositionCaption),n=target.match(/^圖\s*(\d+)\s*[:：]/u);return !!m&&!!n&&m[1]===n[1];}
const quoteUi=source=>/\b(?:select|click|choose|open|menu|tab|button|field)\b/iu.test(source)&&/["“”「」『』]/u.test(source);
export function readMaintenanceSourceRoles(source,{maintenanceContext=false}={}){
 if(typeof source!=='string'||source.length>2400)return Object.freeze([]);
 const out=[],seen=new Set();
 const push=(kind,m)=>{const id=kind+':'+m.index;if(!seen.has(id)){seen.add(id);out.push(Object.freeze({kind,at:m.index,end:m.index+m[0].length,text:m[0]}));}};
 // Coordinated or contrasting directions cannot be reduced to the last verb.
 if(!(/\bretract(?:ed|s|ing)?\b/iu.test(source)&&/\bextend(?:ed|s|ing)?\b/iu.test(source))){
  for(const m of safeHits(source,directionRx))push(m[1].toLowerCase(),m);
  for(const m of safeHits(source,stateRx))push(m[1].toLowerCase().startsWith('retract')?'retract':'extend',m);
 }
 const def=safeHits(source,defects);if(!quoteUi(source))for(const m of def)push('defect-reduction',m);
 if(!isRetrieval(source)&&(maintenanceContext||maintenance(source)||def.length)&&!quoteUi(source))for(const m of safeHits(source,recovery))push('tool-recovery-improvement',m);
 if(!quoteUi(source)&&!/["“”「」『』]/u.test(source))for(const m of safeHits(source,stopperSource))push('mechanical-foam-stopper',m);
 if(!quoteUi(source)&&!/["“”「」『』]/u.test(source))for(const m of safeHits(source,pipeStopper))push('mechanical-pipe-stopper',m);
 const buildup=source.match(depositionCaption);if(buildup)push('deposition-buildup-caption',buildup);
 return Object.freeze(out.sort((a,b)=>a.at-b.at));
}
// A clear target role has to name the same mechanical object. The exact
// user-authored glossary has priority, and multi-direction sentences
// require a separate complete reading rather than a count-based swap.
function userOverride(terms,kind){
 if(!(terms?.userKeys instanceof Set))return false;
 const r=kind==='retract'||kind==='extend'?/\b(?:retract(?:ed|able)?|extend(?:ed|able)?|guide[ -]+pins?|pendulum\s+valve)\b/iu:kind==='defect-reduction'?/\b(?:defects?|defect reduction)\b/iu:kind==='mechanical-foam-stopper'?/\b(?:foam|foam plug|plug|channel)\b/iu:kind==='mechanical-pipe-stopper'?/\b(?:pipe|pipe plug|plug|HT6638)\b/iu:kind==='deposition-buildup-caption'?/\b(?:deposition|built-up|buildup)\b/iu:/\b(?:tool recovery|recovery|tool)\b/iu;
 return [...terms.userKeys].some(k=>typeof k==='string'&&r.test(k));
}
function directionMatches(target,kind){
 const action=roleWords[kind];
 if(!action)return [];
 // Explicit adjacent Chinese verb/object in either grammatical order.
 // No intervening noun, conditional, other direction or command.
 const before=new RegExp(action+'\\s*'+guideObject,'gu');
 const after=new RegExp(guideObject+'(?:已|已經|完全|充分|可)?\\s*'+action,'gu');
 return [...safeHits(target,before),...safeHits(target,after)];
}
function applyUnique(target,match,replacement){return target.slice(0,match.index)+replacement+target.slice(match.index+match[0].length);}
// Full, isolated, explicitly supported source fields may be translated as
// a small canonical term; never invent the rest of a larger sentence.
function exactFieldRole(source,roles){
 const text=source.trim(),end=/[.!]$/.test(text)?'。':'';
 if(roles.length!==1)return null;
 const kind=roles[0].kind;
 if(kind==='defect-reduction'&&/^defect reduction[.!]?$/iu.test(text))return {kind,target:'減少缺陷'+end};
 if(kind==='tool-recovery-improvement'&&/^improved tool recovery[.!]?$/iu.test(text))return {kind,target:'改善機台復機'+end};
 if(kind==='retract'||kind==='extend'){
  const action=kind==='retract'?'縮回':'伸出';
  if(/^(?:retract|extend)\s+(?:the\s+)?guide[ -]+pins?[.!]?$/iu.test(text))return {kind,target:action+'導引銷'+end};
  if(/^guide[ -]+pins?\s+(?:are\s+|is\s+)?(?:retracted|extended)[.!]?$/iu.test(text))return {kind,target:'導引銷已'+action+end};
 }
 return null;
}
export function projectMaintenanceRoleTerms(source,target,terms=null,options={}){
 if(typeof target!=='string'||target.length>4800||!/\p{Script=Han}/u.test(target))return target;
 const roles=readMaintenanceSourceRoles(source,options),directions=roles.filter(r=>r.kind==='retract'||r.kind==='extend');
 let out=target;
 const field=exactFieldRole(source,roles);
 // A standalone label/command contains no additional source material;
 // require a plain short Han candidate and preserve explicit terms.
 if(field&&!userOverride(terms,field.kind)&&target.length<32&&!/[A-Za-z0-9®™]/u.test(target)){
  const ok=field.kind==='defect-reduction'?safeHits(target,correctDefect).length:field.kind==='tool-recovery-improvement'?safeHits(target,correctRecovery).length:directionMatches(target,field.kind).length;
  if(!ok)return field.target;
 }
 if(directions.length===1&&!userOverride(terms,directions[0].kind)){
  const kind=directions[0].kind,wrong=kind==='retract'?'extend':'retract',matches=[...directionMatches(out,wrong),...directionMatches(out,'ambiguous')];
  if(!directionMatches(out,kind).length&&matches.length===1){
   const m=matches[0],newAction=kind==='retract'?'縮回':'伸出';
   // Direction and guide-pin identity are re-expressed together, but all
   // surrounding source/target condition, polarity, literals and phrasing stay.
   const q=m[0].replace(new RegExp(roleWords[wrong]+'|'+roleWords.ambiguous,'u'),newAction).replace(new RegExp(guideObject,'u'),'導引銷');
   out=applyUnique(out,m,q);
  }
 }
 const defect=roles.filter(x=>x.kind==='defect-reduction');
 if(defect.length===1&&!userOverride(terms,'defect-reduction')){
  const bad=safeHits(out,knownWrongDefect);
  if(!safeHits(out,correctDefect).length&&bad.length===1)out=applyUnique(out,bad[0],'減少缺陷');
 }
 const recover=roles.filter(x=>x.kind==='tool-recovery-improvement');
 if(recover.length===1&&!userOverride(terms,'tool-recovery-improvement')){
  const bad=safeHits(out,wrongRecovery);
  if(!safeHits(out,correctRecovery).length&&bad.length===1)out=applyUnique(out,bad[0],'改善機台復機');
 }
 if(roles.filter(r=>r.kind==='mechanical-foam-stopper').length===1&&!userOverride(terms,'mechanical-foam-stopper')){const bad=safeHits(out,wrongStopper);if(!safeHits(out,correctStopper).length&&bad.length===1)out=applyUnique(out,bad[0],'泡棉塞');}
 if(roles.filter(r=>r.kind==='mechanical-pipe-stopper').length===1&&!userOverride(terms,'mechanical-pipe-stopper')){const bad=safeHits(out,wrongPipeStopper);if(!safeHits(out,correctPipeStopper).length&&bad.length===1)out=applyUnique(out,bad[0],'管路塞');}
 if(roles.some(r=>r.kind==='deposition-buildup-caption')&&captionNumberMatches(source,out)&&!userOverride(terms,'deposition-buildup-caption')){const bad=safeHits(out,wrongDeposition);if(bad.length===1)out=applyUnique(out,bad[0],'沉積物可能堆積的區域');}
 return out;
}
// Reject only a demonstrably contradictory known meaning. Unknown/user
// supplied names or mixed multi-direction clauses are not guessed here.
export function maintenanceRoleMeaningContradiction(source,target,options={}){
 if(typeof target!=='string')return false;
 const roles=readMaintenanceSourceRoles(source,options),dirs=roles.filter(r=>r.kind==='retract'||r.kind==='extend');
 const field=exactFieldRole(source,roles);
 if(field&&!/[A-Za-z0-9®™]/u.test(target)){const ok=field.kind==='defect-reduction'?safeHits(target,correctDefect).length:field.kind==='tool-recovery-improvement'?safeHits(target,correctRecovery).length:directionMatches(target,field.kind).length;if(!ok)return true;}
 if(dirs.length===1){
  const kind=dirs[0].kind,wrong=kind==='retract'?'extend':'retract';
  if(directionMatches(target,wrong).length||directionMatches(target,'ambiguous').length)return true;
 }
 if(roles.some(r=>r.kind==='defect-reduction')&&safeHits(target,knownWrongDefect).length)return true;
 if(roles.some(r=>r.kind==='tool-recovery-improvement')&&safeHits(target,wrongRecovery).some(x=>/工具回收|工具找回/u.test(x[0])))return true;
 if(roles.some(r=>r.kind==='mechanical-foam-stopper')&&safeHits(target,wrongStopper).length===1&&!safeHits(target,correctStopper).length)return true;
 if(roles.some(r=>r.kind==='mechanical-pipe-stopper')&&safeHits(target,wrongPipeStopper).length===1&&!safeHits(target,correctPipeStopper).length)return true;
 if(roles.some(r=>r.kind==='deposition-buildup-caption')&&captionNumberMatches(source,target)&&safeHits(target,wrongDeposition).length===1)return true;
 return false;
}

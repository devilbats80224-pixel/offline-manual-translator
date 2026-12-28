import {cassetteRelation} from './approved-domain-relations.mjs';
// Explicitly verified equipment nouns/phrases, not a promotion of the
// starter glossary as a whole. Do not change action, modality or quantities.
export const verifiedLexicalLabels=Object.freeze([
 ['level button','調平按鈕','profiler-control-context'],
 ['wafer','晶圓','workpiece'],['wafers','晶圓','workpiece'],['wafer stage','晶圓載台','workpiece'],
 ['wafer holder','晶圓夾持器','workpiece'],['wafer cassette','晶圓匣','carrier'],
 ['wafer cassettes','晶圓匣','carrier'],['cassette','晶圓匣','carrier-context'],['cassettes','晶圓匣','carrier-context'],
 ['process chamber','製程腔室','equipment'],['vacuum chamber','真空腔室','equipment'],
 ['transfer chamber','傳送腔室','equipment'],['slit valve','狹縫閥','equipment'],
 ['electrostatic chuck','靜電吸盤','equipment'],['degas heater','除氣加熱器','equipment'],
 ['chamber','腔室','chamber-context'],['chambers','腔室','chamber-context'],
 ['photoresist','光阻','process'],['photo resist','光阻','process'],
 ['photoresist coating','光阻塗布','process'],['photo resist coating','光阻塗布','process'],
 ['mirawipe','高纖無塵布','consumable'],['mirawipes','高纖無塵布','consumable'],
 ['cleaning cotton swab','棉花棒','consumable'],['cleaning cotton swabs','棉花棒','consumable'],
 ['di water','去離子水','consumable'],['deionized water','去離子水','consumable'],
].map(row=>Object.freeze(row)));
const entries=new Map(verifiedLexicalLabels.map(row=>[row[0],row]));
const carrierPronoun=/\b(?:wafer|fo[u]?p|reticle)\b.{0,30}\b(?:cassette|carrier|load lock|transfer)\b|\b(?:cassette|carrier)\b.{0,30}\bwafer\b/iu;
const industrialChamber=/\b(?:etch|plasma|vacuum|process|degas|preclean|wafer)\s+(?:chambers?|etch|equipment)\b|\bchambers?\s+(?:lid|wall|heater|body|port)\b/iu;
// Native captions/controls linked in one small Analysis Window block.
function inProfileAnalysisPanel(native){
 if(!Array.isArray(native))return false;
 const lines=native.map(line=>typeof line==='string'?line.trim().replace(/\s+/gu,' '):'');
 const labels=lines.flatMap((line,i)=>/^level button$/iu.test(line)?[i]:[]);
 if(labels.length!==1)return false;
 const at=labels[0],end=lines.findIndex((line,i)=>i>at&&/^figure \d+[a-z]?[,.: ]/iu.test(line));
 if(end<0||end-at>4||!/^figure \d+[a-z]?[,.:]? analysis window$/iu.test(lines[end]))return false;
 const block=lines.slice(Math.max(0,end-4),end);
 if(block.some(line=>/^figure \d+[a-z]?[,.: ]/iu.test(line)))return false;
 return ['line cursors','scan data','xy button'].every(required=>block.some(line=>line.toLowerCase()===required));
}
export function exactVerifiedEquipmentLabel(source,terms,nativePageLines){
 const label=source.trim().replace(/\s+/gu,' ');
 const m=label.match(/^([A-Za-z ]+?)([®™]?)([:：]?)$/u);
 if(!m)return null;
 const [,raw,brand,punct]=m,key=raw.toLowerCase();
 const entry=entries.get(key);
 if(!entry||brand&&!/^mirawipes?$/iu.test(key))return null;
 const evidence=(Array.isArray(nativePageLines)?nativePageLines:[]).filter(x=>typeof x==='string').join(' ');
 if(entry[2]==='profiler-control-context'&&!inProfileAnalysisPanel(nativePageLines))return null;
 if(entry[2]==='chamber-context'&&!industrialChamber.test(evidence))return null;
 if(entry[2]==='carrier-context'){
  const relation=cassetteRelation(source,nativePageLines);
  if(!relation||(!carrierPronoun.test(evidence)&&relation!=='光罩匣'))return null;
  if(relation==='光罩匣')return relation+(punct?'：':'');
 }
 const chosen=terms.get(key);
 const carrier=entry[2].startsWith('carrier');
 const zh=(terms.userKeys?.has(key)&&chosen)||(carrier&&/^(?:晶圓盒|晶圓匣)$/u.test(chosen??'')?chosen:entry[1]);
 // A verified equipment noun is an actual translated label, not a side-by-
 // side glossary. Preserve the configured label verbatim, and retain the
 // distinctive printed MiraWIPE brand/mark and exact established native
 // profiler-control identifier where they belong to this source.
 const printedBrand=/^mirawipes?$/iu.test(key)||entry[2]==='profiler-control-context'?raw+brand:null;
 const target=printedBrand&&!zh.toLowerCase().includes(printedBrand.toLowerCase())?zh+'（'+printedBrand+'）':zh;
 return target+(punct?'：':'');
}

// Only a closed ordinary noun already rendered to its exact approved
// bilingual string may omit the redundant parenthesis on the PDF canvas.
// Branded/marked labels and contextual short labels remain conservative.
export function compactVerifiedEquipmentLabel(source,translated,nativePageLines){
 const m=source.trim().match(/^([A-Za-z ]+?)([:：]?)$/u);
 if(!m)return null;
 const [,raw,punct]=m;
 const entry=entries.get(raw.toLowerCase());
 if(!entry)return null;
 if(entry[2]==='profiler-control-context'){
  if(!inProfileAnalysisPanel(nativePageLines))return null;
 }else if(entry[2].endsWith('-context')||entry[2]==='carrier'||entry[2]==='consumable')return null;
 const tail=punct?'：':'';
 return translated===entry[1]+'（'+raw+'）'+tail?entry[1]+tail:null;
}

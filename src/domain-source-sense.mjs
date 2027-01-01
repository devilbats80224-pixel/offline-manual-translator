import {miraWipeMaterialRoleConflict} from './approved-consumable-brands.mjs';
import {vendorCatalogs} from './vendor-catalog-terms.mjs';
// Exact observed unrelated senses must not enter the semiconductor candidate
// index or be inserted by a fallback when the printed source never expressed
// that role. A genuinely printed institution name is not a banned word.
const university=/(?<![A-Za-z])universit(?:y|ies)(?![A-Za-z])/iu;
const traction=/(?<![A-Za-z])(?:traction|towing|pulling)\s+tools?(?![A-Za-z])/iu;
// Manufacturer product naming, not ordinary chemical vocabulary:
// https://www.tel.com/product/lithius.html (CLEAN TRACK LITHIUS series).
// Preserve only the exact observed printed model row; mixed prose still
// needs translation, but must keep the model's original spelling/order.
// Classification is case-insensitive (including normalized glossary keys),
// but the emitted model span must retain the original printed characters.
// The prior exact official catalogue models are longer than the bare
// proprietary atom. Keep their reviewed description and full original name;
// never accept a user-supplied description as model authority.
const catalog=vendorCatalogs.find(x=>x.vendor==='TEL 東京威力科創')?.entries;
const lithiusCatalogKeys=['LITHIUS Pro™ Z','LITHIUS Pro Z'];
const lithiusCatalog=new Map(lithiusCatalogKeys.map(name=>[name.toLowerCase(),catalog?.[name]]));
export const approvedLithiusCatalogDescription=source=>typeof source==='string'?lithiusCatalog.get(source.trim().replace(/[ \t]+/gu,' ').toLowerCase()):undefined;
// TEL's official product page identifies exactly these branded model
// families (including the two-word CLEAN TRACK trademark). Match longest
// complete entities first, allowing printed trademark omission but never
// changing the original spelling/case/spacing. The ordinary phrase
// "clean track" alone or a physical track is not a protected model.
// https://www.tel.com/product/lithius.html
const officialSeries=String.raw`(?:LITHIUS[ \t]+PRO[ \t]+DICE™?|LITHIUS[ \t]+PRO™?[ \t]+(?:AP|Z|V(?:-i)?|[-ｰ]i)|LITHIUS™?[ \t]+i\+|LITHIUS[ \t]+PRO™|LITHIUS™?)`;
const officialBrand=String.raw`(?:TEL[ \t]+)?CLEAN[ \t]+TRACK™?[ \t]+`;
const officialVariant=String.raw`(?:LITHIUS[ \t]+PRO[ \t]+DICE™?|LITHIUS[ \t]+PRO™?[ \t]+(?:AP|Z|V(?:-i)?|[-ｰ]i)|LITHIUS™?[ \t]+i\+|LITHIUS[ \t]+PRO™|LITHIUS™)`;
const officialName=String.raw`(?:${officialBrand}${officialSeries}|${officialVariant})`;
const exactOfficialName=new RegExp('^'+officialName+'$','iu');
const lithiusModel=new RegExp(String.raw`(?<![A-Za-z0-9])(?:TEL[ \t]+LITHIUS[ \t]+CLEANTRACK|${officialName}|(?:LITHIUS|CLEANTRACK)(?![A-Za-z0-9]))`,'giu');
const fullLithius=/^TEL[ \t]+LITHIUS[ \t]+CLEANTRACK$/iu;
const trackBrand=/\bclean(?:[ \t]+)?track\b/iu;
// Closed equipment-role nouns, with their explicit ordinary plurals.
// A partial proprietary name still requires this role or a concrete wrong
// sense; unrelated track and chemical words alone never create a model.
const modelContext=/\b(?:TEL|Tokyo Electron|wafers?|equipment|models?|machines?|tools?|coaters?|developers?|maintenance|inspections?|inspect|PM|chambers?|semiconductor|modules?|service|repair|operations?)\b/iu;
const lithiusWrongSense=/利硫磷/u,cleantrackWrongSense=/清[潔洁]軌道/u;
const literalModelIssue='printed-equipment-model-identity';
const knownLamModel=/^LAM[ \t]+(?:2300|4520|490|9400)$/iu;
export const knownPrintedEquipmentModel=source=>typeof source==='string'&&!/[\u0000-\u001f\u007f]/u.test(source)&&(knownLamModel.test(source.trim())||source.trim()==='TEL LITHIUS CLEANTRACK'||exactOfficialName.test(source.trim())&&!approvedLithiusCatalogDescription(source));
// An exact official name must not consume just a prefix of a different
// joined model. Preserve a joined identifier or known adjacent series
// suffix as one opaque source token, without granting a catalogue gloss.
// A terminal comma/period/parenthesis is ordinary sentence punctuation.
const connectedPrefix=/(?:[A-Za-z0-9]+(?:[-ｰ._/][A-Za-z0-9]+)*(?:[-ｰ._/]|[™®℠]+)|[™®℠]+)$/u;
const connectedTail=/^(?:[A-Za-z0-9]+|[™®℠+]+|[-ｰ._/][A-Za-z0-9]+)*/u;
const seriesSuffix=/^[ \t]+(?:PRO|Z[0-9]+|V[0-9]+|Z|V(?:-i)?|AP|DICE|[-ｰ]i|i\+)(?![A-Za-z0-9])/iu;
const matches=text=>{
 const urls=[...text.matchAll(/(?:https?:\/\/|www\.)\S+/giu)],out=[];
 for(const m of text.matchAll(lithiusModel)){
  const start=m.index-(text.slice(0,m.index).match(connectedPrefix)?.[0].length??0);
  let end=m.index+m[0].length;
  const connected=()=>{end+=text.slice(end).match(connectedTail)?.[0].length??0;};
  connected();
  for(;;){const next=text.slice(end).match(seriesSuffix);if(!next)break;end+=next[0].length;connected();}
  if(out.some(x=>x.index+x[0].length>start)||urls.some(u=>u.index<end&&u.index+u[0].length>start))continue;
  out.push({0:text.slice(start,end),index:start,opaque:start!==m.index||end!==m.index+m[0].length});
 }
 return out;
};
export function equipmentModelSpans(source,{wrongSense=''}={}){
 if(typeof source!=='string')return [];
 const context=modelContext.test(source);
 return matches(source).filter(m=>m.opaque||fullLithius.test(m[0])||exactOfficialName.test(m[0])||approvedLithiusCatalogDescription(m[0])||context||
   (/^lithius$/iu.test(m[0])&&lithiusWrongSense.test(wrongSense))||
   (/^cleantrack$/iu.test(m[0])&&cleantrackWrongSense.test(wrongSense)))
   .map(m=>{const description=m.opaque?undefined:approvedLithiusCatalogDescription(m[0]);return {start:m.index,end:m.index+m[0].length,old:m[0],value:description?description+'（'+m[0]+'）':m[0]};});
}
export const unrelatedDomainSenseIssues=(source,candidate)=>{
 if(typeof source!=='string'||typeof candidate!=='string')return [];
 const en=source.normalize('NFKC').replace(/(?:https?:\/\/|www\.)\S+/giu,' '),zh=candidate.normalize('NFKC'),out=[];
 if(/大[學学]/u.test(zh)&&!university.test(en))out.push('unsupported-institution-sense');
 if(/牽引工具|牵引工具/u.test(zh)&&!traction.test(en))out.push('unsupported-traction-tool-sense');
 if(miraWipeMaterialRoleConflict(source,candidate))out.push('mirawipe-material-role');
 const names=equipmentModelSpans(source,{wrongSense:zh}),retained=matches(candidate);
 // A separately printed ordinary track is not the manufacturer's name.
 // It can be cleaned in the same sentence without treating CLEANTRACK as
 // a translatable track. A wrong gloss directly attached to the brand is
 // still rejected, as is a missing, changed or duplicate brand span.
 const ordinaryTrack=/\btrack(?:s)?\b/iu.test(source.replace(lithiusModel,' '));
 const literal=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const attachedTrackGloss=names.some(({old})=>trackBrand.test(old)&&new RegExp(String.raw`(?:清[潔洁]軌道\s*[（(]\s*${literal(old)}|${literal(old)}\s*[（(]\s*清[潔洁]軌道)`,'iu').test(candidate));
 // An unknown joined variant is opaque for protection only, not an
 // approved source meaning or active reusable correction, even if retained.
 const catalogNames=catalogModelSpans(source),catalogTargets=catalogModelSpans(candidate);
 if(catalogNames.length&&(catalogNames.length!==catalogTargets.length||catalogNames.some((m,i)=>m.old!==catalogTargets[i].old)))out.push(literalModelIssue);
 if(matches(source).some(m=>m.opaque)||knownPrintedEquipmentModel(source)&&candidate!==source||
    names.length>0&&(names.length!==retained.length||names.some((m,i)=>m.old!==retained[i][0])||
     names.some(m=>/\blithius\b/iu.test(m.old))&&lithiusWrongSense.test(zh)||
     names.some(m=>trackBrand.test(m.old))&&cleantrackWrongSense.test(zh)&&(!ordinaryTrack||attachedTrackGloss)))out.push(literalModelIssue);

 return out;
};
// The existing reviewed public vendor catalog contains product designations
// AND descriptive vocabulary. Only explicitly classified product keys can
// protect a literal model. Generic labels never gain an English suffix.
const catalogIdentityKeys=[
 'Endura PVD','SABRE Electrofill','SABRE NExT','SABRE 3D','Kiyo Product Family','Flex Product Family',
 'YieldStar 500','YieldStar 380G','YieldStar 375F','TWINSCAN NXT:2050i','TWINSCAN NXE:3400C','TWINSCAN EXE:5200B',
 'Tokyo Electron','TEL Clean Track ACT-8','CLEAN TRACK ACT 8','CLEAN TRACK ACT8','CLEAN TRACK ACT 12','CELLESTA-i MD','CELLESTA™-i MD','CELLESTA - i MD','Tactras','Episode UL','Episode™ UL','Episode 1','Episode 2 DMR','Certas LEAGA','NT333','Trias e+ EX-II TiN','TELINDY PLUS','Synapse wafer bonding','Ulucus G','Prexa MS',
 'Tencor P-7','Tencor P-17','Tencor P-170','Tencor HRP-260','Surfscan SP5','Surfscan SP7','Archer Series','SpectraFilm F1',
 'Spectra FOUP','Spectra™ FOUP','A300 FOUP','A300 Thick and Warped Wafer FOUP','Planarcore PVA brush','Planarcore® PVA brushes','Wafergard gas filter',
 'IPA SE','IPA SE series','TMAH SD series','IC1000 CMP pad','IC1000™ pad','IC1000™ series','VisionPad CMP pad','VisionPad™ Series','Ikonic CMP pad','Suba CMP pad','Optivision™ Series','Politex CMP pad',
 'iXH dry pump','iXM dry pump','iXL dry pump','iXH1210','Baratron Capacitance Manometer','Baratron® Capacitance Manometer','DA03B Baratron','G Series Mass Flow Controller',
 'Pinnacle III DC Power Supply','Ascent AP Pulsed and DC Power System','Navigator II matching network','NavX matching network','eVerest RF generator','Opti RF Power Rack',
 'EmerALD XP','Pulsar ALD module','XP8 JQCM','XP8® JQCM™','SU-3400','SU-3300','SU-3200','SU-2000','FC-3100','SP-2100','SS-80EX','SC-80EX','RF-300EX','RF-200EX','DT-3000','ZI-2000',
 'F-REX CMP system','FREX300XA','NSR-S636E','NSR-S333F','NSR-S322F','NSR-2205iL1','Litho Booster','FPA-1200NZ2C','FPA-6300ES6a','FPA-6400ES6a','FPA-3030i6','CG7300','DI2800','DFD6362','DFD6341','DFG8540','DGP8761','DFL7161','DFL7262','DFP8140','TAIKO grinder',
 'Nova Metrion','Nova Metrion®','Nova Elipson','Nova Elipson®','Purion H','Purion H6','Purion H200','Purion M','Purion XE','Purion VXE','Purion XEmax',
 'OMOG blanks','Datacon 2200 evo','Datacon 2200 evo advanced','Datacon 2200 evo hF','Datacon 2200 evo hS','Datacon 8800 CHAMEO ultra plus AC','V93000','V93000 EXA Scale','T2000 SoC test system','T5503HS2','MPT3000HVM',
 'UltraFLEXplus','UltraFLEX test system','J750 test system','Magnum memory test','EVG850 LT','EVG®850 LT','EVG850 DB','EVG620 NT','GEMINI FB XT','GEMINI FB','SmartView NT','XBS300 W2W','XBS300 TB','XBC300 Gen2 SP','XBC300 Gen2 D2W','ACS300 Gen2',
 'PlasmaPro 100 Cobra','Atomfab ALD','PTIQ process control','AP3000','AP3000e','UF2000','UF3000EX','FP3000W','RAPID Pro Ball Bonder','RAPID™ Pro Ball Bonder','RAPID Ball Bonder','RAPID MEM','ProCu Loop','Atlas V',
 'TSMC 3DFabric®','CoWoS®-R','CoWoS®-L','Precio™ XL','Precio XL','Precio octo™','P-12XL','P-12XLn','P-12XLn+','P-8XLm','P-8XL','N-PAF','WDF™ 12DP+','TPEG™ Vertical MEMS'
];
const reviewedCatalogEntries=Object.assign({},...vendorCatalogs.map(x=>x.entries));
const modelCatalog=new Map(catalogIdentityKeys.map(key=>[key.toLowerCase(),reviewedCatalogEntries[key]]).filter(([,zh])=>typeof zh==='string'&&zh.length));
const catalogEscape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const catalogMatcher=new RegExp('(?<![A-Za-z0-9_/+®™-])(?<![A-Za-z0-9]\\.)(?:'+[...modelCatalog.keys()].sort((a,b)=>b.length-a.length).map(catalogEscape).join('|')+')(?![A-Za-z0-9_/+®™-]|\\.[A-Za-z0-9])','giu');
export function exactCatalogModelDescription(source){
 if(typeof source!=='string'||source!==source.trim())return null;
 return modelCatalog.get(source.toLowerCase())??approvedLithiusCatalogDescription(source)??null;
}
export function exactCatalogModelLabel(source){
 const zh=exactCatalogModelDescription(source);return zh?zh+'（'+source+'）':null;
}
export function catalogModelSpans(source){
 if(typeof source!=='string')return [];
 const urls=[...source.matchAll(/(?:https?:\/\/|www\.)\S+/giu)];
 return [...source.matchAll(catalogMatcher)].filter(m=>!urls.some(u=>u.index<m.index+m[0].length&&u.index+u[0].length>m.index)).map(m=>({start:m.index,end:m.index+m[0].length,old:m[0],value:exactCatalogModelLabel(m[0])}));
}
export const isUnrelatedDomainSenseIssue=x=>x==='unsupported-institution-sense'||x==='unsupported-traction-tool-sense'||x==='mirawipe-material-role'||x===literalModelIssue;

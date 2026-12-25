import {verifiedPublicFilenameFooterLiteral} from './native-filename-footer.mjs';
// Whole source roles, not a general English/no-English classifier. Only a
// complete immutable role is eligible. Unknown printed part shapes may be
// preserved, but their identity still requires independent context review.
import {isStandalonePrintedNotation,printedEngineeringLiteralRanges,explicitNumberUnitPairs,stripCompoundExponents} from './operation-bindings.mjs';
import {knownPrintedEquipmentModel} from './domain-source-sense.mjs';
import {readPublisherLiteralTable} from './publisher-literal-table.mjs';
// Localize the complete printed page label without changing its printed
// page number or total (including leading zeroes). Not a PDF page counter,
// immutable literal, semantic approval, procedure, or numeric exception.
export function renderPrintedPageLabel(source){
 if(typeof source!=='string'||source.length>40||/[^\x20-\x7e]/u.test(source))return null;
 const m=source.match(/^ *Page +([0-9]{1,4}) +of +([0-9]{1,4}) *$/i);
 if(!m||Number(m[1])<1||Number(m[2])<Number(m[1]))return null;
 return '第 '+m[1]+' 頁，共 '+m[2]+' 頁';
}
export function standalonePrintedURL(source){
 if(typeof source!=='string'||/[\u0000-\u001f\u007f]/u.test(source))return false;const s=source.trim();
 if(!/^(?:https?:\/\/[^/?#\s<>\\]+|www\.[^/?#\s<>\\]+)(?:[/?#][^\s<>\\]*)?$/iu.test(s))return false;
 try{const u=new URL(/^www\./iu.test(s)?'https://'+s:s);return /^https?:$/u.test(u.protocol)&&Boolean(u.hostname)&&!u.username&&!u.password;}catch{return false;}
}
// These are the exact preexisting renderer roles, not arbitrary filenames,
// capitalized words or superficially similar equipment models.
export function printedSafeLabelRole(source,{maintenanceContext=false}={}){
 if(typeof source!=='string')return null;const t=source.trim();
 if(standalonePrintedURL(source))return 'standalone-url';
 if(knownPrintedEquipmentModel(source))return 'known-equipment-model';
 if(/^RIT SMFL$/u.test(t)||/^R\s*[·•]\s*I\s*[·•]\s*T$/u.test(t))return 'known-institution';
 if(/^(?:ST|ND|RD|TH|PM|PVD|RIE|UV|DUV|EUV|HS|DI|PPE|AS|IT)[.]?$/u.test(t))return 'known-abbreviation';
 if(/^Lam\s+2300\s+Exelan\s+Flex\s+Oxide\s+Etch\s+Hot\s+Plate\s+PM\s+\d{6,8}\.docx$/iu.test(t)||maintenanceContext&&/^LAM [1-9]\d{2,3} (?:POLY|OXIDE) ETCH Wet Scrub PM \d{6,8}\.docx$/iu.test(t))return 'known-document-reference';
 if(maintenanceContext&&/^HT4500-LAMHP1$/iu.test(t))return 'known-context-part';
 return null;
}
export const unscopedPrintedSymbol=source=>typeof source==='string'&&/^[A-Z][.]?$/u.test(source.trim());
const pureNumber=/^(?:[-+−±]?(?:\d+(?:\.\d+)?|\.\d+)(?:\s*[%°℃″′])?)(?:\s*[-–/,.:]\s*\d+(?:\.\d+)?)*$/u;
// Exact publisher evidence from the fixed public RIT TEOS edition. This is
// an institution header role only, not an authorization for public lookup,
// an arbitrary bare acronym, a translated relation, or any paint/store.
const ritTeosEdition='5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7';
const ritTeosPageRows=Object.freeze([26,24,20,14,33,33,26,27]);
export function verifiedInstitutionHeaderLiteral(source,{documentDigest=null,sourcePage=null,sourceOrdinal=null,nativePageLines=null}={}){
 if(source!=='RIT'||sourceOrdinal!==0||documentDigest!==ritTeosEdition||!Number.isInteger(sourcePage)||sourcePage<1||sourcePage>ritTeosPageRows.length||
    !Array.isArray(nativePageLines)||nativePageLines.length!==ritTeosPageRows[sourcePage-1])return false;
 const lines=Array.from({length:nativePageLines.length},(_,i)=>Object.getOwnPropertyDescriptor(nativePageLines,String(i))?.value);
 if(lines.some(x=>typeof x!=='string'))return false;
 const title='Title: P5000 Chamber A - TEOS',institution='RIT SMFL';
 return lines[0]==='RIT'&&lines[1]===title&&lines[sourcePage===1?8:5]===institution&&
  ['RIT',title,institution].every(x=>lines.filter(line=>line===x).length===1);
}
export function printedLiteralPolicy(source,{maintenanceContext=false,nativePageLines=null,documentDigest=null,sourcePage=null,sourceOrdinal=null,nativePageUnits=null,nativePageRotation=null,nativePageView=null}={}){
 if(typeof source!=='string'||!source.trim())return Object.freeze({role:null,preserve:false,approved:false});
 const t=source.trim(),label=printedSafeLabelRole(source,{maintenanceContext});
 let role=label,approved=true;
 if(!role&&verifiedInstitutionHeaderLiteral(source,{documentDigest,sourcePage,sourceOrdinal,nativePageLines}))role='verified-institution-header';
 if(!role&&verifiedPublicFilenameFooterLiteral(source,{documentDigest,sourcePage,sourceOrdinal,nativePageLines,nativePageUnits,nativePageRotation,nativePageView}))role='verified-public-filename-footer';
 if(!role&&unscopedPrintedSymbol(source)){role='unscoped-symbol';approved=false;}
 if(!role&&pureNumber.test(t))role='printed-number';
 if(!role&&isStandalonePrintedNotation(source)){
  if(/^HT\d{3,}[A-Z0-9]*(?:-[A-Z0-9]+){0,3}$/iu.test(t)){role='part-number-form';approved=false;}
  else role='package-printed-notation';
 }
 if(!role&&Array.isArray(nativePageLines)&&readPublisherLiteralTable(source,nativePageLines)===source)role='verified-table-role';
 return Object.freeze({role,preserve:!!role,approved:!!role&&approved});
}
// The order screen is intentionally separate from lexical translation. The
// original printed engineering spelling and explicit operator stay attached
// to each numeric value; generic translation may not reorder these tokens.
export const printedNumericTokens=s=>s.normalize('NFKC').match(/(?:[-+−±][ \t]*)?(?:\d+(?:[.,]\d+)*|\.\d+)(?:[Ee][-+−]?\d+)?/gu)?.map(x=>x.replace(/\s+/gu,'').replace('−','-'))??[];
const operators=s=>Array.from(s.matchAll(/(?:<=|>=|≤|≥|<|>|=|±)\s*[-+−]?(?:\d+(?:\.\d+)?|\.\d+)/gu),m=>m[0].replace(/\s+/gu,'').replace('−','-'));
const measurements=s=>printedEngineeringLiteralRanges(s).map(([a,b])=>s.slice(a,b).replace(/\s+/gu,''));
// A structured printed identifier is only lexically protected, not an
// approved identity or a full literal row. Its original spelling, number of
// occurrences and order among identifiers must match exactly. The digits
// inside it are not independently ordered numerical quantities.
const identifier=/(?<![A-Za-z0-9._/-])[A-Z]{2,10}(?:[-_/][A-Z]{1,10}){0,2}[-_/][A-Z0-9]*\d[A-Z0-9]*(?:[-_/][A-Z0-9]+){0,4}(?![A-Za-z0-9]|[._/-][A-Za-z0-9])/gu;
function protectedNumbers(text){
 const identifiers=[],engineering=printedEngineeringLiteralRanges(text);
 const quantities=text.replace(identifier,(m,at)=>{
  const end=at+m.length,firstDigit=m.search(/\d/u);
  // Do not turn a physical quantity into a code just because an uppercase
  // prefix happens to abut it. Written-out unit aliases are inspected only
  // in the immediate next word, never across another intervening clause.
  const nextUnit=text.slice(end).match(/^[ \t]*[\p{L}°]+/u)?.[0]??'';
  if(engineering.some(([a,b])=>a<end&&at<b)||explicitNumberUnitPairs(m.slice(firstDigit)+nextUnit).length)return m;
  identifiers.push(m);return ' '.repeat(m.length);
 });
 return {identifiers:Object.freeze(identifiers),quantities};
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function printedNumericInvariant(source,target){
 const left=protectedNumbers(source),right=protectedNumbers(target);
 const witness=({identifiers,quantities})=>Object.freeze({identifiers,values:Object.freeze(printedNumericTokens(stripCompoundExponents(quantities))),operators:Object.freeze(operators(quantities)),measurements:Object.freeze(measurements(quantities)),unitPairs:Object.freeze(explicitNumberUnitPairs(quantities))});
 const expected=witness(left),actual=witness(right);
 const rawOrderMatch=same(printedNumericTokens(source),printedNumericTokens(target));
 // Keep the established independently checked thickness/part draft gate
 // and its raw-order warning. A similar but incomplete role must not gain
 // ordinary clear-reading admission via the new identifier separation.
 const roleOrderReview=!rawOrderMatch&&/\bthick on part\b/iu.test(source);
 const identifiersMatch=same(expected.identifiers,actual.identifiers),valuesMatch=same(expected.values,actual.values),operatorsMatch=same(expected.operators,actual.operators),unitPairsMatch=same(expected.unitPairs,actual.unitPairs);
 // Every source-printed engineering literal must survive in original order.
 // A target may additionally use an explicit canonical symbol only for an
 // already witnessed spelled-out unit pair (e.g. 15 seconds -> 15 s).
 // The same ordered canonical pair list independently excludes invented units.
 let next=0,additionalAliases=true;
 for(const literal of actual.measurements){
  if(literal===expected.measurements[next])next++;
  else if(!explicitNumberUnitPairs(literal).length)additionalAliases=false;
 }
 const measurementsMatch=unitPairsMatch&&additionalAliases&&next===expected.measurements.length;
 // These customary quantity names have multiple physical standards unless
 // an independent source role establishes the standard. Keep them visible
 // for review; no generic translation or silent conversion earns acceptance.
 const unresolvedUnitRole=[...expected.unitPairs,...actual.unitPairs].some(([,unit])=>unit==='gallon'||unit==='barrel'||unit==='fluid-ounce'||unit==='unresolved-compound');
 return Object.freeze({expected,actual,identifiersMatch,valuesMatch,operatorsMatch,measurementsMatch,unitPairsMatch,rawOrderMatch,roleOrderReview,unresolvedUnitRole,exact:identifiersMatch&&valuesMatch&&operatorsMatch&&measurementsMatch&&unitPairsMatch&&!roleOrderReview&&!unresolvedUnitRole});
}

// Whole source roles, not a general English/no-English classifier. Only a
// complete immutable role is eligible. Unknown printed part shapes may be
// preserved, but their identity still requires independent context review.
import {isStandalonePrintedNotation,printedEngineeringLiteralRanges,explicitNumberUnitPairs} from './operation-bindings.mjs';
import {readPublisherLiteralTable} from './publisher-literal-table.mjs';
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
 if(/^RIT SMFL$/u.test(t)||/^R\s*[·•]\s*I\s*[·•]\s*T$/u.test(t))return 'known-institution';
 if(/^(?:ST|ND|RD|TH|PM|PVD|RIE|UV|DUV|EUV|HS|DI|PPE|AS|IT)[.]?$/u.test(t))return 'known-abbreviation';
 if(/^Lam\s+2300\s+Exelan\s+Flex\s+Oxide\s+Etch\s+Hot\s+Plate\s+PM\s+\d{6,8}\.docx$/iu.test(t)||maintenanceContext&&/^LAM [1-9]\d{2,3} (?:POLY|OXIDE) ETCH Wet Scrub PM \d{6,8}\.docx$/iu.test(t))return 'known-document-reference';
 if(maintenanceContext&&/^HT4500-LAMHP1$/iu.test(t))return 'known-context-part';
 return null;
}
export const unscopedPrintedSymbol=source=>typeof source==='string'&&/^[A-Z][.]?$/u.test(source.trim());
const pureNumber=/^(?:[-+−±]?(?:\d+(?:\.\d+)?|\.\d+)(?:\s*[%°℃″′])?)(?:\s*[-–/,.:]\s*\d+(?:\.\d+)?)*$/u;
export function printedLiteralPolicy(source,{maintenanceContext=false,nativePageLines=null}={}){
 if(typeof source!=='string'||!source.trim())return Object.freeze({role:null,preserve:false,approved:false});
 const t=source.trim(),label=printedSafeLabelRole(source,{maintenanceContext});
 let role=label,approved=true;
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
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function printedNumericInvariant(source,target){
 const expected=Object.freeze({values:Object.freeze(printedNumericTokens(source)),operators:Object.freeze(operators(source)),measurements:Object.freeze(measurements(source)),unitPairs:Object.freeze(explicitNumberUnitPairs(source))});
 const actual=Object.freeze({values:Object.freeze(printedNumericTokens(target)),operators:Object.freeze(operators(target)),measurements:Object.freeze(measurements(target)),unitPairs:Object.freeze(explicitNumberUnitPairs(target))});
 const valuesMatch=same(expected.values,actual.values),operatorsMatch=same(expected.operators,actual.operators),unitPairsMatch=same(expected.unitPairs,actual.unitPairs);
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
 return Object.freeze({expected,actual,valuesMatch,operatorsMatch,measurementsMatch,unitPairsMatch,exact:valuesMatch&&operatorsMatch&&measurementsMatch&&unitPairsMatch});
}

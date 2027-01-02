import {reviewedCorpusScopeId} from './verified-corpus-terms.mjs';
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
// Map roles in an entire source heading; arbitrary prose never enters this path.
// Keep the manufacturer/model prefix and printed measurements byte-for-byte.
const types=new Map([
 ['process','製程'],['metal etch','金屬蝕刻'],['oxide etch','氧化物蝕刻'],
 ['poly etch','多晶矽蝕刻'],['cvd poly','CVD 多晶矽'],['degas','除氣'],['preclean','預清洗'],
]);
const header=/^(.*?)\b(?:(PROCESS|(?:METAL|OXIDE|POLY)\s+ETCH|CVD\s+POLY|DEGAS|PRECLEAN)\s+)?CHAMBER\s+(?:(SCRUB)\s+)?(?:PM|PREVENTIVE\s+MAINTENANCE)(?:\s+(PROCEDURE|KIT))?(?:\s*(\(\s*CONT(?:INUED|[’']?D|\.)?\s*\)))?\s*([:：])?$/iu;
const knownIdentity = /^(?:(?:\d+(?:\.\d+)?\s*mm)\s+)?(?:(?:AMAT|APPLIED MATERIALS[®™*]*)\s+(?:HDP|ENDURA[®™*]*|DPS[®™*]*|QUANTUM[®™*]*(?:\s+|[\-–])X[®™*]*|5500\s+TXZ[®™*]*|XGEN\s+300)|LAM\s+(?:2300|4520|490|9400)|(?:TEL|TOKYO ELECTRON[®™*]*)\s+UNITY\s+2\s+DRM)(?:\s+\d+(?:\.\d+)?\s*mm)?$/iu;
const unwanted=/\b(?:do|not|never|before|after|when|unless|use|perform|refer|review|follow|using|please|prepare|requires?|during|and|or|on|for|in|is|of|a|the)\b/iu;
export function renderScopedChamberTitle(source,scoped){
 if(!scoped)return null;
 const s=source.trim();
 if(!s||s.length>110||/[\r\n]/u.test(s))return null;
 const m=header.exec(s);if(!m)return null;
 const [,head,type,scrub,product,continued,terminal]=m;
 const prefix=head.trim();
 // Without independent equipment scope a known vendor/model identity is mandatory.
 if(!prefix||!knownIdentity.test(prefix))return null;
 if(prefix&&(unwanted.test(prefix)||!/^[A-Za-z0-9®™*._ /–-]+$/u.test(prefix)))return null;
 // Unknown module descriptions should not be passed off as known equipment IDs.
 if(/\b(?:ETCH|PROCESS|DEGAS|PRECLEAN|CHAMBER|PM|CLEAN|PROCEDURE|KIT)\b/iu.test(prefix))return null;
 // A full scrub-maintenance procedure heading is prose, not a fresh imperative.
 if(scrub&&product?.toLowerCase()!=='procedure')return null;
 if(type?.toLowerCase().replace(/\s+/gu,' ')==='cvd poly'&&!/^AMAT\s+XGEN\s+300$/iu.test(prefix))return null;
 const unit=type?types.get(type.toLowerCase().replace(/\s+/gu,' ')):'';
 const kind=product?.toLowerCase()==='kit'?'套件':product?'流程':'';
 return (prefix?prefix+' ':'')+unit+'腔室'+(scrub?'刷洗':'')+'預防保養'+kind+(continued?'（續）':'')+(terminal?'：':'');
}

// A complete independently printed vendor/model + etching-process heading
// does not denote a chemical (ethylene oxide) or an imperative. Reuse the
// closed maintenance-title process vocabulary without inventing a chamber.
export function renderScopedEquipmentProcessTitle(source,nativePageLines){
 if(typeof source!=='string'||source.length>110||/[\r\n]/u.test(source)||!Array.isArray(nativePageLines)||nativePageLines.filter(x=>x===source).length!==1)return null;
 const m=source.match(/^(.*?)[ \t]+((?:Metal|Oxide|Poly)[ \t]+Etch)([:：])?$/iu);
 if(!m||!knownIdentity.test(m[1])||unwanted.test(m[1]))return null;
 const type=types.get(m[2].toLowerCase().replace(/[ \t]+/gu,' '));
 return type?m[1]+' '+type+(m[3]?'：':''):null;
}

// Only these independently recognized complete corpus identity + role
// combinations may reuse the existing closed process vocabulary. The
// original manufacturer/model prefix is never passed through inference.
// Chamber is the user's retained equipment term, not an extra operation.
const scopedCorpusTitles=[
 {id:'tel-oxs-etch',pattern:/^(TEL[ \t]+OXS)[ \t]+ETCH$/iu,role:'蝕刻',roleKeys:[['etch','蝕刻']]},
 {id:'lam-rainbow-9600-metal-etch',pattern:/^(LAM[ \t]+RAINBOW[ \t]+9600)[ \t]+METAL[ \t]+ETCH[ \t]+SYSTEM$/iu,role:types.get('metal etch')+'系統',roleKeys:[['etch','蝕刻'],['metal etch','金屬蝕刻'],['system','系統'],['etch system','蝕刻系統'],['metal etch system','金屬蝕刻系統']]},
 {id:'amat-pvd-txz',pattern:/^(AMAT[ \t]+PVD[ \t]+TXZ)[ \t]+CHAMBER$/iu,role:'Chamber',roleKeys:[['chamber','Chamber']],literal:true}
];
function exactScopedCorpusTitle(source,{nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageLines:lines,documentDigest,sourcePage,sourceOrdinal}={}){
 try{
  if(typeof source!=='string'||source.length>110)return null;
  const candidates=scopedCorpusTitles.map(rule=>({rule,match:source.match(rule.pattern)})).filter(x=>x.match);
  if(candidates.length!==1)return null;
  const {rule,match}=candidates[0];
  if(!doc?.renderComparison||documentDigest!==doc.fileDigest||!/^[a-f0-9]{64}$/u.test(documentDigest??'')||
     !Number.isSafeInteger(sourcePage)||sourcePage<1||sourcePage>3||doc.sections?.[sourcePage-1]!==section||section?.units!==units||
     !Array.isArray(units)||!Array.isArray(lines)||units.length!==lines.length||units.some((u,i)=>u.text!==lines[i])||
     lines.filter(t=>t===source).length!==1||reviewedCorpusScopeId(doc.sections)!==rule.id)return null;
  const i=lines.indexOf(source),unit=units[i],owner=nativeItemOwnershipForDocument(doc,sourcePage)?.rows[i];
  if(i<0||i>=28||sourceOrdinal!=null&&sourceOrdinal!==i||unit.orig!==source||unit.boxes?.length!==1||unit.noOverlay===true||owner?.role!=='native-extraction-source-items-only'||
     owner.sourceSHA!==boundedSourceSHA256(source))return null;
  const text=match[1]+' '+rule.role;
  return {rule,text};
 }catch{return null;}
}
export function renderScopedCorpusEquipmentTitle(source,terms,context){
 const proof=exactScopedCorpusTitle(source,context);if(!proof||!(terms instanceof Map)||!(terms.userKeys instanceof Set))return null;
 const lower=source.toLowerCase(),inside=k=>typeof k==='string'&&k.length>0&&new RegExp('(?<![A-Za-z0-9])'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z0-9])','iu').test(lower);
 // Explicit current corrections win; a related foreign glossary entry must
 // not be silenced by the reviewed title. Chamber may itself be the exact
 // current literal preference; the old default is not a user override.
 if([...terms.userKeys].some(k=>inside(k)&&!(proof.rule.literal&&k==='chamber'&&terms.get(k)==='Chamber')))return null;
 if(terms.has(lower))return null;
 for(const [key,value] of proof.rule.roleKeys)if(terms.has(key)&&terms.get(key)!==value&&
     !(proof.rule.literal&&key==='chamber'&&!terms.userKeys.has(key)&&terms.get(key)==='腔室'))return null;
 return {text:proof.text,literal:proof.rule.literal===true};
}
export function verifiedScopedCorpusEquipmentLiteral(source,context){
 const proof=exactScopedCorpusTitle(source,context);
 return !!proof?.rule.literal&&proof.text===source;
}


// Complete original AMAT ENDURA maintenance title, not a detached generic
// brand. Preserve the actual model token (case and trademark), and require
// the independently printed page identity as context for retained recovery.
// This is a source reading only; a proved historical archive stays prior.
export function renderRetainedEnduraMaintenanceTitle(source,lines){
 if(typeof source!=='string'||!Array.isArray(lines)||lines.filter(t=>t===source).length!==1)return null;
 const i=lines.indexOf(source),s=source.trim();
 if(i>4||!lines.slice(0,i).some(t=>typeof t==='string'&&/^www\.foamtecintlwcc\.com$/iu.test(t.trim()))||!lines.slice(0,i).some(t=>typeof t==='string'&&/^This Document (?:Is )?For Reference Only$/iu.test(t.trim())))return null;
 if(!/^AMAT\s+ENDURA[®™*]*\s+(?:DEGAS|PRECLEAN)\s+CHAMBER\s+PM\s+PROCEDURE(?:\s*\(CONT[’']?D\))?\s*:\s*$/iu.test(s))return null;
 return renderScopedChamberTitle(s,true);
}

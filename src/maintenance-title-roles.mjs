// Map roles in an entire source heading; arbitrary prose never enters this path.
// Keep the manufacturer/model prefix and printed measurements byte-for-byte.
const types=new Map([
 ['process','製程'],['metal etch','金屬蝕刻'],['oxide etch','氧化物蝕刻'],
 ['poly etch','多晶矽蝕刻'],['cvd poly','CVD 多晶矽'],['degas','除氣'],['preclean','預清洗'],
]);
const header=/^(.*?)\b(?:(PROCESS|(?:METAL|OXIDE|POLY)\s+ETCH|CVD\s+POLY|DEGAS|PRECLEAN)\s+)?CHAMBER\s+(?:(SCRUB)\s+)?(?:PM|PREVENTIVE\s+MAINTENANCE)(?:\s+(PROCEDURE|KIT))?(?:\s*(\(\s*CONT(?:INUED|[’']?D|\.)?\s*\)))?\s*([:：])?$/iu;
const knownIdentity = /^(?:(?:\d+(?:\.\d+)?\s*mm)\s+)?(?:(?:AMAT|APPLIED MATERIALS[®™*]*)\s+(?:HDP|DPS[®™*]*|QUANTUM[®™*]*(?:\s+|[\-–])X[®™*]*|5500\s+TXZ[®™*]*|XGEN\s+300)|LAM\s+(?:2300|4520|490|9400)|(?:TEL|TOKYO ELECTRON[®™*]*)\s+UNITY\s+2\s+DRM)(?:\s+\d+(?:\.\d+)?\s*mm)?$/iu;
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

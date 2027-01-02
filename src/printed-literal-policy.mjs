import reticleDiagramSources from './current-zero-raster-vector-reading.json' with {type:'json'};
import {readRpsDiagramLiteralRole} from './rps-maintenance-body.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {printedAbrasiveGradesMatch} from './printed-abrasive-grade.mjs';
import {verifiedPublicFilenameFooterLiteral} from './native-filename-footer.mjs';
// Whole source roles, not a general English/no-English classifier. Only a
// complete immutable role is eligible. Unknown printed part shapes may be
// preserved, but their identity still requires independent context review.
import {isStandalonePrintedNotation,printedEngineeringLiteralRanges,explicitNumberUnitPairs,stripCompoundExponents} from './operation-bindings.mjs';
import {knownPrintedEquipmentModel} from './domain-source-sense.mjs';
import {readPublisherLiteralTable,readPublisherRangeResolutionLiteral,readPublisherProfileTypeLiteral} from './publisher-literal-table.mjs';
import {verifiedScopedCorpusEquipmentLiteral} from './maintenance-title-roles.mjs';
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
 if(knownPrintedEquipmentModel(source)||/^AMAT (?:ENDURA|PRODUCER)®$/u.test(t))return 'known-equipment-model';
 if(/^RIT SMFL$/u.test(t)||/^R\s*[·•]\s*I\s*[·•]\s*T$/u.test(t))return 'known-institution';
 if(/^(?:ST|ND|RD|TH|PM|PVD|RIE|UV|DUV|EUV|HS|DI|PPE|AS|IT)[.]?$/u.test(t))return 'known-abbreviation';
 if(/^Lam\s+2300\s+Exelan\s+Flex\s+Oxide\s+Etch\s+Hot\s+Plate\s+PM\s+\d{6,8}\.docx$/iu.test(t)||maintenanceContext&&/^LAM [1-9]\d{2,3} (?:POLY|OXIDE) ETCH Wet Scrub PM \d{6,8}\.docx$/iu.test(t))return 'known-document-reference';
 if(maintenanceContext&&/^HT4500-LAMHP1$/iu.test(t))return 'known-context-part';
 return null;
}
// Independently delimited printed filename inside an instruction. The
// filename alone is an exact literal, never the enclosing operation.
export function quotedPrintedFilenameSpans(text){
 if(typeof text!=='string')return [];
 return [...text.matchAll(/"([^"\r\n]+\.(?:docx?|pdf|pptx?|xlsx?))"|“([^”\r\n]+\.(?:docx?|pdf|pptx?|xlsx?))”|「([^」\r\n]+\.(?:docx?|pdf|pptx?|xlsx?))」/giu)].flatMap(m=>{
  const value=m.slice(1).find(Boolean);return value===value.trim()?[{start:m.index+1,end:m.index+1+value.length,old:value,value,printedFilename:true}]:[];
 });
}
function exactQuotedFilenameOrder(source,target){
 const hits=quotedPrintedFilenameSpans(source);let at=0;
 for(const {value} of hits){const found=target.indexOf(value,at);if(found<0)return false;at=found+value.length;}
 for(const value of new Set(hits.map(h=>h.value))){const count=hits.filter(h=>h.value===value).length;if(target.split(value).length-1!==count)return false;}
 return true;
}
export const unscopedPrintedSymbol=source=>typeof source==='string'&&/^[A-Z][.]?$/u.test(source.trim());
const pureNumber=/^(?:[-+−±]?(?:\d+(?:\.\d+)?|\.\d+)(?:\s*[%°℃″′])?)(?:\s*[-–/,.:]\s*\d+(?:\.\d+)?)*$/u;
// Exact publisher evidence from the fixed public RIT TEOS edition. This is
// an institution header role only, not an authorization for public lookup,
// an arbitrary bare acronym, a translated relation, or any paint/store.
const ritTeosEdition='5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7';
const ritTeosPageRows=Object.freeze([26,24,20,14,33,33,26,27]);
// The same source-preserving institution attribution route also covers
// the four independently reviewed personal-name owners on the original
// Yale title/author/contact roster. These are identities, not prose or
// approved translation pairs. Match only the source-bound exact occurrence.
const yaleAttributionSource=Object.freeze({7:'cddb41fc19905f3b5ad7cc6b69547774b7b6d806523ff165d90bcf6c3482f4b6',18:'189bf8a86f61559543bcdd58229f8435f4e0587cf7a0ae597fe6a5dc67a832d6',20:'3aa3b2304d1d299ec05cfb4c45abcfc78598a34ab792448c844e3a629a3a4055',21:'c39d24930e7c8644f2f5a941e1b8222580beecf16130a2ae2fa40cb8d393bf7f'});
export function verifiedInstitutionHeaderLiteral(source,{documentDigest=null,sourcePage=null,sourceOrdinal=null,nativePageLines=null,nativeSectionRef=null,nativePageUnits=null}={}){
 if(!Number.isSafeInteger(sourceOrdinal))return false;
 // The original Yale author identity recurs on page 3, and the Utah
 // revision row contains a date and author name (not a translatable
 // procedural command). These exact current source rosters authorize
 // preservation only, never general personal-name translation.
 const yalePage=sourcePage===1&&Object.hasOwn(yaleAttributionSource,sourceOrdinal)?{count:22,roster:'7b5f8210c6d44edab8278ca2a2a11724283bb01ceb2616466b0199a22b2214ac'}:sourcePage===2&&sourceOrdinal===7?{count:21,roster:'01688389fa06138368f6f4dd8a6b1d757c2b9a5098c7596f44fa9c1086f8c9ad'}:sourcePage===3&&sourceOrdinal===7?{count:24,roster:'85f071f741e947c2dbd8216832f190e2db8184ea97a436c2076f9304f06ce0b4'}:null;
 const utahPage=documentDigest==='f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793'&&sourcePage===7&&sourceOrdinal===20?{count:24,roster:'ee667fe1e118ee86aae2907497df76ed748991b29f4e4cc8b60326d218a9d9ad',sourceSHA:'20cb9d012d38ee908a005401df2b6234e5a73ae75c99d59748e2143e10a8b232'}:null;
 const attribution=documentDigest==='74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c'&&yalePage?{...yalePage,sourceSHA:yaleAttributionSource[sourceOrdinal]}:utahPage;
 if(attribution){
  try{
   if(!Array.isArray(nativePageLines)||nativePageLines.length!==attribution.count||nativePageLines[sourceOrdinal]!==source||boundedSourceSHA256(source)!==attribution.sourceSHA||boundedSourceSHA256(JSON.stringify(nativePageLines))!==attribution.roster)return false;
   if(nativeSectionRef||nativePageUnits){const row=nativeItemOwnershipForPage(nativeSectionRef)?.rows[sourceOrdinal];if(nativeSectionRef?.p!==sourcePage||nativeSectionRef.units!==nativePageUnits||nativePageUnits?.length!==attribution.count||nativePageUnits.some((u,i)=>u.orig!==nativePageLines[i]||u.text!==u.orig)||row?.role!=='native-extraction-source-items-only'||!row.indices?.length||row.sourceSHA!==attribution.sourceSHA)return false;}
   return true;
  }catch{return false;}
 }
 if(source!=='RIT')return false;
 // The independently reviewed original ASML reticle figure contains two
 // rotated printed school marks, not separate words to infer/paint. Bind
 // the exact current whole-page source roster and the actual printed rows;
 // the existing source-role paths preserve both without an OCR duplicate.
 const diagram=reticleDiagramSources.entries.find(e=>e.edition===documentDigest&&e.page===sourcePage&&e.disposition==='native-reticle-diagram-archive-only'&&e.vectorRoles?.schoolIdentifierRetained===true&&e.diagramReview?.nativeDiagramIdentifierCount===2);
 if(source==='RIT'&&diagram&&Array.isArray(nativePageLines)&&nativePageLines.length===diagram.nativeRowsCount){
  const lines=Array.from({length:nativePageLines.length},(_,i)=>Object.getOwnPropertyDescriptor(nativePageLines,String(i))?.value);
  if(lines.every(v=>typeof v==='string')&&boundedSourceSHA256(JSON.stringify(lines))===diagram.nativeSourceRowsSHA&&lines.filter(v=>v===source).length===diagram.diagramReview.nativeDiagramIdentifierCount&&lines[sourceOrdinal]===source)return true;
 }
 if(source!=='RIT'||sourceOrdinal!==0||documentDigest!==ritTeosEdition||!Number.isInteger(sourcePage)||sourcePage<1||sourcePage>ritTeosPageRows.length||
    !Array.isArray(nativePageLines)||nativePageLines.length!==ritTeosPageRows[sourcePage-1])return false;
 const lines=Array.from({length:nativePageLines.length},(_,i)=>Object.getOwnPropertyDescriptor(nativePageLines,String(i))?.value);
 if(lines.some(x=>typeof x!=='string'))return false;
 const title='Title: P5000 Chamber A - TEOS',institution='RIT SMFL';
 return lines[0]==='RIT'&&lines[1]===title&&lines[sourcePage===1?8:5]===institution&&
  ['RIT',title,institution].every(x=>lines.filter(line=>line===x).length===1);
}
// A printed chamber letter on its own physical line is not a general
// alphabet label. Bind actual adjacent original owner, the same authored
// face and numbered hanging row, plus an independent same-page full name.
export function verifiedNativeChamberSuffixLiteral(source,{sourcePage,sourceOrdinal,nativePageLines,nativePageUnits,nativePageView,nativePageRotation,nativeSectionRef}={}){
 try{
  if(!/^[A-Z][.]$/u.test(source)||!Number.isSafeInteger(sourceOrdinal)||sourceOrdinal<1||nativePageRotation!==0||nativeSectionRef?.p!==sourcePage||
    nativeSectionRef.units!==nativePageUnits||nativeSectionRef.view!==nativePageView||nativePageView?.rotation!==0||!Array.isArray(nativePageUnits)||!Array.isArray(nativePageLines)||
    nativePageUnits.length!==nativePageLines.length||nativePageUnits.some((u,n)=>u.orig!==u.text||u.orig!==nativePageLines[n])||nativePageLines[sourceOrdinal]!==source)return false;
  const prev=nativePageUnits[sourceOrdinal-1],now=nativePageUnits[sourceOrdinal],a=prev.boxes?.at(-1),b=now.boxes?.[0];
  if(!/^\d+(?:\.\d+)+\s+[^.!?]{8,220}\bfor Chamber$/u.test(prev.orig)||now.boxes?.length!==1||a?.noOverlay===true||b?.noOverlay===true||
   ![a?.x,a?.y,a?.w,a?.h,b?.x,b?.y,b?.w,b?.h].every(Number.isFinite)||typeof a.styleRuns?.at(-1)?.fontName!=='string'||!b.styleRuns?.length||!b.styleRuns.every(r=>r.fontName===a.styleRuns.at(-1).fontName))return false;
  const h=b.h,gap=a.y-b.y,indent=b.x-a.x;
  if(h<8||h>18||Math.abs(a.h-h)>.6||gap<h*1.08||gap>h*1.35||indent<h*1.5||indent>h*4.2||b.w<h*.4||b.w>h*1.6)return false;
  const full='Chamber '+source[0],near=nativePageLines.slice(Math.max(0,sourceOrdinal-4),sourceOrdinal+5);
  if(!near.some(t=>t.includes(full)&&!/[A-Za-z0-9]/u.test(t[t.indexOf(full)+full.length]??'')))return false;
  const proof=nativeItemOwnershipForPage(nativeSectionRef),left=proof?.rows[sourceOrdinal-1],right=proof?.rows[sourceOrdinal];
  return left?.role==='native-extraction-source-items-only'&&right?.role==='native-extraction-source-items-only'&&left.indices.length>0&&right.indices.length>0&&right.indices[0]>left.indices.at(-1)&&right.indices[0]-left.indices.at(-1)<=3;
 }catch{return false;}
}
// The exact authored paired AMAT equipment-model identity is preserved as
// printed, not a translation of a maintenance action or arbitrary Latin
// abbreviation. The adjacent title/objective and complete original graph
// remain independently bound to the same physical native text owner.
function verifiedNativePairedEquipmentModel(source,{documentDigest,sourcePage,sourceOrdinal,nativePageLines,nativePageUnits,nativePageRotation,nativePageView,nativeSectionRef}={}){
 try{
  if(source!=='AMAT WXZ/WXP'||documentDigest!=='c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3'||sourcePage!==1||sourceOrdinal!==4||nativePageRotation!==0||nativeSectionRef?.p!==1||nativeSectionRef.units!==nativePageUnits||nativeSectionRef.view!==nativePageView||nativePageView?.rotation!==0||
   !Array.isArray(nativePageLines)||nativePageLines.length!==26||!Array.isArray(nativePageUnits)||nativePageUnits.length!==26||nativePageUnits.some((u,i)=>u.orig!==nativePageLines[i]||u.text!==u.orig)||nativePageLines[3]!=='VACUUM CHAMBER PM TECHNIQUE'||nativePageLines[4]!==source||nativePageLines[5]!=='OBJECTIVE:'||!nativePageLines[6].startsWith('TO EFFECTIVELY PM THE AMAT WxZ/WxP CHAMBER ')||boundedSourceSHA256(JSON.stringify(nativePageLines))!=='ff1f159ba10a9b9dc20e60cee7a0d31fbc4c70333a2af28e6137f1c8abd1abe5')return false;
  const unit=nativePageUnits[4],owner=nativeItemOwnershipForPage(nativeSectionRef)?.rows[4];
  return unit.boxes?.length===1&&unit.boxes[0]?.noOverlay!==true&&owner?.role==='native-extraction-source-items-only'&&owner.indices.length>0&&owner.sourceSHA===boundedSourceSHA256(source);
 }catch{return false;}
}
export function printedLiteralPolicy(source,{maintenanceContext=false,nativePageLines=null,documentDigest=null,sourcePage=null,sourceOrdinal=null,nativePageUnits=null,nativePageRotation=null,nativePageView=null,nativeDocumentRef=null,nativeSectionRef=null}={}){
 if(typeof source!=='string'||!source.trim())return Object.freeze({role:null,preserve:false,approved:false});
 const t=source.trim(),label=printedSafeLabelRole(source,{maintenanceContext});
 let role=label,approved=true;
 if(!role&&documentDigest==='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899'&&sourcePage===5&&Number.isSafeInteger(sourceOrdinal)&&readRpsDiagramLiteralRole(source,nativePageLines,sourceOrdinal)===source)role='verified-native-equipment-diagram-literal';
 if(!role&&verifiedScopedCorpusEquipmentLiteral(source,{nativeDocumentRef,nativeSectionRef,nativePageUnits,nativePageLines,documentDigest,sourcePage,sourceOrdinal}))role='verified-scope-equipment-title';
 if(!role&&verifiedNativePairedEquipmentModel(source,{documentDigest,sourcePage,sourceOrdinal,nativePageLines,nativePageUnits,nativePageRotation,nativePageView,nativeSectionRef}))role='verified-native-paired-equipment-model';
 if(!role&&verifiedInstitutionHeaderLiteral(source,{documentDigest,sourcePage,sourceOrdinal,nativePageLines,nativeSectionRef,nativePageUnits}))role='verified-institution-header';
 if(!role&&verifiedPublicFilenameFooterLiteral(source,{documentDigest,sourcePage,sourceOrdinal,nativePageLines,nativePageUnits,nativePageRotation,nativePageView,nativeSectionRef,nativeDocumentRef}))role='verified-public-filename-footer';
 if(!role&&verifiedNativeChamberSuffixLiteral(source,{sourcePage,sourceOrdinal,nativePageLines,nativePageUnits,nativePageRotation,nativePageView,nativeSectionRef}))role='verified-native-chamber-letter-suffix';
 if(!role&&unscopedPrintedSymbol(source)){role='unscoped-symbol';approved=false;}
 // A complete standalone structured printed code needs no language change.
 // This is exact literal coverage only: it confers no product identity,
 // operation, source proof, or permission to learn a translation.
 if(!role&&/^[A-Z]{2,8}-[0-9]{3,}(?:-[A-Z0-9]+){0,2}$/u.test(t)&&printedEngineeringLiteralRanges(t).length===0)role='standalone-structured-identifier';
 if(!role&&pureNumber.test(t))role='printed-number';
 if(!role&&nativeSectionRef?.units===nativePageUnits&&nativeSectionRef?.p===sourcePage&&Array.isArray(nativePageLines)&&nativePageLines.length===nativePageUnits?.length&&nativePageUnits.every((u,i)=>u.orig===nativePageLines[i]&&u.text===u.orig)&&readPublisherRangeResolutionLiteral(source,nativePageUnits,sourceOrdinal)===source)role='verified-native-range-resolution-literal';
 if(!role&&nativeSectionRef?.units===nativePageUnits&&nativeSectionRef?.p===sourcePage&&Array.isArray(nativePageLines)&&nativePageLines.length===nativePageUnits?.length&&nativePageUnits.every((u,i)=>u.orig===nativePageLines[i]&&u.text===u.orig)&&readPublisherProfileTypeLiteral(source,nativePageUnits,sourceOrdinal)===source)role='verified-native-profile-type-literal';
 if(!role&&Array.isArray(nativePageLines)&&readPublisherLiteralTable(source,nativePageLines)===source)role='verified-table-role';
 if(!role&&isStandalonePrintedNotation(source)){
  if(/^HT\d{3,}[A-Z0-9]*(?:-[A-Z0-9]+){0,3}$/iu.test(t)){role='part-number-form';approved=false;}
  else role='package-printed-notation';
 }
 return Object.freeze({role,preserve:!!role,approved:!!role&&approved});
}
// The order screen is intentionally separate from lexical translation. The
// original printed engineering spelling and explicit operator stay attached
// to each numeric value; generic translation may not reorder these tokens.
export const printedNumericTokens=s=>s.normalize('NFKC').match(/(?:[-+−±][ \t]*)?(?:\d+(?:[.,]\d+)*|\.\d+)(?:[Ee][-+−]?\d+)?/gu)?.map(x=>x.replace(/\s+/gu,'').replace('−','-'))??[];
// A lexical hyphen is not a sign when the complete printed phrase proves
// its role. Preserve the qualifier itself as an ordered numeric witness;
// simply stripping a hyphen would otherwise allow a lost decade phase or
// a changed threshold. No model ID, signed value, range, or unit conversion
// is included. Keep offsets stable and all other printed bytes unchanged.
const decadeSource=/(?<![A-Za-z0-9_/-])(early|mid|late)-[ \t]*((?:18|19|20)\d0)(?:['’]s|s)(?![A-Za-z0-9])/gu;
const subLengthSource=/(?<![A-Za-z0-9._/-])sub-[ \t]*((?:[1-9]\d*(?:\.\d+)?|0\.\d+|\.\d+))[ \t]*(nm|[μµu]m|mm)(?![A-Za-z0-9])(?=[ \t]+(?:step heights?|feature widths?|line widths?|features?|dimensions?|thickness(?:es)?|resolution|gaps?|distances?|particles?)\b)/gu;
// In a whole source containing a lexical sub-length, recognize an
// independently explicit positive dimensional comparison at its own
// numeric ordinal. It does not have a lexical hyphen to normalize.
const explicitSubLengthSource=/\b(?:feature widths?|step heights?|line widths?|thickness(?:es)?|dimensions?|gaps?|distances?|particle sizes?)\s+(?:is|are)\s+(?:smaller than|less than|below)[ \t]+((?:[1-9]\d*(?:\.\d+)?|0\.\d+|\.\d+))[ \t]*(nm|[μµu]m|mm)(?![A-Za-z0-9])/gu;
const decadeTarget=/(?<![0-9])((?:18|19|20)\d0)[ \t]*年代[ \t]*(初期|中期|末期|晚期|後期)/gu;
// Reviewed bilingual reading with Chinese digit-by-digit year and its
// exact English temporal label. The parenthetical hyphen is lexical only
// when the independent Chinese phase/year agree with the printed label.
const bilingualDecadeTarget=/(?<![0-9零〇○一二三四五六七八九])([一二][零〇○一二三四五六七八九]{3})[ \t]*年代[ \t]*(初期|中期|末期|晚期|後期)[ \t]*（(early|mid|late)-[ \t]*((?:18|19|20)\d0)(?:['’]s|s)）/gu;
const chineseYearDigits=Object.freeze({'零':'0','〇':'0','○':'0','一':'1','二':'2','三':'3','四':'4','五':'5','六':'6','七':'7','八':'8','九':'9'});

const subLengthTarget=/(低於|小於)[ \t]*((?:[1-9]\d*(?:\.\d+)?|0\.\d+|\.\d+))[ \t]*(nm|[μµu]m|mm)(?![A-Za-z0-9])/gu;
const phase={初期:'early',中期:'mid',末期:'late',晚期:'late',後期:'late'};
const numericOrdinal=(s,at)=>printedNumericTokens(s.slice(0,at)).length;
// A trailing + on an explicit source quantity is a lower bound, not a
// signed number or license to drop the qualifier. A natural Chinese
// quantity may express the same bound with 以上 or 至少. The exact typed
// time/count noun and numeric ordinal survive independently of wording.
const minimumEnglishUnits='hours?|hrs?|minutes?|mins?|seconds?|secs?|days?|wipes?|wafers?|cycles?|parts?|screws?',minimumChineseUnits='小時|分鐘|秒鐘|秒|天|日|(?:片|張)(?:擦拭布|無塵布|晶圓)|(?:次|個)循環|(?:個|件)零件|(?:支|顆|個)螺絲';
const minimumUnitRole=t=>{const x=t.toLowerCase();if(/^(?:hours?|hrs?|小時)$/u.test(x))return 'hour';if(/^(?:minutes?|mins?|分鐘)$/u.test(x))return 'minute';if(/^(?:seconds?|secs?|秒鐘|秒)$/u.test(x))return 'second';if(/^(?:days?|天|日)$/u.test(x))return 'day';if(/wipes?|擦拭布|無塵布/u.test(x))return 'wipe-count';if(/wafers?|晶圓/u.test(x))return 'wafer-count';if(/cycles?|循環/u.test(x))return 'cycle-count';if(/parts?|零件/u.test(x))return 'part-count';if(/screws?|螺絲/u.test(x))return 'screw-count';return null;};
function minimumQuantitySource(source){const re=new RegExp('(?<![A-Za-z0-9._/+-])([0-9]+(?:\\.[0-9]+)?)\\+[ \\t]*('+minimumEnglishUnits+')(?![A-Za-z0-9])','giu');return [...source.matchAll(re)].map(m=>({at:m.index,hyphen:m.index+m[1].length,role:['minimum',minimumUnitRole(m[2]),m[1]]}));}
function minimumQuantityTarget(target){const units='(?:'+minimumEnglishUnits+'|'+minimumChineseUnits+')',value='(?<![A-Za-z0-9._/+-])([0-9]+(?:\\.[0-9]+)?)',re=new RegExp(value+'\\+[ \\t]*('+units+')(?![A-Za-z0-9])','giu'),after=new RegExp(value+'[ \\t]*('+minimumChineseUnits+')[ \\t]*以上','gu'),before=new RegExp('(?:至少|最少)[ \\t]*'+value+'[ \\t]*('+minimumChineseUnits+')','gu'),count=new RegExp(value+'[ \\t]*((?:片|張)|(?:次|個)|(?:個|件)|(?:支|顆))[ \\t]*以上(?:的)?[ \\t]*(擦拭布|無塵布|晶圓|循環|零件|螺絲)','gu');const out=[];for(const m of target.matchAll(re))out.push({at:m.index,plus:m.index+m[1].length,role:['minimum',minimumUnitRole(m[2]),m[1]]});for(const m of target.matchAll(after))out.push({at:m.index,role:['minimum',minimumUnitRole(m[2]),m[1]]});for(const m of target.matchAll(before)){const at=m.index+m[0].indexOf(m[1]);out.push({at,role:['minimum',minimumUnitRole(m[2]),m[1]]});}for(const m of target.matchAll(count)){const item=m[3],allowed=item==='晶圓'||item==='擦拭布'||item==='無塵布'?/^(?:片|張)$/u.test(m[2]):item==='循環'?/^(?:次|個)$/u.test(m[2]):item==='零件'?/^(?:個|件)$/u.test(m[2]):/^(?:支|顆|個)$/u.test(m[2]);if(allowed)out.push({at:m.index,role:['minimum',minimumUnitRole(item),m[1]]});}return out.filter(x=>x.role[1]!==null);}

function lexicalNumericQualification(source,target){
 const minimum=minimumQuantitySource(source),found=[...minimum];
 for(const m of source.matchAll(decadeSource))found.push({at:m.index,hyphen:m.index+m[1].length,role:['decade',m[1],m[2]]});
 for(const m of source.matchAll(subLengthSource))if(Number.isFinite(Number(m[1]))&&Number(m[1])>0)found.push({at:m.index,hyphen:m.index+3,role:['strict-below',m[1],m[2]]});
 if(!found.length)return {source,target,match:true};
 if(found.some(x=>x.role[0]==='strict-below'))for(const m of source.matchAll(explicitSubLengthSource)){
  if(!Number.isFinite(Number(m[1]))||Number(m[1])<=0)continue;
  const at=m.index+m[0].lastIndexOf(m[1]);
  found.push({at,hyphen:null,role:['strict-below',m[1],m[2]]});
 }
 const observed=[],targetChars=target.split('');
 if(minimum.length){for(const q of minimumQuantityTarget(target)){observed.push({at:q.at,role:q.role});if(Number.isInteger(q.plus))targetChars[q.plus]=' ';}}
 for(const m of target.matchAll(decadeTarget))observed.push({at:m.index,role:['decade',phase[m[2]],m[1]]});
 for(const m of target.matchAll(bilingualDecadeTarget)){
  const year=[...m[1]].map(ch=>chineseYearDigits[ch]).join('');
  if(year!==m[4]||phase[m[2]]!==m[3])continue;
  const role=['decade',m[3],year];if(!found.some(x=>same(x.role,role)))continue;
  const hyphen=m.index+m[0].indexOf('（')+1+m[3].length;
  targetChars[hyphen]=' ';observed.push({at:m.index,role});
 }
 for(const m of target.matchAll(subLengthTarget)){
  // Do not mistake a negated/forbidden lower threshold for a positive one.
  if(/(?:不|非|無|不得|不能|不可|不應|不宜|不會|並非|並不|不是)[ \t]*$/u.test(target.slice(0,m.index))||!Number.isFinite(Number(m[2]))||Number(m[2])<=0)continue;
  observed.push({at:m.index,role:['strict-below',m[2],m[3]]});
 }
 const witness=(text,items)=>items.sort((a,b)=>a.at-b.at).map(x=>[numericOrdinal(text,x.at),...x.role]);
 const chars=source.split('');for(const x of found)if(x.hyphen!==null)chars[x.hyphen]=' ';
 const normalized=chars.join('');
 return {source:normalized,target:source===target?normalized:targetChars.join(''),match:source===target||same(witness(source,found),witness(target,observed))};
}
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
// A complete figure may put a measured bath before its abrasive material in
// natural Chinese. Independently bind the figure identifier, exact printed
// grade, and explicit DI-water volume; only these three distinct roles may
// rearrange. No procedure, comparison, unknown unit, or changed material
// obtains a numeric-order exception from a bare multiset of numbers.
function measuredAbrasiveBathCaptionOrder(source,target,expected,actual){
 const a=source.match(/^Fig\s+(\d+)([a-z]?)\s*:\s*(\d+(?:\.\d+)?)\s*Grit\s+Diamond\s+(?:ScrubPADs?|ScrubTIPs?|ScrubDISKs?)\b[^.!?]{0,160}\bin\s+(\d+(?:\.\d+)?)\s*[-–]?\s*liters?\s+DI water[.]?$/iu);
 const b=target.match(/^圖\s*(\d+)([a-z]?)\s*[：:]\s*(\d+(?:\.\d+)?)\s*公升\s*去離子水(?:中|內)(?:的)?\s*(\d+(?:\.\d+)?)\s*Grit\s*鑽石[^。！？]{1,180}[。.]?$/iu);
 return !!a&&!!b&&a[1]===b[1]&&a[2].toLowerCase()===b[2].toLowerCase()&&a[3]===b[4]&&a[4]===b[3]&&same(expected.values,[a[1],a[3],a[4]])&&same(actual.values,[b[1],b[3],b[4]])&&same(expected.unitPairs,actual.unitPairs)&&!expected.operators.length&&!actual.operators.length;
}
// Here a range separator identifies an inclusive set of figure numbers,
// never a signed measurement. Only the explicit original figure-caption
// prefix can confer this equivalent role; endpoints and order stay exact.
function figureRangeQualification(source,target){
 const en=/^(\s*Fig(?:ure)?s?\.?\s*)(\d+)(\s*[-–—~～]\s*)(\d+)(?=\s*[:：])/iu;
 const zh=/^(\s*圖\s*)(\d+)(\s*(?:[-–—~～]|至)\s*)(\d+)(?=\s*[:：])/u;
 const a=source.match(en);if(!a)return {source,target,match:true};
 const b=target===source?target.match(en):target.match(zh);
 if(!b||a[2]!==b[2]||a[4]!==b[4])return {source,target,match:false};
 const normalized=(text,m)=>m[1]+m[2]+' '+m[4]+text.slice(m[0].length);
 return {source:normalized(source,a),target:normalized(target,b),match:true};
}
const inchDimensions=()=>/(?<![A-Za-z0-9.])(\d+(?:\.\d+)?)\s*[”″"]\s*[x×]\s*(\d+(?:\.\d+)?)\s*[”″"](?![A-Za-z0-9])/giu;
const inchDimensionRoles=text=>[...text.matchAll(inchDimensions())].map(m=>[m[1],m[2]]);
// Restore a source's exact printed dimensional specification only where
// the Chinese draft already describes the identical two-axis inch value.
export function repairPrintedInchDimension(source,target){
 if(typeof source!=='string'||typeof target!=='string')return target;
 const raw=[...source.matchAll(inchDimensions())];if(raw.length!==1||inchDimensionRoles(target).length)return target;
 const candidates=[...target.matchAll(/(?<![A-Za-z0-9.])(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(?:英吋|英寸)(?![A-Za-z0-9])/giu)];
 if(candidates.length!==1||candidates[0][1]!==raw[0][1]||candidates[0][2]!==raw[0][2])return target;
 const m=candidates[0];return target.slice(0,m.index)+raw[0][0]+target.slice(m.index+m[0].length);
}
// Two printed numbered equipment entries joined by native extraction:
// wafer/sample is the item label, not a dimensional unit or division.
function numberedEquipmentListQualification(source,target){
 const en=/^\s*(\d+\.\d+)\s+Wafer\s*\/\s*Sample\s+(\d+\.\d+)\s+Tencor Profilometer\s*$/iu,zh=/^\s*(\d+\.\d+)\s+晶圓\s*[／/]\s*樣品\s+(\d+\.\d+)\s+Tencor\s*(?:Profilometer\s*)?[（(]?(?:表面)?輪廓儀[）)]?\s*$/iu;
 const a=source.match(en);if(!a)return {source,target,match:true};const b=target===source?target.match(en):target.match(zh);
 if(!b||a[1]!==b[1]||a[2]!==b[2])return {source,target,match:false};
 return {source:source.replace(/Wafer\s*\/\s*Sample/iu,'Wafer Sample'),target:target.replace(/Wafer\s*\/\s*Sample|晶圓\s*[／/]\s*樣品/iu,m=>m.replace(/[／/]/u,' ')),match:true};
}
// A manufacturer reference title designates a specific PAS model suffix,
// not an engineering unit. Preserve its explicit slash and full model value.
function referenceStepperModelQualification(source,target){
 const en=/\bPAS (5500) Steppers up to and including \/(300) Stepper Introduction\b/u,zh=/PAS (5500) (?:步進式曝光機入門[（(]涵蓋至 \/(300) 型，含該型[）)]|步進曝光機[（(]含至 \/(300)[）)]、步進曝光機介紹)/u;
 const a=source.match(en);if(!a)return {source,target,match:true};const b=target===source?target.match(en):target.match(zh);
 if(!b||a[1]!==b[1]||a[2]!==(b[2]??b[3]))return {source,target,match:false};
 const m='PAS '+a[1]+' model '+a[2]+' model';
 return {source:source.replace(a[0],m),target:target.replace(b[0],m),match:true};
}
// A manufacturer package Qty field is a typed item count per bag, not a
// compound engineering measurement. Require the explicit field and matched
// printed item count and bag role, including natural Chinese wording.
function packageBagQuantityQualification(source,target){
 const en=/\bQty\s*[:.]?\s*([1-9]\d*)\s*\/\s*Bag\b/giu;
 const sourceHits=[...source.matchAll(en)];if(!sourceHits.length)return {source,target,match:true};
 const zh=/數量\s*[:：]?\s*(?:每袋\s*([1-9]\d*)\s*件|([1-9]\d*)\s*件\s*[/／]\s*袋|([1-9]\d*)\s*\/\s*Bag\b)/giu;
 const targetHits=target===source?[...target.matchAll(en)]:[...target.matchAll(zh)];
 if(sourceHits.length!==targetHits.length||sourceHits.some((m,i)=>m[1]!==targetHits[i].slice(1).find(Boolean)))return {source,target,match:false};
 return {source:source.replace(en,(_,n)=>'Qty '+n),target:target.replace(target===source?en:zh,(_,a,b,c)=>'Qty '+(a??b??c)),match:true};
}
export function printedNumericInvariant(source,target,context=null){
 const packaging=packageBagQuantityQualification(source,target),figure=figureRangeQualification(packaging.source,packaging.target),equipment=numberedEquipmentListQualification(figure.source,figure.target),reference=referenceStepperModelQualification(equipment.source,equipment.target),lexical=lexicalNumericQualification(reference.source,reference.target),left=protectedNumbers(lexical.source),right=protectedNumbers(lexical.target);
 const inchRoles=inchDimensionRoles(source),inchDimensionsMatch=!inchRoles.length||same(inchRoles,inchDimensionRoles(target));
 const witness=({identifiers,quantities})=>Object.freeze({identifiers,values:Object.freeze(printedNumericTokens(stripCompoundExponents(quantities))),operators:Object.freeze(operators(quantities)),measurements:Object.freeze(measurements(quantities)),unitPairs:Object.freeze(explicitNumberUnitPairs(quantities))});
 const expected=witness(left),actual=witness(right);
 const rawOrderMatch=same(printedNumericTokens(lexical.source),printedNumericTokens(lexical.target))&&lexical.match&&figure.match&&equipment.match&&reference.match&&packaging.match&&inchDimensionsMatch;
 // Keep the established independently checked thickness/part draft gate
 // and its raw-order warning. A similar but incomplete role must not gain
 // ordinary clear-reading admission via the new identifier separation.
 const roleOrderReview=!rawOrderMatch&&/\bthick on part\b/iu.test(source);
 const abrasiveGradesMatch=printedAbrasiveGradesMatch(source,target);
 const identifiersMatch=same(expected.identifiers,actual.identifiers),valuesMatch=same(expected.values,actual.values)||measuredAbrasiveBathCaptionOrder(source,target,expected,actual),operatorsMatch=same(expected.operators,actual.operators),unitPairsMatch=same(expected.unitPairs,actual.unitPairs);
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
 // Letter-coded matrix coordinates such as A1 A2 are not amperes.
 const literalMatrixRow=/^[+-]?\d+(?:\.\d+)?(?:\s+[A-Z][0-9]+){2,}$/u.test(source.trim())&&source.trim()===target.trim();
 const literalRangeResolution=source===target&&readPublisherRangeResolutionLiteral(source,context?.nativePageUnits,context?.sourceOrdinal)===source;
 const unresolvedUnitRole=!literalMatrixRow&&!literalRangeResolution&&[...expected.unitPairs,...actual.unitPairs].some(([,unit])=>unit==='gallon'||unit==='barrel'||unit==='fluid-ounce'||unit==='unresolved-compound');
 return Object.freeze({expected,actual,identifiersMatch,valuesMatch,operatorsMatch,measurementsMatch,unitPairsMatch,abrasiveGradesMatch,rawOrderMatch,roleOrderReview,unresolvedUnitRole,inchDimensionsMatch,exact:exactQuotedFilenameOrder(source,target)&&figure.match&&equipment.match&&reference.match&&packaging.match&&inchDimensionsMatch&&lexical.match&&abrasiveGradesMatch&&identifiersMatch&&valuesMatch&&operatorsMatch&&measurementsMatch&&unitPairsMatch&&!roleOrderReview&&!unresolvedUnitRole});
}

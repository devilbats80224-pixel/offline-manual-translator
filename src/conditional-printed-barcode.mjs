// Conditional possession of a printed barcode is not a prohibition.
// Bind its own subject and condition boundary, never merely subtract a
// negative count for a different label or for a forbidden action.
export function conditionalAbsentPrintedBarcode(source,target){
 const en=source.match(/^\s*(?:\d+(?:\.\d+)*[.)]?\s+)?if\s+(?:(?:your|the)\s+)?(reticles?|wafers?|cassettes?|samples?)\s+(do(?:es)?\s+not\s+have|have|has)\s+bar\s*codes?\s*,/iu);
 if(!en)return 0;
 const names={reticle:'光罩',wafer:'晶圓',cassette:'晶圓匣',sample:'樣品'},subject=names[en[1].toLowerCase().replace(/s$/u,'')];
 const zh=target.match(/^\s*(?:\d+(?:\.\d+)*[.)]?\s+)?(?:若|如果|假如|倘若)\s*(?:你(?:的)?|您(?:的)?)?\s*(光罩|晶圓匣|晶圓|樣品)\s*(沒有|未具有|不具備|無|具有|有)\s*條碼\s*[，,]/u);
 const negative=/\bnot\b/iu.test(en[2]);
 if(!zh||zh[1]!==subject||negative!==/^(?:沒有|未具有|不具備|無)$/u.test(zh[2]))return -1;
 return negative?1:0;
}

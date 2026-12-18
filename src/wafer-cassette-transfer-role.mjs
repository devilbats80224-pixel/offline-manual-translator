// Descriptive wafer-handler text only; never rewrite an imperative, device
// setting, range or procedure using a noun from a neighboring block.
export function verifiedWaferCassetteDescription(source,nativePageLines){
 if(!Array.isArray(nativePageLines)||!/^This (?:system|equipment) is a single[- ]wafer processor and is intended to operate in (?:the )?automatic mode with cassette(?: to |[-]to[-])cassette wafer transfer\.?$/iu.test(source.trim()))return null;
 const context=nativePageLines.join(' ').replace(/\s+/gu,' ');
 if(!/\btransfer arm picks the wafer from the load cassette\b/iu.test(context)||
    !/\bplaced into the exit storage cassette\b/iu.test(context))return null;
 return '這套設備是單片式晶圓處理機台，設計為以自動模式運作，將晶圓從一個晶圓匣傳送到另一個晶圓匣。';
}

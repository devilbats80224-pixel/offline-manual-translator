import {createHash} from 'node:crypto';
// The exact build places the OCR frontend immediately after its completed
// translation asset marker. Do not regex-scan the huge application script.
export function extractPinnedOcrFrontend(text,pin){
 const marker='<template data-translation-assets-ready></template>',last='<template data-ocr-assets-ready></template>';
 const m=text.indexOf(marker),end=text.indexOf(last);
 if(m<0||m!==text.lastIndexOf(marker)||end<=m||end!==text.lastIndexOf(last))throw Error('OCR frontend package boundary');
 const open='<script>',close='</script>',start=text.indexOf(open,m+marker.length);
 if(start<0||start>=end||text.slice(m+marker.length,start).trim())throw Error('OCR frontend first block missing');
 const stop=text.indexOf(close,start+open.length);if(stop<0||stop>=end)throw Error('OCR frontend block incomplete');
 const source=text.slice(start+open.length,stop),digest=b=>createHash('sha256').update(b).digest('hex');
 const body=Buffer.from(source);if(digest(body)===pin)return body;
 const restored=Buffer.from(source.replace(/<\\\/script/giu,'</script'));if(digest(restored)===pin)return restored;
 throw Error('OCR frontend exact pin mismatch');
}

// Registry contains only installed readers. Integration of another reader
// must add its exact extensions here, not merely advertise file selection.
const formats=Object.freeze({
 pdf:'PDF',docx:'Word',pptx:'PowerPoint',xlsx:'Excel',txt:'純文字',log:'純文字',
 rtf:'RTF',odt:'ODF 文字',ods:'ODF 試算表',odp:'ODF 簡報',csv:'CSV',tsv:'TSV',
 md:'Markdown',markdown:'Markdown',html:'HTML',htm:'HTML',
 doc:'舊版 Word',xls:'舊版 Excel',ppt:'舊版 PowerPoint',
 png:'PNG 圖片',jpg:'JPEG 圖片',jpeg:'JPEG 圖片',webp:'WebP 圖片',bmp:'BMP 圖片',gif:'GIF 圖片',tif:'TIFF 圖片',tiff:'TIFF 圖片',epub:'EPUB 電子書'
});
export const supportedDocumentFormats=Object.freeze(Object.keys(formats));
export const documentFormatAccepted=type=>typeof type==='string'&&Object.hasOwn(formats,type.toLowerCase());
export const documentFormatLabel=type=>formats[String(type).toLowerCase()]??'不支援文件';
export const documentInputAccept=supportedDocumentFormats.map(type=>'.'+type).join(',');
export const documentOutputExtension=(type,doc)=>{
 const original=String(type).toLowerCase(),value=String(doc?.outputExtension??original).toLowerCase();
 if(!documentFormatAccepted(original)||value!==original||doc?.sameFormatExportAvailable===false)throw Error('目前無法下載原始文件格式。');
 return original;
};

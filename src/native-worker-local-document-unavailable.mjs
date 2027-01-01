// Native worker receives PDF requests only. Host document models, OCR and
// ebook resources are not part of that worker's document/source authority.
export const imageDocumentTypes=Object.freeze([]);
export const imageDocumentLayout=async()=>{throw Error('PDF worker does not accept image documents');};
export const epubDocumentLayout=()=>{throw Error('PDF worker does not accept EPUB input');};

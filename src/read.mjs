import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
export const all=(node,key)=>Array.from(node.getElementsByTagNameNS('*',key));
export {pdfjs};

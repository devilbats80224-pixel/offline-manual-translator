import jbig2 from 'pdfjs-dist/wasm/jbig2.wasm';
const codecs=new Map([['jbig2.wasm',jbig2]]);
export class EmbeddedPdfBinaryData {
 async fetch({kind,filename}){
  if(kind==='wasmUrl'&&codecs.has(filename))return codecs.get(filename).slice();
  throw Error('此 PDF 資源未內嵌：'+kind+'/'+filename);
 }
}

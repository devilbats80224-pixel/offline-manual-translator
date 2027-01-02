// File/Blob remains the original immutable source; PDF.js requests only the
// actual byte ranges it needs. No remote URL, no whole-file duplicate buffer
// or application size ceiling. Native parser/allocator failures remain real.
export function openLocalPdfBlob(blob,{PDFDataRangeTransport,getDocument,options={}}={}){
 if(!(blob instanceof Blob)||!Number.isSafeInteger(blob.size)||blob.size<5||typeof PDFDataRangeTransport!=='function'||typeof getDocument!=='function')throw Error('無法開啟 PDF。');
 let task=null,active=true;
 class LocalBlobRange extends PDFDataRangeTransport{
  constructor(){super(blob.size,new Uint8Array(0),true);}
  requestDataRange(begin,end){
   if(!active)return;
   if(!Number.isSafeInteger(begin)||!Number.isSafeInteger(end)||begin<0||end<=begin||end>blob.size){this.abort();void task?.destroy().catch(()=>{});return;}
   void blob.slice(begin,end).arrayBuffer().then(buffer=>{
    if(!active)return;
    if(buffer.byteLength!==end-begin)throw Error('PDF 來源長度不符。');
    this.onDataRange(begin,new Uint8Array(buffer));
   }).catch(()=>{if(active){this.abort();void task?.destroy().catch(()=>{});}});
  }
  abort(){active=false;}
 }
 const range=new LocalBlobRange();task=getDocument({...options,range,disableAutoFetch:true,disableStream:true});
 return task;
}

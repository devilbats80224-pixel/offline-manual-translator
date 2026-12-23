const decode=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const asset=name=>{
 const n=document.querySelector('script[data-ocr="'+name+'"]');
 if(!n)throw Error('單檔沒有內嵌 OCR 資源');
 return n.textContent.trim();
};
async function textAsset(name){
 const stream=new Blob([decode(asset(name))]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).text();
}
// Tesseract's PSM is a persistent worker parameter. The document's OCR
// lane submits one recognition at a time; only a successful mode update in
// that exact worker may avoid another redundant RPC. Every original page
// and crop still runs recognize with the identical output settings.
export function createModeBoundOCRRecognition(worker){
 let applied=null,busy=false,closed=false;
 return Object.freeze({
  async recognize(canvas,mode=11){
   if(closed)throw Error('OCR worker closed');
   if(busy)throw Error('OCR worker busy');
   const psm=mode===7?7:11;
   busy=true;
   try{
    if(applied!==psm){
     applied=null;
     await worker.setParameters({tessedit_pageseg_mode:psm});
     if(closed)throw Error('OCR worker closed');
     applied=psm;
    }
    const {data}=await worker.recognize(canvas,undefined,{blocks:true,text:false});
    if(closed)throw Error('OCR worker closed');
    return (data.blocks??[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines));
   }catch(e){applied=null;throw e;}
   finally{busy=false;}
  },
  close(){applied=null;closed=true;}
 });
}
export async function openOCR(){
 if(!globalThis.Tesseract?.createWorker)throw Error('這一版未附離線圖片辨識');
 const root='https://paperflow-ocr.invalid/resources', url=root+'/eng.traineddata.gz';
 // Tesseract expects a fetch-shaped asset loader; only the exact in-memory asset is accepted.
 const load=`Object.defineProperty(globalThis,'fetch',{value:async function(raw){
   const key=typeof raw==='string'?raw:raw?.url??String(raw);
   if(key!==${JSON.stringify(url)})throw new Error('外部 OCR 資源已封鎖');
   return new Response(Uint8Array.from(atob(${JSON.stringify(asset('eng.gz'))}),c=>c.charCodeAt(0)),{status:200});
 },writable:false,configurable:false});\n`;
 const blob=URL.createObjectURL(new Blob([load,await textAsset('core.js'),'\n',await textAsset('worker.js')],{type:'application/javascript'}));
 try{
  const w=await globalThis.Tesseract.createWorker('eng',1,{workerPath:blob,workerBlobURL:false,langPath:root,cacheMethod:'none'});
  const recognition=createModeBoundOCRRecognition(w);
  return {recognize:recognition.recognize,
   async close(){recognition.close();try{await w.terminate();}finally{URL.revokeObjectURL(blob);}}
  };
 }catch(e){URL.revokeObjectURL(blob);throw e;}
}

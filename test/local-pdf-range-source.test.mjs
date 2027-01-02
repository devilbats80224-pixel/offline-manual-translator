import test from 'node:test';
import assert from 'node:assert/strict';
import {getDocument,PDFDataRangeTransport,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {openLocalPdfBlob} from '../src/local-pdf-range-source.mjs';
function actualLargeLocalPdf(){
 const prefix='%PDF-1.7\n',objects=['1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n','2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n','3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 400] /Contents 4 0 R /Resources << >> >>\nendobj\n','4 0 obj\n<< /Length 0 >>\nstream\n\nendstream\nendobj\n'],offsets=[];let n=prefix.length;
 for(const o of objects){offsets.push(n);n+=o.length;}
 const chunk=new Blob([new Uint8Array(1024*1024)]),extent=65*chunk.size,head='5 0 obj\n<< /Length '+extent+' >>\nstream\n',tail='\nendstream\nendobj\n';offsets.push(n);const xref=n+head.length+extent+tail.length;
 const trailer='xref\n0 6\n0000000000 65535 f \n'+offsets.map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 const parts=[prefix,...objects,head,...Array(65).fill(chunk),tail,trailer];let bytesRead=0;
 class MeasuredBlob extends Blob{slice(a,b,t){bytesRead+=b-a;return super.slice(a,b,t);}arrayBuffer(){throw Error('whole file read prohibited in this probe');}}
 return {blob:new MeasuredBlob(parts,{type:'application/pdf'}),bytesRead:()=>bytesRead};
}
test('valid local PDF beyond old 64MiB is opened from exact requested Blob ranges only, no full byte buffer',async()=>{
 const {blob,bytesRead}=actualLargeLocalPdf();assert.ok(blob.size>64*1024*1024);const task=openLocalPdfBlob(blob,{PDFDataRangeTransport,getDocument,options:{isEvalSupported:false,verbosity:VerbosityLevel.ERRORS}});
 try{const doc=await task.promise;assert.equal(doc.numPages,1);const page=await doc.getPage(1);assert.deepEqual(page.view,[0,0,300,400]);assert.ok(bytesRead()>0&&bytesRead()<blob.size);page.cleanup();}
 finally{await task.destroy();}
});

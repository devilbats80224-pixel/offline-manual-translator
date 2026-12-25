// Test-only independent public fixture rendering. Browser bytes never leave
// the local Playwright protocol; a second blank page uses the same pinned
// PDF.js release and verifies its full original frame against the app.
export async function readFo13PreviewFrames({width,height}){
 const encode=p=>{let out='';for(let i=0;i<p.length;i+=32768)out+=String.fromCharCode(...p.subarray(i,i+32768));return btoa(out);};
 const get=id=>{const c=document.getElementById(id);if(c?.width!==width||c.height!==height)return null;return encode(c.getContext('2d').getImageData(0,0,width,height).data);};
 return {original:get('pdf-compare-before'),final:get('pdf-compare-after')};
}
export async function independentFo13CleanPreviewProof({source,omitted,pdfModule,workerModule,jbig,comparisonSource,frames,width,height,scopes,rasters}){
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const urls=[],moduleURL=s=>{const u=URL.createObjectURL(new Blob([s],{type:'text/javascript'}));urls.push(u);return u;};
 const tasks=[],canvases=[];
 try{
  if(width!==918||height!==1188||!frames.original||!frames.final)return null;
  const original=decode(frames.original),actual=decode(frames.final);
  if(original.length!==width*height*4||actual.length!==original.length)return null;
  const workerURL=moduleURL(workerModule),worker=await import(workerURL),pdfjs=await import(moduleURL(pdfModule));
  globalThis.pdfjsWorker={WorkerMessageHandler:worker.WorkerMessageHandler};
  pdfjs.GlobalWorkerOptions.workerSrc=workerURL;
  const codec=decode(jbig);
  class BinaryDataFactory{async fetch({kind,filename}){if(kind==='wasmUrl'&&filename==='jbig2.wasm')return codec.slice();throw Error('unavailable fixture codec');}}
  const render=async bytes=>{
   const task=pdfjs.getDocument({data:decode(bytes),isEvalSupported:false,useWasm:true,useWorkerFetch:false,BinaryDataFactory,useSystemFonts:true,stopAtErrors:true});tasks.push(task);
   const doc=await task.promise;if(doc.numPages!==6)throw Error('fixture pages');
   const pg=await doc.getPage(5),v=pg.getViewport({scale:1.5});
   if(pg.rotate!==0||v.width!==width||v.height!==height)throw Error('fixture viewport');
   const canvas=document.createElement('canvas');canvases.push(canvas);canvas.width=width;canvas.height=height;
   await pg.render({canvas,viewport:v,background:'white'}).promise;
   return canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,width,height).data;
  };
  const independentlyOriginal=await render(source),clean=await render(omitted);
  if(independentlyOriginal.some((n,i)=>n!==original[i]))return null;
  const {independentlyCompareFo13Frames}=await import(moduleURL('export '+comparisonSource));
  return independentlyCompareFo13Frames({original,clean,actual,width,height,scopes,rasters});
 }catch{return null;}
 finally{for(const task of tasks)await task.destroy().catch(()=>{});for(const c of canvases)c.width=c.height=1;for(const url of urls)URL.revokeObjectURL(url);}
}
// Kept self-contained for unit testing and injected serialization. Every
// protected pixel compares to the independently omitted original, not merely
// count similarity or arbitrary masked exclusion.
export function independentlyCompareFo13Frames({original,clean,actual,width,height,scopes,rasters}){
 const same=[0,1,2,3],diff=(a,b,p)=>same.some(i=>a[p+i]!==b[p+i]),has=(r,x,y)=>r[0]<=x&&x<r[2]&&r[1]<=y&&y<r[3];
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>2_000_000||
    [original,clean,actual].some(a=>a?.length!==width*height*4)||scopes?.length!==2||rasters?.length!==7)return null;
 const valid=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=width&&r[3]<=height&&r[0]<r[2]&&r[1]<r[3];
 if(![...scopes,...rasters].every(valid))return null;
 const removed=[0,0],written=[0,0],protectedChanges=Array(7).fill(0);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const p=(y*width+x)*4,a=diff(original,clean,p),b=diff(clean,actual,p),c=diff(original,actual,p);if(!a&&!b&&!c)continue;
  const owner=scopes.map(q=>has(q,x,y));if(owner.filter(Boolean).length!==1)return null;const i=owner.indexOf(true);
  if(a)removed[i]++;if(b)written[i]++;
  for(let j=0;j<rasters.length;j++)if(has(rasters[j],x,y)){
   if(b||a&&(j!==5||i!==1))return null;if(a)protectedChanges[j]++;
  }
 }
 return removed.every(n=>n>=20)&&written.every(n=>n>=20)&&protectedChanges[5]>0?{removed,written,protectedChanges}:null;
}

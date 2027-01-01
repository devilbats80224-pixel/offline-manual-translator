// Test-only independent public fixture rendering. Browser bytes never leave
// the local Playwright protocol; a second blank page uses the same pinned
// PDF.js release and verifies its full original frame against the app.
export async function readFo13PreviewFrames({width,height}){
 const encode=p=>{let out='';for(let i=0;i<p.length;i+=32768)out+=String.fromCharCode(...p.subarray(i,i+32768));return btoa(out);};
 const get=id=>{const c=document.getElementById(id);if(c?.width!==width||c.height!==height)return null;return encode(c.getContext('2d').getImageData(0,0,width,height).data);};
 return {original:get('pdf-compare-before'),final:get('pdf-compare-after')};
}
export async function independentFo13CleanPreviewProof({source,omitted,pdfModule,workerModule,jbig,comparisonSource,frames,width,height,scopes,rasters,genericReceipt,page=5,sourceStroke,sourceLiveOwnerClean=false}){
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const urls=[],moduleURL=s=>{const u=URL.createObjectURL(new Blob([s],{type:'text/javascript'}));urls.push(u);return u;};
 const tasks=[],canvases=[];let stage='frame-input';const held=stage=>({stage,proof:null});
 try{
  if(width!==918||height!==1188||!frames.original||!frames.final)return held(stage);
  const original=decode(frames.original),actual=decode(frames.final);
  if(original.length!==width*height*4||actual.length!==original.length)return held(stage);
  stage='module-import';
  const workerURL=moduleURL(workerModule),worker=await import(workerURL),pdfjs=await import(moduleURL(pdfModule));
  globalThis.pdfjsWorker={WorkerMessageHandler:worker.WorkerMessageHandler};
  pdfjs.GlobalWorkerOptions.workerSrc=workerURL;
  const codec=decode(jbig);
  class BinaryDataFactory{async fetch({kind,filename}){if(kind==='wasmUrl'&&filename==='jbig2.wasm')return codec.slice();throw Error('unavailable fixture codec');}}
  let originalPage;
  const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),n=>n.toString(16).padStart(2,'0')).join('');
  const render=async(bytes,liveOwner=false)=>{
   let pg,filter,complete=()=>true;
   if(liveOwner){
    if(![4,5].includes(page)||!originalPage)throw Error('fixture source owner');
    pg=originalPage;
    const list=await pg.getOperatorList(),ops=pdfjs.OPS,groups=page===4?[[420,423,431]]:[[238,241,249,252,259],[263,267,271,274]],selected=groups.flat(),seen=new Set(),raw=await pg.getTextContent();
    const roster=page===4?'ef67ba0fdda8e9f827b742c5b1ad9b92f13078fa35f83889453479b014ea455b':'347b7f4c059d38a2bd7813df70ae91ffeb2a4795735c8f8d37de268530e5867a';
    if(await digest(JSON.stringify(list.fnArray))!==roster||selected.some(i=>list.fnArray[i]!==ops.showText))throw Error('fixture native source operators');
    const matches=[];if(page===4){for(const item of raw.items)if(typeof item.str==='string'&&await digest(item.str.trim())==='ccb8167ccdf39dc59e4efe21b1adc055c83ed9cb646e0227bd5e85d20e4108b6')matches.push(item);}
    else{for(const [i,hash] of ['2c09f979157792b5f15ef30d79ef13b29587a5265bebd84cd8d35a5616be8275','72d324808b5353e07fdc7df6119457f57b05f508ad3c3bf76df9523cc9dc0694'].entries()){const item=raw.items[19+i];if(await digest(item.str.trim())!==hash)throw Error('fixture exact source line');matches.push(item);}}
    if(matches.length!==groups.length||groups.some((g,i)=>g.map(j=>list.argsArray[j][0].map(g=>g?.unicode??'').join('')).join('').replace(/\s/gu,'')!==matches[i].str.replace(/\s/gu,'')))throw Error('fixture source owner identity');
    filter=i=>{if(selected.includes(i)){seen.add(i);return false;}return true;};complete=()=>seen.size===selected.length;
    if(page===5){
     const v=pg.getViewport({scale:1.5}),pixels=new Uint8Array(original);
     for(const [l,t,r,b] of scopes){
      const canvas=document.createElement('canvas');canvases.push(canvas);canvas.width=r-l;canvas.height=b-t;seen.clear();
      await pg.render({canvas,viewport:v,transform:[1,0,0,1,-l,-t],background:'white',operationsFilter:filter}).promise;
      if(!complete())throw Error('fixture source owner incomplete');
      const tile=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,r-l,b-t).data;
      for(let y=t;y<b;y++)pixels.set(tile.subarray((y-t)*(r-l)*4,(y-t+1)*(r-l)*4),(y*width+l)*4);
     }
     return pixels;
    }
   }else{
    const task=pdfjs.getDocument({data:decode(bytes),isEvalSupported:false,useWasm:true,useWorkerFetch:false,BinaryDataFactory,useSystemFonts:true,stopAtErrors:true});tasks.push(task);
    const doc=await task.promise;if(doc.numPages!==6)throw Error('fixture pages');
    pg=await doc.getPage(page);originalPage??=pg;
   }
   const v=pg.getViewport({scale:1.5});
   if(pg.rotate!==0||v.width!==width||v.height!==height)throw Error('fixture viewport');
   const canvas=document.createElement('canvas');canvases.push(canvas);canvas.width=width;canvas.height=height;
   await pg.render({canvas,viewport:v,background:'white',...(filter?{operationsFilter:filter}:{})}).promise;
   if(!complete())throw Error('fixture source owner incomplete');
   return canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,width,height).data;
  };
  stage='original-render';const independentlyOriginal=await render(source);
  stage='original-frame-parity';if(independentlyOriginal.length!==original.length||independentlyOriginal.some((n,i)=>n!==original[i]))return held(stage);
  stage='clean-render';const clean=await render(omitted,sourceLiveOwnerClean);
  if(sourceStroke){
   stage='retained-original-vector-graph';
   if(page!==5||!Array.isArray(sourceStroke)||sourceStroke.length!==4||!sourceStroke.every(Number.isSafeInteger))return held(stage);
   const [l,t,r,b]=sourceStroke;
   if(l<0||t<0||r>width||b>height||l>=r||t>=b)return held(stage);
   // Independently rendered source omission retains the exact original
   // native vector stream. Its host replay pixels never become authority:
   // restore original pixels only in the exact source-stroke envelope.
   for(let y=t;y<b;y++)for(let x=l;x<r;x++){
    const k=(y*width+x)*4;if([0,1,2,3].some(j=>original[k+j]!==clean[k+j]))clean.set(original.subarray(k,k+4),k);
   }
  }
  stage='comparison-import';const {independentlyCompareFo13Frames}=await import(moduleURL('export '+comparisonSource));
  stage='source-protected-delta';
  const proof=independentlyCompareFo13Frames({original,clean,actual,width,height,scopes,rasters,page,allowGeneric:!!genericReceipt,onHeld:reason=>{stage=reason;}});
  if(!proof)return held(stage);
  stage='committed-generic-delta';
  if(genericReceipt){
   const bytes=proof.genericBytes,sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
   if(genericReceipt.count!==bytes.length/12||genericReceipt.sha!==sha||bytes.length&&!genericReceipt.owners)return held(stage);
   delete proof.genericBytes;proof.genericChanged=genericReceipt.count;
  }
  return {stage:'proved',proof};
 }catch{return held(stage);}
 finally{for(const task of tasks)await task.destroy().catch(()=>{});for(const c of canvases)c.width=c.height=1;for(const url of urls)URL.revokeObjectURL(url);}
}
// Kept self-contained for unit testing and injected serialization. Every
// protected pixel compares to the independently omitted original, not merely
// count similarity or arbitrary masked exclusion.
export function independentlyCompareFo13Frames({original,clean,actual,width,height,scopes,rasters,page=5,allowGeneric=false,onHeld}){
 const fail=reason=>{onHeld?.(reason);return null;};
 const spec=page===4?[1,5,0,0]:page===5?[2,7,5,1]:null;if(!spec)return fail('comparison-shape');
 const [owners,rasterCount,overlapRaster,overlapOwner]=spec;
 const same=[0,1,2,3],diff=(a,b,p)=>same.some(i=>a[p+i]!==b[p+i]),has=(r,x,y)=>r[0]<=x&&x<r[2]&&r[1]<=y&&y<r[3];
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>2_000_000||
    [original,clean,actual].some(a=>a?.length!==width*height*4)||scopes?.length!==owners||rasters?.length!==rasterCount)return fail('comparison-shape');
 const valid=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=width&&r[3]<=height&&r[0]<r[2]&&r[1]<r[3];
 if(![...scopes,...rasters].every(valid))return fail('comparison-geometry');
 const removed=Array(owners).fill(0),written=Array(owners).fill(0),protectedChanges=Array(rasterCount).fill(0),packed=allowGeneric?new Uint8Array(width*height*12):null,records=packed?new DataView(packed.buffer):null;let count=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const p=(y*width+x)*4,a=diff(original,clean,p),b=diff(clean,actual,p),c=diff(original,actual,p);if(!a&&!b&&!c)continue;
  const owner=scopes.map(q=>has(q,x,y)),n=owner.filter(Boolean).length,i=owner.indexOf(true);
  if(a&&n!==1)return fail('source-omission-foreign'); // full original→clean proof stays exact
  if(n===1){if(a)removed[i]++;if(b)written[i]++;}
  for(let j=0;j<rasters.length;j++)if(has(rasters[j],x,y)){
   if(b||a&&(j!==overlapRaster||i!==overlapOwner))return fail('protected-raster-delta');if(a)protectedChanges[j]++;
  }
  if(n!==1){
   if(n!==0||!allowGeneric||a||!b||!c)return fail('unexplained-exterior-delta');
   const at=count++*12;records.setUint32(at,p/4);packed.set(original.subarray(p,p+4),at+4);packed.set(actual.subarray(p,p+4),at+8);
  }
 }
 if(!removed.every(n=>n>=20)||!written.every(n=>n>=20)||!protectedChanges[overlapRaster])return fail('native-ink-count');
 return {removed,written,protectedChanges,...(allowGeneric?{genericBytes:packed.subarray(0,count*12)}:{})};
}

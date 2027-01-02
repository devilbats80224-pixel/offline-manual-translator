// Test-only independent public fixture rendering. Browser bytes never leave
// the local Playwright protocol; a second blank page uses the same pinned
// PDF.js release independently proves the exact source owner omission.
export async function readFo13PreviewFrames({width,height,page}){
 const encode=p=>{let out='';for(let i=0;i<p.length;i+=32768)out+=String.fromCharCode(...p.subarray(i,i+32768));return btoa(out);};
 const get=id=>{const c=document.getElementById(id);if(c?.width!==width||c.height!==height)return null;return encode(c.getContext('2d').getImageData(0,0,width,height).data);};
 const stage=document.getElementById('pdf-compare-stage');let d=null;try{d=JSON.parse(stage?.dataset.fo13Proof??'null');}catch{}
 // The app emits this proof only for the exact Fo13 source-file edition,
 // current selected direct original/native worker frame.
 const sourceCurrent=stage?.dataset.page===String(page)&&stage.dataset.ready==='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true'&&stage.dataset.renderPath==='direct'&&d?.page===page&&d.direct===true&&d.host==='direct-witness-proved'&&d.placed===(page===4?1:2)&&d.fallback===false&&d.intent===true&&d.enabled===true&&d.stage==='worker-verified'&&d.pageStage==='worker-verified';
 return {original:get('pdf-compare-before'),final:get('pdf-compare-after'),sourceCurrent};
}
export async function independentFo13CleanPreviewProof({source,omitted,pdfModule,workerModule,jbig,comparisonSource,rebaseSource,sourceSHA,frames,width,height,scopes,rasters,genericReceipt,page=5,sourceScale}){
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const urls=[],moduleURL=s=>{const u=URL.createObjectURL(new Blob([s],{type:'text/javascript'}));urls.push(u);return u;};
 const tasks=[],canvases=[];let stage='frame-input',issue=null;const held=stage=>({stage,proof:null,...(issue?{issue}:{})});
 try{
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||!Number.isFinite(sourceScale)||sourceScale<=0||!frames.original||!frames.final)return held(stage);
  const original=decode(frames.original),actual=decode(frames.final);
  if(original.length!==width*height*4||actual.length!==original.length)return held(stage);
  stage='module-import';
  const workerURL=moduleURL(workerModule),worker=await import(workerURL),pdfjs=await import(moduleURL(pdfModule));
  globalThis.pdfjsWorker={WorkerMessageHandler:worker.WorkerMessageHandler};
  pdfjs.GlobalWorkerOptions.workerSrc=workerURL;
  const codec=decode(jbig);
  class BinaryDataFactory{async fetch({kind,filename}){if(kind==='wasmUrl'&&filename==='jbig2.wasm')return codec.slice();throw Error('unavailable fixture codec');}}
  let originalPage,independentlyOriginal;
  const viewportMatches=v=>Number.isFinite(sourceScale)&&sourceScale>0&&v.scale===sourceScale&&Math.ceil(v.width)===width&&Math.ceil(v.height)===height;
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
    {
     const v=pg.getViewport({scale:sourceScale}),pixels=new Uint8Array(independentlyOriginal);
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
   const v=pg.getViewport({scale:sourceScale});
   if(pg.rotate!==0||!viewportMatches(v))throw Error('fixture viewport');
   const canvas=document.createElement('canvas');canvases.push(canvas);canvas.width=width;canvas.height=height;
   await pg.render({canvas,viewport:v,background:'white',...(filter?{operationsFilter:filter}:{})}).promise;
   if(!complete())throw Error('fixture source owner incomplete');
   return canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,width,height).data;
  };
  stage='original-source-identity';const actualSourceSHA=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',decode(source))),n=>n.toString(16).padStart(2,'0')).join('');
  if(sourceSHA!=='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899'||actualSourceSHA!==sourceSHA)return held(stage);
  if(frames.sourceCurrent!==true)return held('original-live-source-held');
  stage='original-render';independentlyOriginal=await render(source);
  if(independentlyOriginal.length!==original.length)return held('original-frame-shape');
  stage='clean-render';let clean=await render(omitted,true);
  stage='comparison-import';const {independentlyCompareFo13Frames,rebaseIndependentFo13Source}=await import(moduleURL('export '+comparisonSource+'\nexport '+rebaseSource));
  stage='source-owner-rebase';const rebased=rebaseIndependentFo13Source({original,independentlyOriginal,independentlyClean:clean,width,height,scopes,rasters,page,sourceBound:frames.sourceCurrent===true,onHeld:(reason,detail)=>{stage=reason;issue=detail??null;}});
  if(!rebased)return held(stage);clean=rebased.clean;
  stage='source-protected-delta';
  const proof=independentlyCompareFo13Frames({original,clean,actual,width,height,scopes,rasters,page,allowGeneric:!!genericReceipt,onHeld:(reason,detail)=>{stage=reason;issue=detail??null;}});
  if(!proof)return held(stage);
  stage='committed-generic-delta';
  if(genericReceipt){
   const bytes=proof.genericBytes,sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
   if((genericReceipt.width!==undefined||genericReceipt.height!==undefined)&&(genericReceipt.width!==width||genericReceipt.height!==height)||genericReceipt.count!==bytes.length/12||genericReceipt.sha!==sha||bytes.length&&!genericReceipt.owners){
    const first=bytes.length?new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0):null;issue={expectedCount:genericReceipt.count,actualCount:bytes.length/12,...(first===null?{}:{firstActualExterior:{x:first%width,y:Math.floor(first/width)}})};return held(stage);
   }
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
 const fail=(reason,detail)=>{onHeld?.(reason,detail);return null;};
 const spec=page===4?[1,5,0,0]:page===5?[2,7,5,1]:null;if(!spec)return fail('comparison-shape');
 const [owners,rasterCount,overlapRaster,overlapOwner]=spec;
 const same=[0,1,2,3],diff=(a,b,p)=>same.some(i=>a[p+i]!==b[p+i]),has=(r,x,y)=>r[0]<=x&&x<r[2]&&r[1]<=y&&y<r[3];
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||
    [original,clean,actual].some(a=>a?.length!==width*height*4)||scopes?.length!==owners||rasters?.length!==rasterCount)return fail('comparison-shape');
 const valid=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=width&&r[3]<=height&&r[0]<r[2]&&r[1]<r[3];
 if(![...scopes,...rasters].every(valid))return fail('comparison-geometry');
 const removed=Array(owners).fill(0),written=Array(owners).fill(0),protectedChanges=Array(rasterCount).fill(0),packed=allowGeneric?new Uint8Array(width*height*12):null,records=packed?new DataView(packed.buffer):null;let count=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const p=(y*width+x)*4,a=diff(original,clean,p),b=diff(clean,actual,p),c=diff(original,actual,p);if(!a&&!b&&!c)continue;
  const owner=scopes.map(q=>has(q,x,y)),n=owner.filter(Boolean).length,i=owner.indexOf(true);
  if(a&&n!==1)return fail('source-omission-foreign',{x,y,width,height,sourceChanged:a,targetChanged:b}); // full original→clean proof stays exact
  if(n===1){if(a)removed[i]++;if(b)written[i]++;}
  for(let j=0;j<rasters.length;j++)if(has(rasters[j],x,y)){
   if(b||a&&(j!==overlapRaster||i!==overlapOwner))return fail('protected-raster-delta',{x,y,width,height,raster:j,sourceChanged:a,targetChanged:b});if(a)protectedChanges[j]++;
  }
  if(n!==1){
   if(n!==0||!allowGeneric||a||!b||!c)return fail('unexplained-exterior-delta',{x,y,width,height,sourceChanged:a,targetChanged:b});
   const at=count++*12;records.setUint32(at,p/4);packed.set(original.subarray(p,p+4),at+4);packed.set(actual.subarray(p,p+4),at+8);
  }
 }
 if(!removed.every(n=>n>=20)||!written.every(n=>n>=20)||!protectedChanges[overlapRaster])return fail('native-ink-count');
 return {removed,written,protectedChanges,...(allowGeneric?{genericBytes:packed.subarray(0,count*12)}:{})};
}

// Independent physical source identity and authored black SHOW omission are
// already established by the exact fixture. The selected source ink may
// have different antialiasing in the two live renders. Preserve every
// actual original source byte outside the independently omitted source ink;
// never substitute a different renderer's exterior or protected image.
export function rebaseIndependentFo13Source({original,independentlyOriginal,independentlyClean,width,height,scopes,rasters,page=5,sourceBound=false,onHeld}){
 const fail=(reason,detail)=>{onHeld?.(reason,detail);return null;};
 const spec=page===4?[1,5,0]:page===5?[2,7,5]:null;
 if(!spec||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||[original,independentlyOriginal,independentlyClean].some(a=>a?.length!==width*height*4)||scopes?.length!==spec[0]||rasters?.length!==spec[1])return fail('original-frame-shape');
 const has=(r,x,y)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3],valid=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=width&&r[3]<=height&&r[0]<r[2]&&r[1]<r[3];
 if(![...scopes,...rasters].every(valid))return fail('original-source-geometry');
 const equal=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3],ink=(p,k)=>p[k+3]===255&&(p[k]!==255||p[k+1]!==255||p[k+2]!==255);
 const blackBlend=(p,back,k)=>{if(p[k+3]!==255||back[k+3]!==255)return false;let lo=0,hi=1;for(let i=0;i<3;i++){const d=-back[k+i];if(!d){if(p[k+i]!==back[k+i])return false;continue;}const a=(p[k+i]-back[k+i]-.5)/d,b=(p[k+i]-back[k+i]+.5)/d;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));}return lo<=hi&&[lo,(lo+hi)/2,hi].some(a=>[0,1,2].every(i=>Math.round(back[k+i]*(1-a))===p[k+i]));};
 const clean=new Uint8Array(original),owners=Array(spec[0]).fill(0),visible=Array(spec[1]).fill(false),shared=Array(spec[1]).fill(false);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const k=(y*width+x)*4,cross=!equal(original,independentlyOriginal,k),removed=!equal(independentlyOriginal,independentlyClean,k);
  if(cross&&!sourceBound)return fail('original-source-identity');
  if(!removed){for(const [i,r] of rasters.entries())if(has(r,x,y)&&ink(independentlyOriginal,k)){visible[i]=true;if(ink(original,k)&&equal(original,independentlyOriginal,k))shared[i]=true;}continue;}
  const hits=scopes.flatMap((r,i)=>has(r,x,y)?[i]:[]);if(hits.length!==1)return fail('original-omission-foreign');
  // Exact source SHOWs are authored in black. No pixel tolerance is used:
  // each raw integer RGB is a quantized common-alpha black ink blend.
  const independentBlackInk=blackBlend(independentlyOriginal,independentlyClean,k),mountedBlackInk=blackBlend(original,independentlyClean,k);
  if(!independentBlackInk||!mountedBlackInk)return fail('original-source-owner-ink',{x,y,page,width,height,sourceBound,owner:hits[0],protectedRasterOwners:rasters.flatMap((r,i)=>has(r,x,y)?[i]:[]),independentBlackInk,mountedBlackInk,crossRendererChanged:cross});
  if(!equal(original,independentlyClean,k)){clean.set(independentlyClean.subarray(k,k+4),k);owners[hits[0]]++;}
 }
 if(owners.some(n=>!n))return fail('original-source-owner-missing');
 // Exact native image resources and page binding are independently known.
 // Check each retained source image has actual matching visible content;
 // the selected source glyph is never the sole evidence of an image.
 for(let i=0;i<visible.length;i++)if(visible[i]&&!shared[i]||i!==spec[2]&&!visible[i])return fail('original-raster-content-held');
 return {clean,sourceOnly:true};
}

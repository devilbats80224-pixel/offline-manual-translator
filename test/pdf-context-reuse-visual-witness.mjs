// Synthetic page has exactly one native source row. Its actual visible original
// and current mounted target are observed independently from the reading DOM.
// Allow the current renderer's measured target tile and native source row to
// determine the local visual envelope; never compare Chinese raster equality
// between two different legitimate renderer paths.
export async function verifyContextVisual(args){
 let {frame,sourceSha,target,paints,before,after,width,height,sourcePage,phase}=args;
 let originalSHA=null,path=null;
 if(args.fromMounted===true){
   const stage=document.querySelector('#pdf-compare-stage');
   stage.dispatchEvent(new Event('paperflow-preview-frame-observe'));
   frame=JSON.parse(stage.dataset.previewFrameObservation??stage.dataset.basePreviewFrameObservation??stage.dataset.bodyPreviewFrameObservation??'null');
   const b=document.querySelector('#pdf-compare-before'),a=document.querySelector('#pdf-compare-after');
   if(!b||!a||b===a||b.width!==a.width||b.height!==a.height)return {ok:false,reason:'source-frame'};
   width=b.width;height=b.height;
   before=b.getContext('2d').getImageData(0,0,width,height).data;
   after=a.getContext('2d').getImageData(0,0,width,height).data;
   paints=window.__contextPaints();path=stage.dataset.renderPath;
   originalSHA=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',before)),v=>v.toString(16).padStart(2,'0')).join('');
   if(document.querySelector('#pdf-compare-before')!==b||document.querySelector('#pdf-compare-after')!==a||stage.dataset.page!=='4'||stage.dataset.ready!=='true')return {ok:false,reason:'source-frame-changed'};
 }

 if(frame?.current!==true||frame.edition!==sourceSha||frame.page!==4||frame.width!==width||frame.height!==height)return {ok:false,reason:'source-frame'};
 if(!Array.isArray(paints)||!before||!after||before.length!==width*height*4||after.length!==before.length)return {ok:false,reason:'paint-evidence'};
 const all=paints.filter(p=>p.phase===phase&&p.text===target&&p.inkChanged===true&&p.width>0&&p.height>0);
 if(!all.length)return {ok:false,reason:'exact-target-not-painted'};
 const scaleY=height/sourcePage.height,baseline=(sourcePage.height-sourcePage.baseline)*scaleY;
 // Tile sizes are the actual measured native canvas paint surface dimensions,
 // not acceptance thresholds or fixed font/zoom values. This one-row fixture
 // permits the union of its source font envelope and observed target tile on
 // either side of its original native line baseline.
 const top=baseline-Math.max(sourcePage.fontSize*scaleY,...all.map(p=>p.height));
 const bottom=baseline+Math.max(sourcePage.fontHeight*scaleY,...all.map(p=>p.height));
 const ink=(data,i)=>data[i+3]!==0&&(data[i]!==255||data[i+1]!==255||data[i+2]!==255);
 let changed=0,removed=0,added=0,foreign=0,sourceInk=0,targetInk=0;
 for(let i=0;i<before.length;i+=4){
   const y=Math.floor(i/4/width),old=ink(before,i),next=ink(after,i);
   if(old)sourceInk++;if(next)targetInk++;
   if(before[i]===after[i]&&before[i+1]===after[i+1]&&before[i+2]===after[i+2]&&before[i+3]===after[i+3])continue;
   changed++;if(y<top||y>bottom){foreign++;continue;}
   if(old&&!next)removed++;if(!old&&next)added++;
 }
 if(foreign)return {ok:false,reason:'foreign-exterior',foreign};
 if(!sourceInk||!targetInk||!changed||!removed||!added)return {ok:false,reason:'source-fallback-or-no-visible-target',changed,removed,added};
 return {ok:true,changed,removed,added,foreign,paintCount:all.length,sourceInk,targetInk,originalSHA,width,height,path};
}

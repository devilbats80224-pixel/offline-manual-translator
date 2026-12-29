// Test fixture coordinates must use the actual PDF.js viewport before the
// backing canvas is rounded up. Do not normalize against ceil(width).
export function exactPreviewPdfPixels(box,viewport,width,height){
 if(!Array.isArray(box)||box.length!==4||!box.every(Number.isFinite)||box[0]>=box[2]||box[1]>=box[3]||
    !viewport||!Number.isFinite(viewport.width)||!Number.isFinite(viewport.height)||viewport.width<=0||viewport.height<=0||
    width!==Math.ceil(viewport.width)||height!==Math.ceil(viewport.height)||!Array.isArray(viewport.transform)||viewport.transform.length!==6||!viewport.transform.every(Number.isFinite))return null;
 const [a,b,c,d,e,f]=viewport.transform;
 const points=[[box[0],box[1]],[box[0],box[3]],[box[2],box[1]],[box[2],box[3]]].map(([x,y])=>[a*x+c*y+e,b*x+d*y+f]);
 const rect=[Math.floor(Math.min(...points.map(q=>q[0]))),Math.floor(Math.min(...points.map(q=>q[1]))),Math.ceil(Math.max(...points.map(q=>q[0]))),Math.ceil(Math.max(...points.map(q=>q[1])))];
 return rect[0]>=0&&rect[1]>=0&&rect[2]<=width&&rect[3]<=height&&rect[0]<rect[2]&&rect[1]<rect[3]?rect:null;
}

// Select an independently created exact PDF.js viewport. Never infer a
// scale from rounded canvas dimensions or resample a candidate image.
export function selectExactPreviewViewport(primary,directViewports,{width,height,afterWidth,afterHeight,renderPath}={}){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<=0||height<=0||width!==afterWidth||height!==afterHeight||!Array.isArray(directViewports))return null;
 const matches=[primary,...(renderPath==='direct'?directViewports:[])].filter(v=>v&&Number.isFinite(v.width)&&Number.isFinite(v.height)&&width===Math.ceil(v.width)&&height===Math.ceil(v.height)&&Array.isArray(v.transform)&&v.transform.length===6&&v.transform.every(Number.isFinite));
 if(!matches.length)return null;
 const first=matches[0],same=v=>v.width===first.width&&v.height===first.height&&v.transform.every((n,i)=>Object.is(n,first.transform[i]));
 return matches.every(same)?first:null;
}

// Serialized directly into the actual candidate browser. Compact controls
// have verified gray/gradient backdrops, not paper-white backgrounds. Use
// the same signed contrast transition as independent compact Save (while
// leaving the preview's original required counts and exact seam checks).
export function previewRasterChanges({boxes,width,height,page,compactStart},documentLike=globalThis.document){
 const a=documentLike.getElementById('pdf-compare-before'),b=documentLike.getElementById('pdf-compare-after'),ds=documentLike.getElementById('pdf-compare-stage')?.dataset;
 if(a?.width!==width||b?.width!==width||a.height!==height||b.height!==height||ds?.page!==String(page)||ds.ready!=='true'||ds.imagesReady!=='true'||ds.updating==='true'||documentLike.getElementById('pdf-compare-page')?.value!==String(page)||!Number.isSafeInteger(compactStart)||compactStart<0||compactStart>boxes.length)return null;
 return boxes.map(([x,y,right,bottom],index)=>{
  const w=right-x,h=bottom-y,compact=index>=compactStart;
  const p=a.getContext('2d').getImageData(x,y,w,h).data,q=b.getContext('2d').getImageData(x,y,w,h).data;
  let changed=0,exactChanged=0,removed=0,added=0;for(let i=0;i<p.length;i+=4){
   if(p[i]!==q[i]||p[i+1]!==q[i+1]||p[i+2]!==q[i+2]||p[i+3]!==q[i+3])exactChanged++;
   if(Math.max(Math.abs(p[i]-q[i]),Math.abs(p[i+1]-q[i+1]),Math.abs(p[i+2]-q[i+2]))>=32)changed++;
   const before=Math.min(p[i],p[i+1],p[i+2]),after=Math.min(q[i],q[i+1],q[i+2]);
   if(compact?before<150&&after>175&&after-before>=40:before<150&&after>210)removed++;
   if(compact?before>175&&after<150&&before-after>=40:before>210&&after<150)added++;
  }return {changed,exactChanged,removed,added};
 });
}

// Independently compare all retained pixels within the URL source row and
// its one-pixel halo except the exact original prefix replacement mask.
export function protectedUrlExterior({source,candidate,width,height,channels,protectedBox,ownedBox,page},documentLike=globalThis.document){
 if(source===undefined&&candidate===undefined&&channels===4){
  const a=documentLike?.getElementById('pdf-compare-before'),b=documentLike?.getElementById('pdf-compare-after'),ds=documentLike?.getElementById('pdf-compare-stage')?.dataset;
  if(a?.width!==width||b?.width!==width||a.height!==height||b.height!==height||ds?.page!==String(page)||ds.ready!=='true'||ds.imagesReady!=='true'||ds.updating==='true'||documentLike.getElementById('pdf-compare-page')?.value!==String(page))return null;
  source=a.getContext('2d').getImageData(0,0,width,height).data;candidate=b.getContext('2d').getImageData(0,0,width,height).data;
 }
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||![3,4].includes(channels)||!ArrayBuffer.isView(source)||!ArrayBuffer.isView(candidate)||source.length!==width*height*channels||candidate.length!==source.length)return null;
 const valid=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=width&&r[3]<=height&&r[0]<r[2]&&r[1]<r[3];
 if(!valid(protectedBox)||!valid(ownedBox)||ownedBox[0]!==protectedBox[0]||ownedBox[1]!==protectedBox[1]||ownedBox[3]!==protectedBox[3]||ownedBox[2]>=protectedBox[2])return null;
 const [l,t,r,b]=protectedBox,[L,T,R,B]=ownedBox;let examined=0,changed=0;
 for(let y=Math.max(0,t-1);y<Math.min(height,b+1);y++)for(let x=Math.max(0,l-1);x<Math.min(width,r+1);x++){
  if(x>=L&&x<R&&y>=T&&y<B)continue;examined++;const k=(y*width+x)*channels;
  for(let j=0;j<channels;j++)if(source[k+j]!==candidate[k+j]){changed++;break;}
 }
 return examined>0?{examined,changed}:null;
}

// The independently parsed source regions may take long enough for a
// progressive preview to publish another generation. Read only one exact
// settled same-page canvas pair; a transient stage transition isn't a
// dimension or pixel failure. No render request or resampling is issued.
export async function readStablePreviewRaster(view,args){
 for(let attempt=0;attempt<2;attempt++){
  await view.waitForFunction(({page,width,height})=>{
   const d=document.getElementById('pdf-compare-stage')?.dataset,a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after');
   return d?.page===String(page)&&d.ready==='true'&&d.imagesReady==='true'&&d.updating!=='true'&&document.getElementById('pdf-compare-page')?.value===String(page)&&a?.width===width&&b?.width===width&&a.height===height&&b.height===height;
  },args,{timeout:60000});
  const pixels=await view.evaluate(previewRasterChanges,args);
  if(pixels!==null)return pixels;
 }
 return null;
}

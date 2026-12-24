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

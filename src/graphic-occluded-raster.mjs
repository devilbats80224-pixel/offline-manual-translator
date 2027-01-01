import {namedUprightRasterPlacements,embeddedRasterOmission,sameRgba} from './pdf-image-bounds.mjs';
// A lower image's rectangle can intersect an upper label without being visible
// there. Only a real local two-scale re-render with exactly one earlier named
// raster omitted, byte-identical to both original source planes, demonstrates
// this. The caller still owns current source/target masks and exterior proof.
export async function proveInvisibleEarlierRasterWindow({page,list,ops,figure,foreign,rect,sourceBox=null,wordBoxes=[],retainedWordGeometry=false,planes,current,createCanvas}={}){
 let valid=true;const live=()=>{try{return valid=valid&&current()===true;}catch{return valid=false;}};
 try{
  if(!live()||page.rotate!==0||!Array.isArray(planes)||planes.length!==2||planes[0].canvas===planes[1].canvas||typeof createCanvas!=='function'||!Array.isArray(rect)||rect.length!==4||!rect.every(Number.isFinite))return false;
  const placed=namedUprightRasterPlacements(list,ops),match=q=>placed.filter(v=>v.anchor.every((x,i)=>Math.abs(x-q[i])<1e-6));
  const selected=match(figure),older=match(foreign);if(selected.length!==1||older.length!==1||older[0].operatorIndex>=selected[0].operatorIndex||rect.some((v,i)=>i<2?v<figure[i]:v>figure[i])||rect[0]>=rect[2]||rect[1]>=rect[3]||!planes.every(x=>Number.isFinite(x.view?.scale)&&x.view.scale>0)||planes[0].view.scale===planes[1].view.scale)return false;
  const u=older[0],a=u.anchor,claim={matrix:[a[2]-a[0],0,0,a[3]-a[1],a[0],a[1]],width:u.width,height:u.height},snapshots=[];
  for(const {canvas,view} of planes){
   if(!live()||!canvas||!view)return false;
   const A=view.convertToViewportPoint(rect[0],rect[3]),Z=view.convertToViewportPoint(rect[2],rect[1]),x=Math.floor(A[0]),y=Math.floor(A[1]),w=Math.ceil(Z[0])-x,h=Math.ceil(Z[1])-y;
   if(![x,y,w,h].every(Number.isSafeInteger)||x<0||y<0||w<1||h<1||x+w>canvas.width||y+h>canvas.height||!Number.isSafeInteger(w*h*4))return false;
   const ctx=canvas.getContext('2d',{willReadFrequently:true}),before=ctx.getImageData(x,y,w,h).data,read=()=>ctx.getImageData(x,y,w,h).data,omit=embeddedRasterOmission(claim,ops),local=createCanvas(w,h);
   try{await page.render({canvas:local,viewport:view,transform:[1,0,0,1,-x,-y],background:'white',operationsFilter:omit.filter}).promise;
    if(!live()||!omit.selected()||!sameRgba(before,read()))return false;
    const omitted=local.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
    if(!sameRgba(before,omitted)){
     // A small clipped canvas can rasterize a glyph fringe differently
     // from the mounted full source. Establish the exact local original
     // vs single-operator omission on the same canvas. Permit discrepancy
     // with the mounted original only inside the selected true word ink
     // observation; the caller still measures and protects the actual
     // mounted source mask, never copies these local raster pixels.
     if(!Array.isArray(sourceBox)||sourceBox.length!==4||sourceBox.some((v,i)=>!Number.isFinite(v)||(i<2?v<rect[i]:v>rect[i]))||!Array.isArray(wordBoxes)||!wordBoxes.length||wordBoxes.some(q=>!Array.isArray(q)||q.length!==4||q.some((v,i)=>!Number.isFinite(v)||(i<2?v<sourceBox[i]:v>sourceBox[i]))))return false;
     local.width=w;local.height=h;await page.render({canvas:local,viewport:view,transform:[1,0,0,1,-x,-y],background:'white'}).promise;
     const baseline=local.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;if(!live()||!sameRgba(baseline,omitted)||!sameRgba(before,read()))return false;
     // The exact retained current word path uses the local before/omitted
     // equality only to establish that the older raster is not visible in
     // that actual region. A different crop origin can change how the same
     // source glyph is sampled. Never substitute the local pixels for the
     // mounted source; the caller measures the real word mask/target and
     // preserves the whole exterior. Other routes retain the old exact
     // selected-word agreement against the mounted readback.
     if(retainedWordGeometry!==true){
      const selected=wordBoxes.map(q=>{const a=view.convertToViewportPoint(q[0],q[3]),z=view.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0])-x,Math.floor(a[1])-y,Math.ceil(z[0])-x,Math.ceil(z[1])-y];});
      for(let j=0;j<w*h;j++){const i=j*4;if(before[i]===baseline[i]&&before[i+1]===baseline[i+1]&&before[i+2]===baseline[i+2]&&before[i+3]===baseline[i+3])continue;const xx=j%w,yy=Math.floor(j/w);if(!selected.some(q=>xx>=q[0]&&xx<q[2]&&yy>=q[1]&&yy<q[3]))return false;}
     }
    }
    snapshots.push(()=>sameRgba(before,read()));
   }finally{local.width=local.height=0;}
  }
  return live()&&snapshots.every(fn=>fn())&&live();
 }catch{return false;}
}

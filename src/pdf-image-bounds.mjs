// Track painted raster locations in PDF coordinates, independently of raster bytes.
const identity=[1,0,0,1,0,0];
const compose=([a,b,c,d,e,f],[g,h,i,j,k,l])=>[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];
export function rasterBounds({fnArray,argsArray},ops,{onUprightNamed}={}){
  const stack=[],bounds=[];
  let matrix=identity;
  function add([a,b,c,d,e,f]){
    const x=[e,a+e,c+e,a+c+e],y=[f,b+f,d+f,b+d+f];
    const rect=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
    if(rect.every(Number.isFinite)&&rect[2]>rect[0]&&rect[3]>rect[1])bounds.push(rect);
  }
  for(let i=0;i<fnArray.length;i++){
    const op=fnArray[i],args=argsArray[i];
    if(op===ops.save||op===ops.paintFormXObjectBegin){
      stack.push(matrix);
      if(op===ops.paintFormXObjectBegin&&args?.[0])matrix=compose(matrix,args[0]);
    }else if(op===ops.restore||op===ops.paintFormXObjectEnd)matrix=stack.pop()??identity;
    else if(op===ops.transform)matrix=compose(matrix,args);
    else if(op===ops.paintImageXObject||op===ops.paintInlineImageXObject||op===ops.paintImageMaskXObject){
      add(matrix);
      if(onUprightNamed&&op===ops.paintImageXObject&&Array.isArray(args)&&typeof args[0]==='string'){
        const [a,b,c,d,e,f]=matrix;
        if(matrix.every(Number.isFinite)&&a>0&&d>0&&Math.abs(b)<1e-7&&Math.abs(c)<1e-7)
          onUprightNamed({anchor:[e,f,e+a,f+d],name:args[0],width:args[1],height:args[2],operatorIndex:i});
      }
    }
    else if(op===ops.paintImageXObjectRepeat){
      const [,sx,sy,positions]=args;
      for(let p=0;p+1<positions.length;p+=2)add(compose(matrix,[sx,0,0,sy,positions[p],positions[p+1]]));
    }else if(op===ops.paintInlineImageXObjectGroup||op===ops.paintImageMaskXObjectGroup){
      const entries=op===ops.paintInlineImageXObjectGroup?args[1]:args[0];
      for(const item of entries??[])if(item.transform)add(compose(matrix,item.transform));
    }else if(op===ops.paintImageMaskXObjectRepeat){
      const [,sx,skewX,skewY,sy,positions]=args;
      for(let p=0;p+1<positions.length;p+=2)add(compose(matrix,[sx,skewX,skewY,sy,positions[p],positions[p+1]]));
    }
  }
  return bounds;
}
export function namedUprightRasterPlacements(operatorList,ops){
  const placements=[];
  rasterBounds(operatorList,ops,{onUprightNamed:row=>placements.push(row)});
  return placements;
}
// PDF.js image names are private to a rendering intent. Authenticate pixel
// bytes separately; this checks only two claimed positions on the same page.
export function sameUprightRasterPlacement(a,b){
 return !!a&&!!b&&Number.isSafeInteger(a.operatorIndex)&&a.operatorIndex===b.operatorIndex&&
  a.width===b.width&&a.height===b.height&&Array.isArray(a.anchor)&&a.anchor.length===4&&
  b.anchor?.length===4&&a.anchor.every((x,i)=>Math.abs(x-b.anchor[i])<1e-6);
}
export function hitsRaster(boxes,bounds,scale){
  return boxes.some(({x,y,w,h})=>{
    const bottom=y-h*.22, right=x+Math.ceil((w+.4)*scale)/scale, top=bottom+Math.ceil(h*1.12*scale)/scale;
    return bounds.some(([l,b,r,t])=>Math.min(right,r)>Math.max(x,l)&&Math.min(top,t)>Math.max(bottom,b));
  });
}

// All pixels in every added column must be white; a single line/stroke ends the safe run.
export function verifiedBlankAdvance(rgba,width,height,start,end){
  if(![width,height,start,end].every(Number.isSafeInteger)||width<1||height<1||rgba?.length!==width*height*4||start<0||end>width||end<=start)return 0;
  for(let x=start;x<end;x++)for(let y=0;y<height;y++){
    const idx=(y*width+x)*4;
    if(rgba[idx]<253||rgba[idx+1]<253||rgba[idx+2]<253||rgba[idx+3]!==255)return x-start;
  }
  return end-start;
}

// An annotation may occupy only verified adjacent white space, never its
// source raster rectangle. Prefer the closest aligned position below or above.
export function nearCaptionSlot(anchor,page,occupied,width,height,isWhite){
 if(![...anchor,...page,width,height].every(Number.isFinite)||width<=0||height<=0)return null;
 const [l,b,r,t]=anchor, [minX,minY,maxX,maxY]=page;
 const center=(l+r-width)/2;
 const overlap=(a,c)=>Math.min(a[2],c[2])>Math.max(a[0],c[0])&&Math.min(a[3],c[3])>Math.max(a[1],c[1]);
 for(const gap of [5,10,16,23,31]){
  for(const y of [b-gap-height,t+gap]){
   for(const shift of [0,-8,8,-17,17]){
    const x=center+shift, box=[x,y,x+width,y+height];
    if(x<minX+6||y<minY+6||box[2]>maxX-6||box[3]>maxY-6||occupied.some(q=>overlap(box,q)))continue;
    if(isWhite(box))return box;
   }
  }
 }
 return null;
}

export const sameRgba=(a,b)=>Boolean(a?.length&&a.length===b?.length&&a.every((v,i)=>v===b[i]));

// Capture compact PDF coordinates, not canvases, text, or worker objects.
export function captureSourceTextGeometry(items){
 return items.flatMap(x=>{
  if(!x.str?.trim())return [];
  const [left,base]=x.transform.slice(4),w=x.width,h=x.height;
  return [left,base,w,h].every(Number.isFinite)?[[left,base,w,h]]:[];
 });
}
export const ocrTextBox=([x,y,w,h])=>[x,y-h*.23,x+w,y+h];
export const previewTextBox=([x,y,w,h])=>[x-1,y-h*.24,x+w+1,y+h];

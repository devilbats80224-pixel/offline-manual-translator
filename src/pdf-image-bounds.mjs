// Track painted raster locations in PDF coordinates, independently of raster bytes.
const identity=[1,0,0,1,0,0];
const compose=([a,b,c,d,e,f],[g,h,i,j,k,l])=>[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];
export function rasterBounds({fnArray,argsArray},ops){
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
    else if(op===ops.paintImageXObject||op===ops.paintInlineImageXObject||op===ops.paintImageMaskXObject)add(matrix);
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

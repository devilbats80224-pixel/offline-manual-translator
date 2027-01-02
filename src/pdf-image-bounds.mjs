// Track painted raster locations in PDF coordinates, independently of raster bytes.
const identity=[1,0,0,1,0,0];
const compose=([a,b,c,d,e,f],[g,h,i,j,k,l])=>[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];
export function rasterBounds({fnArray,argsArray},ops,{onUprightNamed,onOrthogonalNamed,onReflectedNamed,onRasterPaint,onNamedOriginal}={}){
  const stack=[],bounds=[];
  let matrix=identity;
  function add([a,b,c,d,e,f]){
    const x=[e,a+e,c+e,a+c+e],y=[f,b+f,d+f,b+d+f];
    const rect=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
    if(!rect.every(Number.isFinite)||rect[2]<=rect[0]||rect[3]<=rect[1])return false;
    bounds.push(rect);return true;
  }
  for(let i=0;i<fnArray.length;i++){
    const op=fnArray[i],args=argsArray[i];
    if(op===ops.save||op===ops.paintFormXObjectBegin){
      stack.push(matrix);
      if(op===ops.paintFormXObjectBegin&&args?.[0])matrix=compose(matrix,args[0]);
    }else if(op===ops.restore||op===ops.paintFormXObjectEnd)matrix=stack.pop()??identity;
    else if(op===ops.transform)matrix=compose(matrix,args);
    else if(op===ops.paintImageXObject||op===ops.paintInlineImageXObject||op===ops.paintImageMaskXObject){
      const bound=add(matrix);onRasterPaint?.({operatorIndex:i,expected:1,bound:Number(bound),malformed:false});
      if((onUprightNamed||onOrthogonalNamed||onReflectedNamed||onNamedOriginal)&&op===ops.paintImageXObject&&Array.isArray(args)&&typeof args[0]==='string'){
        const [a,b,c,d,e,f]=matrix;
        // Complete original affine owner roster for source-only custody.
        // This grants no paint authority to reflected, rotated or sheared assets.
        if(bound&&Number.isSafeInteger(args[1])&&args[1]>0&&Number.isSafeInteger(args[2])&&args[2]>0)onNamedOriginal?.({matrix:matrix.slice(),anchor:bounds.at(-1).slice(),name:args[0],width:args[1],height:args[2],operatorIndex:i});
        if(matrix.every(Number.isFinite)&&a>0&&d>0&&Math.abs(b)<1e-7&&Math.abs(c)<1e-7)
          onUprightNamed?.({anchor:[e,f,e+a,f+d],name:args[0],width:args[1],height:args[2],operatorIndex:i});
        const axis=(x,y)=>(Math.abs(x)<1e-7)!==(Math.abs(y)<1e-7),det=a*d-b*c;
        if(matrix.every(Number.isFinite)&&axis(a,b)&&axis(c,d)&&det>1e-7&&Number.isSafeInteger(args[1])&&Number.isSafeInteger(args[2])&&args[1]>0&&args[2]>0)
          onOrthogonalNamed?.({matrix:matrix.slice(),name:args[0],width:args[1],height:args[2],operatorIndex:i});
        // Horizontal reflected original raster is a separate source-only
        // channel. Never promote it to upright or orthogonal paint input.
        if(matrix.every(Number.isFinite)&&a<0&&d>0&&Math.abs(b)<1e-7&&Math.abs(c)<1e-7&&Number.isSafeInteger(args[1])&&Number.isSafeInteger(args[2])&&args[1]>0&&args[2]>0)
          onReflectedNamed?.({matrix:matrix.slice(),anchor:[e+a,f,e,f+d],name:args[0],width:args[1],height:args[2],operatorIndex:i});
      }
    }
    else if(op===ops.paintImageXObjectRepeat){
      const [,sx,sy,positions]=args;
      let bound=0;const expected=Math.floor((positions?.length??0)/2),malformed=!expected||positions.length%2!==0;
      for(let p=0;p+1<(positions?.length??0);p+=2)bound+=Number(add(compose(matrix,[sx,0,0,sy,positions[p],positions[p+1]])));
      onRasterPaint?.({operatorIndex:i,expected,bound,malformed});
    }else if(op===ops.paintInlineImageXObjectGroup||op===ops.paintImageMaskXObjectGroup){
      const entries=op===ops.paintInlineImageXObjectGroup?args[1]:args[0];
      let bound=0;const expected=entries?.length??0,malformed=!Array.isArray(entries)||!expected;
      for(const item of Array.isArray(entries)?entries:[])if(item?.transform)bound+=Number(add(compose(matrix,item.transform)));
      onRasterPaint?.({operatorIndex:i,expected,bound,malformed});
    }else if(op===ops.paintImageMaskXObjectRepeat){
      const [,sx,skewX,skewY,sy,positions]=args;
      let bound=0;const expected=Math.floor((positions?.length??0)/2),malformed=!expected||positions.length%2!==0;
      for(let p=0;p+1<(positions?.length??0);p+=2)bound+=Number(add(compose(matrix,[sx,skewX,skewY,sy,positions[p],positions[p+1]])));
      onRasterPaint?.({operatorIndex:i,expected,bound,malformed});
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
export function verifiedBlankAdvance(rgba,width,height,start,end,{strictWhite=false}={}){
  if(![width,height,start,end].every(Number.isSafeInteger)||width<1||height<1||rgba?.length!==width*height*4||start<0||end>width||end<=start)return 0;
  if(strictWhite&&!(rgba instanceof Uint8ClampedArray))return 0;
  for(let x=start;x<end;x++)for(let y=0;y<height;y++){
    const idx=(y*width+x)*4;
    if(rgba[idx+3]!==255||(strictWhite?
      rgba[idx]!==255||rgba[idx+1]!==255||rgba[idx+2]!==255:
      rgba[idx]<253||rgba[idx+1]<253||rgba[idx+2]<253))return x-start;
  }
  return end-start;
}

// Wider proof may not silently ignore invalid annotation/vector/paint values,
// even those that would otherwise be filtered to the left of the source.
export function verifiedSourceFenceBlockers({right,photoRegions,committedCaptions,nativeNeighbors,annotations,stampedRegions,vectorMarks}={}){
 const lists=[photoRegions,committedCaptions,nativeNeighbors,annotations,stampedRegions,vectorMarks];
 if(!Number.isFinite(right)||!lists.every(Array.isArray))return null;
 const annotationBoxes=annotations.map(a=>a?.rect),vectorBoxes=vectorMarks.map(m=>m?.box);
 const valid=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<=b[2]&&b[1]<=b[3];
 if(![...photoRegions,...committedCaptions,...nativeNeighbors,...annotationBoxes,...stampedRegions,...vectorBoxes].every(valid))return null;
 return [...photoRegions,...committedCaptions,...annotationBoxes,...nativeNeighbors,
  ...stampedRegions.filter(q=>q[2]>right),...vectorBoxes.filter(q=>q[2]>right)];
}

// A wide source-bound line may use a larger verified blank prefix only up
// to a concrete native right neighbor in the same vertical band. The page
// edge alone is not a cell boundary. Any graphic, link, vector mark or
// already used region in that band is an earlier hard boundary.
export function verifiedRightBlankFence({right,bottom,top,pageRight,scale,nativeNeighbors,protectedBoxes}={}){
 if(![right,bottom,top,pageRight,scale].every(Number.isFinite)||top<=bottom||scale<=0||
    !Array.isArray(nativeNeighbors)||!Array.isArray(protectedBoxes))return null;
 const valid=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<=b[2]&&b[1]<=b[3];
 if(!nativeNeighbors.every(valid)||!protectedBoxes.every(valid))return null;
 const overlapY=b=>Math.min(top,b[3])-Math.max(bottom,b[1]);
 const fences=nativeNeighbors.filter(b=>b[0]>right&&overlapY(b)>=(top-bottom)*.6);
 if(!fences.length)return null;
 let end=Math.min(pageRight-10,...fences.map(b=>b[0]-1/scale));
 for(const b of protectedBoxes)if(b[2]>right&&overlapY(b)>0)end=Math.min(end,b[0]-1/scale);
 return end>right?end:null;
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

// Embedded coordinates use top-left image rows, while a PDF image's local
// unit square is y-up. No operator index or private PDF.js name is identity.
export function namedOrthogonalRasterPlacements(operatorList,ops){
 const out=[];rasterBounds(operatorList,ops,{onOrthogonalNamed:row=>out.push(row)});return out;
}
export function normalizedEmbeddedRasterTile(placement,pageBox){
 const m=placement?.matrix;
 if(m?.length!==6||!m.every(Number.isFinite)||!Array.isArray(pageBox)||pageBox.length!==4||
    !pageBox.every(Number.isFinite)||pageBox[0]>=pageBox[2]||pageBox[1]>=pageBox[3])return null;
 const [a,b,c,d,e,f]=m,det=a*d-b*c;
 if(det<=1e-7||Math.abs(a*c+b*d)>1e-6)return null;
 const xs=[],ys=[];
 for(const X of [pageBox[0],pageBox[2]])for(const Y of [pageBox[1],pageBox[3]]){
  const x=(d*(X-e)-c*(Y-f))/det,y=1-(-b*(X-e)+a*(Y-f))/det;
  if(x< -1e-7||x>1+1e-7||y< -1e-7||y>1+1e-7)return null;
  xs.push(Math.min(1,Math.max(0,x)));ys.push(Math.min(1,Math.max(0,y)));
 }
 return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
}
export function sameEmbeddedImagePlacement(a,b){
 return a?.matrix?.length===6&&b?.matrix?.length===6&&a.width===b.width&&a.height===b.height&&
   a.matrix.every((v,i)=>Number.isFinite(v)&&Math.abs(v-b.matrix[i])<1e-6);
}

// The callback's render stream can renumber image indices and object IDs.
// Only the unique current affine placement may be removed, exactly once;
// callers must still authenticate the returned decoded image bytes and
// independently prove the revealed backing and protected region.
export function embeddedRasterOmission(claim,ops){
 let stream,hit,count=0,invalid=false;
 return {
  filter(i,active){
   if(invalid)return true;
   if(!stream){
    if(!active||typeof active!=='object'){invalid=true;return true;}
    stream=active;
    const found=namedOrthogonalRasterPlacements(stream,ops).filter(x=>sameEmbeddedImagePlacement(claim,x));
    if(found.length!==1){invalid=true;return true;}
    hit=found[0];
   }else if(stream!==active){invalid=true;return true;}
   if(i!==hit.operatorIndex)return true;
   if(++count!==1){invalid=true;return true;}
   return false;
  },
  selected(){return !invalid&&count===1?hit:null;},
 };
}


// At most two PDF points of separately proven blank paper are permitted
// outside the underlying embedded image. Its decoded ink owner stays fixed.
export function embeddedOwnerPaintWindow(owner,pageBox){
 if(!owner?.matrix||!Array.isArray(pageBox)||pageBox.length!==4||!pageBox.every(Number.isFinite)||
    pageBox[2]<=pageBox[0]||pageBox[3]<=pageBox[1])return null;
 const [a,b,c,d,e,f]=owner.matrix;
 const xs=[e,e+a,e+c,e+a+c],ys=[f,f+b,f+d,f+b+d];
 const bounds=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
 const inner=pageBox.map((v,i)=>i<2?Math.max(bounds[i],v):Math.min(bounds[i],v));
 if(inner.some((x,i)=>Math.abs(x-pageBox[i])>2))return null;
 const tile=normalizedEmbeddedRasterTile(owner,inner);
 return tile&&(inner[2]-inner[0])*(inner[3]-inner[1])/(pageBox[2]-pageBox[0])/(pageBox[3]-pageBox[1])>=.85?tile:null;
}

// Transfer an already reviewed label subwindow across placements of the same
// independently decoded asset. The geometry itself grants no authority:
// both source and destination must still be revalidated on their own page.
export function carryEmbeddedPaintWindow(from,to,box){
 if(!from?.digest||from.digest!==to?.digest||from.width!==to.width||from.height!==to.height||
    !embeddedOwnerPaintWindow(from,box)||to.matrix?.length!==6||!to.matrix.every(Number.isFinite))return null;
 const [a,b,c,d,e,f]=from.matrix,[g,h,i,j,k,l]=to.matrix,det=a*d-b*c,detTo=g*j-h*i;
 if(det<=1e-7||detTo<=1e-7)return null;
 const dst=[];
 for(const X of [box[0],box[2]])for(const Y of [box[1],box[3]]){
  const u=(d*(X-e)-c*(Y-f))/det,v=(-b*(X-e)+a*(Y-f))/det;
  dst.push([g*u+i*v+k,h*u+j*v+l]);
 }
 const xs=dst.map(q=>q[0]),ys=dst.map(q=>q[1]);
 const next=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
 return embeddedOwnerPaintWindow(to,next)?next:null;
}

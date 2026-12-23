// This is a source census, not a claim that vector paint is text, or that OCR
// returning zero/only one label proves visual source completeness.
const vectorPaintNames=['fill','eoFill','stroke','closeStroke','fillStroke','eoFillStroke','closeFillStroke','closeEOFillStroke','shadingFill','paintSolidColorImageMask'];
const rasterPaintNames=['paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat'];
const boxOK=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>b[0]&&b[3]>b[1];
export function sourceGraphicInventory(operatorList,ops,raster,paintReceipts=[]){
 if(!Array.isArray(operatorList?.fnArray)||!Array.isArray(raster)||!raster.every(boxOK))throw new RangeError('Source graphic inventory not readable');
 const ids=new Set(vectorPaintNames.map(n=>ops[n]).filter(Number.isInteger));
 const vector=operatorList.fnArray.some((n,i)=>ids.has(n)||n===ops.constructPath&&ids.has(operatorList.argsArray?.[i]?.[0]));
 const rasterIDs=new Set(rasterPaintNames.map(n=>ops[n]).filter(Number.isInteger));
 const indexes=operatorList.fnArray.flatMap((n,i)=>rasterIDs.has(n)?[i]:[]);
 const unique=new Map();for(const row of paintReceipts){if(unique.has(row.operatorIndex))throw new RangeError('Duplicate source paint receipt');unique.set(row.operatorIndex,row);}
 const unboundRaster=indexes.some(i=>{const p=unique.get(i);return !p||p.malformed!==false||!Number.isInteger(p.expected)||p.expected<1||p.expected!==p.bound;})||
 indexes.length!==unique.size||[...unique.values()].reduce((n,p)=>n+p.bound,0)!==raster.length;
 const tiny=raster.filter(([l,b,r,t])=>r-l<12||t-b<12).length;
 return {vector,rasterCount:raster.length,tiny,unboundRaster,needsQuickScan:vector||unboundRaster||raster.length>0};
}
// Record the actual scan work and owner binding, not just recognized count.
// This is page-local metadata; exact named photo/wordmark closure is the
// existing separately verified reviewedFigurePlan route, never a caller's
// assertion that an OCR engine happened to return zero.
const intersects=(a,b)=>Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x)&&Math.min(a.y+a.h,b.y+b.h)>Math.max(a.y,b.y);
export function sourceCoverageCensus(inventory,{regions,plans,completed,quickDone,labels,uncertainRows=0}){
 if(![regions,plans,labels].every(Array.isArray)||!Number.isInteger(completed)||completed<0||completed>plans.length||typeof quickDone!=='boolean')throw new RangeError('Source scan receipt invalid');
 const made=plans.slice(0,completed);
 const rows=regions.map((r,index)=>{
  const planned=plans.filter(p=>intersects(p,r)).length,done=made.filter(p=>intersects(p,r)).length;
  const observed=labels.filter(x=>x.rect&&intersects(x.rect,r)),mapped=observed.filter(x=>Array.isArray(x.box)&&Array.isArray(x.figure)&&Array.isArray(r.ownerFigure)&&x.figure.length===r.ownerFigure.length&&x.figure.every((v,i)=>v===r.ownerFigure[i])).length;
  return {index,planned,completed:done,observed:observed.length,mapped,
   state:!quickDone||done!==planned?'scan-incomplete':!observed.length?'negative-unverified':mapped!==observed.length?'observed-unmapped':'positive-unverified'};
 });
 const unowned=labels.filter(x=>!Array.isArray(x.box)||!Array.isArray(x.figure)).length;
 return {quickDone,planned:plans.length,completed,regions:rows,observed:labels.length,unowned,uncertainRows,
  vector:inventory.vector,tiny:inventory.tiny,unboundRaster:inventory.unboundRaster,
  // Every generic positive/negative census needs independent source owner
  // closure. Existing exact reviewed photo/wordmark receipts bypass this
  // generic path only after document-wide proof and geometry match.
  held:inventory.needsQuickScan?1:0};
}

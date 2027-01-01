// Exact reviewed vector wordmark as two adjacent visual draft readings.
// Never alter original artwork, introduce a replacement logo or grant Save.
import {adjacentOperatorSnapshot,captureAdjacentOperatorCurrent} from './rotated-native-frame.mjs';
import {rasterBounds,captureSourceTextGeometry,previewTextBox} from './pdf-image-bounds.mjs';
import {scopedCjkGlyphCoverage} from './pdf-native-chinese-carrier.mjs';
const originalRecord=Object.freeze({edition:'6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',page:2,first:4,last:252,operatorSHA:'e1fcb3f5094d5dcc6dc9883c59d6c39e5e17faeee9dcea16f053c4921ba674f4',paths:67,anchor:Object.freeze([60.9616,713.2494000572204,158.54659996185302,748.222099997139]),rows:Object.freeze([Object.freeze({source:'Foamtec International',translation:'豐美國際',ink:'#005e94'}),Object.freeze({source:'Wilshire Contamination Control Division',translation:'Wilshire 污染管制部',ink:'#141414'})])});
// Same exact authored 67-path header repeated on each inspected OXS page;
// raw document edition and per-page operator snapshot must still match.
const records=Object.freeze([... [2,3,4,5,6,7,8].map(page=>Object.freeze({...originalRecord,page,first:page===7?14:4,last:page===7?262:252})),...[1,2,3,4,5,6,7].map(page=>Object.freeze({...originalRecord,edition:'74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',page}))]);
export const hasReviewedVectorWordmark=(edition,page)=>records.some(r=>r.edition===edition&&r.page===page);
// The mounted route must still use the current resolved reading for these
// two exact source rows, not silently substitute a stale approved target.
export function reviewedVectorWordmarkReadingCurrent(edition,page,notes){
 const record=records.find(r=>r.edition===edition&&r.page===page);
 return !!record&&Array.isArray(notes?.lines)&&Array.isArray(notes.result)&&Array.isArray(notes.unresolved)&&record.rows.every(row=>{
  const indices=notes.lines.flatMap((source,i)=>source===row.source?[i]:[]);
  return indices.length===1&&notes.result[indices[0]]===row.translation&&notes.unresolved[indices[0]]===false;
 });
}

const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join(''),rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),intersects=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
const project=(q,v)=>{const a=v.convertToViewportPoint(q[0],q[3]),b=v.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];};
function vectorScope(list,OPS,first,last){
 let c=[1,0,0,1,0,0],stack=[],points=[],paths=0;
 for(let i=first;i<last;i++){const f=list.fnArray[i],a=list.argsArray[i];
  if(f===OPS.save)stack.push(c.slice());else if(f===OPS.restore){if(!stack.length)return null;c=stack.pop();}
  else if(f===OPS.transform){if(!Array.isArray(a)||a.length!==6||!a.every(Number.isFinite))return null;c=mul(c,a);}
  else if(f===OPS.constructPath&&a[0]!==OPS.endPath){const q=Array.from(a[2]??[]);if(!rect(q))return null;paths++;for(const x of [q[0],q[2]])for(const y of [q[1],q[3]])points.push([c[0]*x+c[2]*y+c[4],c[1]*x+c[3]*y+c[5]]);}
  else if(![OPS.constructPath,OPS.clip,OPS.setFillRGBColor,OPS.setStrokeRGBColor,OPS.setLineWidth,OPS.setLineJoin,OPS.setLineCap].includes(f))return null;
 }
 if(stack.length||!paths)return null;return {paths,anchor:[Math.min(...points.map(x=>x[0])),Math.min(...points.map(x=>x[1])),Math.max(...points.map(x=>x[0])),Math.max(...points.map(x=>x[1]))]};
}
export async function prepareReviewedVectorWordmarkCaption({source,edition,page,list,raw,OPS,viewport,before,host,createCanvas,annotations=[],current,occupied=[]}={}){
 try{
  const record=records.find(r=>r.edition===edition&&r.page===page?.pageNumber);if(!record||!(source instanceof Uint8Array)||typeof current!=='function'||!current()||page.rotate!==0||!same(page.getViewport({scale:viewport.scale}).transform,viewport.transform)||await hash(source)!==edition||!current()||before===host.canvas||before.width!==host.canvas.width||before.height!==host.canvas.height||!Array.isArray(occupied)||!occupied.every(rect))return null;
  const region={fnArray:list.fnArray.slice(record.first,record.last),argsArray:list.argsArray.slice(record.first,record.last)},proof=adjacentOperatorSnapshot(region),whole=adjacentOperatorSnapshot(list,{retainCurrent:true}),opsCurrent=whole&&captureAdjacentOperatorCurrent(list,whole),geometry=vectorScope(list,OPS,record.first,record.last);
  if(!proof||!opsCurrent||await hash(new TextEncoder().encode(proof.seal))!==record.operatorSHA||geometry?.paths!==record.paths||!geometry.anchor.every((v,i)=>Math.abs(v-record.anchor[i])<1e-6)||!current())return null;
  const rawStamp=JSON.stringify(raw.items),raster=rasterBounds(list,OPS),native=captureSourceTextGeometry(raw.items).map(previewTextBox);
  if(!Array.isArray(raster)||!raster.every(rect)||!native.every(rect)||annotations.some(a=>!rect(a.rect)))return null;
  const anchor=project(record.anchor,viewport),hard=[...raster,...native,...annotations.map(a=>a.rect),...occupied].map(q=>project(q,viewport));
  const W=before.width,H=before.height,old=before.getContext('2d'),mid=(anchor[0]+anchor[2])/2,w=Math.max(anchor[2]-anchor[0],Math.ceil(138*viewport.scale)),h=Math.ceil(25*viewport.scale);
  if(!scopedCjkGlyphCoverage(createCanvas))return null;
  let result=null;
  // The source header rule is visibly present just below the original
  // logo. Search only adjacent real empty source+current host pixels.
  for(const gap of [10,11,12,13,14,15].map(n=>Math.ceil(n*viewport.scale))){
   const x=Math.round(mid-w/2),y=anchor[3]+gap,q=[x,y,x+w,y+h];if(x<0||y<0||q[2]>W||q[3]>H||hard.some(b=>intersects(q,b)))continue;
   const a=old.getImageData(x,y,w,h),b=host.getImageData(x,y,w,h);if(!a.data.every(n=>n===255)||!b.data.every(n=>n===255))continue;
   const canvas=createCanvas(w,h),g=canvas.getContext('2d',{willReadFrequently:true}),family='"Noto Sans CJK TC","Microsoft JhengHei","PingFang TC",sans-serif';let size;
   g.textAlign='center';g.textBaseline='middle';
   for(const pt of [10,9,8]){g.font='bold '+pt*viewport.scale+'px '+family;if(record.rows.every(r=>{const m=g.measureText(r.translation);return m.width<=w-6&&m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=h/2-2;})){size=pt;break;}}
   if(!size)continue;for(const [i,r]of record.rows.entries()){g.fillStyle=r.ink;g.fillText(r.translation,w/2,h*(i+.5)/2);}
   const alpha=g.getImageData(0,0,w,h).data,linePixels=record.rows.map((_,i)=>{let n=0;for(let y=Math.floor(h*i/2);y<Math.floor(h*(i+1)/2);y++)for(let x=0;x<w;x++)if(alpha[(y*w+x)*4+3])n++;return n;});
   if(linePixels.some(n=>n<50))continue;const output=host.createImageData(w,h);output.data.fill(255);for(let k=0;k<alpha.length;k+=4)for(let j=0;j<3;j++)output.data[k+j]=Math.round((alpha[k+j]*alpha[k+3]+255*(255-alpha[k+3]))/255);
   let live=true,done=false;const stamp=output.data.slice(),stillCurrent=()=>{try{return live=live&&current()===true&&opsCurrent()&&JSON.stringify(raw.items)===rawStamp&&eq(old.getImageData(x,y,w,h).data,a.data)&&eq(host.getImageData(x,y,w,h).data,done?stamp:b.data);}catch{return live=false;}};
   const commit=()=>{if(done||!stillCurrent()||!eq(output.data,stamp))return false;host.putImageData(output,x,y);done=true;if(!stillCurrent()){host.putImageData(b,x,y);return false;}return true;};
   result={captionBox:q,anchor,rows:record.rows,linePixels,size,current:stillCurrent,commit,sourceOnly:true,visualDraftOnly:true,saveAuthority:false};break;
  }
  return result;
 }catch{return null;}
}

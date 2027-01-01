import {geometryFitSizes} from './geometry-fit-sizes.mjs';
// Source-bound local visual replacement of a reviewed, flat label only.
// Opaque photos, colored text over image details, unknown owner and other
// raster pixels never acquire placement or Save authority through this route.
import claims from './public-local-direct-image-labels.json' with {type:'json'};
import {readAdjacentRawImageIdentity} from './reviewed-adjacent-wordmark.mjs';
import {mapOwnedDirectLabel} from './local-photo-label-placement.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
const same=(a,b)=>a?.length===b?.length&&a.every((x,i)=>x===b[i]),box=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]<r[2]&&r[1]<r[3],overlaps=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const px=(w,h)=>Number.isSafeInteger(w)&&Number.isSafeInteger(h)&&w>0&&h>0&&Number.isSafeInteger(w*h*4);
export function hasOrdinaryDirectFlatLabels(edition,page){return claims.owners.some(c=>c.edition===edition&&c.page===page&&c.labels.some(l=>l.mode==='flat-background'));}
function opaqueRGBA(image,w,h){
 if(!image||image.bitmap||image.width!==w||image.height!==h||!px(w,h))return null;
 const n=w*h,d=image.data;if(!d||d.length!==3*n&&d.length!==4*n)return null;
 if(d.length===4*n){for(let i=3;i<d.length;i+=4)if(d[i]!==255)return null;return new Uint8Array(d);}
 const out=new Uint8Array(n*4);for(let i=0;i<n;i++){out.set(d.subarray(i*3,i*3+3),i*4);out[i*4+3]=255;}return out;
}
function median(a){a.sort((x,y)=>x-y);return a[Math.floor(a.length/2)];}
// Independent backdrop proof from the actual displayed label rectangle.
// Its border must be nearly flat and light or gray/yellow; every non-flat
// pixel must be darker than the backing. This rules out opaque imagery,
// arrow controls, colored artwork, and arbitrary patterned crop fills.
export function ordinaryFlatLabelBackdrop(data,w,h){return flatLabelBackdrop(data,w,h,false);}
// Exact independently authenticated UI cell only: positive source ink and
// actual interior/edge protection, rather than absolute crop dimensions.
export function reviewedUISourceCellBackdrop(data,w,h){return flatLabelBackdrop(data,w,h,true);}
function flatLabelBackdrop(data,w,h,authenticated){
 try{
 if(!px(w,h)||(!authenticated&&(w<10||h<7))||data?.length!==4*w*h)return null;
 if(authenticated&&(w<=2||h<=2))return null; // no interior for unclipped target
 const channels=[[],[],[]],pix=(x,y)=>(y*w+x)*4;
 for(let i=0;i<data.length;i+=4){if(data[i+3]!==255)return null;for(let c=0;c<3;c++)channels[c].push(data[i+c]);}
 const bg=channels.map(median);
 if(Math.min(...bg)<140||Math.abs(bg[0]-bg[1])>15||!(Math.max(...bg)-Math.min(...bg)<=20||bg[0]>=225&&bg[1]>=225&&bg[2]>=170&&bg[2]<=bg[0]))return null;
 let ink=0,near=0,edgeInk=0;const edgeCount=2*w+2*h-4,mask=new Uint8Array(w*h),keep=new Uint8Array(w*h);
 const compatible=(r,g,b)=>Math.abs(r-g)<=30&&(Math.abs(g-b)<=30||bg[2]<bg[0]-20&&b<=g+15);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=pix(x,y),q=Array.from(data.subarray(i,i+3)),brighter=q.every((v,c)=>v>=bg[c]-22),darker=q.every((v,c)=>v<=bg[c]+15);
  if(brighter&&compatible(...q)){near++;if(bg.every((v,c)=>q[c]>v+20))keep[y*w+x]=1;continue;} // preserve actual bright bevel
  if(!darker||!compatible(...q))return null;
  mask[y*w+x]=1;if(bg.some((v,c)=>v-q[c]>50))ink++;
  if(x===0||y===0||x===w-1||y===h-1)edgeInk++;
 }
 // A single completely continuous edge is an actual control divider,
 // not glyph ink. Preserve its exact original pixels and never erase it.
 // Adjacent whole-dark rows remain ambiguous and are refused.
 for(const edge of [0,h-1]){
   const start=edge*w,next=(edge===0?1:h-2)*w;
   if(mask.subarray(start,start+w).every(v=>v===1)){
     if(mask.subarray(next,next+w).every(v=>v===1))return null;
     mask.fill(0,start,start+w);keep.fill(1,start,start+w);edgeInk-=w;
     ink-=Array.from({length:w},(_,x)=>{const i=(start+x)*4;return bg.some((v,c)=>v-data[i+c]>50)?1:0;}).reduce((a,b)=>a+b,0);
   }
 }
 // Other lines spanning a crop edge are not a reviewed interior stroke.
 if(edgeInk>edgeCount*.40||near<w*h*.48||(authenticated?ink<=0:ink<8)||ink>w*h*.48)return null;
 for(const run of [Array.from({length:w},(_,i)=>mask[i]),Array.from({length:w},(_,i)=>mask[(h-1)*w+i]),Array.from({length:h},(_,i)=>mask[i*w]),Array.from({length:h},(_,i)=>mask[i*w+w-1])]){
  let count=0;for(const x of run){count=x?count+1:0;if(count>Math.max(7,run.length*.65))return null;}
 }
 const replace=Uint8Array.from(keep,v=>v?0:1);
 return Object.freeze({color:Object.freeze([...bg,255]),mask:replace,ink});
 }catch{return null;}
}
export async function prepareOrdinaryDirectFlatLabels({source,edition,page,placements,rasters,readImage,viewport,before,host,protectedPixels=[],createCanvas,current,onStage}={}){
 const prepared=[],made=[],note=phase=>{try{onStage?.(phase);}catch{}};
 try{
  if(!hasOrdinaryDirectFlatLabels(edition,page)||!current?.()||!(source instanceof ArrayBuffer)||!Array.isArray(placements)||!Array.isArray(rasters)||!Array.isArray(protectedPixels)||!protectedPixels.every(box)||typeof readImage!=='function'||!host?.canvas||before===host.canvas||before.width!==host.canvas.width||before.height!==host.canvas.height||viewport?.rotation!==0)return null;
  const occupied=protectedPixels.slice(),orig=before.getContext('2d',{willReadFrequently:true}),W=before.width,H=before.height,local=claims.owners.filter(c=>c.edition===edition&&c.page===page),font='"Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
  for(const c of local){
   const labels=c.labels.filter(l=>l.mode==='flat-background');
   if(!labels.length||!current())continue;
   const matches=placements.filter(r=>r.operatorIndex===c.operatorIndex&&r.width===c.width&&r.height===c.height&&same(r.anchor,c.ownerBox));
   if(matches.length!==1||rasters.filter(r=>same(r,c.ownerBox)).length!==1){note("owner-geometry");continue;}
   const p=matches[0],raw=await readImage(p),rgba=opaqueRGBA(raw,c.width,c.height);if(!rgba||!current()){note("owner-decode");continue;}
   const key='rgba:'+c.width+'x'+c.height+':'+await hash(rgba);if(key!==c.ownerKey){note("owner-decoded-hash");continue;}
   const proof=await readAdjacentRawImageIdentity({source,page,placement:p,rawImage:raw,raster:rasters,current,expectedOpaqueFlateSHA:c.assetSHA});
   if(!proof||proof.maskSHA!==null||proof.assetSHA!==c.assetSHA||!current()){note("owner-raw-hash");continue;}
   for(const l of labels){
    const id=mapOwnedDirectLabel(c,{...proof,edition,page,ownerKey:key,ownerBox:proof.anchor},viewport,l),q=id?.pixels;
    if(!q||!q.every(Number.isInteger)||!box(q)||q[0]<0||q[1]<0||q[2]>W||q[3]>H||occupied.some(r=>overlaps(q,r))||!printedNumericInvariant(l.source,l.target).exact||!current()){note("label-geometry");continue;}
    const [x,y,r,b]=q,w=r-x,h=b-y,a=orig.getImageData(x,y,w,h),prior=host.getImageData(x,y,w,h);
    if(!same(a.data,prior.data)){note('foreign-current');continue;}
    const backdrop=ordinaryFlatLabelBackdrop(a.data,w,h);if(!backdrop){note('non-flat-current-'+l.ordinal);continue;}
    const canvas=createCanvas(w,h);made.push(canvas);const g=canvas.getContext('2d',{willReadFrequently:true}),lines=l.target.split('\n');
    let mask;const nominal=h/lines.length,step=Math.max(1,nominal/64);
    for(const size of geometryFitSizes(nominal,{preferred:8,step,coordinateExtent:Math.max(w,h)})){
      g.clearRect(0,0,w,h);g.font=size+'px '+font;g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#000';
      const metrics=lines.map(line=>g.measureText(line)),band=h/lines.length;
      if(metrics.some(m=>![m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].every(Number.isFinite)||m.width<=0||m.actualBoundingBoxLeft+m.actualBoundingBoxRight<=0||m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=0||m.actualBoundingBoxLeft>=w/2||m.actualBoundingBoxRight>=w/2||m.actualBoundingBoxAscent+m.actualBoundingBoxDescent>=band))continue;
      for(const [i,line]of lines.entries()){const m=metrics[i],base=h*(i+.5)/lines.length+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;g.fillText(line,w/2,base);}
      const candidate=g.getImageData(0,0,w,h).data;let clipped=false,count=0;const visible=Array(lines.length).fill(false);
      for(let k=3;k<candidate.length;k+=4)if(candidate[k]){count++;const xx=(k-3)/4%w,yy=Math.floor((k-3)/4/w);visible[Math.min(lines.length-1,Math.floor(yy/band))]=true;if(xx===0||xx===w-1||yy===0||yy===h-1)clipped=true;}
      if(!clipped&&count>=12&&visible.every(Boolean)){mask=candidate;break;}
    }
    if(!mask||!current()){note('target-fit-'+l.ordinal);continue;}
    const out=host.createImageData(w,h);
    for(let k=0;k<mask.length;k+=4){const alpha=mask[k+3];for(let j=0;j<3;j++)out.data[k+j]=Math.round((1-alpha/255)*(backdrop.mask[k/4]?backdrop.color[j]:prior.data[k+j]));out.data[k+3]=255;}
    const beforePixels=a.data.slice(),priorPixels=prior.data.slice(),expected=out.data.slice();let committed=false,valid=true;
    const live=()=>{try{return valid=valid&&current()===true&&same(orig.getImageData(x,y,w,h).data,beforePixels)&&same(host.getImageData(x,y,w,h).data,committed?expected:priorPixels);}catch{return valid=false;}};
    const commit=()=>{if(committed||!live())return false;host.putImageData(out,x,y);committed=true;if(!live()){host.putImageData(prior,x,y);return false;}return true;};
    const receipt=Object.freeze({ownerKey:key,operatorIndex:c.operatorIndex,ordinal:l.ordinal,source:l.source,translation:l.target,sourceBox:id.rect,box:q,commit,current:live,previewOnly:true,saveAuthority:false});
    if(live()){prepared.push(receipt);occupied.push(q);}
   }
  }
  return current()?Object.freeze(prepared):null;
 }catch{return null;}finally{for(const c of made)c.width=c.height=0;}
}

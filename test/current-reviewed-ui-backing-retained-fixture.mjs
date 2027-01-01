// Optional retained actual source-only witness. Reads only existing original
// current frame, current mounted draft and independently reviewed raw assets.
import assert from 'node:assert/strict';
import fs from 'node:fs';import {join} from 'node:path';import {createHash} from 'node:crypto';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import assets from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import pins from '../src/public-reviewed-ui-text-backing.json' with {type:'json'};
import {readFreshReviewedGraphicSource} from '../src/fresh-reviewed-graphic-source.mjs';
import {prepareOrdinaryReviewedUIVisual,currentReviewedUICellBox,reviewedOriginalUITextBackdrop} from '../src/ordinary-reviewed-ui-source-visual.mjs';
import {reviewedUISourceCellBackdrop} from '../src/ordinary-direct-flat-label-visual.mjs';
const [metadata,...dirs]=process.argv.slice(2),held=JSON.parse(fs.readFileSync(metadata)),H=x=>createHash('sha256').update(x).digest('hex'),selected=held.filter(z=>pins.cells.some(p=>p.page===z.page&&p.operatorIndex===z.owner.operatorIndex&&p.ordinal===z.i&&p.assetCropSHA===z.assetCropSHA));
const readCanvas=async bytes=>{const im=await loadImage(bytes),c=createCanvas(im.width,im.height);c.getContext('2d').drawImage(im,0,0);return c;},pages=new Map();
for(const z of selected){const a=pages.get(z.qpath)??[];a.push(z);pages.set(z.qpath,a);}
let count=0,committed=0,changed=0,exterior=0;const details=[];
for(const [path,local]of pages){
 const q=JSON.parse(fs.readFileSync(path)),s=assets.entries.find(x=>x.edition===q.edition&&x.page===q.page),p=packs.find(x=>x.rawSHA===q.edition),owners=s.objects,raster=owners.map(o=>o.box.slice()),named=owners.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named},proof=readFreshReviewedGraphicSource({doc,page:q.page,bytes:p.rawBytes,current:()=>true,overridden:()=>false});
 assert.ok(proof?.current());const beforeBytes=fs.readFileSync(q.originalFrame.path),afterBytes=fs.readFileSync(q.translatedFrame.path);assert.equal(H(beforeBytes),q.beforeSHA);assert.equal(H(afterBytes),q.afterSHA);
 const before=await readCanvas(beforeBytes),target=await readCanvas(afterBytes),host=target.getContext('2d'),prior=host.getImageData(0,0,target.width,target.height).data,raws=new Map();
 for(const o of owners){const f=dirs.map(d=>join(d,o.file)).find(fs.existsSync);assert.ok(f);const bytes=fs.readFileSync(f);assert.equal(H(bytes),o.rawAssetSHA);const c=await readCanvas(bytes),data=c.getContext('2d').getImageData(0,0,o.width,o.height).data;raws.set(o.operatorIndex,{ref:o.ref,width:o.width,height:o.height,data});c.width=c.height=0;}
 const scale=q.height/(q.geometry.viewBox[3]-q.geometry.viewBox[1]),viewport={rotation:0,convertToViewportPoint:(x,y)=>[(x-q.geometry.viewBox[0])*scale,(q.geometry.viewBox[3]-y)*scale]};
 const protect=q.rows.flatMap(r=>r.boxes);
 for(const row of q.layout.filter(r=>r.kind==='reviewed-ui-source-cell')){const [l,b,r,t]=row.box,a=viewport.convertToViewportPoint(l,t),z=viewport.convertToViewportPoint(r,b);protect.push([Math.floor(a[0]),Math.floor(a[1]),Math.ceil(z[0]),Math.ceil(z[1])]);}
 let live=true;const args={doc,page:q.page,reading:proof.section,placements:named,rasters:raster,readImage:n=>raws.get(n.operatorIndex),viewport,before,host,protectedPixels:protect,createCanvas,current:()=>live};
 const stages=[],heldRows=[],rows=await prepareOrdinaryReviewedUIVisual({...args,onHold:(ordinal,reason)=>heldRows.push([ordinal,reason]),onStage:stage=>stages.push(stage)});assert.ok(rows);
 const selectedRows=rows.filter(r=>local.some(z=>z.i===r.ordinal));
 for(const z of local){
  const pin=pins.cells.find(p=>p.page===z.page&&p.operatorIndex===z.owner.operatorIndex&&p.ordinal===z.i&&p.assetCropSHA===z.assetCropSHA),o=z.owner,raw=raws.get(o.operatorIndex).data,[l,t,r,b]=z.assetBox,rw=r-l,rh=b-t,crop=new Uint8Array(rw*rh*4);
  for(let y=t;y<b;y++)crop.set(raw.subarray((y*o.width+l)*4,(y*o.width+r)*4),(y-t)*rw*4);
  assert.equal(H(crop),pin.assetCropSHA);const box=currentReviewedUICellBox({...o,anchor:o.box},{assetBox:z.assetBox},viewport),[x,y,rr,bb]=box,w=rr-x,h=bb-y,display=before.getContext('2d').getImageData(x,y,w,h).data;
  assert.equal(reviewedUISourceCellBackdrop(display,w,h),null);const backing=reviewedOriginalUITextBackdrop({role:pin,raw:crop,rawWidth:rw,rawHeight:rh,display,width:w,height:h});
  details.push({id:z.id,page:z.page,ordinal:z.i,backing:!!backing,prepared:selectedRows.some(r=>r.ordinal===z.i),held:heldRows.find(r=>r[0]===z.i)?.[1]??null});count++;
 }
 // Foreign geometry and changed host are still independently held.
 assert.equal((await prepareOrdinaryReviewedUIVisual({...args,protectedPixels:[[0,0,target.width,target.height]]})).length,0);
 for(const r of selectedRows){assert.ok(r.current()&&r.commit()&&r.current());committed++;}
 const fin=host.getImageData(0,0,target.width,target.height).data;
 for(let i=0;i<fin.length;i+=4){if(fin.subarray(i,i+4).every((v,k)=>v===prior[i+k]))continue;const x=i/4%target.width,y=Math.floor(i/4/target.width);if(selectedRows.some(r=>r.box[0]<=x&&x<r.box[2]&&r.box[1]<=y&&y<r.box[3]))changed++;else exterior++;}
 live=false;assert.ok(selectedRows.every(r=>!r.current()));before.width=before.height=target.width=target.height=0;
}
assert.equal(exterior,0);assert.ok(committed>0);console.log(JSON.stringify({count,committed,changed,exterior,details,sourceRenders:0,models:0,saveAuthority:false}));

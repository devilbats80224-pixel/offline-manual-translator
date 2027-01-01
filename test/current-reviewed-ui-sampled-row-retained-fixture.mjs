// Optional current-source local proof on retained actual controls only.
// Existing original/source asset/current preview, no source PDF or OCR.
import assert from 'node:assert/strict';import fs from 'node:fs';import {join} from 'node:path';import {createHash} from 'node:crypto';import {createCanvas,loadImage} from '@napi-rs/canvas';
import assets from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};import packs from '../src/public-draft-result-pack.json' with {type:'json'};import pins from '../src/public-reviewed-ui-text-backing.json' with {type:'json'};
import {readFreshReviewedGraphicSource} from '../src/fresh-reviewed-graphic-source.mjs';import {prepareOrdinaryReviewedUIVisual,currentReviewedUICellBox,reviewedOriginalUITextBackdrop} from '../src/ordinary-reviewed-ui-source-visual.mjs';
const [metadata,output,...dirs]=process.argv.slice(2),all=JSON.parse(fs.readFileSync(metadata)),H=x=>createHash('sha256').update(x).digest('hex'),selected=all.filter(z=>pins.cells.some(p=>p.role==='sampled-row-source-text-only'&&p.edition===z.edition&&p.page===z.page&&p.ordinal===z.i&&p.assetCropSHA===z.assetCropSHA)),pages=new Map();
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
for(const z of selected){const a=pages.get(z.qpath)??[];a.push(z);pages.set(z.qpath,a);}
const readCanvas=async bytes=>{const im=await loadImage(bytes),c=createCanvas(im.width,im.height);c.getContext('2d').drawImage(im,0,0);return c;},details=[];let exterior=0,changed=0,committed=0,unreconstructable=0;
for(const [path,local]of pages){
 const q=JSON.parse(fs.readFileSync(path)),s=assets.entries.find(x=>x.edition===q.edition&&x.page===q.page),p=packs.find(x=>x.rawSHA===q.edition),owners=s.objects,raster=owners.map(o=>o.box.slice()),named=owners.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named},proof=readFreshReviewedGraphicSource({doc,page:q.page,bytes:p.rawBytes,current:()=>true,overridden:()=>false});
 assert.ok(proof?.current());const beforeBytes=fs.readFileSync(q.originalFrame.path),afterBytes=fs.readFileSync(q.translatedFrame.path);assert.equal(H(beforeBytes),q.beforeSHA);assert.equal(H(afterBytes),q.afterSHA);
 const before=await readCanvas(beforeBytes),target=await readCanvas(afterBytes),host=target.getContext('2d'),raws=new Map();
 for(const o of owners){const f=dirs.map(d=>join(d,o.file)).find(fs.existsSync);assert.ok(f);const bytes=fs.readFileSync(f);assert.equal(H(bytes),o.rawAssetSHA);const c=await readCanvas(bytes),data=c.getContext('2d').getImageData(0,0,o.width,o.height).data;if(H(data)!==o.rgbaSHA){details.push({page:q.page,held:'retained-nonopaque-owner-RGBA-unreconstructable',operatorIndex:o.operatorIndex});c.width=c.height=0;continue;}raws.set(o.operatorIndex,{ref:o.ref,width:o.width,height:o.height,data});c.width=c.height=0;}
 if(!owners.every(o=>raws.has(o.operatorIndex))){unreconstructable+=local.length;before.width=before.height=target.width=target.height=0;continue;}
 const scale=q.height/(q.geometry.viewBox[3]-q.geometry.viewBox[1]),viewport={rotation:0,convertToViewportPoint:(x,y)=>[(x-q.geometry.viewBox[0])*scale,(q.geometry.viewBox[3]-y)*scale]},pixel=q=>{const [l,b,r,t]=q,a=viewport.convertToViewportPoint(l,t),z=viewport.convertToViewportPoint(r,b);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(z[0]),Math.ceil(z[1])];};
 const existing=q.layout.filter(r=>r.kind==='reviewed-ui-source-cell'),protectedPixels=[...q.rows.flatMap(r=>r.boxes),...existing.filter(r=>!local.some(z=>z.i===r.sourceRowOrdinal)).map(r=>pixel(r.box))],reset=[];
 for(const z of local){const box=currentReviewedUICellBox({...z.owner,anchor:z.owner.box},{assetBox:z.assetBox},viewport),[x,y,r,b]=box,w=r-x,h=b-y,source=before.getContext('2d').getImageData(x,y,w,h),old=host.getImageData(x,y,w,h),pin=pins.cells.find(p=>p.edition===z.edition&&p.page===z.page&&p.ordinal===z.i&&p.assetCropSHA===z.assetCropSHA);
  if(protectedPixels.some(p=>overlap(p,box))||reset.some(t=>overlap(t.box,box))){details.push({page:z.page,ordinal:z.i,source:z.source,held:'controlled-protected-overlap'});continue;}
  const actual=q.layout.find(r=>r.kind==='reviewed-ui-source-cell'&&r.sourceRowOrdinal===z.i);
  if(actual){const a=pixel(actual.box);if(a.some((v,i)=>Math.abs(v-box[i])>1)){details.push({page:z.page,ordinal:z.i,source:z.source,held:'controlled-receipt-box'});continue;}host.putImageData(source,x,y);}
  reset.push({z,pin,box,source,old});
 }
 const prior=host.getImageData(0,0,target.width,target.height).data,held=[],rows=await prepareOrdinaryReviewedUIVisual({doc,page:q.page,reading:proof.section,placements:named,rasters:raster,readImage:n=>raws.get(n.operatorIndex),viewport,before,host,protectedPixels,createCanvas,current:()=>true,onHold:(ordinal,reason)=>held.push([ordinal,reason])});assert.ok(rows);
 const chosen=rows.filter(r=>reset.some(t=>r.ordinal===t.z.i));
 for(const r of chosen){assert.ok(r.current()&&r.commit()&&r.current());committed++;}
 const fin=host.getImageData(0,0,target.width,target.height).data;
 for(let i=0;i<fin.length;i+=4){if(fin.subarray(i,i+4).every((v,k)=>v===prior[i+k]))continue;const x=i/4%target.width,y=Math.floor(i/4/target.width);if(chosen.some(r=>r.box[0]<=x&&x<r.box[2]&&r.box[1]<=y&&y<r.box[3]))changed++;else exterior++;}
 const contact=createCanvas(1250,reset.length*40),cg=contact.getContext('2d');cg.fillStyle='#fff';cg.fillRect(0,0,contact.width,contact.height);cg.font='12px sans-serif';cg.imageSmoothingEnabled=false;
 for(const [i,t]of reset.entries()){const [x,y,r,b]=t.box,w=r-x,h=b-y,fresh=host.getImageData(x,y,w,h),row=chosen.find(r=>r.ordinal===t.z.i);let edge=true;
  if(row&&t.pin.topBoundary){const n=Math.ceil((t.pin.topBoundary.assetBox[3]-t.z.assetBox[1])*h/(t.z.assetBox[3]-t.z.assetBox[1]));for(let j=0;j<n*w*4;j++)if(fresh.data[j]!==t.source.data[j])edge=false;assert.ok(edge);}
  details.push({page:q.page,ordinal:t.z.i,source:t.z.source,prepared:!!row,topPreserved:edge,held:held.find(r=>r[0]===t.z.i)?.[1]??null});
  const scratch=createCanvas(w,h),sc=scratch.getContext('2d');cg.fillStyle='#111';cg.fillText(String(t.z.i)+' '+t.z.source.slice(0,21),2,i*40+13);for(const [j,image]of [t.source,t.old,fresh].entries()){sc.putImageData(image,0,0);cg.drawImage(scratch,215+j*340,i*40,w*2,h*2);}scratch.width=scratch.height=0;
 }
 fs.writeFileSync(output+'-p'+q.page+'.png',contact.toBuffer('image/png'));contact.width=contact.height=before.width=before.height=target.width=target.height=0;
}
assert.equal(exterior,0);console.log(JSON.stringify({selected:selected.length,committed,changed,exterior,unreconstructable,details,sourceRenders:0,models:0,saveAuthority:false}));

assert.equal(committed,selected.length-unreconstructable);

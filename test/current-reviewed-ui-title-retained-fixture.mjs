// Controlled local current preview title witness. Existing source and
// translated frames only; no PDF render, OCR, or model. Reset only the
// independently reviewed title cell to its exact current source pixels.
import assert from 'node:assert/strict';import fs from 'node:fs';import {join} from 'node:path';import {createHash} from 'node:crypto';import {createCanvas,loadImage} from '@napi-rs/canvas';
import assets from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readFreshReviewedGraphicSource} from '../src/fresh-reviewed-graphic-source.mjs';
import {prepareOrdinaryReviewedUIVisual,currentReviewedUICellBox} from '../src/ordinary-reviewed-ui-source-visual.mjs';
const [metadata,output,...dirs]=process.argv.slice(2),items=JSON.parse(fs.readFileSync(metadata)).filter(z=>[5,6,7,8,9,10,11,12,13].includes(z.page)),H=x=>createHash('sha256').update(x).digest('hex');
const readCanvas=async bytes=>{const im=await loadImage(bytes),c=createCanvas(im.width,im.height);c.getContext('2d').drawImage(im,0,0);return c;},details=[];
const contact=createCanvas(1100,items.length*58),cg=contact.getContext('2d');cg.fillStyle='#fff';cg.fillRect(0,0,contact.width,contact.height);cg.font='12px sans-serif';cg.imageSmoothingEnabled=false;
function darkExtent(data,w,h){let l=w,t=h,r=-1,b=-1,n=0;for(let y=0;y<h;y++){const freq=new Map();for(let x=0;x<w;x++){const k=(y*w+x)*4,c=data[k]+data[k+1]+data[k+2];freq.set(c,(freq.get(c)??0)+1);}const mode=[...freq].sort((a,b)=>b[1]-a[1])[0][0];for(let x=0;x<w;x++){const k=(y*w+x)*4,c=data[k]+data[k+1]+data[k+2];if(c>=mode)continue;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);n++;}}return {width:r>=l?r-l+1:0,height:b>=t?b-t+1:0,pixels:n};}
for(const [k,z] of items.entries()){
 const q=JSON.parse(fs.readFileSync(z.qpath)),s=assets.entries.find(x=>x.edition===q.edition&&x.page===q.page),p=packs.find(x=>x.rawSHA===q.edition),owners=s.objects,raster=owners.map(o=>o.box.slice()),named=owners.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named},proof=readFreshReviewedGraphicSource({doc,page:q.page,bytes:p.rawBytes,current:()=>true,overridden:()=>false});
 assert.ok(proof?.current());const beforeBytes=fs.readFileSync(q.originalFrame.path),afterBytes=fs.readFileSync(q.translatedFrame.path);assert.equal(H(beforeBytes),q.beforeSHA);assert.equal(H(afterBytes),q.afterSHA);
 const before=await readCanvas(beforeBytes),target=await readCanvas(afterBytes),host=target.getContext('2d'),actual=host.getImageData(0,0,target.width,target.height).data,raws=new Map();
 for(const o of owners){const f=dirs.map(d=>join(d,o.file)).find(fs.existsSync);assert.ok(f);const bytes=fs.readFileSync(f);assert.equal(H(bytes),o.rawAssetSHA);const c=await readCanvas(bytes),data=c.getContext('2d').getImageData(0,0,o.width,o.height).data;assert.equal(H(data),o.rgbaSHA);raws.set(o.operatorIndex,{ref:o.ref,width:o.width,height:o.height,data});c.width=c.height=0;}
 const scale=q.height/(q.geometry.viewBox[3]-q.geometry.viewBox[1]),viewport={rotation:0,convertToViewportPoint:(x,y)=>[(x-q.geometry.viewBox[0])*scale,(q.geometry.viewBox[3]-y)*scale]},box=currentReviewedUICellBox({...z.owner,anchor:z.owner.box},{assetBox:z.assetBox},viewport),[x,y,r,b]=box,w=r-x,h=b-y;
 const originalTitle=before.getContext('2d').getImageData(x,y,w,h),actualTitle=host.getImageData(x,y,w,h);host.putImageData(originalTitle,x,y);const prior=host.getImageData(0,0,target.width,target.height).data;
 const protectedPixels=q.rows.flatMap(r=>r.boxes);
 for(const row of q.layout.filter(r=>r.kind==='reviewed-ui-source-cell'&&r.sourceRowOrdinal!==z.i)){const [l,b,r,t]=row.box,a=viewport.convertToViewportPoint(l,t),v=viewport.convertToViewportPoint(r,b);protectedPixels.push([Math.floor(a[0]),Math.floor(a[1]),Math.ceil(v[0]),Math.ceil(v[1])]);}
 let live=true;const held=[],rows=await prepareOrdinaryReviewedUIVisual({doc,page:q.page,reading:proof.section,placements:named,rasters:raster,readImage:n=>raws.get(n.operatorIndex),viewport,before,host,protectedPixels,createCanvas,current:()=>live,onHold:(ordinal,reason)=>held.push([ordinal,reason])});assert.ok(rows);
 const row=rows.find(r=>r.ordinal===z.i);let outside=0,changed=0;
 if(row){assert.ok(row.current()&&row.commit()&&row.current());const fin=host.getImageData(0,0,target.width,target.height).data;for(let i=0;i<fin.length;i+=4){if(fin.subarray(i,i+4).every((v,k)=>v===prior[i+k]))continue;const px=i/4%target.width,py=Math.floor(i/4/target.width);if(px<x||px>=r||py<y||py>=b)outside++;else changed++;}assert.equal(outside,0);assert.ok(changed);}
 const fresh=host.getImageData(x,y,w,h);let scratch=createCanvas(w,h),sc=scratch.getContext('2d');cg.fillStyle='#111';cg.fillText(String(q.page),3,k*58+13);
 for(const [index,im]of [originalTitle,actualTitle,fresh].entries()){sc.putImageData(im,0,0);cg.drawImage(scratch,40+index*350,k*58,w*1.35,h*1.35);}
 const actualExtent=darkExtent(actualTitle.data,w,h),controlledExtent=darkExtent(fresh.data,w,h);
 details.push({page:q.page,ordinal:z.i,box,prepared:!!row,held:held.find(r=>r[0]===z.i)?.[1]??null,actualExtent,controlledExtent,changed,outside});
 live=false;if(row)assert.equal(row.current(),false);scratch.width=scratch.height=before.width=before.height=target.width=target.height=0;
}
fs.writeFileSync(output,contact.toBuffer('image/png'));console.log(JSON.stringify({details,sourceRenders:0,models:0,saveAuthority:false}));

// Optional exact retained current-source integration witness, no PDF parse,
// OCR, whole-page render, old translated archive, or emitted bitmap.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import a3 from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readFreshReviewedGraphicSource} from '../src/fresh-reviewed-graphic-source.mjs';
import {prepareOrdinaryReviewedUIVisual} from '../src/ordinary-reviewed-ui-source-visual.mjs';
const [file,...dirs]=process.argv.slice(2),q=JSON.parse(fs.readFileSync(file)),H=x=>createHash('sha256').update(x).digest('hex');
assert.equal(q.sourceId,'asml-cornell-job-programming');assert.equal(q.page,4);assert.equal(q.beforeSHA,'0948b3eaccb9f99971433440fe286c6419d98f7eea74616c2a96d06ad9c56117');assert.equal(q.afterSHA,'e50875167a67b84a3faf84cc25b6bda97bc2c265765e507dd6ebb32b233eafc5');
const s=a3.entries.find(s=>s.edition===q.edition&&s.page===q.page),p=packs.find(p=>p.rawSHA===s.edition),owners=s.objects,raster=owners.map(x=>x.box.slice()),named=owners.map(x=>({operatorIndex:x.operatorIndex,width:x.width,height:x.height,anchor:x.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named},f=readFreshReviewedGraphicSource({doc,page:q.page,bytes:p.rawBytes,current:()=>true,overridden:()=>false});assert.ok(f?.current());
const readCanvas=async bytes=>{const im=await loadImage(bytes),c=createCanvas(im.width,im.height);c.getContext('2d').drawImage(im,0,0);return c;},beforeBytes=fs.readFileSync(q.originalFrame.path),afterBytes=fs.readFileSync(q.translatedFrame.path);
assert.equal(H(beforeBytes),q.beforeSHA);assert.equal(H(afterBytes),q.afterSHA);
const before=await readCanvas(beforeBytes),target=await readCanvas(afterBytes),host=target.getContext('2d'),prior=host.getImageData(0,0,target.width,target.height).data,assets=new Map();
for(const v of owners){const path=dirs.map(d=>join(d,v.file)).find(fs.existsSync);assert.ok(path);const bytes=fs.readFileSync(path);assert.equal(H(bytes),v.rawAssetSHA);const c=await readCanvas(bytes),data=c.getContext('2d').getImageData(0,0,v.width,v.height).data;assert.equal(H(data),v.rgbaSHA);assets.set(v.operatorIndex,{ref:v.ref,width:v.width,height:v.height,data});c.width=c.height=0;}
const scale=q.height/(q.geometry.viewBox[3]-q.geometry.viewBox[1]),viewport={rotation:0,convertToViewportPoint:(x,y)=>[(x-q.geometry.viewBox[0])*scale,(q.geometry.viewBox[3]-y)*scale]};
let live=true;
const args={doc,page:q.page,reading:f.section,placements:named,rasters:raster,readImage:p=>assets.get(p.operatorIndex),viewport,before,host,protectedPixels:q.rows.flatMap(r=>r.boxes),createCanvas,current:()=>live};
const held=[];const r=await prepareOrdinaryReviewedUIVisual({...args,onHold:(ordinal,reason)=>held.push({ordinal,reason})});assert.ok(r?.length);assert.equal(r.length,45);
assert.equal((await prepareOrdinaryReviewedUIVisual({...args,readImage:p=>({...assets.get(p.operatorIndex),ref:'9R'})})).length,0);
assert.equal((await prepareOrdinaryReviewedUIVisual({...args,protectedPixels:[[0,0,target.width,target.height]]})).length,0);
let done=0;for(const v of r){assert.equal(v.saveAuthority,false);assert.ok(v.current()&&v.commit()&&v.current());done++;}
const fin=host.getImageData(0,0,target.width,target.height).data,changed=r.map(()=>0);let outside=0;
for(let i=0;i<fin.length;i+=4){if(fin.subarray(i,i+4).every((v,k)=>v===prior[i+k]))continue;const x=i/4%target.width,y=Math.floor(i/4/target.width),j=r.findIndex(z=>z.box[0]<=x&&x<z.box[2]&&z.box[1]<=y&&y<z.box[3]);if(j<0)outside++;else changed[j]++;}
assert.equal(outside,0);assert.ok(changed.every(n=>n>0));assert.equal(H(host.getImageData(0,0,target.width,target.height).data),H(fin));live=false;assert.ok(r.every(v=>!v.current()));
console.log(JSON.stringify({source:q.beforeSHA,host:q.afterSHA,done,held,rows:s.sourceReviewEvidence.sourceGraphicRows.length,changed:changed.reduce((a,b)=>a+b,0),outside,sourceRenders:0,models:0,saveAuthority:false}));
before.width=before.height=target.width=target.height=0;

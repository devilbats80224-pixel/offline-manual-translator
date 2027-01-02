import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';import {readFile} from 'node:fs/promises';import {fileURLToPath} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';import {createCanvas} from '@napi-rs/canvas';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';import {pdfWrapAtoms,fitPdfRows} from '../src/layout-report.mjs';
import {reviewedGenericNativeTileBounds} from '../src/native-generic-target-tile.mjs';import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
export async function verifyFo11MeasuredFitActual(source){
const sha=H(source),pack=packs.find(p=>p.rawSHA===sha),r=readEarlyBundledDraft({sha,bytes:source.length,recipe:pack.recipe});
const open=(data,extra={})=>getDocument({data,useSystemFonts:true,isEvalSupported:false,fontExtraProperties:true,stopAtErrors:true,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});
const task=open(source.slice());try{const pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS});
assert.equal(sha,'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39');
const i=14,u=section.units[i],b=u.boxes[0],owner=nativeItemOwnershipForPage(section).rows[i],target=r.body[0].result[i],scale=2.5,geom=reviewedGenericNativeTileBounds(b),measure=createCanvas(1,1).getContext('2d'),font=size=>size*scale+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif',measureFor=(_b,size)=>{measure.font=font(size);return text=>measure.measureText(text).width;};
assert.equal(u.orig,r.body[0].lines[i]);assert.equal(u.orig,'1 ea.');assert.equal(target,'1 個（ea.）');
const old=fitPdfRows({boxes:[b],glyphs:pdfWrapAtoms(target),scale,measureFor,preferredOnly:true}),fit=fitPdfRows({boxes:[b],glyphs:pdfWrapAtoms(target),scale,measureFor});assert.equal(old,null);assert.ok(fit&&fit.draw[0].s===target);
const vp=pg.getViewport({scale}),list=await pg.getOperatorList(),show=list.fnArray.flatMap((fn,index)=>fn===OPS.showText&&list.argsArray[index][0].map(x=>x?.unicode??'').join('').trim()===u.orig?[index]:[]);assert.deepEqual(show,[1051,1085]);const selected=show[0];
console.log({sha,page:1,row:i,source:u.orig,target,owner:owner.sourceSHA,geometry:owner.geometrySHA,ratio:fit.ratio,point:fit.draw[0].size,selected});
const w=Math.ceil(vp.width),h=Math.ceil(vp.height),render=async filter=>{const c=createCanvas(w,h);await pg.render({canvas:c,viewport:vp,background:'white',...(filter?{operationsFilter:filter}:{})}).promise;return c;};
const before=await render(),clean=await render((n,actual)=>{if(n===selected){assert.equal(actual.fnArray[n],OPS.showText);assert.equal(actual.argsArray[n][0].map(x=>x?.unicode??"").join("").trim(),u.orig);}return n!==selected;});
const [L,T]=vp.convertToViewportPoint(geom.bounds[0],geom.bounds[3]),[R,B]=vp.convertToViewportPoint(geom.bounds[2],geom.bounds[1]),x=Math.floor(L),y=Math.floor(T),W=Math.ceil(R)-x,Hh=Math.ceil(B)-y;
const oldPix=before.getContext('2d').getImageData(0,0,w,h).data,cleanPix=clean.getContext('2d').getImageData(0,0,w,h).data;
let removed=0,foreignRemoval=0; for(let j=0;j<h;j++)for(let k=0;k<w;k++){let s=(j*w+k)*4;if(oldPix.slice(s,s+4).some((v,a)=>v!==cleanPix[s+a])){if(k>=x&&k<x+W&&j>=y&&j<y+Hh)removed++;else foreignRemoval++;}}assert.ok(removed>0);assert.equal(foreignRemoval,0);
const g=clean.getContext('2d');g.font=font(fit.draw[0].size);g.fillStyle='#000';g.textBaseline='alphabetic';const [x0,y0]=vp.convertToViewportPoint(b.x,b.y),m=g.measureText(target);assert.ok(x0-m.actualBoundingBoxLeft>=x&&x0+m.actualBoundingBoxRight<=x+W&&y0-m.actualBoundingBoxAscent>=y&&y0+m.actualBoundingBoxDescent<=y+Hh);g.fillText(target,x0,y0);
const after=g.getImageData(0,0,w,h).data;let ink=0,foreign=0;for(let j=0;j<h;j++)for(let k=0;k<w;k++){let s=(j*w+k)*4;if(after.slice(s,s+4).some((v,a)=>v!==cleanPix[s+a])){if(k>=x&&k<x+W&&j>=y&&j<y+Hh)ink++;else foreign++;}}assert.ok(ink>0);assert.equal(foreign,0);console.log({removed,foreignRemoval,ink,foreign,targetSHA:H(target),beforeSHA:H(oldPix),afterSHA:H(after),physicalProofOnly:true});
}finally{await task.destroy();}
}

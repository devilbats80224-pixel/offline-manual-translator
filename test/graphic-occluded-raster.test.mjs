import test from 'node:test';import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';import {createCanvas} from '@napi-rs/canvas';
import {namedUprightRasterPlacements} from '../src/pdf-image-bounds.mjs';import {proveInvisibleEarlierRasterWindow} from '../src/graphic-occluded-raster.mjs';
test('actual overlapping raster windows: occluded lower image has no visible contribution, genuine visible lower pixels and stale/reversed source fail',async()=>{
 const d=await PDFDocument.create(),p=d.addPage([160,110]),png=color=>{let c=createCanvas(30,30),g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,30,30);return c.toBuffer('image/png')},lower=await d.embedPng(png('#ff0000')),upper=await d.embedPng(png('#ffffff'));
 p.drawImage(lower,{x:10,y:20,width:100,height:65});p.drawImage(upper,{x:70,y:30,width:70,height:55});const t=getDocument({data:new Uint8Array(await d.save()),verbosity:VerbosityLevel.ERRORS});
 try{const pdf=await t.promise,page=await pdf.getPage(1),list=await page.getOperatorList(),[a,b]=namedUprightRasterPlacements(list,OPS);const planes=[];for(const scale of [2.7,1.5]){let view=page.getViewport({scale}),canvas=createCanvas(Math.ceil(view.width),Math.ceil(view.height));await page.render({canvas,viewport:view,background:'white'}).promise;planes.push({view,canvas});}
 let current=true;const req={page,list,ops:OPS,figure:b.anchor,foreign:a.anchor,rect:[75,40,95,65],planes,current:()=>current,createCanvas};
 assert.equal(await proveInvisibleEarlierRasterWindow(req),true);assert.equal(await proveInvisibleEarlierRasterWindow({...req,rect:[65,40,95,65]}),false);assert.equal(await proveInvisibleEarlierRasterWindow({...req,figure:a.anchor,foreign:b.anchor}),false);
 current=false;assert.equal(await proveInvisibleEarlierRasterWindow(req),false);current=true;planes[1].canvas.getContext('2d').fillRect(115,69,10,10);assert.equal(await proveInvisibleEarlierRasterWindow(req),false);
 }finally{await t.destroy();}
});

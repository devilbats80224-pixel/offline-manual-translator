import test from 'node:test';import assert from 'node:assert/strict';import {createCanvas} from '@napi-rs/canvas';
import {refineGraphicPaperEdge,narrowGraphicHorizontalMargin} from '../src/graphic-edge-owner.mjs';import {graphicDraftInwardHostFrame} from '../src/graphic-draft-preview.mjs';
const v=scale=>({scale,rotation:0,convertToViewportPoint:(x,y)=>[x*scale,(80-y)*scale],convertToPdfPoint:(x,y)=>[x/scale,80-y/scale]});
const make=scale=>{const view=v(scale),canvas=createCanvas(Math.ceil(100*scale),Math.ceil(80*scale)),c=canvas.getContext('2d');c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle='#303030';for(let i=0;i<4;i++)c.fillRect((13+i*6)*scale,(80-22)*scale,2*scale,8*scale);return{view,canvas};};
test('tight OCR source at bitmap edge: only pale border may remain outside after exact source-plane refinement; actual dark or stale pixels fail',()=>{
 const planes=[make(2.7),make(1.5)],view=planes[1].view,frame=[10.2,10.2,50,25],source=[10.2,12,48,23],words=[source.slice()];let current=true;
 assert.equal(graphicDraftInwardHostFrame(frame,source,view),null);const req={frame,source,words,view,planes,current:()=>current};const p=refineGraphicPaperEdge(req);assert.ok(p?.current());assert.ok(p.box[0]>source[0]);assert.ok(graphicDraftInwardHostFrame(frame,p.box,view));assert.equal(p.paintAuthority,false);const seal=p.sealHost();assert.ok(seal());assert.equal(p.sealHost(),null);
 // This lower source pixel is now visibly ink, so it may not be dropped.
 planes[1].canvas.getContext('2d').fillRect(15,87,1,2);assert.equal(seal(),false);assert.equal(refineGraphicPaperEdge(req),null);current=false;assert.equal(refineGraphicPaperEdge(req),null);
 assert.ok(narrowGraphicHorizontalMargin([5,10,60,25],source,view)[0]>=5);
});

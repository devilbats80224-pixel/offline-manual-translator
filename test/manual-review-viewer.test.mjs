import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {createHash} from 'node:crypto';
import * as viewer from '../scripts/manual-review-viewer.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const png=createCanvas(30,40).toBuffer('image/png');
const geometry=hash('geometry');
const specimen=()=>({schema:1,captures:[{id:'source',page:2,sourceSha:hash('source'),geometry,frame:[30,40],surface:'original',fileSha:hash(png)}],
 cases:[{id:'case-a',page:2,flags:[
 {id:'focus',state:'needs-review',stage:'layout',reason:'in-place-mismatch',roi:[.1,.2,.2,.4],references:['source'],note:'<img src=x onerror=alert(1)>'},
 {id:'normal',state:'not-flagged',stage:'extract',references:['source']},
 ]}]});
test('static local viewer only shows explicit exceptions and gives stable case/page ROI links',async()=>{
 const {html,counts}=await viewer.makeReviewViewer(specimen(),async()=>png);
 assert.equal(counts.flags,1);
 assert.match(html,/href="#case-a-p2-focus"/u);assert.match(html,/id="case-a-p2-focus"/u);
 assert.match(html,/left:10%;top:20%;width:20%;height:40%/u);
 assert.match(html,/data:image\/png;base64,/u);assert.match(html,/connect-src 'none'/u);
 assert.doesNotMatch(html,/id="case-a-p2-normal"|<img src=x /u);
 assert.match(html,/&lt;img src=x/u);
});
test('mismatched bytes, page geometry and out-of-frame positions do not display as comparable evidence',async()=>{
 const a=specimen();a.captures[0].fileSha=hash('different');
 await assert.rejects(viewer.makeReviewViewer(a,async()=>png),/capture-bytes/u);
 const b=specimen();b.captures[0].page=3;
 await assert.rejects(viewer.makeReviewViewer(b,async()=>png),/capture-binding/u);
 const c=specimen();c.cases[0].flags[0].roi=[.9,.1,.2,.3];
 await assert.rejects(viewer.makeReviewViewer(c,async()=>png),/invalid-roi/u);
});

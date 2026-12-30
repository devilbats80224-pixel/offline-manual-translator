import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createCanvas} from '@napi-rs/canvas';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {prepareRotatedOrdinarySourcePlan,prepareRotatedOrdinaryVisualPreview} from '../src/ordinary-rotated-preview-source.mjs';
import {projectRetainedDraftAlignmentPage} from '../src/retained-reading-alignment.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const p=packs.find(x=>x.id==='foamtec-04'),bytes=await readFile(process.argv[2]);assert.equal(createHash('sha256').update(bytes).digest('hex'),p.rawSHA);
const t=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS});
try{
 const pdf=await t.promise,page=await pdf.getPage(1),raw=await page.getTextContent(),viewport=page.getViewport({scale:1}),list=await page.getOperatorList(),{section}=await extractNativePdfPageText({pg:page,raw,view:viewport,p:1,OPS});
 const body=[projectRetainedDraftAlignmentPage({edition:p.rawSHA,page:1,row:p.body[0]})];section.units.forEach((u,i)=>u.tr=body[0].result[i]);const doc={fileDigest:p.rawSHA,sections:[section]},args={doc,section,body,page,raw,list,OPS,viewport,current:()=>true};
 const plan=prepareRotatedOrdinarySourcePlan(args);assert.ok(plan?.current());assert.deepEqual(plan.selected.map(r=>r.ordinals),[[0,1,2,3],[4,5,6,7,8,9,10],[11]]);assert.equal(plan.held.length,0);
 assert.equal(prepareRotatedOrdinarySourcePlan({...args,viewport:page.getViewport({scale:1,rotation:0})}),null);
 const stale=prepareRotatedOrdinarySourcePlan(args);const target=section.units[11].tr;section.units[11].tr='其他';assert.equal(stale.current(),false);section.units[11].tr=target;assert.equal(stale.current(),false);
 const before=createCanvas(viewport.width,viewport.height),host=createCanvas(before.width,before.height).getContext('2d');
 await page.render({canvas:before,viewport,background:'white'}).promise;host.drawImage(before,0,0);const original=host.getImageData(0,0,before.width,before.height).data;
 const result=await prepareRotatedOrdinaryVisualPreview({plan,page,list,OPS,viewport,before,host,createCanvas,annotations:await page.getAnnotations()});
 assert.ok(result?.current());assert.equal(result.saveAuthority,false);assert.equal(result.cleanRenders,1);assert.ok(result.placements.some(r=>r.ordinal===0));assert.ok(result.placements.some(r=>r.ordinal===11));assert.ok(result.commit());assert.equal(result.commit(),false);assert.ok(result.current());
 const output=host.getImageData(0,0,before.width,before.height).data,contains=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3];let delta=0;
 for(let k=0;k<output.length;k+=4){if(output.subarray(k,k+4).every((v,i)=>v===original[k+i]))continue;delta++;const x=k/4%before.width,y=Math.floor(k/4/before.width);assert.ok(!plan.protectedPixels.some(q=>contains(q,x,y)));assert.ok(result.placements.some(r=>[...plan.selected.find(q=>q.ordinals[0]===r.ordinal).supports,...r.boxes].some(q=>contains(q,x,y))||r.sourceFringePixels.includes(k/4)));}
 assert.ok(delta>1000);console.log(JSON.stringify({rotation:page.rotate,placements:result.placements.map(r=>({ordinals:r.ordinals,sourcePixels:r.sourcePixels,targetPixels:r.targetPixels})),held:result.held,exteriorProtectedDelta:0,sourceRenders:1,cleanRenders:1,delta}));
}finally{await t.destroy();}

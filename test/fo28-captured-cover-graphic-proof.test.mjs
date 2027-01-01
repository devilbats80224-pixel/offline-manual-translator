import test from'node:test';import assert from'node:assert/strict';import{createHash}from'node:crypto';
import packs from '../src/public-draft-result-pack.json'with{type:'json'};import sources from '../src/current-reviewed-cover-graphic-source.json'with{type:'json'};
import{readRetainedSearchablePage}from'../src/retained-searchable-archive.mjs';import{readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}from'../src/reviewed-results-pack.mjs';
import{pngPixels,rgbaDiff}from'./oxs-current-archive-proof.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),pack=packs.find(x=>x.id==='foamtec-28'),source=sources.entries.find(x=>x.edition===pack.rawSHA&&x.page===1);
const crop=(a,w,b)=>{const[l,t,r,bt]=b,out=new Uint8Array((r-l)*(bt-t)*4);for(let y=t;y<bt;y++)out.set(a.slice((y*w+l)*4,(y*w+r)*4),(y-t)*(r-l)*4);return out;};
test('Fo28 actual already-captured product and wordmark labels have exact readable ink while every source photo stays unchanged',async()=>{
 const q=readRetainedSearchablePage(pack,1);assert(q?.record.capturedGraphicReview);const proof=q.record.capturedGraphicReview;assert.equal(proof.sourceProofSHA,'72dab1884e18806bcc7d2b71080c07256a667350f449525c391bda026555a3b7');assert.equal(H(JSON.stringify(source)),proof.sourceProofSHA);assert.equal(q.record.actualCaptureSHA,'edd24b389e498ef4279e1684d9e43716563cb1195fcb4ac02ef861de70fbdffa');assert.equal(q.rows.length,25);assert.deepEqual(q.record.graphics.map(r=>[r.source,r.target]),source.expectedLabels);
 const prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe}),body=prior.body[0],image=prior.images[0],f=await readBundledCompletedVisualFrame(prior,1,{body,image,geometry:pack.nativeSkeleton[0].view,current:()=>true});
 assert(f?.current());assert.equal(f.beforeSHA,'750d27ceb80c060e00e5ffc4de52244b583c09cb25bbfe8557eeee26cc63214d');assert.equal(f.afterSHA,'c0f1641392ee42c4ef28c9fe1b49e767d6110bea0a972f0b24e934c29ffd21fb');assert.equal(H(f.before),f.beforeSHA);assert.equal(H(f.after),f.afterSHA);
 const installed=readVerifiedInstalledVisualArchive(f,{page:1,body,image});assert(installed?.current());assert.equal(installed.bodyMembers.length,25);assert.equal(f.graphicRows.length,6);assert.equal(installed.graphicRows,6);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
 const a=await pngPixels(f.before,f.width,f.height),b=await pngPixels(f.after,f.width,f.height);
 for(const o of proof.photoWitness){assert.equal(rgbaDiff(a,b,f.width,o.region),0);assert.equal(H(crop(a,f.width,o.region)),o.sourceCropRGBASHA);assert.equal(H(crop(b,f.width,o.region)),o.afterCropRGBASHA);}
 for(const r of proof.regions){const c=crop(a,f.width,r.region);assert(c.every(x=>x===255));assert.equal(H(c),r.sourceCropRGBASHA);const g=q.record.graphics.filter(x=>JSON.stringify(x.region)===JSON.stringify(r.region));assert.equal(g.length,3);assert.equal(rgbaDiff(a,b,f.width,r.region),g.reduce((s,x)=>s+x.changedInkPixels[0],0));}
 for(const [i,g]of q.record.graphics.entries()){assert.deepEqual(f.graphicRows[i].boxes,g.boxes);assert.equal(rgbaDiff(a,b,f.width,g.boxes[0]),g.changedInkPixels[0]);assert.equal(H(crop(b,f.width,g.boxes[0])),g.afterCropRGBASHA[0]);}
 assert.equal(readVerifiedInstalledVisualArchive(f,{page:1,body:structuredClone(body),image}),null);
 f.after[0]^=1;assert.equal(f.current(),false);assert.equal(installed.current(),false);
});

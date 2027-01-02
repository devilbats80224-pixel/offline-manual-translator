import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import covers from '../src/current-reviewed-cover-graphic-source.json' with {type:'json'};
import photos from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync(new URL('../src/public-embedded-image-draft-catalog.json',import.meta.url),'utf8'));
const recovered=JSON.parse(readFileSync(new URL('../src/recovered-reviewed-preview-data.mjs',import.meta.url),'utf8').split('export default ')[1].trim().replace(/;$/u,''));
const omitted={...catalog,pages:[],assets:[],legacyWordmarkFullSourceReviews:[]};
const hook=registerHooks({load(url,context,next){if(url.endsWith('/public-embedded-image-draft-catalog.json'))return {format:'json',source:JSON.stringify(omitted),shortCircuit:true};if(url.endsWith('/recovered-reviewed-preview-data.mjs'))return {format:'module',source:'export default Object.freeze([]);',shortCircuit:true};return next(url,context);}});
const {readFreshReviewedGraphicSource}=await import('../src/fresh-reviewed-graphic-source.mjs');hook.deregister();
function fresh(e){const p=packs.find(r=>r.rawSHA===e.edition),objects=e.owners??e.objects,sections=structuredClone(p.nativeSkeleton),raster=objects.map(o=>o.box.slice()),named=objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),inventory={...e.inventory};let valid=true;
 const doc={fileDigest:e.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory};
 return {req:{doc,page:e.page,bytes:e.sourceBytes,current:()=>valid,overridden:()=>false},named,raster,inventory,stop:()=>valid=false};}
test('all four independently observed exact cover original roles resolve in clean-derived package without the historical image catalogue',()=>{
 for(const e of covers.entries){
  const historical=catalog.pages.find(x=>x.edition===e.edition&&x.page===e.page);
  assert.ok(historical);assert.equal(historical.sourceOwners.length+(historical.additionalWordmarkSource?1:0),e.owners.length);
  for(const o of e.owners){const key='rgba:'+o.width+'x'+o.height+':'+o.rgbaSHA,match=x=>x?.operatorIndex===o.operatorIndex&&x.key===key&&JSON.stringify(x.box)===JSON.stringify(o.box);assert.ok(historical.sourceOwners.some(match)||match(historical.additionalWordmarkSource));}
  const f=fresh(e),q=readFreshReviewedGraphicSource(f.req);assert.ok(q?.current(),e.id);assert.deepEqual(q.section.lines.map((s,i)=>[s,q.section.result[i]]),e.expectedLabels);assert.equal(q.paintAuthority,false);assert.equal(q.saveAuthority,false);assert.equal(readFreshReviewedGraphicSource({...f.req,bytes:e.sourceBytes+1}),null);assert.equal(readFreshReviewedGraphicSource({...f.req,overridden:()=>true}),null);f.named[0].operatorIndex++;assert.equal(q.current(),false);assert.equal(readFreshReviewedGraphicSource(f.req),null);}
});
test('Fo31 page4 exact camera closure uses only verified original photo/no independent reading when old source archive omitted',()=>{
 const e=photos.entries.find(x=>x.id==='foamtec-31'&&x.page===4),r=recovered.find(x=>x.edition===e.edition&&x.page===e.page);assert.equal(r.cameraLiteralClosure.cameraLiteralOriginal.length,0);assert.equal(r.cameraLiteralClosure.photos[0].sourceCropRGBASHA,r.cameraLiteralClosure.photos[0].afterCropRGBASHA);
 const f=fresh(e),q=readFreshReviewedGraphicSource(f.req);assert.ok(q?.current());assert.equal(q.section.imageReview.labels,0);assert.equal(q.section.imageReview.images,1);assert.equal(q.paintAuthority,false);assert.equal(q.saveAuthority,false);f.named[0].operatorIndex++;assert.equal(q.current(),false);assert.equal(readFreshReviewedGraphicSource(f.req),null);
});

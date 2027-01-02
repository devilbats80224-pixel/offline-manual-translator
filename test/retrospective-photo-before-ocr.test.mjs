import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import next from '../src/retrospective-photo-reading-next.json' with {type:'json'};
import f1 from '../src/retrospective-photo-reading-fo25-33.json' with {type:'json'};
import f2 from '../src/retrospective-photo-reading-fo28-remaining.json' with {type:'json'};
import f4 from '../src/retrospective-photo-reading-tel-lithius.json' with {type:'json'};
import f5 from '../src/retrospective-photo-reading-fo21.json' with {type:'json'};
import {readCurrentRetrospectivePhotoSource,hasCurrentRetrospectivePhotoSourcePage} from '../src/retrospective-photo-reading.mjs';
import {currentRetrospectivePhotoExpectedReading} from './clean-derived-current-source-proof.mjs';
import {readFreshReviewedGraphicSource,hasFreshReviewedGraphicSourcePage,readFreshReviewedGraphicSourceCoverage} from '../src/fresh-reviewed-graphic-source.mjs';
const e=next.entries.find(r=>r.id==='foamtec-33'&&r.page===2),p=packs.find(r=>r.rawSHA===e.edition);
function source(e0=e){
 const e=e0,p=packs.find(r=>r.rawSHA===e.edition),sections=structuredClone(p.nativeSkeleton),inventory={annotation:false,annotationUnknown:false,unboundRaster:false,rasterCount:e.objects.length,needsQuickScan:true};
 const raster=e.objects.map(o=>o.box.slice()),named=e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()}));
 const doc={fileDigest:e.edition,sections,graphicInventoryAt:page=>page===e.page?inventory:null,rasterAt:page=>page===e.page?raster:null,namedRasterOwnersAt:page=>page===e.page?named:null};
 return {doc,inventory,raster,named};
}
test('actual retained Fo33 p2 seven independently reviewed original photo owners should resolve before OCR, not 22 unknown readings',()=>{
 assert.equal(hasFreshReviewedGraphicSourcePage(e.edition,e.page),true);
 const f=source(),revision=['current'],proof=readFreshReviewedGraphicSource({doc:f.doc,page:e.page,bytes:e.sourceBytes,revision,current:()=>true,overridden:()=>false});assert.ok(proof?.current());
 assert.deepEqual(proof.section.lines,['本頁無可確認的圖中文字。']);assert.deepEqual(proof.section.result,['已核對原照片可辨內容，保留原圖。']);assert.equal(proof.section.imageReview.images,7);assert.equal(proof.section.imageReview.labels,0);assert.equal(proof.section.imageReview.graphicSourceUnknown,0);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);assert.ok(readFreshReviewedGraphicSourceCoverage(proof.section,{doc:f.doc,page:e.page,revision})?.current());
});

test('retrospective source closure rejects foreign edition, changed owner/inventory/source and revokes current receipt',()=>{
 const f=source(),get=()=>readCurrentRetrospectivePhotoSource(f.doc,e.page,e.sourceBytes,f.inventory),proof=get();assert.ok(proof?.current());
 assert.deepEqual(proof.retrospectiveBodySemanticHold,[10,18]);assert.equal(proof.semanticApproved,false);assert.equal(proof.automaticStore,false);
 assert.equal(readCurrentRetrospectivePhotoSource({...f.doc,fileDigest:'0'.repeat(64)},e.page,e.sourceBytes,f.inventory),null);
 assert.equal(readCurrentRetrospectivePhotoSource(f.doc,e.page,e.sourceBytes+1,f.inventory),null);
 assert.equal(readCurrentRetrospectivePhotoSource(f.doc,e.page+1,e.sourceBytes,f.inventory),null);
 assert.equal(readCurrentRetrospectivePhotoSource(f.doc,e.page,e.sourceBytes,{...f.inventory}),null);
 f.named[0].operatorIndex++;assert.equal(get(),null);assert.equal(proof.current(),false);f.named[0].operatorIndex--;assert.equal(proof.current(),false);
 const next=source(),p2=readCurrentRetrospectivePhotoSource(next.doc,e.page,e.sourceBytes,next.inventory);assert.ok(p2?.current());next.inventory.annotationUnknown=true;assert.equal(p2.current(),false);
 const three=source(),p3=readCurrentRetrospectivePhotoSource(three.doc,e.page,e.sourceBytes,three.inventory);three.doc.sections[e.page-1].units[0].orig='changed source';assert.equal(p3.current(),false);
});

test('all eligible exact retrospective records are source-bound, printed-control and logo special roles stay separate',()=>{
 const entries=[f1,f2,next,f4,f5].flatMap(x=>x.entries),excluded=[];
 let records=0,newPreOCR=0;
 for(const x of entries){const f=source(x),proof=readCurrentRetrospectivePhotoSource(f.doc,x.page,x.sourceBytes,f.inventory);
  if(!proof){excluded.push([x.id,x.page]);continue;}
  records++;assert.ok(proof.current());assert.equal(proof.reviewedCount,x.objects.length);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
  if(hasCurrentRetrospectivePhotoSourcePage(x.edition,x.page))newPreOCR++;
 }
 assert.equal(records,29);assert.equal(newPreOCR,23);
 assert.deepEqual(excluded,[['foamtec-25',6],['yale-kla-p7',1],['tel-lithius-pm',8],['tel-lithius-pm',9]]);
});

test('official clean fixture changes only independently proved no-text source status, actual labels and wrong proof remain strict',()=>{
 const f=source(),proof=readCurrentRetrospectivePhotoSource(f.doc,e.page,e.sourceBytes,f.inventory);
 const image={lines:['本頁無可確認的圖中文字。'],result:['已沿用既有辨識，未確認的圖形來源保留原圖。'],unresolved:[false],imageReview:{images:7,labels:0,graphicSourceUnknown:1}};
 const expected=currentRetrospectivePhotoExpectedReading(image,proof);assert.deepEqual(expected.result,['已核對原照片可辨內容，保留原圖。']);assert.equal(expected.imageReview.graphicSourceUnknown,0);
 const label={...image,lines:['Chamber'],result:['腔室'],imageReview:{...image.imageReview,labels:1}};assert.equal(currentRetrospectivePhotoExpectedReading(label,proof),label);
 const wrong={...image,imageReview:{...image.imageReview,images:8}};assert.equal(currentRetrospectivePhotoExpectedReading(wrong,proof),wrong);
 f.raster[0][0]+=1;assert.equal(currentRetrospectivePhotoExpectedReading(image,proof),image);
});

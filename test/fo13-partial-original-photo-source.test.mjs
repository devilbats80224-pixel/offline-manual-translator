import test from 'node:test';
import assert from 'node:assert/strict';
import {readBundledEmbeddedImageDraftPage} from '../src/public-embedded-image-draft-reading.mjs';
import original from '../src/fo13-partial-original-photo-source.json' with {type:'json'};
import catalogue from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
test('Fo13 actual retained seven immutable original owner occurrences reuse only independently inspected source, preserving both unreadable warning photos',()=>{
 const p=catalogue.pages.find(q=>q.edition===original.edition&&q.page===5);
 const raster=p.sourceOwners.map(o=>o.box.slice()),sections=Array.from({length:6},(_,i)=>({p:i+1,view:{rotation:0}}));
 const doc={fileDigest:p.edition,sections,rasterAt:()=>raster};
 let current=true;const req={doc,page:5,bytes:862581,current:()=>current},r=readBundledEmbeddedImageDraftPage(req);
 assert.ok(r?.current());assert.equal(r.partialOriginalSource.sourceComplete,false);
 assert.deepEqual(r.partialOriginalSource.owners.filter(o=>o.role==='original-warning-text-unreadable-preserve').map(o=>o.operatorIndex),[756,795]);
 assert.deepEqual(r.partialOriginalSource.owners.filter(o=>o.role==='no-independent-readable-text-preserve').map(o=>o.operatorIndex),[781,836,959,1066,1080]);
 assert.equal(r.section.imageReview.graphicSourceUnknown,1);assert.equal(r.section.imageReview.labels,0);assert.equal(r.section.review,true);
 assert.match(r.section.result[0],/2 張.*無法辨讀/);assert.equal(r.paintAuthority,false);assert.equal(r.automaticStore,false);assert.equal(r.partialOriginalSource.saveAuthority,false);
 assert.equal(readBundledEmbeddedImageDraftPage({...req,doc:{...doc,rasterAt:()=>[...raster,raster[0]]}}),null);
 assert.equal(readBundledEmbeddedImageDraftPage({...req,doc:{...doc,rasterAt:()=>undefined}}),null);
 assert.equal(readBundledEmbeddedImageDraftPage({...req,bytes:862582}),null);
 raster[2][0]++;assert.equal(r.current(),false);raster[2][0]--;assert.equal(r.current(),false);
 const newProof=readBundledEmbeddedImageDraftPage(req);assert.ok(newProof?.current());current=false;assert.equal(newProof.current(),false);
});

import {hasFreshReviewedGraphicSourcePage,readFreshReviewedGraphicSource,readFreshReviewedGraphicSourceCoverage} from '../src/fresh-reviewed-graphic-source.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
test('fresh ordinary or SOP source reading preserves five verified photos and exactly two unreadable warnings, never semantically complete',async()=>{
 const make=()=>{
  // The independently retained actual Fo13 p5 operator matrices include a
  // 180° source and two affine arrows. Reproduce only that source metadata
  // through actual first-traversal inventory code, not an invented seven-
  // upright-owner list, nor any source pixels or OCR.
  const ops={save:1,transform:2,paintImageXObject:3,restore:4},fnArray=Array.from({length:1082},()=>0),argsArray=fnArray.map(()=>[]),named=[],upright=[];
  for(const o of original.owners){const i=o.operatorIndex;fnArray[i-2]=ops.save;fnArray[i-1]=ops.transform;argsArray[i-1]=o.matrix.slice();fnArray[i]=ops.paintImageXObject;argsArray[i]=['owner-'+i,o.width,o.height];fnArray[i+1]=ops.restore;}
  const raster=rasterBounds({fnArray,argsArray},ops,{onNamedOriginal:n=>named.push(n),onUprightNamed:n=>upright.push(n)});assert.equal(raster.length,7);assert.equal(named.length,7);assert.equal(upright.length,4);
  const inventory={rasterCount:7,unboundRaster:false,annotation:true},sections=Array.from({length:6},(_,i)=>({p:i+1,view:{rotation:0,viewBox:[0,0,612,792]}})),doc={fileDigest:original.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>upright,originalNamedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory};return {doc,raster,named,inventory};
 };
 const fresh=f=>readFreshReviewedGraphicSource({doc:f.doc,page:5,bytes:862581,revision:[1],current:()=>true,overridden:()=>false});
 assert.equal(hasFreshReviewedGraphicSourcePage(original.edition,5),true);
 const f=make(),r=fresh(f);assert.ok(r?.current());assert.equal(r.section.review,false);assert.equal(r.section.imageReview.graphicSourceUnknown,0);assert.equal(r.section.imageReview.sourceUnreadable,2);assert.equal(r.partialOriginalSource.sourceComplete,false);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.match(r.section.result[0],/2 張.*無法辨讀/);
 const coverage=readFreshReviewedGraphicSourceCoverage(r.section,{doc:f.doc,page:5,revision:[1]});
 const {currentPreservedUnreadableGraphicFrame}=await import('../src/preserved-unreadable-original-graphic.mjs'),{checkedImageReview,imageReviewReport,imageReviewNotice,hasPendingImageReading,keepImageReading}=await import('../src/image-review.mjs'),{ordinaryVisualPageComplete}=await import('../src/ordinary-visual-completion.mjs'),{createHash}=await import('node:crypto'),{default:UPNGModule}=await import('@pdf-lib/upng');
 assert.equal(checkedImageReview(r.section.imageReview).sourceUnreadable,2);
 assert.equal(hasPendingImageReading(r.section),false);assert.equal(keepImageReading(r.section),true);
 assert.equal(imageReviewReport([r.section])[0].state,'image-original-unreadable-preserved');assert.match(imageReviewNotice(imageReviewReport([r.section])),/無法辨讀/);
 // Synthetic frame only exercises protection with actual source roster;
 // actual prior mounted Fo13 crop photo parity is a separate receipt.
 const w=612,h=792,UPNG=UPNGModule.default??UPNGModule,hash=b=>createHash('sha256').update(b).digest('hex'),png=b=>new Uint8Array(UPNG.encode([b.buffer],w,h,0)),raw=new Uint8Array(w*h*4).fill(255);
 // This fixture's original native view must be present before binding.
 const shifted=raw.slice();shifted[0]=0;const before=png(raw),after=png(shifted);
 const frame={page:5,sourceSHA:original.edition,rotation:0,width:w,height:h,canvasWidth:w,canvasHeight:h,originalPNG:before,png:after,originalPNGSHA:hash(before),pngSHA:hash(after),current:()=>true,rows:[{rowId:0,source:'test',translation:'測試',boxes:[[0,0,1,1]]}],overflow:[],layout:[]};
 const args={frame,image:r.section,doc:f.doc,nativeSection:f.doc.sections[4]};
 assert.equal(currentPreservedUnreadableGraphicFrame(args),true);
 assert.equal(currentPreservedUnreadableGraphicFrame({...args,image:structuredClone(r.section)}),false);
 const altered=shifted.slice();altered[(200*w+120)*4]=0;const changed=png(altered);
 assert.equal(currentPreservedUnreadableGraphicFrame({...args,frame:{...frame,png:changed,pngSHA:hash(changed)}}),false,'actual warning photo changed, not a translation geometry rejection');
 assert.equal(ordinaryVisualPageComplete(frame,{lines:['test'],result:['測試'],unresolved:[false]},r.section,args.nativeSection,null,f.doc),true);
 assert.equal(ordinaryVisualPageComplete(frame,{lines:['test'],result:['測試'],unresolved:[false]},structuredClone(r.section),args.nativeSection,null,f.doc),false);
assert.ok(coverage?.current());assert.equal(coverage.complete,false);assert.equal(coverage.readableComplete,true);assert.equal(coverage.sourceUnreadable,2);assert.equal(coverage.reviewedCount,5);assert.deepEqual(coverage.rows,[]);assert.equal(readFreshReviewedGraphicSourceCoverage(r.section,{doc:f.doc,page:5,revision:[2]}),null);
 f.named[0].operatorIndex++;assert.equal(r.current(),false);f.named[0].operatorIndex--;assert.equal(r.current(),false);
 for(const change of [q=>q.named.pop(),q=>q.named[0].width++,q=>q.named[4].matrix[0]++,q=>{delete q.doc.originalNamedRasterOwnersAt;},q=>q.inventory.unboundRaster=true,q=>q.raster[0][0]++,q=>q.doc.fileDigest='a'.repeat(64)]){const q=make();change(q);assert.equal(fresh(q),null);}
});

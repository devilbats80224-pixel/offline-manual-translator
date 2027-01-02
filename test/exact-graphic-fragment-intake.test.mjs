import {readReviewedOriginalRasterPartitionLabel} from '../src/reviewed-original-raster-partition-source.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {validateExactGraphicFragmentGroup} from '../src/exact-graphic-fragment-intake.mjs';
import claims from '../src/public-graphic-fragment-catalog.json' with {type:'json'};
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import {projectCurrentSourceScreenToolbar} from '../src/current-source-screen-toolbar.mjs';
const c=claims[0], section=projectCurrentSourceScreenToolbar(pack.find(p=>p.rawSHA===c.edition))[c.page-1];
test('exact retained whole row binds only unique ordered translated fragments and preserves original printed literals',()=>{
 for(const g of c.groups)assert.ok(validateExactGraphicFragmentGroup(g,section,c.width,c.height));
 const g=c.groups[2];assert.equal(g.fragments.length,3);
 for(const mutate of [x=>x.result[g.ordinal]=x.result[g.ordinal].replace('8.9.0','8.5.0'),x=>x.lines[g.ordinal]+=' extra',x=>x.unresolved[g.ordinal]=true]){const x=structuredClone(section);mutate(x);assert.equal(validateExactGraphicFragmentGroup(g,x,c.width,c.height),null);}
 const overlap=structuredClone(g);overlap.fragments[1].framePixels=overlap.fragments[0].framePixels;assert.equal(validateExactGraphicFragmentGroup(overlap,section,c.width,c.height),null);
 const copied=structuredClone(g);copied.ordinal=10;assert.equal(validateExactGraphicFragmentGroup(copied,section,c.width,c.height),null);
 const swapped=structuredClone(g);swapped.fragments.reverse();assert.equal(validateExactGraphicFragmentGroup(swapped,section,c.width,c.height),null);
});

import {createHash} from 'node:crypto';
import {validateExactGraphicFragmentAsset,prepareExactGraphicFragmentLease} from '../src/exact-graphic-fragment-intake.mjs';
const h=x=>createHash('sha256').update(x).digest('hex');
test('asset validation requires original opaque image and every independent frame crop, rejects changed literal even after rehash',async()=>{
 const width=6,height=4,pixels=new Uint8Array(width*height*4).fill(255);
 const frame=[1,1,4,3],crop=new Uint8Array(3*2*4).fill(255);
 const source='Test [mm]',target='測試 [mm]',section={lines:[source],result:[target],unresolved:[false]};
 const f={source:'Test',target:'測試',sourceSHA:h('Test'),targetSHA:h('測試'),sourceRange:[0,4],targetRange:[0,2],framePixels:frame,sourcePixels:[1,1,4,3],wordPixels:[[1,1,4,3]],frameRGBAsha:h(crop)};
 const group={ordinal:0,sourceSHA:h(source),targetSHA:h(target),fragments:[f]};
 const claim={width,height,groups:[group],rawImageSHA:h(pixels),readingOnly:true,paintAuthority:false,automaticStore:false,saveAuthority:false};
 assert.equal(await validateExactGraphicFragmentAsset(claim,section,pixels),true);
 const scope=[0,0,5,4],scopeBytes=new Uint8Array(5*4*4).fill(255);
 const scoped={...claim,groups:[{...group,sourceScopePixels:scope,sourceScopeRGBAsha:h(scopeBytes)}]};
 assert.equal(await validateExactGraphicFragmentAsset(scoped,section,pixels),true);
 assert.equal(await validateExactGraphicFragmentAsset({...scoped,groups:[{...scoped.groups[0],sourceScopeRGBAsha:'0'.repeat(64)}]},section,pixels),false);
 assert.equal(validateExactGraphicFragmentGroup({...scoped.groups[0],sourceScopePixels:[0,0,2,2]},section,width,height),null);
 const altered=pixels.slice();altered[(1*width+1)*4]=0;
 assert.equal(await validateExactGraphicFragmentAsset(claim,section,altered),false);
 assert.equal(await validateExactGraphicFragmentAsset({...claim,rawImageSHA:h(altered)},section,altered),false);
 const mismatch={...section,result:['測試 [nm]']};assert.equal(validateExactGraphicFragmentGroup({...group,targetSHA:h(mismatch.result[0])},mismatch,width,height),null);
 assert.equal(await validateExactGraphicFragmentAsset({...claim,paintAuthority:true},section,pixels),false);
 assert.equal(await prepareExactGraphicFragmentLease({edition:'invalid',page:1,section,current:()=>true}),null);
});

import {readFileSync} from 'node:fs';
test('fragment renderer is preview-only and reuses the existing exact two-plane mask path; both code and catalogue are recipe dependencies',()=>{
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8'),build=readFileSync(new URL('../build.mjs',import.meta.url),'utf8');
 assert.match(layout,/if\(direct&&previewPage===s\.p&&!explicitSave&&artworkControl\.nativeExplicitSave!==true&&notes&&hasExactGraphicFragmentPage\(exactEdition,s\.p\)\)/u);
 assert.match(layout,/replaceFlatOcrLabel\(source,translation,box,figCurrent,note,lease\.current,frame,neighbors,words,'raster',true,fragment\)/u);
 assert.match(layout,/const measuredDraftSize=!!draftCurrent&&\(outsideLegacyFlatSize\|\|!!exactSourceFragment\);/u);
 assert.match(layout,/const masks=reused\?null:proveOwnedGraphicMaskPair/u);
 assert.match(build,/'src\/exact-graphic-fragment-intake\.mjs','src\/public-graphic-fragment-catalog\.json'/u);
 assert.match(build,/'public-embedded-image-draft-reading','exact-graphic-fragment-intake'/u);
 assert.match(build,/\.update\(await readFile\('src\/public-graphic-fragment-catalog\.json'\)\)/u);
});

import {exactFragmentPixelCellFrame,readExactGraphicFragmentHostFrame} from '../src/exact-graphic-fragment-intake.mjs';
import {graphicDraftInwardHostFrame} from '../src/graphic-draft-preview.mjs';
test('an exact source-owned fragment projects only the existing intersecting viewport cells, without clipping source or adding a full pixel',()=>{
 const scale=1200/792,view={scale,rotation:0,offsetX:0,offsetY:0,transform:[scale,0,0,-scale,0,1200],convertToViewportPoint:(x,y)=>[x*scale,1200-y*scale],convertToPdfPoint:(x,y)=>[x/scale,(1200-y)/scale]};
 const [x0,y0,x1,y1]=c.anchor,project=([l,t,r,b])=>[x0+l/c.width*(x1-x0),y1-b/c.height*(y1-y0),x0+r/c.width*(x1-x0),y1-t/c.height*(y1-y0)];
 const size=c.groups[0].fragments[0],shift=c.groups[1].fragments[0],sf=project(size.framePixels),ss=project(size.sourcePixels);
 assert.equal(graphicDraftInwardHostFrame(sf,ss,view),null);
 assert.deepEqual(exactFragmentPixelCellFrame(sf,ss,view)?.pixel,[138,420,241,432]);
 assert.deepEqual(exactFragmentPixelCellFrame(project(shift.framePixels),project(shift.sourcePixels),view)?.pixel,[138,459,245,471]);
 assert.equal(exactFragmentPixelCellFrame(sf,[ss[0]-2,...ss.slice(1)],view),null);
 assert.equal(exactFragmentPixelCellFrame(sf,ss,{...view,rotation:90}),null);
 assert.equal(readExactGraphicFragmentHostFrame({frame:sf,box:ss},sf,ss,view),null);
});

import {decodeExactGraphicFragmentAsset,hasCurrentExactGraphicFragmentReading} from '../src/exact-graphic-fragment-intake.mjs';
test('canonical JPEG decode recovers only the exact original asset from a differently rounded browser bitmap',async()=>{
 const width=6,height=4,pixels=new Uint8Array(width*height*4).fill(255),frame=[1,1,4,3],crop=new Uint8Array(3*2*4).fill(255),source='Test [mm]',target='測試 [mm]';
 const section={lines:[source],result:[target],unresolved:[false]};
 const f={source:'Test',target:'測試',sourceSHA:h('Test'),targetSHA:h('測試'),sourceRange:[0,4],targetRange:[0,2],framePixels:frame,sourcePixels:frame,wordPixels:[frame],frameRGBAsha:h(crop)};
 const claim={width,height,groups:[{ordinal:0,sourceSHA:h(source),targetSHA:h(target),fragments:[f]}],rawImageSHA:h(pixels),readingOnly:true,paintAuthority:false,automaticStore:false,saveAuthority:false};
 const rounded=pixels.slice();rounded[4]=254;const bitmap={width,height,bitmap:{}};
 const canvas=()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:rounded})})});
 let calls=0;const canonical=async()=>{calls++;return {width,height,data:pixels};};
 assert.ok(await decodeExactGraphicFragmentAsset({claim,section,image:bitmap,current:()=>true,createCanvas:canvas,canonical}));assert.equal(calls,1);
 assert.equal(await decodeExactGraphicFragmentAsset({claim,section,image:bitmap,current:()=>true,createCanvas:canvas,canonical:async()=>({width,height,data:rounded})}),null);
 assert.equal(await decodeExactGraphicFragmentAsset({claim,section,image:{width,height,data:rounded},current:()=>true,canonical}),null);assert.equal(calls,1);
 assert.equal(await decodeExactGraphicFragmentAsset({claim,section:{...section,result:['測試 [nm]']},image:bitmap,current:()=>true,createCanvas:canvas,canonical}),null);assert.equal(calls,1);
 let live=true;assert.equal(await decodeExactGraphicFragmentAsset({claim,section,image:bitmap,current:()=>live,createCanvas:canvas,canonical:async()=>{live=false;return {width,height,data:pixels};}}),null);
});
test('current installed fragment reading is genuine artwork work even without original labelBoxes and is not strict Save authority',()=>{
 assert.equal(hasCurrentExactGraphicFragmentReading(c.edition,c.page,section),true);
 assert.equal(hasCurrentExactGraphicFragmentReading(c.edition,4,section),false);
 const changed=structuredClone(section);for(const g of c.groups)changed.result[g.ordinal]+='!';assert.equal(hasCurrentExactGraphicFragmentReading(c.edition,c.page,changed),false);
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(layout,/hasCurrentExactGraphicFragmentReading\(exactEdition,s\.p,notes\)/u);
 assert.match(layout,/readCanonicalSource[^\n]*sourcePlaneInputCurrent\(\)/u);
 const build=readFileSync(new URL('../build.mjs',import.meta.url),'utf8');assert.match(build,/node_modules\/pdfjs-dist\/image_decoders\/pdf\.image_decoders\.mjs/u);
});

import {decodeCanonicalFragmentJpeg} from '../src/canonical-fragment-jpeg.mjs';
import {PDFDocument,PDFName} from 'pdf-lib';
const whiteJpeg=new Uint8Array(Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAACAAIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD9/KKKKAP/2Q==','base64'));
async function jpegPdf(change=null){const doc=await PDFDocument.create(),page=doc.addPage([30,30]),image=await doc.embedJpg(whiteJpeg);page.drawImage(image,{x:1,y:1,width:2,height:2});await doc.flush();if(change)await change(doc,page,image);return new Uint8Array(await doc.save({useObjectStreams:false}));}
test('independent raw DCT decoding has no browser worker dependency; rejects foreign, mutated, ambiguous and unsupported images',async()=>{
 const source=await jpegPdf(),claim={width:2,height:2,rawImageSHA:h(new Uint8Array(16).fill(255))};
 const run=(bytes=source,edition=h(bytes),extra={})=>decodeCanonicalFragmentJpeg({source:bytes,edition,page:1,claim,current:()=>true,...extra});
 const out=await run();assert.ok(out);assert.deepEqual([...out.data],Array(12).fill(255));
 assert.equal(await run(source,'0'.repeat(64)),null);
 const changed=source.slice();changed[10]^=1;assert.equal(await run(changed,h(source)),null);
 assert.equal(await run(source,h(source),{page:2}),null);
 assert.equal(await run(source,h(source),{claim:{...claim,rawImageSHA:'0'.repeat(64)}}),null);
 assert.equal(await run(source,h(source),{current:()=>false}),null);
 const ambiguous=await jpegPdf(async(doc,page)=>{const other=await doc.embedJpg(whiteJpeg);page.drawImage(other,{x:5,y:5,width:2,height:2});});assert.equal(await run(ambiguous),null);
 const unsupported=await jpegPdf(async(doc,page,image)=>{doc.context.lookup(image.ref).dict.set(PDFName.of('Decode'),doc.context.obj([1,0,1,0,1,0]));});assert.equal(await run(unsupported),null);
});

import {prepareCompositedGraphicFragmentLease,readCurrentCompositedGraphicFragment} from '../src/exact-graphic-fragment-intake.mjs';
import {publicCompositedSourceGroups} from '../src/public-composited-source-claims.mjs';
import {exactAlphaCompositedRegion} from '../src/public-composited-source-reader.mjs';
import {bulkImageClaimsAt} from '../src/public-technical-image-bulk.mjs';
import {publicGraphicHeldRegions,publicImageProtectedContexts} from '../src/public-technical-image-reading-catalog.mjs';
import {exactPublicTechnicalImageClaim,publicTechnicalControlPaintBlocked} from '../src/public-technical-image-claim.mjs';
import {namedUprightRasterPlacements,sameUprightRasterPlacement} from '../src/pdf-image-bounds.mjs';
import {boundedSourceSHA256} from '../src/bounded-source-sha.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';

test('only independently source-verified current opaque composited fragment may enter private ordinary preview; no caller marker or transparent claim can grant authority',()=>{
 const group=publicCompositedSourceGroups.find(g=>g.id==='oxs-package-composited'),c=group.claims[0],{edition,page,rotation}=c;
 const [x0,y0,x1,y1]=c.anchor,OPS={transform:1,paintImageXObject:2,save:3,restore:4,paintFormXObjectBegin:5,paintFormXObjectEnd:6,paintInlineImageXObject:7,paintImageMaskXObject:8};
 const fnArray=Array(c.operatorIndex+1).fill(0),argsArray=fnArray.map(()=>[]);fnArray[0]=OPS.transform;argsArray[0]=[x1-x0,0,0,y1-y0,x0,y0];fnArray[c.operatorIndex]=OPS.paintImageXObject;argsArray[c.operatorIndex]=['local-owner',c.width,c.height];
 const operatorList={fnArray,argsArray},originalPage={pageNumber:page,rotate:rotation,view:[0,0,612,792]},section={lines:group.claims.map(c=>c.source),result:group.claims.map(c=>c.target),unresolved:[false,false],publicImageSourceReadings:group.claims.map((c,i)=>({i,owner:c.rgbaSHA,box:c.sourceReadingBox.slice()})),labelBoxes:[]};
 const token={},args={edition,page,originalPage,operatorList,OPS,section,sourceToken:token,current:()=>true};
 assert.ok(publicTechnicalControlPaintBlocked(edition,page,rotation,c.sourceReadingBox),'ordinary bulk guard remains closed');
 assert.equal(prepareCompositedGraphicFragmentLease(args),null,'a caller marker with forged worker token never becomes a fragment');
 assert.equal(readCurrentCompositedGraphicFragment({source:c.source},edition,page,rotation),null);
 // Controlled source-only fixture supplies the *existing* complete-group
 // verifier output; real physical worker/crop evidence is a separate test.
 const source=readFileSync(new URL('../src/exact-graphic-fragment-intake.mjs',import.meta.url),'utf8').replace(/^import .*;$/gmu,'').replace(/\bexport /gu,'');
 let complete=true;
 const api=new Function('installed','shaText','namedUprightRasterPlacements','sameUprightRasterPlacement','printedNumericInvariant','publicCompositedSourceGroups','exactAlphaCompositedRegion','bulkImageClaimsAt','verifiedBulkSavedMarkers','publicGraphicHeldRegions','publicImageProtectedContexts','exactPublicTechnicalImageClaim',source+';return {prepareCompositedGraphicFragmentLease,readCurrentCompositedGraphicFragment,readExactGraphicFragmentHostFrame};')(claims,boundedSourceSHA256,namedUprightRasterPlacements,sameUprightRasterPlacement,printedNumericInvariant,publicCompositedSourceGroups,exactAlphaCompositedRegion,bulkImageClaimsAt,t=>t===token&&complete?section.publicImageSourceReadings:[],publicGraphicHeldRegions,publicImageProtectedContexts,exactPublicTechnicalImageClaim);
 const lease=api.prepareCompositedGraphicFragmentLease(args);assert.ok(lease?.current());assert.equal(lease.rows.length,1);const fragment=lease.rows[0];
 assert.equal(fragment.source,'ScrubPAD');assert.equal(fragment.target,'清潔研磨墊（ScrubPAD）');assert.equal(lease.paintAuthority,false);assert.equal(lease.saveAuthority,false);
 assert.equal(api.readCurrentCompositedGraphicFragment(fragment,edition,page,rotation),c);
 const view={scale:2,rotation:0,offsetX:0,offsetY:0,transform:[2,0,0,-2,0,1584],convertToViewportPoint:(x,y)=>[x*2,1584-y*2],convertToPdfPoint:(x,y)=>[x/2,(1584-y)/2]};
 assert.ok(api.readExactGraphicFragmentHostFrame(fragment,fragment.frame,fragment.box,view));assert.equal(api.readExactGraphicFragmentHostFrame({...fragment},fragment.frame,fragment.box,view),null);
 assert.equal(api.readCurrentCompositedGraphicFragment(fragment,edition,3,rotation),null);
 section.result[0]='覆寫';assert.equal(lease.current(),false);section.result[0]=c.target;assert.equal(lease.current(),false,'ABA cannot renew a fragment');
 complete=false;assert.equal(api.prepareCompositedGraphicFragmentLease(args),null,'incomplete current group source proof remains held');
});

// Actual Cornell page 2 verified from the exact independently decoded
// original graphic, never from an OCR model or a full-page paint result.
// This reading admission does not promise placement.
test('all fifteen exact Cornell configuration rows including distinct toolbar controls preserve printed values and target scope',async()=>{
 const {projectCurrentSourceScreenToolbar}=await import('../src/current-source-screen-toolbar.mjs');
 const p=claims.find(r=>r.edition===c.edition&&r.page===2),s=projectCurrentSourceScreenToolbar(pack.find(r=>r.rawSHA===c.edition))[1];
 assert.ok(p);assert.deepEqual(p.groups.map(g=>g.ordinal),[0,2,3,4,5,6,7,8,9,10,11,12,13,14,1]);
 assert.equal(p.groups.flatMap(g=>g.fragments).length,22);
 const toolbar=p.groups.find(g=>g.ordinal===1);assert.deepEqual(toolbar.fragments.filter(f=>f.controlRole==='disabled-stippled').map(f=>f.source),['Stop']);
 assert.equal(validateExactGraphicFragmentGroup({...toolbar,fragments:toolbar.fragments.map(f=>f.source==='Stop'?{...f,controlRole:'active'}:f)},s,p.width,p.height),null);
 for(const g of p.groups) assert.ok(validateExactGraphicFragmentGroup(g,s,p.width,p.height));
 for(const [ordinal,old,bad] of [[9,'100.0','1000'],[10,'32.5000','32.5001'],[13,'78-Lens','79-Lens']]){
  const g=p.groups.find(g=>g.ordinal===ordinal),drift=structuredClone(s);drift.result[ordinal]=drift.result[ordinal].replace(old,bad);
  assert.equal(validateExactGraphicFragmentGroup({...g,targetSHA:h(drift.result[ordinal])},drift,p.width,p.height),null);
 }
});

// Every additional selected screenshot group is current source/target-only.
test('bound Cornell original screen cohorts preserve their original source and target rows',()=>{
 for(const [page,n,f] of [[1,12,17],[5,5,11],[6,1,8],[7,4,13],[8,1,8],[12,11,21],[13,10,16],[14,13,18]]){
  const claim=claims.find(r=>r.edition===c.edition&&r.page===page),s=projectCurrentSourceScreenToolbar(pack.find(r=>r.rawSHA===c.edition))[page-1];
  assert.equal(claim.groups.length,n);assert.equal(claim.groups.flatMap(g=>g.fragments).length,f);
  for(const g of claim.groups)assert.ok(validateExactGraphicFragmentGroup(g,s,claim.width,claim.height));
 }
});

test('ordinary grouped screenshot reading is physically complete only when every independently bound fragment is actually placed',async()=>{
 const {ordinaryExactGraphicFragmentCoverage}=await import('../src/exact-graphic-fragment-intake.mjs');
 const g=c.groups.find(x=>x.fragments.length>1);assert.ok(g);const [x0,y0,x1,y1]=c.anchor,project=([l,t,r,b])=>[x0+l/c.width*(x1-x0),y1-b/c.height*(y1-y0),x0+r/c.width*(x1-x0),y1-t/c.height*(y1-y0)];
 const records=g.fragments.map((f,i)=>({page:c.page,state:'ocr-image-text-replaced',sourceFragmentOnly:true,sourceRowOrdinal:g.ordinal,fragmentIndex:i,source:f.source,translation:f.target,sourceBox:project(f.sourcePixels),anchor:c.anchor,box:project(f.framePixels),tightMask:true,previewDraft:true,sourceMaskPixels:10,semanticApproved:false,saveVerified:false}));
 const run=(layout,changed=section)=>ordinaryExactGraphicFragmentCoverage({edition:c.edition,page:c.page,rotation:c.rotation,section:changed,layout});assert.equal(run(records).get(g.ordinal).placed,true);const {captureVisualDraftLayoutMetadata}=await import('../src/pdf-preview-scope.mjs');const captured=captureVisualDraftLayoutMetadata(records);assert.equal(run(captured).get(g.ordinal).placed,true,'current snapshot must preserve actual source proof');assert.equal(run(captureVisualDraftLayoutMetadata(records.slice(1))).get(g.ordinal).placed,false);assert.equal(run(captureVisualDraftLayoutMetadata([...records,records[0]])).get(g.ordinal).placed,false);assert.equal(run(records.slice(1)).get(g.ordinal).placed,false);assert.equal(run([...records,records[0]]).get(g.ordinal).placed,false);assert.equal(run([{...records[0],sourceBox:[0,0,1,1]},...records.slice(1)]).get(g.ordinal).placed,false);assert.equal(run([{...records[0],tightMask:false},...records.slice(1)]).get(g.ordinal).placed,false);const wrong=structuredClone(section);wrong.result[g.ordinal]+='錯';assert.equal(run(records,wrong).has(g.ordinal),false);const sibling=structuredClone(section);sibling.result[c.groups.find(x=>x!==g).ordinal]+='修改';assert.equal(run(records,sibling).get(g.ordinal).placed,true);
});

test('repeated printed toolbar controls have two independently pinned ordered occurrences and cannot exchange source spans',()=>{for(const page of [6,7,8]){const claim=claims.find(r=>r.edition===c.edition&&r.page===page),s=projectCurrentSourceScreenToolbar(pack.find(r=>r.rawSHA===c.edition))[page-1],g=claim.groups.find(g=>g.fragments.some(f=>f.occurrence===1)),f=g.fragments.filter(f=>f.source==='Print');assert.deepEqual(f.map(f=>f.occurrence),[0,1]);assert.ok(validateExactGraphicFragmentGroup(g,s,claim.width,claim.height));const bad=structuredClone(g);bad.fragments.find(f=>f.occurrence===1).occurrence=0;assert.equal(validateExactGraphicFragmentGroup(bad,s,claim.width,claim.height),null);}});

test('independently current installed screenshot group survives a changed sibling target',()=>{const claim=claims.find(r=>r.edition===c.edition&&r.page===2),s=structuredClone(projectCurrentSourceScreenToolbar(pack.find(r=>r.rawSHA===c.edition))[1]);const toolbar=claim.groups.find(g=>g.ordinal===1);for(const g of claim.groups.filter(g=>g!==toolbar)) s.result[g.ordinal]+='修改';assert.equal(hasCurrentExactGraphicFragmentReading(claim.edition,2,s),true);});

// A current exact fragment and fresh OCR row are the same source obligation,
// not two independent protected objects. The original fragment's authority
// must be established first; an unbound/neighbor row cannot be suppressed.
test('current exact fragment suppresses only its overlapping whole OCR duplicate',async()=>{
 const source=readFileSync(new URL('../src/exact-graphic-fragment-intake.mjs',import.meta.url),'utf8').replace(/^import .*;$/gmu,'').replace(/\bexport /gu,'');
 const width=6,height=4,pixels=new Uint8Array(width*height*4).fill(255),frame=[1,1,4,3],crop=new Uint8Array(3*2*4).fill(255),english='Test',target='測試',edition='a'.repeat(64);
 const section={lines:[english,'Neighbor'],result:[target,'相鄰'],unresolved:[false,false]};
 const fragment={source:english,target,sourceSHA:h(english),targetSHA:h(target),sourceRange:[0,4],targetRange:[0,2],framePixels:frame,sourcePixels:frame,wordPixels:[frame],frameRGBAsha:h(crop)};
 const claim={edition,page:1,rotation:0,operatorIndex:1,anchor:[0,0,6,4],width,height,groups:[{ordinal:0,sourceSHA:h(english),targetSHA:h(target),fragments:[fragment]}],rawImageSHA:h(pixels),readingOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false};
 const api=new Function('installed','shaText','namedUprightRasterPlacements','sameUprightRasterPlacement','printedNumericInvariant',source+';return {prepareExactGraphicFragmentLease,exactGraphicFragmentOwnsOcrCandidate};')([claim],boundedSourceSHA256,namedUprightRasterPlacements,sameUprightRasterPlacement,printedNumericInvariant);
 const OPS={transform:1,paintImageXObject:2,save:3,restore:4,paintFormXObjectBegin:5,paintFormXObjectEnd:6,paintInlineImageXObject:7,paintImageMaskXObject:8},list={fnArray:[1,2],argsArray:[[6,0,0,4,0,0],['source-only',width,height]]};
 let current=true;const args={edition,page:1,originalPage:{pageNumber:1,rotate:0},operatorList:list,OPS,artwork:{read:async()=>({width,height,data:pixels})},section,current:()=>current};
 const lease=await api.prepareExactGraphicFragmentLease(args);assert.ok(lease?.current());const f=lease.rows[0],whole={i:0,box:f.box.slice(),figure:f.figure.slice()};
 const owns=api.exactGraphicFragmentOwnsOcrCandidate;
 assert.equal(owns(lease,whole),true);assert.equal(owns(lease,whole,f),true);
 assert.equal(owns(lease,{...whole,i:1}),false);assert.equal(owns(lease,{...whole,figure:[0,0,7,4]}),false);assert.equal(owns(lease,{...whole,box:[0,0,.5,.5]}),false);
 assert.equal(owns({...lease,rows:[{...f}]},whole),false);
 current=false;assert.equal(owns(lease,whole),false);
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.ok(layout.indexOf('await prepareExactGraphicFragmentLease(')<layout.indexOf('for(const candidate of labelBoxes)'));
 assert.match(layout,/exactGraphicFragmentOwnsOcrCandidate\(exactFragmentLease,candidate\)/u);
 assert.match(layout,/exactGraphicFragmentOwnsOcrCandidate\(exactFragmentLease,q,exactSourceFragment\)/u);
});

test('fresh exact Cornell Job Name graphic owner preserves printed example instead of generic model drift',async()=>{
 const {readExactCurrentGraphicSourceDraft}=await import('../src/exact-graphic-fragment-intake.mjs');
 const {readInstalledFragmentSourceSection}=await import('../src/reviewed-results-pack.mjs');
 const {readAcceptedPageAssociation}=await import('../src/reviewed-accepted-page-associations.mjs');
 const original=pack.find(p=>p.id==='asml-cornell-job-programming'),edition=original.rawSHA,page=2,claim=claims.find(c=>c.edition===edition&&c.page===page);
 const sections=Array.from({length:original.pages},(_,i)=>({p:i+1,view:{rotation:0}})),named=[{operatorIndex:claim.operatorIndex,width:claim.width,height:claim.height,anchor:claim.anchor}],raster=[claim.anchor];
 const doc={fileDigest:edition,sections,namedRasterOwnersAt:()=>named,rasterAt:()=>raster},section=readInstalledFragmentSourceSection(doc,page,original.rawBytes);
 // Actual current source-box from the 567c fresh capture; the full label is
 // exact even though the prior generic model treated example as a word.
 const label={text:'Job Name : example',box:[145.2,608,217.2,614],figure:claim.anchor};let current=true;
 const args={doc,page,section,label,current:()=>current};
 assert.equal(readAcceptedPageAssociation({edition,page,kind:'image',source:label.text}),null,'old generic association route did not know this current source');
 const proof=readExactCurrentGraphicSourceDraft(args);
 assert.deepEqual(proof,{source:label.text,translation:'作業名稱：example',sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
 assert.equal(readExactCurrentGraphicSourceDraft({...args,label:{...label,text:'Job Name : examples'}}),null);
 assert.equal(readExactCurrentGraphicSourceDraft({...args,label:{...label,box:[0,0,1,1]}}),null);
 assert.equal(readExactCurrentGraphicSourceDraft({...args,label:{...label,figure:[0,0,1,1]}}),null);
 named.push(named[0]);assert.equal(readExactCurrentGraphicSourceDraft(args),null);named.pop();
 const drift=structuredClone(section);drift.result[3]='任務名稱: 例如';assert.equal(readExactCurrentGraphicSourceDraft({...args,section:drift}),null);
 current=false;assert.equal(readExactCurrentGraphicSourceDraft(args),null);
});

test('current original Cornell screenshot groups are admitted before corrupt OCR inference and remapped to current source rows without borrowing unrelated owners',async()=>{
 const {prepareCurrentExactGraphicFragmentIntake,ordinaryExactGraphicFragmentCoverage}=await import('../src/exact-graphic-fragment-intake.mjs');
 const {readInstalledFragmentSourceSection}=await import('../src/reviewed-results-pack.mjs');
 const original=pack.find(p=>p.id==='asml-cornell-job-programming'),edition=original.rawSHA;
 for(const [page,knownOrdinal,badText] of [[1,10,'8 — SECS Manager'],[2,12,'Lens Reduction 14x']]){
  const claim=claims.find(c=>c.edition===edition&&c.page===page),g=claim.groups.find(x=>x.ordinal===knownOrdinal),sections=Array.from({length:original.pages},(_,i)=>({p:i+1,view:{rotation:0}})),named=[{operatorIndex:claim.operatorIndex,width:claim.width,height:claim.height,anchor:claim.anchor.slice()}],raster=[claim.anchor.slice()],doc={fileDigest:edition,sections,namedRasterOwnersAt:()=>named,rasterAt:()=>raster};
  const section=readInstalledFragmentSourceSection(doc,page,original.rawBytes);assert.ok(section);
  const [l,b,r,t]=claim.anchor,project=([x,y,X,Y])=>[l+x/claim.width*(r-l),t-Y/claim.height*(t-b),l+X/claim.width*(r-l),t-y/claim.height*(t-b)],frame=g.fragments.map(f=>project(f.sourcePixels)),box=[Math.min(...frame.map(q=>q[0])),Math.min(...frame.map(q=>q[1])),Math.max(...frame.map(q=>q[2])),Math.max(...frame.map(q=>q[3]))];
  const exact={kind:'label',text:section.lines[knownOrdinal],figure:claim.anchor,box},malformed={...exact,text:badText},foreign={kind:'label',text:'unknown additional text',figure:claim.anchor,box:[l+1,b+1,l+2,b+2]},unbound={...exact,text:'different owner',figure:[0,0,1,1]},labels=[malformed,foreign,exact,unbound];
  let active=true;const args={doc,page,bytes:original.rawBytes,section,labels,current:()=>active};
  const intake=prepareCurrentExactGraphicFragmentIntake(args);assert.ok(intake?.current());assert.equal(intake.labels.includes(exact),false);
  const row=intake.labels.find(x=>intake.reading(x)?.source===section.lines[knownOrdinal]);assert.ok(row);
  assert.equal(intake.reading(row).target,section.result[knownOrdinal]);assert.ok(!intake.reading(foreign));assert.ok(intake.labels.includes(foreign)&&intake.labels.includes(unbound));
  assert.ok(intake.consumed(malformed));assert.equal(intake.labels.some(x=>x.text===badText),false);assert.equal(intake.reading(malformed),null);assert.equal(intake.consumed(foreign),false);
  // Execute the real producer's source-first branch and verify it cannot
  // fall through to the generic model, even when OCR spelling was wrong.
  const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),begin=app.indexOf('if(fragmentIntake&&!fragmentIntake.current())throw Error('),end=app.indexOf('if(x.lowConfidenceSourceObservation===true)',begin);
  assert.ok(begin>0&&end>begin&&app.indexOf('prepareCurrentExactGraphicFragmentIntake({doc:coverageDoc')<app.indexOf('const ocrContext=captureOcrSourceContext(data.labels);',app.indexOf('prepareCurrentExactGraphicFragmentIntake({doc:coverageDoc')));
  const run=new Function('fragmentIntake','data','alternateSourceCurrent','observeGraphic','reviewedPartitionReading','const lines=[],result=[],unresolved=[],closedOcrGuards=[],publicImageOcrObservations=[];let unplaced=0,sourceObservationUncertain=0,provider=0;for(const x of data.labels){'+app.slice(begin,end)+'provider++;}return {lines,result,unresolved,publicImageOcrObservations,sourceObservationUncertain,provider};');
  const produced=run(intake,{labels:[row]},()=>true,()=>{},x=>readReviewedOriginalRasterPartitionLabel(x,doc,page));assert.deepEqual(produced.lines,[row.text]);assert.deepEqual(produced.result,[intake.reading(row).target]);assert.deepEqual(produced.unresolved,[false]);assert.deepEqual(produced.publicImageOcrObservations,[]);assert.equal(produced.sourceObservationUncertain,0);assert.equal(produced.provider,0);
  const full={...malformed,box:project(g.sourceScopePixels)},straddle={...full,box:[full.box[0],full.box[1]-20,full.box[2],full.box[3]]};
  const fullIntake=prepareCurrentExactGraphicFragmentIntake({...args,labels:[full,straddle,unbound]});assert.ok(fullIntake?.consumed(full));assert.ok(fullIntake.labels.includes(straddle));assert.ok(fullIntake.labels.includes(unbound));assert.equal(fullIntake.consumed(straddle),false);
  const toolbar=claim.groups.find(q=>q.fragments.some(f=>f.source==='Accept')),toolbarBox=project(toolbar.sourceScopePixels),toolbarNoise={...malformed,text:'Accept ) Exit ) Print ) Cud Hdl, Mat HA1) Stop)',box:toolbarBox};
  const toolbarIntake=prepareCurrentExactGraphicFragmentIntake({...args,labels:[toolbarNoise]});assert.ok(toolbarIntake?.consumed(toolbarNoise));assert.equal(toolbarIntake.labels.includes(toolbarNoise),false);

  const reordered={lines:['independent unknown',row.text],result:['independent unknown',intake.reading(row).target],unresolved:[true,false]};
  const actual=g.fragments.map((f,i)=>({page,state:'ocr-image-text-replaced',sourceFragmentOnly:true,sourceRowOrdinal:1,fragmentIndex:i,source:f.source,translation:f.target,sourceBox:project(f.sourcePixels),anchor:claim.anchor,box:project(f.framePixels),tightMask:true,previewDraft:true,sourceMaskPixels:10,semanticApproved:false,saveVerified:false,...(f.controlRole?{sourceControlRole:f.controlRole}:{})}));
  const coverage=layout=>ordinaryExactGraphicFragmentCoverage({edition,page,section:reordered,layout});
  assert.ok(coverage(actual).get(1)?.placed,'current unique row uses exact original group geometry and every original fragment');assert.equal(coverage(actual.map(x=>({...x,sourceRowOrdinal:knownOrdinal}))).get(1)?.placed,false);
  const duplicated={...reordered,lines:[...reordered.lines,row.text],result:[...reordered.result,intake.reading(row).target],unresolved:[true,false,false]};
  assert.equal(ordinaryExactGraphicFragmentCoverage({edition,page,section:duplicated,layout:actual}).size,0);
  assert.equal(prepareCurrentExactGraphicFragmentIntake({...args,bytes:original.rawBytes+1}),null);
  assert.equal(prepareCurrentExactGraphicFragmentIntake({...args,doc:{...doc,fileDigest:'0'.repeat(64)}}),null);
  const blocked=prepareCurrentExactGraphicFragmentIntake({...args,overridden:source=>source===row.text});assert.ok(!blocked?.labels.some(x=>blocked.reading(x)?.source===row.text));
  named[0].operatorIndex++;assert.equal(intake.current(),false);assert.equal(prepareCurrentExactGraphicFragmentIntake(args),null);named[0].operatorIndex--;assert.equal(intake.current(),false);
  const fresh=prepareCurrentExactGraphicFragmentIntake(args);assert.ok(fresh?.current());active=false;assert.equal(fresh.current(),false);assert.equal(fresh.reading(row),null);
 }
});

test('all previously independently reviewed exact toolbar scopes include preserved middle identifiers while foreign and overlapping source rows remain separate',async()=>{
 const {prepareCurrentExactGraphicFragmentIntake}=await import('../src/exact-graphic-fragment-intake.mjs'),{readCurrentSourceScreenToolbarCatalogue}=await import('../src/current-source-screen-toolbar.mjs'),{readInstalledFragmentSourceSection}=await import('../src/reviewed-results-pack.mjs');
 const original=pack.find(p=>p.id==='asml-cornell-job-programming'),edition=original.rawSHA;
 for(const old of readCurrentSourceScreenToolbarCatalogue(edition)){
  const claim=claims.find(c=>c.edition===edition&&c.page===old.page&&c.operatorIndex===old.owner.operatorIndex&&c.rawImageSHA===old.owner.pdfjsRGBA),g=claim.groups.find(g=>g.sourceSHA===h(old.source)&&g.targetSHA===h(old.target));assert.ok(g.sourceScopeRGBAsha);
  const sections=Array.from({length:original.pages},(_,i)=>({p:i+1,view:{rotation:0}})),named=[{operatorIndex:claim.operatorIndex,width:claim.width,height:claim.height,anchor:claim.anchor.slice()}],raster=[claim.anchor.slice()],doc={fileDigest:edition,sections,namedRasterOwnersAt:()=>named,rasterAt:()=>raster};
  const section=readInstalledFragmentSourceSection(doc,old.page,original.rawBytes),[l,b,r,t]=claim.anchor,project=([x,y,X,Y])=>[l+x/claim.width*(r-l),t-Y/claim.height*(t-b),l+X/claim.width*(r-l),t-y/claim.height*(t-b)];
  const inside={kind:'label',text:'Cmcl Hdl | Mat HA1',figure:claim.anchor,box:project(g.sourceScopePixels)},outside={...inside,box:[l,b,l+2,b+2]},partial={...inside,box:[inside.box[0],inside.box[1],inside.box[2],inside.box[3]+30]},foreign={...inside,figure:[0,0,1,1]};
  const result=prepareCurrentExactGraphicFragmentIntake({doc,page:old.page,bytes:original.rawBytes,section,labels:[inside,outside,foreign,partial],current:()=>true});
  assert.ok(result?.consumed(inside));assert.ok(result.labels.includes(outside)&&result.labels.includes(foreign)&&result.labels.includes(partial));
  assert.equal(result.labels.filter(x=>result.reading(x)?.source===old.source).length,1);
 }
});

test('actual current adjacent Cornell labels retain every source-owned display cell without blocking each other on shared padding',()=>{
 const scale=1200/792,view={scale,rotation:0,offsetX:0,offsetY:0,transform:[scale,0,0,-scale,0,1200],convertToViewportPoint:(x,y)=>[x*scale,1200-y*scale],convertToPdfPoint:(x,y)=>[x/scale,(1200-y)/scale]};
 const pixel=q=>[...view.convertToViewportPoint(q[0],q[3]),...view.convertToViewportPoint(q[2],q[1])].map((v,i)=>i<2?Math.floor(v):Math.ceil(v));
 const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1],contains=(a,b)=>b.every((v,i)=>i<2?v>=a[i]:v<=a[i]);
 // Actual e9 current preview geometry: all these source-fragment records
 // refused flat-draft-protected-held, not a synthetic OCR line count.
 const actual=[[2,[[6,0],[8,0],[9,0],[12,0]],[]],[12,[[6,0],[6,1],[7,0],[7,1],[8,0],[8,1],[9,0],[9,1]],[]],[13,[[5,1],[6,0],[7,0],[17,0]],[[7,0]]],[14,[[3,0],[4,0],[9,0],[20,0],[22,0],[24,0],[25,0],[26,0]],[[4,0],[9,0],[25,0],[26,0]]]];
 let safe=0,held=0;
 for(const [page,rows,stillHeld] of actual){
  const claim=claims.find(c=>c.edition==='4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f'&&c.page===page),[x0,y0,x1,y1]=claim.anchor,project=([l,t,r,b])=>[x0+l/claim.width*(x1-x0),y1-b/claim.height*(y1-y0),x0+r/claim.width*(x1-x0),y1-t/claim.height*(y1-y0)];
  const fragments=claim.groups.flatMap(g=>g.fragments.map((f,i)=>({ordinal:g.ordinal,index:i,box:project(f.sourcePixels),frame:project(f.framePixels)})));
  for(const [ordinal,index] of rows){
   const own=fragments.find(f=>f.ordinal===ordinal&&f.index===index),neighbors=fragments.filter(f=>f!==own).map(f=>f.frame),old=exactFragmentPixelCellFrame(own.frame,own.box,view);
   assert.ok(old&&neighbors.some(q=>overlap(old.rect,q)),'real prior frame intersects a different protected original crop');
   const current=exactFragmentPixelCellFrame(own.frame,own.box,view,neighbors);
   if(stillHeld.some(([o,i])=>o===ordinal&&i===index)){assert.equal(current,null);assert.ok(neighbors.some(q=>overlap(pixel(own.box),pixel(q))));held++;continue;}
   assert.ok(current);assert.ok(contains(old.pixel,current.pixel)&&contains(current.pixel,pixel(own.box)));assert.ok(neighbors.every(q=>!overlap(current.rect,q)&&!overlap(current.pixel,pixel(q))));
   assert.notDeepEqual(current.pixel,old.pixel,'only shared optional margin removed');safe++;
   assert.equal(exactFragmentPixelCellFrame(own.frame,own.box,view,[...neighbors,own.box]),null,'foreign source sharing owned cells is never released');
  }
 }
 assert.equal(safe,19);assert.equal(held,5);
});

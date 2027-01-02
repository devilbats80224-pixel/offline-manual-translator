import test from 'node:test';import assert from 'node:assert/strict';
import * as reading from '../src/public-embedded-image-draft-reading.mjs';
import * as visual from '../src/ordinary-adjacent-wordmark-visual.mjs';
import orthogonalReview from '../src/fo04-orthogonal-original-source-review.json' with {type:'json'};
import catalogue from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
const fixture=(id='foamtec-02',page=1)=>{const p=catalogue.pages.find(r=>r.id===id&&r.page===page),m=manifest.rows.find(x=>x.sha256===p.edition),named=p.sourceOwners.map(o=>{const [w,h]=o.key.match(/rgba:(\d+)x(\d+):/u).slice(1).map(Number);return {operatorIndex:o.operatorIndex,width:w,height:h,anchor:o.box.slice()};}),raster=p.sourceOwners.map(o=>o.box.slice());return {doc:{fileDigest:p.edition,sections:Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:p.rotation}})),namedRasterOwnersAt:()=>named,rasterAt:()=>raster},page,bytes:m.bytes,section:structuredClone(p.section),current:()=>true,named,raster};};
test('complete actual photo title source and all retained unknown tiny labels survive independent same-owner safe caption projection',()=>{
 assert.equal(typeof reading.projectKnownAdjacentProductReading,'function');assert.equal(typeof visual.prepareOrdinaryAdjacentProductVisual,'function');
 const req=fixture(),q=reading.projectKnownAdjacentWordmarkReading(req),r=reading.projectKnownAdjacentProductReading({...req,section:q});
 assert.deepEqual(r.lines.slice(0,3),['MiraWIPE Wiper','UltraSOLV® Sponge','UltraSOLV ScrubPAD']);assert.deepEqual(r.result.slice(0,3),['MiraWIPE 高纖無塵布','UltraSOLV® 無塵清潔海綿','UltraSOLV ScrubPAD 研磨墊']);assert.deepEqual(r.lines.slice(3),q.lines.slice(3));assert.deepEqual(r.result.slice(3),q.result.slice(3));assert.deepEqual(r.unresolved,q.unresolved);assert.equal(r.imageReview.uncertain,2);assert.equal(r.imageReview.untranslated,2);assert.equal(r.imageReview.graphicSourceUnknown,q.imageReview.graphicSourceUnknown);assert.equal(q.lines[0],'MiraWIPE');
});
test('no loose source text match, edited target, uncertain source change, forged geometry or stale prior can mint group',()=>{
 assert.equal(typeof reading.projectKnownAdjacentProductReading,'function');
 for(const mutate of [q=>q.bytes++,q=>q.doc.fileDigest='a'.repeat(64),q=>q.current=()=>false,q=>q.named[0].operatorIndex++,q=>q.raster[0][0]++,q=>q.section.result[0]='我的自訂譯名',q=>q.section.unresolved[0]=true,q=>q.section.lines[0]='MiraWIPE Swab',q=>q.section.labelBoxes=[{i:0}]]){
  const req=fixture();mutate(req);assert.equal(reading.projectKnownAdjacentProductReading(req),req.section);
 }
});

test('actual Fo23 independently observed package headings supplement only the prior canonical wordmark reading',()=>{
 const req=fixture('foamtec-23'),q=reading.projectKnownAdjacentWordmarkReading(req),old=structuredClone(q);
 const r=reading.projectKnownAdjacentProductReading({...req,section:q});
 assert.deepEqual(r.lines.slice(0,3),[...old.lines]);assert.deepEqual(r.result.slice(0,3),old.result);
 assert.deepEqual(r.lines.slice(3),['MiraWIPE Wiper','UltraSOLV® Sponge','UltraSOLV ScrubPAD']);
 assert.deepEqual(r.result.slice(3),['MiraWIPE 高纖無塵布','UltraSOLV® 無塵清潔海綿','UltraSOLV ScrubPAD 研磨墊']);
 assert.equal(r.imageReview.labels,6);assert.equal(r.imageReview.unplaced,6);assert.equal(r.imageReview.graphicSourceUnknown,1);
 assert.deepEqual(r.unresolved,[false,false,false,false,false,false]);assert.deepEqual(q,old);
 assert.equal(reading.projectKnownAdjacentProductReading({...req,section:r}),r,'no duplicate product rows');
 for(const mutate of [v=>v.named[0].operatorIndex++,v=>v.raster[0][0]++,v=>v.current=()=>false]){
  const k=fixture('foamtec-23'),s=reading.projectKnownAdjacentWordmarkReading(k);mutate(k);assert.equal(reading.projectKnownAdjacentProductReading({...k,section:s}),s);
 }
 const k=fixture('foamtec-23'),s=reading.projectKnownAdjacentWordmarkReading(k);s.result[0]='改用暫存文字';assert.equal(reading.projectKnownAdjacentProductReading({...k,section:s}),s);
});
test('actual source route projects product after verified wordmark and checks current reading before protected adjacent paint',async()=>{
 const {readFile}=await import('node:fs/promises');const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(app,/return projectCanonicalBundledImageSource\(/u);const source=await readFile(new URL('../src/public-embedded-image-draft-reading.mjs',import.meta.url),'utf8');assert.match(source,/const projected=projectKnownAdjacentWordmarkReading\(.*?\);\s*const product=projectKnownAdjacentProductReading\(.*?\);\s*return current\(\)\?projectReviewedCoverGraphicSource\(/u);const at=layout.indexOf('const product=await prepareOrdinaryAdjacentProductVisual'),end=layout.indexOf('reviewed-adjacent-product-label',at),part=layout.slice(at,end);assert.ok(at>=0&&end>at);assert.match(part,/nativeRegion\.protectedPaint\.map/u);assert.match(part,/completeCurrentReading&&product\.commit\(\)&&product\.current\(\)/u);
});

test('three independently visible original package owners supplement old OCR without closing residual source uncertainty',()=>{
 const cases=[
 ['foamtec-03',1,['DGAS Kit','UltraSOLV ScrubPAD'],['DGAS 套件','UltraSOLV ScrubPAD 研磨墊'],3],
 ['foamtec-07',1,['MiraWIPE Wiper','UltraSOLV Sponge','UltraSOLV ScrubPAD'],['MiraWIPE 高纖無塵布','UltraSOLV 無塵清潔海綿','UltraSOLV ScrubPAD 研磨墊'],4],
 ['foamtec-34',2,['FoamTIP Swab'],['FoamTIP 泡棉棉棒'],0]
 ];
 for(const [id,page,src,target,prefix] of cases){
  const req=fixture(id,page),q=reading.projectKnownAdjacentWordmarkReading(req),r=reading.projectKnownAdjacentProductReading({...req,section:q});
  assert.deepEqual(r.lines.slice(prefix),src,id);assert.deepEqual(r.result.slice(prefix),target,id);
  assert.equal(r.imageReview.graphicSourceUnknown,1);assert.equal(r.imageReview.labels,prefix+src.length);
  assert.equal(r.imageReview.unplaced,(prefix?q.imageReview.unplaced??0:0)+src.length);
  if(prefix)assert.deepEqual(r.lines.slice(0,prefix),q.lines);
  assert.equal(reading.projectKnownAdjacentProductReading({...req,section:r}),r);
  const bad=fixture(id,page),b=reading.projectKnownAdjacentWordmarkReading(bad);
  b.result[0]='user edit';assert.equal(reading.projectKnownAdjacentProductReading({...bad,section:b}),b);
 }
});

test('existing Fo01 package source independently owns the two already translated noncontiguous rows; unresolved print remains held',async()=>{
 const labels=await import('../src/reviewed-adjacent-product-label.mjs');
 const req=fixture('foamtec-01'),q=reading.projectKnownAdjacentWordmarkReading(req),old=structuredClone(q),record=labels.adjacentProductLabelReading('rgba:451x424:ea9b932d7a11bc71208905422cc74308120965fe3968a79678f7bb484c7aef59');
 assert.ok(record?.retainExistingOnly);assert.equal(labels.adjacentProductLabelDimensions(451,424),true);
 assert.deepEqual(record.rows.map(r=>[r.source,r.translation]),[1,3].map(i=>[q.lines[i],q.result[i]]));
 assert.equal(reading.projectKnownAdjacentProductReading({...req,section:q}),q);assert.deepEqual(q,old);
 assert.equal(q.lines[0],'UltraSOLV');assert.equal(q.lines[2],'Mira…');assert.equal(q.unresolved[2],true);assert.equal(q.imageReview.graphicSourceUnknown,1);assert.equal(q.imageReview.untranslated,1);
 assert.equal(labels.adjacentProductLabelReading('rgba:451x424:'+'0'.repeat(64)),null);
 if(process.env.FO01_PRODUCT_SOURCE_FIXTURE){
  const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),bytes=await readFile(process.env.FO01_PRODUCT_SOURCE_FIXTURE);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),req.doc.fileDigest);
  const i=req.named.findIndex(x=>x.width===451&&x.height===424),placement=req.named[i],source=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),rawImage={ref:'675R',width:451,height:424},args={source,page:1,placement,rawImage,raster:req.raster,current:()=>true};
  const proof=await labels.bindAdjacentProductLabelArtwork(args);assert.deepEqual(proof?.rows,record.rows);assert.equal(proof.current(),true);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
  assert.equal(await labels.bindAdjacentProductLabelArtwork({...args,rawImage:{...rawImage,ref:'674R'}}),null);
  assert.equal(await labels.bindAdjacentProductLabelArtwork({...args,current:()=>false}),null);
  assert.equal(await labels.bindAdjacentProductLabelArtwork({...args,raster:[...req.raster,placement.anchor]}),null);
 }
});
test('three more independently observed source packages reuse exact existing and missing headings without deleting uncertain print',async()=>{
 const cases=[
 ['foamtec-26',1,[0,1,7],['MiraWIPE Wiper','UltraSOLV Sponge','UltraSOLV ScrubPAD'],['MiraWIPE 高纖無塵布','UltraSOLV 無塵清潔海綿','UltraSOLV ScrubPAD 研磨墊'],640,480,'62R'],
 ['foamtec-28',1,[3,4,5],['UltraSOLV Wipers','MiraWIPE Wipers','UltraSOLV Sponge'],['UltraSOLV 無塵泡棉擦拭片','MiraWIPE 高纖無塵布','UltraSOLV 無塵清潔海綿'],535,405,'60R'],
 ['foamtec-22',2,[0],['Wiper'],['擦拭布'],622,484,'5R']
 ];
 const labels=await import('../src/reviewed-adjacent-product-label.mjs');
 for(const [id,page,indices,sources,targets,w,h,ref] of cases){
  const req=fixture(id,page),q=reading.projectKnownAdjacentWordmarkReading(req),r=reading.projectKnownAdjacentProductReading({...req,section:q});
  assert.deepEqual(indices.map(i=>r.lines[i]),sources,id);assert.deepEqual(indices.map(i=>r.result[i]),targets,id);
  assert.equal(r.imageReview.graphicSourceUnknown,1);assert.ok(indices.every(i=>!r.unresolved[i]));
  if(id==='foamtec-26'){assert.deepEqual(r.lines,q.lines);assert.deepEqual(r.unresolved,q.unresolved);assert.deepEqual(r.imageReview,q.imageReview);assert.deepEqual(r.result.filter((_,i)=>i!==7),q.result.filter((_,i)=>i!==7));}
  else assert.equal(r.imageReview.labels,indices.at(-1)+1);
  assert.equal(labels.adjacentProductLabelDimensions(w,h,r),true);
  const unrelated={...r,result:r.result.map((t,i)=>i===indices[0]?'未關聯的文字':t)};assert.equal(labels.adjacentProductLabelDimensions(w,h,unrelated),false);
  const bad=fixture(id,page),old=reading.projectKnownAdjacentWordmarkReading(bad);old.result[0]='使用者修正';assert.equal(reading.projectKnownAdjacentProductReading({...bad,section:old}),old);
  const altered=fixture(id,page),z=reading.projectKnownAdjacentWordmarkReading(altered);altered.named.find(x=>x.width===w&&x.height===h).operatorIndex++;assert.equal(reading.projectKnownAdjacentProductReading({...altered,section:z}),z);
  if(process.env.ORDINARY_CURRENT_FOOTER_FIXTURES){
   const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),bytes=await readFile(process.env.ORDINARY_CURRENT_FOOTER_FIXTURES+'/'+id+'.pdf');assert.equal(createHash('sha256').update(bytes).digest('hex'),req.doc.fileDigest);
   const placement=req.named.find(x=>x.width===w&&x.height===h),source=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),rawImage={ref,width:w,height:h};
   const proof=await labels.bindAdjacentProductLabelArtwork({source,page,placement,rawImage,raster:req.raster,current:()=>true});assert.deepEqual(proof?.rows.map(x=>x.translation),targets);assert.equal(proof?.paintAuthority,false);
   assert.equal(await labels.bindAdjacentProductLabelArtwork({source,page,placement,rawImage:{...rawImage,ref:'99999R'},raster:req.raster,current:()=>true}),null);
  }
 }
});

function rotateFixture(page){const req=fixture('foamtec-04',page),p=catalogue.pages.find(x=>x.id==='foamtec-04'&&x.page===page);const orthogonal=p.sourceOwners.map((o,i)=>({operatorIndex:o.operatorIndex,width:req.named[i].width,height:req.named[i].height,matrix:o.matrix.slice(),name:'img'+i})),upright=[];req.doc.namedRasterOwnersAt=()=>upright;req.doc.orthogonalRasterOwnersAt=()=>orthogonal;return {...req,orthogonal};}
test('actual orthogonal Fo04 retained wordmark projects exact four split OCR rows as one independently verified three-band source, without granting page or paint authority',()=>{
 for(const page of [1,6,11]){
  const req=rotateFixture(page),old=structuredClone(req.section);assert.equal(req.doc.sections[page-1].view.rotation,90);
  const got=reading.projectKnownAdjacentWordmarkReading(req);
  assert.deepEqual(got.lines,['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces']);
  assert.deepEqual(got.result,['豐美國際','Wilshire 污染管制部','清潔關鍵表面']);
  assert.deepEqual(got.unresolved,[false,false,false]);assert.equal(got.imageReview.graphicSourceUnknown,1);assert.equal(got.imageReview.labels,3);assert.equal(got.imageReview.unplaced,3);assert.deepEqual(req.section,old);
  for(const mutate of [v=>v.doc.sections[page-1].view.rotation=0,v=>v.current=()=>false,v=>v.section.result[0]='自訂詞',v=>v.section.unresolved[1]=true,v=>v.orthogonal.find(x=>x.width===293&&x.height===144).matrix[4]++,v=>v.raster.push(v.raster.find((b,i)=>v.named[i].width===293).slice())]){
   const bad=rotateFixture(page);mutate(bad);assert.equal(reading.projectKnownAdjacentWordmarkReading(bad),bad.section);
  }
 }
});

test('manual fresh bundled source and lazy source share one exact graphic projection before image storage',async()=>{
 const {readFile}=await import('node:fs/promises');const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');const i=app.indexOf('if(data.savedSection){'),j=app.indexOf('let publicImageToken',i),branch=app.slice(i,j);
 assert.equal(typeof reading.projectCanonicalBundledImageSource,'function');assert.match(branch,/data\.bundledSourceReading\?\.current\(\).*?projectCanonicalBundledImageSource\(/su);assert.match(branch,/store\(index,projected,/u);
 const req=rotateFixture(1),got=reading.projectCanonicalBundledImageSource(req);assert.equal(got.lines[0],'Foamtec International');assert.equal(got.imageReview.graphicSourceUnknown,1);const bad={...req,current:()=>false};assert.equal(reading.projectCanonicalBundledImageSource(bad),req.section);
});

test('actual Fo04 rotated artwork uses orthogonal native roster matrix, not nonexistent upright anchor',()=>{
 for(const page of [1,6,11]){
  const req=fixture('foamtec-04',page),p=catalogue.pages.find(x=>x.id==='foamtec-04'&&x.page===page),orthogonal=p.sourceOwners.map((o,i)=>({operatorIndex:o.operatorIndex,width:req.named[i].width,height:req.named[i].height,matrix:o.matrix.slice(),name:'img'+i}));
  const upright=[];req.doc.namedRasterOwnersAt=()=>upright;req.doc.orthogonalRasterOwnersAt=()=>orthogonal;
  const got=reading.projectCanonicalBundledImageSource(req);assert.equal(got.lines[0],'Foamtec International');assert.equal(got.result[0],'豐美國際');assert.equal(got.imageReview.graphicSourceUnknown,1);
  const logo=orthogonal.find(o=>o.width===293&&o.height===144);logo.matrix[4]+=.1;assert.equal(reading.projectCanonicalBundledImageSource(req),req.section);logo.matrix[4]-=.1;
  orthogonal.push({...logo,matrix:logo.matrix.slice()});assert.equal(reading.projectCanonicalBundledImageSource(req),req.section);
 }
});

// Focused exact source-only fixture, no PDF rasterization/OCR. Existing CI
// canonical local fixture can supply the same owned PDF path.
test('real Fo04 original PDF.js orthogonal roster and independent source artwork closure use exact edition and per-page native source proof',async()=>{
 const file=process.env.FO04_ORIGINAL_SOURCE??(process.env.ORDINARY_CURRENT_FOOTER_FIXTURES?process.env.ORDINARY_CURRENT_FOOTER_FIXTURES+'/foamtec-04.pdf':null);if(!file)return;
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{rasterBounds}=await import('../src/pdf-image-bounds.mjs'),{sourceGraphicInventory}=await import('../src/source-graphic-inventory.mjs'),{PDFDocument,PDFName}=await import('pdf-lib');const bytes=await readFile(file),H=data=>createHash('sha256').update(data).digest('hex'),task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS}),rawPdf=await PDFDocument.load(bytes);
 try{const pdf=await task.promise;for(let page=1;page<=pdf.numPages;page++){
  const req=fixture('foamtec-04',page),proof=orthogonalReview.pages.find(q=>q.page===page);assert.equal(H(bytes),req.doc.fileDigest);const source=await pdf.getPage(page),upright=[],orthogonal=[],paint=[];assert.equal(source.rotate,90);
  const [op,raw,ann]=await Promise.all([source.getOperatorList(),source.getTextContent(),source.getAnnotations({intent:'any'})]),v=source.getViewport({scale:1});
  const raster=rasterBounds(op,OPS,{onUprightNamed:o=>upright.push(o),onOrthogonalNamed:o=>{if(Math.abs(o.matrix[0])<1e-7&&Math.abs(o.matrix[3])<1e-7)orthogonal.push(o);},onRasterPaint:r=>paint.push(r)});
  const inv=sourceGraphicInventory(op,OPS,raster,paint,ann.length,{items:raw.items,viewBox:v.viewBox,rotation:v.rotation,annotations:ann});
  req.doc.rasterAt=()=>raster;req.doc.namedRasterOwnersAt=()=>upright;req.doc.orthogonalRasterOwnersAt=()=>orthogonal;req.doc.graphicInventoryAt=()=>inv;
  assert.ok(orthogonal.some(o=>o.width===293&&o.height===144));assert.ok(!upright.some(o=>o.width===293&&o.height===144));
  if(proof){
   assert.deepEqual(inv,proof.inventory);const r=rawPdf.getPage(page-1).node.Resources().lookup(PDFName.of('XObject'));assert.equal(r.entries().length,proof.owners.length);
   for(const o of proof.owners){const ref=r.get(PDFName.of(o.resource.slice(1)));assert.equal(ref.toString(),o.ref);assert.equal(H(rawPdf.context.lookup(ref).contents),o.rawSHA);}
   const vectors=op.fnArray.flatMap((n,i)=>n===OPS.constructPath?[{operatorIndex:i,draw:op.argsArray[i]?.[0],commands:Array.from(op.argsArray[i]?.[1]?.[0]??[]),bounds:Array.from(op.argsArray[i]?.[2]??[])}]:[]);
   assert.equal(H(JSON.stringify(vectors)),proof.vectorReview.sourcePathSHA);
  }
  const result=reading.projectCanonicalBundledImageSource(req);assert.equal(result.lines[0],'Foamtec International');assert.equal(result.imageReview.graphicSourceUnknown,proof?0:1);source.cleanup();
 }}finally{await task.destroy();}
});

test('orthogonal original whole graphic roster closes only independently reviewed no-text photos and the actual wordmark',()=>{
 const approved=[1,2,3,4,5,7,8,9];
 for(const page of [...approved,6,10,11]){
  const req=rotateFixture(page),row=catalogue.pages.find(r=>r.id==='foamtec-04'&&r.page===page);
  const inventory=orthogonalReview.pages.find(r=>r.page===page)?.inventory??{vector:true,annotation:false,annotationCount:0,annotationUnknown:false,rasterCount:7,tiny:1,unboundRaster:false,needsQuickScan:true};
  req.doc.graphicInventoryAt=()=>inventory;const got=reading.projectCanonicalBundledImageSource(req);assert.equal(got.imageReview.graphicSourceUnknown,approved.includes(page)?0:1);
  if(!approved.includes(page))continue;
  // Independent other photo matrix mutation must not clear whole source,
  // even though the canonical wordmark itself remains readable.
  req.orthogonal.find(q=>q.width===640).matrix[4]++;assert.equal(reading.projectCanonicalBundledImageSource(req).imageReview.graphicSourceUnknown,1);
 }
});

test('rotated mounted adjacent caption retains actual raw source and target rectangle geometry',()=>{const v={convertToPdfPoint:(x,y)=>[y/2,x/2]};assert.deepEqual(visual.actualAdjacentArtworkPdfRect(v,[80,20,240,120]),[10,40,60,120]);assert.equal(visual.actualAdjacentArtworkPdfRect(v,[80,20,40,120]),null);});

test('fresh derived current orthogonal original graphic roster reuses eight independently approved scopes without archived OCR or target frame',async()=>{
 const {hasFreshReviewedGraphicSourcePage,readFreshReviewedGraphicSource,readFreshReviewedGraphicSourceCoverage}=await import('../src/fresh-reviewed-graphic-source.mjs');
 const approved=[1,2,3,4,5,7,8,9];
 const make=page=>{const req=rotateFixture(page),p=orthogonalReview.pages.find(x=>x.page===page),inv=p?.inventory??{vector:true,annotation:false,annotationCount:0,annotationUnknown:false,rasterCount:7,tiny:1,unboundRaster:false,needsQuickScan:true};req.doc.graphicInventoryAt=()=>inv;return req;};
 const run=req=>readFreshReviewedGraphicSource({doc:req.doc,page:req.page,bytes:req.bytes,current:req.current,overridden:()=>false,revision:[1]});
 for(const page of approved){const req=make(page);assert.equal(hasFreshReviewedGraphicSourcePage(req.doc.fileDigest,page),true);const r=run(req);assert.ok(r?.current(),'current exact source roster page '+page);assert.equal(r.section.imageReview.graphicSourceUnknown,0);assert.equal(r.section.imageReview.labels,3);assert.deepEqual(r.section.lines,['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces']);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
 const coverage=readFreshReviewedGraphicSourceCoverage(r.section,{doc:req.doc,page,revision:[1]});assert.ok(coverage?.current());assert.equal(coverage.reviewedCount,7);assert.equal(coverage.complete,true);
 req.orthogonal[0].matrix[4]++;assert.equal(r.current(),false);assert.equal(run(req),null);}
 for(const page of [6,10,11]){const req=make(page);assert.equal(hasFreshReviewedGraphicSourcePage(req.doc.fileDigest,page),false);assert.equal(run(req),null);}
 for(const mutate of [req=>req.doc.fileDigest='a'.repeat(64),req=>req.doc.sections[req.page-1].view.rotation=0,req=>req.orthogonal.push({...req.orthogonal[0]}),req=>req.raster[0][0]++,req=>req.current=()=>false]){const req=make(1);mutate(req);assert.equal(run(req),null);}
 const req=make(1);assert.equal(readFreshReviewedGraphicSource({doc:req.doc,page:1,bytes:req.bytes,current:()=>true,overridden:s=>s==='Foamtec International',revision:[1]}),null);
});

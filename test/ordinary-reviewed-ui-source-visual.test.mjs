import test from 'node:test';
import assert from 'node:assert/strict';
import sources from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import * as fresh from '../src/fresh-reviewed-graphic-source.mjs';
test('current independently approved UI cell note issues source-position token only with exact current source roster',()=>{
 const s=sources.entries.find(r=>r.id==='asml-cornell-job-programming'&&r.page===1),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const req={doc,page:1,bytes:p.rawBytes,current:()=>true,overridden:()=>false},reading=fresh.readFreshReviewedGraphicSource(req);assert.ok(reading?.current());
 assert.equal(typeof fresh.readFreshReviewedUISourceCells,'function');
 const token=fresh.readFreshReviewedUISourceCells(reading.section,{doc,page:1});assert.ok(token?.current());assert.equal(token.owners[0].cells.length,20);assert.equal(token.owners[0].operatorIndex,106);assert.equal(token.owners[0].cells[0].source,'PAS5500 Dialogue(8.9.0) - Main Menu');assert.deepEqual(token.owners[0].cells[0].assetBox,[235,4,590,19]);
 assert.equal(token.paintAuthority,false);assert.equal(token.saveAuthority,false);assert.equal(fresh.readFreshReviewedUISourceCells(structuredClone(reading.section),{doc,page:1}),null);
 named[0].anchor[0]++;assert.equal(token.current(),false);named[0].anchor[0]--;assert.equal(token.current(),false);
});

test('source raster identity is exact decoded RGB/RGBA and actual local ink cannot overwrite protected pixels',async()=>{
 const {verifyReviewedUISourceAsset,composeReviewedUICell,currentReviewedUICellBox}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const {createHash}=await import('node:crypto'),H=b=>createHash('sha256').update(b).digest('hex');
 const rgba=Uint8Array.of(255,255,255,255,10,10,10,255,255,255,255,255),rgb=Uint8Array.of(255,255,255,10,10,10,255,255,255),owner={width:3,height:1,ref:'7R',rgbaSHA:H(rgba),originalRGBSHA:H(rgb),anchor:[10,20,40,30]};
 assert.deepEqual(await verifyReviewedUISourceAsset(owner,{width:3,height:1,ref:'7R',data:rgb}),rgba);
 assert.equal(await verifyReviewedUISourceAsset(owner,{width:3,height:1,ref:'8R',data:rgb}),null);
 const foreign=rgb.slice();foreign[3]++;assert.equal(await verifyReviewedUISourceAsset(owner,{width:3,height:1,ref:'7R',data:foreign}),null);
 const backdrop={color:[255,255,255,255],mask:Uint8Array.of(0,1,1)},target=Uint8Array.of(0,0,0,0,0,0,0,0,0,0,0,255),out=composeReviewedUICell(rgba,target,backdrop);assert.deepEqual(out,new Uint8ClampedArray([255,255,255,255,255,255,255,255,0,0,0,255]));
 target[3]=255;assert.equal(composeReviewedUICell(rgba,target,backdrop),null);
 assert.deepEqual(currentReviewedUICellBox(owner,{assetBox:[1,0,2,1]},{rotation:0,convertToViewportPoint:(x,y)=>[x,100-y]}),[20,70,30,80]);
});

test('UI source occurrence metadata survives the actual capture and rejects foreign or falsely native receipt',async()=>{
 const {validateCompletedVisualLayoutMetadata,captureVisualDraftLayoutMetadata}=await import('../src/reviewed-results-pack.mjs');
 const record={page:1,kind:'reviewed-ui-source-cell',state:'ocr-image-text-replaced',source:'Accept',translation:'接受',sourceRowOrdinal:1,sourceOperatorIndex:106,sourceBox:[10,20,30,40],anchor:[0,0,80,90],box:[10,20,30,40],previewOnly:true,saveVerified:false};
 assert.deepEqual(validateCompletedVisualLayoutMetadata(captureVisualDraftLayoutMetadata([record]),1),[record]);
 for(const bad of [{...record,sourceOperatorIndex:-1},{...record,saveVerified:true},{...record,kind:'generic'},{...record,anchor:[0,0,0,1]}])assert.equal(validateCompletedVisualLayoutMetadata([bad],1),null);
});

test('current completion binds duplicate UI words to their exact source operator and cell ordinal; one paint cannot satisfy a second cell',async()=>{
 const {reviewedUISourceCellRect}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{ordinaryVisualPageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const s=sources.entries.find(r=>r.id==='asml-cornell-job-programming'&&r.page===4),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const result=fresh.readFreshReviewedGraphicSource({doc,page:4,bytes:p.rawBytes,current:()=>true,overridden:()=>false}),image=result.section,ui=fresh.readFreshReviewedUISourceCells(image,{doc,page:4}),owner=ui.owners[0],twins=owner.cells.filter(c=>c.source==='Mark');
 assert.equal(twins.length,2);assert.equal(twins[0].target,twins[1].target);
 const cell=twins[0],sourceBox=reviewedUISourceCellRect(owner,cell),record={page:4,source:cell.source,translation:cell.target,state:'ocr-image-text-replaced',kind:'reviewed-ui-source-cell',previewOnly:true,saveVerified:false,sourceRowOrdinal:cell.ordinal,sourceOperatorIndex:owner.operatorIndex,sourceBox,anchor:owner.anchor,box:sourceBox};
 const body={lines:[],result:[],unresolved:[]},frame={page:4,sourceSHA:p.rawSHA,rows:[],layout:[record],overflow:[],sourceOnly:true,saveVerified:false,current:()=>true};
 const check=()=>ordinaryVisualPageEvidence(4,frame,body,image,0,[],[],doc.sections[3],doc).imagePlacementMissing;
 assert.equal(check().includes(cell.ordinal),false);assert.equal(check().includes(twins[1].ordinal),true);
 frame.layout=[{...record,sourceOperatorIndex:owner.operatorIndex+1}];assert.equal(check().includes(cell.ordinal),true);
 frame.layout=[record,record];assert.equal(check().includes(cell.ordinal),true);
 frame.layout=[{...record,box:[0,0,10,10]}];assert.equal(check().includes(cell.ordinal),true);
});

test('authenticated tiny source crop uses actual positive ink and clean edge, not legacy absolute dimensions/count',async()=>{
 const {ordinaryFlatLabelBackdrop,reviewedUISourceCellBackdrop:reviewed}=await import('../src/ordinary-direct-flat-label-visual.mjs'),reviewedUISourceCellBackdrop=reviewed??ordinaryFlatLabelBackdrop;
 const w=7,h=5,rgba=new Uint8Array(w*h*4).fill(255);
 for(const [x,y] of [[2,2],[3,2],[4,2]])rgba.set([20,20,20,255],(y*w+x)*4);
 assert.equal(ordinaryFlatLabelBackdrop(rgba,w,h),null);
 const proof=reviewedUISourceCellBackdrop(rgba,w,h);assert.ok(proof);assert.equal(proof.ink,3);
 const empty=new Uint8Array(w*h*4).fill(255);assert.equal(reviewedUISourceCellBackdrop(empty,w,h),null);
 const wrong=rgba.slice();wrong.set([0,0,255,255],(2*w+3)*4);assert.equal(reviewedUISourceCellBackdrop(wrong,w,h),null);
 const transparent=rgba.slice();transparent[3]=0;assert.equal(reviewedUISourceCellBackdrop(transparent,w,h),null);
 const edge=rgba.slice();for(let y=0;y<2;y++)for(let x=0;x<w;x++)edge.set([0,0,0,255],(y*w+x)*4);assert.equal(reviewedUISourceCellBackdrop(edge,w,h),null);
});

test('mounted UI route resolves resource name from actual display list, never inventory extraction intent',async()=>{
 const {currentReviewedUIDisplayOwners}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const {namedUprightRasterPlacements,rasterBounds}=await import('../src/pdf-image-bounds.mjs');
 const OPS={save:1,restore:2,transform:3,paintImageXObject:4};
 const inv={fnArray:[1,3,4,2],argsArray:[null,[50,0,0,30,20,70],['img_inventory',140,84],null]},display={...inv,argsArray:[null,[50,0,0,30,20,70],['img_display',140,84],null]};
 const chosen=currentReviewedUIDisplayOwners?.(display,OPS)??{placements:namedUprightRasterPlacements(inv,OPS),rasters:rasterBounds(inv,OPS)};
 const store=new Map([['img_display',{ref:'7R',width:140,height:84}]]);
 assert.deepEqual(chosen.rasters,[[20,70,70,100]]);
 assert.equal(chosen.placements[0].operatorIndex,2);
 assert.equal(store.get(chosen.placements[0].name)?.ref,'7R');
 assert.equal(store.get(namedUprightRasterPlacements(inv,OPS)[0].name),undefined);
 assert.equal(currentReviewedUIDisplayOwners(null,OPS),null);
});

test('PDF.js transferable VideoFrame carries display dimensions; exact decoded source still mandatory',async()=>{
 const {verifyReviewedUISourceAsset}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{createHash}=await import('node:crypto'),H=b=>createHash('sha256').update(b).digest('hex');
 const rgba=Uint8Array.of(18,40,80,255,200,180,90,255),rgb=Uint8Array.of(18,40,80,200,180,90),owner={width:2,height:1,ref:'10R',rgbaSHA:H(rgba),originalRGBSHA:H(rgb)};
 const transfer={displayWidth:2,displayHeight:1},image={width:2,height:1,ref:'10R',data:null,bitmap:transfer};
 let shown=rgba;
 const createCanvas=(w,h)=>({width:w,height:h,getContext:()=>({drawImage(bitmap,x,y){assert.equal(bitmap,transfer);assert.deepEqual([x,y],[0,0]);},getImageData(){return {data:shown};}})});
 assert.deepEqual(await verifyReviewedUISourceAsset(owner,image,createCanvas),rgba);
 shown=rgba.slice();shown[0]++;assert.equal(await verifyReviewedUISourceAsset(owner,image,createCanvas),null);
 assert.equal(await verifyReviewedUISourceAsset(owner,{...image,bitmap:{...transfer,displayWidth:1}},createCanvas),null);
 assert.equal(await verifyReviewedUISourceAsset(owner,{...image,ref:'9R'},createCanvas),null);
});

test('exact reviewed UI edition selects canonical software decoder and genuine DCT source gives both decoded hashes',async()=>{
 const {PDFDocument}=await import('pdf-lib'),{createCanvas}=await import('@napi-rs/canvas'),{getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {verifyReviewedUISourceAsset,currentReviewedUIDisplayOwners}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{createHash}=await import('node:crypto'),H=b=>createHash('sha256').update(b).digest('hex');
 const edition=sources.entries.find(r=>r.id==='asml-cornell-job-programming'&&r.page===4).edition;
 const options=fresh.reviewedUISourceDecoderOptions(edition);
 assert.deepEqual(options,{isOffscreenCanvasSupported:false,isImageDecoderSupported:false});
 assert.deepEqual(fresh.reviewedUISourceDecoderOptions('f'.repeat(64)),{});
 assert.deepEqual(fresh.reviewedUISourceDecoderOptions(null),{});
 const w=23,h=17,c=createCanvas(w,h),g=c.getContext('2d');g.fillStyle='#eee';g.fillRect(0,0,w,h);g.fillStyle='#1c39aa';g.fillRect(2,3,11,8);g.fillStyle='#171717';g.fillRect(9,7,7,4);
 const raw=await PDFDocument.create(),p=raw.addPage([100,100]),j=await raw.embedJpg(c.toBuffer('image/jpeg'));p.drawImage(j,{x:20,y:30,width:46,height:34});
 const t=getDocument({data:await raw.save(),...options,isEvalSupported:false,useSystemFonts:false,verbosity:0});
 try{
  const doc=await t.promise,page=await doc.getPage(1),owners=currentReviewedUIDisplayOwners(await page.getOperatorList(),OPS),[n]=owners.placements;assert.equal(owners.placements.length,1);assert.deepEqual(n.anchor,[20,30,66,64]);
  const store=n.name.startsWith('g_')?page.commonObjs:page.objs,image=store.has(n.name)?store.get(n.name):await new Promise(resolve=>store.get(n.name,resolve));
  assert.equal(image.bitmap,undefined);assert.equal(image.data.length,w*h*3);
  const rgb=new Uint8Array(image.data),rgba=Uint8Array.from({length:w*h*4},(_,i)=>i%4===3?255:rgb[Math.floor(i/4)*3+i%4]);
  const owner={width:w,height:h,ref:String(image.ref),rgbaSHA:H(rgba),originalRGBSHA:H(rgb)};
  assert.deepEqual(await verifyReviewedUISourceAsset(owner,image,createCanvas),rgba);
  const wrong=rgb.slice();wrong[0]^=1;const stages=[];assert.equal(await verifyReviewedUISourceAsset(owner,{...image,data:wrong},createCanvas,s=>stages.push(s)),null);assert.deepEqual(stages,['resource-rgba-rgb-held']);
 }finally{await t.destroy();c.width=c.height=0;}
});

test('source-reviewed text-only red foreground preserves authored local backing and refuses actual unrelated edge',async()=>{
 const {reviewedOriginalUITextBackdrop:measured,composeReviewedUICell}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{reviewedUISourceCellBackdrop}=await import('../src/ordinary-direct-flat-label-visual.mjs'),w=9,h=7,bg=[244,246,243,255],ink=[230,10,24,255];
 const a=Uint8Array.from({length:w*h*4},(_,i)=>bg[i%4]);for(const [x,y]of [[3,2],[4,2],[5,2],[4,3]])a.set(ink,(y*w+x)*4);
 const role={role:'flat-red-source-text-only',backgroundRGB:bg.slice(0,3),inkRGB:ink.slice(0,3)},input={role,raw:a,rawWidth:w,rawHeight:h,display:a,width:w,height:h};
 assert.equal(reviewedUISourceCellBackdrop(a,w,h),null);
 const result=measured?.(input)??reviewedUISourceCellBackdrop(a,w,h);assert.ok(result);assert.deepEqual(result.inkColor,ink.slice(0,3));
 const mask=new Uint8Array(a.length);mask.set(ink,(4*w+3)*4);const out=composeReviewedUICell(a,mask,result);assert.ok(out);assert.deepEqual(Array.from(out.subarray((2*w+3)*4,(2*w+4)*4)),bg);assert.deepEqual(Array.from(out.subarray((4*w+3)*4,(4*w+4)*4)),ink);
 const edge=a.slice();for(let x=0;x<w;x++)edge.set([20,20,20,255],x*4);
 assert.equal(measured({...input,display:edge}),null);assert.equal(measured({...input,raw:edge}),null);
 assert.equal(measured({...input,role:{...role,backgroundRGB:[1,2,3]}}),null);
 assert.equal(measured({...input,role:{...role,inkRGB:[1,2,3]}}),null);
 const pure=Uint8Array.from(a,(_,i)=>bg[i%4]);assert.equal(measured({...input,display:pure}),null);
});

test('source-reviewed row backing preserves exact bilateral edges and refuses unknown gradient or clipped foreign target',async()=>{
 const {reviewedOriginalUITextBackdrop:measured,composeReviewedUICell}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),w=9,h=7,ink=[10,15,20,255];
 const a=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++)a.set([175+y,196+y,228+y,255],(y*w+x)*4);
 a.set(ink,(2*w+3)*4);a.set(ink,(3*w+3)*4);
 const input={role:{role:'row-backed-dark-source-text-only',inkRGB:ink.slice(0,3)},raw:a,rawWidth:w,rawHeight:h,display:a,width:w,height:h};
 const backing=measured(input);assert.ok(backing);
 const target=new Uint8Array(a.length);target.set(ink,(3*w+4)*4);const out=composeReviewedUICell(a,target,backing);assert.ok(out);
 for(let y=0;y<h;y++)for(const x of [0,w-1])assert.deepEqual(Array.from(out.subarray((y*w+x)*4,(y*w+x+1)*4)),Array.from(a.subarray((y*w+x)*4,(y*w+x+1)*4)));
 const wrong=a.slice();wrong[(2*w)*4]++;assert.equal(measured({...input,display:wrong}),null);assert.equal(measured({...input,raw:wrong}),null);
 target.set(ink,(3*w)*4);assert.equal(composeReviewedUICell(a,target,backing),null);
});

test('reviewed title row backing restores local bright compression fringe without sacrificing authored bold text fit',async()=>{
 const {reviewedOriginalUITextBackdrop,composeReviewedUICell}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{reviewedUISourceCellBackdrop}=await import('../src/ordinary-direct-flat-label-visual.mjs');
 const w=25,h=9,ink=[0,1,0,255],a=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)a.set(y===h-1?[242,244,241,255]:[221,223,220,255],(y*w+x)*4);
 for(let x=3;x<10;x++)a.set(ink,(3*w+x)*4);a.set([255,255,255,255],(4*w+15)*4);
 const legacy=reviewedUISourceCellBackdrop(a,w,h);assert.ok(legacy);assert.equal(legacy.mask[4*w+15],0);
 const target=new Uint8Array(a.length);target.set(ink,(4*w+15)*4);
 assert.equal(composeReviewedUICell(a,target,legacy),null,'old target placement had to shrink away from actual source-cell compression fringe');
 const scoped=reviewedOriginalUITextBackdrop({role:{role:'row-backed-dark-source-text-only',inkRGB:ink.slice(0,3),sourceWeight:'bold'},raw:a,rawWidth:w,rawHeight:h,display:a,width:w,height:h});
 assert.equal(scoped.sourceWeight,'bold');const out=composeReviewedUICell(a,target,scoped);assert.ok(out);assert.deepEqual(Array.from(out.subarray((4*w+15)*4,(4*w+16)*4)),ink);
 assert.deepEqual(Array.from(out.subarray((h-1)*w*4)),Array.from(a.subarray((h-1)*w*4)),'measured title bottom bevel is unchanged');
 const foreign=a.slice();foreign[(2*w)*4]++;assert.equal(reviewedOriginalUITextBackdrop({role:{role:'row-backed-dark-source-text-only',inkRGB:ink.slice(0,3),sourceWeight:'bold'},raw:a,rawWidth:w,rawHeight:h,display:foreign,width:w,height:h}),null);
});

test('exact reviewed flat dark legend preserves an authored top divider and left source origin instead of shrinking around JPEG fringe',async()=>{
 const {reviewedOriginalUITextBackdrop,composeReviewedUICell}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{reviewedUISourceCellBackdrop}=await import('../src/ordinary-direct-flat-label-visual.mjs');
 const w=26,h=9,bg=[230,230,211,255],ink=[2,1,0,255],a=Uint8Array.from({length:w*h*4},(_,i)=>bg[i%4]);
 for(let x=0;x<w;x++)a.set([142,143,134,255],x*4);
 for(let x=3;x<10;x++)a.set(ink,(3*w+x)*4);a.set([255,255,255,255],(4*w+12)*4);
 const role={role:'flat-dark-source-text-only',backgroundRGB:bg.slice(0,3),inkRGB:ink.slice(0,3),sourceWeight:'bold',sourceAlignment:'left'},args={role,raw:a,rawWidth:w,rawHeight:h,display:a,width:w,height:h};
 const legacy=reviewedUISourceCellBackdrop(a,w,h),target=new Uint8Array(a.length);target.set(ink,(4*w+12)*4);
 assert.ok(!legacy||composeReviewedUICell(a,target,legacy)===null,'old generic route cannot use actual faint compression fringe');
 const proof=reviewedOriginalUITextBackdrop({...args,protectedTop:1});assert.ok(proof);assert.equal(proof.sourceInkLeft,3);assert.equal(proof.sourceAlignment,'left');
 const out=composeReviewedUICell(a,target,proof);assert.ok(out);assert.deepEqual(Array.from(out.slice(0,w*4)),Array.from(a.slice(0,w*4)));
 target.set(ink,5*4);assert.equal(composeReviewedUICell(a,target,proof),null);
 assert.equal(reviewedOriginalUITextBackdrop(args),null,'actual top boundary may not be mistaken for glyph');
 const foreign=a.slice();for(let y=0;y<h;y++)foreign.set([30,30,30,255],(y*w+w-1)*4);
 assert.equal(reviewedOriginalUITextBackdrop({...args,display:foreign,protectedTop:1}),null);
});

test('source-owned flat legend reflows whole ordered color meanings, not unreadable independent text cells',async()=>{
 const {layoutReviewedUILegend,layoutReviewedUITitle}=await import('../src/ordinary-reviewed-ui-legend-layout.mjs');
 const {createCanvas}=await import('@napi-rs/canvas');
 const s=createCanvas(6,6),g=s.getContext('2d'),colors=['#777','#000','#00bcd4'];
 const members=colors.map((color,i)=>{g.fillStyle=color;g.fillRect(0,0,6,6);return {ordinal:i,target:['區域','未選取','已選取曝光'][i],swatch:g.getImageData(0,0,6,6)};});
 const q=layoutReviewedUILegend({regions:[[10,10,210,36]],members,createCanvas,font:'sans-serif',backgroundRGB:[242,243,212]});
 assert.ok(q);assert.deepEqual(q.rows.map(r=>r.ordinal),[0,1,2]);assert.ok(q.size>7,'actual larger group geometry permits readability without a font acceptance threshold');
 for(const [i,r] of q.rows.entries()){const [x,y]=r.swatchXY,idx=((y-q.bounds[1])*q.image.width+x-q.bounds[0])*4;assert.deepEqual(Array.from(q.image.data.subarray(idx,idx+4)),Array.from(members[i].swatch.data.subarray(0,4)));}
 assert.equal(layoutReviewedUILegend({regions:[[10,10,210,36],[20,20,40,40]],members,createCanvas,font:'sans-serif',backgroundRGB:[242,243,212]}),null);
 const title={regions:[[0,0,60,10],[65,10,120,50]],members:[{ordinal:1,target:'待選取曝光的標記',phrases:['待選取','曝光的標記']}],createCanvas,font:'sans-serif',backgroundRGB:[242,243,212]};
 const t=layoutReviewedUITitle(title);assert.ok(t);assert.deepEqual(t.rows[0].box,title.regions[1]);assert.equal(layoutReviewedUITitle({...title,members:[{...title.members[0],phrases:['曝光的標記']}]}),null);
 const button=layoutReviewedUITitle({regions:[[10,10,43,24]],members:[{ordinal:5,target:'下一個',phrases:['下一個']}],createCanvas,font:'sans-serif',backgroundRGB:[245,247,244],value:true,align:'center',inkRGB:[232,32,61]});assert.ok(button);
 assert.ok(button.image.data.some((v,i)=>i%4===0&&v>Math.max(button.image.data[i+1],button.image.data[i+2])));
 assert.equal(layoutReviewedUITitle({...title,inkRGB:[999,32,61]}),null);
 s.width=s.height=0;
});

test('sampled authored UI row gradient uses two exact independent matching strips, not inferred flat color',async()=>{
 const {sampledReviewedUIRowBackdrop,composeReviewedUICell}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const role={role:'sampled-row-source-text-only',polarity:'dark',inkRGB:[0,0,0]},raw=Uint8Array.of(0,0,0,255),make=(rows)=>({width:2,height:2,data:Uint8Array.from(rows.flatMap(v=>[...v,...v]))}),a=[220,230,240,255],b=[190,200,210,255],strip=make([a,b]),display=Uint8Array.from([...a,0,0,0,255,...b,...b]);
 const args={role,raw,display,width:2,height:2,rawStrips:[strip,strip],displayStrips:[strip,strip]},back=sampledReviewedUIRowBackdrop(args);assert.ok(back);assert.deepEqual(Array.from(back.pixelColors),[...a,...a,...b,...b]);
 assert.equal(sampledReviewedUIRowBackdrop({...args,displayStrips:[strip,make([a,a])]}),null);
 const bad=make([a,b]);bad.data[4]--;assert.equal(sampledReviewedUIRowBackdrop({...args,rawStrips:[strip,bad]}),null);
 assert.equal(sampledReviewedUIRowBackdrop({...args,raw:Uint8Array.of(1,2,3,255)}),null);
 const glyph=Uint8Array.from([0,0,0,255,0,0,0,0,0,0,0,0,0,0,0,0]);assert.ok(composeReviewedUICell(display,glyph,back));
});

test('actual Arizona current source proof excludes only the one exact all-zero-alpha foreign occurrence, not an opaque/translucent or unknown paint',async()=>{
 const s=sources.entries.find(r=>r.id==='kla-arizona-p15'&&r.page===8),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const reading=fresh.readFreshReviewedGraphicSource({doc,page:8,bytes:p.rawBytes,current:()=>true,overridden:()=>false}),proof=fresh.readFreshReviewedUISourceCells(reading.section,{doc,page:8}),{verifiedInvisibleUIDisplayRasters,reviewedUISourceCellRect}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 assert.equal(proof.owners[0].cells.length,12);assert.equal(proof.invisibleOwners.length,1);
 const pin=proof.invisibleOwners[0],outer=raster[1],data=new Uint8Array(pin.width*pin.height*4),image={width:pin.width,height:pin.height,ref:pin.ref,data},overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
 const args={owners:proof.invisibleOwners,placements:named,rasters:raster,readImage:async()=>image,current:proof.current};
 const foreign=excluded=>proof.owners[0].cells.filter(c=>raster.filter(r=>r!==raster[0]&&!excluded.has(r)).some(r=>overlap(reviewedUISourceCellRect(proof.owners[0],c),r))).length;
 assert.equal(foreign(new Set()),12,'old unconditional foreign rectangle blocks all actual source cells');
 const excluded=await verifiedInvisibleUIDisplayRasters(args);assert.deepEqual([...excluded],[outer]);assert.equal(foreign(excluded),0);
 // A single visible alpha sample, foreign ref, duplicate or wrong source
 // plane, RGB-only data and absent source role all retain the obstacle.
 data[3]=1;assert.equal(foreign(await verifiedInvisibleUIDisplayRasters(args)),12);data[3]=0;data[0]=37;assert.equal(foreign(await verifiedInvisibleUIDisplayRasters(args)),0,'transparent RGB has no visible paint');
 for(const bad of [{...args,readImage:async()=>({...image,ref:'foreign'})},{...args,readImage:async()=>({...image,data:new Uint8Array(pin.width*pin.height*3)})},{...args,owners:[{...pin,alphaPlaneSHA:'a'.repeat(64)}]},{...args,placements:[...named,named[1]]},{...args,rasters:[...raster,outer.slice()]},{...args,owners:[]},{...args,current:()=>false}]){
  assert.equal(foreign(await verifiedInvisibleUIDisplayRasters(bad)),12);
 }
 // A stale actual source token cannot be revived by restoring a rectangle.
 named[1].operatorIndex++;assert.equal(proof.current(),false);named[1].operatorIndex--;assert.equal(proof.current(),false);assert.equal(foreign(await verifiedInvisibleUIDisplayRasters(args)),12);
});

test('exact current camera UI adjacent bilingual note must bind each source cell and lie outside all original raster owners',async()=>{
 const {ordinaryVisualPageEvidence}=await import('../src/ordinary-visual-completion.mjs'),{reviewedUISourceCellRect}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{validateCompletedVisualLayoutMetadata}=await import('../src/reviewed-results-pack.mjs');
 const s=sources.entries.find(r=>r.id==='kla-arizona-p15'&&r.page===8),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const image=fresh.readFreshReviewedGraphicSource({doc,page:8,bytes:p.rawBytes,current:()=>true,overridden:()=>false}).section,proof=fresh.readFreshReviewedUISourceCells(image,{doc,page:8});assert.equal(proof.cameraControlAdjacent,true);
 const owner=proof.owners[0],cell=owner.cells[0],record={page:8,kind:'reviewed-ui-adjacent-source-cell',state:'image-caption',source:cell.source,translation:cell.target,sourceRowOrdinal:cell.ordinal,sourceOperatorIndex:owner.operatorIndex,sourceBox:reviewedUISourceCellRect(owner,cell),anchor:owner.anchor,box:[70,650,130,665],previewOnly:true,saveVerified:false};
 const body={lines:[],result:[],unresolved:[]},frame={page:8,sourceSHA:p.rawSHA,rows:[],layout:[record],overflow:[],sourceOnly:true,saveVerified:false,current:()=>true};
 const check=()=>ordinaryVisualPageEvidence(8,frame,body,image,0,[],[],doc.sections[7],doc).imagePlacementMissing;
 assert.deepEqual(validateCompletedVisualLayoutMetadata([record],8),[record]);assert.equal(check().includes(cell.ordinal),false);
 // Inside the actual screenshot or the invisible raster's geometric bounds,
 // duplicate receipts, different source geometry or foreign row never count.
 for(const bad of [{...record,box:record.sourceBox},{...record,box:[137,530,180,550]},{...record,sourceBox:[1,2,3,4]},{...record,sourceOperatorIndex:owner.operatorIndex+1},{...record,translation:'錯誤'}]){
  frame.layout=[bad];assert.equal(check().includes(cell.ordinal),true);
 }
 frame.layout=[record,record];assert.equal(check().includes(cell.ordinal),true);
 assert.equal(validateCompletedVisualLayoutMetadata([{...record,box:record.sourceBox}],8),null);
 assert.equal(validateCompletedVisualLayoutMetadata([{...record,saveVerified:true}],8),null);
 frame.layout=[record];named[0].operatorIndex++;assert.equal(check().includes(cell.ordinal),true,'lost source token cannot reuse generic image receipt');
});

test('current UI direct ink cannot become barely visible dots instead of a legible original control; source relative on actual backing',async()=>{
 const {reviewedUIInkSupport}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const w=10,h=8,white=new Uint8ClampedArray(w*h*4).fill(255),source=white.slice(),dots=white.slice(),legible=white.slice(),backdrop={mask:new Uint8Array(w*h).fill(1),color:[255,255,255,255]};
 const ink=(a,x,y,v)=>a.set([v,v,v,255],(y*w+x)*4);
 for(let y=2;y<7;y++){ink(source,2,y,20);ink(legible,4,y,20);}
 ink(dots,3,4,180);ink(dots,6,4,180);
 assert.ok(reviewedUIInkSupport(source,w,h,backdrop)>reviewedUIInkSupport(dots,w,h,backdrop));
 assert.equal(reviewedUIInkSupport(source,w,h,backdrop),reviewedUIInkSupport(legible,w,h,backdrop));
 backdrop.mask[2*w+2]=0; assert.ok(reviewedUIInkSupport(source,w,h,backdrop)<reviewedUIInkSupport(legible,w,h,backdrop));
});

test('actual Cornell p13 source fragment can be superseded only by complete current exact committed source cell',async()=>{
 const {supersededReviewedUISourceFragment}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const anchor=[141.75,394.5045002,470.0228165,673.1044922];
 const fragment={page:13,state:'image-caption-unplaced',blocker:'flat-draft-owner-held',sourceFragmentOnly:true,sourceRowOrdinal:16,fragmentIndex:0,source:'Alignment Mode',translation:'對準模式',sourceBox:[144.88922092281422,551.9740608956522,201.39519753346994,558.7035293014493],anchor};
 const cell={page:13,kind:'reviewed-ui-source-cell',state:'ocr-image-text-replaced',previewOnly:true,saveVerified:false,sourceRowOrdinal:16,sourceOperatorIndex:269,source:fragment.source,translation:fragment.translation,sourceBox:[143.99230065915302,551.525429668599,212.15824069740438,560.0494229826087],anchor};
 assert.equal(supersededReviewedUISourceFragment(fragment,cell),true);
 for(const bad of [{...cell,page:12},{...cell,sourceRowOrdinal:15},{...cell,sourceOperatorIndex:undefined},{...cell,anchor:[0,0,1,1]},{...cell,sourceBox:[0,0,1,1]},{...cell,translation:'錯誤'},{...cell,kind:'reviewed-ui-adjacent-source-cell'},{...cell,state:'image-caption-unplaced'}])assert.equal(supersededReviewedUISourceFragment(fragment,bad),false);
 assert.equal(supersededReviewedUISourceFragment({...fragment,blocker:'unknown-source'},cell),false);
});

test('non-camera exact reviewed Cornell control may use actual adjacent readable paper, never unrelated owner or inside artwork',async()=>{
 const {ordinaryVisualPageEvidence}=await import('../src/ordinary-visual-completion.mjs'),{reviewedUISourceCellRect}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const s=sources.entries.find(r=>r.id==='asml-cornell-job-programming'&&r.page===8),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const image=fresh.readFreshReviewedGraphicSource({doc,page:8,bytes:p.rawBytes,current:()=>true,overridden:()=>false}).section,proof=fresh.readFreshReviewedUISourceCells(image,{doc,page:8});
 assert.notEqual(proof.cameraControlAdjacent,true);const owner=proof.owners.find(o=>o.cells.some(c=>c.source==='Apply')),cell=owner.cells.find(c=>c.source==='Apply');
 const record={page:8,kind:'reviewed-ui-adjacent-source-cell',state:'image-caption',source:cell.source,translation:cell.target,sourceRowOrdinal:cell.ordinal,sourceOperatorIndex:owner.operatorIndex,sourceBox:reviewedUISourceCellRect(owner,cell),anchor:owner.anchor,box:[15,500,70,515],previewOnly:true,saveVerified:false};
 const body={lines:[],result:[],unresolved:[]},frame={page:8,sourceSHA:p.rawSHA,rows:[],layout:[record],overflow:[],sourceOnly:true,saveVerified:false,current:()=>true};
 const check=()=>ordinaryVisualPageEvidence(8,frame,body,image,0,[],[],doc.sections[7],doc).imagePlacementMissing;
 assert.equal(check().includes(cell.ordinal),false);
 for(const bad of [{...record,box:record.sourceBox},{...record,sourceOperatorIndex:owner.operatorIndex+1},{...record,sourceBox:[1,2,3,4]},{...record,translation:'錯誤'}]){frame.layout=[bad];assert.equal(check().includes(cell.ordinal),true);}
 frame.layout=[record,record];assert.equal(check().includes(cell.ordinal),true);
});

test('actual Cornell p13 same exact complete current UI row has priority over legacy fragment fallback, not over wrong owner/duplicates',async()=>{
 const {ordinaryVisualPageEvidence}=await import('../src/ordinary-visual-completion.mjs'),{reviewedUISourceCellRect}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const s=sources.entries.find(r=>r.id==='asml-cornell-job-programming'&&r.page===13),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const image=fresh.readFreshReviewedGraphicSource({doc,page:13,bytes:p.rawBytes,current:()=>true,overridden:()=>false}).section,proof=fresh.readFreshReviewedUISourceCells(image,{doc,page:13});
 const owner=proof.owners.find(o=>o.cells.some(c=>c.ordinal===16)),cell=owner.cells.find(c=>c.ordinal===16);assert.equal(cell.source,'Alignment Mode');
 const record={page:13,kind:'reviewed-ui-source-cell',state:'ocr-image-text-replaced',source:cell.source,translation:cell.target,sourceRowOrdinal:cell.ordinal,sourceOperatorIndex:owner.operatorIndex,sourceBox:reviewedUISourceCellRect(owner,cell),anchor:owner.anchor,box:[143.22,552.42,211.86,563.64],previewOnly:true,saveVerified:false};
 const body={lines:[],result:[],unresolved:[]},frame={page:13,sourceSHA:p.rawSHA,rows:[],layout:[record],overflow:[],sourceOnly:true,saveVerified:false,current:()=>true};
 const check=()=>ordinaryVisualPageEvidence(13,frame,body,image,0,[],[],doc.sections[12],doc).imagePlacementMissing;
 assert.equal(check().includes(16),false);
 for(const bad of [{...record,sourceOperatorIndex:owner.operatorIndex+1},{...record,sourceBox:[1,2,3,4]},{...record,translation:'錯誤'}]){frame.layout=[bad];assert.equal(check().includes(16),true);}
 frame.layout=[record,record];assert.equal(check().includes(16),true);
});

test('actual Cornell p1 nested held Machine Constants fragment requires exact current live source lease before whole reviewed UI owner can retire it',async()=>{
 const {supersededReviewedUISourceFragment}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const anchor=[141.4999847,259.8923547,470.4999706,631.3671265],fragment={page:1,state:'image-caption-unplaced',sourceFragmentOnly:true,blocker:'flat-tight-target-held',sourceRowOrdinal:17,fragmentIndex:0,source:'Machine Constants',translation:'機台常數',sourceBox:[278.13385862568305,400.65700793656174,346.90024912117485,406.50346318280873],anchor};
 const cell={page:1,kind:'reviewed-ui-source-cell',state:'ocr-image-text-replaced',previewOnly:true,saveVerified:false,sourceRowOrdinal:17,sourceOperatorIndex:106,source:'7 - Machine Constants',translation:'7－機台常數',sourceBox:[260.6051708523224,399.3078259566586,353.19259857827865,408.3023724893462],anchor};
 const section={lines:Array(18).fill(''),result:Array(18).fill('')};section.lines[17]=cell.source;section.result[17]=cell.translation;
 const {default:catalogue}=await import('../src/public-graphic-fragment-catalog.json',{with:{type:'json'}}),{boundedSourceSHA256:H}=await import('../src/bounded-source-sha.mjs');
 const raw=catalogue.find(c=>c.edition==='4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f'&&c.page===1),group=raw.groups.find(g=>g.sourceSHA===H(cell.source)&&g.targetSHA===H(cell.translation)),pin=group.fragments[0];
 assert.equal(group.ordinal,9,'historical approved ordinal remapped by exact source/target to current owner17');assert.equal(pin.source,fragment.source);assert.equal(pin.target,fragment.translation);
 const [x,y,X,Y]=raw.anchor,[l,t,r,b]=pin.sourcePixels;assert.deepEqual([x+l/raw.width*(X-x),Y-b/raw.height*(Y-y),x+r/raw.width*(X-x),Y-t/raw.height*(Y-y)],fragment.sourceBox);
 const exact={ordinal:17,fragmentIndex:0,source:fragment.source,target:fragment.translation,box:fragment.sourceBox,figure:anchor};
 const lease={rows:[exact],current:()=>true};assert.equal(supersededReviewedUISourceFragment(fragment,cell,{lease,section}),true);
 assert.equal(supersededReviewedUISourceFragment(fragment,cell),false);
 for(const bad of [{...lease,current:()=>false},{...lease,rows:[exact,exact]},{...lease,rows:[{...exact,target:'其他'}]},{...lease,rows:[{...exact,box:[1,2,3,4]}]},{...lease,rows:[{...exact,preserveOriginal:true}]}])assert.equal(supersededReviewedUISourceFragment(fragment,cell,{lease:bad,section}),false);
 assert.equal(supersededReviewedUISourceFragment(fragment,{...cell,translation:'錯誤'},{lease,section}),false);
});

test('actual UIC p5 LEVEL edge cell is contained by its source-derived current raster envelope, not the continuous anchor',async()=>{
 const {ordinaryVisualPageEvidence}=await import('../src/ordinary-visual-completion.mjs'),{reviewedUISourceCellRect,currentReviewedUICellBox}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const s=sources.entries.find(r=>r.id==='uic-kla-p7'&&r.page===5),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const image=fresh.readFreshReviewedGraphicSource({doc,page:5,bytes:p.rawBytes,current:()=>true,overridden:()=>false}).section,proof=fresh.readFreshReviewedUISourceCells(image,{doc,page:5});
 const owner=proof.owners.find(o=>o.operatorIndex===1061),cell=owner.cells.find(c=>c.ordinal===1),nativeSection=doc.sections[4],view=nativeSection.view;
 assert.equal(cell.source,'LEVEL');assert.equal(cell.target,'調平');assert.deepEqual(view.viewBox,[0,0,612,792]);
 const box=[310.20000000000005,238.92000000000002,336.6,252.12],sourceBox=reviewedUISourceCellRect(owner,cell);
 const scale=1200/792,viewport={rotation:0,convertToViewportPoint:(x,y)=>[x*scale,(792-y)*scale]};
 assert.deepEqual(currentReviewedUICellBox(owner,cell,viewport),[470,818,510,838]);assert.ok(box[0]<owner.anchor[0]);
 const record={page:5,kind:'reviewed-ui-source-cell',state:'ocr-image-text-replaced',source:cell.source,translation:cell.target,sourceRowOrdinal:cell.ordinal,sourceOperatorIndex:owner.operatorIndex,sourceBox,anchor:owner.anchor,box,previewOnly:true,saveVerified:false};
 const body={lines:[],result:[],unresolved:[]},frame={page:5,sourceSHA:p.rawSHA,rows:[],layout:[record],overflow:[],sourceOnly:true,saveVerified:false,current:()=>true,width:612,height:792,rotation:0,canvasWidth:928,canvasHeight:1200};
 const check=()=>ordinaryVisualPageEvidence(5,frame,body,image,0,[],[],nativeSection,doc).imagePlacementMissing;
 assert.equal(check().includes(1),false);
 for(const bad of [{...record,box:[box[0]-1,box[1],box[2],box[3]]},{...record,box:[box[0],box[1],owner.anchor[2]+1,box[3]]},{...record,sourceOperatorIndex:1062},{...record,sourceBox:[1,2,3,4]},{...record,translation:'錯誤'}]){frame.layout=[bad];assert.equal(check().includes(1),true);}
 frame.layout=[record,record];assert.equal(check().includes(1),true);
 frame.layout=[record];frame.canvasWidth=1000;assert.equal(check().includes(1),true);
 frame.canvasWidth=928;frame.rotation=90;assert.equal(check().includes(1),true);
});

test('actual Cornell p4 Report bottom-edge cell uses the same source raster envelope, not a page-specific exception',async()=>{
 const {ordinaryVisualPageEvidence}=await import('../src/ordinary-visual-completion.mjs'),{reviewedUISourceCellRect,currentReviewedUICellBox}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const s=sources.entries.find(r=>r.id==='asml-cornell-job-programming'&&r.page===4),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const image=fresh.readFreshReviewedGraphicSource({doc,page:4,bytes:p.rawBytes,current:()=>true,overridden:()=>false}).section,proof=fresh.readFreshReviewedUISourceCells(image,{doc,page:4}),owner=proof.owners.find(o=>o.operatorIndex===545),cell=owner.cells.find(c=>c.ordinal===41);
 assert.equal(cell.source,'Report');assert.equal(cell.target,'報表');
 const box=[91.08000000000001,409.2000000000001,117.48,417.12000000000006],scale=1200/792,viewport={rotation:0,convertToViewportPoint:(x,y)=>[x*scale,(792-y)*scale]};
 assert.deepEqual(currentReviewedUICellBox(owner,cell,viewport),[138,568,178,580]);assert.ok(box[1]<owner.anchor[1]);
 const record={page:4,kind:'reviewed-ui-source-cell',state:'ocr-image-text-replaced',source:cell.source,translation:cell.target,sourceRowOrdinal:cell.ordinal,sourceOperatorIndex:owner.operatorIndex,sourceBox:reviewedUISourceCellRect(owner,cell),anchor:owner.anchor,box,previewOnly:true,saveVerified:false};
 const body={lines:[],result:[],unresolved:[]},frame={page:4,sourceSHA:p.rawSHA,rows:[],layout:[record],overflow:[],sourceOnly:true,saveVerified:false,current:()=>true,width:612,height:792,rotation:0,canvasWidth:928,canvasHeight:1200};
 const check=()=>ordinaryVisualPageEvidence(4,frame,body,image,0,[],[],doc.sections[3],doc).imagePlacementMissing;
 assert.equal(check().includes(41),false);
 frame.layout=[{...record,box:[box[0],box[1]-0.66,box[2],box[3]]}];assert.equal(check().includes(41),true);
 frame.layout=[{...record,sourceOperatorIndex:owner.operatorIndex+1}];assert.equal(check().includes(41),true);
});

test('exact reviewed Cornell blank dialog pane is an additional source-owned preview scope, not controls, chart or unrelated source cells',()=>{
 const s=sources.entries.find(r=>r.id==='asml-cornell-job-programming'&&r.page===10),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const image=fresh.readFreshReviewedGraphicSource({doc,page:10,bytes:p.rawBytes,current:()=>true,overridden:()=>false}).section,proof=fresh.readFreshReviewedUISourceCells(image,{doc,page:10}),owner=proof.owners[0],cell=owner.cells.find(c=>c.ordinal===29);
 assert.equal(cell.source,'View Marks Exposure');
 return Promise.all([import('../src/ordinary-reviewed-ui-source-visual.mjs'),import('../src/ordinary-visual-completion.mjs'),import('../src/reviewed-results-pack.mjs')]).then(([{reviewedUIInnerPanelContains,reviewedUISourceCellRect},{ordinaryVisualPageEvidence},{validateCompletedVisualLayoutMetadata}])=>{
  // Exact unused lower-left pane from current original source asset coordinates.
  const panel=reviewedUISourceCellRect(owner,{assetBox:[16,554,719,808]}),box=[panel[0]+5,panel[1]+5,panel[0]+100,panel[1]+20];
  assert.equal(reviewedUIInnerPanelContains({proof,owner,cell,box}),true);
  assert.equal(reviewedUIInnerPanelContains({proof,owner,cell,box:reviewedUISourceCellRect(owner,cell)}),false);
  assert.equal(reviewedUIInnerPanelContains({proof,owner,cell:owner.cells[0],box}),false);
  assert.equal(reviewedUIInnerPanelContains({proof:{...proof,page:8},owner,cell,box}),false);
  const record={page:10,kind:'reviewed-ui-inner-source-cell',state:'image-caption',source:cell.source,translation:cell.target,sourceRowOrdinal:cell.ordinal,sourceOperatorIndex:owner.operatorIndex,sourceBox:reviewedUISourceCellRect(owner,cell),anchor:owner.anchor,box,previewOnly:true,saveVerified:false};
  const body={lines:[],result:[],unresolved:[]},frame={page:10,sourceSHA:p.rawSHA,rows:[],layout:[record],overflow:[],sourceOnly:true,saveVerified:false,current:()=>true};
  const check=()=>ordinaryVisualPageEvidence(10,frame,body,image,0,[],[],doc.sections[9],doc).imagePlacementMissing;
  assert.equal(check().includes(cell.ordinal),false);assert.ok(validateCompletedVisualLayoutMetadata([record],10));
  for(const r of [{...record,box:record.sourceBox},{...record,box:[owner.anchor[2]-5,owner.anchor[1]+30,owner.anchor[2]-1,owner.anchor[1]+40]},{...record,translation:'錯誤'},{...record,sourceOperatorIndex:owner.operatorIndex+1}]){frame.layout=[r];assert.equal(check().includes(cell.ordinal),true);}
  frame.layout=[record,record];assert.equal(check().includes(cell.ordinal),true);
  named[0].operatorIndex++;assert.equal(reviewedUIInnerPanelContains({proof,owner,cell,box}),false);
 });
});

test('actual source-backed dialog panel refuses one changed raw or host pixel, transparency and wrong background, without a brightness cutoff',async()=>{
 const {verifiedReviewedUIBlankPanelPixels}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const rgba=[200,210,205,255],raw=new Uint8Array(24);for(let i=0;i<raw.length;i+=4)raw.set(rgba,i);
 const source=raw.slice(0,8),args={raw,rawWidth:3,assetBox:[1,0,2,2],source,host:source.slice(),expectedRGBA:rgba};
 assert.equal(verifiedReviewedUIBlankPanelPixels(args),true);
 const changed=raw.slice();changed[4]++;assert.equal(verifiedReviewedUIBlankPanelPixels({...args,raw:changed}),false);
 const foreign=args.host.slice();foreign[0]++;assert.equal(verifiedReviewedUIBlankPanelPixels({...args,host:foreign}),false);
 assert.equal(verifiedReviewedUIBlankPanelPixels({...args,expectedRGBA:[240,240,240,255]}),false);
 const transparent=raw.slice();transparent[7]=0;assert.equal(verifiedReviewedUIBlankPanelPixels({...args,raw:transparent}),false);
});

test('actual Cornell p1 tiny Start-Up fragment is an exact current source UI owner, not arbitrary fragment or font-size gate',async()=>{
 const {currentReviewedUITinyFragment,reviewedUITinyFragmentInkCollapsed}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const s=sources.entries.find(r=>r.id==='asml-cornell-job-programming'&&r.page===1),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const section=fresh.readFreshReviewedGraphicSource({doc,page:1,bytes:p.rawBytes,current:()=>true,overridden:()=>false}).section,proof=fresh.readFreshReviewedUISourceCells(section,{doc,page:1}),fragment={ordinal:11,fragmentIndex:0,source:'Start-Up/Shut-Down',target:'啟動／關機',box:[278.13385862568305,491.501927916707,350.9453309150273,498.2478378162228],figure:proof.owners[0].anchor},lease={rows:[fragment],current:()=>true};
 assert.equal(currentReviewedUITinyFragment({proof,fragment,lease}),true);
 assert.equal(currentReviewedUITinyFragment({proof,fragment,lease:{...lease,rows:[fragment,{...fragment}]}}),false);
 assert.equal(currentReviewedUITinyFragment({proof,fragment:{...fragment,target:'錯誤'},lease}),false);
 const width=6,height=5,origin=new Uint8ClampedArray(width*height*4).fill(255),planned=origin.slice(),mask=new Uint8Array(width*height);
 for(let y=1;y<4;y++){const i=y*width+2;origin.set([20,20,20,255],i*4);mask[i]=1;}
 planned.set([180,180,180,255],(2*width+2)*4);
 assert.equal(reviewedUITinyFragmentInkCollapsed({origin,planned,host:{mask,background:[255,255,255]},width,height}),true);
 assert.equal(reviewedUITinyFragmentInkCollapsed({origin,planned:origin,host:{mask,background:[255,255,255]},width,height}),false);
});

test('exact current lower legend includes its dotted backup source reading as one adjacent group only, and cannot authorize different source geometry',async()=>{
 const {reviewedUIAdjacentLegendGroup}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const s=sources.entries.find(r=>r.id==='asml-cornell-job-programming'&&r.page===6),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const image=fresh.readFreshReviewedGraphicSource({doc,page:6,bytes:p.rawBytes,current:()=>true,overridden:()=>false}).section,proof=fresh.readFreshReviewedUISourceCells(image,{doc,page:6}),owner=proof.owners[0],group=reviewedUIAdjacentLegendGroup({proof,owner,cell:owner.cells.find(c=>c.ordinal===44)});
 assert.equal(owner.cells.find(c=>c.ordinal===44).source,'Backup Mark dotted');assert.ok(group);
 for(const ordinal of [48,49,50,51])assert.equal(reviewedUIAdjacentLegendGroup({proof,owner,cell:owner.cells.find(c=>c.ordinal===ordinal)}),group);
 assert.equal(reviewedUIAdjacentLegendGroup({proof,owner,cell:owner.cells.find(c=>c.ordinal===45)}),null);
 assert.equal(reviewedUIAdjacentLegendGroup({proof:{...proof,page:7},owner,cell:owner.cells.find(c=>c.ordinal===44)}),null);
 named[0].operatorIndex++;assert.equal(reviewedUIAdjacentLegendGroup({proof,owner,cell:owner.cells.find(c=>c.ordinal===44)}),null);
});

test('new exact Cornell source panes distinguish the alignment and report readings from required controls and unreviewed owner text',async()=>{
 const {reviewedUIInnerPanelContains,reviewedUISourceCellRect}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{default:pins}=await import('../src/public-reviewed-ui-blank-panels.json',{with:{type:'json'}});
 const s=sources.entries.find(r=>r.id==='asml-cornell-job-programming'&&r.page===4),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const image=fresh.readFreshReviewedGraphicSource({doc,page:4,bytes:p.rawBytes,current:()=>true,overridden:()=>false}).section,proof=fresh.readFreshReviewedUISourceCells(image,{doc,page:4}),owner=proof.owners[0];
 for(const ordinal of [25,42]){
  const cell=owner.cells.find(c=>c.ordinal===ordinal),pin=pins.panels.find(x=>x.edition===proof.edition&&x.page===4&&x.readings.some(r=>r.ordinal===ordinal));assert.ok(pin);const panel=reviewedUISourceCellRect(owner,{assetBox:pin.assetBox}),box=[panel[0]+1,panel[1]+1,panel[2]-1,panel[3]-1];
  assert.equal(reviewedUIInnerPanelContains({proof,owner,cell,box}),true);assert.equal(reviewedUIInnerPanelContains({proof,owner,cell,box:reviewedUISourceCellRect(owner,cell)}),false);assert.equal(reviewedUIInnerPanelContains({proof,owner,cell:owner.cells[0],box}),false);
 }
});

test('exact original visible source label allows target-only note only on its clear source-facing side',async()=>{
 const {reviewedUIAdjacentTargetOnly}=await import('../src/ordinary-reviewed-ui-source-visual.mjs');
 const s=sources.entries.find(r=>r.id==='yale-kla-p7'&&r.page===3),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const image=fresh.readFreshReviewedGraphicSource({doc,page:3,bytes:p.rawBytes,current:()=>true,overridden:()=>false}).section,proof=fresh.readFreshReviewedUISourceCells(image,{doc,page:3}),owner=proof.owners.find(o=>o.operatorIndex===563),cell=owner.cells.find(c=>c.ordinal===5);
 assert.equal(reviewedUIAdjacentTargetOnly({proof,owner,cell}),true);assert.equal(reviewedUIAdjacentTargetOnly({proof,owner,cell:owner.cells[0]}),false);
 const {reviewedUISourceCellRect}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{validateCompletedVisualLayoutMetadata}=await import('../src/reviewed-results-pack.mjs'),sourceBox=reviewedUISourceCellRect(owner,cell),box=[141*.66,792-513*.66,247*.66,792-486*.66];
 assert.equal(reviewedUIAdjacentTargetOnly({proof,owner,cell,box}),true);assert.equal(reviewedUIAdjacentTargetOnly({proof,owner,cell,box:[owner.anchor[2]+1,sourceBox[1],owner.anchor[2]+30,sourceBox[3]]}),false);
 const r={page:3,kind:'reviewed-ui-adjacent-source-cell',state:'image-caption',source:cell.source,translation:cell.target,sourceRowOrdinal:cell.ordinal,sourceOperatorIndex:owner.operatorIndex,sourceBox,anchor:owner.anchor,box,previewOnly:true,saveVerified:false,sourceTargetOnlyNote:true};
 assert.ok(validateCompletedVisualLayoutMetadata([r],3));assert.equal(validateCompletedVisualLayoutMetadata([{...r,kind:'reviewed-ui-source-cell',state:'ocr-image-text-replaced'}],3),null);
 assert.equal(reviewedUIAdjacentTargetOnly({proof:{...proof,page:4},owner,cell}),false);
 assert.equal(reviewedUIAdjacentTargetOnly({proof,owner,cell:{...cell,target:'錯誤'}}),false);
 named.find(o=>o.operatorIndex===563).anchor[0]++;assert.equal(reviewedUIAdjacentTargetOnly({proof,owner,cell}),false);
});

test('exact reviewed UIC natural target scope permits complete measured source-owned button/table wraps, never foreign source or changed target',async()=>{
 const {reviewedUINaturalTargetRole,fitNaturalReviewedUITarget}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const ed=sources.entries.find(r=>r.id==='uic-kla-p7'&&r.page===2),p=packs.find(p=>p.rawSHA===ed.edition),raster=ed.objects.map(o=>o.box.slice()),named=ed.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>ed.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 let live=true;const f=fresh.readFreshReviewedGraphicSource({doc,page:2,bytes:p.rawBytes,current:()=>live,overridden:()=>false}),proof=fresh.readFreshReviewedUISourceCells(f.section,{doc,page:2});
 const owner=proof.owners.find(o=>o.cells.some(c=>c.ordinal===13)),cell=owner.cells.find(c=>c.ordinal===13);
 assert.equal(reviewedUINaturalTargetRole({proof,owner,cell}),'reviewed-authored-ui-menu-button-label');
 assert.equal(reviewedUINaturalTargetRole({proof,owner,cell:{...cell,target:'錯誤'}}),null);
 assert.equal(reviewedUINaturalTargetRole({proof,owner:{...owner,operatorIndex:999},cell}),null);
 assert.equal(reviewedUINaturalTargetRole({proof,owner,cell:owner.cells.find(c=>c.ordinal===12)}),null,'unchanged previously viable cell not promoted');
 const w=73,h=30,prior=new Uint8ClampedArray(w*h*4).fill(255);prior.set([20,20,20,255],(10*w+10)*4);const backdrop={color:[255,255,255,255],mask:new Uint8Array(w*h).fill(1)};
 const one=fitNaturalReviewedUITarget({target:cell.target,prior,backdrop,width:w,height:h,createCanvas});assert.ok(one?.complete);assert.equal(one.lines.join(''),cell.target);assert.ok(one.lines.length>1,'actual two-concept menu can use multiple target lines without fixed width');
 const protectedMask=new Uint8Array(w*h);protectedMask[10*w+10]=1;
 assert.equal(fitNaturalReviewedUITarget({target:cell.target,prior,backdrop:{...backdrop,mask:protectedMask},width:w,height:h,createCanvas}),null);
 live=false;assert.equal(reviewedUINaturalTargetRole({proof,owner,cell}),null);
});

test('source-reviewed UIC parameter table uses adjacent aligned target rows and preserves original control ink; selected focus prefers target-only before old bilingual placement',async()=>{
 const {prepareReviewedSourceFacingUITableRows,reviewedUINaturalTargetRole,reviewedUIAdjacentTargetOnly,currentReviewedUICellBox,reviewedUIAdjacentStrategies,reviewedUISourceCellRect}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{ordinaryVisualPageEvidence}=await import('../src/ordinary-visual-completion.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const p=packs.find(p=>p.id==='uic-kla-p7'),page=3,ed=sources.entries.find(r=>r.edition===p.rawSHA&&r.page===page),raster=ed.objects.map(o=>o.box.slice()),named=ed.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>ed.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 let live=true;const freshSource=fresh.readFreshReviewedGraphicSource({doc,page,bytes:p.rawBytes,current:()=>live,overridden:()=>false}),proof=fresh.readFreshReviewedUISourceCells(freshSource.section,{doc,page}),owner=proof.owners.find(o=>o.cells.some(c=>c.ordinal===84)),cells=owner.cells.filter(c=>c.ordinal>=84&&c.ordinal<=93);
 const viewport={rotation:0,convertToViewportPoint:(x,y)=>[x*1200/792,(792-y)*1200/792]},before=createCanvas(928,1200),host=createCanvas(928,1200),orig=before.getContext('2d'),g=host.getContext('2d');
 orig.fillStyle='white';orig.fillRect(0,0,928,1200);const sourceBox=currentReviewedUICellBox(owner,{assetBox:[0,0,owner.width,owner.height]},viewport);orig.fillStyle='#eee';orig.fillRect(sourceBox[0],sourceBox[1],sourceBox[2]-sourceBox[0],sourceBox[3]-sourceBox[1]);orig.fillStyle='#141414';orig.font='7px sans-serif';
 for(const c of cells){const [x,y,r,b]=currentReviewedUICellBox(owner,c,viewport);orig.fillText(c.source,x+1,b-1);}
 g.drawImage(before,0,0);const members=cells.map(cell=>{const sourcePixels=currentReviewedUICellBox(owner,cell,viewport),[x,y,r,b]=sourcePixels;return {owner,cell,sourcePixels,sourceStamp:orig.getImageData(x,y,r-x,b-y).data.slice(),sourceFacingTable:true,targetOnly:true,camera:false};});
 const args={proof,owner,members,viewport,before,host:g,protectedRects:[sourceBox],createCanvas,current:()=>live};
 assert.ok(members.every(a=>reviewedUINaturalTargetRole({proof,owner,cell:a.cell})==='reviewed-authored-ui-parameter-table-row'&&reviewedUIAdjacentTargetOnly({proof,owner,cell:a.cell})));
 const notes=prepareReviewedSourceFacingUITableRows(args);assert.equal(notes.length,10);
 for(const n of notes){assert.ok(n.current()&&n.commit()&&n.current());assert.ok(n.box[0]>=sourceBox[2]);const [x,y,r,b]=n.member.sourcePixels;assert.ok(n.box[1]<b&&n.box[3]>y);assert.deepEqual(g.getImageData(x,y,r-x,b-y).data,n.member.sourceStamp);}
 const scale=1200/792,toPDF=q=>[q[0]/scale,792-q[3]/scale,q[2]/scale,792-q[1]/scale],layout=notes.map(n=>({page,kind:'reviewed-ui-adjacent-source-cell',state:'image-caption',source:n.member.cell.source,translation:n.member.cell.target,sourceRowOrdinal:n.member.cell.ordinal,sourceOperatorIndex:owner.operatorIndex,sourceBox:reviewedUISourceCellRect(owner,n.member.cell),anchor:owner.anchor,box:toPDF(n.box),sourceTargetOnlyNote:true,previewOnly:true,saveVerified:false}));
 const frame={page,sourceSHA:p.rawSHA,rows:[],layout,overflow:[],sourceOnly:true,saveVerified:false,current:()=>live},body={lines:[],result:[],unresolved:[]};
 const missing=()=>ordinaryVisualPageEvidence(page,frame,body,freshSource.section,0,[],[],doc.sections[page-1],doc).imagePlacementMissing;
 assert.ok(cells.every(c=>!missing().includes(c.ordinal)));frame.layout=[{...layout[0],box:[0,0,10,10]},...layout.slice(1)];assert.ok(missing().includes(cells[0].ordinal));
 g.drawImage(before,0,0);assert.equal(prepareReviewedSourceFacingUITableRows({...args,protectedRects:[[0,0,928,1200]]}).length,0);
 const first=members[0],foreign={...first,cell:{...first.cell,target:'錯誤'}};assert.equal(prepareReviewedSourceFacingUITableRows({...args,members:[foreign,...members.slice(1)]}).length,0);
 live=false;assert.ok(notes.every(n=>!n.current()));assert.equal(prepareReviewedSourceFacingUITableRows(args).length,0);
 // This exact selected-focus source must enter the target-only planning
 // choices even if the previous redundant bilingual note never fit.
 const focus={owner:{operatorIndex:5,anchor:[100,100,200,200]},cell:{ordinal:7,assetBox:[5,8,20,20],source:'Scan Parameter Definition',target:'掃描參數定義'},sourcePixels:[105,110,130,123],targetOnly:true,targetOnlyPreferred:true,camera:false};
 const q=reviewedUIAdjacentStrategies([focus],x=>x,x=>x);assert.equal(q.groups.length,1);assert.equal(q.groups[0].targetOnly,true);assert.ok(q.strategies.every(s=>s.length===1&&s[0]===q.groups[0].id));assert.deepEqual(q.groups[0].lines,['掃描參數定義']);
});

test('exact UIC p3 original waviness pane permits compact source-code-linked notes and a single selected row retains its authored neighboring table bands',async()=>{
 const {reviewedUIInnerPanelSourceCodeText,reviewedUIInnerPanelContains,reviewedUINaturalTargetRole,reviewedUIAdjacentTargetOnly,currentReviewedUICellBox,prepareReviewedSourceFacingUITableRows,prepareReviewedExpandedUITableRow}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{default:pins}=await import('../src/public-reviewed-ui-blank-panels.json',{with:{type:'json'}}),{createCanvas}=await import('@napi-rs/canvas');
 const s=sources.entries.find(r=>r.id==='uic-kla-p7'&&r.page===3),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};let live=true;
 const reading=fresh.readFreshReviewedGraphicSource({doc,page:3,bytes:p.rawBytes,current:()=>live,overridden:()=>false}),proof=fresh.readFreshReviewedUISourceCells(reading.section,{doc,page:3});assert.ok(proof?.current());
 const owner=proof.owners.find(o=>o.operatorIndex===776),pin=pins.panels.find(x=>x.edition===p.rawSHA&&x.page===3&&x.operatorIndex===776);
 assert.ok(pin);const exact=pin.readings.slice(0,4).map(r=>owner.cells.find(c=>c.ordinal===r.ordinal));
 assert.deepEqual(exact.map(cell=>reviewedUIInnerPanelSourceCodeText({proof,owner,cell,pin})),['均方根 (Wq)','峰值 (Wp)','谷值 (Wv)','峰谷值 (Wt)']);
 assert.equal(reviewedUIInnerPanelSourceCodeText({proof,owner,cell:owner.cells.find(c=>c.ordinal===57),pin}),null,'Select All Waviness must retain its explicit bilingual association');
 assert.equal(reviewedUIInnerPanelSourceCodeText({proof,owner,cell:{...exact[0],target:'不正確'},pin}),null);
 assert.equal(reviewedUIInnerPanelSourceCodeText({proof,owner,cell:exact[0],pin:{...pin,assetBox:[0,0,1,1]}}),null);
 const duplicate={...owner,cells:[...owner.cells,{...exact[0],ordinal:999}]},ambiguous={...proof,owners:[duplicate]};assert.equal(reviewedUIInnerPanelSourceCodeText({proof:ambiguous,owner:duplicate,cell:exact[0],pin}),null);
 const table=proof.owners.find(o=>o.operatorIndex===783),cell=table.cells.find(c=>c.ordinal===83),apex=table.cells.find(c=>c.ordinal===77);
 assert.equal(reviewedUINaturalTargetRole({proof,owner:table,cell:apex}),'reviewed-authored-ui-menu-button-label');
 assert.equal(reviewedUINaturalTargetRole({proof,owner:table,cell}),'reviewed-authored-ui-parameter-table-row');assert.ok(reviewedUIAdjacentTargetOnly({proof,owner:table,cell}));
 for(const n of [81,82]){const row=table.cells.find(c=>c.ordinal===n);assert.equal(reviewedUINaturalTargetRole({proof,owner:table,cell:row}),'reviewed-authored-ui-expanded-parameter-table-row');assert.equal(reviewedUIAdjacentTargetOnly({proof,owner:table,cell:row}),false,'failed adjacent strip does not receive approval');}
 const viewport={rotation:0,convertToViewportPoint:(x,y)=>[x*1200/792,(792-y)*1200/792]},before=createCanvas(928,1200),host=createCanvas(928,1200),g=before.getContext('2d'),h=host.getContext('2d');g.fillStyle='white';g.fillRect(0,0,928,1200);const ownerPixels=currentReviewedUICellBox(table,{assetBox:[0,0,table.width,table.height]},viewport);g.fillStyle='#eee';g.fillRect(ownerPixels[0],ownerPixels[1],ownerPixels[2]-ownerPixels[0],ownerPixels[3]-ownerPixels[1]);const q=currentReviewedUICellBox(table,cell,viewport),[x,y,z,b]=q;g.fillStyle='#111';g.font='7px sans-serif';g.fillText(cell.source,x+1,b-1);h.drawImage(before,0,0);
 const member={owner:table,cell,sourcePixels:q,sourceStamp:g.getImageData(x,y,z-x,b-y).data.slice()},plans=prepareReviewedSourceFacingUITableRows({proof,owner:table,members:[member],viewport,before,host:h,protectedRects:[ownerPixels],createCanvas,current:()=>true});assert.equal(plans.length,1);assert.deepEqual(plans[0].box.slice(1).filter((_,i)=>i!==1),[507,524],'exact original neighboring checkbox rows establish the band, independent of selected cohort');assert.ok(plans[0].commit());assert.deepEqual(h.getImageData(x,y,z-x,b-y).data,member.sourceStamp);
 // The two real source labels map their own neighboring source row
 // centers, preserving the checkbox and adjacent row. The prior same-row
 // outside note could only fit a near invisible 4px-wide strip.
 const expanded=table.cells.filter(c=>[81,82].includes(c.ordinal));const actualBefore=process.env.UIC_ROW_BAND_ACTUAL_BEFORE,actualAfter=process.env.UIC_ROW_BAND_ACTUAL_AFTER;
 if(actualBefore&&actualAfter){const {loadImage}=await import('@napi-rs/canvas'),{readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),hash=bytes=>createHash('sha256').update(bytes).digest('hex');const a=await readFile(actualBefore),b=await readFile(actualAfter);assert.equal(hash(a),'3a9a7f8f7c4f247bde1cd4029fff3315c1b74470bd719dc158e07f3721d6f983');assert.equal(hash(b),'16f63504fc603e0757e1d87ec776efccfa8497eca0522836ddcceaaa4d6ca556');g.drawImage(await loadImage(a),0,0);h.drawImage(await loadImage(b),0,0);}
 else{g.fillStyle='#f0f0f0';g.fillRect(ownerPixels[0],ownerPixels[1],ownerPixels[2]-ownerPixels[0],ownerPixels[3]-ownerPixels[1]);for(const r of expanded){const q=currentReviewedUICellBox(table,r,viewport);g.fillStyle='#111';g.font='7px sans-serif';g.fillText(r.source,q[0]+1,q[3]-2);}h.drawImage(before,0,0);}
 const whole=h.getImageData(0,0,928,1200).data.slice(),boxes=[],rowsProof=[];
 for(const row of expanded){
  const q=currentReviewedUICellBox(table,row,viewport),args={proof,owner:table,cell:row,viewport,before,host:h,sourceStamp:g.getImageData(q[0],q[1],q[2]-q[0],q[3]-q[1]).data.slice(),createCanvas,current:()=>true,protectedRects:boxes.slice()};
  const expected=row.ordinal===81?[647,472,755,489]:[647,489,755,507],plan=prepareReviewedExpandedUITableRow(args);assert.ok(plan,'actual authored row band can render complete target');assert.deepEqual(plan.box,expected);assert.equal(plan.lines.join(''),row.target);
  assert.equal(prepareReviewedExpandedUITableRow({...args,protectedRects:[expected]}),null);
  assert.equal(prepareReviewedExpandedUITableRow({...args,cell:{...row,target:'錯誤'}}),null);
  const p=h.getImageData(expected[0],expected[1],1,1);const bad=h.createImageData(1,1);bad.data.set([0,0,0,255]);h.putImageData(bad,expected[0],expected[1]);assert.equal(prepareReviewedExpandedUITableRow(args),null,'changed host row is held');h.putImageData(p,expected[0],expected[1]);
  const native=g.getImageData(expected[0],expected[1],1,1);g.putImageData(bad,expected[0],expected[1]);h.putImageData(bad,expected[0],expected[1]);assert.equal(prepareReviewedExpandedUITableRow(args),null,'extra band foreign original ink is held');g.putImageData(native,expected[0],expected[1]);h.putImageData(p,expected[0],expected[1]);
  assert.ok(plan.commit());boxes.push(expected);rowsProof.push({ordinal:row.ordinal,box:plan.box,lines:plan.lines,size:plan.size});
 }
 const final=h.getImageData(0,0,928,1200).data;let changed=0;for(let k=0;k<whole.length;k+=4)if(!whole.subarray(k,k+4).every((v,j)=>v===final[k+j])){changed++;const x=k/4%928,y=Math.floor(k/4/928);assert.ok(boxes.some(b=>x>=b[0]&&x<b[2]&&y>=b[1]&&y<b[3]));}assert.ok(changed>0);
 if(actualBefore&&actualAfter&&process.env.UIC_ROW_BAND_ACTUAL_EVIDENCE){const {writeFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),hash=b=>createHash('sha256').update(b).digest('hex'),path=process.env.UIC_ROW_BAND_ACTUAL_EVIDENCE,contact=createCanvas(560,320),x=contact.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(host,628,450,140,80,0,0,560,320);const png=contact.toBuffer('image/png');await writeFile(path+'.png',png);await writeFile(path+'.json',JSON.stringify({schema:'uic-p3-exact-local-authored-row-band-proof-v1',sourceOnly:true,noWholeRender:true,qualification:false,beforeSHA:'3a9a7f8f7c4f247bde1cd4029fff3315c1b74470bd719dc158e07f3721d6f983',hostSHA:'16f63504fc603e0757e1d87ec776efccfa8497eca0522836ddcceaaa4d6ca556',ownerRGBA:table.rgbaSHA,rows:rowsProof,changed,foreign:0,contactSHA:hash(png)},null,2)+'\n');contact.width=contact.height=0;}
 live=false;assert.equal(reviewedUIInnerPanelSourceCodeText({proof,owner,cell:exact[0],pin}),null);before.width=before.height=host.width=host.height=0;
});

test('UIC original roughness rows with fractional source projection include their actual glyph fringe, not other checkbox or neighboring row',async()=>{
 const {currentReviewedUICellBox,prepareReviewedExpandedUITableRow,reviewedUINaturalTargetRole}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{createCanvas,loadImage}=await import('@napi-rs/canvas'),{readFile,writeFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),hash=b=>createHash('sha256').update(b).digest('hex');
 const s=sources.entries.find(r=>r.id==='uic-kla-p7'&&r.page===3),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};let live=true;
 const reading=fresh.readFreshReviewedGraphicSource({doc,page:3,bytes:p.rawBytes,current:()=>live,overridden:()=>false}),proof=fresh.readFreshReviewedUISourceCells(reading.section,{doc,page:3}),owner=proof.owners.find(o=>o.operatorIndex===776),cells=owner.cells.filter(c=>[46,47].includes(c.ordinal));
 assert.deepEqual(cells.map(c=>c.target),['均方根斜率 (Dq)','均方根波長 (Lq)']);
 const viewport={rotation:0,convertToViewportPoint:(x,y)=>[x*1200/792,(792-y)*1200/792]},before=createCanvas(928,1200),host=createCanvas(928,1200),g=before.getContext('2d'),h=host.getContext('2d');
 const actualBefore=process.env.UIC_ROW_BAND_ACTUAL_BEFORE,actualAfter=process.env.UIC_ROW_BAND_ACTUAL_AFTER;
 if(actualBefore&&actualAfter){const a=await readFile(actualBefore),b=await readFile(actualAfter);assert.equal(hash(a),'3a9a7f8f7c4f247bde1cd4029fff3315c1b74470bd719dc158e07f3721d6f983');assert.equal(hash(b),'16f63504fc603e0757e1d87ec776efccfa8497eca0522836ddcceaaa4d6ca556');g.drawImage(await loadImage(a),0,0);h.drawImage(await loadImage(b),0,0);}
 else {
  // Synthetic source ink is a fixed raster, not OS-dependent fallback font
  // metrics. The original-source actual branch above still proves the real
  // glyphs; this branch isolates fractional row custody and foreign pixels.
  g.fillStyle='#f0f0f0';g.fillRect(0,0,928,1200);
  for(const c of cells){const q=currentReviewedUICellBox(owner,c,viewport);g.fillStyle='#111';for(let x=q[0]+3;x+2<q[2]-2;x+=4){g.fillRect(x,q[1]+2,1,Math.max(1,q[3]-q[1]-4));g.fillRect(x+1,q[1]+2,2,1);}}
  g.fillRect(290,679,2,1);h.drawImage(before,0,0);
 }
 const initial=h.getImageData(0,0,928,1200).data.slice(),boxes=[],rows=[];
 for(const cell of cells){
  assert.equal(reviewedUINaturalTargetRole({proof,owner,cell}),'reviewed-authored-ui-expanded-parameter-table-row');
  const q=currentReviewedUICellBox(owner,cell,viewport),args={proof,owner,cell,viewport,before,host:h,sourceStamp:g.getImageData(q[0],q[1],q[2]-q[0],q[3]-q[1]).data.slice(),createCanvas,current:()=>live,protectedRects:boxes.slice()};
  const plan=prepareReviewedExpandedUITableRow(args);assert.ok(plan,'exact source row and real projected glyph boundary');assert.equal(plan.lines.join(''),cell.target);
  assert.equal(prepareReviewedExpandedUITableRow({...args,cell:{...cell,target:'錯誤'}}),null);
  assert.equal(prepareReviewedExpandedUITableRow({...args,protectedRects:[plan.box]}),null);
  const [x,y]=plan.box,kx=x+3,ky=y,old=g.getImageData(kx,ky,1,1),prior=h.getImageData(kx,ky,1,1),bad=g.createImageData(1,1);bad.data.set([0,0,0,255]);g.putImageData(bad,kx,ky);h.putImageData(bad,kx,ky);
  assert.equal(prepareReviewedExpandedUITableRow(args),null,'foreign added ink outside projected owner held');g.putImageData(old,kx,ky);h.putImageData(prior,kx,ky);
  assert.ok(plan.commit());boxes.push(plan.box);rows.push({ordinal:cell.ordinal,box:plan.box,lines:plan.lines,size:plan.size});
 }
 let changed=0;const final=h.getImageData(0,0,928,1200).data;for(let i=0;i<initial.length;i+=4)if(!initial.subarray(i,i+4).every((v,j)=>v===final[i+j])){changed++;const x=i/4%928,y=Math.floor(i/4/928);assert.ok(boxes.some(b=>x>=b[0]&&x<b[2]&&y>=b[1]&&y<b[3]));}assert.ok(changed>0);
 if(actualBefore&&actualAfter&&process.env.UIC_ROUGHNESS_ROW_EVIDENCE){const path=process.env.UIC_ROUGHNESS_ROW_EVIDENCE,contact=createCanvas(660,300),x=contact.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(host,245,625,165,75,0,0,660,300);const png=contact.toBuffer('image/png');await writeFile(path+'.png',png);await writeFile(path+'.json',JSON.stringify({schema:'uic-p3-actual-roughness-source-row-proof-v1',sourceOnly:true,noWholeRender:true,qualification:false,beforeSHA:hash(await readFile(actualBefore)),hostSHA:hash(await readFile(actualAfter)),ownerRGBA:owner.rgbaSHA,rows,changed,foreign:0,contactSHA:hash(png)},null,2)+'\n');}
 live=false;assert.equal(prepareReviewedExpandedUITableRow({proof,owner,cell:cells[0],viewport,before,host:h,current:()=>live}),null);
});

test('actual UIC4 FOCUS source cell admits complete natural Chinese glyphs, not English ink-area minimum',async()=>{
 const {reviewedUINaturalTargetRole,fitNaturalReviewedUITarget,currentReviewedUICellBox,reviewedUIInkSupport}=await import('../src/ordinary-reviewed-ui-source-visual.mjs'),{reviewedUISourceCellBackdrop}=await import('../src/ordinary-direct-flat-label-visual.mjs'),{createCanvas,loadImage}=await import('@napi-rs/canvas');
 const s=sources.entries.find(r=>r.id==='uic-kla-p7'&&r.page===4),p=packs.find(p=>p.rawSHA===s.edition),raster=s.objects.map(o=>o.box.slice()),named=s.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),anchor=[370.119,245.74,434.8,310.86],reflected=[{operatorIndex:1249,name:'img_p3_6',width:215,height:216,anchor,matrix:[-64.681,0,0,65.12,434.8,245.74]}];raster.push(anchor.slice());
 const doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton,graphicInventoryAt:()=>s.inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,protectedReflectedRasterOwnersAt:()=>reflected};
 let live=true;const f=fresh.readFreshReviewedGraphicSource({doc,page:4,bytes:p.rawBytes,revision:['current'],current:()=>live,overridden:()=>false}),proof=fresh.readFreshReviewedUISourceCells(f.section,{doc,page:4}),owner=proof.owners.find(o=>o.operatorIndex===1235),cell=owner.cells[0];
 assert.equal(cell.source,'FOCUS');assert.equal(cell.target,'對焦');assert.deepEqual(cell.assetBox,[5,1,42,13]);
 assert.equal(reviewedUINaturalTargetRole({proof,owner,cell}),'reviewed-authored-ui-menu-button-label');
 assert.equal(reviewedUINaturalTargetRole({proof,owner,cell:{...cell,target:'錯誤'}}),null);
 const q=currentReviewedUICellBox(owner,cell,{rotation:0,convertToViewportPoint:(x,y)=>[x*1200/792,(792-y)*1200/792]});assert.deepEqual(q,[450,591,508,609]);
 const [l,t,r,b]=q,w=r-l,h=b-t,canvas=createCanvas(w,h),ctx=canvas.getContext('2d');ctx.fillStyle='#eeeeee';ctx.fillRect(0,0,w,h);ctx.fillStyle='#000';ctx.font='bold 15px sans-serif';ctx.textBaseline='alphabetic';ctx.fillText('FOCUS',2,14);
 if(process.env.UIC4_EXISTING_ORIGINAL_FRAME){
  const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),bytes=await readFile(process.env.UIC4_EXISTING_ORIGINAL_FRAME);assert.equal(createHash('sha256').update(bytes).digest('hex'),'203a9095249c6e63303ce5bc582756134e532e79875c7fca54c506869ce553b9');
  const im=await loadImage(bytes);assert.equal(im.width,928);assert.equal(im.height,1200);ctx.drawImage(im,l,t,w,h,0,0,w,h);
 }
 const before=ctx.getImageData(0,0,w,h).data,bg=reviewedUISourceCellBackdrop(before,w,h);assert.ok(bg);
 const target=fitNaturalReviewedUITarget({target:cell.target,prior:before,backdrop:bg,width:w,height:h,createCanvas,font:'"PingFang TC", "Noto Sans CJK TC", sans-serif'});assert.ok(target?.complete);assert.deepEqual(target.lines,['對焦']);
 const srcInk=reviewedUIInkSupport(before,w,h,bg),targetInk=reviewedUIInkSupport(target.pixels,w,h,bg);assert.ok(targetInk>0);
 if(process.env.UIC4_EXISTING_ORIGINAL_FRAME)assert.ok(targetInk<srcInk,'actual two Traditional Chinese characters require less ink than five Latin glyphs');
 for(let i=0;i<bg.mask.length;i++)if(!bg.mask[i])assert.deepEqual(target.pixels.subarray(i*4,i*4+4),before.subarray(i*4,i*4+4));
 live=false;assert.equal(reviewedUINaturalTargetRole({proof,owner,cell}),null);
});

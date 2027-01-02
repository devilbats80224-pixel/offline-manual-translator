import test from 'node:test';
import assert from 'node:assert/strict';
test('local multiline wrap preserves complete target, brands, and original row count without truncating',async()=>{
 const {fitNativeLocalLines}=await import('../src/pdf-local-multiline-preview.mjs');
 const text='操作 AMAT Producer®，請配戴護目鏡。';
 const size=fitNativeLocalLines(text,[18,13],x=>[...x].length);
 assert.ok(size);assert.equal(size.join(''),text);assert.ok(size.every((x,i)=>[...x].length<=[18,13][i]));assert.ok(size.some(x=>x.includes('Producer®')));
 assert.equal(fitNativeLocalLines(text,[2,2],x=>[...x].length),null);
});

test('mounted neutral glyph raster may differ from local raster; only selected support is restored to verified white',async()=>{
 const {mergeMountedNativeMultilinePixels}=await import('../src/pdf-local-multiline-preview.mjs');
 const w=8,h=4,mounted=new Uint8ClampedArray(w*h*4).fill(255),old=mounted.slice(),clean=mounted.slice();
 const put=(a,x,y,v)=>a.set([v,v,v,255],(y*w+x)*4);
 put(mounted,2,1,31);put(mounted,3,1,220);put(old,2,1,49);put(old,3,1,159);put(mounted,6,3,101);
 const host=mounted.slice(),supports=[[1,0,5,3]];
 const out=mergeMountedNativeMultilinePixels({mounted,localOriginal:old,clean,host,width:w,height:h,supports,minInk:1});
 assert.equal(out.changed,2);assert.equal(out.pixels[(3*w+6)*4],101);assert.equal(out.pixels[(w+2)*4],255);
 const foreign=host.slice();put(foreign,2,1,90);
 assert.equal(mergeMountedNativeMultilinePixels({mounted,localOriginal:old,clean,host:foreign,width:w,height:h,supports,minInk:1}),null);
 const bad=clean.slice();put(bad,2,1,100);
 assert.equal(mergeMountedNativeMultilinePixels({mounted,localOriginal:old,clean:bad,host,width:w,height:h,supports,minInk:1}),null);
});

test('current committed multiline reading can survive a skipped ordinary phase without setting native tr or reviving unresolved content',async()=>{
 const {captureCurrentLocalMultilineReadings}=await import('../src/pdf-local-multiline-preview.mjs');
 const u={orig:'Ensure proper safety. Wear PPE.',text:'Ensure proper safety. Wear PPE.',tr:null,boxes:[{},{}]},section={p:2,units:[u]},body={lines:[u.orig],result:['請遵守安全規範。配戴 PPE。'],unresolved:[false]};
 const rows=captureCurrentLocalMultilineReadings({section,body,current:()=>true});assert.equal(rows.length,1);assert.equal(rows[0].target,body.result[0]);assert.equal(u.tr,null);assert.ok(rows[0].current());
 body.result[0]='不同內容';assert.equal(rows[0].current(),false);
 body.unresolved[0]=true;assert.equal(captureCurrentLocalMultilineReadings({section,body,current:()=>true}).length,0);
 assert.equal(captureCurrentLocalMultilineReadings({section,body,current:()=>false}).length,0);
});

test('source-only current primary marker can enter local standard draw list, never native-only/literal/stale or changed marked target',async()=>{
 const {captureCurrentLocalMultilineReadings}=await import('../src/pdf-local-multiline-preview.mjs');
 const {boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs');
 const source='Ensure proper safety. Wear PPE.',target='請遵守安全規範。配戴 PPE。';
 const u={orig:source,text:source,tr:null,boxes:[{},{}]},section={p:2,units:[u]},body={lines:[source],result:[target],unresolved:[false]};
 const valid=Object.freeze({sourceSHA:sha(source),targetSHA:sha(target),text:target,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,primaryOnly:true,literal:false});
 let marker=valid;const readPrimary=()=>marker, capture=()=>captureCurrentLocalMultilineReadings({section,body,readPrimary,current:()=>true});
 const [r]=capture();assert.ok(r);assert.equal(r.target,target);assert.equal(u.tr,null);assert.ok(r.current());
 marker={...valid,nativeOnly:true};assert.equal(r.current(),false);assert.equal(capture().length,0);
 marker={...valid,literal:true};assert.equal(capture().length,0);
 marker={...valid,paintAuthority:true};assert.equal(capture().length,0);
 marker={...valid,targetSHA:'a'.repeat(64)};assert.equal(capture().length,0);
 marker=valid;body.result[0]='不相同';assert.equal(capture().length,0);
 body.result[0]=target;body.unresolved[0]=true;assert.equal(capture().length,0);
});
test('uniform authored blue/red glyphs may use exact white removal while foreign raster boundary remains untouched',async()=>{
 const {mergeMountedNativeMultilinePixels,captureCurrentLocalMultilineReadings}=await import('../src/pdf-local-multiline-preview.mjs');
 const w=8,h=4,clean=new Uint8ClampedArray(w*h*4).fill(255),pos=(x,y)=>4*(y*w+x),supports=[[1,0,5,3]];
 for(const ink of [[0,0,255],[255,0,0]]){
  const mounted=clean.slice(),old=clean.slice(),paint=(p,x,y,a)=>p.set([...ink.map(v=>Math.round(v*a+255*(1-a))),255],pos(x,y));
  paint(mounted,2,1,.9);paint(old,2,1,.8);paint(mounted,3,1,.4);paint(old,3,1,.5);
  const host=mounted.slice();clean.set([1,2,3,255],pos(6,3));mounted.set([1,2,3,255],pos(6,3));old.set([1,2,3,255],pos(6,3));host.set([1,2,3,255],pos(6,3));
  const args={mounted,localOriginal:old,clean,host,width:w,height:h,supports,ink,minInk:1,blocked:(x,y)=>x===6&&y===3};
  const out=mergeMountedNativeMultilinePixels(args);assert.ok(out);assert.deepEqual(Array.from(out.pixels.slice(pos(6,3),pos(6,3)+4)),[1,2,3,255]);
  assert.equal(mergeMountedNativeMultilinePixels({...args,blocked:(x,y)=>x===2&&y===1}),null);
  assert.equal(mergeMountedNativeMultilinePixels({...args,ink:[0,0,0]}),null);
 }
 const source='Position the wiper. Repeat the procedure.',target='放置擦拭布。重複程序。',u={orig:source,text:source,tr:target,boxes:[{},{}]},section={p:5,units:[u]},body={lines:[source],result:[target],unresolved:[false]};
 assert.equal(captureCurrentLocalMultilineReadings({section,body,current:()=>true}).length,1);
 body.unresolved[0]=true;assert.equal(captureCurrentLocalMultilineReadings({section,body,current:()=>true}).length,0);
});
test('exact retained vector ink within an overbroad source envelope stays byte-identical, while changed source overlapping it still holds',async()=>{
 const {mergeMountedNativeMultilinePixels}=await import('../src/pdf-local-multiline-preview.mjs');
 const w=8,h=5,idx=(x,y)=>4*(y*w+x),base=new Uint8ClampedArray(w*h*4).fill(255),mounted=base.slice(),old=base.slice(),clean=base.slice(),blue=[0,0,255,255];
 for (let x=1;x<=5;x++)for(const a of [mounted,old,clean])a.set(blue,idx(x,3));
 for(const a of [mounted,old])a.set(blue,idx(2,1));
 const host=mounted.slice(),args={mounted,localOriginal:old,clean,host,width:w,height:h,supports:[[1,0,6,4]],minInk:1,ink:[0,0,255],retainedVector:(x,y)=>x>=1&&x<=5&&y===3};
 const actual=mergeMountedNativeMultilinePixels(args);assert.ok(actual);assert.equal(actual.changed,1);
 for(let x=1;x<=5;x++)assert.deepEqual(actual.pixels.slice(idx(x,3),idx(x,3)+4),mounted.slice(idx(x,3),idx(x,3)+4));
 const delta=clean.slice();delta.set([90,90,255,255],idx(2,3));
 assert.equal(mergeMountedNativeMultilinePixels({...args,clean:delta}),null);
 assert.equal(mergeMountedNativeMultilinePixels({...args,retainedVector:()=>false}),null);
 const conflict=host.slice();conflict.set([90,90,255,255],idx(2,3));assert.equal(mergeMountedNativeMultilinePixels({...args,host:conflict}),null);
});

test('late independently prepared owner can extend sealed strict page only through disjoint exact ledger delta, then reseal',async()=>{
 const {commitProtectedLocalMultilinePreview}=await import('../src/pdf-local-multiline-preview.mjs');
 const {beginCommittedOwnerDeltaLedger}=await import('../src/pdf-native-scoped-layout.mjs');
 const {createCanvas,ImageData}=await import('@napi-rs/canvas');
 const canvas=createCanvas(20,20),host=canvas.getContext('2d');host.fillStyle='#fff';host.fillRect(0,0,20,20);
 host.fillStyle='#000';host.fillRect(0,0,2,2);const read=()=>host.getImageData(0,0,20,20).data;
 let live=true;const current=()=>live,ledger=beginCommittedOwnerDeltaLedger({target:host,sourceScopes:[[0,0,2,2]],protectedScopes:[[3,3,8,8]],current});
 assert.ok(ledger);
 const prior=read();host.fillRect(10,2,2,2);assert.ok(ledger.accept(prior,read(),[[10,2,12,4]]));const sealed=await ledger.seal();assert.equal(sealed.owners,1);
 const protectedInitial=host.getImageData(0,0,8,8).data.slice(),verify=()=>protectedInitial.every((v,i)=>v===host.getImageData(0,0,8,8).data[i]);
 const imageData=new ImageData(new Uint8ClampedArray([0,0,0,255]),1,1);
 const prepared={x:14,y:14,imageData,boxes:[[14,14,15,15]],current};
 assert.equal(commitProtectedLocalMultilinePreview({prepared,host,ledger,current,verify}),true);
 const after=await ledger.seal();assert.equal(after.owners,2);assert.equal(after.count,sealed.count+1);assert.equal(verify(),true);
 const baseline=read().slice();
 for(const bad of [
  {...prepared,x:4,y:4,boxes:[[4,4,5,5]]},
  {...prepared,x:16,y:16,boxes:[[14,14,15,15]]},
  {...prepared,x:0,y:0,imageData:new ImageData(new Uint8ClampedArray([255,255,255,255]),1,1),boxes:[[0,0,1,1]]}
 ]){
  assert.equal(commitProtectedLocalMultilinePreview({prepared:bad,host,ledger,current,verify:()=>true}),false);
  assert.deepEqual(read(),baseline);assert.deepEqual(await ledger.seal(),after);
 }
 let checks=0;
 assert.equal(commitProtectedLocalMultilinePreview({prepared:{...prepared,x:17,y:17,boxes:[[17,17,18,18]]},host,ledger,current,verify:()=>++checks<3}),false);
 assert.deepEqual(read(),baseline);assert.deepEqual(await ledger.seal(),after);
 live=false;assert.equal(commitProtectedLocalMultilinePreview({prepared,host,ledger,current,verify}),false);assert.equal(await ledger.seal(),null);
});

test('exact reviewed singleton body rows remain strict source-only but are available to independent ordinary painter',async()=>{
 const {captureCurrentLocalMultilineReadings}=await import('../src/pdf-local-multiline-preview.mjs'),packs=(await import('../src/public-draft-result-pack.json',{with:{type:'json'}})).default,nativeGroups=(await import('../src/reviewed-complete-native-source-groups.json',{with:{type:'json'}})).default,pack=packs.find(p=>p.id==='foamtec-13');
 const p=pack.body[0],section=structuredClone(pack.nativeSkeleton[0]),body=structuredClone(p),ordinals=[5,13,15,19],g=nativeGroups.sourceShapeVariants.find(x=>x.edition===pack.rawSHA&&x.page===1&&x.groups.some(y=>y.rows[0].index===5));
 let live=true;
 const proofs=g.groups.filter(r=>ordinals.includes(r.rows[0].index)).map(r=>{const ordinal=r.rows[0].index;body.result[ordinal]=body.lines[ordinal];body.unresolved[ordinal]=true;return {ordinals:[ordinal],source:body.lines[ordinal],text:r.target,current:()=>live};});
 const args={section,body,current:()=>true,blocked:()=>false};
 assert.deepEqual(captureCurrentLocalMultilineReadings(args).filter(r=>ordinals.includes(r.ordinal)),[]);
 const actual=captureCurrentLocalMultilineReadings({...args,approvedReadings:proofs}).filter(r=>ordinals.includes(r.ordinal));
 assert.deepEqual(actual.map(r=>r.ordinal),ordinals);assert.ok(actual.every(r=>r.current()&&r.source===body.lines[r.ordinal]&&r.target===proofs.find(p=>p.ordinals[0]===r.ordinal).text&&section.units[r.ordinal].tr===null&&body.unresolved[r.ordinal]&&body.result[r.ordinal]===r.source));
 assert.deepEqual(captureCurrentLocalMultilineReadings({...args,approvedReadings:[...proofs,proofs[0]]}).filter(r=>ordinals.includes(r.ordinal)).map(r=>r.ordinal),ordinals.slice(1));
 live=false;assert.ok(actual.every(r=>!r.current()));
});

test('retained vector exact local source delta preserves prior neighboring host pixels and rejects only genuine source conflicts',async()=>{
 const {reconcileRetainedVectorLocalHost}=await import('../src/pdf-local-multiline-preview.mjs');
 const w=8,h=5,idx=(x,y)=>4*(y*w+x),blank=new Uint8ClampedArray(w*h*4).fill(255),mounted=blank.slice(),old=blank.slice(),clean=blank.slice();
 const blue=[0,0,255,255],softBlue=[160,160,255,255];
 for(let x=1;x<7;x++){clean.set(softBlue,idx(x,3));old.set(softBlue,idx(x,3));mounted.set(softBlue,idx(x,3));}
 // The title glyph touches the retained anti-aliased underline.
 for(let x=2;x<5;x++)for(let y=1;y<4;y++){old.set(blue,idx(x,y));mounted.set(blue,idx(x,y));}
 const host=mounted.slice();host.set([32,32,32,255],idx(6,1));const sourceAllowed=(x,y)=>x>=1&&x<7&&y>=1&&y<4;
 const args={mounted,localOriginal:old,clean,host,width:w,height:h,palette:['#0000ff'],sourceAllowed,extraAllowed:sourceAllowed};
 const actual=reconcileRetainedVectorLocalHost(args);assert.ok(actual);assert.deepEqual(actual.pixels.slice(idx(6,1),idx(6,1)+4),host.slice(idx(6,1),idx(6,1)+4));assert.deepEqual(actual.pixels.slice(idx(3,3),idx(3,3)+4),clean.slice(idx(3,3),idx(3,3)+4));
 const conflict=host.slice();conflict.set([0,0,0,255],idx(3,1));assert.equal(reconcileRetainedVectorLocalHost({...args,host:conflict}),null);
 const altered=mounted.slice();altered.set([8,8,255,255],idx(2,1));assert.equal(reconcileRetainedVectorLocalHost({...args,mounted:altered}),null);
});
test('exact selected multiline delta restores real foreground backing at a protected envelope edge, preserves every unrelated byte and rejects conflict/drift',async()=>{
 const {mergeMountedNativeMultilinePixels,mergeExactNativeMultilineBacking}=await import('../src/pdf-local-multiline-preview.mjs'),width=16,height=10,clean=new Uint8ClampedArray(width*height*4).fill(255),supports=[[1,1,10,4],[1,5,10,8]];
 const place=(p,x,y,v)=>p.set([v,v,v,255],(y*width+x)*4);
 place(clean,3,2,135);place(clean,13,3,114);
 const localOriginal=clean.slice();for(const [l,t,r,b] of supports)for(let x=l+1;x<r-1;x++)for(let y=t+1;y<b;y++)place(localOriginal,x,y,30);
 const host=localOriginal.slice();place(host,13,3,98);
 const args={mounted:localOriginal,localOriginal,clean,host,width,height,supports,palette:['#000000']};
 assert.equal(mergeMountedNativeMultilinePixels({...args,blocked:(x,y)=>x===3&&y===2}),null);
 const proof=mergeExactNativeMultilineBacking(args);assert.ok(proof);assert.equal(proof.pixels[(2*width+3)*4],135);assert.equal(proof.pixels[(3*width+13)*4],98);
 place(host,3,2,77);assert.equal(mergeExactNativeMultilineBacking(args),null);
 const drift=localOriginal.slice();place(drift,2,2,31);assert.equal(mergeExactNativeMultilineBacking({...args,mounted:drift}),null);
});

test('ordinary local owner loop uses one exact page source session and closes after all independent rows',async()=>{
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),helper=await readFile(new URL('../src/pdf-local-multiline-preview.mjs',import.meta.url),'utf8');
 const a=layout.indexOf('let lateLocalCommitted=false'),b=layout.indexOf('if(lateLocalCommitted)',a),loop=layout.slice(a,b);
 assert.match(loop,/localSourceSession=directOriginalLease\?acquireOrdinaryAdaptiveSession/);
 assert.match(loop,/await paintLocalReading\(reading,localSourceBytes,localSourceSession\)/);
 assert.match(loop,/finally\{await releaseOrdinaryAdaptiveSession\(localSourceSession\);adaptiveNote\('local-multiline-end'\);\}/);
 assert.match(layout,/if\(!ordinaryLocalVisual&&\(explicitSave\|\|exactOwnerLedger\|\|!args.directLease\)\)return createAdaptivePreviewSourceSession\(args\)/);
 assert.match(layout,/ordinarySharedAdaptiveSource=createAdaptivePreviewSourceSession\(\{\.\.\.args,ordinaryVisual:ordinaryLocalVisual\}\)/);
 assert.match(layout,/sourceTerminal=ordinarySharedAdaptiveSource\?await closeAdaptivePreviewSourceSession\(ordinarySharedAdaptiveSource,\{onStage:adaptiveNote\}\):true/);
 assert.match(layout,/if\(sourceTerminal===false\)\{adaptiveNote\('ordinary-final-source-session-terminal-held'\);adaptiveNote\('ordinary-final-source-held'\);return staleProcedure;\}/);
 assert.match(layout,/if\(ordinaryRetainedSceneCurrent&&!ordinaryRetainedSceneCurrent\(\)\)\{adaptiveNote\('ordinary-final-source-retained-scene-held'\);adaptiveNote\('ordinary-final-source-held'\);return staleProcedure;\}/);
 assert.match(helper,/acquireAdaptivePreviewSourcePage\(sourceSession,/);
 assert.match(helper,/sourceSession:retainedSource\?sourceSession:null/);
});

test('ordinary visual special pending local source is deferred exactly once to the final actual owner host',async()=>{
 const helper=await import('../src/pdf-local-multiline-preview.mjs'),u={orig:'Complete operational sentence',boxes:[{},{}]},other={orig:'Other',boxes:[{}]},reading={ordinal:0,unit:u,source:u.orig,current:()=>true},section={p:5,units:[u,other]},pending={page:5,state:'unsupported-layout',kind:'fo13-native-proof-pending',source:u.orig,translation:'已核對句子'};
 assert.equal(typeof helper.deferredOrdinaryLocalOwner,'function');
 assert.equal(helper.deferredOrdinaryLocalOwner({ordinaryVisual:true,section,reading,layout:[pending],placements:[]}),pending);
 assert.equal(helper.deferredOrdinaryLocalOwner({ordinaryVisual:false,section,reading,layout:[pending],placements:[]}),null);
 assert.equal(helper.deferredOrdinaryLocalOwner({ordinaryVisual:true,section,reading,layout:[pending],placements:[{rowId:0}]}),null);
 assert.equal(helper.deferredOrdinaryLocalOwner({ordinaryVisual:true,section:{...section,units:[u,{...u}]},reading,layout:[pending],placements:[]}),null);
 assert.equal(helper.deferredOrdinaryLocalOwner({ordinaryVisual:true,section,reading,layout:[{...pending,kind:'unrelated-failure'}],placements:[]}),null);
 const {readFile}=await import('node:fs/promises'),src=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(src,/deferredLocalOwners.push\(\{reading,pending\}\);continue;/);
 assert.match(src,/await paintLocalReading\(reading,sourceBytes,sourceSession,pending\)/);
});

test('local raw line resolver accepts only private current exact multi-item membership and re-read line source, not neighboring or copied owner',async()=>{
 const {resolveLocalNativeLineMembership}=await import('../src/pdf-local-multiline-preview.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs');
 const run=(str,x,y,width,hasEOL)=>({str,dir:'ltr',fontName:'F1',transform:[10,0,0,10,x,y],width,height:10,hasEOL});
 const raw={items:[run('Clean the',40,720,50,false),run('cover.',92,720,34,true),run('',40,710,0,true),run('Inspect valve.',40,695,85,true)]},view={width:612,height:792,rotation:0,viewBox:[0,0,612,792],transform:[1,0,0,-1,0,792]};
 const {section}=await extractNativePdfPageText({pg:{rotate:0},raw,view,p:1,OPS:{}}),sections=[section],doc={fileDigest:'a'.repeat(64),sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,'a'.repeat(64))};
 const unit=section.units[0],args={doc,section,ordinal:0,unit,raw:structuredClone(raw)};
 assert.equal(unit.orig,'Clean the cover.');
 const result=resolveLocalNativeLineMembership(args);assert.ok(result?.current());assert.deepEqual(result.lines,[[0,1]]);
 const wrong=structuredClone(raw);wrong.items[1].str='valve.';assert.equal(resolveLocalNativeLineMembership({...args,raw:wrong}),null);
 const moved=structuredClone(raw);moved.items[1].transform[4]+=1;assert.equal(resolveLocalNativeLineMembership({...args,raw:moved}),null);
 assert.equal(resolveLocalNativeLineMembership({...args,doc:{...doc,sections:sections.slice()}}),null);
 assert.equal(resolveLocalNativeLineMembership({...args,unit:section.units[1]}),null);
 assert.equal(resolveLocalNativeLineMembership({...args,ordinal:1}),null);
 raw.items[1].str='changed';assert.equal(result.current(),false);
});

test('ordinary white paragraph uses real canvas source and target pixels and rejects foreign, nonwhite backing, colored source and stale host',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{verifyOrdinaryWhiteParagraphPixels,ordinaryWhiteParagraphCandidates}=await import('../src/pdf-local-multiline-preview.mjs'),width=200,height=46;
 const raster=(rows,col='#000')=>{const c=createCanvas(width,height),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,width,height);g.font='16px sans-serif';g.fillStyle=col;for(const [t,x,y] of rows)g.fillText(t,x,y);return g.getImageData(0,0,width,height).data;};
 const sourceLines=[[0,0,200,23],[0,23,200,46]],targetLines=sourceLines,original=raster([['Step 12: clean',3,18],['continue',18,41]]),target=raster([['步驟 12：清潔',3,18],['繼續',18,41]]),clean=raster([]),host=original.slice(),args={original,host,clean,width,height,sourceLines,target,targetLines};
 assert.ok(verifyOrdinaryWhiteParagraphPixels(args));
 const dirty=clean.slice();dirty[0]=254;assert.equal(verifyOrdinaryWhiteParagraphPixels({...args,clean:dirty}),null);
 const stale=host.slice();stale[4]=0;assert.equal(verifyOrdinaryWhiteParagraphPixels({...args,host:stale}),null);
 const colored=raster([['Step 12: clean',3,18],['continue',18,41]],'#ff0000');assert.equal(verifyOrdinaryWhiteParagraphPixels({...args,original:colored,host:colored}),null);
 assert.equal(verifyOrdinaryWhiteParagraphPixels({...args,protectedBoxes:[[0,0,160,23]]}),null);
 assert.equal(verifyOrdinaryWhiteParagraphPixels({...args,target:clean}),null);
 assert.equal(verifyOrdinaryWhiteParagraphPixels({...args,targetLines:[[0,0,4,23],[0,23,4,46]]}),null);
 assert.equal(verifyOrdinaryWhiteParagraphPixels({...args,sourceLines:[[0,0,200,30],[0,0,200,46]]}),null);
 const a={ordinal:5,source:'Step 12: remove cover on',unit:{boxes:[{x:58.5,y:599.16,h:12}]}},b={ordinal:6,source:'ESC and clean back',unit:{boxes:[{x:117,y:586.2,h:12}]}};
 assert.deepEqual(ordinaryWhiteParagraphCandidates([a,b]),[[a,b]]);
 assert.deepEqual(ordinaryWhiteParagraphCandidates([a,{...b,ordinal:7}]).map(g=>g.length),[1,1]);
 assert.deepEqual(ordinaryWhiteParagraphCandidates([{...a,source:a.source+'.'},b]).map(g=>g.length),[1,1]);
});

test('run-in bold heading uses only the exact source prefix and current Chinese target prefix, never inferred partial emphasis',async()=>{
 const {readOrdinaryRunInBoldPrefix,verifyOrdinaryWhiteParagraphPixels}=await import('../src/pdf-local-multiline-preview.mjs');
 const s='Reticle Bar Code – The reticle barcode is read as the reticle is removed from the reticle carrier.',t='光罩條碼：光罩從光罩載具取出時會讀取其條碼。';
 assert.equal(readOrdinaryRunInBoldPrefix(s,t,'Reticle Bar Code'),'光罩條碼');assert.equal(readOrdinaryRunInBoldPrefix(s,t,'Reticle'),null);assert.equal(readOrdinaryRunInBoldPrefix(s,t.replace('：','，'),'Reticle Bar Code'),null);assert.equal(readOrdinaryRunInBoldPrefix(s.replace(' – ',' '),t,'Reticle Bar Code'),null);assert.equal(readOrdinaryRunInBoldPrefix(s,'Reticle Bar Code: rest','Reticle Bar Code'),null);
 const width=8,height=8,clean=new Uint8ClampedArray(width*height*4).fill(255),original=clean.slice(),target=clean.slice();for(let i=0;i<24;i++)original.set([0,0,0,255],i*4);for(let i=32;i<56;i++)target.set([0,0,0,255],i*4);
 const args={original,host:original.slice(),clean,width,height,sourceLines:[[0,0,8,4]],target,targetLines:[[0,4,8,8]]};assert.ok(verifyOrdinaryWhiteParagraphPixels(args));const vector=clean.slice();vector.set([255,0,0,255],(3*width+7)*4);assert.equal(verifyOrdinaryWhiteParagraphPixels({...args,clean:vector}),null,'an actual foreign vector pixel under the conservative envelope still rejects the whole local transaction');
});

test('typed ordinary figure callout keeps exact bold heading, separate colon and two literal SKU colors/underlines, rejects foreign role or changed source/target',async()=>{
 const {readOrdinaryTypedFigureStyles,matchesOrdinaryTypedOpaqueColor,verifyOrdinaryWhiteParagraphPixels}=await import('../src/pdf-local-multiline-preview.mjs');
 const source='Fig 67 & 68: FTPEN-1 guiding a saturated MiraWIPE® beneath Degas Heater',target='圖 67、68：用 FTPEN-1 筆身帶動浸濕的 MiraWIPE®，擦拭除氣加熱器下方。',roles=[{index:440,text:'Fig 67 & 68',ink:'#000000',bold:true,italic:false},{index:449,text:': ',ink:'#000000',bold:true,italic:false},{index:456,text:'FTPEN',ink:'#0070c0',bold:false,italic:false},{index:465,text:'-1',ink:'#0000ff',bold:false,italic:false},{index:478,text:'guiding a saturated ',ink:'#000000',bold:false,italic:false},{index:482,text:'MiraWIPE® beneath Degas Heater',ink:'#000000',bold:false,italic:false}],marks=[{show:440,ink:'#000000',offset:.065,thickness:.10},{show:456,ink:'#0070c0',offset:.09,thickness:.06},{show:465,ink:'#0000ff',offset:.09,thickness:.06}];
 const p=readOrdinaryTypedFigureStyles({source,target,roles,marks});assert.ok(p);assert.deepEqual(p.map(r=>[target.slice(r.start,r.end),r.ink,r.bold,!!r.underlineThickness]),[['圖 67、68','#000000',true,true],['：','#000000',true,false],['FTPEN','#0070c0',false,true],['-1','#0000ff',false,true]]);
 for(const args of [{target:target.replace('FTPEN-1','FTPEN-2')},{target:target.replace('68','69')},{target:target+' FTPEN-1'},{roles:roles.map(r=>r.index===456?{...r,ink:'#ff0000'}:r)},{marks:marks.slice(0,-1)},{marks:[...marks,{show:449,ink:'#000000',offset:.07,thickness:.07}]}])assert.equal(readOrdinaryTypedFigureStyles({source,target,roles,marks,...args}),null);
 assert.ok(matchesOrdinaryTypedOpaqueColor(new Uint8ClampedArray([0,112,192,255]),'#0070c0'));assert.equal(matchesOrdinaryTypedOpaqueColor(new Uint8ClampedArray([0,112,193,255]),'#0070c0'),false);
 const width=8,height=8,clean=new Uint8ClampedArray(width*height*4).fill(255),original=clean.slice(),paint=clean.slice();for(let i=0;i<24;i++)original.set([232,242,250,255],i*4);for(let i=32;i<56;i++)paint.set([0,0,255,255],i*4);
 const args={original,host:original.slice(),clean,width,height,sourceLines:[[0,0,8,4]],target:paint,targetLines:[[0,4,8,8]],sourceColors:[{box:[0,0,8,4],ink:'#0070c0'}],targetColors:[{box:[0,4,8,8],ink:'#0000ff'}]};
 // Strong target ink uses ordinary black/blue threshold; add a BLACK
 // independently typed target pixel patch to satisfy whole-target darkness.
 for(let i=32;i<40;i++)paint.set([0,0,0,255],i*4);
 assert.ok(verifyOrdinaryWhiteParagraphPixels(args));const foreign=original.slice();foreign.set([255,0,0,255],0);assert.equal(verifyOrdinaryWhiteParagraphPixels({...args,original:foreign,host:foreign}),null);assert.equal(verifyOrdinaryWhiteParagraphPixels({...args,sourceColors:[]}),null);
});

test('ordinary one-draw alpha restores exact selected source on a coloured backing and preserves unrelated nonwhite art',async()=>{
 const {composeOrdinaryNaturalOwner}=await import('../src/pdf-local-multiline-preview.mjs');const {ordinaryPreviewVacancyIndex}=await import('../src/ordinary-rendered-page-preview.mjs');
 const w=20,h=10,background=[200,150,80,255],ink=[0,80,180],clean=new Uint8ClampedArray(w*h*4),sourceBox=[1,1,6,9],targetBoxes=[[7,1,13,9]];
 for(let k=0;k<clean.length;k+=4)clean.set(background,k);clean.set([250,0,0,255],(5*w+15)*4);
 const original=clean.slice(),alpha=new Uint8ClampedArray(clean.length);for(let y=1;y<9;y++)for(let x=1;x<6;x++)original.set([...ink,255],(y*w+x)*4);for(let y=1;y<9;y++)for(let x=7;x<13;x++)alpha.set([...ink,255],(y*w+x)*4);
 const args={original,host:original.slice(),clean,alpha,width:w,height:h,sourceBox,targetBoxes,background,ink},out=composeOrdinaryNaturalOwner(args);assert.ok(out);assert.equal(out.sourceInk,40);assert.equal(out.targetInk,48);assert.deepEqual(out.pixels.subarray((5*w+15)*4,(5*w+15)*4+4),new Uint8ClampedArray([250,0,0,255]));
 const mixed=alpha.slice(),alternate=[10,20,30];for(let y=1;y<9;y++)for(let x=10;x<13;x++)mixed.set([...alternate,255],(y*w+x)*4);const targetInkRoles=[{box:[7,1,10,9],ink},{box:[10,1,13,9],ink:alternate}];assert.ok(composeOrdinaryNaturalOwner({...args,alpha:mixed,targetInkRoles}));assert.equal(composeOrdinaryNaturalOwner({...args,alpha:mixed}),null);const wrong=mixed.slice();wrong.set([200,0,0,255],(2*w+11)*4);assert.equal(composeOrdinaryNaturalOwner({...args,alpha:wrong,targetInkRoles}),null);
 const foreign=alpha.slice();foreign.set([...ink,255],(5*w+15)*4);assert.equal(composeOrdinaryNaturalOwner({...args,alpha:foreign}),null,'cannot obscure a different physical mark');
 const dirty=clean.slice();dirty.set([250,0,0,255],(2*w+8)*4);assert.equal(composeOrdinaryNaturalOwner({...args,clean:dirty}),null,'target glyph cannot cross a different underlying pixel');
 const stale=original.slice();stale[0]=0;const preserved=composeOrdinaryNaturalOwner({...args,host:stale});assert.ok(preserved);assert.equal(preserved.pixels[0],0,'unrelated already-painted cell is preserved');const sourceDrift=original.slice();sourceDrift[(2*w+2)*4]=1;assert.equal(composeOrdinaryNaturalOwner({...args,host:sourceDrift}),null);const targetDrift=original.slice();targetDrift[(2*w+8)*4]=1;assert.equal(composeOrdinaryNaturalOwner({...args,host:targetDrift}),null);const m1=new Uint8ClampedArray(alpha.length),m2=m1.slice(),coverage=m1.slice();for(let y=1;y<9;y++)for(let x=7;x<13;x++){const k=(y*w+x)*4;(x<10?m1:m2)[k+3]=255;coverage[k+3]=255;}assert.ok(composeOrdinaryNaturalOwner({...args,alpha:coverage,targetInkRoles,targetRoleLayers:[{alpha:m1,ink},{alpha:m2,ink:alternate}]}),'monochrome target coverage uses independently authored role color');
 const index=ordinaryPreviewVacancyIndex(original,clean,w,h,background);assert.equal(index([7,1,13,9]),true);assert.equal(index([1,1,6,9]),false);assert.equal(index([15,5,16,6]),false);
});
test('ordinary natural delta receipt ignores untouched crop fringe but refuses source or chosen target changes permanently',async()=>{
 const {captureOrdinaryNaturalDelta}=await import('../src/pdf-local-multiline-preview.mjs');const a=new Uint8ClampedArray(16).fill(255),b=a.slice();b.set([0,0,0,255],4);
 const proof=captureOrdinaryNaturalDelta(a,b);assert.ok(proof.current(b));const c=b.slice();c.set([100,0,0,255],12);assert.ok(proof.current(c),'legitimate later disjoint owner in untouched rectangle margin');c[4]=9;assert.equal(proof.current(c),false);c[4]=0;assert.equal(proof.current(c),false,'owner drift sticky');
});

// Fo28 actual retained seven-line caption has a black-underlined figure
// identifier, separate bold colon and ordinary black text, no color SKU.
test('monochrome figure callout preserves its exact genuine heading underline and rejects a changed role',async()=>{
 const {readOrdinaryTypedFigureStyles}=await import('../src/pdf-local-multiline-preview.mjs');
 const source='Fig 2: Use 800 Grit Diamond ScrubPAD to clean chamber walls and bottom. It may help to fold the ScrubPAD in half',target='圖 2：使用 800 Grit 鑽石研磨墊（Diamond ScrubPAD）清潔腔室內壁及底部。可將 ScrubPAD 研磨墊對折，以利清潔。';
 const roles=[[254,'Fig 2',true],[261,':',true],[267,'  Use 800 ',false],[271,'Grit Diamond ',false],[275,'ScrubPAD to clean ',false],[279,'chamber walls and ',false],[281,'bottom. It may ',false],[285,'help to fold the ',false],[289,'ScrubPAD in half',false]].map(([index,text,bold])=>({index,text,bold,italic:false,ink:'#000000'}));
 const marks=[{show:254,ink:'#000000',offset:.0659,thickness:.1018}],args={source,target,roles,marks};
 const spans=readOrdinaryTypedFigureStyles(args);assert.ok(spans);assert.deepEqual(spans.map(r=>[target.slice(r.start,r.end),r.ink,r.bold,!!r.underlineThickness]),[['圖 2','#000000',true,true],['：','#000000',true,false]]);
 for(const bad of [{marks:[]},{marks:[{...marks[0],show:261}]},{marks:[...marks,{...marks[0],show:267}]},{target:target.replace('圖 2','圖 3')},{roles:roles.map(r=>r.index===267?{...r,ink:'#ff0000'}:r)},{roles:roles.map(r=>r.index===267?{...r,bold:true}:r)},{roles:roles.map(r=>r.index===289?{...r,text:'other'}:r)}])assert.equal(readOrdinaryTypedFigureStyles({...args,...bad}),null);
});

test('ordinary actual mixed authored SKU glyphs use exact source-role delta and preserve foreign backing',async()=>{
 const {mergeOrdinaryMixedLocalSkuBacking,composeOrdinaryLocalSkuGlyphs}=await import('../src/pdf-local-multiline-preview.mjs');
 const w=16,h=8,blank=new Uint8ClampedArray(w*h*4).fill(255),source=blank.slice(),clean=blank.slice(),host=blank.slice(),pos=(x,y)=>(y*w+x)*4;
 const blue=[0,112,192],black=[0,0,0],roles=[{box:[1,1,6,5],ink:black},{box:[6,1,11,5],ink:blue}],supports=[[1,1,11,5]];
 for(let y=2;y<4;y++)for(let x=2;x<10;x++){const ink=x<6?black:blue;source.set([...ink,255],pos(x,y));host.set([...ink,255],pos(x,y));}
 host.set([33,55,77,255],pos(14,6));const args={mounted:source,localOriginal:source,clean,host,width:w,height:h,supports,roles,minInk:4};
 const proof=mergeOrdinaryMixedLocalSkuBacking(args);assert.ok(proof);assert.deepEqual([...proof.pixels.subarray(pos(14,6),pos(14,6)+4)],[33,55,77,255]);assert.equal(proof.changed,16);
 const wrong=source.slice();wrong.set([...blue,255],pos(3,2));assert.equal(mergeOrdinaryMixedLocalSkuBacking({...args,mounted:wrong,localOriginal:wrong,host:wrong}),null);
 const genuine=source.slice();genuine.set([230,230,230,255],pos(2,1));const genuineHost=host.slice();genuineHost.set([230,230,230,255],pos(2,1));assert.ok(mergeOrdinaryMixedLocalSkuBacking({...args,mounted:genuine,host:genuineHost}));
 const stray=source.slice();stray.set([255,0,0,255],pos(2,1));assert.equal(mergeOrdinaryMixedLocalSkuBacking({...args,mounted:stray,host:stray}),null);
 const moved=host.slice();moved.set([10,10,10,255],pos(3,2));assert.equal(mergeOrdinaryMixedLocalSkuBacking({...args,host:moved}),null);
 const alpha=new Uint8ClampedArray(w*h*4);alpha.set([...black,255],pos(3,2));alpha.set([...blue,255],pos(7,2));alpha.set([...blue,128],pos(8,2));
 const out=composeOrdinaryLocalSkuGlyphs({glyphs:alpha,clean,merged:proof.pixels,width:w,height:h,roles,blocked:()=>false});assert.ok(out);assert.deepEqual([...out.pixels.subarray(pos(7,2),pos(7,2)+4)],[...blue,255]);assert.deepEqual([...out.pixels.subarray(pos(14,6),pos(14,6)+4)],[33,55,77,255]);
 alpha.set([...blue,255],pos(4,2));assert.equal(composeOrdinaryLocalSkuGlyphs({glyphs:alpha,clean,merged:proof.pixels,width:w,height:h,roles,blocked:()=>false}),null);
});

// Exact opaque white authored blue samples from the independently captured
// actual source role Fo03 p1 #32 (source frame 965c824b…) and Fo09 p1 #23
// (source frame e97f06c0…). Each pixel has a unique integer alpha witness
// using source channel R=0. The real source host is not a synthetic
// continuous RGB interpolation: only exact existing 8-bit raster identity
// may pass the mixed selected-SHOW omission transaction.
test('actual original mixed SKU source samples admit exact premultiplied white replay without widening host protection',async()=>{
 const {mergeOrdinaryMixedLocalSkuBacking}=await import('../src/pdf-local-multiline-preview.mjs');
 const blueSamples=[[39,133,201],[55,142,205],[228,240,249],[11,118,194],[27,127,198],[188,217,239],[204,226,243],[23,124,197],[35,131,200],[5,114,193],[19,122,196],[71,151,209],[46,137,203],[232,242,250],[248,251,254],[240,247,252],[7,115,193],[244,249,253],[236,244,251],[15,120,195],[3,113,192],[14,119,195],[252,253,255]];
 const w=32,h=8,clean=new Uint8ClampedArray(w*h*4).fill(255),source=clean.slice(),pos=(x,y)=>(y*w+x)*4;
 const roles=[{box:[1,1,6,6],ink:[0,0,0]},{box:[6,1,30,6],ink:[0,112,192]}],supports=[[1,1,30,6]];
 for(let x=2;x<5;x++)source.set([0,0,0,255],pos(x,2));
 for(const [i,p] of blueSamples.entries())source.set([...p,255],pos(6+i,2));
 const host=source.slice();host.set([23,48,99,255],pos(31,6));
 const args={mounted:source,localOriginal:source,clean,host,width:w,height:h,supports,roles,minInk:3};
 const out=mergeOrdinaryMixedLocalSkuBacking(args);assert.ok(out);assert.equal(out.changed,blueSamples.length+3);assert.deepEqual([...out.pixels.subarray(pos(31,6),pos(31,6)+4)],[23,48,99,255]);
 const wrong=source.slice();wrong.set([5,114,196,255],pos(6,2));assert.equal(mergeOrdinaryMixedLocalSkuBacking({...args,mounted:wrong,localOriginal:wrong,host:wrong}),null);
 const stale=host.slice();stale.set([5,114,196,255],pos(6,2));assert.equal(mergeOrdinaryMixedLocalSkuBacking({...args,host:stale}),null);
 const backing=clean.slice();backing.set([253,248,255,255],pos(6,2));assert.equal(mergeOrdinaryMixedLocalSkuBacking({...args,clean:backing}),null);
 const foreign=source.slice();foreign.set([5,114,193,255],pos(31,2));assert.equal(mergeOrdinaryMixedLocalSkuBacking({...args,mounted:foreign,localOriginal:foreign,host:foreign}),null);
});


test('actual Fo18 canonical primary current terminology projection obtains local reading only, not strict or changed target authority',async()=>{
 const {captureCurrentLocalMultilineReadings}=await import('../src/pdf-local-multiline-preview.mjs'),{boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 const {default:pack}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{default:catalog}=await import('../src/public-reconstructed-body-catalog.json',{with:{type:'json'}});
 const p=pack.find(v=>v.id==='foamtec-18'),source=p.body[0].lines[6],old=catalog.find(v=>v.edition===p.rawSHA&&v.page===1).members.find(v=>v.index===6).target,terms=new Map(),target=projectRequiredTerminology(source,old,terms,{retainHeldReading:true});
 assert.equal(target,old,'current exact canonical target already contains the required terminology');assert.match(target,/TXZ® 腔室/u);
 const unit={orig:source,text:source,tr:null,boxes:[{},{}]},section={p:1,units:[unit]},body={lines:[source],result:[target],unresolved:[false]},marker=Object.freeze({sourceSHA:sha(source),targetSHA:sha(old),text:old,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,primaryOnly:true,literal:false}),args={section,body,readPrimary:()=>marker,current:()=>true};
 assert.equal(captureCurrentLocalMultilineReadings(args).length,1);
 assert.equal(captureCurrentLocalMultilineReadings({...args,readPrimary:()=>({...marker,nativeOnly:true})}).length,0);
 // Exact previous canonical wording before the current authenticated target revision.
 const legacy=old.replace('TXZ® 腔室','TXZ® CHAMBER'),historical=Object.freeze({...marker,text:legacy,targetSHA:sha(legacy)});
 const historicArgs={...args,readPrimary:()=>historical};
 assert.equal(captureCurrentLocalMultilineReadings(historicArgs).length,0);
 assert.equal(captureCurrentLocalMultilineReadings({...historicArgs,ordinaryTerms:terms})[0]?.target,target);
 const [r]=captureCurrentLocalMultilineReadings({...args,ordinaryTerms:terms});assert.ok(r?.current());assert.equal(r.target,target);assert.equal(unit.tr,null);
 body.result[0]=target.replace('腔室','其他');assert.equal(r.current(),false);assert.equal(captureCurrentLocalMultilineReadings({...args,ordinaryTerms:terms}).length,0);
});

// The actual selected omission distinguishes an existing neighbor's edge
// from genuine source conflict. No source RGB quantization classifier.
test('ordinary current source delta preserves a prior neighbor at an unselected edge, refuses a genuine selected-host conflict',async()=>{
 const {mergeCurrentOrdinarySelectedSource}=await import('../src/pdf-local-multiline-preview.mjs'),w=8,h=6,k=(x,y)=>(y*w+x)*4;
 const clean=new Uint8ClampedArray(w*h*4).fill(255),localOriginal=clean.slice(),mounted=clean.slice();
 const set=(p,x,y,v)=>p.set([...v,255],k(x,y));set(localOriginal,2,2,[1,115,193]);set(mounted,2,2,[4,112,191]);set(mounted,3,3,[7,90,161]);set(mounted,6,4,[133,133,133]);
 const host=mounted.slice();set(host,3,3,[12,12,12]);const args={mounted,localOriginal,clean,host,width:w,height:h,supports:[[1,1,5,5]]};
 const q=mergeCurrentOrdinarySelectedSource(args);assert.ok(q);assert.deepEqual(Array.from(q.pixels.slice(k(3,3),k(3,3)+4)),[12,12,12,255]);assert.deepEqual(Array.from(q.pixels.slice(k(6,4),k(6,4)+4)),[133,133,133,255]);assert.deepEqual(Array.from(q.pixels.slice(k(2,2),k(2,2)+4)),[255,255,255,255]);
 const conflict=host.slice();set(conflict,2,2,[8,8,8]);assert.equal(mergeCurrentOrdinarySelectedSource({...args,host:conflict}),null);assert.equal(mergeCurrentOrdinarySelectedSource({...args,blocked:(x,y)=>x===2&&y===2}),null);
});
test('ordinary authentic nonwhite selected source restores independently omitted backing without modifying foreign source',async()=>{
 const {mergeCurrentOrdinarySelectedSource}=await import('../src/pdf-local-multiline-preview.mjs'),w=9,h=7,k=(x,y)=>(y*w+x)*4;
 const clean=new Uint8ClampedArray(w*h*4),original=new Uint8ClampedArray(w*h*4);for(let i=0;i<clean.length;i+=4){clean.set([100,110,80,255],i);original.set([100,110,80,255],i);}
 const mounted=original.slice(),localOriginal=original.slice();localOriginal.set([230,20,20,255],k(3,3));mounted.set([220,30,30,255],k(3,3));mounted.set([190,40,40,255],k(4,3));mounted.set([20,20,20,255],k(6,3));
 const args={mounted,localOriginal,clean,host:mounted.slice(),width:w,height:h,supports:[[2,2,7,5]],blocked:()=>true,retainedVector:()=>true};
 assert.equal(mergeCurrentOrdinarySelectedSource(args),null);
 const got=mergeCurrentOrdinarySelectedSource({...args,authoredBacking:true,foreignTextBlocked:(x,y)=>x===6&&y===3});assert.ok(got);assert.deepEqual(got.pixels.slice(k(3,3),k(3,3)+4),clean.slice(k(3,3),k(3,3)+4));assert.deepEqual(got.pixels.slice(k(4,3),k(4,3)+4),clean.slice(k(4,3),k(4,3)+4));assert.deepEqual(got.pixels.slice(k(6,3),k(6,3)+4),mounted.slice(k(6,3),k(6,3)+4));
 const host=mounted.slice();host.set([1,2,3,255],k(3,3));assert.equal(mergeCurrentOrdinarySelectedSource({...args,host,authoredBacking:true,foreignTextBlocked:()=>false}),null);
 assert.equal(mergeCurrentOrdinarySelectedSource({...args,authoredBacking:true,foreignTextBlocked:()=>true}),null);
});
test('ordinary local rectangles may touch prior whitespace, but actual existing translated ink and protected source cannot change',async()=>{
 const {ordinaryRetainedOverlapConflict}=await import('../src/pdf-local-multiline-preview.mjs'),w=6,h=6,k=(x,y)=>(y*w+x)*4;
 const original=new Uint8ClampedArray(w*h*4).fill(255),host=original.slice(),next=host.slice();host[k(2,2)]=0;next[k(2,2)]=0;next[k(3,3)]=0;
 const args={original,host,next,width:w,height:h,priorText:[[1,1,5,5]],protectedBoxes:[[4,4,6,6]]};
 assert.equal(ordinaryRetainedOverlapConflict(args),false);
 const overwrite=next.slice();overwrite[k(2,2)]=255;assert.equal(ordinaryRetainedOverlapConflict({...args,next:overwrite}),true);
 const protectedWrite=next.slice();protectedWrite[k(5,5)]=0;assert.equal(ordinaryRetainedOverlapConflict({...args,next:protectedWrite}),true);
});
test('a real independently selected authored SHOW may restore its own raised ink at a nominal foreign envelope edge',async()=>{
 const {mergeCurrentOrdinarySelectedSource}=await import('../src/pdf-local-multiline-preview.mjs'),w=8,h=6,k=(x,y)=>(y*w+x)*4,clean=new Uint8ClampedArray(w*h*4).fill(255),mounted=clean.slice(),localOriginal=clean.slice();
 mounted.set([31,31,31,255],k(3,2));localOriginal.set([40,40,40,255],k(3,2));const args={mounted,localOriginal,clean,host:mounted.slice(),width:w,height:h,supports:[[2,1,6,5]],blocked:()=>true,authoredBacking:true,foreignTextBlocked:()=>true};
 assert.equal(mergeCurrentOrdinarySelectedSource(args),null);const got=mergeCurrentOrdinarySelectedSource({...args,selectedInkAt:(x,y)=>x===3&&y===2});assert.ok(got);assert.equal(got.pixels[k(3,2)],255);
});

// Shared no-text source plane may contain other removed owners. A current
// selected SHOW crop must restore only its actual source and keep others.
test('ordinary shared source crop isolates current disjoint SHOW support, not whole paragraph blanking',async()=>{
 const {projectOrdinarySharedSelectedClean}=await import('../src/pdf-local-multiline-preview.mjs');
 const w=8,h=5,mounted=new Uint8ClampedArray(w*h*4).fill(255),clean=mounted.slice(),set=(a,x,y,v)=>a.set([v,v,v,255],(y*w+x)*4);
 set(mounted,2,1,40);set(mounted,3,1,110);set(mounted,6,3,60);
 const opts={mounted,clean,width:w,height:h,supports:[[1,0,5,3]],selectedShows:[[1,1,5,2]],foreign:[[5,2,8,5]]};
 const projected=projectOrdinarySharedSelectedClean(opts);assert.ok(projected);assert.equal(projected[(1*w+2)*4],255);assert.equal(projected[(3*w+6)*4],60);
 assert.equal(projectOrdinarySharedSelectedClean({...opts,foreign:[[3,1,4,2]]}),null);
 const missing=mounted.slice();set(missing,1,2,30);assert.equal(projectOrdinarySharedSelectedClean({...opts,mounted:missing}),null);
});

test('ordinary display binding failure is sticky across actual renderer callbacks, never rechecks whole source for every operator',async()=>{
 const {readFile}=await import('node:fs/promises');
 for(const [file,needle,finish,preamble,bindings] of [
  ['pdf-local-multiline-preview.mjs','const filter=(i,actual)=>{if(!valid)return false;',';\n   try{await page.render', 'let binding=null,alpha=null,valid=true,inlinePaths=null,seenInline=new Set();', 'const inline=null,ordinaryScene=true,list={},OPS={showText:1},groups=[[0]],hashes=[[]],g={};const bindOrdinaryPreviewDisplayShows=bind,bindRecoveredNativeDisplayShows=bind,bindAdaptiveAlphaPaintFilter=()=>null,bindAdaptiveGroupedAlphaPaintFilter=()=>null;'],
  ['ordinary-rendered-page-preview.mjs','const filter=(i,actual)=>{if(!filterCurrent)return false;',';\n  let filtered','let binding=null,alpha=null,filterCurrent=true;', 'const list={},OPS={showText:1},ids=[0],hashes=[[]],cc={};const bindOrdinaryPreviewDisplayShows=bind,bindAdaptiveAlphaPaintFilter=()=>null;'],
  ['ordinary-rendered-page-preview.mjs','const tf=(i,actual)=>{if(!tfCurrent)return false;',';\n   let tc','let tb=null,ta=null,tfCurrent=true;', 'const list={},OPS={showText:1},ids=[0],hashes=[[]],cg={};const bindOrdinaryPreviewDisplayShows=bind,bindAdaptiveAlphaPaintFilter=()=>null;'],
  ['pdf-local-multiline-preview.mjs','const filter=(i,actual)=>{\n    if(!sameList)return false;',';\n   const task=page.render','let sameList=true,binding=null,displayList=null,paths=null;', 'const list={},OPS={},sourceGroups=[[0]],hashes=[[]],typedMarks=[],observed=new Set(),textOps=new Set();const bindRecoveredNativeDisplayShows=bind;']
 ]){const s=await readFile(new URL('../src/'+file,import.meta.url),'utf8'),a=s.indexOf(needle),b=s.indexOf(finish,a);assert.ok(a>=0&&b>a);let count=0;const filter=new Function('bind',preamble+bindings+s.slice(a,b+1)+'return '+(needle.startsWith('const tf=')?'tf':'filter'))(()=>{count++;return null;});for(let i=0;i<100;i++)assert.equal(filter(i,{}),false);assert.equal(count,1,file+':'+needle);}
});

test('colored warning and staggered source bands search measured vacant target geometry without shrinking otherwise readable text',async()=>{
 const {planOrdinaryBackedParagraph}=await import('../src/pdf-local-multiline-preview.mjs');
 const {planAdaptivePdfParagraph}=await import('../src/pdf-paragraph-reflow.mjs');
 const {ordinaryPreviewVacancyIndex}=await import('../src/ordinary-rendered-page-preview.mjs');
 const {createCanvas}=await import('@napi-rs/canvas');
 // Exact source line geometry and yellow backing extents observed in the
 // Fo01 p1 PROBLEM owner. This focused synthetic field has no source PDF
 // rendering/paint authority: the actual retained source regression separately
 // compares the original operators and independent text-free yellow plane.
 const width=928,height=1200,scale=1200/792,rgba=new Uint8ClampedArray(width*height*4).fill(255),yellow=[255,255,0,255];
 for(const [l,t,r,b] of [[308,694,774,716],[308,716,806,738]])for(let y=t;y<b;y++)for(let x=l;x<r;x++)rgba.set(yellow,(y*width+x)*4);
 const original=rgba.slice(),clean=rgba.slice(),originalIndex=ordinaryPreviewVacancyIndex(original,clean,width,height,yellow),cleanIndex=ordinaryPreviewVacancyIndex(clean,clean,width,height,yellow);
 const area=[202.68,304.98,532.410204,332.655],target='問題：將 DPS 腔室送往廠外，委託外部零件清潔廠商清洗。',project=q=>[Math.floor(q[0]*scale),Math.floor((792-q[3])*scale),Math.ceil(q[2]*scale),Math.ceil((792-q[1])*scale)],g=createCanvas(8,8).getContext('2d');
 const actualMeasure=(text,size,style)=>{g.font=`${style.bold?'bold ':''}${size*scale}px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif`;const q=g.measureText(text);return {width:q.width/scale,left:q.actualBoundingBoxLeft/scale,right:q.actualBoundingBoxRight/scale,ascent:q.actualBoundingBoxAscent/scale,descent:q.actualBoundingBoxDescent/scale};};
 // Deterministic geometry metrics exercise the staggered vacancy itself;
 // installed platform CJK fonts may legitimately reach the same nominal fit.
 const measure=(text,size)=>{const width=[...text].reduce((n,c)=>n+size*(/\p{Script=Han}/u.test(c)?1.15:0.55),0);return {width,left:0,right:width,ascent:size*.8,descent:size*.19};};
 const options={target,sourceScopes:[area],page:[0,0,612,792],protectedScopes:[[203,335,367,349],[202,270,549,290]],nominalSize:12,measure,baseStyle:{bold:true,italic:false,ink:'#0070c0'},isVacant:q=>originalIndex(project(q)),targetInkVacant:q=>cleanIndex(project(q)),current:()=>true,memoizedMeasurement:true,fullVacantOwnerArea:true};
 const old=planAdaptivePdfParagraph(options),natural=planOrdinaryBackedParagraph(options,yellow);
 assert.ok(old?.complete&&natural?.complete);assert.equal(natural.lines.map(x=>x.text).join(''),target);
 assert.ok(natural.size>old.size,JSON.stringify({message:'actual free yellow bands must produce a larger complete fit than fixed baseline/longest-line search',old:old.size,natural:natural.size,oldLines:old.lines.map(x=>x.scope),naturalLines:natural.lines.map(x=>x.scope)}));
 assert.equal(natural.paintAuthority,false);assert.equal(natural.physicalAcceptance,'held');
 // Separately use real installed glyph metrics. A current baseline that
 // already reaches the same readable fit is legitimate, not a CI failure.
 const native=planOrdinaryBackedParagraph({...options,measure:actualMeasure},yellow);
 assert.ok(native?.complete);assert.equal(native.lines.map(x=>x.text).join(''),target);
 for(const line of native.lines){assert.ok(cleanIndex(project([line.x+line.left,line.y-line.descent,line.x+line.right,line.y+line.ascent])),'actual measured target ink must stay on its vacant source backing');}

 for(const line of natural.lines){assert.ok(line.scope[0]>=area[0]);assert.ok(line.scope[3]<=area[3]);}
 assert.equal(planOrdinaryBackedParagraph({...options,current:()=>false},yellow),null);
});

test('actual MIT terminal author source measured in-page crop is not rejected by an arbitrary pixel-allocation threshold',async()=>{
 const {ordinaryLocalCropAdmissible}=await import('../src/pdf-local-multiline-preview.mjs');
 // Exact current MIT page-2 original source SHOWs, viewport 1200/792,
 // no raster/source/annotation foreign owner intersects this local author field.
 const area=[60.06,335.28000000000003,611.82,477.18000000000006],pixelBounds=[91,476,928,692],pageSize=[928,1200],shows=[
 [62.34000015258789,462.6443976593018,96.58442272491456,474.7223971557617],
 [96.59979472427369,462.6443976593018,157.37848419036865,474.7223971557617],
 [157.37958219032288,462.6443976593018,259.03022195243835,474.7223971557617]].map(bounds=>({bounds}));
 const args={area,pixelBounds,pageSize,shows,naturalOrdinary:true};
 assert.equal((pixelBounds[2]-pixelBounds[0])*(pixelBounds[3]-pixelBounds[1]),180792);
 assert.equal(ordinaryLocalCropAdmissible(args),true);
 assert.equal(ordinaryLocalCropAdmissible({...args,pixelBounds:[91,476,929,692]}),false);
 assert.equal(ordinaryLocalCropAdmissible({...args,shows:[...shows,{bounds:[1,1,2,2]}]}),false);
 assert.equal(ordinaryLocalCropAdmissible({...args,pixelBounds:[91,476,91,692]}),false);
});

test('actual glyph fit and local paint proof admit a larger verified crop while rejecting protected or mismatched actual backing',async()=>{
 const {composeOrdinaryNaturalOwner}=await import('../src/pdf-local-multiline-preview.mjs');
 const width=1000,height=181,clean=new Uint8ClampedArray(width*height*4).fill(255),original=clean.slice(),alpha=new Uint8ClampedArray(clean.length);
 const k=(x,y)=>(y*width+x)*4;
 for(let y=10;y<15;y++)for(let x=10;x<17;x++)original.set([0,0,0,255],k(x,y));
 for(let y=20;y<25;y++)for(let x=20;x<27;x++)alpha.set([0,0,0,255],k(x,y));
 const host=original.slice(),args={original,host,clean,alpha,width,height,sourceBox:[5,5,30,18],targetBoxes:[[10,18,35,30]]};
 const result=composeOrdinaryNaturalOwner(args);assert.ok(result);assert.equal(result.pixels[k(10,10)],255);assert.equal(result.pixels[k(20,20)],0);
 assert.equal(composeOrdinaryNaturalOwner({...args,alpha:alpha.subarray(0,4)}),null);
 const foreign=clean.slice();foreign.set([0,0,0,255],k(20,20));assert.equal(composeOrdinaryNaturalOwner({...args,clean:foreign}),null);
 const stale=host.slice();stale.set([25,25,25,255],k(10,10));assert.equal(composeOrdinaryNaturalOwner({...args,host:stale}),null);
});

test('actual suffixed Fig 10b heading and before underline have precisely authored target roles',async()=>{
 const {readOrdinaryTypedFigureStyles}=await import('../src/pdf-local-multiline-preview.mjs');
 const source='Fig 10b: Degas Heater before scrub with 360 Grit Diamond ScrubPAD',target='圖 10b：使用360 Grit 鑽石研磨墊（Diamond ScrubPAD）擦洗前的除氣加熱器（Degas Heater）';
 const roles=[{index:450,text:'Fig 10b',ink:'#000000',bold:true,italic:false},{index:460,text:':  Degas Heater ',ink:'#000000',bold:false,italic:false},{index:465,text:'before',ink:'#000000',bold:false,italic:false},{index:474,text:' scrub with 360 ',ink:'#000000',bold:false,italic:false},{index:478,text:'Grit Diamond ScrubPAD ',ink:'#000000',bold:false,italic:false}],marks=[{show:450,ink:'#000000',offset:0.06586862594382352,thickness:0.10179682892834814},{show:465,ink:'#000000',offset:0.08939010607675263,thickness:0.059880084502012605}];
 const p=readOrdinaryTypedFigureStyles({source,target,roles,marks});assert.ok(p);assert.deepEqual(p.map(r=>[target.slice(r.start,r.end),r.bold,r.ink,!!r.underlineThickness]),[['圖 10b',true,'#000000',true],['前',false,'#000000',true]]);
 assert.equal(readOrdinaryTypedFigureStyles({source,target:target.replace('10b','10a'),roles,marks}),null);assert.equal(readOrdinaryTypedFigureStyles({source,target:target.replace('擦洗前','擦洗後'),roles,marks}),null);assert.equal(readOrdinaryTypedFigureStyles({source,target,roles,marks:[marks[0],{...marks[1],show:474}]}),null);assert.equal(readOrdinaryTypedFigureStyles({source,target,roles:[...roles,{index:490,text:'foreign',ink:'#000000',bold:false,italic:false}],marks}),null);
});

test('actual complete white paragraph source and target row witnesses are not rejected by pixel count or density',async()=>{
 const {verifyOrdinaryWhiteParagraphPixels:verify}=await import('../src/pdf-local-multiline-preview.mjs'),w=5,h=5,white=()=>new Uint8ClampedArray(w*h*4).fill(255);
 for(const count of [1,20]){
  const original=white(),clean=white(),target=white();for(let k=0;k<count;k++){original.set([0,0,0,255],k*4);target.set([90,90,90,255],k*4);}
  const box=[0,0,w,h],args={original,host:original.slice(),clean,width:w,height:h,sourceLines:[box],target,targetLines:[box]};
  assert.ok(verify(args));assert.equal(verify({...args,protectedBoxes:[[0,0,1,1]]}),null);assert.equal(verify({...args,target:clean}),null);
 }
});

test('small actual owner ink and visible target survive regardless of raster resolution, empty and foreign still fail',async()=>{
 const {mergeMountedNativeMultilinePixels,mergeExactNativeMultilineBacking,mergeOrdinaryMixedLocalSkuBacking,composeOrdinaryNaturalOwner}=await import('../src/pdf-local-multiline-preview.mjs');
 const w=9,h=7,white=()=>new Uint8ClampedArray(w*h*4).fill(255),clean=white(),source=white(),put=(a,x,y,c)=>a.set(c,(y*w+x)*4),support=[[1,1,4,4]],args={mounted:source,localOriginal:source,clean,host:source.slice(),width:w,height:h,supports:support};
 put(source,2,2,[180,180,180,255]);args.host=source.slice();assert.ok(mergeMountedNativeMultilinePixels(args));assert.ok(mergeExactNativeMultilineBacking({...args,palette:['#000000']}));
 assert.equal(mergeMountedNativeMultilinePixels({...args,blocked:()=>true}),null);assert.equal(mergeExactNativeMultilineBacking({...args,localOriginal:clean,mounted:clean,host:clean}),null);
 const mixed=source.slice();put(mixed,3,2,[0,0,255,255]);const mr={...args,mounted:mixed,localOriginal:mixed,host:mixed.slice(),roles:[{box:[1,1,3,4],ink:[0,0,0]},{box:[3,1,4,4],ink:[0,0,255]}]};assert.ok(mergeOrdinaryMixedLocalSkuBacking(mr));assert.equal(mergeOrdinaryMixedLocalSkuBacking({...mr,roles:[{box:[1,1,3,4],ink:[0,0,0]},{box:[3,1,4,4],ink:[255,0,0]}]}),null);
 const alpha=new Uint8ClampedArray(w*h*4);put(alpha,5,2,[0,0,0,100]);const natural={original:source,host:source.slice(),clean,alpha,width:w,height:h,sourceBox:support[0],targetBoxes:[[5,1,8,3]]};const out=composeOrdinaryNaturalOwner(natural);assert.ok(out);assert.equal(out.targetInk,1);assert.equal(composeOrdinaryNaturalOwner({...natural,alpha:new Uint8ClampedArray(w*h*4)}),null);
 assert.equal(composeOrdinaryNaturalOwner({...natural, targetBoxes:[[5,1,8,3],[5,4,8,6]]}),null);
});

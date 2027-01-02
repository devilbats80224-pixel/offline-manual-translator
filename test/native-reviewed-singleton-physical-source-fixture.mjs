// Actual immutable source only: the bounded existing raw omission engine
// and exact native owner/term reading. No target paint, browser, model,
// synthetic source text or acceptance. Flow uses a controlled measurement.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText,readNativeRecoveredLegacyOwnerMap} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,publicReviewedNativeSingletonRows} from '../src/public-reconstructed-body-reading.mjs';
import {reviewedNativeSingletonGroupsForPage} from '../src/source-semantic-group.mjs';
import {prepareNativeParagraphPhysicalSource,nativeParagraphPhysicalSourceCurrent,probeNativeParagraphFlow} from '../src/native-paragraph-physical-source.mjs';
import {prepareDisplayBoundPageOmission,prepareReviewedNativeSingletonSourceOmission,preparePureNativeOwnerVisibility,captureBoundedNativeLogicalOmissionTranscript,prepareRectVectorOwnerVisibility,prepareReviewedNativeSingletonJointSourceOmission} from '../src/pdf-native-scoped-omission.mjs';
import {exactRectVectorSourceWitness,exactRectVectorSourcesEqual,rectVectorDisjointFromScopes} from '../src/native-rect-vector-source.mjs';
import {reviewedGenericNativeTileBounds} from '../src/native-generic-target-tile.mjs';
import {prepareReviewedSingletonEffectiveStyle,reviewedSingletonEffectiveStyleCurrent} from '../src/native-reviewed-singleton-effective-style.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export const reviewedSingletonPhysicalFixtures=[
 {id:'foamtec-15',page:1,index:2,target:'53b534d3',sourceSHA:'65322a76df5004967a941bf5362f2444033fb3d657ad9bcf695321ec32108a3e',currentTargetSHA:'53b534d3b266f99de4485951401b7491b4b83e634a53836ed80e5801a623d6e9',operators:9,rawItems:7,protected:81,old:false},
 {id:'foamtec-15',page:1,index:4,target:'69dfd724',operators:4,rawItems:4,protected:84,old:false},
 {id:'tel-oxs-sop',page:1,index:2,target:'9b61c4c6',sourceSHA:'577d94a67555031872a6f513ca57f473c21d03f7cfc9bf464c573c91baf4490d',currentTargetSHA:'9b61c4c6b9903bfdf25f89f58f1aa17cf332aa033900bad2494332e9d27fe45a',operators:7,rawItems:5,protected:40,old:false},
 {id:'foamtec-15',page:2,index:19,target:'ddd8c5a0',sourceSHA:'86cfb2ded980afc5e8791a43de2703612706935d0741980b02b7ef4842578960',currentTargetSHA:'ddd8c5a009731a8a7a3c9e5f144d7ab4cb08ed6ff09eaec031e16ed21a85d107',operators:2,rawItems:2,protected:103,old:true},
 // Real vector conflict and raster-bearing page remain held.
 {id:'tel-unity-drm',page:3,index:11,target:'e9db3b48',held:true},
 {id:'foamtec-03',page:2,index:6,target:'3fa96b75',held:true},
];
const expected=reviewedSingletonPhysicalFixtures;
export async function verifyReviewedSingletonPhysicalSourceFixture(root){
 root=await realpath(root);const manifestBytes=await readFile(join(root,'manifest.json'));assert.equal(H(manifestBytes),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');const manifest=JSON.parse(manifestBytes).rows;
 const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS});
 let groups=0,held=0,operators=0,negatives=0,effectiveStyles=0,styleHeld=0;
 for(const id of new Set(expected.map(e=>e.id))){
  const entry=manifest.find(r=>r.id===id),filename=join(root,'fixtures',id+'.pdf');assert.equal(await realpath(filename),filename);const source=new Uint8Array(await readFile(filename)),sourceSha=H(source);assert.equal(sourceSha,entry.sha256);const task=open(source.slice()),pdf=await task.promise;
  try{
   if(id==='foamtec-15'){
    // Actual exact vector-only source closure: no OCR/graphic translation,
    // no target/paint authority. Reuse already opened original PDF. Every
    // original rectangle stays in the source/numeric/independent hidden
    // transcript and all selected raw groups are distinct from prior worker.
    const counts=[39,39,65,13],singleCounts=[14,20,21,6],selectedOps=[1,8,1,1];
    for(let page=1;page<=4;page++){
     const pg=await pdf.getPage(page),raw=await pg.getTextContent(),list=await pg.getOperatorList(),annotations=await pg.getAnnotations({intent:'any'}),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS}),vector=exactRectVectorSourceWitness({list,OPS,view:pg.view,annotationCount:annotations.length});
     assert.ok(vector);assert.equal(vector.vectorCount,counts[page-1]);
     const rows=section.units.flatMap(u=>u.boxes.length===1?[reviewedGenericNativeTileBounds(u.boxes[0])]:[]);assert.equal(rows.length,singleCounts[page-1]);assert.ok(rows.every(Boolean));assert.ok(rectVectorDisjointFromScopes(vector,rows.map(q=>q.bounds)));
     const ordinal=page===1?1:0,u=section.units[ordinal],b=u.boxes[0],targets=[{scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],original:u.orig}],args={source,sourceSha,pageNumber:page,targets,open,OPS,current:()=>true};
     assert.equal(await preparePureNativeOwnerVisibility(args),null,'pure-native vector gate remains strict');
     const proved=await prepareRectVectorOwnerVisibility(args);assert.ok(proved);assert.equal(proved.vectorCount,counts[page-1]);assert.equal(proved.selectedOperatorGroups.flat().length,selectedOps[page-1]);assert.ok(exactRectVectorSourcesEqual(vector,proved.vectorWitness));
     if(page===1){
      const sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1,units:[]}));sections[0]=section;
      const token=await preparePublicReconstructedBodyReading({source,edition:sourceSha,pageCount:pdf.numPages,raw,section,sections}),doc={fileDigest:sourceSha,sections,renderComparison:true,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,sourceSha),publicReconstructedBodyReadingAt:p=>p===1?readPublicReconstructedBodyReading(token):null};
      const groups=[2,4].map(i=>{const pin=publicReviewedNativeSingletonRows.find(p=>p.edition===sourceSha&&p.page===1&&p.ordinal===i);return reviewedNativeSingletonGroupsForPage(doc,0,{profile:pin.profile,scope:pin.scope}).find(g=>g.members[0].ordinal===i);});
      const workerTargets=[2,4].flatMap(i=>section.units[i].boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]}))),worker=await prepareReviewedNativeSingletonJointSourceOmission({groups,source,sourceSha,doc,open,OPS,pageNumber:1,targets:workerTargets,displayRotation:0});assert.ok(worker);assert.equal(worker.binding.operators,13);
      const surviving=await prepareRectVectorOwnerVisibility({...args,source:worker.bytes,sourceSha:worker.binding.sha});assert.ok(surviving);assert.deepEqual(surviving.selectedRawSHAs,proved.selectedRawSHAs);assert.ok(exactRectVectorSourcesEqual(vector,surviving.vectorWitness));assert.ok(proved.selectedOperatorGroups.flat().every(i=>!worker.binding.selectedOperatorGroups.flat().includes(i)));
      const multi=section.units[0];assert.equal(multi.boxes.length,3);assert.ok(rectVectorDisjointFromScopes(vector,multi.boxes.map(b=>reviewedGenericNativeTileBounds(b).bounds)));
      const allLines=multi.boxes.map(b=>({scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],original:b.text})),complete={...args,targets:allLines},full=await prepareRectVectorOwnerVisibility(complete),after=await prepareRectVectorOwnerVisibility({...complete,source:worker.bytes,sourceSha:worker.binding.sha});
      assert.ok(full&&after);assert.deepEqual(full.selectedOrdinals,[0]);assert.equal(full.selectedOperatorGroups.flat().length,4);assert.deepEqual(full.selectedRawSHAs,after.selectedRawSHAs);assert.ok(exactRectVectorSourcesEqual(full.vectorWitness,after.vectorWitness));assert.ok(full.selectedOperatorGroups.flat().every(i=>!worker.binding.selectedOperatorGroups.flat().includes(i)));
      assert.equal(await prepareRectVectorOwnerVisibility({...complete,targets:allLines.slice(0,2)}),null);assert.equal(await prepareRectVectorOwnerVisibility({...complete,targets:allLines.slice().reverse()}),null);

     }
    }
   }
   for(const e of expected.filter(e=>e.id===id)){
    const pg=await pdf.getPage(e.page),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:e.page,OPS}),sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1,units:[]}));sections[e.page-1]=section;
    const token=await preparePublicReconstructedBodyReading({source,edition:sourceSha,pageCount:pdf.numPages,raw,section,sections}),doc={fileDigest:sourceSha,sections,renderComparison:true,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,sourceSha),publicReconstructedBodyReadingAt:p=>p===e.page?readPublicReconstructedBodyReading(token):null};
    const pin=publicReviewedNativeSingletonRows.find(p=>p.edition===sourceSha&&p.page===e.page&&p.ordinal===e.index);assert.ok(pin);
    let group=reviewedNativeSingletonGroupsForPage(doc,e.page-1,{profile:pin.profile,scope:pin.scope}).find(g=>g.members[0].ordinal===e.index);
    if(!group&&e.held&&id==='tel-unity-drm'){
     // The actual primary catalogue remaps the old source owner but does not
     // grant the historical reviewed group a current physical authority.
     // Preserve both current refusal and the original exact vector negative.
     const legacy=readNativeRecoveredLegacyOwnerMap(raw,section);assert.ok(legacy?.current());
     const mapped=legacy.map([e.index]);assert.deepEqual(mapped,[10]);assert.equal(section.units[mapped[0]].orig,legacy.legacy.units[e.index].orig);
     assert.ok(!reviewedNativeSingletonGroupsForPage(doc,e.page-1,{profile:pin.profile,scope:pin.scope}).some(g=>g.members[0].ordinal===mapped[0]));
     const oldSections=sections.slice();oldSections[e.page-1]=legacy.legacy;
     const oldToken=await preparePublicReconstructedBodyReading({source,edition:sourceSha,pageCount:pdf.numPages,raw,section:legacy.legacy,sections:oldSections}),oldDoc={fileDigest:sourceSha,sections:oldSections,renderComparison:true,nativeSourceItemAt:bindNativeItemOwnershipDocument(oldSections,sourceSha),publicReconstructedBodyReadingAt:p=>p===e.page?readPublicReconstructedBodyReading(oldToken):null};
     const oldGroup=reviewedNativeSingletonGroupsForPage(oldDoc,e.page-1,{profile:pin.profile,scope:pin.scope}).find(g=>g.members[0].ordinal===e.index);assert.ok(oldGroup);
     const oldTarget=readPublicReconstructedBodyReading(oldToken).readings.find(r=>r.reviewedCompleteNativeGroup&&r.source===oldGroup.source).target;assert.equal(H(oldTarget).slice(0,8),e.target);if(e.currentTargetSHA){assert.equal(H(oldGroup.source),e.sourceSHA);assert.equal(H(oldTarget),e.currentTargetSHA);}
     assert.equal(await prepareNativeParagraphPhysicalSource({source,sourceSha,doc:oldDoc,group:oldGroup,open,OPS}),null);assert.ok(legacy.current());held++;continue;
    }
    assert.ok(group,'actual reviewed singleton source '+id+':'+e.page+':'+e.index+' is missing');
    const target=readPublicReconstructedBodyReading(token).readings.find(r=>r.reviewedCompleteNativeGroup&&r.source===group.source).target;assert.equal(H(target).slice(0,8),e.target);if(e.currentTargetSHA){assert.equal(H(group.source),e.sourceSHA);assert.equal(H(target),e.currentTargetSHA);}
    const args={source,sourceSha,doc,group,open,OPS},plan=await prepareNativeParagraphPhysicalSource(args);
    if(e.held){assert.equal(plan,null);held++;continue;}
    const targets=section.units[e.index].boxes.map(b=>({scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],original:b.text})),omissionArgs={source,sourceSha,open,OPS,pageNumber:e.page,targets,displayRotation:0};
    const stages=[],old=await prepareDisplayBoundPageOmission({...omissionArgs,onStage:s=>stages.push(s)});
    assert.equal(!!old,e.old);if(!e.old){assert.equal(stages.at(-1),'source-glyph-group');negatives++;}
    assert.ok(plan&&nativeParagraphPhysicalSourceCurrent(plan));assert.equal(plan.omitted.binding.operators,e.operators);assert.equal(plan.rawItemCount,e.rawItems);assert.equal(plan.protectedSource.length,e.protected);assert.deepEqual(plan.protectedConflicts,[]);assert.equal(plan.omitted.binding.reviewedSingletonLigature,true);assert.equal(plan.omitted.binding.sourceOnly,true);assert.equal(plan.omitted.binding.paintAuthority,false);assert.equal(plan.sourceOnly,true);assert.equal(plan.paintAuthority,false);assert.equal(plan.physicalAcceptance,'held');
    if(id==='tel-oxs-sop'&&e.page===1){
     // Existing actual reviewed worker omission, not a synthetic identity.
     // Exact disjoint single-box source cohort. A duplicate searchable
     // occurrence is now independently attributed to its original raw
     // offset despite an unrelated standard fi presentation glyph.
     // Original and worker-clean proofs must still agree, not just return.
     // The current exact source separates Objective from the title; the original
     // raw items, operator coverage, and historical reading all remain intact.
     assert.equal(section.units[1].orig,'Objective');
     assert.equal(H(section.units[e.index].orig),'577d94a67555031872a6f513ca57f473c21d03f7cfc9bf464c573c91baf4490d');
     assert.ok(readPublicReconstructedBodyReading(token).readings.some(r=>r.reviewedCompleteNativeGroup&&r.target==='1. 安全準備：在開始腔室清潔前，遵循所有相關安全與程序指引。'));
     const box=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]),eligible=section.units.flatMap((u,i)=>i!==e.index&&u.boxes.length===1&&!u.boxes[0].noOverlay&&!plan.scopes.some(w=>overlap(w,box(u.boxes[0])))?[{ordinal:i,scope:box(u.boxes[0]),original:u.orig}]:[]);
     assert.deepEqual(eligible.map(q=>q.ordinal),[1,3,5,6,7,8,9,10,11,12,14,16]);
     const legacy=readNativeRecoveredLegacyOwnerMap(raw,section);assert.ok(legacy?.current());
     const priorRows=nativeItemOwnershipForPage(legacy.legacy).rows.filter(r=>r.ordinal!==1),currentRows=nativeItemOwnershipForPage(section).rows.filter(r=>r.ordinal!==e.index);
     assert.deepEqual(currentRows.flatMap(r=>r.indices),priorRows.flatMap(r=>r.indices));
     assert.deepEqual(currentRows.flatMap(r=>r.lineItemSHAs),priorRows.flatMap(r=>r.lineItemSHAs));
     const allCurrent=section.units.flatMap((u,i)=>i!==e.index?u.boxes.map(b=>({ordinal:i,scope:box(b),original:b.text})):[]);
     assert.equal(allCurrent.length,24);assert.equal(new Set(allCurrent.map(x=>x.ordinal)).size,17);
     const normal=s=>s.normalize('NFC').replace(/\s/gu,''),transcript=captureBoundedNativeLogicalOmissionTranscript(pg,await pg.getOperatorList(),OPS),search=normal(raw.items.filter(x=>typeof x.str==='string').map(x=>x.str).join('')),operators=normal(transcript.out.map(x=>x.text).join(''));
     assert.notEqual(search,operators);assert.equal(operators.replace(/\uFB01/gu,'fi'),search);assert.equal(search.split(normal(section.units[12].orig)).length-1,2);
     const proof=targets=>preparePureNativeOwnerVisibility({source,sourceSha,pageNumber:e.page,targets,open,OPS,current:()=>nativeParagraphPhysicalSourceCurrent(plan)}),workerProof=targets=>preparePureNativeOwnerVisibility({source:plan.omitted.bytes,sourceSha:plan.omitted.binding.sha,pageNumber:e.page,targets,open,OPS,current:()=>nativeParagraphPhysicalSourceCurrent(plan)});
     const firstFive=eligible.filter(q=>q.original!=='Objective').slice(0,5).map(({scope,original})=>({scope,original})),a=await proof(firstFive),b=await workerProof(firstFive);
     assert.ok(a&&b);assert.deepEqual(a.selectedRawSHAs,b.selectedRawSHAs);assert.equal(a.selectedOperatorGroups.flat().length,19);assert.ok(a.selectedOperatorGroups.flat().every(i=>!plan.omitted.binding.selectedOperatorGroups.flat().includes(i)));
     const all=allCurrent.map(({scope,original})=>({scope,original})),full=await proof(all),clean=await workerProof(all);
     assert.ok(full&&clean,'exact original and worker-clean source proof required');
     assert.equal(full.sourceSHA,sourceSha);assert.equal(clean.sourceSHA,plan.omitted.binding.sha);
     assert.deepEqual(full.selectedOrdinals,[...new Set(allCurrent.map(q=>q.ordinal))]);assert.equal(clean.selectedOrdinals.length,full.selectedOrdinals.length);
     const originalCohort=[[60],[140,148],[157,164,168,172,176,180],[189,196,200,204,208,214],[223,230,234,238],[247,254],[263,270,274,278],[287,294,298,302],[313],[324,334,343],[345],[357,367,376],[389]];assert.equal(full.selectedOperatorGroups.flat().length,56);assert.ok(originalCohort.flat().every(op=>full.selectedOperatorGroups.flat().includes(op)));
     assert.deepEqual(clean.selectedRawSHAs,full.selectedRawSHAs);assert.ok(full.selectedOperatorGroups.flat().every(i=>!plan.omitted.binding.selectedOperatorGroups.flat().includes(i)));
     assert.equal(full.sourceOnly,true);assert.equal(full.paintAuthority,false);assert.equal(full.physicalAcceptance,'held');
     const duplicate=allCurrent.find(q=>q.ordinal===12),exact=await proof([duplicate]);assert.ok(exact);
     assert.deepEqual(exact.selectedOrdinals,[12]);assert.deepEqual(exact.selectedOperatorGroups,[[313]]);assert.deepEqual(exact.selectedRawSHAs,[full.selectedRawSHAs[allCurrent.findIndex(q=>q.ordinal===12)]]);
     assert.equal(await proof([duplicate,{...duplicate,scope:duplicate.scope.slice()}]),null);
     assert.equal(await proof([{...duplicate,scope:duplicate.scope.map((v,i)=>i===0?v+.25:v)}]),null);
     assert.equal(await proof([{...duplicate,original:duplicate.original+'?'}]),null);
     assert.equal(await preparePureNativeOwnerVisibility({source,sourceSha:'0'.repeat(64),pageNumber:e.page,targets:[duplicate],open,OPS,current:()=>true}),null);
     assert.equal(await preparePureNativeOwnerVisibility({source,sourceSha,pageNumber:e.page,targets:[duplicate],open,OPS,current:()=>false}),null);
    }
    // Full target reading stays one semantic unit; width proof is controlled,
    // not signed-font actual renderer or visual placement evidence.
    const flow=probeNativeParagraphFlow(plan,target,(text,size)=>Array.from(text).reduce((n,c)=>n+(c.charCodeAt(0)>255?size:size*.55),0));assert.ok(flow);assert.equal(flow.lines.map(l=>l.text).join(''),target);assert.equal(flow.physicalAcceptance,'held');
    const style=await prepareReviewedSingletonEffectiveStyle({source,plan,open,OPS});
    if(e.index===19&&id==='foamtec-15'){assert.equal(style,null);styleHeld++;}
    else{assert.ok(style&&reviewedSingletonEffectiveStyleCurrent(style),'effective regular subset source style');assert.equal(style.sourceOnly,true);assert.equal(style.paintAuthority,false);assert.equal(style.completeGlyphIdentity,false);assert.equal(style.physicalAcceptance,'held');assert.ok(style.sharedGlyphs>=2&&style.unresolvedSelectedGlyphs>0);assert.ok(style.selectedAbsentSpaceAdvances>0);
      assert.equal(reviewedSingletonEffectiveStyleCurrent({...style}),false);negatives++;
      assert.equal(await prepareReviewedSingletonEffectiveStyle({source,plan:{...plan},open,OPS}),null);negatives++;
      // Same actual PDF/operator ownership, but one shared glyph's returned
      // outline in a subset no longer agrees. No source style equivalence.
      if(id==='foamtec-15'&&e.index===2){
       let changed=0;
       const driftOpen=(data,extra)=>{
        const task=open(data,extra);
        return {destroy:()=>task.destroy(),promise:task.promise.then(pdf=>({numPages:pdf.numPages,getPage:async n=>{
         const page=await pdf.getPage(n),list=await page.getOperatorList(),fonts=new Map();let f;
         for(const [i,op] of list.fnArray.entries()){
          if(op===OPS.setFont){f=list.argsArray[i][0];if(!fonts.has(f))fonts.set(f,new Map());}
          else if(op===OPS.showText&&f)for(const g of list.argsArray[i][0])if(g?.isInFont===true&&g.unicode&&!g.isSpace&&g.fontChar)fonts.get(f).set(g.unicode,g.fontChar);
         }
         const ids=[...fonts.keys()].filter(id=>page.commonObjs.get(id).name.endsWith('+Aptos'));
         assert.equal(ids.length,2);
         const [a,b]=ids,shared=[...fonts.get(a).keys()].find(u=>fonts.get(b).has(u));assert.ok(shared);
         const key=b+'_path_'+fonts.get(b).get(shared),get=page.commonObjs.get.bind(page.commonObjs);
         page.commonObjs.get=(id,...args)=>{const v=get(id,...args);if(id!==key)return v;assert.ok(ArrayBuffer.isView(v?.path));const path=v.path.slice();path[1]+=1;changed++;return {...v,path};};
         return page;
        }}))};
       };
       assert.equal(await prepareReviewedSingletonEffectiveStyle({source,plan,open:driftOpen,OPS}),null);assert.ok(changed>0);negatives++;
       // Previously accepted before any fresh style transcript: change
       // selected Unicode while retaining original glyph path, fontChar,
       // advances, source bytes, resource closure and source plan.
       let early=0;
       const earlyOpen=(data,extra)=>{
        const task=open(data,extra);
        return {destroy:()=>task.destroy(),promise:task.promise.then(pdf=>({numPages:pdf.numPages,getPage:async n=>{
         const page=await pdf.getPage(n),list=await page.getOperatorList(),op=plan.omitted.binding.selectedOperatorGroups[0][0],glyph=list.argsArray[op][0].find(v=>v&&typeof v==='object'&&/^\p{L}$/u.test(v.unicode)&&v.isInFont===true);assert.ok(glyph);
         glyph.unicode='\u03a9';early++;return page;
        }}))};
       };
       assert.equal(await prepareReviewedSingletonEffectiveStyle({source,plan,open:earlyOpen,OPS}),null);assert.equal(early,1);assert.ok(nativeParagraphPhysicalSourceCurrent(plan));negatives++;
       // Accessor-backed selected raw data must fail before any read.
       // Both cases retain real PDF bytes and exact authenticated source.
       for(const kind of ['argument-index','glyph-unicode']){
        let invoked=0,installed=0;
        const getterOpen=(data,extra)=>{
         const task=open(data,extra);
         return {destroy:()=>task.destroy(),promise:task.promise.then(pdf=>({numPages:pdf.numPages,getPage:async n=>{
          const page=await pdf.getPage(n),list=await page.getOperatorList(),op=plan.omitted.binding.selectedOperatorGroups[0][0],args=list.argsArray[op];
          if(kind==='argument-index')Object.defineProperty(list.argsArray,String(op),{enumerable:true,configurable:true,get:()=>{invoked++;return args;}});
          else{const glyph=args[0].find(v=>v&&typeof v==='object'&&typeof v.unicode==='string');assert.ok(glyph);const value=glyph.unicode;Object.defineProperty(glyph,'unicode',{enumerable:true,configurable:true,get:()=>{invoked++;return value;}});}
          installed++;return page;
         }}))};
        };
        assert.equal(await prepareReviewedSingletonEffectiveStyle({source,plan,open:getterOpen,OPS}),null);
        assert.equal(installed,1);assert.equal(invoked,0);assert.ok(nativeParagraphPhysicalSourceCurrent(plan));negatives++;
       }
       // An actual operator-list mutation scheduled during the first font
       // proof becomes visible across the independent descriptor await.
       let late=0,queued=false;
       const lateOpen=(data,extra)=>{
        const task=open(data,extra);
        return {destroy:()=>task.destroy(),promise:task.promise.then(pdf=>({numPages:pdf.numPages,getPage:async n=>{
         const page=await pdf.getPage(n),list=await page.getOperatorList(),get=page.commonObjs.get.bind(page.commonObjs);
         const op=plan.omitted.binding.selectedOperatorGroups[0][0],glyph=list.argsArray[op][0].find(v=>v&&typeof v==='object'&&Number.isFinite(v.width));assert.ok(glyph);
         page.commonObjs.get=(id,...args)=>{const v=get(id,...args);if(!queued&&id.includes('_path_')){queued=true;queueMicrotask(()=>{glyph.width+=1;late++;});}return v;};
         return page;
        }}))};
       };
       assert.equal(await prepareReviewedSingletonEffectiveStyle({source,plan,open:lateOpen,OPS}),null);assert.equal(late,1);negatives++;
      }
      effectiveStyles++;}
    groups++;operators+=e.operators;
    assert.equal(await prepareNativeParagraphPhysicalSource({...args,group:{...group}}),null);negatives++;
    assert.equal(await prepareReviewedNativeSingletonSourceOmission({...omissionArgs,doc,group,targets:targets.map((t,i)=>i? t:{...t,original:t.original+'X'})}),null);negatives++;
    assert.equal(await prepareReviewedNativeSingletonSourceOmission({...omissionArgs,doc,group,targets:targets.map((t,i)=>i? t:{...t,scope:[t.scope[0]-.1,...t.scope.slice(1)]})}),null);negatives++;
    assert.equal(await prepareReviewedNativeSingletonSourceOmission({...omissionArgs,doc,group,source:plan.omitted.bytes}),null,'missing original raw selected glyphs cannot be reused');negatives++;
    if(id==='foamtec-15'&&e.page===1&&e.index===2){
     // Only the actual final surviving searchable transcript is perturbed.
     // Raw operators, source bytes, geometry and probe all remain real.
     let finalRead=false,mutated=0;const driftStages=[];
     const driftOpen=data=>{
      const task=open(data);
      if(!finalRead)return task;
      return {destroy:()=>task.destroy(),promise:task.promise.then(pdf=>({numPages:pdf.numPages,getPage:async n=>{
       const page=await pdf.getPage(n),read=page.getTextContent.bind(page);
       page.getTextContent=async (...args)=>{
        const raw=await read(...args),i=raw.items.findIndex(item=>typeof item.str==='string'&&item.str.includes('fi'));
        if(i>=0){mutated++;raw.items[i]={...raw.items[i],str:raw.items[i].str.replace('fi','\uFB01')};}
        return raw;
       };return page;
      }}))};
     };
     assert.equal(await prepareReviewedNativeSingletonSourceOmission({...omissionArgs,doc,group,open:driftOpen,onStage:s=>{driftStages.push(s);if(s==='numeric-omission')finalRead=true;}}),null);
     assert.equal(mutated,1);assert.equal(driftStages.at(-1),'native-readback-drift');negatives++;
    }
    const changed=plan.omitted.bytes[0];plan.omitted.bytes[0]=changed^1;assert.equal(nativeParagraphPhysicalSourceCurrent(plan),false);plan.omitted.bytes[0]=changed;assert.equal(nativeParagraphPhysicalSourceCurrent(plan),false);if(style)assert.equal(reviewedSingletonEffectiveStyleCurrent(style),false);negatives++;
   }
  }finally{await task.destroy();}
 }
 assert.equal(groups,4);assert.equal(held,2);assert.equal(effectiveStyles,3);assert.equal(styleHeld,1);return {groups,held,operators,negatives,effectiveStyles,styleHeld,sourceOnly:true,syntheticFit:true,physicalAcceptance:'held',actualPaint:false};
}

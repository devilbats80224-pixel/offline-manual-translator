import test from 'node:test';import assert from 'node:assert/strict';
import * as matching from '../src/native-recovered-line-matching.mjs';
const raw=[{str:'H',transform:[12,0,0,12,20,40],height:12,width:8},{str:'2',transform:[8,0,0,8,28,38.5],height:8,width:4},{str:'O',transform:[12,0,0,12,32,40],height:12,width:8},{str:'™',transform:[8,0,0,8,40,45.5],height:8,width:6},{str:'*',transform:[8,0,0,8,46,45.5],height:8,width:4}];
const b={text:'H2O™',x:20,y:40,w:26,h:13.5},scope=[20,37.03,46,51.88],rows=raw.map((r,i)=>({i,text:r.str,eligible:true,bounds:[r.transform[4],r.transform[5]-r.height*.22,r.transform[4]+r.width,r.transform[5]+r.height*.88]}));
test('owned shifted glyph scope comes only from independent raw items, not generic envelope expansion',()=>{
 assert.equal(matching.matchBoundedNativeLineShows(rows,scope,b.text,{microIdentity:true}).length,0);
 const resolve=matching.matchOwnedShiftedNativeLineShows??(()=>null),found=resolve(rows,scope,b,raw,[0,1,2,3]);assert.ok(found);assert.deepEqual(found.matches,[[0,1,2,3]]);assert.deepEqual(found.scope,[20,36.74,46,52.54]);
 assert.equal(resolve(rows,scope,b,raw,[0,1,2,3,4]),null);
 assert.equal(resolve(rows,scope,b,raw,[0,1,2,4]),null);
 const spoof=rows.map((r,i)=>i===3?{...r,bounds:[40,43,46,57]}:r);assert.equal(resolve(spoof,scope,b,raw,[0,1,2,3]),null);
 const foreign=raw.map((r,i)=>i===4?{...r,str:'™',transform:[8,0,0,8,40,45.5]}:r);assert.equal(resolve(rows,scope,b,foreign,[0,1,2,3]),null);
 assert.equal(resolve([...rows,...rows],scope,b,raw,[0,1,2,3]),null);
});
test('counted source SKU carrier uses actual glyph bounds even when same styled run contains quantity and SKU suffix',()=>{
 const text='• (1) HT5790S-25 MIRAWIPES®',target='• (1) HT5790S-25 高纖無塵布（MIRAWIPES®）',b={text,x:10,y:40,w:100,h:12},scope=[10,37.36,110,50.56];
 const a=[{str:text,transform:[12,0,0,12,10,40],height:12,width:100}],glyphs=[...text].map((text,i)=>({text,left:10+i*3,right:10+i*3+2}));
 const shows=[{i:1,text,eligible:true,bounds:[10,37.36,110,50.56],glyphs}];const proof=matching.readOwnedCountedSkuGlyphAnchor??(()=>null);
 const found=proof(shows,scope,b,a,[0],text,target);assert.ok(found);assert.equal(found.prefix,'• (1) HT5790S-25');assert.equal(found.skuRight,glyphs[15].right);assert.equal(found.tailLeft,glyphs[17].left);
 assert.equal(proof(shows,scope,b,a,[0],text,target.replace('HT5790S-25','HT5790S-24')),null);
 assert.equal(proof(shows,scope,b,a,[0],text.replace('HT5790S-25','HT5790S-24'),target),null);
 assert.equal(proof(shows,scope,b,[{...a[0],str:'foreign'}],[0],text,target),null);
 assert.equal(proof([...shows,...shows],scope,b,a,[0],text,target),null);
});
const retained=process.env.FO16_RESOURCE_FIXTURE;
test('actual retained Fo16 physical SHOW owners and all five exact counted SKU boundaries: source only',{skip:!retained},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{nativeItemOwnershipForPage}=await import('../src/native-item-ownership.mjs'),{captureBoundedNativeLogicalOmissionTranscript}=await import('../src/pdf-native-scoped-omission.mjs'),{pdfSupplyAnchor}=await import('../src/pdf-style.mjs');
 const bytes=new Uint8Array(await readFile(retained)),edition=createHash('sha256').update(bytes).digest('hex');
 assert.equal(edition,'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');
 const task=getDocument({data:bytes,disableFontFace:true,fontExtraProperties:true});
 try{
 const pg=await (await task.promise).getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),section=(await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS})).section,owners=nativeItemOwnershipForPage(section).rows;
 const trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS,{glyphGeometry:true}),pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))).find(x=>x.rawSHA===edition).body[0],scope=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
 for(const [i,ids] of [[13,[363,368,373,378,381,384,389,394,400]],[24,[898,902,906,914,918]]]){
  const b=section.units[i].boxes[0],q=scope(b),idx=owners[i].indices;
  assert.deepEqual(matching.matchBoundedNativeLineShows(trace.out,q,b.text,{microIdentity:true}),[]);
  const found=matching.matchOwnedShiftedNativeLineShows(trace.out,q,b,raw.items,idx);assert.ok(found);assert.deepEqual(found.matches[0].map(j=>trace.out[j].i),ids);
  const next=raw.items.findIndex((r,j)=>j>idx.at(-1)&&r.str?.trim());assert.ok(next>idx.at(-1));assert.equal(matching.matchOwnedShiftedNativeLineShows(trace.out,q,b,raw.items,[...idx,next]),null);
 }
 for(let i=20;i<=24;i++){const unit=section.units[i],b=unit.boxes[0],target=pack.result[i],idx=owners[i].indices;
  assert.equal(pdfSupplyAnchor(b.styleRuns,unit.orig,target),null);
  const found=matching.readOwnedCountedSkuGlyphAnchor(trace.out,scope(b),b,raw.items,idx,unit.orig,target);assert.ok(found);assert.ok(found.skuRight<found.expected&&found.expected<found.tailLeft);
  assert.equal(matching.readOwnedCountedSkuGlyphAnchor(trace.out,scope(b),b,raw.items,idx,unit.orig,target.replace(found.code,found.code+'X')),null);
 }
 }finally{await task.destroy();}
});

import * as style from '../src/pdf-adaptive-paragraph-style.mjs';
import * as bom from '../src/native-recovered-line-matching.mjs';
const r=(text,ink='#000000',bold=false)=>({text,ink,bold,italic:false});
test('exact retained literal roles preserve colored split SKU and superscript emphasis without flattening or creating semantic approval',()=>{
 const resolve=style.projectExactAuthoredLiteralStyles??(()=>null),blue='#0070c0';
 const a=resolve({source:'8 hours, H202, ScotchBrite™',target:'8 小時、雙氧水（原文 H202）、ScotchBrite™',runs:[r('8 hours, H202, ScotchBrite',blue),r('™',blue,true)]});assert.ok(a);assert.equal(a.baseStyle.ink,blue);assert.equal(a.styles.length,1);assert.equal(a.styles[0].ink,blue);assert.equal(a.styles[0].bold,true);assert.equal('8 小時、雙氧水（原文 H202）、ScotchBrite™'.slice(a.styles[0].start,a.styles[0].end),'™');
 const source='• (1) HT5790S-25 MIRAWIPES®',target='• (1) HT5790S-25 高纖無塵布（MIRAWIPES®）',runs=[r('• (1) '),r('HT5790S',blue),r('-25 MIRAWIPES®')];const b=resolve({source,target,runs});assert.ok(b);assert.equal(b.baseStyle.ink,'#000000');assert.equal(target.slice(b.styles[0].start,b.styles[0].end),'HT5790S');assert.equal(b.styles[0].ink,blue);
 for(const t of [target.replace('HT5790S-25','HT5790S-24'),target+' HT5790S-25',target.replace('HT5790S-25','XHT5790S-25')])assert.equal(resolve({source,target:t,runs}),null);
 assert.equal(resolve({source:'Danger: protect wafer',target:'危險：保護晶圓',runs:[r('Danger:',blue),r(' protect wafer')]}),null);
});
test('a genuine previous rule may shorten only the exact top margin with no source ink removed; other blockers and changed pixels fail',async()=>{
 const fit=bom.planCountedBomProtectedTop??(()=>null),q={left:170,right:277,top:154.66,bottom:140.745,baseline:141.96},line=[167.63,153.65,309.98,154.85],heading=[50.22,153.84,310.226,168.48];
 const result=fit(q,[line,heading]);assert.equal(result,153.65);
 assert.equal(fit(q,[[160,141,180,148]]),null,'never trim a blocker spanning source baseline');
 assert.equal(fit(q,[[160,130,180,147]]),null);
 const later={left:160.44720244140626,right:275.07000000000005,top:111.645,bottom:97.09505,baseline:98.48},previousRail=[127.55999755859375,111.05999755859375,176.94000244140625,111.83999633789062];assert.equal(fit(later,[previousRail]),previousRail[1]);
 const layout=await import('node:fs/promises').then(m=>m.readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'));assert.match(layout,/if\(Number\.isFinite\(part\.skuRight\)\)\{\s*const nextTop=planCountedBomProtectedTop/u,'each exact glyph anchored row must be eligible for the same prior-rail proof');
 const noInk=bom.countedBomTrimmedBandUnchanged??(()=>false),a=Uint8Array.from([0,112,192,255,255,255,255,255]),b=a.slice();assert.equal(noInk(a,b),true);b[0]=255;assert.equal(noInk(a,b),false);
});
test('actual retained Fo16 authorized literal ink from exact raw SHOW roles and genuine preceding PM-kit rail', {skip:!retained},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{proveAdaptiveAuthoredShowFonts}=await import('../src/native-adaptive-authored-font.mjs'),{pdfVectorMarks}=await import('../src/pdf-style.mjs');
 const source=new Uint8Array(await readFile(retained)),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');
 const task=getDocument({data:new Uint8Array(source),disableFontFace:true,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS});
 try{const pg=await(await task.promise).getPage(1),list=await pg.getOperatorList(),pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))).find(x=>x.rawSHA===edition).body[0];
  for(const [i,indices,scope,focus] of [[13,[363,368,373,378,381,384,389,394,400],[234,296.7084,378.5647800000001,312.5064],'™'],[24,[898,902,906,914,918],[90.00000000000003,80.79010000000001,267.75341999999995,96.30250000000001],'HT5790S']]){
   let live=true;const proof=await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:1,page:pg,list,OPS,indices,adaptiveDecorationResources:false,retainOriginalMode:false,retainOriginalTargets:[{original:pack.lines[i],scope}],current:()=>live});
   assert.ok(proof);let refusal;assert.equal(style.resolveAdaptiveParagraphStyles({source:pack.lines[i],target:pack.result[i],runs:proof.roles,approvedTargetCurrent:()=>true,onRefusal:r=>refusal=r}),null);assert.equal(refusal,'p5');
   const reading=style.resolveExactAuthoredLiteralStyles({source:pack.lines[i],target:pack.result[i],authoredProof:proof,current:()=>live});assert.ok(reading);assert.equal(reading.plan.styles.length,1);const r=reading.plan.styles[0];assert.equal(pack.result[i].slice(r.start,r.end),focus);assert.equal(r.ink,'#0070c0');assert.equal(r.bold,i===13);
   if(i===13){
    const {planAdaptivePdfParagraph}=await import('../src/pdf-paragraph-reflow.mjs'),target=pack.result[i],ss=[[234,296.7084,378.5647800000001,312.5064]],args={target,sourceScopes:ss,page:[0,0,612,792],protectedScopes:[[0,290,197.856,320],[379,290,612,320]],nominalSize:9,minSize:8.8,measure:(t,size)=>({width:t.length*size*.64,left:0,right:t.length*size*.64,ascent:size*.8,descent:size*.14}),baseStyle:reading.plan.baseStyle,styles:reading.plan.styles,authoredInkPolicy:reading.token,current:()=>live};
    const vacancy=q=>q[0]>=198.606&&q[2]<=234&&q[1]>=ss[0][1]&&q[3]<=ss[0][3];
    const fit=planAdaptivePdfParagraph({...args,isVacant:vacancy,verifyVacancy:vacancy});assert.ok(fit);assert.ok(fit.targetScopes[0][0]<234);assert.deepEqual(fit.sourceScopes,ss);
    // No verified extension means try the actual complete target within
    // its own original scope, rather than enforce the old 8.8pt floor.
    // This remains a source-only plan, never physical paint authority.
    for(const patch of [{isVacant:vacancy,verifyVacancy:()=>false},{isVacant:()=>false,verifyVacancy:vacancy},{protectedScopes:[...args.protectedScopes,[215,296,234,313]],isVacant:vacancy,verifyVacancy:vacancy}]){
     const contained=planAdaptivePdfParagraph({...args,...patch});assert.ok(contained);
     assert.equal(contained.lines.map(l=>l.text).join(''),target);assert.deepEqual(contained.sourceScopes,ss);
     assert.ok(contained.targetScopes.every(q=>q[0]>=ss[0][0]&&q[1]>=ss[0][1]&&q[2]<=ss[0][2]&&q[3]<=ss[0][3]));
     assert.equal(contained.paintAuthority,false);assert.equal(contained.physicalAcceptance,'held');
     assert.ok(contained.size>0&&contained.size<=fit.size);
    }
    assert.equal(planAdaptivePdfParagraph({...args,protectedScopes:[...args.protectedScopes,[235,296,240,313]],isVacant:vacancy,verifyVacancy:vacancy}),null,'foreign overlap within real source remains a refusal');
   }
   assert.equal(style.readRecoveredAuthoredInkPolicy(reading.token,pack.result[i]+'x'),null);live=false;assert.equal(style.readRecoveredAuthoredInkPolicy(reading.token,pack.result[i]),null);
  }
  const rail=pdfVectorMarks(list,OPS).filter(r=>r.ink==='#0070c0'&&r.box[0]<170.7&&r.box[2]>170.7&&r.box[1]<154.66&&r.box[3]>140.745);assert.equal(rail.length,1);assert.equal(bom.planCountedBomProtectedTop({left:170.7,right:276.8,top:154.66,bottom:140.745,baseline:141.96},rail.map(x=>x.box)),rail[0].box[1]);
 }finally{await task.destroy();}
});

test('actual Fo16 exact shifted single-line owner crosses ordinary omission lease without changing foreign source scope',{skip:!retained},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs'),{captureOrdinarySingleLineDraftNativeOwner}=await import('../src/ordinary-native-draft-owner.mjs'),{createAdaptivePreviewSourceSession,closeAdaptivePreviewSourceSession}=await import('../src/adaptive-preview-source-session.mjs'),{prepareOrdinaryDraftNativeParagraphAdaptiveSource,readAdaptiveParagraphSource}=await import('../src/native-ordinary-primary-adaptive-source.mjs');
 const source=new Uint8Array(await readFile(retained)),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS,...extra}),task=open(source),stage=[];
 let session;try{const pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS}),sections=[section,...Array.from({length:pdf.numPages-1},()=>null)],doc={sections,fileDigest:edition,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
 const body=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))).find(p=>p.rawSHA===edition).body[0],terms=new Map();
 session=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS});assert.ok(session);
 for(const ordinal of [13,24]){const unit=section.units[ordinal],target=body.result[ordinal],context=Object.freeze({nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:view,nativePageRotation:0,sourcePage:1,sourceOrdinal:ordinal,nativePageLines:section.units.map(u=>u.text),maintenanceContext:true,documentDigest:edition});unit.tr=target;
 const owner=captureOrdinarySingleLineDraftNativeOwner({doc,section,body,ordinal,terms,context,current:()=>true});assert.ok(owner,'exact current owner');
 const args={source,doc,section,ordinal,terms,context,committedTarget:target,ordinaryDraftOwner:owner,sourceSession:session,open,OPS,current:()=>true,onStage:x=>stage.push(x)};
 const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource(args);assert.ok(token,stage.join(','));
 const proof=readAdaptiveParagraphSource(token);assert.ok(proof?.draftOnly&&proof.paintAuthority===false);assert.equal(proof.target,target);
 const {prepareAdaptiveOrdinaryDraftSourceOmission}=await import('../src/pdf-native-scoped-omission.mjs'),scope=proof.sourceScopes[0],omissionArgs={...args,sourceSha:edition,pageNumber:1,displayRotation:0,targets:[{original:unit.orig,scope:[scope[0]-.001,...scope.slice(1)]}]};
 assert.equal(await prepareAdaptiveOrdinaryDraftSourceOmission(omissionArgs),null,'an arbitrary shifted scope cannot borrow same owner');
 assert.equal(await prepareAdaptiveOrdinaryDraftSourceOmission({...omissionArgs,sourceSession:{},targets:[{original:unit.orig,scope}]}),null,'no fabricated source lease');
 assert.equal(await prepareAdaptiveOrdinaryDraftSourceOmission({...omissionArgs,ordinaryDraftOwner:{},targets:[{original:unit.orig,scope}]}),null,'no fabricated owner');

 }
 }finally{await closeAdaptivePreviewSourceSession(session);await task.destroy();}
});
// Direct worker DISPLAY OPLIST only: no canvas, page render, device pixels,
// target carrier or Save. The production finished-render custody still
// independently verifies this mapping and the actual recorded BBox buffer.
test('actual Fo16 exact authored literal draft owner uses independently mapped DISPLAY shows, not shifted source ordinals',{skip:!retained},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs'),{captureOrdinarySingleLineDraftNativeOwner}=await import('../src/ordinary-native-draft-owner.mjs'),{createAdaptivePreviewSourceSession,closeAdaptivePreviewSourceSession}=await import('../src/adaptive-preview-source-session.mjs'),sourceApi=await import('../src/native-ordinary-primary-adaptive-source.mjs'),{bindRecoveredNativeDisplayShows}=await import('../src/native-recovered-display-binding.mjs');
 const source=new Uint8Array(await readFile(retained)),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS,...extra}),task=open(source);
 let session,live=true;
 try{
  const pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS}),sections=[section,...Array.from({length:pdf.numPages-1},()=>null)],doc={sections,fileDigest:edition,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
  const ordinal=13,unit=section.units[ordinal],body=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))).find(p=>p.rawSHA===edition).body[0],target=body.result[ordinal],terms=new Map(),current=()=>live;
  const context=Object.freeze({nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:view,nativePageRotation:0,sourcePage:1,sourceOrdinal:ordinal,nativePageLines:section.units.map(u=>u.text),maintenanceContext:true,documentDigest:edition});unit.tr=target;
  session=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS});assert.ok(session);
  const owner=captureOrdinarySingleLineDraftNativeOwner({doc,section,body,ordinal,terms,context,current});assert.ok(owner);
  const token=await sourceApi.prepareOrdinaryDraftNativeParagraphAdaptiveSource({source,doc,section,ordinal,terms,context,committedTarget:target,ordinaryDraftOwner:owner,sourceSession:session,open,OPS,current});
  assert.ok(token);
  const proof=sourceApi.readAdaptiveParagraphSource(token),policy=style.readRecoveredAuthoredInkPolicy(proof.authoredInkPolicy,target);
  assert.equal(policy?.styleProjection,'authored-exact-literal-owner');assert.equal(proof.sourceOnly,true);assert.equal(proof.paintAuthority,false);
  const sourceList=await pg.getOperatorList(),intent=pg._transport.getRenderingIntent('display'),deferred=Promise.withResolvers();
  const state={displayReadyCapability:Promise.withResolvers(),operatorList:{fnArray:[],argsArray:[],lastChunk:false,separateAnnots:null},renderTasks:new Set()};
  state.displayReadyCapability.promise.catch(()=>{});
  const listener={operatorListChanged(){if(state.operatorList.lastChunk){state.renderTasks.delete(listener);deferred.resolve(state.operatorList);}}};
  state.renderTasks.add(listener);pg._intentStates.set(intent.cacheKey,state);pg._pumpOperatorList(intent);const displayList=await deferred.promise;
  assert.equal(pg.recordedBBoxes,null,'no rendering performed');
  assert.equal(sourceList.fnArray.length,1042);assert.equal(displayList.fnArray.length,1033);
  assert.deepEqual(proof.sourceShowGroups,[[363,368,373,378,381,384,389,394,400]]);
  assert.ok(proof.sourceShowGroups[0].some(i=>displayList.fnArray[i]!==OPS.showText),'real raw ordinals do not identify displayed source glyphs');
  const args={sourceList,displayList,ops:OPS,groups:proof.sourceShowGroups,hashes:proof.sourceShowHashes},binding=bindRecoveredNativeDisplayShows(args);
  assert.ok(binding?.current());assert.deepEqual(binding.groups,[[354,359,364,369,372,375,380,385,391]]);
  const admitted=sourceApi.ordinaryExactLiteralRecordedSourceCurrent??(()=>false);
  assert.equal(admitted(proof),true,'actual exact private literal owner must enter existing recorded display binding');
  assert.equal(admitted({...proof}),false,'shape-compatible source read cannot authorize');
  assert.equal(admitted({...proof,target:target+'x'}),false,'foreign target cannot authorize');
  assert.equal(admitted({sourceOnly:true,paintAuthority:false,draftOnly:true,authoredInkPolicy:proof.authoredInkPolicy,target}),false);
  const altered=structuredClone(displayList);altered.argsArray[binding.groups[0][0]][0][0].width+=1;
  assert.equal(bindRecoveredNativeDisplayShows({...args,displayList:altered}),null,'altered actual glyph cannot bind');
  live=false;assert.equal(admitted(proof),false);live=true;assert.equal(admitted(proof),false,'sticky stale lease');
 }finally{await closeAdaptivePreviewSourceSession(session);await task.destroy();}
});

test('contiguous authored product-code blocks and exact duration unit translation preserve distinct roles',()=>{
 const blue='#0070c0',source='PM Kit PM Kit P/N: HT4500 – AMT1 PM KIT',target='保養套件料號：HT4500 – AMT1 PM KIT',runs=[r('PM Kit ','#000000',true),r('PM Kit P/','#000000',true),r('N: ','#000000',true),r('HT4500 – AMT1 PM KIT',blue,true)];
 const result=style.projectExactAuthoredLiteralStyles({source,target,runs});assert.ok(result);assert.equal(result.baseStyle.ink,'#000000');assert.equal(target.slice(result.styles[0].start,result.styles[0].end),'HT4500 – AMT1 PM KIT');assert.equal(result.styles[0].ink,blue);
 for(const t of [target.replace('HT4500','HT4501'),target+' HT4500 – AMT1 PM KIT',target.replace('HT4500','XHT4500')])assert.equal(style.projectExactAuthoredLiteralStyles({source,target:t,runs}),null);
 const duration='2.5 HOURS, Foamtec PM Kit with DI water',translation='2.5 小時，使用 Foamtec 保養套件搭配去離子水。',roles=[r('2.5 ',blue,true),r('HOURS',blue,true),r(', Foamtec PM Kit with DI water',blue)];
 const p=style.projectExactAuthoredLiteralStyles({source:duration,target:translation,runs:roles});assert.ok(p);assert.equal(p.baseStyle.bold,false);assert.equal(translation.slice(p.styles[0].start,p.styles[0].end),'2.5 小時');assert.equal(p.styles[0].bold,true);
 for(const t of [translation.replace('2.5','2.6'),translation.replace('小時','分鐘'),translation+' 2.5 小時'])assert.equal(style.projectExactAuthoredLiteralStyles({source:duration,target:t,runs:roles}),null);
});

test('actual Fo16 retained heading and completed duration source roles map current full target with no render',{skip:!retained},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{proveAdaptiveAuthoredShowFonts}=await import('../src/native-adaptive-authored-font.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs');
 const source=new Uint8Array(await readFile(retained)),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');const task=getDocument({data:source.slice(),disableFontFace:true,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS});
 try{const pg=await(await task.promise).getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS}),pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))).find(x=>x.rawSHA===edition).body[0];
 for(const [ordinal,indices,focus,target] of [[19,[771,774,776,780],'HT4500 – AMT1 PM KIT','保養套件料號：HT4500 – AMT1 PM KIT'],[16,[692,697,702,709,712,718,722,726,730],'2.5 小時',pack.result[16]]]){
  const u=section.units[ordinal],b=u.boxes[0],scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];assert.equal(u.orig,pack.lines[ordinal]);let live=true;
  const authored=await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:1,page:pg,list,OPS,indices,adaptiveDecorationResources:false,retainOriginalMode:false,retainOriginalTargets:[{original:u.orig,scope}],current:()=>live});assert.ok(authored);
  const proved=style.resolveExactAuthoredLiteralStyles({source:u.orig,target,authoredProof:authored,current:()=>live});assert.ok(proved,JSON.stringify({ordinal,roles:authored.roles.map(r=>[r.text,r.ink,r.bold]),direct:style.projectExactAuthoredLiteralStyles({source:u.orig,target,runs:authored.roles}),target}));assert.equal(proved.plan.styles.length,1);const q=proved.plan.styles[0];assert.equal(target.slice(q.start,q.end),focus);assert.equal(q.ink,'#0070c0');assert.equal(q.bold,true);assert.equal(style.readRecoveredAuthoredInkPolicy(proved.token,target)?.paintAuthority,false);
  assert.equal(style.readRecoveredAuthoredInkPolicy(proved.token,target+'x'),null);live=false;assert.equal(style.readRecoveredAuthoredInkPolicy(proved.token,target),null);
 }
 }finally{await task.destroy();}
});

test('actual source-only cohort includes independently proved shifted SHOW owner with disjoint authored rows without rendering',{skip:!retained},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs'),{captureOrdinarySingleLineDraftNativeOwner}=await import('../src/ordinary-native-draft-owner.mjs'),{createAdaptivePreviewSourceSession,closeAdaptivePreviewSourceSession}=await import('../src/adaptive-preview-source-session.mjs'),{readOrdinaryCompatibleSourceRows}=await import('../src/ordinary-rendered-page-preview.mjs');
 const source=new Uint8Array(await readFile(retained)),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac');
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS,...extra}),task=open(source);let session;
 try{const pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS}),sections=[section,...Array.from({length:pdf.numPages-1},()=>null)],doc={sections,fileDigest:edition,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},body=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))).find(p=>p.rawSHA===edition).body[0],terms=new Map(),rows=[];body.result[19]='保養套件　保養套件料號：HT4500 – AMT1 PM KIT';
 for(const ordinal of [13,16,19]){const u=section.units[ordinal],target=body.result[ordinal],context=Object.freeze({nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:view,nativePageRotation:0,sourcePage:1,sourceOrdinal:ordinal,nativePageLines:section.units.map(u=>u.text),maintenanceContext:true,documentDigest:edition});u.tr=target;const owner=captureOrdinarySingleLineDraftNativeOwner({doc,section,body,ordinal,terms,context,current:()=>true});assert.ok(owner);rows.push({unit:u,ordinal,target,context,ordinaryDraftOwner:owner});}
 session=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS});assert.ok(session);
 const input={doc,section,rows,terms,sourceSession:session,viewport:pg.getViewport({scale:50/33}),protectedBoxes:[],OPS,current:()=>true};
 const picked=await readOrdinaryCompatibleSourceRows(input);assert.deepEqual(picked.map(r=>r.ordinal),[13,16,19],'the independently verified raised SHOW resolver admits ordinal13');
 const residual=await readOrdinaryCompatibleSourceRows({...input,rows:[rows[0],rows[2]]});assert.deepEqual(residual.map(r=>r.ordinal),[13,19],'all disjoint exact remaining owners when duration already placed');
 const renderer=await readFile(new URL('../src/ordinary-rendered-page-preview.mjs',import.meta.url),'utf8'),gate=renderer.match(/if\(([^\n]+)\)return hold\('source-compatible-cohort'\);/u);assert.ok(gate);const held=new Function('compatible','return '+gate[1]);assert.equal(held(residual),false,'actual compatible singleton must not proceed to the strict native slot fallback');assert.equal(held([]),true);

 assert.deepEqual(await readOrdinaryCompatibleSourceRows({...input,rows:[{...rows[0],ordinaryDraftOwner:{}},...rows.slice(1)]}),[]);
 const locked=await readOrdinaryCompatibleSourceRows({...input,protectedBoxes:[[0,850,928,900]]});assert.ok(!locked.some(r=>r.ordinal===16));
 assert.equal(pg.recordedBBoxes,null,'source-only: original canvas never rendered');body.result[19]='其他';assert.deepEqual(await readOrdinaryCompatibleSourceRows(input),[]);
 }finally{await closeAdaptivePreviewSourceSession(session);await task.destroy();}
});

import './ordinary-local-native-group-fixture.mjs';
import './ordinary-cover-native-group-fixture.mjs';

test('actual retained markerless and known native legacy counted parts use exact raw glyph SKU boundaries',{skip:!retained},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{dirname,join}=await import('node:path'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{nativeItemOwnershipForPage}=await import('../src/native-item-ownership.mjs'),{captureBoundedNativeLogicalOmissionTranscript}=await import('../src/pdf-native-scoped-omission.mjs'),{contiguousUniformBomGroups}=await import('../src/layout-report.mjs');
 const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url)));
 const fixtures=[['foamtec-07',[23,25,26],[23,24,25,26]],['foamtec-09',[17,18,19,20],[17,18,19,20,21,22]]];
 for(const [id,rows,group] of fixtures){
  const bytes=new Uint8Array(await readFile(join(dirname(retained),id+'.pdf'))),edition=createHash('sha256').update(bytes).digest('hex'),body=pack.find(r=>r.rawSHA===edition)?.body[0];assert.ok(body);
  const task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pg=await (await task.promise).getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS}),owner=nativeItemOwnershipForPage(section);
   for(const [i,u] of section.units.entries())if(body.lines[i]===u.orig)u.put(body.result[i]);
   assert.ok(contiguousUniformBomGroups(section.units).some(g=>JSON.stringify(g.map(r=>section.units.indexOf(r.unit)))===JSON.stringify(group)));
   const trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS,{glyphGeometry:true});
   for(const i of rows){
    const u=section.units[i],b=u.boxes[0],q=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],indices=owner.rows[i].indices;
    assert.equal(u.orig,body.lines[i]);const got=matching.readOwnedCountedSkuGlyphAnchor(trace.out,q,b,raw.items,indices,u.orig,u.tr);
    assert.ok(got&&got.skuRight<got.expected&&got.expected<got.tailLeft,id+' '+i);assert.ok(u.tr.startsWith(got.prefix));
    for(const wrong of [u.tr.replace(got.code,got.code+'X'),u.tr.replace(/\(\d+\)/u,'(9999)')])assert.equal(matching.readOwnedCountedSkuGlyphAnchor(trace.out,q,b,raw.items,indices,u.orig,wrong),null);
    const altered=raw.items.slice();altered[indices[0]]={...altered[indices[0]],str:'foreign'};
    assert.equal(matching.readOwnedCountedSkuGlyphAnchor(trace.out,q,b,altered,indices,u.orig,u.tr),null);
   }
  }finally{await task.destroy();}
 }
});

test('exact actual MIT raw single item owns two top-aligned unequal rendered SHOW heights; no borrowed source or foreign edge',async()=>{
 const {matchOwnedAlignedMixedRunShows,matchBoundedNativeLineShows}=await import('../src/native-recovered-line-matching.mjs');
 const text='Safety:Keep hands away from all moving parts. Do not push the system beyond its limits. If you encounter',b={text,x:65.4,y:588.12,w:510.1248000000006,h:10.98},scope=[65.4,585.7044,575.5248000000006,597.7824],raw=[{str:text,transform:[10.98,0,0,10.98,65.4,588.12],width:b.w,height:b.h},{str:'problems with this system, report them immediately.',transform:[12,0,0,12,96.6,573.42],width:253.3272000000002,height:12}],rows=[
 {i:92,text:'Safety: ',bounds:[65.4000015258789,585.7043952178955,96.61284622459412,597.7823947143555],eligible:true},
 {i:95,text:'Keep hands away from all moving parts. Do not push the system beyond its limits. If you encounter ',bounds:[96.5999984741211,584.579970703125,575.5247984741213,597.779970703125],eligible:true}
 ];assert.deepEqual(matchBoundedNativeLineShows(rows,scope,text,{microIdentity:true}),[]);
 const r=matchOwnedAlignedMixedRunShows(rows,scope,b,raw,[0]);assert.ok(r);assert.deepEqual(r.matches,[[0,1]]);assert.equal(r.scope[1],584.579970703125);
 assert.equal(matchOwnedAlignedMixedRunShows(rows,scope,b,raw,[1]),null);assert.equal(matchOwnedAlignedMixedRunShows(rows,scope,b,raw,[0,1]),null);
 const foreign=raw.concat([{...raw[1],transform:[12,0,0,12,120,580],width:40,str:'foreign'}]);assert.equal(matchOwnedAlignedMixedRunShows(rows,scope,b,foreign,[0]),null);
 const shifted=structuredClone(rows);shifted[1].bounds[3]-=1;assert.equal(matchOwnedAlignedMixedRunShows(shifted,scope,b,raw,[0]),null);
 assert.equal(matchOwnedAlignedMixedRunShows([...rows,...structuredClone(rows)],scope,b,raw,[0]),null);
});

// Actual Fo32 p4 source owner has mixed heights; the raw aggregate box
// already includes the raised glyph. Use the original measured baseline.
test('actual raised trademark source uses base raw height even when aggregated box is taller',()=>{
 const b={text:'onto UltraSOLV® Sponge',x:228.36015,y:428.219976,w:126.5341139999999,h:13.5},q=[228.36015,425.24997071999996,354.8942639999999,440.09999712];
 const raw=[{str:'onto UltraSOLV',transform:[10.02,0,0,10.02,228.36015,428.219976],width:77.33984999999998,height:10.02},{str:'® ',transform:[7.98,0,0,7.98,305.7,433.74],width:11.524074000000024,height:7.98},{str:'Sponge',transform:[10.02,0,0,10.02,317.22407400000003,428.22],width:37.670189999999884,height:10.02}];
 const rows=[{i:392,text:'onto UltraSOLV',bounds:[228.36014508247376,426.01558502349855,305.74561061782833,437.0375855270386],eligible:true},{i:396,text:'®',bounds:[305.70001220703125,431.98439023017886,313.68001222610474,440.7623902511597],eligible:true},{i:400,text:' Sponge ',bounds:[317.22406683769225,426.0156011199951,354.89425855865477,437.0376011199951],eligible:true}];
 assert.equal(matching.matchBoundedNativeLineShows(rows,q,b.text,{microIdentity:true}).length,0);const result=matching.matchOwnedShiftedNativeLineShows(rows,q,b,raw,[0,1,2]);assert.ok(result);assert.deepEqual(result.matches,[[0,1,2]]);
 assert.equal(matching.matchOwnedShiftedNativeLineShows(rows,q,b,raw,[0,2]),null);assert.equal(matching.matchOwnedShiftedNativeLineShows(rows,q,b,[...raw,{...raw[1],str:'®'}],[0,1,2]),null);
});

test('high authored registered marks join real contiguous physical owner, not neighboring font or distant mark',async()=>{
 const {isPdfRaisedTrademark,isPdfAttachedTrademarkFootnote}=await import('../src/pdf-grouping.mjs');
 const prior={str:'MiraWIPES',dir:'ltr',fontName:'same',width:67.74,height:12,transform:[12,0,0,12,189.54,363.12]},mark={str:'®',dir:'ltr',fontName:'same',width:7.41342,height:7.98,transform:[7.98,0,0,7.98,257.28,372.6]};
 assert.ok(isPdfRaisedTrademark(prior,mark));assert.equal(isPdfRaisedTrademark(prior,mark,{authoredHigh:false}),false);
 for(const changed of [{...mark,fontName:'foreign'},{...mark,transform:[7.98,0,0,7.98,258.28,372.6]},{...mark,transform:[7.98,0,0,7.98,257.28,375.2]},{...mark,transform:[7.98,1,0,7.98,257.28,372.6]}])assert.equal(isPdfRaisedTrademark(prior,changed),false);
 const brand={str:'Centura',dir:'ltr',width:41.532,height:12,transform:[12,0,0,12,105.122,631.425]},registered={str:'®',dir:'ltr',width:7.35768,height:7.92,transform:[7.92,0,0,7.92,146.651,635.145]},star={str:'*',dir:'ltr',width:4.32432,height:7.92,transform:[7.92,0,0,7.92,154.00668,635.145]},footer={str:'*Centura is a registered trademark of Applied Materials, Inc.'};
 assert.ok(isPdfAttachedTrademarkFootnote(brand,registered,star,[footer]));assert.equal(isPdfAttachedTrademarkFootnote(brand,registered,star,[]),false);assert.equal(isPdfAttachedTrademarkFootnote(brand,registered,star,[{str:'*other is a registered trademark of someone'}]),false);assert.equal(isPdfAttachedTrademarkFootnote(brand,registered,{...star,transform:[7.92,0,0,7.92,155,635.145]},[footer]),false);
});
test('actual original high registered marks and linked footnote rebind source groups and current reading without mounting historical changed-page frames',{skip:!retained},async()=>{
 const {readFile}=await import('node:fs/promises'),{dirname,join}=await import('node:path'),{createHash}=await import('node:crypto'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{readCurrentRaisedMarkSourceVariant}=await import('../src/current-raised-mark-source-variant.mjs'),{nativeItemOwnershipForPage}=await import('../src/native-item-ownership.mjs'),{readEarlyBundledDraft,readBundledNativeSkeleton,readBundledDraftResult,retainedInstalledBodyDraft}=await import('../src/reviewed-results-pack.mjs'),{verifiedCanonicalPublicSourceOrigin}=await import('../src/verified-public-query.mjs');
 const packs=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url)));
 for(const [id,pageNo,n,owners] of [['foamtec-02',2,9,[16,18,19,21,22,23,25]],['foamtec-07',11,5,[27,29,31,32,33,34,36,38]],['foamtec-19',2,7,[24,26,28,29,30,31]],['foamtec-26',6,10,[28,30,31,32,33,34]],['foamtec-30',5,5,[11,13,15,16,17,18,20,22]]]){
  const pack=packs.find(p=>p.id===id),bytes=new Uint8Array(await readFile(join(dirname(retained),id+'.pdf'))),edition=createHash('sha256').update(bytes).digest('hex');assert.equal(edition,pack.rawSHA);
  const task=getDocument({data:bytes.slice(),disableFontFace:true,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS});
  try{
   const pg=await(await task.promise).getPage(pageNo),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:pageNo,OPS});
   const v=readCurrentRaisedMarkSourceVariant(pack,section);assert.ok(v,id);assert.equal(v.requiresFreshVisual,true);assert.equal(v.paintAuthority,false);
   assert.deepEqual(nativeItemOwnershipForPage(section).rows[n].indices,owners);assert.ok(v.body.lines[n].includes('®'));assert.ok(v.body.result[n].includes('®'));
   const damaged=structuredClone(pack);damaged.body[pageNo-1].result[n]+='x';assert.equal(readCurrentRaisedMarkSourceVariant(damaged,section),null);assert.equal(readCurrentRaisedMarkSourceVariant(pack,{...section}),null);
   const args={sha:edition,bytes:bytes.length,recipe:pack.recipe},early=readEarlyBundledDraft(args),skeleton=early?await readBundledNativeSkeleton(early.lazySource,args):null,{readExactAuthoredTailVariant}=await import('../src/exact-authored-tail-variant.mjs'),sections=skeleton?.sections.slice()??pack.nativeSkeleton.map((s,i)=>readExactAuthoredTailVariant(pack,i+1)?.section??s);
   sections[pageNo-1]=section;const origin=verifiedCanonicalPublicSourceOrigin(edition,bytes.length,pack.pages),actual=readBundledDraftResult({origin,sections,recipe:pack.recipe});
   assert.ok(actual,id);assert.deepEqual(actual.body[pageNo-1].lines,v.body.lines);assert.equal(actual.body[pageNo-1].result[n],v.body.result[n]);assert.equal(retainedInstalledBodyDraft(actual,edition,pageNo,n,v.body.lines[n])?.target,v.body.result[n]);assert.equal(actual.completedFramePages?.includes(pageNo),false,'historical changed page not mounted as fresh result');
   if(early)assert.deepEqual(pack.body[pageNo-1].lines,early.body[pageNo-1].lines,'historical source reading remains separately auditable');
   if(id==='foamtec-26'){
    // Same already-read actual original bytes and current native variant.
    // No extra source file read, recognition or renderer. The genuine
    // unchanged p2 archive remains visible/searchable while p6 is explicitly
    // an original page until a separate actual current visual proves it.
    const {authenticatedPartialSopVisualArchivePlan,currentFullSopVisualArchiveFrame}=await import('../src/sop-current-visual-archive-route.mjs'),{captureDocumentRenderGeneration}=await import('../src/current-render-generation.mjs'),{reservePdfPreviewForSave,captureBundledVisualDraftFrameForSave,collectVisualDraftFramesInOrder}=await import('../src/pdf-preview-scope.mjs'),{composeCurrentVisualDraftPdf}=await import('../src/visual-draft-pdf.mjs'),{readOrdinaryCurrentUrlArchive,verifyCurrentUrlSavedOutput}=await import('./public-url-current-archive-proof.mjs');
    const doc={fileDigest:edition,sections,renderComparison(){assert.fail('verified sibling must not be repainted');}},job={doc,file:{size:bytes.length},sections:actual.body,imageSections:actual.images,bundledDraftPrior:actual,bundledDraftRevision:actual.revision,reviewedPackCheck:'draft',repairs:[],glossary:'terms'},options={job,prior:actual,authenticated:true,defaults:true};
    const plan=authenticatedPartialSopVisualArchivePlan(options);assert.deepEqual(plan?.archivePages,[1,2,3,4,5,7]);assert.deepEqual(plan?.heldPages,[6]);
    const generation=captureDocumentRenderGeneration(job,()=>['terms']);assert.ok(generation);const live=()=>generation.current()&&!!authenticatedPartialSopVisualArchivePlan(options),reservation=reservePdfPreviewForSave(job,{current:live},live);assert.ok(reservation);
    try{
     assert.equal(await reservation.ready(),true);
     const collected=await collectVisualDraftFramesInOrder({pageCount:sections.length,pages:plan.archivePages,current:live,canRenderMissing:()=>false,render:()=>assert.fail('no sibling rerender'),reuse:async(page,workCurrent)=>{const f=await captureBundledVisualDraftFrameForSave({job,page,reservation,figureRevision:()=>['terms'],workCurrent,protectedSourcePages:[]});return currentFullSopVisualArchiveFrame(f,{job,page})?f:null;}});
     assert.deepEqual(collected?.frames.map(f=>f.page),plan.archivePages);assert.equal(collected.workers,0);
     assert.equal(await captureBundledVisualDraftFrameForSave({job,page:6,reservation,figureRevision:()=>['terms'],workCurrent:live,protectedSourcePages:[]}),null);
     const originalSource={bytes,sha:edition,current:live},draft=await composeCurrentVisualDraftPdf({frames:collected.frames,sourceSHA:edition,current:live,originalSource,nativeBase:{bytes,sha:edition,sourceSHA:edition,pageCount:sections.length,current:live}});
     assert.ok(draft?.visualDraft);assert.deepEqual(draft.nativePages,[6]);assert.deepEqual(draft.visualPages,[1,2,3,4,5,7]);assert.equal(draft.saveVerified,false);
     const url=await readOrdinaryCurrentUrlArchive({sha:edition,bytes:bytes.length,pages:sections.length,authenticatedSop:true}),saved=await verifyCurrentUrlSavedOutput(url,draft.bytes,{verifyNative:()=>assert.fail('actual p2 visual archive must be reused')});assert.ok(saved.rows>0&&saved.protectedRows>0);assert.equal(saved.route,'visual');
     // The actual missing p6 is not labelled complete; same native source
     // page contents and geometry remain selectable/unchanged after copy.
     const outputTask=getDocument({data:draft.bytes.slice(),disableFontFace:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
     try{const reopened=await(await outputTask.promise).getPage(6);assert.deepEqual(reopened.view,pg.view);assert.equal(reopened.rotate,pg.rotate);assert.deepEqual((await reopened.getTextContent()).items.map(x=>x.str),(raw.items).map(x=>x.str));}finally{await outputTask.destroy();}
    }finally{reservation.release();}
   }
  }finally{await task.destroy();}
 }
});

test('actual Fo12 current retained parent line admits unique raised trademark SHOW only with exact raw ownership',async()=>{
 const {resolveOrdinaryRetainedShiftedLine:resolve}=await import('../src/ordinary-exact-recovered-visual.mjs');
 const b={text:'AMAT Producer® Heater PM Kit',x:65.99645999999998,y:165.24118,w:191.02013399999996,h:13.49891999999998},q=[65.99645999999998,162.2714176,257.01659399999994,177.1202296];
 const items=[{str:'AMAT Producer',transform:[10.98,0,0,10.98,65.99645999999998,165.24118],height:10.98,width:94.56353999999999},{str:'® ',transform:[7.98,0,0,7.98,160.56,170.7601],height:7.98,width:11.462610000000005},{str:'Heater PM Kit',transform:[10.98,0,0,10.98,172.02261000000001,165.2401],height:10.98,width:84.99398399999994}];
 const shows=[{i:487,text:'AMAT Producer',bounds:[65.99646075057984,162.82558008575438,160.58696080703734,174.90357958221435],eligible:true},{i:491,text:'®',bounds:[160.55999755859375,169.0045013141632,168.2527175769806,177.78250133514405],eligible:true},{i:495,text:' Heater PM Kit ',bounds:[172.02261533546448,162.82449714660643,257.0165957920075,174.9024966430664],eligible:true}];
 const args={rows:shows,scope:q,line:b,raw:items,indices:[0,1,2],view:[0,0,612,792],current:()=>true};
 assert.equal(matching.matchBoundedNativeLineShows(shows,q,b.text,{microIdentity:true}).length,0);
 const resolved=resolve?.(args);assert.ok(resolved);assert.deepEqual(resolved.matches,[[0,1,2]]);assert.equal(resolved.scope[3],177.7825);
 assert.equal(resolve({...args,indices:[0,2]}),null);
 assert.equal(resolve({...args,current:()=>false}),null);
 assert.equal(resolve({...args,raw:[...items,{...items[1]}]}),null);
 assert.equal(resolve({...args,rows:shows.map((r,i)=>i===1?{...r,bounds:[...r.bounds.slice(0,3),184]}:r)}),null);
});

test('shifted retained source styling requires exact current authored roles for the complete selected SHOW sequence',async()=>{
 const {readOrdinaryRetainedShiftedStyle:read}=await import('../src/ordinary-exact-recovered-visual.mjs');
 const lines=[{ids:[487,491,495]}],roles=lines[0].ids.map(index=>({index,ink:'#000000',bold:false,italic:false}));let live=true;
 const proof={roles,current:()=>live};assert.deepEqual(read?.(proof,lines),[roles]);
 assert.equal(read({...proof,roles:roles.slice(0,2)},lines),null);assert.equal(read({...proof,roles:[...roles,{index:496,ink:'#000000'}]},lines),null);
 assert.equal(read({...proof,roles:[roles[0],{...roles[1],ink:'#ff0000'},roles[2]]},lines),null);
 assert.equal(read({...proof,roles:roles.map(r=>({...r,ink:'unknown'}))},lines),null);
 live=false;assert.equal(read(proof,lines),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readAdaptiveUploadSourcePage,retainedAdaptiveUploadPage,canShareAdaptiveUploadSource} from '../src/adaptive-preview-source-session.mjs';
import {pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
test('actual same original graphic phase and ordinary native phase carry only exact accepted pixels into current advanced host',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{PDFDocument,PDFName}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {readFile}=await import('node:fs/promises'),{fileURLToPath}=await import('node:url'),N=PDFName.of;
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);
 assert.ok(record&&units&&metrics);const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2),g=x?u(range+k*2+x+2*(code-u(start+k*2))):code;return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([240,120]),ctx=d.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 p.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));
 p.node.set(N('Contents'),ctx.register(ctx.flateStream('BT /F1 12 Tf 20 80 Td (Synthetic upper native row) Tj ET\nBT /F1 12 Tf 20 30 Td (Synthetic lower native row) Tj ET')));

 const source=new Uint8Array(await d.save({useObjectStreams:false})),edition=H(source),viewBox=[0,0,240,120],doc={fileDigest:edition,sections:[]},scale=1.2,current=()=>true;
 assert.equal(canShareAdaptiveUploadSource({identify:true,edition,byteLength:source.length}),true,'unseen exact synthetic uploaded identity shares the parser, not a catalogue membership');
 assert.equal(canShareAdaptiveUploadSource({identify:true,edition,byteLength:8*1024*1024+1}),true,'source reuse has no arbitrary upload byte ceiling');
 for(const bad of [{identify:false},{edition:'not-a-digest'},{byteLength:13},{byteLength:NaN},{byteLength:1.5},{lite:true},{host:true}])assert.equal(canShareAdaptiveUploadSource({identify:true,edition,byteLength:source.length,...bad}),false);
 const counters=()=>({opens:0,text:0,ops:0,renders:0,destroy:0}),old=counters(),now=counters();
 const counted=(counts)=>(bytes,extra={})=>{
  counts.opens++;const task=getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:VerbosityLevel.ERRORS,...extra});
  const seen=new WeakSet();
  return {promise:task.promise.then(pdf=>{const get=pdf.getPage.bind(pdf);pdf.getPage=async n=>{const page=await get(n);if(!seen.has(page)){seen.add(page);const text=page.getTextContent.bind(page),ops=page.getOperatorList.bind(page),paint=page.render.bind(page);page.getTextContent=(...a)=>{counts.text++;return text(...a)};page.getOperatorList=(...a)=>{counts.ops++;return ops(...a)};page.render=(...a)=>{counts.renders++;return paint(...a)};}return page;};return pdf;}),destroy:async()=>{counts.destroy++;await task.destroy();}};
 };
 const oldOpen=counted(old),newOpen=counted(now);
 const direct=pdfDirectSourceSession({open:()=>newOpen(source),sourceBytes:source,readEdition:()=>edition,openSource:newOpen});
 let kernel=null;try{const m=await import('../src/native-ordinary-phase-carry.mjs');kernel=m.createOrdinaryPhaseCarryKernel();}catch(e){if(e.code!=='ERR_MODULE_NOT_FOUND')throw e;}
 let ordinaryCalls=0,basePdf,baseContext,bodyCurrent=true;
 try{
  await direct.withDocument(async(pdf,lease)=>{
   const uploaded=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections:doc.sections,OPS});assert.ok(uploaded?.retained);doc.sections.push(uploaded.extracted.section);
   for(const u of doc.sections[0].units)u.put('正確測試譯文');
  });
  const section=doc.sections[0],stamp=[20,65,220,95],box=[20,25,220,55],foreign=[2,2,12,12],project=q=>[q[0],120-q[3],q[2],120-q[1]];
  async function context(pdf,lease,changeGraphic=false){
   const page=await pdf.getPage(1),view=page.getViewport({scale:1}),before=createCanvas(240,120),after=createCanvas(240,120);
   await page.render({canvas:before,viewport:view,background:'white'}).promise;
   const g=after.getContext('2d');g.drawImage(before,0,0);g.fillStyle=changeGraphic?'#00ff00':'#0000ff';g.fillRect(2,2,10,10);
   const region={page:1,width:240,height:120,rows:section.units.map((u,rowId)=>({rowId,source:u.orig,boxes:u.boxes.map(b=>[b.x,b.y,b.w,b.h])})),placements:[],protectedPaint:[foreign.slice()]};
   return {doc,section,sourceDoc:pdf,originalPage:page,edition,page:1,notes:null,repairs:repairs,before,after,region,stamps:[[2,108,12,118]],receipts:new WeakMap(),layout:[{kind:'actual-graphic'}],overflow:[],guards:[],project,sourceCurrent:()=>retainedAdaptiveUploadPage({directLease:lease,source,edition,page,section}),current:()=>bodyCurrent,phases:[],observe(phase){this.phases.push(phase);}};
  }
  const repairs=[];
  const paint=c=>{
   ordinaryCalls++;const g=c.after.getContext('2d');g.fillStyle='#fff';g.fillRect(20,25,200,30);g.fillStyle='#111';g.font='16px sans-serif';g.fillText('Chinese target',24,44);
   const boxes=[box.slice()],bounds=stamp.slice();c.region.placements.push({rowId:0,source:section.units[0].orig,translation:section.units[0].tr,boxes});c.stamps.push(bounds);c.receipts.set(bounds,{painted:boxes,box:boxes[0]});c.layout.push({kind:'ordinary',source:section.units[0].orig,translation:section.units[0].tr});
  };
  await direct.withDocument(async(pdf,lease)=>{
   baseContext=await context(pdf,lease);const start=kernel?.begin(baseContext);paint(baseContext);
   basePdf={direct:true,nativeRegion:baseContext.region};if(kernel){assert.ok(start);const candidate=kernel.seal(start,baseContext);assert.ok(candidate);assert.equal(kernel.bind(basePdf,candidate),true);assert.deepEqual(baseContext.phases.slice(-2),['seal-current','bind-current']);}
  });
  const basePixels=baseContext.after.getContext('2d').getImageData(0,0,240,120).data;
  await direct.withDocument(async(pdf,lease)=>{
   const c=await context(pdf,lease),pre=c.after.getContext('2d').getImageData(0,0,240,120).data;const result=kernel?.carry(basePdf,c,()=>bodyCurrent);if(result?.state!=='current')paint(c);
   assert.equal(ordinaryCalls,1,'second actual ordinary phase must reuse the independently accepted exact base paint, not execute again');
   assert.ok(c.phases.includes('carry-current'));assert.deepEqual(c.after.getContext('2d').getImageData(0,0,240,120).data,basePixels);assert.deepEqual(c.region.placements,baseContext.region.placements);
   const receipt=c.receipts.get(c.stamps[1]);assert.equal(receipt.painted,c.region.placements[0].boxes);assert.equal(receipt.box,c.region.placements[0].boxes[0]);
   assert.equal(kernel.carry(basePdf,c,()=>true).state,'held','one-use base cannot be replayed');
   const g=c.after.getContext('2d');g.fillStyle='#ff0000';g.fillRect(222,80,2,2);assert.equal(c.guards.at(-1)(),true,'independently admitted disjoint advanced pixels do not invalidate ordinary delta');const changed=Array.from({length:240*120},(_,i)=>i).find(i=>[0,1,2,3].some(k=>pre[i*4+k]!==basePixels[i*4+k]));assert.notEqual(changed,undefined);g.fillStyle=basePixels[changed*4]===255?'#000000':'#ffffff';g.fillRect(changed%240,Math.floor(changed/240),1,1);assert.equal(c.guards.at(-1)(),false,'changed ordinary footprint cannot be reaccepted');
  });
  let negative;
  await direct.withDocument(async(pdf,lease)=>{
   const c=await context(pdf,lease);const start=kernel.begin(c);paint(c);negative={direct:true,nativeRegion:c.region};assert.equal(kernel.bind(negative,kernel.seal(start,c)),true);
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await context(pdf,lease,true),before=c.after.getContext('2d').getImageData(0,0,240,120).data;assert.equal(kernel.carry(negative,c,()=>true).state,'held','independent different current graphic input must not receive prior ordinary frame');assert.equal(c.phases.at(-1),'carry-pre-pixels-held');assert.deepEqual(c.after.getContext('2d').getImageData(0,0,240,120).data,before);
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await context(pdf,lease);const start=kernel.begin(c);paint(c);c.after.getContext('2d').fillRect(232,108,3,3);assert.equal(kernel.seal(start,c),null,'ordinary pixels outside actual stamp/placement cannot be retained');assert.equal(c.phases.at(-1),'seal-exterior-held');
  });
  // A terminal passive observer cannot become a new source of pixels or
  // owner metadata while returning true from the ordinary current callback.
  await direct.withDocument(async(pdf,lease)=>{
   const c=await context(pdf,lease);const start=kernel.begin(c);paint(c);c.observe=phase=>{if(phase==='seal-current')c.after.getContext('2d').fillRect(232,108,3,3);};
   assert.equal(Boolean(kernel.seal(start,c)),false,'post-check seal observer pixel mutation must not mint candidate');
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await context(pdf,lease);const start=kernel.begin(c);paint(c);const candidate=kernel.seal(start,c);assert.ok(candidate);c.observe=phase=>{if(phase==='bind-current')c.layout[0].kind='mutated';};
   assert.equal(kernel.bind({direct:true,nativeRegion:c.region},candidate),false,'post-check bind observer ledger mutation must not mint bound result');
  });
  let terminalBase;
  await direct.withDocument(async(pdf,lease)=>{
   const c=await context(pdf,lease);const start=kernel.begin(c);paint(c);terminalBase={direct:true,nativeRegion:c.region};assert.equal(kernel.bind(terminalBase,kernel.seal(start,c)),true);
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await context(pdf,lease),pre=c.after.getContext('2d').getImageData(0,0,240,120).data;c.observe=phase=>{if(phase==='carry-current')c.after.getContext('2d').fillRect(232,108,3,3);};
   assert.notEqual(kernel.carry(terminalBase,c,()=>true).state,'current','terminal observer cannot change foreign pixels after actual write check');
   assert.deepEqual(c.after.getContext('2d').getImageData(0,0,240,120).data,pre);assert.equal(c.region.placements.length,0);
  });
  let priorHost,priorHostResult;
  await direct.withDocument(async(pdf,lease)=>{
   priorHost=await context(pdf,lease);const start=kernel.begin(priorHost);paint(priorHost);priorHostResult={direct:true,nativeRegion:priorHost.region};assert.equal(kernel.bind(priorHostResult,kernel.seal(start,priorHost)),true);
  });
  await direct.withDocument(async(pdf,lease)=>{
   const c=await context(pdf,lease),pre=c.after.getContext('2d').getImageData(0,0,240,120).data;c.observe=phase=>{if(phase==='carry-current')priorHost.after.getContext('2d').fillRect(232,108,3,3);};
   assert.notEqual(kernel.carry(priorHostResult,c,()=>true).state,'current','terminal observer cannot mutate prior mounted base while current new host stays unchanged');
   assert.deepEqual(c.after.getContext('2d').getImageData(0,0,240,120).data,pre);assert.equal(c.region.placements.length,0);
  });
 }finally{await direct.close();}
});
test('actual direct preview only carries the private mounted same-input base and preserves all ordinary and Save fallbacks',async()=>{
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),scope=await readFile(new URL('../src/pdf-preview-scope.mjs',import.meta.url),'utf8');
 assert.match(scope,/previousOrdinary=!nativeBasePreviewOnly&&!bodyOnly&&managedNormal&&old\?\.pending===false&&old\.visualDraftOverlay===\(nativeOrdinaryVisualDraftOverlay===true\)&&old\.scope\.at\(-1\)===true/);
 assert.match(scope,/held\?\.frame===prior&&held\.job===job&&held\.doc===job\.doc/);assert.match(scope,/committedRenderFrameCurrent\(before,held\.generation\)&&committedRenderFrameCurrent\(after,held\.generation\)/);
 assert.match(layout,/direct&&previewPage===s\.p&&artworkControl\.nativeBodyOnlyPreview!==true&&!explicitSave&&!accepted&&!scoped\.length&&!displayRows\.length&&!genericPageToken&&!exactOwnerLedger/);
 assert.match(layout,/if\(carriedOrdinary\?\.state!=='current'\)for\(const \[rowId,t\] of s\.units\.entries\(\)\)/);
 assert.match(layout,/if\(basePreviewOnly&&ordinaryBaseCandidate\)ordinaryPhaseCarry\.bind\(result,ordinaryBaseCandidate\)/);
});

test('actual mounted prior base is delivered only to the same current full Preview generation, never an unmounted or foreign frame',async()=>{
 const scope=await import('../src/pdf-preview-scope.mjs'),{bindCommittedRenderFrame}=await import('../src/current-render-generation.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 for(const mode of ['mounted','unmounted','changed','foreign']){
  let ticket=1,prior=null,calls=0,baseResult=null;
  const doc={sections:[{p:1}],nativeNormalPreviewRevision:()=>null,async export(_i,_r,page,canvases,control){
   calls++;assert.equal(page,1);assert.equal(canvases.length,2);
   const g=canvases[1].getContext('2d');g.fillStyle='#123456';g.fillRect(0,0,4,4);
   if(control.nativeBasePreviewOnly){baseResult={direct:true,nativeRegion:{placements:[]}};return baseResult;}
   prior=control.nativePriorOrdinaryBase;if(prior){assert.equal(prior.result,baseResult);assert.equal(prior.current(),true);}
   return {direct:true,nativeRegion:{placements:[]}};
  }};
  const job={doc,sections:[{p:1}],imageSections:[],repairs:[]},allocate=()=>[createCanvas(4,4),createCanvas(4,4)],opts={nativeNormalPreviewReady:()=>{}};
  const base=await scope.getPdfDirectPreview(job,1,allocate,{...opts,nativeBasePreviewOnly:true,uiCurrent:()=>ticket===1});assert.ok(base);
  if(mode!=='unmounted'){for(const c of base.canvases)bindCommittedRenderFrame(c,base.generation);assert.equal(scope.noteNativeNormalPreviewFrame(job,1,base,...base.canvases),true);}
  if(mode==='changed')job.sections[0]={p:1,lines:['other']};
  if(mode==='foreign')job.doc={...doc};
  ticket=2;const full=await scope.getPdfDirectPreview(job,1,allocate,{...opts,nativeBasePreviewOnly:false,uiCurrent:()=>ticket===2});assert.ok(full);assert.equal(calls,2);
  assert.equal(Boolean(prior),mode==='mounted','only the actual prior mounted same-input base may be passed');
 }
});

test('an actual current ordinary adaptive owner pending after accepted base uses independently verified normal paint, not mixed old carry callbacks',async()=>{
 const m=await import('../src/native-ordinary-phase-carry.mjs'),check=m.ordinaryCarryNeedsIndependentAdaptivePaint;
 const row=Object.freeze({ordinal:4,source:'Synthetic ordinary adaptive source',target:'測試譯文',ordinaryDraftOwner:Object.freeze({})}),cover=Object.freeze({page:2,rows:Object.freeze([row]),current:()=>true});
 const prior={current:()=>true,result:{direct:true,nativeRegion:{page:2,placements:[]}}};
 assert.equal(typeof check,'function');
 assert.equal(check({prior,cover,page:2}),true,'optional carry cannot mingle with a still-unplaced adaptive draft owner');
 const placed={rowId:4,source:row.source,translation:row.target,boxes:[[2,2,4,4]]};
 prior.result.nativeRegion.placements.push(placed);
 assert.equal(check({prior,cover,page:2}),false,'already exact placed owner does not disable optional carry');
 prior.result.nativeRegion.placements[0]={...placed,translation:'其他譯文'};
 assert.equal(check({prior,cover,page:2}),true,'wrong target is not completed');
 prior.result.nativeRegion.placements.length=0;
 assert.equal(check({prior,cover:{...cover,current:()=>false},page:2}),false);
 assert.equal(check({prior:{...prior,current:()=>false},cover,page:2}),false);
 assert.equal(check({prior,cover:{...cover,rows:[{...row,ordinaryDraftOwner:null}]},page:2}),false,'reviewed/group/other paths unchanged');
 assert.equal(check({prior,cover,page:1}),false);
 assert.equal(check({prior,cover:null,page:2}),false);
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const begin=layout.indexOf('        const priorOrdinary=artworkControl.nativePriorOrdinaryBase;'),end=layout.indexOf("        if(carriedOrdinary?.state==='invalid')",begin);
 assert.ok(begin>=0&&end>begin);
 const route=new Function('artworkControl','basePreviewOnly','ordinaryCarryContext','ordinaryCarryNeedsIndependentAdaptivePaint','ordinaryPhaseCarry','s','uiLayoutPhase',layout.slice(begin,end)+'\nreturn carriedOrdinary;');
 let calls=0;const ordinaryPhaseCarry={carry(){calls++;return {state:'current'};}},run=active=>route({nativePriorOrdinaryBase:prior,nativeOrdinaryAdaptiveCover:active},false,{},check,ordinaryPhaseCarry,{p:2},()=>{});
 assert.equal(run(cover),null);assert.equal(calls,0,'real layout decision uses ordinary paint instead');
 prior.result.nativeRegion.placements.push(placed);assert.equal(run(cover).state,'current');assert.equal(calls,1,'exact placed owner retains real carry');
 assert.equal(run(null).state,'current');assert.equal(calls,2,'unrelated pages preserve carry');
 const group=Object.freeze({ordinals:Object.freeze([6,7]),current:()=>true}),reviewed=Object.freeze({ordinal:6,source:'Synthetic reviewed group',target:'測試完整譯文',token:Object.freeze({}),group}),groupCover=Object.freeze({...cover,rows:Object.freeze([reviewed])});
 assert.equal(run(groupCover),null,'an actual pending reviewed group must not use the incompatible optional carry');
 assert.equal(calls,2);
 prior.result.nativeRegion.placements.push({rowId:7,source:'One existing group member',translation:'已經放置',boxes:[[3,3,4,4]]});
 assert.equal(run(groupCover).state,'current','existing adaptive loop skips group having any placed member; ordinary carry stays unchanged');assert.equal(calls,3);
 assert.equal(run({...groupCover,rows:[{...reviewed,token:null}]}).state,'current','unbound group is not an independent paint lane');
 assert.equal(calls,4);

 assert.match(layout,/const carriedOrdinary=!basePreviewOnly&&ordinaryCarryContext&&priorOrdinary&&!independentlyPaintOrdinary\?ordinaryPhaseCarry\.carry/);
 assert.match(layout,/if\(carriedOrdinary\?\.state!=='current'\)for\(const \[rowId,t\] of s\.units\.entries\(\)\)/);
});

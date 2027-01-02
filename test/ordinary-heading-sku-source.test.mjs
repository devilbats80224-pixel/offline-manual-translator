import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {PDFDocument,PDFName} from 'pdf-lib';
import {readFile} from 'node:fs/promises';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,currentOrdinaryVisualOperatorScene} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {ordinaryVisualTracePaintModesAllowed,ordinaryVisualSelectedModeZeroShowsDisjoint,captureOrdinaryVisualLogicalSourceTranscript,captureBoundedNativeLogicalOmissionTranscript} from '../src/pdf-native-scoped-omission.mjs';
import {resolveLocalNativeLineMembership} from '../src/pdf-local-multiline-preview.mjs';
import {prepareOrdinaryExactRecoveredVisual} from '../src/ordinary-exact-recovered-visual.mjs';
import {readOrdinaryWhiteRenderedShowRoles,readOrdinaryExactSkuInkSpans} from '../src/native-adaptive-authored-font.mjs';
test('actual synthetic native source has one complete colored SKU and a large authored title',async()=>{
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([480,300]),ctx=d.context,N=PDFName.of;
 const makeFont=async(style)=>{const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-'+style+'.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);assert.ok(record&&units&&metrics);
 const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2);if(!x)return (code+i(delta+k*2))&65535;const g=u(range+k*2+x+2*(code-u(start+k*2)));return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:224},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(({149:8226,150:8211,174:174})[k+32]??(k+32>126?32:k+32)),metrics-1))));
 const name=style==='Bold'?'LiberationSans-Bold':'LiberationSans';
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:name,Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:style==='Bold'?120:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 return ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:name,FirstChar:32,LastChar:255,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));};
 const font=await makeFont('Regular'),boldFont=await makeFont('Bold');p.node.set(N('Resources'),ctx.obj({Font:{F1:font,F2:boldFont}}));
 p.node.set(N('Contents'),ctx.register(ctx.flateStream('BT /F1 5 Tf 50 275 Td 0 Tr (iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii) Tj ET\nBT /F1 22 Tf 50 230 Td (AMAT CMP) Tj ET\nBT /F2 12 Tf 50 190 Td 1 0 0 rg (Inspect) Tj /F1 12 Tf 0 0 0 rg ( the ) Tj 0 .439215686 .752941177 rg (HT1700) Tj 0 0 0 rg ( after use.) Tj ET\nBT /F1 12 Tf 50 150 Td (Clean ) Tj 0 .439215686 .752941177 rg (HT1700) Tj 0 0 0 rg ( after use.) Tj ET\nBT /F1 12 Tf 50 105 Td (Clean ) Tj 0 .439215686 .752941177 rg (HT1700) Tj 0 0 0 rg (-5 after use.) Tj ET\nBT /F1 12 Tf 50 60 Td (\\225 ) Tj /F2 12 Tf (ScrubCLEAN\\256 Sponge) Tj /F1 12 Tf ( \\226 Effectively cleans Lexan panels.) Tj ET\nBT /F2 12 Tf 50 28 Td (Fig 6b:) Tj /F1 12 Tf ( wipe using ) Tj 0 .439215686 .752941177 rg (HT5790S) Tj 0 0 0 rg ( cleaner.) Tj ET\nBT /F1 12 Tf 50 10 Td (Use ) Tj /F2 12 Tf (LIGHTLY DAMPENED) Tj /F1 12 Tf ( ) Tj 0 .439215686 .752941177 rg (HT4754) Tj 0 0 0 rg ( sponge.) Tj ET')));
 const p2=d.addPage([480,300]);p2.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));p2.node.set(N('Contents'),ctx.register(ctx.flateStream('BT /F1 12 Tf 30 250 Td 2 Tr (Nonzero authored mode) Tj ET\nBT /F1 12 Tf 30 210 Td 3 Tr (Invisible foreign bullet) Tj ET\nBT /F1 12 Tf 30 180 Td 0 Tr (Clean HT1700 after use.) Tj ET\nBT /F1 12 Tf 30 100 Td 3 Tr ET')));
 // Long, real mode-zero native SHOWs, not a mocked role or a rendered
 // private file. The complete unchanged long SKU keeps authored color.
 const longPrefix='Inspect surface. '.repeat(340),longSKU='HT'+'A'.repeat(34)+'7',longTarget='檢查表面的實際狀態。'.repeat(340)+longSKU+'。';
 const p3=d.addPage([12000,300]);p3.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));p3.node.set(N('Contents'),ctx.register(ctx.flateStream('BT /F1 3 Tf 30 200 Td 0 Tr 0 0 0 rg '+'('+longPrefix+') Tj'+' 0 .439215686 .752941177 rg ('+longSKU+') Tj ET')));
 const source=new Uint8Array(await d.save()),edition=createHash('sha256').update(source).digest('hex'),identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,disableFontFace:false,fontExtraProperties:true,...extra});
 const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc,invisibleTrace;
 try{
 await direct.withDocument(async(pdf,lease)=>{const sections=[{p:1},{p:2},{p:3}];doc={fileDigest:edition,sections};for(const p of [1,2,3]){const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:p,sections,OPS});assert.ok(a?.retained);sections[p-1]=a.extracted.section;}doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});
 await direct.withDocumentShared(async(pdf,lease)=>{const page=await pdf.getPage(1),session=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);try{
 const a=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:1,edition});assert.ok(a?.current()); const scene=currentOrdinaryVisualOperatorScene(a,{page,list:a.list});assert.ok(scene);
 const section=doc.sections[0],hd=section.units.find(u=>u.orig==='AMAT CMP'),row=section.units.find(u=>u.orig==='Clean HT1700 after use.');assert.ok(hd&&row);assert.ok(hd.boxes[0].h>20);assert.ok(resolveLocalNativeLineMembership({doc,section,ordinal:section.units.indexOf(hd),unit:hd,raw:a.raw})?.current());
 const trace=captureOrdinaryVisualLogicalSourceTranscript(page,a.list,OPS,a);assert.ok(trace);assert.ok(trace.out.some(q=>q.text==='i'.repeat(300)&&q.eligible),'ordinary exact live owner accepts long actual SHOW');assert.equal(trace.modes.length,0,'explicit mode0 is neutral');const strictTrace=captureBoundedNativeLogicalOmissionTranscript(page,a.list,OPS);assert.ok(strictTrace?.out.some(q=>q.text==='i'.repeat(300)&&q.eligible),'strict exact native source accepts unrelated long SHOW without changing later ownership');
 const indices=trace.out.filter(q=>q.bounds?.[1]<170&&q.bounds?.[3]>140).map(q=>q.i);const roleProof=await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:1,page,list:a.list,OPS,indices,sourceSession:session,current:()=>true,ordinaryAuthoredInk:true});assert.ok(roleProof?.current());
 const figure=section.units.find(u=>u.orig.startsWith('Fig 6b:')),figureIds=trace.out.filter(q=>q.bounds?.[1]<40&&q.bounds?.[3]>24).map(q=>q.i);assert.ok(figure);const figureProof=await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:1,page,list:a.list,OPS,indices:figureIds,sourceSession:session,current:()=>true,ordinaryAuthoredInk:true});assert.ok(figureProof?.current());const figureTarget='圖 6b：使用 HT5790S 清潔。';const figStyle=readOrdinaryExactSkuInkSpans({source:figure.orig,target:figureTarget,roleProof:figureProof});assert.ok(figStyle,'actual native authored bold figure identifier plus colored SKU must both survive ordinary role admission');assert.deepEqual(figStyle.spans.map(r=>[figureTarget.slice(r.start,r.end),r.bold,r.ink]),[['圖 6b：',true,'#000000'],['HT5790S',false,'#0070c0']]);for(const wrong of ['圖 6a：使用 HT5790S 清潔。','圖 6b：使用 HT5790 清潔。','圖 6b：使用 HT5790S 與 HT5790S 清潔。'])assert.equal(readOrdinaryExactSkuInkSpans({source:figure.orig,target:wrong,roleProof:figureProof}),null);
 const emphasis=section.units.find(u=>u.orig.startsWith('Use LIGHTLY')),emphasisIds=trace.out.filter(q=>q.bounds?.[1]<20&&q.bounds?.[3]>5).map(q=>q.i);assert.ok(emphasis);const emphasisProof=await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:1,page,list:a.list,OPS,indices:emphasisIds,sourceSession:session,current:()=>true,ordinaryAuthoredInk:true});assert.ok(emphasisProof?.current());for(const t of ['使用稍微沾濕的 HT4754 海綿。','使用微濕的 HT4754 海綿。']){const sp=readOrdinaryExactSkuInkSpans({source:emphasis.orig,target:t,roleProof:emphasisProof});assert.ok(sp?.current());assert.equal(sp.spans.filter(x=>x.bold).length,1);}for(const t of ['使用完全浸濕的 HT4754 海綿。','使用稍微沾濕的 HT4755 海綿。'])assert.equal(readOrdinaryExactSkuInkSpans({source:emphasis.orig,target:t,roleProof:emphasisProof}),null);
 const flexibleRow=section.units.find(u=>u.orig==='Inspect the HT1700 after use.'),flexIds=trace.out.filter(q=>q.bounds?.[1]<205&&q.bounds?.[3]>180).map(q=>q.i);
 const flexProof=await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:1,page,list:a.list,OPS,indices:flexIds,sourceSession:session,current:()=>true,ordinaryAuthoredInk:true});assert.ok(flexibleRow&&flexProof?.current());
 const {readOrdinaryFlexibleAuthoredSpans}=await import('../src/native-adaptive-authored-font.mjs'),flexTarget='使用後檢查 HT1700。';
 assert.equal(readOrdinaryExactSkuInkSpans({source:flexibleRow.orig,target:flexTarget,roleProof:flexProof}),null,'old specific mapping refused genuine unknown authored emphasis');
 const flexible=readOrdinaryFlexibleAuthoredSpans({source:flexibleRow.orig,target:flexTarget,roleProof:flexProof});assert.ok(flexible?.current());assert.deepEqual(flexible.baseStyle,{bold:false,italic:false,ink:'#000000'});assert.deepEqual(flexible.spans.map(q=>[flexTarget.slice(q.start,q.end),q.ink]),[['HT1700','#0070c0']]);
 for(const bad of [flexTarget.replace('HT1700','HT1701'),'使用後檢查 HT1700 及 HT1700。'])assert.equal(readOrdinaryFlexibleAuthoredSpans({source:flexibleRow.orig,target:bad,roleProof:flexProof}),null);
 assert.equal(readOrdinaryFlexibleAuthoredSpans({source:flexibleRow.orig+' Foreign',target:flexTarget,roleProof:flexProof}),null);
 assert.equal(readOrdinaryFlexibleAuthoredSpans({source:flexibleRow.orig,target:flexTarget,roleProof:{...flexProof}}),null);
 assert.equal(readOrdinaryFlexibleAuthoredSpans({source:emphasis.orig,target:'使用完全浸濕的 HT4754 海綿。',roleProof:emphasisProof}),null);
 const knownFlex=readOrdinaryFlexibleAuthoredSpans({source:emphasis.orig,target:'使用微濕的 HT4754 海綿。',roleProof:emphasisProof});assert.ok(knownFlex);assert.ok(knownFlex.spans.some(x=>x.bold&&'使用微濕的 HT4754 海綿。'.slice(x.start,x.end)==='微濕'));
 for(const natural of ['使用略為濕潤的 HT4754 海綿。','使用沾少量液體的 HT4754 海綿。'])assert.ok(readOrdinaryFlexibleAuthoredSpans({source:emphasis.orig,target:natural,roleProof:emphasisProof}),'semantically equivalent wording need not match exact typography phrase');
 const target='使用後清潔 HT1700。',r=readOrdinaryExactSkuInkSpans({source:row.orig,target,roleProof});assert.ok(r,'complete single colored SKU must not require a second SKU');assert.deepEqual(r.spans.map(s=>target.slice(s.start,s.end)),['HT1700']);
 const partial=section.units.find(u=>u.orig==='Clean HT1700-5 after use.'),partialIds=trace.out.filter(q=>q.bounds?.[1]<120&&q.bounds?.[3]>95).map(q=>q.i);
 const partialProof=await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:1,page,list:a.list,OPS,indices:partialIds,sourceSession:session,current:()=>true,ordinaryAuthoredInk:true});assert.ok(partial&&partialProof?.current());
 const partialTarget='使用後清潔 HT1700-5。',partialStyle=readOrdinaryExactSkuInkSpans({source:partial.orig,target:partialTarget,roleProof:partialProof});assert.ok(partialStyle,'full source SKU can carry its actual same colored prefix');assert.deepEqual(partialStyle.spans.map(s=>partialTarget.slice(s.start,s.end)),['HT1700']);
 for(const wrong of ['使用後清潔 HT1700-6。','使用後清潔 HT1700。','使用後清潔 HT1700-5、HT1700-5。'])assert.equal(readOrdinaryExactSkuInkSpans({source:partial.orig,target:wrong,roleProof:partialProof}),null);
 assert.equal(readOrdinaryExactSkuInkSpans({source:row.orig,target:target.replace('HT1700','HT1701'),roleProof}),null);assert.equal(readOrdinaryExactSkuInkSpans({source:row.orig,target,roleProof:{...roleProof}}),null);
 const branded=section.units.find(u=>u.orig.includes('ScrubCLEAN')),brandIds=trace.out.filter(q=>q.bounds?.[1]<75&&q.bounds?.[3]>48).map(q=>q.i);assert.ok(branded);
 const brandProof=await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:1,page,list:a.list,OPS,indices:brandIds,sourceSession:session,current:()=>true,ordinaryAuthoredInk:true});assert.ok(brandProof?.current());
 const {readOrdinaryExactRunInHeadingSpans}=await import('../src/native-adaptive-authored-font.mjs'),brandTarget='• ScrubCLEAN® Sponge 清潔海綿－可有效清潔 Lexan 面板。',brandStyle=readOrdinaryExactRunInHeadingSpans({source:branded.orig,target:brandTarget,roleProof:brandProof});
 assert.ok(brandStyle,'exact authored branded bullet role');assert.deepEqual(brandStyle.spans.map(q=>brandTarget.slice(q.start,q.end)),['ScrubCLEAN® Sponge 清潔海綿']);
 for(const bad of [brandTarget.replace('ScrubCLEAN®','ScrubCLEAN'),brandTarget.replace('Sponge','Wiper'),brandTarget.replace('－','。'),brandTarget.replace('清潔海綿','')])assert.equal(readOrdinaryExactRunInHeadingSpans({source:branded.orig,target:bad,roleProof:brandProof}),null);
 const {prepareNativeLocalMultilinePreview,ordinaryLocalSourceLineHeightAllowed}=await import('../src/pdf-local-multiline-preview.mjs');
 const flexStage=[];const flexAdmission=await prepareNativeLocalMultilinePreview({unit:flexibleRow,committedTarget:flexTarget,ordinaryVisual:true,sourceRoleOnly:true,source,sourceSession:session,sourceDocument:doc,sourceSection:section,sourceOrdinal:section.units.indexOf(flexibleRow),edition,page,list:a.list,OPS,before:{width:480,height:300},target:{canvas:{width:480,height:300}},viewport:page.getViewport({scale:1}),current:()=>true,createCanvas:()=>assert.fail('ordinary source role never renders'),onStage:stage=>flexStage.push(stage)});assert.ok(flexAdmission?.current(),'genuine unknown mixed source must reach ordinary painter admission');assert.ok(flexStage.includes('local-multiline-flexible-authored-current'));assert.equal(flexAdmission.saveAuthority,false);
 const inspectMixed=async ordinaryVisual=>{const stages=[];let live=true;await prepareNativeLocalMultilinePreview({unit:row,committedTarget:target,ordinaryVisual,source,sourceSession:session,sourceDocument:doc,sourceSection:section,sourceOrdinal:section.units.indexOf(row),edition,page,list:a.list,OPS,before:{width:480,height:300},target:{canvas:{width:480,height:300}},viewport:page.getViewport({scale:1}),current:()=>live,createCanvas:()=>assert.fail('source-only mixed SKU must not render'),onStage:stage=>{stages.push(stage);if(stage==='local-multiline-mixed-sku-current')live=false;}});return stages;};
 assert.ok((await inspectMixed(true)).includes('local-multiline-mixed-sku-current'),'exact ordinary local mixed SKU short source route without new rendering');
 assert.ok(!(await inspectMixed(false)).includes('local-multiline-mixed-sku-current'),'strict native cannot consume ordinary mixed SKU visual role');
 const sourceOnly=async(ordinaryVisual,committedTarget=partialTarget)=>prepareNativeLocalMultilinePreview({unit:partial,committedTarget,ordinaryVisual,sourceRoleOnly:true,source,sourceSession:session,sourceDocument:doc,sourceSection:section,sourceOrdinal:section.units.indexOf(partial),edition,page,list:a.list,OPS,before:{width:480,height:300},target:{canvas:{width:480,height:300}},viewport:page.getViewport({scale:1}),current:()=>true,createCanvas:()=>assert.fail('source-only role proof must never render')});
 const admission=await sourceOnly(true);assert.ok(admission?.current());assert.equal(admission.sourceOnly,true);assert.equal(admission.paintAuthority,false);assert.equal(admission.saveAuthority,false);
 assert.equal(await sourceOnly(false),null);assert.equal(await sourceOnly(true,partialTarget.replace('HT1700-5','HT1700-6')),null);


 const inspectLate=async ordinaryVisual=>{const stages=[],before={width:480,height:300},target={canvas:{width:480,height:300}};let live=true;
 await prepareNativeLocalMultilinePreview({unit:hd,committedTarget:'AMAT CMP（化學機械研磨）',ordinaryVisual,source,sourceSession:session,sourceDocument:doc,sourceSection:section,sourceOrdinal:section.units.indexOf(hd),edition,page,list:a.list,OPS,before,target,viewport:page.getViewport({scale:1}),current:()=>live,createCanvas:()=>assert.fail('source-only regression must not render'),onStage:stage=>{stages.push(stage);if(stage==='local-multiline-source-lines-current')live=false;}});
 return stages;};
 assert.ok((await inspectLate(true)).includes('local-multiline-source-lines-current'),'actual ordinary late owner must reach exact source SHOW binding before any rendering');
 const strictLate=await inspectLate(false);assert.ok(strictLate.includes('local-multiline-source-lines-current'),'strict native now verifies exact long foreign SHOW and heading owner: '+strictLate.join(','));assert.ok(!strictLate.includes('local-multiline-semantic-held'));assert.ok(!strictLate.includes('local-multiline-source-height-held'));assert.equal(ordinaryLocalSourceLineHeightAllowed(hd.boxes[0],scene),true);assert.equal(ordinaryLocalSourceLineHeightAllowed(hd.boxes[0],null),true);assert.equal(ordinaryLocalSourceLineHeightAllowed({...hd.boxes[0],h:1.02},null),true);assert.equal(ordinaryLocalSourceLineHeightAllowed({...hd.boxes[0],h:1.02},scene),true);assert.equal(ordinaryLocalSourceLineHeightAllowed({...hd.boxes[0],h:0},scene),false);assert.equal(ordinaryLocalSourceLineHeightAllowed({...hd.boxes[0],h:1.02},{current:()=>false}),false);
 }finally{await closeAdaptivePreviewSourceSession(session);}});
 await direct.withDocumentShared(async(pdf,lease)=>{
  const page=await pdf.getPage(2),session=createAdaptivePreviewSourceSession({doc,source,page:2,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);
  try{const a=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:2,edition});assert.ok(a?.current());
   const t=captureOrdinaryVisualLogicalSourceTranscript(page,a.list,OPS,a);assert.ok(t);invisibleTrace=t;assert.deepEqual(t.modes.map(m=>m[1]).slice(0,2),[2,3]);assert.equal(t.out.find(r=>r.text==='Nonzero authored mode')?.eligible,false);
   // Actual PDF-authored independent mode-zero owner and genuine foreign
   // stroke/fill mode have different SHOW admission. Former page-global
   // rejection blocked even the clean source; ordinary live source proof
   // now admits the separate exact selected mode-zero owner only.
   const foreign=t.out.find(r=>r.text==='Nonzero authored mode'),selected=t.out.find(r=>r.text==='Clean HT1700 after use.');
   const invisible=t.out.find(r=>r.text==='Invisible foreign bullet');assert.ok(invisible&&!invisible.eligible);assert.equal(ordinaryVisualSelectedModeZeroShowsDisjoint(t,[invisible.i]),false);assert.equal(ordinaryVisualSelectedModeZeroShowsDisjoint(t,[selected.i,invisible.i]),false);assert.ok(selected?.eligible);assert.equal(ordinaryVisualTracePaintModesAllowed(t,false),false);assert.equal(ordinaryVisualTracePaintModesAllowed(t,true),true);
   assert.ok(t.foreignPaint?.length===1);assert.equal(ordinaryVisualSelectedModeZeroShowsDisjoint(t,[selected.i]),true);assert.equal(ordinaryVisualSelectedModeZeroShowsDisjoint(t,[foreign.i]),false);
   assert.equal(ordinaryVisualSelectedModeZeroShowsDisjoint({...t,foreignPaint:[{...t.foreignPaint[0],scope:selected.bounds.slice()}]},[selected.i]),false,'actual foreign paint overlaps selected source scope');
   const selectedRole=await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:2,page,list:a.list,OPS,indices:[selected.i],edition,sourceSession:session,current:()=>true,ordinaryAuthoredInk:true});
   assert.equal(selectedRole?.roles[0].text,selected.text);assert.equal(selectedRole?.paintAuthority,false);assert.equal(selectedRole?.saveAuthority,false);
   assert.equal(await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:2,page,list:a.list,OPS,indices:[foreign.i],edition,sourceSession:session,current:()=>true,ordinaryAuthoredInk:true}),null);
   assert.equal(await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:2,page,list:a.list,OPS,indices:[selected.i,foreign.i],edition,sourceSession:session,current:()=>true,ordinaryAuthoredInk:true}),null);
   assert.equal(await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:2,page,list:a.list,OPS,indices:[invisible.i],edition,sourceSession:session,current:()=>true,ordinaryAuthoredInk:true}),null);
   assert.equal(await readOrdinaryWhiteRenderedShowRoles({source,pageNumber:2,page,list:a.list,OPS,indices:[selected.i,invisible.i],edition,sourceSession:session,current:()=>true,ordinaryAuthoredInk:true}),null);
   assert.equal(ordinaryVisualTracePaintModesAllowed({...t},true),false,'clone cannot authenticate invisible source');
   for(const mode of [3,4,5,6,7,8,-1])assert.equal(ordinaryVisualTracePaintModesAllowed({...t,modes:[[foreign.i,mode]]},true),false);

   // The retained ordinary batch must reuse this exact privately leased
   // parser, rather than re-reading a strict style-only transcript. The
   // prepared selected scope remains empty so no physical render can occur.
   assert.ok(selected.style?.ink===' #000000'.trim(),'authenticated source trace retains the actual selected authored style');
   const viewport=page.getViewport({scale:1}),before={width:viewport.width,height:viewport.height},host={canvas:{width:before.width,height:before.height}},section=doc.sections[1];
   const common={doc,section,page,raw:a.raw,list:a.list,OPS,byUnit:new Map(),terms:new Map(),selectedOrdinals:[],viewport,before,host,createCanvas:()=>assert.fail('empty source-only fixture must not render'),blocked:()=>true,current:()=>true};
   const strict=[],leased=[],stale=[];
   await prepareOrdinaryExactRecoveredVisual({...common,onStage:x=>strict.push(x)});
   assert.ok(strict.includes('retained-physical-source-transcript-held'),'strict nonzero/invisible mode source path refuses');
   await prepareOrdinaryExactRecoveredVisual({...common,sourceSession:session,source,onStage:x=>leased.push(x)});
   assert.ok(leased.includes('retained-physical-no-source-owners-held'),'exact leased source reaches selected owner gate without altering foreign paint');
   assert.equal(leased.includes('retained-physical-source-transcript-held'),false);
   await prepareOrdinaryExactRecoveredVisual({...common,sourceSession:{...session},source,onStage:x=>stale.push(x)});
   assert.ok(stale.includes('source-scene'));assert.equal(stale.includes('retained-physical-no-source-owners-held'),false);
   assert.equal(captureOrdinaryVisualLogicalSourceTranscript(page,a.list,OPS,{...a}),null,'caller clone never admits ordinary source');
  }finally{await closeAdaptivePreviewSourceSession(session);}
 });
 await direct.withDocumentShared(async(pdf,lease)=>{
  const page=await pdf.getPage(3),session=createAdaptivePreviewSourceSession({doc,source,page:3,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(session);
  try{const a=await acquireAdaptivePreviewSourcePage(session,{doc,source,page:3,edition});assert.ok(a?.current());assert.equal(a.ordinarySceneOnly,true,'large actual single SHOW uses complete ordinary source custody without native authority');
   const trace=captureOrdinaryVisualLogicalSourceTranscript(page,a.list,OPS,a),picked=trace.out.filter(row=>row.eligible&&row.text.trim()),sourceText=picked.map(r=>r.text).join('');
   assert.ok(sourceText.length>3000&&longTarget.length>3000);assert.equal(sourceText,longPrefix+longSKU);
   const roles=await readOrdinaryWhiteRenderedShowRoles({source,edition,pageNumber:3,page,list:a.list,OPS,indices:picked.map(r=>r.i),sourceSession:session,current:()=>true,ordinaryAuthoredInk:true});assert.ok(roles?.current());
   const plan=readOrdinaryExactSkuInkSpans({source:sourceText,target:longTarget,roleProof:roles});
   assert.ok(plan?.current(),'long authenticated native source/target and exact SKU must not fail by character count');assert.deepEqual(plan.spans.map(r=>[longTarget.slice(r.start,r.end),r.ink]),[[longSKU,'#0070c0']]);
   assert.equal(readOrdinaryExactSkuInkSpans({source:sourceText,target:longTarget.replace(longSKU,longSKU+'8'),roleProof:roles}),null);
   assert.equal(readOrdinaryExactSkuInkSpans({source:sourceText+' foreign',target:longTarget,roleProof:roles}),null);
   assert.equal(readOrdinaryExactSkuInkSpans({source:sourceText,target:longTarget,roleProof:{...roles}}),null);
   const glyph=a.list.argsArray[picked[0].i][0].find(g=>g&&typeof g==='object'&&typeof g.unicode==='string'),beforeGlyph=glyph.unicode;assert.ok(glyph);glyph.unicode='X';assert.equal(a.terminal(),false,'mutated actual large operator must revoke exact source');glyph.unicode=beforeGlyph;assert.equal(a.terminal(),false,'restored mutation cannot create new authority');
  }finally{await closeAdaptivePreviewSourceSession(session);}
 });
}finally{await direct.close();}
 assert.equal(ordinaryVisualTracePaintModesAllowed(invisibleTrace,true),false,'closed source lease cannot admit old invisible mode');
});

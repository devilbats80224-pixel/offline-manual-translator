import {createHash} from 'node:crypto';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {readNativeRunInCelsiusPhysicalGroup,nativeRunInCelsiusSourceGroups} from '../src/native-run-in-celsius-source.mjs';
import {captureAdaptiveRecoveredCompleteRawPlan,prepareAdaptiveRecoveredCompleteGroupSourceOmission,reviewedSingletonSelectedRawSHAs,nativeOmissionExactAdvanceRetry,nativeOmissionReadbackDifference} from '../src/pdf-native-scoped-omission.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {captureBoundedNativeLogicalOmissionTranscript,reviewedCompleteRawSlotChunks} from '../src/pdf-native-scoped-omission.mjs';
import {quotedShowOps,tokenize} from '../src/pdf-native-row-span-pilot.mjs';
import {matchRecoveredPhysicalLineShows as match} from '../src/native-recovered-line-matching.mjs';
test('real PDF.js 23 nonblank source SHOWs across 25 transcript positions use exact existing 332-slot closure without rendering',async()=>{
 const {PDFDocument,PDFName}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {readFile}=await import('node:fs/promises'),{fileURLToPath}=await import('node:url'),N=PDFName.of;
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);
 assert.ok(record&&units&&metrics);const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2),g=x?u(range+k*2+x+2*(code-u(start+k*2))):code;return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([800,400]),ctx=d.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 p.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));


 const text=Array.from({length:23},(_,i)=>i===22?'ABCD':i.toString(36).padStart(2,'0').toUpperCase()+'X'),ops=text.map(t=>'('+t+') Tj');
 ops.splice(7,0,'( ) Tj');ops.splice(16,0,'( ) Tj');
 const long=Array.from({length:31},(_,i)=>'('+String.fromCharCode(65+i%26)+'X) Tj');
 const foreign=Array.from({length:276},(_,i)=>'BT /F1 8 Tf '+(20+(i%20)*12)+' '+(300-Math.floor(i/20)*12)+' Td (Z) Tj ET');
 const content=['BT /F1 12 Tf 20 350 Td',...ops,'ET','BT /F1 12 Tf 20 325 Td',...long,'ET',...foreign].join('\n');
 p.node.set(N('Contents'),ctx.register(ctx.flateStream(content)));
 const slots=quotedShowOps(tokenize(content)),chunks=reviewedCompleteRawSlotChunks(slots,content.length,slots.length);
 assert.equal(slots.length,332);assert.deepEqual(chunks.map(c=>c.length),[192,140]);
 const bytes=new Uint8Array(await d.save({useObjectStreams:false}));
 const task=getDocument({data:bytes,disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:VerbosityLevel.ERRORS});
 try{
  const pg=await (await task.promise).getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS);assert.ok(trace);
  assert.equal(trace.out.length,332);
  const selected=raw.items.filter(r=>typeof r.str==='string'&&r.str.trim()&&r.transform[5]===350),source=selected.map(r=>r.str).join(''),scope=[Math.min(...selected.map(r=>r.transform[4])),Math.min(...selected.map(r=>r.transform[5]-r.height*.22)),Math.max(...selected.map(r=>r.transform[4]+r.width)),Math.max(...selected.map(r=>r.transform[5]+r.height*.88))];
  const normal=x=>x.normalize('NFC').replace(/\s/gu,'');assert.equal(normal(source),text.join(''));assert.equal(normal(source).length,70);
  const matches=match(trace.out,scope,source);assert.equal(matches.length,1);assert.equal(matches[0].length,23);assert.equal(matches[0].at(-1)-matches[0][0]+1,25);
  assert.notEqual(normal(trace.out.slice(matches[0][0],matches[0][0]+24).map(r=>r.text).join('')),normal(source));
  assert.equal(matches[0].some(i=>!normal(trace.out[i].text)),false);
  const longItems=raw.items.filter(r=>typeof r.str==='string'&&r.str.trim()&&r.transform[5]===325),longSource=longItems.map(r=>r.str).join(''),longScope=[Math.min(...longItems.map(r=>r.transform[4])),Math.min(...longItems.map(r=>r.transform[5]-r.height*.22)),Math.max(...longItems.map(r=>r.transform[4]+r.width)),Math.max(...longItems.map(r=>r.transform[5]+r.height*.88))];
  const longMatches=match(trace.out,longScope,longSource);assert.equal(longMatches.length,1);assert.equal(longMatches[0].length,31);
  const altered=trace.out.map((r,i)=>i===matches[0].at(-1)?{...r,eligible:false}:r);assert.equal(match(altered,scope,source).length,0);
 }finally{await task.destroy();}
});

test('actual recovered complete raw 332-slot numeric omission retains disjoint authored image/resource and exact separate current source members',async()=>{
 const {PDFDocument,PDFName}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {readFile}=await import('node:fs/promises'),{fileURLToPath}=await import('node:url'),N=PDFName.of;
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);
 assert.ok(record&&units&&metrics);const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2),g=x?u(range+k*2+x+2*(code-u(start+k*2))):code;return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([800,400]),ctx=d.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 p.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));



 const headingFont=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 const im=ctx.register(ctx.flateStream(new Uint8Array([120,90,40]),{Type:'XObject',Subtype:'Image',Width:1,Height:1,ColorSpace:'DeviceRGB',BitsPerComponent:8}));
 p.node.set(N('Resources'),ctx.obj({Font:{F1:font,F2:headingFont},XObject:{Im:im}}));
 const items=[],shows=[],w=(text,size)=>Array.from(text,c=>widths[c.charCodeAt(0)-32]*size/1000).reduce((a,b)=>a+b,0);let x=20,y=320;
 const run=(str,{different=false,height=12,size=height||12,eol=false,rise=0}={})=>{
  const width=w(str,size),alias=different?'F2':'F1',yy=y+rise;
  items.push({str,dir:'ltr',fontName:different?'heading':'body',transform:[size,0,0,size,x,yy],width,height,hasEOL:eol});
  shows.push('BT /'+alias+' '+size+' Tf 1 0 0 1 '+x+' '+yy+' Tm ('+str+') Tj ET');x+=width;
 };
 run('Purpose:',{different:true});run(' ',{different:true,height:0});
 run('Use the soft cleaning pad ');run('to carefully remove-',{eol:true});
 x=20;y-=14;run('deposited material from the chamber ');run('lid and chamber walls.');run(' ',{height:0});
 run('Because the chamber is cleaned at 72.5');run('o',{height:8,size:8,rise:5.5});run('C,',{eol:true});
 x=20;y-=14;run('then immediately wipe the treated area ');run('with a clean pad.',{eol:true});
 x=20;y-=14;run('Unrelated printed heading.',{different:true,eol:true});
 const rawModel={items},view={rotation:0,width:800,height:400,viewBox:[0,0,800,400],transform:[1,0,0,-1,0,400]};
 const synthetic=await extractNativePdfPageText({pg:{rotate:0},raw:rawModel,view,p:1,OPS:{}}),section=synthetic.section,group=nativeRunInCelsiusSourceGroups(section)[0];
 assert.ok(group,'genuine private recovered source role in exact authored synthetic source projection');
 const physical=readNativeRunInCelsiusPhysicalGroup(section,group.memberOrdinals[0]);assert.ok(physical);assert.equal(physical.members.length,2);
 const targets=physical.rows.map(r=>({original:r.text,scope:r.scope.slice()}));physical.members.forEach((n,i)=>section.units[n].put(i?'立即擦拭清潔區域。':'清潔腔室壁。'));
 const foreign=Array.from({length:332-shows.length},(_,i)=>'BT /F1 8 Tf '+(20+(i%20)*12)+' '+(240-Math.floor(i/20)*12)+' Td (Z) Tj ET');
 const content=[...shows,...foreign,'q 10 0 0 10 650 40 cm /Im Do Q'].join('\n');
 p.node.set(N('Contents'),ctx.register(ctx.flateStream(content)));
 const bytes=new Uint8Array(await d.save({useObjectStreams:false})),sourceSha=createHash('sha256').update(bytes).digest('hex'),doc={fileDigest:sourceSha,sections:[section]};
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:VerbosityLevel.ERRORS,...extra});
 const current=()=>true,task=open(bytes);
 try{
  const pg=await (await task.promise).getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),annotations=await pg.getAnnotations({intent:'any'}),trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS);
  assert.ok(trace);assert.equal(trace.out.length,332);
  const selected=targets.map(t=>{const m=match(trace.out,t.scope,t.original);assert.equal(m.length,1);return m[0].map(i=>trace.out[i].i);});
  const hashes=reviewedSingletonSelectedRawSHAs(list,OPS,selected);assert.ok(hashes);
  const plan=captureAdaptiveRecoveredCompleteRawPlan({doc,section,physical,source:bytes,sourceSha,page:pg,raw,list,OPS,annotations,sourceShowGroups:selected,sourceShowHashes:hashes,current});
  assert.ok(plan,'exact private source plan and real disjoint raster');
  const held=await prepareAdaptiveRecoveredCompleteGroupSourceOmission({plan:{},source:bytes,sourceSha,pageNumber:1,displayRotation:0,targets,current,open,OPS,marks:[]});assert.equal(held,null);
  let phase='';const omission=await prepareAdaptiveRecoveredCompleteGroupSourceOmission({plan,source:bytes,sourceSha,pageNumber:1,displayRotation:0,targets,current,open,OPS,marks:[],onStage:s=>{phase=s;}});
  assert.ok(omission,'actual complete decorated numeric source omission: '+phase);assert.equal(omission.binding.reviewedCompleteGroup,true);assert.equal(omission.binding.rawSlotCount,332);assert.deepEqual(omission.binding.rawSlotChunkCounts,[192,140]);assert.ok(omission.binding.adaptiveDecorationResourceClosure);assert.equal(omission.binding.paintAuthority,false);
  assert.deepEqual(omission.binding.selectedOperatorGroups,selected);assert.deepEqual(omission.binding.selectedRawSHAs,hashes);
  const next=open(omission.bytes);try{const q=await (await next.promise).getPage(1),out=await q.getTextContent();assert.ok(out.items.some(r=>r.str?.includes('Purpose:')));assert.equal(out.items.some(r=>r.str?.includes('72.5')),false);}finally{await next.destroy();}
 }finally{await task.destroy();}
});

test('actual recovered numeric omission restores exact foreign position after fractional decimal serialization, not tolerance',async()=>{
 const {PDFDocument,PDFName}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {readFile}=await import('node:fs/promises'),{fileURLToPath}=await import('node:url'),N=PDFName.of;
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);
 assert.ok(record&&units&&metrics);const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2),g=x?u(range+k*2+x+2*(code-u(start+k*2))):code;return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([800,400]),ctx=d.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 p.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));



 const headingFont=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 const im=ctx.register(ctx.flateStream(new Uint8Array([120,90,40]),{Type:'XObject',Subtype:'Image',Width:1,Height:1,ColorSpace:'DeviceRGB',BitsPerComponent:8}));
 p.node.set(N('Resources'),ctx.obj({Font:{F1:font,F2:headingFont},XObject:{Im:im}}));
 const items=[],shows=[],w=(text,size)=>Array.from(text,c=>widths[c.charCodeAt(0)-32]*size/1000).reduce((a,b)=>a+b,0);let x=20,y=320;
 const run=(str,{different=false,height=12,size=height||12,eol=false,rise=0}={})=>{
  const width=w(str,size),alias=different?'F2':'F1',yy=y+rise;
  items.push({str,dir:'ltr',fontName:different?'heading':'body',transform:[size,0,0,size,x,yy],width,height,hasEOL:eol});
  shows.push('BT /'+alias+' '+size+' Tf 1 0 0 1 '+x+' '+yy+' Tm ('+str+') Tj ET');x+=width;
 };
 run('Purpose:',{different:true});run(' ',{different:true,height:0});
 run('Use the soft cleaning pad ');run('to carefully remove-',{eol:true});
 x=20;y-=14;run('deposited material from the chamber ');run('lid and chamber walls.');run(' ',{height:0});
 run('Because the chamber is cleaned at 72.5');run('o',{height:8,size:8,rise:5.5});run('C,',{eol:true});
 x=20;y-=14;run('then immediately wipe the treated area ');run('with a clean pad.',{eol:true});
 x=20;y-=14;run('Unrelated printed heading.',{different:true,eol:true});
 const rawModel={items},view={rotation:0,width:800,height:400,viewBox:[0,0,800,400],transform:[1,0,0,-1,0,400]};
 const synthetic=await extractNativePdfPageText({pg:{rotate:0},raw:rawModel,view,p:1,OPS:{}}),section=synthetic.section,group=nativeRunInCelsiusSourceGroups(section)[0];
 assert.ok(group,'genuine private recovered source role in exact authored synthetic source projection');
 const physical=readNativeRunInCelsiusPhysicalGroup(section,group.memberOrdinals[0]);assert.ok(physical);assert.equal(physical.members.length,2);
 const targets=physical.rows.map(r=>({original:r.text,scope:r.scope.slice()}));physical.members.forEach((n,i)=>section.units[n].put(i?'立即擦拭清潔區域。':'清潔腔室壁。'));
 // The selected second show advances a genuine retained following glyph
 // in the same text state. Fractional character spacing makes the old
 // nine-place serialization move its actual rendered transcript bounds.
 const index=shows.findIndex(s=>s.includes('to carefully remove-'));
 assert.ok(index>=0);shows[index]=shows[index].replace(' Tm (',' Tm 0.000000123456789 Tc (').replace(' Tj ET',' Tj 0 Tc (Z) Tj ET');
 const foreign=Array.from({length:331-shows.length},(_,i)=>'BT /F1 8 Tf '+(20+(i%20)*12)+' '+(240-Math.floor(i/20)*12)+' Td (Z) Tj ET');
 const content=[...shows,...foreign,'q 10 0 0 10 650 40 cm /Im Do Q'].join('\n');
 p.node.set(N('Contents'),ctx.register(ctx.flateStream(content)));
 const bytes=new Uint8Array(await d.save({useObjectStreams:false})),sourceSha=createHash('sha256').update(bytes).digest('hex'),doc={fileDigest:sourceSha,sections:[section]};
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:VerbosityLevel.ERRORS,...extra});
 const current=()=>true,task=open(bytes);
 try{
  const pg=await (await task.promise).getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),annotations=await pg.getAnnotations({intent:'any'}),trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS);
  assert.ok(trace);assert.equal(trace.out.length,332);
  const selected=targets.map(t=>{const m=match(trace.out,t.scope,t.original);assert.equal(m.length,1);return m[0].map(i=>trace.out[i].i);});
  const hashes=reviewedSingletonSelectedRawSHAs(list,OPS,selected);assert.ok(hashes);
  const plan=captureAdaptiveRecoveredCompleteRawPlan({doc,section,physical,source:bytes,sourceSha,page:pg,raw,list,OPS,annotations,sourceShowGroups:selected,sourceShowHashes:hashes,current});
  assert.ok(plan,'exact private source plan and real disjoint raster');
  const held=await prepareAdaptiveRecoveredCompleteGroupSourceOmission({plan:{},source:bytes,sourceSha,pageNumber:1,displayRotation:0,targets,current,open,OPS,marks:[]});assert.equal(held,null);
  let phase='',phases=[];const omission=await prepareAdaptiveRecoveredCompleteGroupSourceOmission({plan,source:bytes,sourceSha,pageNumber:1,displayRotation:0,targets,current,open,OPS,marks:[],onStage:s=>{phase=s;phases.push(s);}});
  assert.ok(omission,'actual exact fractional advance: '+phase);assert.ok(phases.includes('numeric-omission-exact-advance'));assert.equal(omission.binding.exactAdvance,true);assert.equal(omission.binding.reviewedCompleteGroup,true);assert.equal(omission.binding.rawSlotCount,332);assert.deepEqual(omission.binding.rawSlotChunkCounts,[192,140]);assert.ok(omission.binding.adaptiveDecorationResourceClosure);assert.equal(omission.binding.paintAuthority,false);
  assert.deepEqual(omission.binding.selectedOperatorGroups,selected);assert.deepEqual(omission.binding.selectedRawSHAs,hashes);
  const next=open(omission.bytes);try{const q=await (await next.promise).getPage(1),out=await q.getTextContent();assert.ok(out.items.some(r=>r.str?.includes('Purpose:')));assert.equal(out.items.some(r=>r.str?.includes('72.5')),false);}finally{await next.destroy();}
 }finally{await task.destroy();}
});

test('exact native decimal retry never admits changed nonselected owner or real final position',()=>{
 const expected=[{text:'protected',eligible:true,units:316,bounds:[1,2,3,4],style:{ink:'#000000',font:'actual',bold:false,italic:false}}],actual=[{...expected[0],bounds:[1.000000000004,2,3.000000000004,4]}],values=[-123.45678912345678],fixed=values.map(v=>v.toFixed(9));
 const exact=nativeOmissionExactAdvanceRetry({actual,expected,values,fixed});assert.equal(exact.length,1);assert.equal(Number(exact[0]),values[0]);assert.equal(exact[0],String(values[0]));
 for(const changed of [{text:'foreign'}, {eligible:false},{units:317},{style:{...expected[0].style,ink:'#ff0000'}}])assert.equal(nativeOmissionExactAdvanceRetry({actual:[{...actual[0],...changed}],expected,values,fixed}),null);
 const before={pages:1,view:[0,0,10,10],rotation:0},after={...before,items:[['protected']],out:[{i:8,...expected[0],bounds:[2,2,4,4]}]};
 const drift=nativeOmissionReadbackDifference(before,after,'protected',expected);assert.equal(drift.field,'run-bounds');assert.deepEqual(drift.expected,[1,2,3,4]);assert.deepEqual(drift.actual,[2,2,4,4]);assert.equal(nativeOmissionReadbackDifference(before,{...after,out:[{i:8,...expected[0]}]},'protected',expected),null);
});

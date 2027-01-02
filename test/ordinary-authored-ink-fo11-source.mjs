import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,currentOrdinaryVisualOperatorScene} from '../src/adaptive-preview-source-session.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript} from '../src/pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows,matchOwnedShiftedNativeLineShows} from '../src/native-recovered-line-matching.mjs';
import {resolveLocalNativeLineMembership} from '../src/pdf-local-multiline-preview.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import * as ink from '../src/native-adaptive-authored-font.mjs';
const [path]=process.argv.slice(2),source=new Uint8Array(await readFile(path)),edition=createHash('sha256').update(source).digest('hex');
assert.equal(edition,'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39');
const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
const counts={opens:0,raw:0,ops:0,paint:0,closes:0},seen=new WeakSet();
const open=(data,extra={})=>{counts.opens++;const t=getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});return {promise:t.promise.then(p=>{const get=p.getPage.bind(p);p.getPage=async n=>{const q=await get(n);if(!seen.has(q)){seen.add(q);for(const [method,key] of [['getTextContent','raw'],['getOperatorList','ops'],['render','paint']]){const f=q[method].bind(q);q[method]=(...a)=>{counts[key]++;return f(...a);};}}return q;};return p;}),destroy:async()=>{counts.closes++;await t.destroy();}}};
const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc,initialPdf;
try{
 await direct.withDocument(async(pdf,lease)=>{initialPdf=pdf;assert.equal(pdf.numPages,1);const sections=[{p:1}];doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(a?.retained);sections[0]=a.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});
 await direct.withDocumentShared(async(pdf,lease)=>{assert.equal(pdf,initialPdf);const page=await pdf.getPage(1),token=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(token);
  try{const a=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:1,edition});assert.ok(a?.current());assert.equal(currentOrdinaryVisualOperatorScene(a,{page,list:a.list}),a);const trace=captureOrdinaryVisualLogicalSourceTranscript(page,a.list,OPS,a);assert.ok(trace);
   const b={source,pageNumber:1,page,list:a.list,OPS,edition,sourceSession:token,current:()=>true};
   for(const [ordinal,indices,expected] of [[0,[32,35,38,41],'APPLICATION NOTES'],[1,[54,60,66,71,74],'AMAT P5000 CVD CHAMBER']]){
    assert.equal(doc.sections[0].units[ordinal].orig,expected);assert.equal(await ink.readOrdinaryWhiteRenderedShowRoles({...b,indices}),null,'strict ordinary black default remains closed');
    const p=await ink.readOrdinaryWhiteRenderedShowRoles({...b,indices,ordinaryAuthoredInk:true});
    assert.ok(p?.current(),'actual authored ordinary color title '+ordinal);assert.equal(p.paintAuthority,false);assert.equal(p.saveAuthority,false);assert.ok(p.roles.every(r=>r.ink==='#0070c0'&&r.bold&&!r.italic));assert.equal(ink.readOrdinaryExactSkuInkSpans({source:expected,target:'中文標題',roleProof:p}),null);
   }
   const indices=[1220,1230,1237],src=doc.sections[0].units[29].orig,target='HT1700 及 HT1701';
   assert.equal(src,'HT1700 and HT1701');const roleProof=await ink.readOrdinaryWhiteRenderedShowRoles({...b,indices,ordinaryAuthoredInk:true});assert.ok(roleProof?.current());
   assert.deepEqual(roleProof.roles.map(r=>[r.text.trim(),r.ink,r.bold,r.italic]),[['HT1700','#0070c0',false,false],['and','#000000',false,false],['HT1701','#0070c0',false,false]]);
   const proof=ink.readOrdinaryExactSkuInkSpans({source:src,target,roleProof});
   assert.ok(proof);assert.deepEqual(proof.spans.map(r=>[target.slice(r.start,r.end),r.ink]),[['HT1700','#0070c0'],['HT1701','#0070c0']]);
   for(const t of ['HT1701 及 HT1700','HT1700 及 HT1700','HT1700X 及 HT1701','HT1700 及 HT1701 及 HT1702'])assert.equal(ink.readOrdinaryExactSkuInkSpans({source:src,target:t,roleProof}),null);
   assert.equal(ink.readOrdinaryExactSkuInkSpans({source:'HT1700 and HT1702',target,roleProof}),null);assert.equal(ink.readOrdinaryExactSkuInkSpans({source:src,target,roleProof:{...roleProof}}),null);
   // True authenticated partial SKU show cannot claim the whole original product identifier.
   const partial=await ink.readOrdinaryWhiteRenderedShowRoles({...b,indices:[1220,1230],ordinaryAuthoredInk:true});assert.ok(partial?.current());assert.equal(ink.readOrdinaryExactSkuInkSpans({source:src,target,roleProof:partial}),null);
   assert.equal(await ink.readOrdinaryWhiteRenderedShowRoles({...b,indices,ordinaryAuthoredInk:true,current:()=>false}),null);
   assert.equal(await ink.readOrdinaryWhiteRenderedShowRoles({...b,indices,edition:'0'.repeat(64),ordinaryAuthoredInk:true}),null);
   // Other actual product shows have a blue prefix and black '-10'
   // suffix. Preserve precisely the authored prefix, without recoloring
   // or changing the printed suffix.
   const split=await ink.readOrdinaryWhiteRenderedShowRoles({...b,indices:[555,560,593,598],ordinaryAuthoredInk:true});assert.ok(split?.current());
   const splitSource=split.roles.map(r=>r.text).join('').replace(/\s+/gu,' ').trim();
   assert.match(splitSource,/HT4536D-10 HT4540S-10/u);
   const splitTarget=splitSource+' 中文',splitProof=ink.readOrdinaryExactSkuInkSpans({source:splitSource,target:splitTarget,roleProof:split});
   assert.ok(splitProof?.current());assert.equal(splitProof.baseStyle.ink,'#000000');
   assert.deepEqual(splitProof.spans.map(r=>[splitTarget.slice(r.start,r.end),r.ink]),[['HT4536D','#0070c0'],['HT4540S','#0070c0']]);
   for(const target of [splitTarget.replace('HT4536D-10','HT4536D-11'),splitTarget.replace('HT4536D-10 HT4540S-10','HT4540S-10 HT4536D-10'),splitTarget.replace('HT4536D-10','HT4536D')])assert.equal(ink.readOrdinaryExactSkuInkSpans({source:splitSource,target,roleProof:split}),null);
   // Exact source owner spans three physical rows with PDF SHOW word gaps
   // represented geometrically rather than literal ASCII spaces.
   const longSource=doc.sections[0].units[12].orig,longIndices=[848,851,854,857,860,863,870,872,879,884,892,897,904,909,916,919,924,926,933,938,940,947,952,957,960,963,966,975,978,981,987,990,993,998,1001,1005,1008,1011,1014,1017,1020,1023,1026];
   const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')).find(r=>r.rawSHA===edition);
   assert.equal(pack.body[0].lines[12],longSource);const longTarget=pack.body[0].result[12];
   const longRole=await ink.readOrdinaryWhiteRenderedShowRoles({...b,indices:longIndices,ordinaryAuthoredInk:true});assert.ok(longRole?.current());
   const longProof=ink.readOrdinaryExactSkuInkSpans({source:longSource,target:longTarget,roleProof:longRole});assert.ok(longProof,'actual full row with geometrically omitted spaces');
   assert.deepEqual(longProof.spans.map(r=>[longTarget.slice(r.start,r.end),r.ink]),[['HT5790S','#0070c0'],['HT4790','#0070c0'],['HT1701','#0070c0'],['HT1700','#0070c0']]);
   assert.equal(ink.readOrdinaryExactSkuInkSpans({source:longSource,target:longTarget.replace('HT5790S','HT5790'),roleProof:longRole}),null);
   assert.equal(ink.readOrdinaryExactSkuInkSpans({source:longSource,target:longTarget.replace('HT1701 和 HT1700','HT1700 和 HT1701'),roleProof:longRole}),null);
   const shortRole=await ink.readOrdinaryWhiteRenderedShowRoles({...b,indices:longIndices.filter(i=>i!==872),ordinaryAuthoredInk:true});assert.ok(shortRole?.current());
   assert.equal(ink.readOrdinaryExactSkuInkSpans({source:longSource,target:longTarget,roleProof:shortRole}),null);
   // Exact actual raw owner resolves eight independently raised glyph lines,
   // never the same words at another physical source location.
   const shiftedCases=[[11,0,[809,814,819,824,828,831,833,838,841,844]],[12,0,[848,851,854,857,860,863,870,872,879,884,892,897,904,909]],[12,1,[916,919,924,926,933,938,940,947,952,957,960,963,966,975,978,981]],[16,0,[1072,1076,1079]],[19,0,[1106,1110,1113]],[22,0,[1137,1140,1143]],[27,0,[1202,1205,1209]],[30,0,[1243,1246,1249]]],raw=a.raw.items,shiftedRows=[];
   for(const [ordinal,line,expected] of shiftedCases){
    const section=doc.sections[0],unit=section.units[ordinal],member=resolveLocalNativeLineMembership({doc,section,ordinal,unit,raw:a.raw});assert.ok(member?.current());
    const box=unit.boxes[line],q=[box.x,box.y-box.h*.22,box.x+box.w,box.y+box.h*.88],indices=member.lines[line];let refusal;
    assert.deepEqual(matchBoundedNativeLineShows(trace.out,q,box.text,{microIdentity:true,onRefusal:(code,detail)=>refusal=[code,detail]}),[]);assert.deepEqual(refusal,['m7','n10']);
    const shifted=matchOwnedShiftedNativeLineShows(trace.out,q,box,raw,indices);assert.ok(shifted);
    assert.deepEqual(shifted.matches[0].map(i=>trace.out[i].i),expected);
    assert.equal(matchOwnedShiftedNativeLineShows(trace.out,q,box,raw,indices.slice(1)),null);
    const other=raw.findIndex((r,i)=>r.str?.trim()&&!indices.includes(i));assert.equal(matchOwnedShiftedNativeLineShows(trace.out,q,box,raw,[...indices,other].sort((a,b)=>a-b)),null);
    assert.equal(matchOwnedShiftedNativeLineShows(trace.out,q,{...box,text:box.text+'X'},raw,indices),null);
    const altered=raw.slice();altered[indices[0]]={...raw[indices[0]],str:raw[indices[0]].str+'X'};assert.equal(matchOwnedShiftedNativeLineShows(trace.out,q,box,altered,indices),null);
    shiftedRows.push({ordinal,box,q,indices});
   }
   const left=shiftedRows.find(r=>r.ordinal===16),right=shiftedRows.find(r=>r.ordinal===19);assert.equal(left.box.text,right.box.text);
   assert.equal(matchOwnedShiftedNativeLineShows(trace.out,left.q,left.box,raw,right.indices),null);
   assert.equal(matchOwnedShiftedNativeLineShows(trace.out,right.q,right.box,raw,left.indices),null);
   // A real current source lease without the private ordinary scene is
   // never promoted by the opt-in flag. Same retained raw/OPS, no reopen.
   const strictToken=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page});
   assert.ok(strictToken);
   try{const strict=await acquireAdaptivePreviewSourcePage(strictToken,{doc,source,page:1,edition});assert.ok(strict?.current());assert.equal(currentOrdinaryVisualOperatorScene(strict,{page,list:strict.list}),null);
    assert.equal(await ink.readOrdinaryWhiteRenderedShowRoles({...b,sourceSession:strictToken,list:strict.list,indices:[32,35,38,41],ordinaryAuthoredInk:true}),null);
   }finally{await closeAdaptivePreviewSourceSession(strictToken);}

   assert.equal(doc.sections[0].units[9].boxes[0].noOverlay,true);assert.equal(doc.sections[0].units[10].boxes[0].noOverlay,true);
   console.log(JSON.stringify({edition,uniformTitleOwners:2,exactSkuOwners:[29,12],shiftedLines:8,negativeShifted:34,skuSpans:proof.spans,protectedRecoveredOwners:[9,10],noPaintAuthority:true,counts}));
  }finally{assert.equal(await closeAdaptivePreviewSourceSession(token),true);}
 });
 assert.deepEqual(counts,{opens:1,raw:1,ops:1,paint:0,closes:0});
}finally{await direct.close()}assert.equal(counts.closes,1);

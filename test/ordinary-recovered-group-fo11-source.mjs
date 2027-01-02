import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession,currentOrdinaryVisualOperatorScene} from '../src/adaptive-preview-source-session.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript} from '../src/pdf-native-scoped-omission.mjs';
import * as ink from '../src/native-adaptive-authored-font.mjs';
const [path]=process.argv.slice(2),source=new Uint8Array(await readFile(path)),edition=createHash('sha256').update(source).digest('hex');
assert.equal(edition,'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39');
const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
const counts={opens:0,raw:0,ops:0,paint:0,closes:0},seen=new WeakSet();
const open=(data,extra={})=>{counts.opens++;const t=getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});return {promise:t.promise.then(p=>{const get=p.getPage.bind(p);p.getPage=async n=>{const q=await get(n);if(!seen.has(q)){seen.add(q);for(const [method,key] of [['getTextContent','raw'],['getOperatorList','ops'],['render','paint']]){const f=q[method].bind(q);q[method]=(...a)=>{counts[key]++;return f(...a);};}}return q;};return p;}),destroy:async()=>{counts.closes++;await t.destroy();}}};
const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});let doc,initialPdf;
try{
 await direct.withDocument(async(pdf,lease)=>{initialPdf=pdf;assert.equal(pdf.numPages,1);const sections=[{p:1}];doc={fileDigest:edition,sections};const a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(a?.retained);sections[0]=a.extracted.section;});
 await direct.withDocumentShared(async(pdf,lease)=>{assert.equal(pdf,initialPdf);const page=await pdf.getPage(1),token=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(token);
  try{const a=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:1,edition});assert.ok(a?.current());assert.equal(currentOrdinaryVisualOperatorScene(a,{page,list:a.list}),a);const trace=captureOrdinaryVisualLogicalSourceTranscript(page,a.list,OPS,a);assert.ok(trace);
   const {matchOwnedShiftedNativeLineShows}=await import('../src/native-recovered-line-matching.mjs');
   const shapes=[];
   for(const ordinal of [16,19,22,27,30]){const unit=doc.sections[0].units[ordinal],b=unit.boxes[0],indices=a.proofRows[ordinal].indices;
    assert.equal(unit.boxes.length,1);const q=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],shifted=matchOwnedShiftedNativeLineShows(trace.out,q,b,a.raw.items,indices);assert.ok(shifted);
    const g=shifted.matches[0].map(i=>trace.out[i].bounds),extent=[Math.min(...g.map(q=>q[0])),Math.min(...g.map(q=>q[1])),Math.max(...g.map(q=>q[2])),Math.max(...g.map(q=>q[3]))];shapes.push({ordinal,q,shifted:shifted.scope,extent});}
   console.log(JSON.stringify({shapes}));
   const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')).find(p=>p.rawSHA===edition).body[0];
   const section=doc.sections[0],ord=9;
   for(const n of [9,10]){assert.equal(section.units[n].orig,pack.lines[n]);assert.equal(pack.unresolved[n],false);section.units[n].put(pack.result[n]);}
   const {prepareOrdinaryRecoveredGroupSource,readOrdinaryRecoveredGroupSource}=await import('../src/ordinary-recovered-group-source.mjs');
   const args={doc,section,ordinal:ord,source,edition,sourceSession:token,OPS,current:()=>true};
   const proof=await prepareOrdinaryRecoveredGroupSource(args);
   assert.ok(proof?.current(),'actual recovered group source');
   assert.deepEqual(proof.members,[9,10]);assert.equal(proof.rows.length,5);assert.equal(proof.selectedShows.length,76);
   assert.deepEqual(proof.selectedRawIndices,[32,33,35,36,37,39,40,42,43,44,45,46,47,49]);
   assert.match(proof.target,/65°C/u);for(const sku of ['HT4536D-10','HT4540S-10','HT4790'])assert.ok(proof.target.includes(sku));
   assert.deepEqual(proof.stylePlan.styles.map(r=>[proof.target.slice(r.start,r.end),r.ink]),[['HT4790','#0070c0']]);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
   assert.equal(readOrdinaryRecoveredGroupSource(proof.token),proof);
   assert.equal(readOrdinaryRecoveredGroupSource({...proof.token}),null);
   assert.equal(await prepareOrdinaryRecoveredGroupSource({...args,ordinal:10}),null);
   assert.equal(await prepareOrdinaryRecoveredGroupSource({...args,section:{...section}}),null);
   assert.equal(await prepareOrdinaryRecoveredGroupSource({...args,current:()=>false}),null);
   assert.equal(await prepareOrdinaryRecoveredGroupSource({...args,edition:'0'.repeat(64)}),null);
   section.units[10].put(pack.result[10].replace('65°C','66°C'));assert.equal(proof.current(),false);
   section.units[10].put(pack.result[10]);assert.equal(proof.current(),false,'old token cannot revive');assert.equal(readOrdinaryRecoveredGroupSource(proof.token),null);
   console.log(JSON.stringify({edition,rows:proof.rows.map(r=>r.indices),selectedShows:proof.selectedShows.length,style:proof.stylePlan,counts}));
  }finally{assert.equal(await closeAdaptivePreviewSourceSession(token),true);}
 });
 assert.deepEqual(counts,{opens:1,raw:1,ops:1,paint:0,closes:0});
}finally{await direct.close()}assert.equal(counts.closes,1);

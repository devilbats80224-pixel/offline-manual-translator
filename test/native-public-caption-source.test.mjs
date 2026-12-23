import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {PDFDocument,StandardFonts,degrees,PDFName,PDFString} from 'pdf-lib';
import {fo04PublicEdition,publicCaptionChain} from '../src/publisher-fo04-caption-context.mjs';
import {verifyPublicCaptionEdition} from '../src/native-public-caption-source.mjs';
import {unchangedNativeSourcePage,unchangedNativeSourcePages} from '../src/native-contextual-worker-proof.mjs';
import {boundedScopedSaveWorkerRequest,createNativePdfWorkerClient} from '../src/pdf-native-worker-boundary.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
async function fixture(count=2){const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 for(let i=0;i<count;i++){const p=doc.addPage([612,792]);p.setRotation(degrees(90));p.drawText('Synthetic page '+i,{x:50,y:100,size:18,font,rotate:degrees(90)});}
 return doc.save({useObjectStreams:false});}
async function changed(bytes,page){const doc=await PDFDocument.load(bytes,{updateMetadata:false}),font=await doc.embedFont(StandardFonts.Helvetica);doc.getPage(page).drawText('changed',{x:80,y:150,size:18,font});return doc.save({useObjectStreams:false});}
test('shared exact raw page/resource comparison permits changed prior page but rejects changed current and foreign catalog',async()=>{
 const original=await fixture(),prior=await changed(original,0),current=await changed(original,1);
 assert.equal(await unchangedNativeSourcePage(original,prior,2),true);
 assert.equal(await unchangedNativeSourcePages(original,prior,[1,2]),false);
 assert.equal(await unchangedNativeSourcePages(original,prior,[2]),true);
 assert.equal(await unchangedNativeSourcePage(original,current,2),false);
 const foreign=await PDFDocument.load(original,{updateMetadata:false});foreign.catalog.set(PDFName.of('Lang'),PDFString.of('en'));
 const foreignBytes=await foreign.save({useObjectStreams:false});assert.equal(await unchangedNativeSourcePage(original,foreignBytes,2),false);
 let opened=0;
 assert.equal(await verifyPublicCaptionEdition({source:foreignBytes,sourceSha:sha(foreignBytes),edition:fo04PublicEdition,pageNumber:4,open:()=>{opened++;throw Error('would open');}}),null);
 assert.equal(await verifyPublicCaptionEdition({source:current,sourceSha:sha(current),original,edition:fo04PublicEdition,pageNumber:4,open:()=>{opened++;throw Error('would open');}}),null);
 assert.equal(opened,0);
});
test('new optional worker public-caption witness is bounded, exact edition and required when chained',()=>{
 const source=new TextEncoder().encode('%PDF-1.7\nfixture bytes'),version='a'.repeat(64),scopedPage={pageNumber:4,view:[0,0,612,792],displayRotation:90,rows:[{rowIndex:0,kind:'display',original:'cleaning',localized:'清潔',current:'清潔',boxes:[{x:50,y:100,w:50,h:18}]}]};
 const args={source,sourceSha:sha(source),scopedPage};
 assert.ok(boundedScopedSaveWorkerRequest(args,version));
 assert.equal(boundedScopedSaveWorkerRequest({...args,publicCaptionEdition:fo04PublicEdition},version),null);
 assert.equal(boundedScopedSaveWorkerRequest({...args,publicCaptionEdition:'f'.repeat(64),publicCaptionOriginal:source},version),null);
 assert.equal(boundedScopedSaveWorkerRequest({...args,publicCaptionOriginal:source},version),null);
 assert.equal(boundedScopedSaveWorkerRequest({...args,publicCaptionEdition:fo04PublicEdition,publicCaptionOriginal:source},version),null);
 const links=[{sourceSha:fo04PublicEdition,finalSha:sha(source),pageNumber:1}];
 assert.ok(boundedScopedSaveWorkerRequest({...args,publicCaptionEdition:fo04PublicEdition,publicCaptionOriginal:source,publicCaptionLinks:links},version));
 assert.equal(publicCaptionChain([{...links[0],pageNumber:4}],sha(source),4),null);
 assert.equal(publicCaptionChain([{...links[0],sourceSha:'f'.repeat(64)}],sha(source),4),null);
 assert.equal(boundedScopedSaveWorkerRequest({...args,publicCaptionEdition:fo04PublicEdition,publicCaptionOriginal:source,scopedPage:{...scopedPage,pageNumber:5}},version),null);
 assert.equal(boundedScopedSaveWorkerRequest({...args,sourceSha:fo04PublicEdition,publicCaptionEdition:fo04PublicEdition,publicCaptionOriginal:source},version),null);
});

test('only same-client same-save opaque prior receipt admits a chained protected edition request',async()=>{
 const version='a'.repeat(64),bytes=new TextEncoder().encode('%PDF-1.7\nsource fixture'),out=new TextEncoder().encode('%PDF-1.7\noutput fixture'),latest=new TextEncoder().encode('%PDF-1.7\nlatest fixture');
 const page=n=>({pageNumber:n,view:[0,0,612,792],displayRotation:90,rows:[{rowIndex:0,kind:'display',original:'cleaning',localized:'清潔',current:'清潔',boxes:[{x:50,y:100,w:50,h:18}]}]});
 let posted=0,channel;
 const make=()=>createNativePdfWorkerClient({version,newChannel:()=>channel={port1:{start(){},close(){}},port2:{close(){}}},start:()=>({terminate(){},postMessage(r){posted++;const result=r.sourceSha===fo04PublicEdition?out:latest;queueMicrotask(()=>channel.port1.onmessage({data:{kind:'scoped-reviewed',nonce:r.nonce,version,sourceSha:r.sourceSha,finalSha:sha(result),pageNumber:r.scopedPage.pageNumber,displayRotation:90,bytes:result,scopes:[[1,1,20,20]],proofs:[1,1.5].map(scale=>({scale,removed:[20],written:[20],finalDelta:[20]}))}}));}})});
 const client=make(),signal=new AbortController().signal;
 // Synthetic Worker only: the native Worker independently checks actual source digest.
 const previous=await client({source:bytes,sourceSha:fo04PublicEdition,scopedPage:page(1),signal});assert.ok(previous);
 const request={source:out,sourceSha:sha(out),publicCaptionEdition:fo04PublicEdition,publicCaptionOriginal:bytes,scopedPage:page(4),signal};
 assert.equal(await client({...request,priorNativeReceipt:{...previous}}),null);
 assert.equal(await make()({...request,priorNativeReceipt:previous}),null);
 assert.equal(await client({...request,priorNativeReceipt:previous,signal:new AbortController().signal}),null);
 assert.equal(await client({...request,priorNativeReceipt:previous,signal:undefined}),null);
 assert.equal(await client({...request,priorNativeReceipt:previous,publicCaptionLinks:[{sourceSha:fo04PublicEdition,finalSha:sha(out),pageNumber:1}]}),null);
 assert.equal(posted,1);assert.ok(await client({...request,priorNativeReceipt:previous}));assert.equal(posted,2);
});

test('foreign document with copied target and same eleven-page catalog cannot pass unchanged-other-page proof',async()=>{
 const original=await fixture(11),prior=await changed(original,0),foreign=await changed(prior,7);
 const expectedUnchanged=Array.from({length:11},(_,i)=>i+1).filter(n=>n!==1);
 assert.equal(await unchangedNativeSourcePage(original,foreign,4),true); // old target-only proof false acceptance
 assert.equal(await unchangedNativeSourcePages(original,prior,expectedUnchanged),true);
 assert.equal(await unchangedNativeSourcePages(original,foreign,expectedUnchanged),false);
});

test('raw custody diagnostic identifies first bounded structural difference without changing result or disclosing keys',async()=>{
 const original=await fixture(3),valid=await changed(original,0),drift=await changed(valid,2);
 const events=[];
 assert.equal(await unchangedNativeSourcePages(original,valid,[2,3],undefined,x=>events.push(x)),true);
 assert.deepEqual(events,[]);
 assert.equal(await unchangedNativeSourcePages(original,drift,[2,3],undefined,x=>events.push(x)),false);
 assert.equal(events.length,1);
 assert.deepEqual(events[0].path.slice(0,2),['page',3]);
 assert.equal(typeof events[0].reason,'string');
 const doc=await PDFDocument.load(original,{updateMetadata:false});doc.catalog.set(PDFName.of('SyntheticPrivateKey'),PDFString.of('secret-example'));
 const foreign=await doc.save({useObjectStreams:false}),keys=[];
 assert.equal(await unchangedNativeSourcePages(original,foreign,[2,3],undefined,x=>keys.push(x)),false);
 assert.equal(keys.length,1);assert.equal(keys[0].reason,'dictionary-keys');assert.deepEqual(keys[0].added,['resource-key']);
 assert.ok(!JSON.stringify(keys).includes('SyntheticPrivateKey')&&!JSON.stringify(keys).includes('secret-example'));
});

test('large direct CID font width tables remain exact under bounded structural comparison',async()=>{
 const doc=await PDFDocument.create(),p=doc.addPage([612,792]);doc.addPage([612,792]);
 const widths=Array.from({length:1100},(_,i)=>[i,[600,601,602]]).flat(1);
 const table=doc.context.obj(widths),desc=doc.context.obj({W:table}),font=doc.context.obj({DescendantFonts:[desc]});
 p.node.set(PDFName.of('Resources'),doc.context.obj({Font:{TestCID:font}}));
 const original=await doc.save({useObjectStreams:false});const same=await PDFDocument.load(original,{updateMetadata:false});const sameBytes=await same.save({useObjectStreams:false});
 const events=[];assert.equal(await unchangedNativeSourcePages(original,sameBytes,[1,2],undefined,x=>events.push(x)),true,'identical CID width table must not exhaust object count from direct numeric leaves');
 assert.deepEqual(events,[]);
 const fontOf=pdf=>pdf.getPage(0).node.Resources().lookup(PDFName.of('Font')).lookup(PDFName.of('TestCID')).lookup(PDFName.of('DescendantFonts')).lookup(0).lookup(PDFName.of('W'));
 const changed=await PDFDocument.load(original,{updateMetadata:false}),late=fontOf(changed).lookup(widths.length-1);late.set(2,changed.context.obj(999));
 const changedBytes=await changed.save({useObjectStreams:false});assert.equal(await unchangedNativeSourcePages(original,changedBytes,[1,2]),false,'last numeric CID width cannot drift');
 const foreign=await PDFDocument.load(original,{updateMetadata:false});fontOf(foreign).set(widths.length-1,foreign.context.obj([600,601,602,603]));
 assert.equal(await unchangedNativeSourcePages(original,await foreign.save({useObjectStreams:false}),[1,2]),false,'nested table shape cannot drift');
});

test('CID direct numeric budget remains bounded globally and unrelated arrays retain object cap',async()=>{
 const doc=await PDFDocument.create(),page=doc.addPage([612,792]),fonts={};
 for(let i=0;i<17;i++)fonts['F'+i]=doc.context.obj({DescendantFonts:[{W:Array.from({length:4096},(_,j)=>j)}]});
 page.node.set(PDFName.of('Resources'),doc.context.obj({Font:fonts}));
 const bytes=await doc.save({useObjectStreams:false});const events=[];
 assert.equal(await unchangedNativeSourcePages(bytes,bytes,[1],undefined,v=>events.push(v)),false);
 assert.equal(events[0].reason,'font-width-budget');
 const other=await PDFDocument.create(),otherPage=other.addPage([612,792]);
 otherPage.node.set(PDFName.of('SyntheticArray'),other.context.obj(Array.from({length:1100},(_,i)=>[i,[600,601,602]]).flat(1)));
 const otherBytes=await other.save({useObjectStreams:false}),generic=[];
 assert.equal(await unchangedNativeSourcePages(otherBytes,otherBytes,[1],undefined,v=>generic.push(v)),false);
 assert.equal(generic[0].reason,'object-bound');
});

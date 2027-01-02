import test from 'node:test';import assert from 'node:assert/strict';import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';import {createHash} from 'node:crypto';
import {immutableOriginalPreservationCertificate,matchesOriginalPreservationCertificate,selectedOmissionNodeAllowance} from '../src/immutable-original-preservation-catalog.mjs';
import {proveNativeOriginalResourcePreservation} from '../src/native-original-resource-preservation.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),N=PDFName.of,edition='9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac';
test('immutable whole original certificate rejects forged or altered measurement; fresh budget exactly follows omission shape',()=>{
 const c=immutableOriginalPreservationCertificate(edition,2,5440848);assert.ok(c&&Object.isFrozen(c));
 const first=immutableOriginalPreservationCertificate(edition,1,5440848);assert.ok(first&&first.graphSHA!==c.graphSHA&&first.nodes===c.nodes);assert.equal(immutableOriginalPreservationCertificate(edition,3,5440848),null);assert.equal(matchesOriginalPreservationCertificate(first,c),false);assert.equal(immutableOriginalPreservationCertificate(edition,2,5440847),null);assert.equal(immutableOriginalPreservationCertificate('0'.repeat(64),2,5440848),null);
 const g={graphSHA:c.graphSHA,trailerSHA:c.trailerSHA,nodes:c.nodes,refs:c.refs,rawBytes:c.rawBytes,maxObjectNodes:c.maxObjectNodes};assert.equal(matchesOriginalPreservationCertificate(c,g),true);assert.equal(matchesOriginalPreservationCertificate({...c},g),false);
 for(const changed of [{graphSHA:'0'.repeat(64)},{trailerSHA:'0'.repeat(64)},{nodes:g.nodes+1},{refs:g.refs+1},{rawBytes:g.rawBytes+1},{maxObjectNodes:g.maxObjectNodes+1}])assert.equal(matchesOriginalPreservationCertificate(c,{...g,...changed}),false);
 assert.equal(selectedOmissionNodeAllowance({refs:['1'],kind:'single'}),2);
 assert.equal(selectedOmissionNodeAllowance({refs:['1','2'],kind:'direct-array'}),4);
 assert.equal(selectedOmissionNodeAllowance({refs:['1','2'],kind:'indirect-array'}),7);
 assert.equal(selectedOmissionNodeAllowance({refs:Array.from({length:8},(_,i)=>String(i)),kind:'indirect-array'}),25);
 for(const bad of [{refs:[],kind:'direct-array'},{refs:['1','1'],kind:'indirect-array'},{refs:['1','2'],kind:'single'},{refs:Array.from({length:9},(_,i)=>String(i)),kind:'direct-array'},{refs:['1'],kind:'unknown'}])assert.equal(selectedOmissionNodeAllowance(bad),null);
});
test('generic unknown over-bound original still refuses, even forged source certificate hint',async()=>{
 const doc=await PDFDocument.create(),page=doc.addPage([200,140]),f=await doc.embedFont(StandardFonts.Courier);page.drawText('Test',{x:20,y:100,font:f,size:10});
 // Node budget exceeded with many scalar occurrences, not many indirect refs.
 page.node.Resources().set(N('QAArray'),doc.context.obj(Array.from({length:60100},()=>0)));
 const source=new Uint8Array(await doc.save({useObjectStreams:false})),candidate=new Uint8Array(source),base={source,candidate,selectedPage:1,current:()=>true};
 assert.equal(await proveNativeOriginalResourcePreservation({...base,sourceSha:H(source)}),null);assert.equal(await proveNativeOriginalResourcePreservation({...base,sourceSha:edition}),null);
});

test('canonical graph identities ignore bundler-renamed class names but preserve every PDF scalar and original object',async()=>{
 const {PDFNumber,PDFBool,PDFNull,PDFString,PDFHexString}=await import('pdf-lib'),{build}=await import('esbuild');
 const doc=await PDFDocument.create({updateMetadata:false}),page=doc.addPage([200,140]),font=await doc.embedFont(StandardFonts.Courier);page.drawText('Test',{x:20,y:100,font,size:10});
 page.node.Resources().set(N('QAExactScalars'),doc.context.obj([N('Exact'),PDFNumber.of(72.5),PDFBool.True,PDFNull,PDFString.of('sibling'),PDFHexString.of('ABCD')]));
 const source=new Uint8Array(await doc.save({useObjectStreams:false})),sourceSha=H(source),args={source,sourceSha,candidate:source.slice(),selectedPage:1,current:()=>true};
 const plain=await proveNativeOriginalResourcePreservation(args);assert.ok(plain&&plain.originalObjectsPreserved);
 const bundled=(await build({stdin:{contents:"export {proveNativeOriginalResourcePreservation} from './src/native-original-resource-preservation.mjs';",resolveDir:new URL('..',import.meta.url).pathname},bundle:true,platform:'node',format:'esm',write:false,minifyIdentifiers:true,logLevel:'silent'})).outputFiles[0].contents;
 const isolated=await import('data:text/javascript;base64,'+Buffer.from(bundled).toString('base64')),renamed=await isolated.proveNativeOriginalResourcePreservation(args);assert.ok(renamed&&renamed.originalObjectsPreserved);
 assert.equal(renamed.originalGraphSHA,plain.originalGraphSHA,'same object graph must retain one exact canonical SHA across bundle class renaming');
 assert.deepEqual(renamed,plain);
 const bad=await PDFDocument.load(source.slice(),{updateMetadata:false});bad.getPage(0).node.Resources().set(N('QAExactScalars'),bad.context.obj([N('Exact'),PDFNumber.of(72.6),PDFBool.True,PDFNull,PDFString.of('sibling'),PDFHexString.of('ABCD')]));
 const mutated=new Uint8Array(await bad.save({useObjectStreams:false}));assert.equal(await isolated.proveNativeOriginalResourcePreservation({...args,candidate:mutated}),null);
});

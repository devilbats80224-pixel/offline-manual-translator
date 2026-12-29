import test from 'node:test';import assert from 'node:assert/strict';import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';import {createHash} from 'node:crypto';
import {immutableOriginalPreservationCertificate,matchesOriginalPreservationCertificate,selectedOmissionNodeAllowance} from '../src/immutable-original-preservation-catalog.mjs';
import {proveNativeOriginalResourcePreservation} from '../src/native-original-resource-preservation.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),N=PDFName.of,edition='9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac';
test('immutable whole original certificate rejects forged or altered measurement; fresh budget exactly follows omission shape',()=>{
 const c=immutableOriginalPreservationCertificate(edition,2,5440848);assert.ok(c&&Object.isFrozen(c));
 assert.equal(immutableOriginalPreservationCertificate(edition,1,5440848),null);assert.equal(immutableOriginalPreservationCertificate(edition,2,5440847),null);assert.equal(immutableOriginalPreservationCertificate('0'.repeat(64),2,5440848),null);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {immutableAdaptiveResourceCertificate,matchesImmutableAdaptiveResourceCertificate} from '../src/immutable-adaptive-resource-catalog.mjs';
import {readNativePageResourceWitness} from '../src/pdf-native-resource-witness.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),N=PDFName.of,edition='9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac';
test('immutable source graph catalog is exact edition/page/digest and private records only',()=>{
 const a=immutableAdaptiveResourceCertificate(edition,1),b=immutableAdaptiveResourceCertificate(edition,2);assert.ok(a&&b);assert.ok(Object.isFrozen(a)&&Object.isFrozen(b));assert.notEqual(a.graphSHA,b.graphSHA);
 const good={digest:a.graphSHA,refs:a.refs,bytes:a.rawBytes};assert.equal(matchesImmutableAdaptiveResourceCertificate(a,good),true);
 for(const wrong of [{...good,digest:'0'.repeat(64)},{...good,refs:good.refs-1},{...good,bytes:good.bytes+1}])assert.equal(matchesImmutableAdaptiveResourceCertificate(a,wrong),false);
 assert.equal(matchesImmutableAdaptiveResourceCertificate({...a},good),false);assert.equal(matchesImmutableAdaptiveResourceCertificate(b,good),false);
 assert.equal(immutableAdaptiveResourceCertificate('0'.repeat(64),1),null);assert.equal(immutableAdaptiveResourceCertificate(edition,3),null);assert.equal(immutableAdaptiveResourceCertificate(edition,'1'),null);
});
async function synthetic(){
 const d=await PDFDocument.create(),p=d.addPage([200,140]),f=await d.embedFont(StandardFonts.Courier);p.node.setFontDictionary(N('Courier'),f.ref);
 const content=d.context.register(d.context.flateStream('BT /Courier 12 Tf 1 0 0 1 20 80 Tm (TEST) Tj ET\n'));p.node.addContentStream(content);return await PDFDocument.load(await d.save({useObjectStreams:false}));
}
test('generic adaptive readonly source witness still passes ordinary input and refuses unknown over-budget graph, including forged exact edition/page',async()=>{
 const doc=await synthetic(),p=doc.getPage(0),r=p.node.Resources(),base={document:doc,pageNumber:1,ordered:true,adaptiveDecorationResources:true};
 assert.ok(await readNativePageResourceWitness(base));
 // 65 distinct inert indirect refs exceed old generic ref budget, but the
 // raw graph is not the independently measured immutable certificate.
 r.set(N('Unrelated'),doc.context.obj(Array.from({length:65},(_,i)=>doc.context.register(doc.context.obj(i)))));
 assert.equal(await readNativePageResourceWitness(base),null);assert.equal(await readNativePageResourceWitness({...base,scopedOriginalSha:edition}),null);
 r.delete(N('Unrelated'));assert.ok(await readNativePageResourceWitness(base));
 r.set(N('Oversized'),doc.context.register(doc.context.stream(new Uint8Array(512*1024+1))));
 assert.equal(await readNativePageResourceWitness({...base,scopedOriginalSha:edition}),null);
 r.delete(N('Oversized'));r.set(N('ManyNodes'),doc.context.obj(Array.from({length:20020},()=>0)));
 assert.equal(await readNativePageResourceWitness(base),null);assert.equal(await readNativePageResourceWitness({...base,scopedOriginalSha:edition}),null);
});
const retained=process.env.FO16_RESOURCE_FIXTURE;
test('retained two exact pages old RED and catalog GREEN; unknown/mutated scopes remain closed, no paint', {skip:!retained},async()=>{
 const raw=new Uint8Array(await readFile(retained));assert.equal(raw.length,5440848);assert.equal(H(raw),edition);
 const {readNativePageResourceWitness:old}=await import('../src/.qa-prior-resource-witness.mjs');
 for(const pageNumber of [1,2]){
  const doc=await PDFDocument.load(raw,{updateMetadata:false,throwOnInvalidObject:true});assert.equal(doc.getPageCount(),7);
  const base={document:doc,pageNumber,ordered:true,scopedOriginalSha:edition},args={...base,adaptiveDecorationResources:true};
  const oldOrdinary=await old(base),newOrdinary=await readNativePageResourceWitness(base);assert.ok(oldOrdinary&&newOrdinary);assert.equal(oldOrdinary.decodedSha,newOrdinary.decodedSha);
  assert.equal(await old(args),null,'RED original adaptive graph budget');
  const now=await readNativePageResourceWitness(args),cert=immutableAdaptiveResourceCertificate(edition,pageNumber);assert.ok(now&&cert,'GREEN exact adaptive source closure');
  assert.equal(now.adaptiveDecorationResourceClosure,cert.graphSHA);assert.equal(now.decodedSha,newOrdinary.decodedSha);assert.deepEqual(now.fonts,newOrdinary.fonts);assert.deepEqual(now.graphics,newOrdinary.graphics);assert.deepEqual(now.streams,newOrdinary.streams);
  assert.equal(await readNativePageResourceWitness({...args,scopedOriginalSha:'0'.repeat(64)}),null);assert.equal(await readNativePageResourceWitness({...args,scopedOriginalSha:undefined}),null);
  // Direct metadata mutation preserves refs and raw stream bytes but changes
  // the full graph digest: the larger certificate must not authorize it.
  doc.getPage(pageNumber-1).node.Resources().set(N('QAChanged'),doc.context.obj(0));
  assert.equal(await readNativePageResourceWitness(args),null,'mutated exact-edition graph remains closed');
  console.log(JSON.stringify({page:pageNumber,oldAdaptive:false,newAdaptive:true,graphSHA:cert.graphSHA,ordinaryParity:true,wrongEditionRejected:true,missingEditionRejected:true,mutatedGraphRejected:true,sourceOnly:true,paintAuthority:false,saveVerified:false}));
 }
});

import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFArray,PDFRawStream,StandardFonts} from 'pdf-lib';import {createCanvas} from '@napi-rs/canvas';
import {proveNativeOriginalResourcePreservation,proveAdaptiveOpticalCarrierPreservation,readNativeCertifiedCleanGraphWitness} from '../src/native-original-resource-preservation.mjs';
import {appendNativeLogicalRoleImageOperators} from '../src/pdf-native-chinese-carrier.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),N=PDFName.of;
async function build(){
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([300,180]),p2=d.addPage([300,180]),font=await d.embedFont(StandardFonts.Helvetica);p.drawText('Inspect cover',{x:20,y:100,font,size:10});p2.drawText('Retained original',{x:20,y:100,font,size:10});d.setTitle('original title');
 const original=new Uint8Array(await d.save({useObjectStreams:false})),doc=await PDFDocument.load(original,{updateMetadata:false,throwOnInvalidObject:true}),page=doc.getPage(0),contents=page.node.get(N('Contents')),fresh=doc.context.register(doc.context.flateStream('q\nQ\n'));
 assert.ok(contents instanceof PDFArray&&contents.size()===1);page.node.set(N('Contents'),doc.context.obj([fresh]));
 const clean=new Uint8Array(await doc.save({useObjectStreams:false}));let live=true;
 const proof=await proveNativeOriginalResourcePreservation({source:original,sourceSha:H(original),candidate:clean,selectedPage:1,current:()=>live});assert.ok(proof&&proof.selectedContentReferencesChanged===1);
 const visible=async (mutation=null)=>{const copy=await PDFDocument.load(clean,{updateMetadata:false,throwOnInvalidObject:true}),page=copy.getPage(0);if(mutation)mutation(copy);const c=createCanvas(24,24),x=c.getContext('2d');x.fillStyle='black';x.fillRect(5,5,12,12);const image=await copy.embedPng(c.toBuffer('image/png'));assert.ok(appendNativeLogicalRoleImageOperators(copy,page,[{image,x:20,y:20,width:12,height:12}]));return new Uint8Array(await copy.save({useObjectStreams:false}));};
 return {proof,clean,visible,stop:()=>{live=false;},resume:()=>{live=true;}};
}
test('authentic clean omission witness binds complete optical append graph and never accepts forged scope or stale lease',async()=>{
 const f=await build(),candidate=await f.visible(),base={clean:f.clean,cleanSha:H(f.clean),candidate,selectedPage:1,opticalRows:1,cleanRefCount:f.proof.candidateRefs,current:()=>true};
 const generic=await proveAdaptiveOpticalCarrierPreservation(base);assert.ok(generic,'unchanged generic path');assert.equal(readNativeCertifiedCleanGraphWitness(f.proof),null,'generic source does not emit extended-budget witness into production path');
 const real=await proveAdaptiveOpticalCarrierPreservation({...base,cleanGraphWitness:f.proof});assert.ok(real,'authentic clean omission witness current');assert.deepEqual(real,generic,'same original/fresh/trailer manifest and physical hold');
 assert.equal(await proveAdaptiveOpticalCarrierPreservation({...base,cleanGraphWitness:{...f.proof}}),null,'forged clean omission witness must refuse');
 assert.equal(await proveAdaptiveOpticalCarrierPreservation({...base,cleanGraphWitness:f.proof,selectedPage:2}),null,'wrong selected page');
 assert.equal(await proveAdaptiveOpticalCarrierPreservation({...base,cleanGraphWitness:f.proof,cleanRefCount:f.proof.candidateRefs+1}),null,'wrong clean ref count');
 assert.equal(await proveAdaptiveOpticalCarrierPreservation({...base,cleanGraphWitness:f.proof,cleanSha:'0'.repeat(64)}),null,'wrong clean digest');
 for(const change of [d=>d.setTitle('mutated old title'),d=>d.getPage(1).setSize(301,180),d=>d.context.register(d.context.obj(9)),d=>{const raw=d.context.enumerateIndirectObjects().find(([ref,x])=>x instanceof PDFRawStream&&x.getContents().length>4);assert.ok(raw);raw[1].getContents()[0]^=1;}]){
  const v=await f.visible(change);assert.equal(await proveAdaptiveOpticalCarrierPreservation({...base,candidate:v,cleanGraphWitness:f.proof}),null);
 }
 f.stop();assert.equal(await proveAdaptiveOpticalCarrierPreservation({...base,cleanGraphWitness:f.proof}),null,'stale original lease');f.resume();assert.equal(await proveAdaptiveOpticalCarrierPreservation({...base,cleanGraphWitness:f.proof}),null,'observed stale ABA must remain held');
 assert.ok(await proveAdaptiveOpticalCarrierPreservation(base),'unchanged generic path still succeeds independently');
});

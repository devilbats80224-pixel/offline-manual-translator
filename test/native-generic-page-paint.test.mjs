import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {PDFDocument,PDFArray,PDFRef,PDFName,rgb} from 'pdf-lib';
import {appendOwnedGenericPagePaint,sealOwnedGenericPagePaint,readOwnedGenericPagePaint} from '../src/native-generic-page-paint.mjs';
import {proveNativeLogicalRoleCarrierPreservation,proveNativeMultiPageCarrierPreservation} from '../src/native-original-resource-preservation.mjs';
const N=PDFName.of,H=b=>createHash('sha256').update(b).digest('hex'),load=b=>PDFDocument.load(b.slice(),{updateMetadata:false,throwOnInvalidObject:true});
const operation={kind:'rectangle',bounds:[10,10,12,12],scope:[10,10,12,12],color:[1,1,1]};
const owned=(op=operation)=>({...structuredClone(op),ownerReceipt:Object.freeze({}),operationIdentity:Object.freeze({})});
const rows=(...pages)=>pages.map(page=>({page,operations:[owned()]}));
async function invented(){
 const d=await PDFDocument.create({updateMetadata:false});
 for(let i=0;i<3;i++){
  const p=d.addPage([100,100]),refs=Array.from({length:i===0?11:1},()=>d.context.register(d.context.flateStream('q Q')));
  const contents=d.context.obj(refs);p.node.set(N('Contents'),i===0?d.context.register(contents):contents);p.node.set(N('Resources'),d.context.obj({}));
 }
 return d.save({useObjectStreams:false});
}
function refs(d,p){const v=p.node.get(N('Contents')),x=v instanceof PDFRef?d.context.lookup(v):v;return (x instanceof PDFArray?x.asArray():[v]).map(String);}
test('actual PDF-lib normalized multi-page paint shares q/Q and rejects; append-only preserves old graph and unstamped page',async()=>{
 const source=await invented(),sha=H(source),old=await load(source);
 for(const i of [0,1])old.getPage(i).drawRectangle({x:10,y:10,width:2,height:2,color:rgb(1,1,1)});
 const bad=await old.save(),badDoc=await load(bad),r=badDoc.getPages().map(p=>refs(badDoc,p));assert.equal(r[0].filter(x=>r[1].includes(x)).length,2);
 let reason,inventory;assert.equal(await proveNativeLogicalRoleCarrierPreservation({clean:source,cleanSha:sha,candidate:bad,selectedPage:1,current:()=>true,onRefusal:(s,k)=>{reason=s;inventory=k;}}),null);assert.equal(reason,'object-inventory');assert.equal(inventory,'output-shared-content-ref');
 const doc=await load(source),assembly=appendOwnedGenericPagePaint(doc,rows(1,2));assert.ok(assembly);assert.equal(assembly.paintAuthority,false);assert.equal(readOwnedGenericPagePaint(assembly),null);
 let active=true;const token=await sealOwnedGenericPagePaint({assembly,candidate:source,candidateSha:sha,current:()=>active});assert.ok(token);
 const proof=readOwnedGenericPagePaint(token),out=proof.readOutput();assert.deepEqual(proof.pages.map(p=>p.page),[1,2]);assert.equal(proof.outputSHA,H(out));assert.equal(proof.candidateSHA,sha);
 const a=await load(source),z=await load(out),before=a.getPages(),after=z.getPages(),rs=after.map(p=>refs(z,p));
 assert.equal(rs[0].filter(x=>rs[1].includes(x)).length,0);assert.deepEqual(rs[0].slice(1,-1),refs(a,before[0]));assert.deepEqual(rs[1].slice(1,-1),refs(a,before[1]));assert.deepEqual(rs[2],refs(a,before[2]));
 assert.equal(String(after[2].node),String(before[2].node));assert.equal(String(z.context.lookup(before[0].node.get(N('Contents')))),String(a.context.lookup(before[0].node.get(N('Contents')))));
 assert.equal(after[0].node.has(N('Annots')),before[0].node.has(N('Annots')));assert.equal(after[1].node.has(N('Annots')),before[1].node.has(N('Annots')));
 assert.ok(await proveNativeMultiPageCarrierPreservation({clean:source,cleanSha:sha,candidate:out,selectedPages:[1,2],current:()=>true}));
 assert.equal(await proveNativeLogicalRoleCarrierPreservation({clean:source,cleanSha:sha,candidate:out,selectedPage:1,current:()=>true}),null);
 assert.equal(await sealOwnedGenericPagePaint({assembly,candidate:source,candidateSha:sha,current:()=>true}),null);
 out[0]^=1;assert.equal(H(proof.readOutput()),proof.outputSHA);
 active=false;assert.equal(readOwnedGenericPagePaint(token),null);active=true;assert.equal(readOwnedGenericPagePaint(token),null);
});
test('one-page append, foreign/shared source, bounds, metadata and copied receipt stay held',async()=>{
 const source=await invented(),sha=H(source),one=await load(source),assembly=appendOwnedGenericPagePaint(one,rows(1));assert.ok(assembly);
 assert.ok(await sealOwnedGenericPagePaint({assembly,candidate:source,candidateSha:sha,current:()=>true}));
 const shared=await load(source);shared.getPage(1).node.set(N('Contents'),shared.getPage(0).node.get(N('Contents')));assert.equal(appendOwnedGenericPagePaint(shared,rows(1,2)),null);
 const outside=await load(source);assert.equal(appendOwnedGenericPagePaint(outside,[{page:1,operations:[owned({...operation,bounds:[-1,1,2,3],scope:[-1,1,2,3]})]}]),null);
 const changed=await load(source),prepared=appendOwnedGenericPagePaint(changed,rows(1));assert.ok(prepared);changed.getPage(2).node.set(N('Annots'),changed.context.obj([]));
 assert.equal(await sealOwnedGenericPagePaint({assembly:prepared,candidate:source,candidateSha:sha,current:()=>true}),null);
 assert.equal(readOwnedGenericPagePaint({...assembly}),null);
 const wrong=await load(source),p=appendOwnedGenericPagePaint(wrong,rows(1));assert.ok(p);
 assert.equal(await sealOwnedGenericPagePaint({assembly:p,candidate:source,candidateSha:'0'.repeat(64),current:()=>true}),null);
});
test('fresh clipped image and rectangle carry exact opaque operation identities; wrong or revoked owner held',async()=>{
 const source=await invented(),sha=H(source),d=await load(source);
 const image=await d.embedPng(Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/ut1WRsAAAAASUVORK5CYII=','base64')));
 const owner=Object.freeze({}),identity=Object.freeze({}),op={kind:'image',bounds:[10,10,15,15],scope:[11,11,14,14],clip:[11,11,14,14],image,ownerReceipt:owner,operationIdentity:identity};
 const prepared=appendOwnedGenericPagePaint(d,[{page:1,operations:[op,owned()]}]);assert.ok(prepared);
 const token=await sealOwnedGenericPagePaint({assembly:prepared,candidate:source,candidateSha:sha,current:()=>true});assert.ok(token);
 const read=readOwnedGenericPagePaint(token),a=read.pages[0].operations[0];assert.equal(a.ownerReceipt,owner);assert.equal(a.operationIdentity,identity);assert.deepEqual(a.scope,op.scope);assert.deepEqual(a.clip,op.clip);assert.equal(a.kind,'image');assert.equal('image'in a,false);assert.equal(read.matchesOperation(1,owner,identity,op),true);assert.equal(read.matchesOperation(1,owner,identity,{...op}),false);assert.equal(read.matchesOperation(2,owner,identity,op),false);
 op.bounds[0]=9;assert.equal(readOwnedGenericPagePaint(token),null);op.bounds[0]=10;assert.equal(readOwnedGenericPagePaint(token),null);
 const foreign=await load(source);assert.equal(appendOwnedGenericPagePaint(foreign,[{page:1,operations:[op]}]),null);
 const duplicate=await load(source),r=rows(1,2);r[1].operations[0].ownerReceipt=r[0].operations[0].ownerReceipt;assert.equal(appendOwnedGenericPagePaint(duplicate,r),null);
});
test('same fresh stream reference replacement and in-place image channel drift cannot seal original owner',async()=>{
 const source=await invented(),sha=H(source);
 const d=await load(source),r=rows(1),assembly=appendOwnedGenericPagePaint(d,r);assert.ok(assembly);
 const end=d.getPage(0).node.get(N('Contents')).asArray().at(-1);
 d.context.assign(end,d.context.flateStream('Q q 30 30 1 1 re f Q\n'));
 assert.equal(await sealOwnedGenericPagePaint({assembly,candidate:source,candidateSha:sha,current:()=>true}),null);
 const z=await load(source),image=await z.embedPng(Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/ut1WRsAAAAASUVORK5CYII=','base64')));
 const img={kind:'image',bounds:[10,10,12,12],scope:[10,10,12,12],clip:null,image,ownerReceipt:Object.freeze({}),operationIdentity:Object.freeze({})};
 const prep=appendOwnedGenericPagePaint(z,[{page:1,operations:[img]}]);assert.ok(prep);
 image.embedder.image.rgbChannel[0]^=1;
 assert.equal(await sealOwnedGenericPagePaint({assembly:prep,candidate:source,candidateSha:sha,current:()=>true}),null);
});
test('exact fresh RGB/alpha closure and serialized stream graph stay bound across save',async()=>{
 const source=await invented(),sha=H(source);
 const alphaPNG=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII=','base64'));
 const make=async()=>{const d=await load(source),image=await d.embedPng(alphaPNG),op={kind:'image',bounds:[10,10,12,12],scope:[10,10,12,12],clip:null,image,ownerReceipt:Object.freeze({}),operationIdentity:Object.freeze({})},assembly=appendOwnedGenericPagePaint(d,[{page:1,operations:[op]}]);assert.ok(assembly);return {d,image,assembly};};
 const good=await make(),token=await sealOwnedGenericPagePaint({assembly:good.assembly,candidate:source,candidateSha:sha,current:()=>true});assert.ok(token);
 const result=await load(readOwnedGenericPagePaint(token).readOutput()),mask=result.context.lookup(good.image.ref).dict.get(N('SMask'));assert.ok(mask instanceof PDFRef);assert.ok(result.context.lookup(mask));
 const alphaDrift=await make();alphaDrift.image.embedder.image.alphaChannel[0]^=1;assert.equal(await sealOwnedGenericPagePaint({assembly:alphaDrift.assembly,candidate:source,candidateSha:sha,current:()=>true}),null);
 const mutateDuringSave=await make(),save=mutateDuringSave.d.save.bind(mutateDuringSave.d);
 mutateDuringSave.d.save=async options=>{const image=mutateDuringSave.d.context.lookup(mutateDuringSave.image.ref),mask=image.dict.get(N('SMask')),alpha=mutateDuringSave.d.context.lookup(mask);alpha.getContents()[0]^=1;return save(options);};
 assert.equal(await sealOwnedGenericPagePaint({assembly:mutateDuringSave.assembly,candidate:source,candidateSha:sha,current:()=>true}),null);
 const outputOnly=await make(),plain=outputOnly.d.save.bind(outputOnly.d);
 outputOnly.d.save=async options=>{const exact=await plain(options),changed=await load(exact),ref=changed.getPage(0).node.get(N('Contents')).asArray().at(-1);changed.context.assign(ref,changed.context.flateStream('Q q 31 31 2 2 re f Q\n'));return changed.save(options);};
 assert.equal(await sealOwnedGenericPagePaint({assembly:outputOnly.assembly,candidate:source,candidateSha:sha,current:()=>true}),null);
});
test('final current callback cannot mutate serialized alias before the owned receipt copy',async()=>{
 const source=await invented(),sha=H(source),d=await load(source),assembly=appendOwnedGenericPagePaint(d,rows(1));assert.ok(assembly);
 const save=d.save.bind(d);let alias,checks=0,mutated=false;d.save=async options=>(alias=await save(options));
 const current=()=>{if(++checks===12){assert.ok(alias);alias[0]^=1;mutated=true;}return true;};
 const token=await sealOwnedGenericPagePaint({assembly,candidate:source,candidateSha:sha,current});
 assert.equal(mutated,true);assert.ok(token);const read=readOwnedGenericPagePaint(token);
 assert.ok(read);assert.equal(H(read.readOutput()),read.outputSHA);assert.notEqual(H(alias),read.outputSHA);
});
test('valid structural generic assembly accepts more than old page, content stream and owner caps',async()=>{
 const d=await PDFDocument.create({updateMetadata:false});
 for(let i=0;i<25;i++){const p=d.addPage([2000,2000]);p.node.set(N('Resources'),d.context.obj({}));p.node.set(N('Contents'),d.context.obj(Array.from({length:i===24?17:1},()=>d.context.register(d.context.flateStream('q Q')))));}
 const source=await d.save({useObjectStreams:false}),doc=await load(source);
 const operations=Array.from({length:513},(_,i)=>{const x=(i%30)*30+10,y=Math.floor(i/30)*30+10,bounds=[x,y,x+2,y+2];return owned({...operation,bounds,scope:bounds});});
 const assembly=appendOwnedGenericPagePaint(doc,[{page:25,operations}]);
 assert.ok(assembly);assert.equal(assembly.pages[0].scopes.length,513);assert.equal(assembly.paintAuthority,false);const token=await sealOwnedGenericPagePaint({assembly,candidate:source,candidateSha:H(source),current:()=>true});assert.ok(token);const proof=readOwnedGenericPagePaint(token);assert.deepEqual(proof.pages.map(p=>p.page),[25]);assert.equal(proof.pages[0].operations.length,513);assert.equal(H(proof.readOutput()),proof.outputSHA);
 const invalid=await load(source);assert.equal(appendOwnedGenericPagePaint(invalid,[{page:25,operations:[...operations,operations[0]]}]),null);
});
test('generic structural layer joins five disjoint complete source pages without old four-part cap',async()=>{
 const {joinNativeMultiPageCarrierLayers,joinNativeGenericCarrierLayers}=await import('../src/native-original-resource-preservation.mjs');
 const d=await PDFDocument.create({updateMetadata:false});for(let i=0;i<5;i++){const p=d.addPage([100,100]);p.node.set(N('Resources'),d.context.obj({}));p.node.set(N('Contents'),d.context.register(d.context.flateStream('q Q')));}
 const source=await d.save({useObjectStreams:false}),sourceSha=H(source),parts=[];
 for(let page=1;page<=5;page++){const cleanDoc=await load(source);cleanDoc.getPage(page-1).node.set(N('Contents'),cleanDoc.context.register(cleanDoc.context.flateStream('q q Q Q')));const clean=await cleanDoc.save({useObjectStreams:false}),carrier=await load(clean),assembly=appendOwnedGenericPagePaint(carrier,rows(page));assert.ok(assembly);const sealed=await sealOwnedGenericPagePaint({assembly,candidate:clean,candidateSha:H(clean),current:()=>true});assert.ok(sealed);const final=readOwnedGenericPagePaint(sealed).readOutput();parts.push({page,clean,visible:final.slice(),final});}
 const args={source,sourceSha,parts,current:()=>true};
 assert.equal(await joinNativeMultiPageCarrierLayers(args),null,'old unrelated lane retained');
 const result=await joinNativeGenericCarrierLayers(args);assert.ok(result);assert.deepEqual(result.pages,[1,2,3,4,5]);assert.equal(result.paintAuthority,false);assert.equal(H(result.final),result.finalSha);
 assert.equal(await joinNativeGenericCarrierLayers({...args,parts:[...parts,parts[0]]}),null);
});

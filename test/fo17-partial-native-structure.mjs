// Existing fixed public original regression; no display or save authorization.
import assert from 'node:assert/strict';
import {PDFDocument,PDFName,PDFNumber,PDFRef} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {readNativePageResourceWitness} from '../src/pdf-native-resource-witness.mjs';
import {prepareFo17PartialNativeOmission,sameFo17ResourceClosure} from '../src/pdf-native-fo17-partial-omission.mjs';
const contracts=[{show:578,ordinal:106,offset:7279,length:36,keep:14},{show:607,ordinal:111,offset:7645,length:38,keep:5}];
const sourceSha='da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680';
const open=data=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
export async function proveFo17PartialNativeStructure(source,{page=1,spans=contracts}={}){
 const result=await prepareFo17PartialNativeOmission({source,sourceSha,pageNumber:page,open,OPS,spans});
 return result?.binding??null;
}
// Existing fixture gate invokes this only for the exact public original.
// The ordinary whole-show/resource admission remains fail-closed.
export async function verifyFo17PartialNativeFixture(source){
 const doc=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true});
 assert.equal(await readNativePageResourceWitness({document:doc,pageNumber:1,ordered:true}),null,'prior resource path must not be relaxed');
 assert.equal(await sameFo17ResourceClosure(doc,1),true);
 // Mutations of non-target CFF identity, target widths and an unrelated
 // original image stream dictionary must fail the full closure independently.
 const N=PDFName.of,resources=doc.getPage(0).node.Resources(),fonts=resources.lookup(N('Font')),cff=doc.context.lookup(PDFRef.of(661)),old=cff.get(N('Subtype'));
 cff.set(N('Subtype'),N('CIDFontType2'));assert.equal(await sameFo17ResourceClosure(doc,1),false);cff.set(N('Subtype'),old);
 const widths=fonts.lookup(N('TT4')).lookup(N('Widths')),width=widths.get(0);
 widths.set(0,PDFNumber.of(314));assert.equal(await sameFo17ResourceClosure(doc,1),false);widths.set(0,width);
 const image=resources.lookup(N('XObject')).lookup(N('Im0')),height=image.dict.get(N('Height'));
 image.dict.set(N('Height'),PDFNumber.of(230));assert.equal(await sameFo17ResourceClosure(doc,1),false);image.dict.set(N('Height'),height);
 assert.equal(await sameFo17ResourceClosure(doc,1),true);
 const actual=await prepareFo17PartialNativeOmission({source,sourceSha,pageNumber:1,open,OPS});
 const result=actual?.binding;
 assert.ok(actual?.bytes instanceof Uint8Array);
 const reopened=await PDFDocument.load(actual.bytes,{updateMetadata:false,throwOnInvalidObject:true});assert.equal(await sameFo17ResourceClosure(reopened,1),true);
 assert.ok(result,'exact partial raw operand source proof');
 assert.equal(result.rawShows,149);assert.equal(result.untouchedShows,147);
 assert.deepEqual(result.protectedGlyphs,[14,5]);assert.equal(result.protectedItems,2);assert.equal(result.unchangedItems,114);
 assert.deepEqual(result.omittedAdvances.map(n=>Number(n.toFixed(6))),[9181.5,8562.7]);
 assert.equal(result.paintAuthority,false);assert.equal(result.ownerApproved,false);assert.equal(result.automaticStore,false);
 const spans=contracts.map(c=>({show:c.show,ordinal:c.ordinal,offset:c.offset,length:c.length,keep:c.keep}));
 const changed=source.slice();changed[0]^=1;
 assert.equal(await proveFo17PartialNativeStructure(changed),null);
 assert.equal(await proveFo17PartialNativeStructure(source.slice(0,-1)),null);
 assert.equal(await prepareFo17PartialNativeOmission({source,sourceSha:'0'.repeat(64),pageNumber:1,open,OPS}),null);
 assert.equal(await prepareFo17PartialNativeOmission({source,sourceSha,pageNumber:1,open,OPS,signal:{aborted:true}}),null);
 const drift=source.slice();let changedDuringOpen=false;
 const driftOpen=data=>{if(!changedDuringOpen){changedDuringOpen=true;drift[0]^=1;}return open(data);};
 assert.equal(await prepareFo17PartialNativeOmission({source:drift,sourceSha,pageNumber:1,open:driftOpen,OPS}),null);assert.equal(changedDuringOpen,true);
 assert.equal(await proveFo17PartialNativeStructure(source,{page:2}),null);
 for(const replacement of [
  spans.slice(0,1),[spans[0],spans[0]],spans.toReversed(),
  [{...spans[0],offset:spans[0].offset+1},spans[1]],
  [{...spans[0],keep:0},spans[1]],
  [spans[0],{...spans[1],keep:4}],
  [spans[0],{...spans[1],show:spans[1].show+1}],
  [spans[0],{...spans[1],length:spans[1].length+1}],
 ])assert.equal(await proveFo17PartialNativeStructure(source,{spans:replacement}),null);
 // Regress the actual former admission defects on the fixed original.
 const freshSpans=()=>contracts.map(c=>({...c})),admit=(input,extra={})=>prepareFo17PartialNativeOmission({source:input,sourceSha,pageNumber:1,open,OPS,spans:freshSpans(),...extra});
 let getterCalls=0;const accessor=freshSpans();
 Object.defineProperty(accessor[0],'keep',{enumerable:true,get(){getterCalls++;return 14;}});
 assert.equal(await admit(source,{spans:accessor}),null);assert.equal(getterCalls,0);
 let serializeCalls=0;const forged=freshSpans();forged[0].keep=0;
 Object.defineProperty(forged[0],'toJSON',{value(){serializeCalls++;return freshSpans()[0];}});
 assert.equal(await admit(source,{spans:forged}),null);assert.equal(serializeCalls,0);
 const sparse=freshSpans();delete sparse[0];assert.equal(await admit(source,{spans:sparse}),null);
 for(const mutate of [
  x=>{x[0].keep=0;},
  x=>{x[0]={...x[0]};},
  x=>{x.reverse();},
  x=>{x.push({...x[0]});}
 ]){
  const live=freshSpans();let opens=0;
  const lateOpen=data=>{if(++opens===3)mutate(live);return open(data);};
  assert.equal(await admit(source,{spans:live,open:lateOpen}),null);assert.equal(opens,3);
 }
 // The digest wrapper runs only in this serial fixed-original fixture; it
 // changes the caller state during the final omitted-PDF hash, *after* the
 // digest is computed. The original implementation returned stale authority.
 for(const which of ['source','scope','abort']){
  const input=source.slice(),live=freshSpans(),controller=new AbortController();
  let reached=false;
  const proto=Object.getPrototypeOf(crypto.subtle),descriptor=Object.getOwnPropertyDescriptor(proto,'digest'),digest=descriptor.value;
  Object.defineProperty(proto,'digest',{...descriptor,value:async function(algorithm,data){
   const hash=await digest.call(this,algorithm,data);
   if(!reached&&data instanceof Uint8Array&&data.length!==input.length&&data[0]===37&&data[1]===80&&data[2]===68&&data[3]===70){
    reached=true;if(which==='source')input[0]^=1;else if(which==='scope')live[0].keep=0;else controller.abort();
   }
   return hash;
  }});
  try{assert.equal(await admit(input,{spans:live,signal:controller.signal}),null);assert.equal(reached,true);}
  finally{Object.defineProperty(proto,'digest',descriptor);}
 }
 return {positive:1,negative:27,untouchedShows:result.untouchedShows,protectedItems:result.protectedItems,unchangedItems:result.unchangedItems,paintAuthority:false};
}

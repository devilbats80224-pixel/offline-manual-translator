// Independent nonrender source proof. No page, text or image data is emitted.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {readNativePageResourceWitness,sameTelResourceClosure} from '../src/pdf-native-resource-witness.mjs';
import {exactTelOperatorGroups,prepareDisplayBoundPageOmission} from '../src/pdf-native-scoped-omission.mjs';
const N=PDFName.of,H=x=>createHash('sha256').update(x).digest('hex');
const edition='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03';
export async function proveTelAppnoteResources(source){
 assert.equal(H(source),edition);
 const load=()=>PDFDocument.load(new Uint8Array(source),{updateMetadata:false,throwOnInvalidObject:true});
 const doc=await load(),args={document:doc,pageNumber:1,ordered:true,scopedOriginalSha:edition};
 assert.equal(await readNativePageResourceWitness({...args,scopedOriginalSha:undefined}),null,'generic graphics remains strict');
 const proof=await readNativePageResourceWitness(args);
 assert.equal(proof?.exactTelResourceClosure,'12983decc02d77529f46ef0c4e6d5b020ade4c07d7c2e41e5af0ed5b4c501dfa');
 assert.equal(proof.decodedSha,'50f5b7a1a1fb1f131ecc84ecd6de4f88d8d812dfee8c78d05e294772449d25d1');
 assert.equal(proof.streams.length,8);
 assert.deepEqual(Object.keys(proof.graphics.images).sort(),['/Im0','/Im1','/Im2']);
 assert.deepEqual(Object.keys(proof.graphics.extStates).sort(),['/GS0','/GS1']);
 assert.ok(Object.values(proof.graphics.images).every(v=>v.kind==='masked-CMYK-image'&&!Object.hasOwn(v,'smask')));
 assert.ok(Object.values(proof.graphics.extStates).every(v=>v.kind==='nonneutral-ExtGState'&&!Object.hasOwn(v,'SA')));
 assert.equal(await sameTelResourceClosure(await PDFDocument.load(await doc.save({useObjectStreams:false}),{updateMetadata:false,throwOnInvalidObject:true}),1),true);
 for(const changed of [{pageNumber:2},{ordered:false},{scopedOriginalSha:'0'.repeat(64)},{expectedDecodedSha:'0'.repeat(64)}])
  assert.equal(await readNativePageResourceWitness({...args,...changed}),null);
 let negatives=4;
 for(const mutate of [
  (d,r)=>r.lookup(N('ExtGState')).lookup(N('GS0')).set(N('CA'),d.context.obj(.5)),
  (d,r)=>r.lookup(N('ExtGState')).set(N('GS0'),r.lookup(N('ExtGState')).get(N('GS1'))),
  (d,r)=>r.lookup(N('XObject')).lookup(N('Im0')).getContents()[0]^=1,
  (d,r)=>r.lookup(N('XObject')).lookup(N('Im0')).dict.lookup(N('SMask')).getContents()[0]^=1,
  (d,r)=>{const x=r.lookup(N('XObject'));x.lookup(N('Im0')).dict.set(N('SMask'),x.lookup(N('Im1')).dict.get(N('SMask')));},
  (d,r)=>r.set(N('Unexpected'),d.context.obj(true)),
  d=>{const c=d.getPage(0).node.get(N('Contents'));const a=c.get(0),b=c.get(1);c.set(0,b);c.set(1,a);},
  d=>d.context.lookup(d.getPage(0).node.get(N('Contents')).get(0)).getContents()[0]^=1
 ]){
  const d=await load();mutate(d,d.getPage(0).node.Resources());
  assert.equal(await readNativePageResourceWitness({...args,document:d}),null);negatives++;
 }
 const sets=[[391],[393,394,396],[398],[400],[402],[404,405,407]];
 assert.ok(exactTelOperatorGroups(sets));
 for(const altered of [sets.slice(1),[...sets,[409]],[...sets.slice(0,-1),[404,405,409]],
   [...sets.slice(0,-1),[404,407,405]],[sets[0],...sets.slice(0,-1)]]){assert.equal(exactTelOperatorGroups(altered),false);negatives++;}
 const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:0});
 const task=open(new Uint8Array(source)),targets=[];let expectedUnselected;
 try{
  const pdf=await task.promise,p=await pdf.getPage(1),list=await p.getOperatorList(),items=(await p.getTextContent()).items;
  assert.equal(pdf.numPages,7);assert.equal(p.rotate,0);
  const shows=list.fnArray.flatMap((op,i)=>op===OPS.showText?[i]:[]);
  assert.equal(shows.length,39);assert.deepEqual(shows.slice(26,36),sets.flat());assert.equal(shows[36],409);
  const selected=new Set(sets.flat()),readShow=(i)=>list.argsArray[i][0].filter(g=>typeof g!=='number').map(g=>g.unicode).join('');
  expectedUnselected=shows.filter(i=>!selected.has(i)).map(readShow).filter(Boolean).map(H);
  const normal=s=>s.normalize('NFC').replace(/\s/gu,'');
  for(const set of sets){
   const glyphs=set.flatMap(i=>list.argsArray[i][0].filter(g=>typeof g!=='number').map(g=>g.unicode)).join('');
   const matches=items.filter(i=>i.str&&normal(i.str)===normal(glyphs));assert.equal(matches.length,1);
   const row=matches[0],[,,,,x,y]=row.transform;
   targets.push({original:row.str,scope:[x-.25,y-row.height*.22-1,x+row.width+.25,y+row.height*.88+1]});
  }
 }finally{await task.destroy();}
 // The exact original is above the ordinary 8 MiB budget; only this
 // source-bound nonrender omission may proceed, with all original slots.
 assert.equal(source.length,14783623);assert.equal(H(source),edition);
 const request={source:new Uint8Array(source),sourceSha:edition,pageNumber:1,displayRotation:0,targets,OPS,open};
 const phases=[],omitted=await prepareDisplayBoundPageOmission({...request,onStage:x=>phases.push(x)});
 assert.deepEqual(phases,['source-seal','native-transcript','raw-slot-probe','numeric-omission','native-omission-proved']);
 assert.equal(omitted?.binding?.operators,10);
 assert.deepEqual(omitted.binding.scopes,targets.map(t=>t.scope));
 assert.equal(await sameTelResourceClosure(await PDFDocument.load(omitted.bytes,{updateMetadata:false,throwOnInvalidObject:true}),1),true);
 const after=open(omitted.bytes.slice());
 try{const pdf=await after.promise,p=await pdf.getPage(1),list=await p.getOperatorList();
  const actual=list.fnArray.flatMap((op,i)=>op===OPS.showText?[list.argsArray[i][0].filter(g=>typeof g!=='number').map(g=>g.unicode).join('')]:[]).filter(Boolean).map(H);
  assert.deepEqual(actual,expectedUnselected,'all 29 unselected native show readings, including adjacent 409, unchanged');
 }finally{await after.destroy();}
 let opened=0;
 const wrong=request.source.slice();wrong[0]^=1;
 for(const altered of [{source:wrong},{sourceSha:'0'.repeat(64)},{source:new Uint8Array(source.length+1)},{targets:targets.slice(1)},
  {sourceSha:undefined},{pageNumber:2},{displayRotation:90}]){
  assert.equal(await prepareDisplayBoundPageOmission({...request,...altered,
   open:()=>{opened++;throw Error('foreign oversize must not open');}}),null);negatives++;
 }
 assert.equal(opened,0);
 assert.equal(await prepareDisplayBoundPageOmission({...request,targets:[...targets.slice(0,-1),targets[0]]}),null);negatives++;
 // Actual source-bound asynchronous target custody: the geometry that was
 // selected and proved must be exactly the geometry returned in the receipt.
 for(const [phase,change] of [
  ['numeric-omission',a=>{a[0].scope[0]=-5000;}],
  ['native-omission-proved',a=>{a[0].original+=' stale';}],
  ['raw-slot-probe',a=>{a[1]=a[0];}],
  ['native-transcript',a=>{a.reverse();}],
  ['source-seal',a=>{a.push(a[0]);}],
  ['native-omission-proved',a=>{a[0].scope=a[0].scope.slice();}],
 ]){
  const a=structuredClone(targets);
  assert.equal(Boolean(await prepareDisplayBoundPageOmission({...request,targets:a,onStage:p=>{if(p===phase)change(a);}})),false,phase);
  negatives++;
 }
 const asyncTargets=structuredClone(targets);
 const pending=prepareDisplayBoundPageOmission({...request,targets:asyncTargets});
 asyncTargets[0].scope[1]-=1000;
 assert.equal(Boolean(await pending),false,'mutation while source hash is pending');negatives++;
 const late=structuredClone(targets);let reads=0;
 const lateResult=await prepareDisplayBoundPageOmission({...request,targets:late,open:data=>{
  const task=open(data);if(++reads===3)queueMicrotask(()=>{late[0].scope[2]+=1000;});return task;
 }});
 assert.equal(reads,3,'mutation during actual final native readback');
 assert.equal(Boolean(lateResult),false);negatives++;
 let gets=0;
 for(const which of ['row','scope','coordinate','original']){
  const a=structuredClone(targets);
  const getter=(obj,k)=>{const old=obj[k];Object.defineProperty(obj,k,{get(){gets++;return old;},configurable:true});};
  if(which==='row')getter(a,0);else if(which==='scope')getter(a[0],'scope');
  else if(which==='coordinate')getter(a[0].scope,0);else getter(a[0],'original');
  assert.equal(Boolean(await prepareDisplayBoundPageOmission({...request,targets:a})),false,which);negatives++;
 }
 assert.equal(gets,0,'target accessors never invoked');
 return {resourceRefs:29,rawResourceBytes:249884,rawStreams:8,groups:6,selected:10,unselected:29,adjacent409Protected:true,negatives,omission:true,paint:false};
}

// Powered by authenticated original PDF source and pinned glyph outlines,
// not browser pixels or an OCR/model reply. No changes to physical output.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {splitClipNativeSource} from '../src/native-split-clip-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyNativeSplitClipSourceFixture(root){
 const file=path.join(root,'fixtures','foamtec-04.pdf');assert.equal(await realpath(file),file);
 const bytes=await readFile(file);assert.equal(H(bytes),'d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c');
 assert.equal(H(await readFile(path.join(root,'manifest.json'))),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 let positive=0,negative=0,held=0;
 const known=[
 [5,11,'fba30a60e5e4e0edd9faf21c2f6f9e234bcee1ea92ba4065dbcab539b8b623be','6201111b83a0cb5b0922cb37cc442b9a40e24e3b1ce100a4bb204f4c63fd2ac0',[193,229],[11,12]],
 [6,4,'8e576ef1af1a383fb14cb0b29d316776b33662d763827c014563361fab5866eb','a24e10fde71a121ae709d6d866e36dfce91ce464e196f718721d848cbd56d24d',[84,120],[3,4]],
 [10,4,'0745a4861df95e22da16eacb5f93cc5b8cae109978719ac25727984a7cf852a5','e0cb800a5ccda4cb1b2ad7990de082aaa1e40e771898c0bcb28fcb23c261e422',[84,119],[3,4]]
 ];
 const others=[[2,10],[3,8],[3,13],[4,11],[5,15],[6,9],[7,5],[8,9],[9,22],[10,12],[11,5],[11,16], [1,9],[7,7],[7,8],[8,11],[8,12],[9,24],[9,25],[10,14],[10,15],[11,18],[11,19]];
 try{const doc=await task.promise;
 for(const [p,o,oldSha,newSha,ops,rawIds] of [...known,...others]){
  const pg=await doc.getPage(p),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS}),unit=section.units[o-1];
  const input={unit,items:raw.items,list,OPS,rotation:pg.rotate,resolveFont:id=>pg.commonObjs.get(id),resolvePath:(f,c)=>pg.commonObjs.get(f.loadedName+'_path_'+c).path};
  const proof=splitClipNativeSource(input);
  if(!ops){assert.ok(proof===null,"held source");held++;continue;}
  assert.ok(proof&&proof.sourceOnly&&!proof.paintAuthority&&!proof.automaticStore);assert.equal(H(unit.orig),oldSha);assert.equal(H(proof.source),newSha);assert.ok(proof.source!==unit.orig);
  assert.deepEqual(proof.operators,ops);assert.deepEqual(proof.rawIndices,rawIds);assert.ok(unit.orig===proof.originalSource);positive++;
  const reject=patch=>{assert.ok(splitClipNativeSource({...input,...patch})===null,"invalid source proof");negative++;};
  const changed=structuredClone(list);const g=changed.argsArray[ops[1]][0].slice(),n=g.findIndex(x=>typeof x==="object");g[n]={...g[n],width:g[n].width+.01};changed.argsArray[ops[1]]=[g];reject({list:changed});
  const foreign=structuredClone(raw.items);foreign[rawIds[1]].transform[4]+=.001;reject({items:foreign});
  const gap=structuredClone(list);let clip=ops[1]-1;while(gap.fnArray[clip]!==OPS.constructPath)clip--;const rect=gap.argsArray[clip][2],shape=gap.argsArray[clip][1][0];rect[0]+=.5;shape[1]=shape[10]=rect[0];reject({list:gap});
  reject({resolvePath:()=>null});reject({resolveFont:()=>null});
  reject({resolvePath:(f,c)=>{const q=input.resolvePath(f,c).slice();q[1]+=10;return q;}});
  reject({items:[...raw.items,raw.items[rawIds[0]]]});
 }
 }finally{await task.destroy();}
 assert.equal(positive,3);assert.equal(negative,21);assert.equal(held,23);
 return {positive,negative,held,sourceOnly:true,actualPaint:false,automaticStore:false};
}

// Runtime path uses normal active PDF extraction, then a fresh source-only
// outline realm just for structurally matching pages. Never render a PDF.
export async function verifyNativeSplitClipRuntimeFixture(root){
 const {captureSplitClipNativePage,bindSplitClipNativePage,splitClipCandidateUnits,prepareSplitClipNativeInputs,readSplitClipNativeInput,splitClipHeldPhysicalDraft,translateSplitClipLogicalInput}=await import('../src/native-split-clip-runtime.mjs');
 const file=path.join(root,'fixtures','foamtec-04.pdf'),bytes=await readFile(file),edition=H(bytes);
 assert.equal(edition,'d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c');
 const base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS},active=getDocument({...base,data:new Uint8Array(bytes)});
 const sections=[],candidatePages=new Map();
 let openCount=0,closeCount=0,positive=0,held=0;
 try{
  const pdf=await active.promise;
  for(let p=1;p<=pdf.numPages;p++){
   const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});
   sections.push(section);
   if([5,6,10].includes(p)){
    const token=captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS});
    assert.ok(token);candidatePages.set(p,token);
   }
   pg.cleanup();
  }
  const doc={fileDigest:edition,sections},revision=['source-revision'];let live=true,currentRevision=revision;
  for(const token of candidatePages.values())assert.equal(bindSplitClipNativePage(token,doc,edition),true);
  const open=(data,options)=>{
   assert.equal(options.disableFontFace,true);assert.equal(options.useSystemFonts,false);
   openCount++;const t=getDocument({...base,...options,data});return {promise:t.promise,destroy(){closeCount++;return t.destroy();}};
  };
  const args=p=>({candidate:candidatePages.get(p),doc,section:sections[p-1],edition,source:new Uint8Array(bytes),OPS,open,revision,readRevision:()=>currentRevision,current:()=>live});
  for(const [p,o,expected] of [[5,11,'6201111b83a0cb5b0922cb37cc442b9a40e24e3b1ce100a4bb204f4c63fd2ac0'],[6,4,'a24e10fde71a121ae709d6d866e36dfce91ce464e196f718721d848cbd56d24d'],[10,4,'e0cb800a5ccda4cb1b2ad7990de082aaa1e40e771898c0bcb28fcb23c261e422']]){
   const section=sections[p-1],unit=section.units[o-1],before=unit.orig;
   assert.ok(splitClipCandidateUnits(candidatePages.get(p),doc,section).includes(unit));
   const tokens=await prepareSplitClipNativeInputs(args(p));
   const token=tokens.find(t=>readSplitClipNativeInput(t,doc,p,unit));assert.ok(token);
   const reading=readSplitClipNativeInput(token,doc,p,unit);
   assert.equal(reading.sourceSHA,expected);assert.equal(reading.originalSourceSHA,H(before));assert.equal(reading.oldMemoryEligible,false);
   assert.equal(reading.paintAuthority,false);assert.equal(reading.automaticStore,false);
   assert.equal(unit.orig,before);assert.equal(unit.tr,null);
   assert.ok(splitClipHeldPhysicalDraft(unit,token,doc,p).a.untranslated);
   assert.equal(splitClipHeldPhysicalDraft(unit,token,doc,p).a.text,before);
   assert.equal(await translateSplitClipLogicalInput(token,doc,p,unit,{terms:new Map(),context:{documentDigest:edition,sourcePage:p,nativePageLines:section.units.map(u=>u.text)},current:()=>true,translate:()=>{throw Error('short fragment must not call provider');}}),null);
   assert.equal(readSplitClipNativeInput({},doc,p,unit),null);
   assert.equal(readSplitClipNativeInput(token,{...doc},p,unit),null);
   assert.equal(readSplitClipNativeInput(token,doc,p,{...unit}),null);
   currentRevision=['new'];assert.equal(readSplitClipNativeInput(token,doc,p,unit),null);
   currentRevision=revision;assert.equal(readSplitClipNativeInput(token,doc,p,unit),null,'observed stale input must not resurrect');
   positive++;
  }
  const beforeOpen=openCount;
  for(const invalid of [
   {...args(5),candidate:{}},{...args(5),doc:{...doc}},{...args(5),edition:'a'.repeat(64)},{...args(5),section:sections[5]},{...args(5),current:()=>false},
  ]){assert.deepEqual(await prepareSplitClipNativeInputs(invalid),[]);held++;}
  const ac=new AbortController();ac.abort();assert.deepEqual(await prepareSplitClipNativeInputs({...args(5),signal:ac.signal}),[]);held++;
  assert.equal(openCount,beforeOpen);
  assert.deepEqual(await prepareSplitClipNativeInputs({...args(5),source:new Uint8Array(bytes.length)}),[]);held++;
  assert.equal(openCount,beforeOpen);
  // Late cancellation during the fresh realm download/open retires it.
  const aborter=new AbortController();
  const aborted=await prepareSplitClipNativeInputs({...args(5),signal:aborter.signal,open(data,options){const t=open(data,options);aborter.abort();return t;}});
  assert.deepEqual(aborted,[]);held++;
  const missing=await prepareSplitClipNativeInputs({...args(5),open(data,options){
   const t=open(data,options);return {destroy:t.destroy,promise:t.promise.then(pdf=>new Proxy(pdf,{get(target,key){
    if(key==='getPage')return async p=>new Proxy(await target.getPage(p),{get(page,k){
      if(k==='commonObjs'){const original=page.commonObjs;return {has:id=>!id.includes('_path_')&&original.has(id),get:id=>original.get(id)};}
      const value=Reflect.get(page,k,page);return typeof value==='function'?value.bind(page):value;
    }});
    const v=Reflect.get(target,key,target);return typeof v==='function'?v.bind(target):v;
   }}))};
  }});
  assert.deepEqual(missing,[]);held++;
  const changed=await prepareSplitClipNativeInputs({...args(5),open(data,options){const t=open(data,options);currentRevision=['drift'];return t;}});
  assert.deepEqual(changed,[]);currentRevision=revision;held++;
  assert.equal(openCount,closeCount);
 }finally{await active.destroy();}
 return {positive,held,openCount,closeCount,sourceOnly:true,actualPaint:false,automaticStore:false,oldMemoryEligible:false};
}

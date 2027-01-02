// Source-only actual original proof. No source text, glyph data, or output
// pixels emitted. Distinct physical owners and held fragments stay intact.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {repeatedNativeGlyphLogicalSource} from '../src/native-repeated-glyph-logical-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const overOld='656486f558ea6ec31674fe06c2653bda0035199ce5dbeefdea7386d722959981',overNew='61c49740560a30d016dd0acaaf50c96ee1be2be1f4da55816c921c1cec4b94f9';
const whole=[
 [2,10,[233,235,237]],[3,13,[300,302,304]],[4,11,[251,253,255]],[5,15,[311,313,315]],[6,9,[233,235,237]],
 [7,5,[206,208,210]],[8,9,[240,242,244]],[9,22,[299,301,303]],[10,12,[245,247,249]],[11,16,[301,303,305]]
].map(([p,o,ops])=>[p,o,'overprint',overOld,overNew,ops]);
whole.push([3,8,'multi-clip','97e43b48416e747087fb238aa704741123d4c3674aac86166f433527daf31575','17ca1f899345a13cadc8a9078d84a80566c4f94778e955e960cea393805cbbd6',[159,196,203,211]]);
const held=[[11,5],[1,9],[7,7],[7,8],[8,11],[8,12],[9,24],[9,25],[10,14],[10,15],[11,18],[11,19],[5,11],[6,4],[10,4]];
export async function verifyNativeRepeatedGlyphLogicalSourceFixture(root){
 const file=path.join(root,'fixtures','foamtec-04.pdf');assert.equal(await realpath(file),file);
 const bytes=await readFile(file);assert.equal(H(bytes),'d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c');
 assert.equal(H(await readFile(path.join(root,'manifest.json'))),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 let overprint=0,multiClip=0,negative=0,heldCount=0;
 try{const doc=await task.promise;for(const[p,o,kind,before,after,ops] of [...whole,...held]){
  const pg=await doc.getPage(p),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS}),unit=section.units[o-1];
  const input={unit,items:raw.items,list,OPS,rotation:pg.rotate,kind,resolveFont:id=>pg.commonObjs.get(id),resolvePath:(f,c)=>pg.commonObjs.get(f.loadedName+'_path_'+c).path};
  if(!kind){for(const k of ['overprint','multi-clip'])assert.ok(repeatedNativeGlyphLogicalSource({...input,kind:k})===null,'held source');heldCount++;continue;}
  const q=repeatedNativeGlyphLogicalSource(input);assert.ok(q&&q.sourceOnly&&!q.paintAuthority&&!q.automaticStore&&!q.reusePreviousMemory);
  assert.equal(H(unit.orig),before);assert.equal(q.previousSourceSHA,before);assert.equal(q.sourceSHA,after);assert.equal(H(q.source),after);assert.deepEqual(q.operators,ops);
  if(kind==='overprint')overprint++;else multiClip++;
  const deny=patch=>{assert.ok(repeatedNativeGlyphLogicalSource({...input,...patch})===null,'invalid repeated source');negative++;};
  deny({kind:kind==='overprint'?'multi-clip':'overprint'});deny({resolveFont:()=>null});deny({resolvePath:()=>null});
  deny({items:[...raw.items,raw.items[q.rawIndices[0]]]});
  const rawDrift=structuredClone(raw.items);rawDrift[q.rawIndices[1]].transform[5]+=.05;deny({items:rawDrift});
  const glyphDrift=structuredClone(list),g=glyphDrift.argsArray[ops.at(-1)][0].slice(),idx=g.findIndex(x=>typeof x==='object');g[idx]={...g[idx],width:g[idx].width+1};glyphDrift.argsArray[ops.at(-1)]=[g];deny({list:glyphDrift});
  const stateDrift=structuredClone(list);
  if(kind==='overprint')stateDrift.argsArray[ops[1]-1]=[stateDrift.argsArray[ops[1]-1][0]+1];
  else{let n=ops[1];while(stateDrift.fnArray[n]!==OPS.constructPath)n--;const r=stateDrift.argsArray[n][2],p=stateDrift.argsArray[n][1][0];r[0]+=.5;p[1]=p[10]=r[0];}
  deny({list:stateDrift});
  const unknownSuffix=structuredClone(list);unknownSuffix.fnArray.push(OPS.setGState);unknownSuffix.argsArray.push([[['unverified',1]]]);deny({list:unknownSuffix});
  // Later authored text absent from caller's independent native item array
  // cannot be ignored merely because it follows the originally selected pair.
  const suffix=structuredClone(list),rawItem=raw.items[q.rawIndices[0]],glyph=structuredClone(list.argsArray[ops[0]][0]);
  suffix.fnArray.push(OPS.beginText,OPS.setFont,OPS.setTextMatrix,OPS.showText,OPS.endText);
  suffix.argsArray.push(null,[rawItem.fontName,1],[Float32Array.from(rawItem.transform)],[glyph],null);deny({list:suffix});
  const nestedSuffix=structuredClone(list);nestedSuffix.fnArray.push(OPS.save,OPS.transform,OPS.beginText,OPS.setFont,OPS.setTextMatrix,OPS.showText,OPS.endText,OPS.restore);nestedSuffix.argsArray.push(null,[1,0,0,1,0,0],null,[rawItem.fontName,1],[Float32Array.from(rawItem.transform)],[glyph],null,null);deny({list:nestedSuffix});
  const malformedSuffix=structuredClone(list);malformedSuffix.fnArray.push(OPS.setFlatness);malformedSuffix.argsArray.push([101]);deny({list:malformedSuffix});
  const vectorSuffix=structuredClone(list),l=Math.fround(rawItem.transform[4]-rawItem.height*.5),b=Math.fround(rawItem.transform[5]+rawItem.width*.4),r=Math.fround(l+1),t=Math.fround(b+1);
  vectorSuffix.fnArray.push(OPS.setFillRGBColor,OPS.constructPath);vectorSuffix.argsArray.push(['#000000'],[OPS.fill,[Float32Array.from([0,l,b,1,r,b,1,r,t,1,l,t,4])],Float32Array.from([l,b,r,t])]);deny({list:vectorSuffix});
  let firstPath=null,pathCalls=0;
  deny({resolvePath:(f,c)=>{pathCalls++;const next=input.resolvePath(f,c).slice();if(!firstPath)firstPath=next;else firstPath[1]+=.1;return next;}});
  assert.equal(pathCalls,2);
  let fontRef=null,fontMatrix=null,fontOld=null,fontCalls=0;
  try{deny({resolvePath:(f,c)=>{fontCalls++;if(fontCalls===2){fontRef=f;fontMatrix=f.fontMatrix;fontOld=fontMatrix[0];fontMatrix[0]=fontOld+.001;}return input.resolvePath(f,c);}});assert.equal(fontCalls,2);}
  finally{if(fontRef)fontMatrix[0]=fontOld;}
  const old=unit.boxes[0].x;let calls=0;
  try{deny({resolvePath:(f,c)=>{calls++;unit.boxes[0].x=calls===1?old+1:old;return input.resolvePath(f,c);}});assert.equal(calls,1);}
  finally{unit.boxes[0].x=old;}
  assert.equal(repeatedNativeGlyphLogicalSource(input)?.sourceSHA,after);
 }}finally{await task.destroy();}
 assert.equal(overprint,10);assert.equal(multiClip,1);assert.equal(negative,165);assert.equal(heldCount,15);
 return {overprint,multiClip,negative,held:heldCount,sourceOnly:true,actualPaint:false,automaticStore:false};
}

// Exercise the same private runtime adapter as the installed layout; the
// already reviewed helper above supplies independent source/operator pins.
export async function verifyNativeRepeatedGlyphRuntimeFixture(root){
 const {captureSplitClipNativePage,bindSplitClipNativePage,splitClipCandidateUnits,prepareSplitClipNativeInputs,readSplitClipNativeInput,translateSplitClipLogicalInput,splitClipHeldPhysicalDraft,readSplitClipPrintedManufacturer}=await import('../src/native-split-clip-runtime.mjs');
 const file=path.join(root,'fixtures','foamtec-04.pdf');assert.equal(await realpath(file),file);
 const bytes=await readFile(file),edition=H(bytes);
 assert.equal(edition,'d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c');
 assert.equal(H(await readFile(path.join(root,'manifest.json'))),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS};
 const active=getDocument({...base,data:new Uint8Array(bytes),disableFontFace:false});
 const sections=[],pages=new Map(),revision=['current-source'];let readRevision=revision,opens=0,closes=0,positive=0,held=0,providerCalls=0,literals=0,fragmentHeld=0;
 try{
  const pdf=await active.promise;
  for(let p=1;p<=pdf.numPages;p++){
   const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});
   sections.push(section);
   if(whole.some(row=>row[0]===p)){const token=captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS});assert.ok(token);pages.set(p,token);}
   pg.cleanup();
  }
  const doc={fileDigest:edition,sections};
  for(const t of pages.values())assert.equal(bindSplitClipNativePage(t,doc,edition),true);
  const open=(data,opts)=>{assert.equal(opts.disableFontFace,true);opens++;const task=getDocument({...base,...opts,data});return {promise:task.promise,destroy(){closes++;return task.destroy();}};};
  for(const [p,candidate] of pages){
   const section=sections[p-1],args={candidate,doc,section,edition,source:new Uint8Array(bytes),OPS,open,revision,readRevision:()=>readRevision,current:()=>true};
   const tokens=await prepareSplitClipNativeInputs(args);
   for(const [,o,kind,before,after,ops] of whole.filter(row=>row[0]===p)){
    const unit=section.units[o-1];
    assert.ok(splitClipCandidateUnits(candidate,doc,section).includes(unit),'original structural row held');
    const token=tokens.find(t=>readSplitClipNativeInput(t,doc,p,unit)),proof=readSplitClipNativeInput(token,doc,p,unit);
    assert.ok(proof,'actual repeated source runtime proof');assert.equal(proof.kind,kind);assert.equal(proof.sourceRole,'label-or-incomplete');
    assert.equal(proof.sourceSHA,after);assert.equal(proof.originalSourceSHA,before);assert.deepEqual(proof.operators,ops);assert.equal(H(unit.orig),before);
    assert.equal(proof.paintAuthority,false);assert.equal(proof.automaticStore,false);assert.equal(proof.oldMemoryEligible,false);
    assert.equal(splitClipHeldPhysicalDraft(unit,token,doc,p).a.text,unit.orig);assert.equal(splitClipHeldPhysicalDraft(unit,null,doc,p).a.untranslated,true);
    assert.equal(unit.tr,null);
    const terms=new Map([['amat','AMAT']]),literal=readSplitClipPrintedManufacturer(token,doc,p,unit,terms);
    if(kind==='overprint'){assert.equal(literal?.role,'verified-printed-manufacturer-literal');assert.equal(literal.sourceSHA,after);assert.equal(literal.paintAuthority,false);assert.equal(literal.automaticStore,false);literals++;}
    else{assert.equal(literal,null);fragmentHeld++;}
    assert.equal(readSplitClipPrintedManufacturer(token,doc,p,unit,new Map([['amat','非核准用語']])),null);
    assert.equal(readSplitClipPrintedManufacturer({},doc,p,unit,terms),null);
    assert.equal(readSplitClipPrintedManufacturer(token,doc,p,section.units[o-2],terms),null);
    assert.equal(await translateSplitClipLogicalInput(token,doc,p,unit,{terms:new Map(),context:{documentDigest:edition,sourcePage:p,nativePageLines:section.units.map(u=>u.text)},current:()=>true,translate:()=>{providerCalls++;return '不得推論';}}),null);
    for(const foreign of [()=>readSplitClipNativeInput({},doc,p,unit),()=>readSplitClipNativeInput(token,{...doc},p,unit),()=>readSplitClipNativeInput(token,doc,p,{...unit}),()=>readSplitClipNativeInput(token,doc,p+1,unit)]){assert.equal(foreign(),null);held++;}
    positive++;
   }
   // Actual prior native context change and ABA cannot resurrect literal.
   if(p===2){
    const o=whole.find(row=>row[0]===p)[1],unit=section.units[o-1],prior=section.units[o-2],token=tokens.find(t=>readSplitClipNativeInput(t,doc,p,unit)),terms=new Map([['amat','AMAT']]),old=prior.orig;
    try{prior.orig='foreign manufacturer';assert.equal(readSplitClipPrintedManufacturer(token,doc,p,unit,terms),null);}
    finally{prior.orig=old;}
    assert.equal(readSplitClipPrintedManufacturer(token,doc,p,unit,terms),null);
   }
   readRevision=['changed'];for(const [,o] of whole.filter(row=>row[0]===p)){
    const unit=section.units[o-1];assert.equal(tokens.some(t=>readSplitClipNativeInput(t,doc,p,unit)),false);held++;
   }
   readRevision=revision;for(const [,o] of whole.filter(row=>row[0]===p)){
    assert.equal(tokens.some(t=>readSplitClipNativeInput(t,doc,p,section.units[o-1])),false);held++;
   }
  }
 }finally{await active.destroy();}
 assert.equal(positive,11);assert.equal(literals,10);assert.equal(fragmentHeld,1);assert.equal(held,66);assert.equal(providerCalls,0);assert.equal(opens,10);assert.equal(closes,opens);
 return {positive,held,literals,fragmentHeld,providerCalls,opens,closes,sourceOnly:true,actualPaint:false,automaticStore:false};
}

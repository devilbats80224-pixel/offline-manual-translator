import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {PDFDocument,PDFArray,PDFName,PDFRawStream} from 'pdf-lib';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeDisplayFrame,artworkLiteralsMatch} from '../src/native-artwork-source.mjs';
import {pdfVectorMarks} from '../src/pdf-style.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {telCompositeEdition,telCompositeScopes,telCompositeProtectedNeighbor} from '../src/public-tel-composite.mjs';
import * as omission from '../src/pdf-native-scoped-omission.mjs';
import {sameTelResourceClosure} from '../src/pdf-native-resource-witness.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x));
const sets=[[391],[393,394,396],[398],[400],[402],[404,405,407],[409,411,413]];
const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:0});
const sourceHash='05835ccb253f5efd06b65dbe4955b4976a2bb40d942e6653700062b56bf5dc13',targetHash='7b494f9b0023807580a83ef87aaacd4a666bc18b882cbff91698393f1bec0fdc';
function white(list){const mark=pdfVectorMarks(list,OPS).find(x=>x.pathIndex===3);assert.deepEqual(mark?.box,[0,0,612,792]);assert.equal(mark?.ink,'#ffffff');assert.equal(list.fnArray[3],OPS.constructPath);assert.equal(J(list.argsArray[3]),'134672a201451110470f040ce68b734228d1410688e981707e6bce2ee299a0e6');}
function otherPages(doc){const k=PDFName.of('Contents');return doc.getPages().slice(1).map(p=>{const c=p.node.get(k),refs=c instanceof PDFArray?c.asArray():[c];return [p.node.toString(),refs.map(ref=>{const s=doc.context.lookup(ref);assert.ok(s instanceof PDFRawStream);return [ref.toString(),s.dict.toString(),H(s.getContents())];})];});}
export async function proveTelSeventhOwner(source){
 assert.equal(H(source),telCompositeEdition);
 const task=open(source.slice());const targets=[];let originalShowSHA,targetText,nonselected,whiteOriginal;
 try{
  const pdf=await task.promise,p=await pdf.getPage(1),raw=await p.getTextContent(),list=await p.getOperatorList(),{section}=await extractNativePdfPageText({pg:p,raw,view:p.getViewport({scale:1}),p:1,OPS});
  assert.equal(pdf.numPages,7);assert.equal(p.rotate,0);white(list);whiteOriginal=J(list.argsArray[3]);
  const glyphs=i=>list.argsArray[i][0].filter(g=>typeof g!=='number').map(g=>g.unicode).join('');
  const norm=s=>s.normalize('NFC').replace(/\s/gu,'');
  const scopes=[...telCompositeScopes,telCompositeProtectedNeighbor];
  for(const [i,group] of sets.entries()){const full=group.map(glyphs).join(''),matches=raw.items.filter(r=>r.str&&norm(r.str)===norm(full));assert.equal(matches.length,1);targets.push({original:matches[0].str,scope:scopes[i].slice()});}
  const unit=section.units[14],lines=section.units.map(u=>u.orig);
  assert.equal(H(unit.orig),sourceHash);assert.equal(targets[6].original,unit.orig);
  let calls=0;const reading=await renderText(unit.orig,parseGlossary(defaultTerms('fab')),()=>{calls++;throw Error('no inference');},{nativePageLines:lines,documentDigest:telCompositeEdition,sourcePage:1,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:true});
  assert.equal(calls,0);assert.equal(H(reading.text),targetHash);assert.equal(reading.verifiedProcedure,true);targetText=reading.text;assert.ok(artworkLiteralsMatch(unit.orig,targetText));
  const frame=nativeDisplayFrame({source:unit.orig,target:targetText,box:unit.boxes[0],items:raw.items,list,ops:OPS,viewport:p.getViewport({scale:2}),rotation:0});
  assert.deepEqual(frame?.frame.group??[frame?.frame.only],sets[6]);assert.equal(frame.ink,'#2c2e35');
  const selected=new Set(sets.flat()),shows=list.fnArray.flatMap((v,i)=>v===OPS.showText?[i]:[]);assert.equal(shows.length,39);
  nonselected=shows.filter(i=>!selected.has(i)).map(i=>H(glyphs(i)));assert.equal(nonselected.length,26);
  originalShowSHA=J(shows.map(i=>H(glyphs(i))));
 }finally{await task.destroy();}
 const request={source,sourceSha:telCompositeEdition,pageNumber:1,displayRotation:0,targets,OPS,open},phases=[];
 assert.equal(await omission.prepareDisplayBoundPageOmission(request),null,'ordinary six-owner path rejects seven');
 assert.equal(typeof omission.prepareTelSeventhOwnerOmission,'function','explicit new transaction only');
 const proof=await omission.prepareTelSeventhOwnerOmission({...request,seventhTarget:targetText,onStage:s=>phases.push(s)});
 assert.ok(proof);assert.equal(proof.binding.operators,13);assert.deepEqual(proof.binding.scopes,targets.map(x=>x.scope));assert.equal(proof.binding.sourceOnly,true);assert.equal(proof.binding.paintAuthority,false);
 const original=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),afterDoc=await PDFDocument.load(proof.bytes,{updateMetadata:false,throwOnInvalidObject:true});
 assert.deepEqual(otherPages(afterDoc),otherPages(original));assert.equal(await sameTelResourceClosure(afterDoc,1),true);
 const after=open(proof.bytes.slice());
 try{const pdf=await after.promise,p=await pdf.getPage(1),list=await p.getOperatorList();white(list);assert.equal(J(list.argsArray[3]),whiteOriginal);const actual=list.fnArray.flatMap((op,i)=>op===OPS.showText?[list.argsArray[i][0].filter(g=>typeof g!=='number').map(g=>g.unicode).join('')]:[]).filter(Boolean).map(H);assert.deepEqual(actual,nonselected);}finally{await after.destroy();}
 let negatives=1;
 for(const bad of [{seventhTarget:targetText+'!'}, {targets:targets.slice(0,6)}, {targets:[...targets.slice(0,6),targets[0]]},{targets:[...targets.slice(0,6),{...targets[6],scope:targets[6].scope.map(v=>v+1)}]},{targets:[...targets.slice(0,6),{...targets[6],original:targets[6].original+'!'}]},{pageNumber:2},{displayRotation:90}]){
  assert.equal(await omission.prepareTelSeventhOwnerOmission({...request,seventhTarget:targetText,...bad}),null);negatives++;
 }
 const changed=structuredClone(targets);assert.equal(await omission.prepareTelSeventhOwnerOmission({...request,targets:changed,seventhTarget:targetText,onStage:s=>{if(s==='numeric-omission')changed[6].scope[1]-=1;}}),null);negatives++;
 const staleTarget={...request,seventhTarget:targetText,onStage:s=>{if(s==='native-omission-proved')staleTarget.seventhTarget+='!';}};
 assert.equal(await omission.prepareTelSeventhOwnerOmission(staleTarget),null);negatives++;
 const staleSource=source.slice();assert.equal(await omission.prepareTelSeventhOwnerOmission({...request,source:staleSource,seventhTarget:targetText,onStage:s=>{if(s==='native-omission-proved')staleSource[0]^=1;}}),null);negatives++;
 let gets=0;for(const key of ['original','scope']){
  const foreign=structuredClone(targets),row=foreign[6],v=row[key];Object.defineProperty(row,key,{get(){gets++;return v}});
  assert.equal(await omission.prepareTelSeventhOwnerOmission({...request,targets:foreign,seventhTarget:targetText}),null);negatives++;
 }
 assert.equal(gets,0);
 return {sourceOnly:true,paintAuthority:false,groups:7,selected:13,nonselected:26,whitePath:true,otherPages:6,negative:negatives,originalShowSHA};
}

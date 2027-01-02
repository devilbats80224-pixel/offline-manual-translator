// Exact publisher original, source-only native paragraph group omission.
// Synthetic width measurement is not actual signed-font or target evidence.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText,readNativeSeedLegacyOwnerMap} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument} from '../src/native-item-ownership.mjs';
import {nativeSemanticGroupsForPage} from '../src/source-semantic-group.mjs';
import {prepareNativeParagraphPhysicalSource,nativeParagraphPhysicalSourceCurrent,probeNativeParagraphFlow} from '../src/native-paragraph-physical-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),edition='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042';
const expected=[
 {members:[1,2],sourceSHA:'f6a16a6cf37d1dfbb83278450345c639e587407dbe7b40ed15737632652d6039',lines:12,operators:54,protectedConflicts:[3,4]},
 {members:[4],historicalMembers:[4,5],sourceSHA:'f18d1bb97519ec669a5a54fb44473c0df33640a8a317face78172107a359d9bd',lines:9,operators:26,protectedConflicts:[2,3]}
];
export async function verifyNativeParagraphPhysicalSourceFixture(root){
 root=await realpath(root);assert.equal(H(await readFile(join(root,'manifest.json'))),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const file=join(root,'fixtures','asml-cornell-stepper-training.pdf');assert.equal(await realpath(file),file);
 const source=new Uint8Array(await readFile(file));assert.equal(H(source),edition);
 const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,fontExtraProperties:true,verbosity:VerbosityLevel.ERRORS});
 const task=open(source.slice()),pdf=await task.promise;let negatives=0;
 try{
  const page=await pdf.getPage(2),raw=await page.getTextContent(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:2,OPS});
  const sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1,units:[]}));sections[1]=section;
  const doc={fileDigest:edition,sections,renderComparison:true,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
  const groups=nativeSemanticGroupsForPage(doc,1).filter(g=>expected.some(e=>H(g.source)===e.sourceSHA)),plans=[];
  assert.equal(groups.length,2);
  for(const e of expected){
   const group=groups.find(g=>JSON.stringify(g.members.map(x=>x.ordinal))===JSON.stringify(e.members));assert.ok(group);assert.equal(H(group.source),e.sourceSHA);
   if(e.historicalMembers){const map=readNativeSeedLegacyOwnerMap(section);assert.ok(map?.current());const hs=sections.slice();hs[1]=map.legacy;const hd={...doc,sections:hs,nativeSourceItemAt:bindNativeItemOwnershipDocument(hs,edition)};const old=nativeSemanticGroupsForPage(hd,1).find(g=>H(g.source)===e.sourceSHA);assert.deepEqual(old.members.map(m=>m.ordinal),e.historicalMembers);assert.equal(group.role,'native-multiline-unit');const prior=nativeItemOwnershipForDocument(hd,2).rows,now=nativeItemOwnershipForDocument(doc,2).rows;assert.deepEqual(e.historicalMembers.flatMap(i=>prior[i].indices),e.members.flatMap(i=>now[i].indices));assert.equal(await prepareNativeParagraphPhysicalSource({source,sourceSha:edition,doc:hd,group:old,open,OPS}),null,'obsolete divided owner may not release current physical source');negatives++;}
   const args={source,sourceSha:edition,doc,group,open,OPS},plan=await prepareNativeParagraphPhysicalSource(args);
   assert.ok(plan);assert.deepEqual(plan.members,e.members);assert.equal(plan.lines.length,e.lines);assert.equal(plan.rawItemCount,e.lines);assert.equal(plan.omitted.binding.operators,e.operators);
   assert.deepEqual(plan.protectedConflicts,e.protectedConflicts);assert.equal(plan.sourceOnly,true);assert.equal(plan.paintAuthority,false);assert.equal(plan.physicalAcceptance,'held');assert.equal(plan.semanticAcceptance,'unknown');
   assert.equal(nativeParagraphPhysicalSourceCurrent(plan),true);assert.equal(nativeParagraphPhysicalSourceCurrent({...plan}),false);negatives++;
   const synthetic='測試完整段落文字，50 mm 保持原樣。'.repeat(12),measure=(s,size)=>[...s].length*size;
   const fit=probeNativeParagraphFlow(plan,synthetic,measure);assert.ok(fit);assert.equal(fit.lines.map(l=>l.text).join(''),synthetic);
   assert.ok(fit.lines.every(l=>Number.isFinite(l.size)&&l.size>0));assert.equal(fit.paintAuthority,false);assert.equal(fit.physicalAcceptance,'held');
   assert.equal(probeNativeParagraphFlow(plan,'A'.repeat(500),()=>1000000),null);negatives++;
   assert.equal(probeNativeParagraphFlow(plan,synthetic,()=>Infinity),null);negatives++;
   assert.equal(await prepareNativeParagraphPhysicalSource({...args,group:{...group}}),null);negatives++;
   assert.equal(await prepareNativeParagraphPhysicalSource({...args,sourceSha:'a'.repeat(64)}),null);negatives++;
   const controller=new AbortController();controller.abort();
   assert.equal(await prepareNativeParagraphPhysicalSource({...args,signal:controller.signal}),null);negatives++;
   plans.push({plan,group});
  }
  // Same-value restore cannot resurrect a proof that observed mutation.
  const box=section.units[expected[0].members[0]].boxes[0],x=box.x;box.x=x+1;
  assert.equal(nativeParagraphPhysicalSourceCurrent(plans[0].plan),false);box.x=x;
  assert.equal(nativeParagraphPhysicalSourceCurrent(plans[0].plan),false);negatives++;
  const changed=plans[1].plan.omitted.bytes[0];plans[1].plan.omitted.bytes[0]=changed^1;
  assert.equal(nativeParagraphPhysicalSourceCurrent(plans[1].plan),false);plans[1].plan.omitted.bytes[0]=changed;
  assert.equal(nativeParagraphPhysicalSourceCurrent(plans[1].plan),false);negatives++;
  return {groups:2,lines:21,operators:80,protectedConflictingLineScopes:4,negatives,sourceOnly:true,syntheticFit:true,actualModel:false,actualPaint:false,physicalAcceptance:'held'};
 }finally{await task.destroy();}
}

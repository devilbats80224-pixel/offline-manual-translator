import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument} from '../src/native-item-ownership.mjs';
import {nativeParagraphMemberEstablished,parseGlossary,splitLong,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {nativeSemanticGroupsForPage,nativeSemanticGroupCurrent,completeParagraphParts,translateNativeContinuedParagraph,screenNativeSemanticGroup} from '../src/source-semantic-group.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),edition='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042';
const expected=[
 [1,[5,6,7],'69c6aa067aa658dbf768218f0954ea913ae44fc08e9dc6cd853634789c2d8fdf'],
 [2,[1,2],'f6a16a6cf37d1dfbb83278450345c639e587407dbe7b40ed15737632652d6039'],
 [2,[4,5],'f18d1bb97519ec669a5a54fb44473c0df33640a8a317face78172107a359d9bd'],
 [4,[7],'3aadb05d6888764d1b7b37742490b9003c8fbb879e2ef477fb63636bf6026e74'],
 [6,[2,3],'465c20450a8c89963b4e1fe31596bd59ad583b3196414c5ddcca8989d7457fdf'],
 [6,[6,7],'1edce077d8e8ae0d4f8de2c5f238723fee981793966f000c009c47decf46b9c1'],
 [10,[3,4,5],'6262b540def7bb4dd3eb61f3f4aba4e4e72680787331be234fe57183786c6522'],
 [11,[2,3],'84ef7be63dfc9d2d6eba527d69d0a6b8b73ab693f4c8bd8b2130f76811fbd680']
];
const held=[
 [1,5,'7f99c5081cfb50c93337fead1809ff5d93f956e1c8fa4e418e149ff6a934be7e'],[1,6,'04df046dbabc3d628fd27087b0fe9ad997428e24bf683a7e96025b30b372b71f'],
 [2,2,'a16ffb6f7b5d85704a0a7f05e7aa53e2c491b7d9aba77e2e2290efebc2056a6b'],[2,4,'b227a1b14940c5151423bbd619d9d7fbb6c2f0708b82c46c152d3de716b93662'],
 [4,7,'3aadb05d6888764d1b7b37742490b9003c8fbb879e2ef477fb63636bf6026e74'],[6,2,'e9a8be5b178b4e4b595b86965879da5c9b2cc06628f2def3ea8f37ce803390b1'],
 [6,6,'d711f6c7f186bd24e2790b8900a4669bd872d8ca776ca17586fcc50a4d9b5c68'],[10,3,'15da50f3148081b0e4b132c221b59ddd7468726089c737aaec661df4f70942b5'],
 [10,4,'ed2992327fc08b789a50f0bcb26c7147306974c1d280a90fa5d5cc300c6b594c'],[11,2,'e9dc1fd5fdc5fd7af1378b9ec7ace3c402cc59b8e306af918ade71615518de8d']
];
// Separate actual source: an ordinary multi-line body is split early by
// the extractor's conservative heading-word boundary. Physical owners stay intact.
export async function verifyShortNativeContinuationFixture(root){
 const path=join(await realpath(root),'fixtures','foamtec-13.pdf'),bytes=await readFile(path);
 const digest='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899';
 assert.equal(H(bytes),digest);
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent();
  const {section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS});
  const sections=[section],doc={fileDigest:digest,sections,renderComparison:true};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,digest);
  const ordinals=[17,18],members=ordinals.map(i=>section.units[i]);
  const memberHashes=['490741a4c543103887b1ef38a99b8dcb2d8a2485c42f7d8b39c6dd64fd2b3437','d417fe9ee1748637a07dfad5105ba31597d23bc9fc54f72be1d236c582b45fd6'];
  assert.deepEqual(members.map(m=>H(m.text)),memberHashes);assert.deepEqual(members.map(m=>m.boxes.length),[4,2]);
  assert.deepEqual(ordinals.map(i=>nativeItemOwnershipForDocument(doc,1).rows[i].sourceSHA),memberHashes);
  const group=nativeSemanticGroupsForPage(doc,0).find(g=>g.role==='native-continued-paragraph'&&JSON.stringify(g.members.map(m=>m.ordinal))===JSON.stringify(ordinals));
  assert.ok(group,'actual bounded short body must have one logical source reading');
  assert.equal(H(group.source),'1223098a3bbf2d9b5d71e3ac8b5532860bdffa181454ca04682a4be43f680ae1');
  assert.equal(group.sourceProvenance,'native-item-bound');assert.equal(nativeSemanticGroupCurrent(group,doc),true);
  const parts=completeParagraphParts(group.source);assert.ok(parts&&parts.join('')===group.source);assert.ok(members.every(m=>m.tr===null));
  const typed=[];let controlledCalls=0;
  assert.equal(await translateNativeContinuedParagraph(group,doc,{current:()=>true,translate:part=>renderText(part,parseGlossary(defaultTerms('fab')),()=>{controlledCalls++;return null},{nativePageLines:section.units.map(u=>u.text),maintenanceContext:maintenanceContext(section.units.map(u=>u.text))}),observeFailure:value=>typed.push(value)}),null);
  assert.ok(controlledCalls>=1);assert.equal(typed.length,1);assert.equal(typed[0].stage,'local-renderer');assert.ok(typeof typed[0].issue==='string');assert.ok(members.every(m=>m.tr===null));
  const first=members[0].boxes[0],old=first.x;first.x+=.01;assert.equal(nativeSemanticGroupCurrent(group,doc),false);first.x=old;
  return {groups:1,members:2,controlledNoResponseObservation:typed[0],sourceOnly:true,paintAuthority:false,semanticAcceptance:'unknown'};
 }finally{await task.destroy();}
}
// Source-only proof of an existing, still-unapproved full target. This
// fixture binds the actual original members and catalog target by hashes;
// it grants neither a reviewed pin nor physical or automatic memory authority.
export async function verifyConditionalFindNativeParagraph(doc){
 assert.equal(doc.fileDigest,edition);
 const page=10,ordinals=[8,9],sourceSHA='c3062879b15dbf906f789cbe4a6ef988b2dbd7933140da6c65a7897cfb488f66',targetSHA='202eecc59ee021df10fe8d73f9e71aa6d9324e201e92defa10e7df047aebace2';
 const section=doc.sections[page-1],members=ordinals.map(i=>section.units[i]);
 const group=nativeSemanticGroupsForPage(doc,page-1).find(g=>g.role==='native-continued-paragraph'&&JSON.stringify(g.members.map(m=>m.ordinal))===JSON.stringify(ordinals));
 assert.ok(group);assert.equal(H(group.source),sourceSHA);assert.equal(nativeSemanticGroupCurrent(group,doc),true);
 const catalogue=JSON.parse(await readFile(new URL('../src/public-reconstructed-body-catalog.json',import.meta.url),'utf8'));
 const pages=catalogue.filter(p=>p.edition===edition&&p.page===page);assert.equal(pages.length,1);
 const rows=pages[0].members.filter(m=>m.sourceSHA===sourceSHA);assert.equal(rows.length,1);
 const row=rows[0];assert.equal(row.targetSHA,targetSHA);assert.equal(H(row.target),targetSHA);assert.deepEqual(row.nativeIndices,ordinals);
 const owner=nativeItemOwnershipForDocument(doc,page);
 for(const [i,u] of members.entries()){assert.equal(owner.rows[ordinals[i]].sourceSHA,H(u.text));assert.equal(u.tr,null);}
 assert.equal(conditionScreen(group.source,row.target),true);
 const proof=screenNativeSemanticGroup(group,doc,{text:row.target},{maintenance:maintenanceContext(section.units.map(u=>u.text))});
 assert.equal(proof?.reading,'whole-reading-screened');assert.equal(proof.semanticAcceptance,'unknown');assert.equal(proof.placementAcceptance,'unknown');assert.equal(proof.automaticMemory,false);
 assert.ok(members.every(u=>u.tr===null));return {sourceSHA,targetSHA,sourceOnly:true,semanticAcceptance:'unknown',paintAuthority:false,automaticMemory:false};
}
export async function verifyNativeContinuedParagraphFixture(root){
 root=await realpath(root);
 const path=join(root,'fixtures','asml-cornell-stepper-training.pdf'),manifest=await readFile(join(root,'manifest.json'));
 assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 assert.equal(await realpath(path),path);const bytes=await readFile(path);assert.equal(H(bytes),edition);
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1,units:[]}));
  for(const page of new Set(expected.map(r=>r[0]))){const pg=await pdf.getPage(page),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS});sections[page-1]=section;}
  const doc={fileDigest:edition,sections,renderComparison:true};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
  for(const [page,i,sha] of held){const u=sections[page-1].units[i],r=nativeItemOwnershipForDocument(doc,page).rows[i];assert.equal(H(u.text),sha);assert.equal(r.sourceSHA,sha);assert.equal(u.boxes.length,6);assert.equal(u.tr,null);}
  let groups=0,requests=0,covered=0,eligibleJoinedGroups=0;
  for(const [page,indices,sha] of expected){
   const section=sections[page-1],group=indices.length===1?nativeSemanticGroupsForPage(doc,page-1).find(g=>g.role==='native-multiline-unit'&&g.members[0]?.ordinal===indices[0]&&g.members.length===1):nativeSemanticGroupsForPage(doc,page-1).find(g=>g.role==='native-continued-paragraph'&&JSON.stringify(g.members.map(m=>m.ordinal))===JSON.stringify(indices));
   assert.ok(group,'all expected closed source paragraphs are bound');assert.equal(group.sourceProvenance,'native-item-bound');assert.equal(H(group.source),sha);assert.equal(nativeSemanticGroupCurrent(group,doc),true);
   if(groups===0){
    const seen=[];let controlledCalls=0;
    const reading=await translateNativeContinuedParagraph(group,doc,{current:()=>true,translate:part=>renderText(part,parseGlossary(defaultTerms('litho')),()=>{controlledCalls++;return null},{nativePageLines:section.units.map(u=>u.text),maintenanceContext:maintenanceContext(section.units.map(u=>u.text))}),observeFailure:value=>seen.push(value)});
    assert.equal(reading,null);assert.ok(controlledCalls>=1);assert.equal(seen.length,1);assert.equal(seen[0].stage,'local-renderer');
   }
   const parts=completeParagraphParts(group.source);assert.ok(parts&&parts.length>=2&&parts.every(p=>p.length<=550));assert.equal(parts.join(''),group.source);requests+=parts.length;groups++;
   if(indices.length>1){
    const terms=parseGlossary(defaultTerms('litho')),lines=section.units.map(u=>u.text),context={nativePageLines:lines,nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),nativeAdjacentPageLines:{prev:sections[page-2]?{page:page-1,lines:sections[page-2].units.map(u=>u.text)}:null,next:sections[page]?{page:page+1,lines:sections[page].units.map(u=>u.text)}:null},documentDigest:edition,sourcePage:page,maintenanceContext:maintenanceContext(lines)};
    let blocked=false;
    for(const ordinal of indices){
     const text=section.units[ordinal].text,parts=(text.length>550?completeParagraphParts(text):null)??splitLong(text);
     if(await nativeParagraphMemberEstablished(text,terms,context))blocked=true;
     if(parts.length>1){let all=true;for(const part of parts)if(!await nativeParagraphMemberEstablished(part,terms,context)){all=false;break;}if(all)blocked=true;}
    }
    if(!blocked)eligibleJoinedGroups++;
   }
   covered+=held.filter(([p,i])=>p===page&&indices.includes(i)).length;
   const u=section.units[indices[0]],box=u.boxes[0],old=box.x;box.x+=.01;assert.equal(nativeSemanticGroupCurrent(group,doc),false);box.x=old;
  }
  assert.equal(groups,8);assert.equal(covered,10);assert.equal(eligibleJoinedGroups,7);
  // Separate actual native source; the historical rejected paired target
  // contains an ordered strict subset (one of two marker identities, with
  // short zero-padding). Recreate only its transport shape, not its text.
  // Reuse the already decoded original page and do not call a provider.
  const ownPartial=sections[0].units[8],ownPartialSHA='6e4728ffc2fc61d96ce55ff3c39425c9234ab7fb1affa88b163fc2de9673cb18';
  assert.equal(H(ownPartial.text),ownPartialSHA);assert.equal(nativeItemOwnershipForDocument(doc,1).rows[8].sourceSHA,ownPartialSHA);
  const partialLines=sections[0].units.map(u=>u.text),partialTrace=[];
  const partial=await renderText(ownPartial.text,parseGlossary(defaultTerms('litho')),async(q,reason)=>{
   const ids=[...q.matchAll(/QZXMNAB(\d{4})CDXZQ/gu)].map(m=>m[1]),letter=[...q.matchAll(/QZXMNK([A-HJ-NP-Z])XZQ/gu)].map(m=>m[1]);
   partialTrace.push({reason,ids,letter});
   if(ids.length===2&&ids[0]==='0000'&&ids[1]==='0001')return '中文 QZXMNAB000CDXZQ。';
   return null;
  },{nativePageLines:partialLines,nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),documentDigest:edition,sourcePage:1,maintenanceContext:maintenanceContext(partialLines)});
  const compactCalls=partialTrace.filter(c=>c.reason==='compact-retry');assert.equal(compactCalls.length,1);assert.deepEqual(compactCalls[0].letter,['A','B']);
  assert.equal(partial.untranslated,true);assert.equal(ownPartial.tr,null);
  const conditionalFind=await verifyConditionalFindNativeParagraph(doc);
  const shortBody=await verifyShortNativeContinuationFixture(root);assert.equal(shortBody.members,2);
  return {edition,groups,coveredOriginalHeldRows:covered,requests,eligibleJoinedGroups,shortBody,conditionalFind,strictPartialPaddingTransportReproof:1,sourceOnly:true,paintAuthority:false,semanticAcceptance:'unknown'};
 }finally{await task.destroy();}
}

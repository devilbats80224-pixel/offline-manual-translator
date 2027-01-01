// Source-only regression: actual exact public owners and current semantic
// readings before historical group and fresh inference. No raster, model,
// Save authority, or reuse of translated bitmap.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {prepareApprovedWholeNativeCorrectionMembers} from '../src/ordinary-reviewed-retained-group.mjs';
import {currentOrdinaryCompleteSupplementGroups,currentApprovedSeparateWholeVisualReading} from '../src/ordinary-complete-supplement-source.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {prepareAcceptedNativeBodyPage,readAcceptedPageAssociation,readPositiveApprovedSense,acceptedReviewedContextualSeedsForPage} from '../src/reviewed-accepted-page-associations.mjs';
import {prepareBundledHistoricalDraftPage} from '../src/public-historical-draft-reading.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {printedSafeLabelRole,printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const rows=[
 ['foamtec-23',3,9,'6622d32743b046fcf9087555e80ee6ca84ad0f6f0a12ab5d264635a2fd2aa748','圖 7：準備用稍微沾濕的 UltraSOLV® 無塵清潔海綿擦拭腔室內襯。',true],
 ['foamtec-28',2,14,'9ee877cac0a55914475153ab1212fbc9d3a26390732c31a7611fce09243ef64b','圖 2：使用 800 Grit 鑽石研磨墊（Diamond ScrubPAD）清潔腔室內壁及底部。可將 ScrubPAD 研磨墊對折，以利清潔。',true],
 ['foamtec-29',1,9,'72ed5f579fe2b3452dec6aa50c85d5b18a3c251da4f76babfed9dda721432fbb','LAM 9400',false],
 ['foamtec-32',4,16,'a7f0e1f84bc8d30923c4b7632650e2432eb0ec4df1fbeb7f7af1bda12e1ec080','圖 7：腔室刷洗完成',false]
];
export async function verifyCurrentAcceptedNativeOwnerPriority(root){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const files=JSON.parse(manifest).rows,app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('        const closedOwnerReading=u=>'),b=app.indexOf('        async function currentAutomaticHit',a);assert.ok(a>=0&&b>a);
 const dispatch=new Function('freshRotatedOwners','acceptedBodyReadings','readApprovedDomainRelation','printedSafeLabelRole','renderContext','prepareBundledHistoricalDraftPage','syntheticPublic','__LITE__','alternatePageContext','coverageDoc','s','terms','batchCurrent','pageSourceContextCurrent','coverageRevision','j','batchOverridden','maintenance','publicSeedReadings','bundledBackfillReadings','builtIn','reviewedMemory','batchReadings','publicTechnicalPhraseReading','publicTechnical',app.slice(a,b)+'return recoveredHistoricalOwners;');
 let accepted=0,historySuperseded=0,negatives=0,provider=0;
 for(const [id,page,i,sourceSHA,target,hadGroup] of rows){
  const file=files.find(x=>x.id===id),bytes=await readFile(path.join(root,'fixtures',id+'.pdf')),edition=H(bytes);assert.equal(edition,file.sha256);assert.equal(bytes.length,file.bytes);
  const open=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS}),sections=[];
  try{const pdf=await open.promise;assert.equal(pdf.numPages,file.pages);for(let n=1;n<=pdf.numPages;n++){const pg=await pdf.getPage(n),raw=await pg.getTextContent();sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:n,OPS})).section);pg.cleanup();}}finally{await open.destroy();}
  const s=sections[page-1],u=s.units[i],source=u.orig,doc={fileDigest:edition,sections,renderComparison(){throw Error('source-only fixture; no raster');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},profile=detectDocumentProfile(sections),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:true}),terms=resolved.terms,lines=s.units.map(v=>v.orig);
  assert.equal(H(source),sourceSHA);const context={nativeDocumentRef:doc,nativeSectionRef:s,nativePageUnits:s.units,nativePageView:s.view,nativePageRotation:s.view.rotation,nativePageLines:lines,documentDigest:edition,sourcePage:page,sourceOrdinal:i,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(sections.slice(0,2).flatMap(v=>v.units.map(x=>x.orig)))},blocked=x=>Boolean(catalogConflict(x.text,catalogue)??scopedLexicalConflict(x.text,resolved)),args={doc,section:s,terms,context,current:()=>true,blocked,ordinals:[i]};
  const prior=prepareBundledHistoricalDraftPage({doc,section:s,terms,current:()=>true,blocked,maintenance:true});
  if(hadGroup){assert.ok(prior?.readRecoveredGroups().some(g=>g.indices.length===1&&g.indices[0]===i),'actual previously inherited English-only group');}
  const exact=prepareAcceptedNativeBodyPage(args);
  if(id!=='foamtec-29'){assert.equal(exact.get(u)?.text,target,id+' exact current source text before model');assert.ok(exact.get(u).current());assert.equal(exact.get(u).paintAuthority,false);const foreign={...doc,fileDigest:'f'.repeat(64)};assert.equal(prepareAcceptedNativeBodyPage({...args,doc:foreign,context:{...context,nativeDocumentRef:foreign,documentDigest:foreign.fileDigest}}).size,0);negatives++;
   const changed=new Map(terms);Object.defineProperty(changed,'userKeys',{value:new Set([source.match(/[A-Za-z]{3,}/u)[0].toLowerCase()])});assert.equal(prepareAcceptedNativeBodyPage({...args,terms:changed}).size,0);negatives++;
   assert.equal(prepareAcceptedNativeBodyPage({...args,blocked:()=>true}).size,0);negatives++;
  }else assert.equal(printedSafeLabelRole(source),'known-equipment-model');
  if(id==='foamtec-23'){const pair=readAcceptedPageAssociation({edition,page,kind:'body',source});assert.equal(pair.priorTargetSHA,'858444cdfd7d66534dbc78b17d6e859e74424f899815c8b58ac3941b2d9ad124');assert.equal(pair.translation,target);assert.equal(readPositiveApprovedSense(source).translation,target);assert.equal(readPositiveApprovedSense(source,{edition,page,kind:'body'}).candidateCount,1);assert.equal(acceptedReviewedContextualSeedsForPage(edition,page).some(r=>r.unitSha===sourceSHA),false);}
  // Source fixture uses only the four current upright public owner cases.
  // The newly introduced rotated owner collection must be explicitly bound.
  assert.equal(s.view.rotation,0);const empty=new Map(),recovered=dispatch(empty,exact,readApprovedDomainRelation,printedSafeLabelRole,context,prepareBundledHistoricalDraftPage,false,false,{},doc,s,terms,()=>true,()=>true,()=>[],{doc},blocked,true,empty,empty,empty,{actions:empty},empty,()=>null,null);
  if(hadGroup){assert.equal(recovered.has(u),false,'actual app historical group must not displace current singleton');historySuperseded++;}
  const result=await renderText(source,terms,()=>{provider++;throw Error('approved current owner cannot infer');},context);assert.equal(result.text,target);assert.equal(result.untranslated??false,false);assert.ok(printedNumericInvariant(source,result.text).exact);accepted++;
  if(id==='foamtec-32'){const original=packs.find(p=>p.rawSHA===edition).body[page-1],body={label:original.label,lines:lines.slice(),result:original.result.slice(),review:false,caution:false};body.result[14]='圖 5：卸除研磨墊上沾附的殘留物';body.result[15]='至 UltraSOLV® 無塵清潔海綿上。';assert.match(body.lines[17],/10:06/u);for(const k of [14,15])s.units[k].put(body.result[k]);const group=currentOrdinaryCompleteSupplementGroups({doc,section:s,body,terms,current:()=>true}).find(g=>g.ordinals.join()==='14,15');assert.ok(group?.current()&&group.requiredWholeReading);assert.match(group.target,/圖 5：.*UltraSOLV® 無塵清潔海綿/u);let live=true;const selected=prepareAcceptedNativeBodyPage({...args,current:()=>live}).get(u);assert.ok(selected.current());live=false;assert.equal(selected.current(),false);live=true;assert.equal(selected.current(),false);negatives+=2;}
 }
 // Read only the newly affected actual source page. The old archive
 // remains intact; no image, model or whole document re-read is needed.
 const cursorFile=files.find(x=>x.id==='kla-arizona-p15'),cursorBytes=await readFile(path.join(root,'fixtures','kla-arizona-p15.pdf')),cursorEdition=H(cursorBytes);assert.equal(cursorEdition,cursorFile.sha256);assert.equal(cursorBytes.length,cursorFile.bytes);
 const cursorTask=getDocument({data:new Uint8Array(cursorBytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{const pdf=await cursorTask.promise,page=5,pg=await pdf.getPage(page),raw=await pg.getTextContent(),s=(await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS})).section,sections=Array.from({length:pdf.numPages},(_,i)=>i+1===page?s:{p:i+1}),doc={fileDigest:cursorEdition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,cursorEdition)},terms=parseGlossary(defaultTerms('litho')),ids=[17,18],args={doc,section:s,terms,current:()=>true};
  const corrected=prepareApprovedWholeNativeCorrectionMembers(args);assert.equal(corrected.size,2);const target=ids.map(n=>corrected.get(s.units[n])?.text).join('');assert.equal(target,'7.2.5 進行平均量測時，可將每條游標線拆分為兩條，分別量測每組兩條游標線之間的平均高度。');assert.ok([...corrected.values()].every(r=>r.current()&&r.sourceOnly&&!r.paintAuthority&&!r.saveAuthority));
  const original=packs.find(p=>p.rawSHA===cursorEdition).body[page-1],body={label:original.label,lines:s.units.map(u=>u.orig),result:original.result.slice(),review:false,caution:false};for(const n of ids){body.result[n]=corrected.get(s.units[n]).text;s.units[n].put(body.result[n]);}
  const group=currentOrdinaryCompleteSupplementGroups({...args,body}).find(g=>g.ordinals.join()==='17,18');assert.ok(group?.current()&&group.requiredWholeReading);assert.equal(group.target,target);
  // Actual frozen 2ada provisional row placements; exact current raw source
  // receipt and the independently approved complete correction permit this
  // existing readable two-line result, not an arbitrary group row count.
  const visualRows=ids.map((n,i)=>({rowId:n,source:body.lines[n],translation:body.result[n],memberOrdinals:[n],boxes:[i===0?[109,449,849,471]:[169,470,588,492]]})),viewArgs={body,nativeSection:s,frameRows:visualRows};
  assert.equal(currentApprovedSeparateWholeVisualReading(group,viewArgs),true);
  for(const bad of [visualRows.slice(0,1),[...visualRows,visualRows[0]],visualRows.map((r,i)=>({...r,boxes:visualRows[1-i].boxes})),visualRows.map((r,i)=>i?{...r,translation:'錯譯'}:r)])assert.equal(currentApprovedSeparateWholeVisualReading(group,{...viewArgs,frameRows:bad}),false);
  assert.equal(currentApprovedSeparateWholeVisualReading({...group},viewArgs),false,'a caller-created group cannot supply private current native membership');
  assert.equal(prepareApprovedWholeNativeCorrectionMembers({...args,blocked:u=>u===s.units[18]}).size,0);
  const changed=new Map(terms);Object.defineProperty(changed,'userKeys',{value:new Set(['cursor'])});assert.equal(prepareApprovedWholeNativeCorrectionMembers({...args,terms:changed}).size,0);
  s.units[18].orig=s.units[18].text='different member';assert.equal(corrected.get(s.units[17]).current(),false);assert.equal(group.current(),false);
 }finally{await cursorTask.destroy();}
 assert.equal(provider,0);assert.equal(accepted,4);assert.equal(historySuperseded,2);return {accepted,historySuperseded,negatives,provider,sourceOnly:true,paintAuthority:false,saveAuthority:false};
}

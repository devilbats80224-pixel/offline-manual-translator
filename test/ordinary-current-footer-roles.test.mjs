import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText,readNativeSeedLegacyOwnerMap} from '../src/native-page-text.mjs';
import {verifiedPublicFilenameFooterLiteral} from '../src/native-filename-footer.mjs';
import {printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import catalog from '../src/native-filename-footer-catalog.json' with {type:'json'};
const fixtures=process.env.ORDINARY_CURRENT_FOOTER_FIXTURES;
test('exact real Fo31/Fo32/Fo34 regrouped page-two footers preserve unchanged current raw owner', {skip:!fixtures},async()=>{
 for(const id of ['foamtec-31','foamtec-32','foamtec-34']){
  const bytes=await readFile(fixtures+'/'+id+'.pdf'),edition=createHash('sha256').update(bytes).digest('hex'),pin=catalog.find(r=>r.document===id&&r.page===2);assert.equal(edition,pin.edition);
  const task=getDocument({data:new Uint8Array(bytes),useSystemFonts:true,disableFontFace:true});try{
   const pg=await (await task.promise).getPage(2),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:2,OPS}),old=readNativeSeedLegacyOwnerMap(section);
   assert.ok(old?.current());assert.ok(section.units.length<pin.count);assert.equal(old.legacy.units.length,pin.count);
   const [i]=old.map([pin.index]),source=section.units[i].orig,ctx={documentDigest:edition,sourcePage:2,sourceOrdinal:i,nativePageLines:section.units.map(u=>u.orig),nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view,nativeSectionRef:section};
   assert.ok(verifiedPublicFilenameFooterLiteral(source,ctx),id+' current footer');
   assert.equal(printedLiteralPolicy(source,ctx).role,'verified-public-filename-footer');
   const clone=JSON.parse(JSON.stringify(section));assert.equal(verifiedPublicFilenameFooterLiteral(source,{...ctx,nativeSectionRef:clone,nativePageUnits:clone.units,nativePageView:clone.view}),false);
   assert.equal(verifiedPublicFilenameFooterLiteral(source,{...ctx,documentDigest:'0'.repeat(64)}),false);
   const box=section.units[i].boxes[0],x=box.x;box.x++;assert.equal(verifiedPublicFilenameFooterLiteral(source,ctx),false);box.x=x;assert.equal(verifiedPublicFilenameFooterLiteral(source,ctx),false);
  }finally{await task.destroy();}
 }
});
test('actual current equivalent complete optional bake and numbered finished-storage readings, not opposite instruction',()=>{
 const a='When complete wipe quartz piece with MiraWIPE® and IPA, then bake if possible',b='完成後，使用 MiraWIPE® 高纖無塵布及 異丙醇（IPA） 擦拭石英件，若可以則進行烘烤。';
 assert.ok(conditionScreen(a,b));assert.equal(conditionScreen(a,b.replace('若可以則','不論是否可行皆')),false);
 const c='6.2.7 When finished, the reticle box should be stored on the stepper.',d='6.2.7 完成後，應將光罩盒存放在步進式曝光機上。';assert.ok(conditionScreen(c,d));assert.equal(conditionScreen(c,d.replace('完成後','完成前')),false);
});

test('actual TEOS chamber letter suffix has its own current source owner and printed punctuation', {skip:!fixtures},async()=>{
 const id='amat-p5000-rit-teos',bytes=await readFile(fixtures+'/'+id+'.pdf'),edition=createHash('sha256').update(bytes).digest('hex');assert.equal(edition,'5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7');
 const task=getDocument({data:new Uint8Array(bytes),useSystemFonts:true,disableFontFace:true});try{
  const pg=await (await task.promise).getPage(8),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:8,OPS});
  const i=section.units.findIndex(u=>u.orig==='A.'),source=section.units[i].orig,ctx={documentDigest:edition,sourcePage:8,sourceOrdinal:i,nativePageLines:section.units.map(u=>u.orig),nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view,nativeSectionRef:section};
  assert.equal(printedLiteralPolicy(source,ctx).role,'verified-native-chamber-letter-suffix');assert.equal(printedLiteralPolicy(source).approved,false);
  const {renderText,parseGlossary,glossarySeed}=await import('../src/core.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');const terms=parseGlossary(glossarySeed);
  assert.equal(await renderText(source,terms,()=>assert.fail('no provider'),ctx).then(r=>r.text),'A.');assert.equal(projectRequiredTerminology('A.','A。',terms),'A.');
  const fake=JSON.parse(JSON.stringify(section));assert.equal(printedLiteralPolicy(source,{...ctx,nativeSectionRef:fake,nativePageUnits:fake.units,nativePageView:fake.view}).approved,false);
  section.units[i-1].orig='Foreign source';assert.equal(printedLiteralPolicy(source,ctx).approved,false);
 }finally{await task.destroy();}
});

test('actual accumulated waste label mistranslation is corrected without guessing broader material or operator meaning',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs'),{parseGlossary,glossarySeed}=await import('../src/core.mjs');
 const row=packs.find(p=>p.id==='foamtec-10').body[6],i=row.lines.indexOf('WASTE ACCUMULATED');assert.ok(i>=0);const terms=parseGlossary(glossarySeed);assert.equal(projectRequiredTerminology(row.lines[i],'廢棄物已濫用',terms),'累積的廢棄物');assert.equal(projectRequiredTerminology('WASTE ACCUMULATED IN THE PUMP','廢棄物已濫用',terms),'廢棄物已濫用');
 Object.defineProperty(terms,'userKeys',{value:new Set(['waste'])});assert.equal(projectRequiredTerminology(row.lines[i],'廢棄物已濫用',terms),'廢棄物已濫用');
});

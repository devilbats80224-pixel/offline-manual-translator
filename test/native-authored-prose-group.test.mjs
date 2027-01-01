import {selectReviewedPairFixtureOwnerGraph,selectReviewedPairFixturePageGraph} from './reviewed-pair-app-public-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText,readNativeRecoveredLegacyOwnerMap,readNativeAuthoredProseUnit,bindNativeAuthoredChunkCurrent} from '../src/native-page-text.mjs';
import {nativeItemOwnershipForPage,nativeOwnedLineIndicesForPage} from '../src/native-item-ownership.mjs';
import {isPdfAuthoredProseContinuation} from '../src/pdf-grouping.mjs';
import {completeAuthoredSourceSentences} from '../src/source-semantic-group.mjs';
import {rebindLegacyPublicTechnicalGroups} from '../src/public-technical-phrases.mjs';
import {contextualSemanticPageDigest} from '../src/semantic-contextual-review-contract.mjs';
import {contextualPageDigest} from '../src/private-contextual-reviewed-batch.mjs';
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {sourceLines} from './native-authored-prose-cases.mjs';
test('actual PDF.js wrapped original >6 native rows is one exact non-punctuated owner, legacy unchanged neighbors remap',async()=>{
 const pdf=await PDFDocument.create(),page=pdf.addPage([600,800]),font=await pdf.embedFont(StandardFonts.Helvetica);
 for(const [i,text] of sourceLines.entries())page.drawText(text,{x:54,y:720-i*15,font,size:12});
 page.drawText('Table 1: Settings',{x:54,y:580,font,size:12});
 page.drawText('Voltage',{x:54,y:550,font,size:12});page.drawText('120 V',{x:230,y:550,font,size:12});
 page.drawText('Pressure',{x:54,y:535,font,size:12});page.drawText('12 kPa',{x:230,y:535,font,size:12});
 page.drawText('Separate column label',{x:330,y:630,font,size:12});
 const bytes=await pdf.save(),task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false});
 try{
  const doc=await task.promise,pg=await doc.getPage(1),raw=await pg.getTextContent();
  const {section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS});
  assert.equal(section.units[0].text,sourceLines.join(' '));
  assert.equal(section.units[0].boxes.length,sourceLines.length);
  const authored=readNativeAuthoredProseUnit(section,section.units[0]);
  assert.equal(authored?.source,sourceLines.join(' '));assert.equal(authored.current(),true);
  assert.equal(readNativeAuthoredProseUnit(section,{...section.units[0]}),null);
  const proof=nativeItemOwnershipForPage(section),lines=nativeOwnedLineIndicesForPage(section,0,raw);
  assert.equal(proof.rows[0].role,'native-extraction-source-items-only');assert.equal(lines.length,sourceLines.length);
  assert.equal(new Set(lines.flat()).size,lines.flat().length);
  const map=readNativeRecoveredLegacyOwnerMap(raw,section);assert.ok(map?.current());
  assert.notEqual(map.legacy.units[0].text,sourceLines.join(' '));
  assert.equal(map.legacy.units[0].boxes.length,6);
  const old=map.legacy.units.findIndex(u=>u.text==='Table 1: Settings'),now=section.units.findIndex(u=>u.text==='Table 1: Settings');
  assert.ok(old>1&&now>0);assert.deepEqual(map.map([old]),[now]);
  assert.equal(map.map([0]),null,'changed partial member must not replay');
  // New current owner graph must win, even with an authentic old map.
  const noPins=selectReviewedPairFixtureOwnerGraph(section,[]);assert.equal(noPins.section,section);assert.equal(noPins.legacy,null);
  const currentPin={ordinal:now+1,sourceSHA:sha(section.units[now].orig)};
  const unchanged=selectReviewedPairFixtureOwnerGraph(section,[currentPin]);assert.equal(unchanged.section,section);assert.equal(unchanged.legacy,null);
  const historicalPin={ordinal:old+1,sourceSHA:sha(map.legacy.units[old].orig)};
  const historic=selectReviewedPairFixtureOwnerGraph(section,[historicalPin]);assert.equal(historic.section,map.legacy);assert.deepEqual(historic.legacy.map([old]),[now]);
  const oldPageSHA=await contextualSemanticPageDigest(map.legacy);assert.ok(oldPageSHA);
  const exactHistorical=await selectReviewedPairFixturePageGraph(section,[historicalPin],[oldPageSHA]);assert.equal(exactHistorical.section,map.legacy);
  await assert.rejects(selectReviewedPairFixturePageGraph(section,[historicalPin],['0'.repeat(64)]),/V3 page digest/);

  assert.ok(section.units.some(u=>u.text==='Separate column label'));
  const original=section.units[now].boxes[0].x;section.units[now].boxes[0].x++;
  assert.equal(map.current(),false);section.units[now].boxes[0].x=original;assert.equal(map.current(),false);
  const ownerBox=section.units[0].boxes[0],ownerX=ownerBox.x;
  const current=bindNativeAuthoredChunkCurrent(authored,()=>{ownerBox.x++;return true;});
  assert.equal(current(),false,'terminal existing callback cannot invalidate the authored owner and still commit');
  ownerBox.x=ownerX;assert.equal(current(),false);assert.equal(authored.current(),false);
 }finally{await task.destroy();}
});
test('authored continuation needs actual source column, same face and line rhythm, not a table or heading',()=>{
 const b=(text,x=54,y=700,fontName='body',w=220)=>({text,x,y,w,h:12,noOverlay:false,styleRuns:[{text,fontName,x,y,w}]});
 const prior=b('Verify that the valve remains'),paragraph={text:prior.text,boxes:[prior]};
 assert.ok(isPdfAuthoredProseContinuation(paragraph,b('closed before removing the cover',54,685)));
 for(const next of [b('closed before removing the cover',330,685),b('closed before removing the cover',54,685,'heading'),b('closed before removing the cover',54,660),b('2. Replace the motor',54,685),b('Table 1: Settings',54,685)])assert.equal(isPdfAuthoredProseContinuation(paragraph,next),false);
 assert.equal(isPdfAuthoredProseContinuation({text:'Voltage',boxes:[b('Voltage')]},b('pressure',54,685)),false);
});

test('token-capacity fallback preserves complete source sentences and unpunctuated final authored instruction without a char cap',()=>{
 const source='Verify that the power is disconnected. '+('Record the measured pressure in kPa and keep the original numerical reading. ').repeat(9)+'Keep the cover closed';
 const parts=completeAuthoredSourceSentences(source);
 assert.ok(source.length>550);assert.equal(parts.join(''),source);assert.equal(parts.at(-1),'Keep the cover closed');
 assert.equal(completeAuthoredSourceSentences('Verify the power before removing the cover'),null);
 assert.equal(completeAuthoredSourceSentences('Verify the power. Keep the valve open until'),null);
});

test('technical reading remaps only intact raw source members when an authored paragraph exceeds eight lines',async()=>{
 const pdf=await PDFDocument.create(),page=pdf.addPage([600,800]),font=await pdf.embedFont(StandardFonts.Helvetica);
 const long=[...sourceLines.slice(0,-1),'protective surface clean and keep the','protective cover closed'];
 for(const [i,text] of long.entries())page.drawText(text,{x:54,y:720-i*15,font,size:12});
 page.drawText('Table 1: Settings',{x:54,y:550,font,size:12});
 page.drawText('Voltage',{x:54,y:520,font,size:12});
 const bytes=await pdf.save(),task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false});
 try{
  const pg=await (await task.promise).getPage(1),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:1,OPS});
  assert.equal(section.units[0].boxes.length,9);
  const currentPageSHA=await contextualPageDigest(section);assert.ok(currentPageSHA,'actual nine-line source has a valid current contextual digest');
  const mapping=readNativeRecoveredLegacyOwnerMap(raw,section);assert.ok(mapping?.current());
  const old=mapping.legacy.units.findIndex(u=>u.text==='Table 1: Settings'),now=section.units.findIndex(u=>u.text==='Table 1: Settings');
  assert.ok(old>now);
  const doc={fileDigest:sha('synthetic technical edition'),sections:[section]},pageSHA=await contextualPageDigest(mapping.legacy);
  assert.ok(pageSHA);assert.notEqual(currentPageSHA,pageSHA,'different exact geometry cannot reuse the prior proof');
  const target='表 1：設定',group={edition:doc.fileDigest,page:1,pageCount:1,pageSHA,rows:[{index:old,sourceSHA:sha('Table 1: Settings'),targetSHA:sha(target),target}]};
  assert.deepEqual(await rebindLegacyPublicTechnicalGroups([{...group,pageSHA:'0'.repeat(64)}],doc,section),[]);
  assert.deepEqual(await rebindLegacyPublicTechnicalGroups([{...group,rows:[{...group.rows[0],index:0,sourceSHA:sha(mapping.legacy.units[0].text)}]}],doc,section),[]);
  const detached={...section,units:section.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))};
  assert.deepEqual(await rebindLegacyPublicTechnicalGroups([group],{...doc,sections:[detached]},detached),[]);
  const rebound=await rebindLegacyPublicTechnicalGroups([group],doc,section);assert.equal(rebound.length,1);assert.equal(rebound[0].group.rows[0].index,now);assert.equal(rebound[0].group.rows[0].target,target);assert.ok(rebound[0].current());
  const box=section.units[now].boxes[0],x=box.x;box.x++;assert.equal(rebound[0].current(),false);box.x=x;assert.equal(rebound[0].current(),false);
 }finally{await task.destroy();}
});

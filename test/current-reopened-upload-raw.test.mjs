import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import * as sourceSessions from '../src/adaptive-preview-source-session.mjs';
import {pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';
import {captureOrdinaryCurrentNativeOwnerRaw,nativeOwnedLineIndicesForPage} from '../src/native-item-ownership.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
test('same immutable upload session can borrow native source-only raw graph after real parser recreation, never new raw or foreign page/owner',async()=>{
 const d=await PDFDocument.create(),font=await d.embedFont(StandardFonts.Helvetica);
 for(let i=0;i<2;i++){const p=d.addPage([240,120]);p.drawText('Synthetic current native owner '+i,{x:24,y:80,size:12,font});p.drawText('Protected adjacent source',{x:24,y:38,size:12,font});}
 const source=new Uint8Array(await d.save()),edition=H(source),sections=[];
 let opens=0,rawReads=0;
 const open=data=>{opens++;const task=getDocument({data:new Uint8Array(data),disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});return {promise:task.promise.then(pdf=>{const get=pdf.getPage.bind(pdf),seen=new WeakSet();pdf.getPage=async n=>{const pg=await get(n);if(!seen.has(pg)){seen.add(pg);const read=pg.getTextContent.bind(pg);pg.getTextContent=(...args)=>{rawReads++;return read(...args);};}return pg;};return pdf;}),destroy:()=>task.destroy()};};
 const session=()=>pdfDirectSourceSession({sourceBytes:source,readEdition:()=>edition,openSource:open,open:()=>assert.fail('wrong unqualified source path')});
 const direct=session(),foreign=session(),readCurrent=sourceSessions.readRetainedAdaptiveCurrentUploadPageRaw??sourceSessions.readRetainedAdaptiveUploadPageRaw;
 let initial,oldPage,oldLease,borrow;
 try{
  await direct.withDocument(async(pdf,lease)=>{oldLease=lease;initial=await sourceSessions.readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(initial);oldPage=initial.page;sections.push(initial.extracted.section);assert.equal(rawReads,1);});
  await direct.close();
  await direct.withDocument(async(pdf,lease)=>{
   const page=await pdf.getPage(1),section=sections[0],args={directLease:lease,source,edition,page,section};
   assert.notEqual(page,oldPage);assert.equal(sourceSessions.readRetainedAdaptiveUploadPageScene(args),null,'parser-specific operator/paint scene is never carried');
   borrow=await readCurrent(args);assert.ok(borrow?.current(),'same original source must preserve already authenticated owner metadata after parser recreation');
   assert.equal(borrow.raw,initial.raw);assert.equal(rawReads,1,'no repeat text source extraction');assert.equal(borrow.sourceOnly,true);assert.equal(borrow.paintAuthority,false);assert.equal(borrow.saveAuthority,false);
   assert.ok(captureOrdinaryCurrentNativeOwnerRaw({section,raw:borrow.raw,current:borrow.current})?.current());assert.deepEqual(nativeOwnedLineIndicesForPage(section,0,borrow.raw),[[0]]);
   for(const delta of [{directLease:oldLease},{directLease:{}},{edition:'0'.repeat(64)},{source:Uint8Array.from(source,(v,i)=>i===0?v^1:v)},{section:{...section}},{page:{pageNumber:1,rotate:0}},{page:oldPage},{page:await pdf.getPage(2)}])assert.equal(await readCurrent({...args,...delta}),null);
   await foreign.withDocument(async(other,otherLease)=>assert.equal(await readCurrent({...args,directLease:otherLease,page:await other.getPage(1)}),null,'separate uploaded document/session cannot borrow even identical bytes'));
   // The generated original parser really assigned a different process-local font identifier, while source reading/geometry are exactly the same.
   const fresh=await page.getTextContent();assert.equal(rawReads,2);assert.deepEqual(fresh.items.map(({fontName,...x})=>x),initial.raw.items.map(({fontName,...x})=>x));assert.notEqual(fresh.items[0].fontName,initial.raw.items[0].fontName);assert.equal(captureOrdinaryCurrentNativeOwnerRaw({section,raw:fresh,current:()=>true}),null,'strict native raw equality remains intact');
   const otherBorrow=await readCurrent(args),box=section.units[0].boxes[0],x=box.x;assert.ok(otherBorrow?.current());box.x+=1;assert.equal(otherBorrow.current(),false);box.x=x;assert.equal(otherBorrow.current(),false,'observed changed native source owner cannot resurrect');
   const first=initial.raw.items[0],v=first.str;first.str+='x';assert.equal(borrow.current(),false);first.str=v;assert.equal(borrow.current(),false);assert.equal(await readCurrent(args),null,'mutated original source seal must not resurrect');
  });
  assert.equal(borrow.current(),false,'retired current lease');
 }finally{await direct.close();await foreign.close();}
 assert.equal(opens,3);assert.equal(rawReads,2,'one actual production raw read and one explicitly independent test witness only');
});

test('genuine current reopened ordinary scene admits exact original per-line native membership without pretending the parser raw object is original',async()=>{
 const {readRetainedOrdinarySceneLineMembership}=await import('../src/ordinary-exact-recovered-visual.mjs'),{bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs');
 const d=await PDFDocument.create(),font=await d.embedFont(StandardFonts.Helvetica),p=d.addPage([240,120]);p.drawText('Synthetic retained source',{x:24,y:80,size:12,font});p.drawText('Protected adjacent source',{x:24,y:38,size:12,font});
 const source=new Uint8Array(await d.save()),edition=H(source),sections=[{p:1}],open=data=>getDocument({data:new Uint8Array(data),disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS}),direct=pdfDirectSourceSession({sourceBytes:source,readEdition:()=>edition,openSource:open}),doc={fileDigest:edition,sections},counts={paint:0};let origin,scene,token;
 try{
  await direct.withDocument(async(_pdf,lease)=>{origin=await sourceSessions.readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(origin);sections[0]=origin.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);});await direct.close();
  await direct.withDocument(async(pdf,lease)=>{const page=await pdf.getPage(1);page.render=()=>{counts.paint++;assert.fail('source membership does not render');};token=sourceSessions.createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});assert.ok(token);scene=await sourceSessions.acquireAdaptivePreviewSourcePage(token,{doc,source,page:1,edition});assert.ok(scene?.current());assert.notEqual(scene.raw,origin.raw);assert.equal(nativeOwnedLineIndicesForPage(sections[0],0,scene.raw),null,'legacy raw identity rejects legitimate reopened scene');
   const args={doc,section:sections[0],scene,ordinal:0};assert.deepEqual(readRetainedOrdinarySceneLineMembership(args),[[0]]);assert.deepEqual(readRetainedOrdinarySceneLineMembership({...args,ordinal:1}),[[1]]);assert.equal(readRetainedOrdinarySceneLineMembership({...args,scene:{...scene}}),null);assert.equal(readRetainedOrdinarySceneLineMembership({...args,doc:{...doc,nativeSourceItemAt:()=>null}}),null);
   const item=scene.raw.items[0],old=item.str;item.str+=' foreign';assert.equal(readRetainedOrdinarySceneLineMembership(args),null);item.str=old;assert.equal(readRetainedOrdinarySceneLineMembership(args),null);assert.equal(counts.paint,0);await sourceSessions.closeAdaptivePreviewSourceSession(token);
  });
 }finally{if(token)await sourceSessions.closeAdaptivePreviewSourceSession(token);await direct.close();}
});

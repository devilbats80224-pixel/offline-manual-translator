import test from 'node:test';import assert from 'node:assert/strict';
import {chooseNativePagePreparationWidth,boundedOrderedPageWork} from '../src/bounded-page-work.mjs';
import {PDFDocument,StandardFonts} from 'pdf-lib';import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';import {readAdaptiveUploadSourcePage} from '../src/adaptive-preview-source-session.mjs';import {createHash} from 'node:crypto';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
test('adaptive preparation width bounds device, memory and current file budget',()=>{
 const base={pages:18,bytes:4e6,cores:8,memory:8};assert.equal(chooseNativePagePreparationWidth(base),4);assert.equal(chooseNativePagePreparationWidth({...base,mobile:true}),2);assert.equal(chooseNativePagePreparationWidth({...base,memory:2}),1);assert.equal(chooseNativePagePreparationWidth({...base,memory:undefined,cores:8}),2);assert.equal(chooseNativePagePreparationWidth({...base,bytes:20e6}),1);assert.equal(chooseNativePagePreparationWidth({...base,pages:2}),2);assert.equal(chooseNativePagePreparationWidth({...base,cores:2}),1);
});
test('independent pages overlap, commit in source order, run exactly once, drain pending on failure',async()=>{
 const opened=[],done=[],committed=[];let active=0,max=0;
 for await(const {page,value} of boundedOrderedPageWork({first:1,last:7,width:3,prepare:async p=>{opened.push(p);max=Math.max(max,++active);await wait(p%3===1?12:1);active--;done.push(p);return 'p'+p;}})){committed.push([page,value]);}
 assert.equal(max,3);assert.deepEqual(opened,[1,2,3,4,5,6,7]);assert.notDeepEqual(done,opened);assert.deepEqual(committed,opened.map(i=>[i,'p'+i]));
 let pending=0,seen=[];await assert.rejects(async()=>{for await(const {page} of boundedOrderedPageWork({first:1,last:5,width:3,prepare:async p=>{pending++;try{await wait(p===2?1:8);if(p===2)throw Error('source-held');return p;}finally{pending--;}}}))seen.push(page);},/source-held/);assert.equal(pending,0);assert.deepEqual(seen,[1]);
});
test('real multi-page retained reader parses each raw page once while preserving unique identity and order',async()=>{
 const doc=await PDFDocument.create({updateMetadata:false}),font=await doc.embedFont(StandardFonts.Helvetica);for(const i of [1,2,3,4])doc.addPage([400,250]).drawText('Independent native page '+i,{x:30,y:200,size:12,font});const source=new Uint8Array(await doc.save()),edition=createHash('sha256').update(source).digest('hex');let opens=0;const open=bytes=>{opens++;return getDocument({data:new Uint8Array(bytes),disableFontFace:true,verbosity:VerbosityLevel.ERRORS});};const session=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,openSource:open}),sections=[],calls=[];
 try{await session.withDocument(async(pdf,lease)=>{assert.ok(lease);for await(const {page,value} of boundedOrderedPageWork({first:1,last:pdf.numPages,width:3,prepare:async page=>{calls.push(page);return readAdaptiveUploadSourcePage({directLease:lease,source,edition,page,sections,OPS});}})){assert.equal(value.page.pageNumber,page);assert.ok(value.raw.items.some(x=>x.str.includes('Independent native page '+page)));sections.push(value.extracted.section);}});assert.equal(opens,1);assert.deepEqual(calls,[1,2,3,4]);assert.deepEqual(sections.map(x=>x.p),[1,2,3,4]);}finally{await session.close();}
});

import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readCleanDerivedPublisherConjunctionBody} from './clean-derived-current-source-proof.mjs';
import {prepareNativeMainBodyProjection} from '../src/native-main-body-projection.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {fileURLToPath} from 'node:url';
import {beginPdfUploadIdentity,pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage} from '../src/adaptive-preview-source-session.mjs';
import {prepareFo11PrimaryLabelReadings} from './ordinary-selected-label-primary-fo11-source.mjs';
import {captureOrdinaryArchiveBody,readOrdinaryArchiveBody,projectOrdinaryArchiveBody} from '../src/ordinary-archive-body.mjs';
import {currentOrdinaryCompleteSupplementGroups} from '../src/ordinary-complete-supplement-source.mjs';
import {createVisualPageHistory} from '../src/visual-page-history.mjs';
import {makeDocumentHistory,historyVisualArchiveDTO} from '../src/document-history.mjs';
import {completedVisualFrameReadingStamp} from '../src/reviewed-results-pack.mjs';
import {createCanvas} from '@napi-rs/canvas';
const source=new Uint8Array(await readFile(process.argv[2])),identity0=beginPdfUploadIdentity(source),edition=await identity0.digest,H=x=>createHash('sha256').update(x).digest('hex');
assert.equal(edition,'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39');
const open=(data,extra={})=>getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});
const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity0.token,openSource:open});
try{await direct.withDocument(async(pdf,lease)=>{
 const sections=[{p:1}],a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(a?.retained);const section=sections[0]=a.extracted.section,doc={fileDigest:edition,sections,renderComparison:()=>{},scannedPages:[]};
 const {body}=await prepareFo11PrimaryLabelReadings({source,edition,doc,section,raw:a.raw,list:a.list});body.label=section.label;
 // Existing production admission preserves these two exact actual printed
 // supply identifiers unchanged; archive test concerns the separate group.
 for(const [i,id] of [[21,'HT4790'],[24,'HT5790S']]){assert.equal(body.lines[i],id);assert.equal(body.result[i],id);body.unresolved[i]=false;}
 const ordinals=[3,4,5,6];assert.deepEqual(ordinals.map(i=>body.unresolved[i]),[false,true,false,true]);assert.ok([4,6].every(i=>body.result[i]!==body.lines[i]&&section.units[i].tr===null));
 let active=true,blockedUnit=null;const current=()=>active,blocked=u=>u===blockedUnit,terms=new Map(),g=currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current,blocked}).find(g=>g.ordinals.join()===ordinals.join());assert.ok(g?.current());
 const args={doc,page:1,body,readings:[],terms,blocked,current},archiveToken=captureOrdinaryArchiveBody(args),archive=readOrdinaryArchiveBody(archiveToken,args);assert.ok(archive?.current(),'actual mixed complete supplemental group must project a reusable archive');
 assert.equal(captureOrdinaryArchiveBody({...args,doc:{...doc,nativeSourceItemAt:null}}),null,'a local typed visual carrier without independent actual native source custody cannot grant archive authority');
 const effective=archive.effective;assert.deepEqual(ordinals.map(i=>effective.result[i]),[g.target,'','','']);assert.deepEqual(ordinals.map(i=>effective.unresolved[i]),[false,false,false,false]);assert.ok(completedVisualFrameReadingStamp(effective));assert.equal(completedVisualFrameReadingStamp(structuredClone(effective)),null,'blank continuation without exact group custody is not complete');
 assert.equal(captureOrdinaryArchiveBody({...args,blocked:u=>u===section.units[4]}),null);
 const corrupt=structuredClone(archive.projection);corrupt[0].members[1].resultSHA='0'.repeat(64);assert.equal(projectOrdinaryArchiveBody(body,corrupt),null);
 const oldLiteral={...body,result:body.result.slice()};oldLiteral.result[29]=oldLiteral.lines[29];
 const corrected=readCleanDerivedPublisherConjunctionBody({doc,section,body:oldLiteral});
 assert.equal(corrected.result[29],'HT1700 及 HT1701');assert.equal(H(corrected.result[29].replace(/\s/gu,'')),'0dbf0ed934fd32b6c4785e36a779482367a5717c86d9558672f44f60247fd68b');
 assert.equal(oldLiteral.result[29],oldLiteral.lines[29]);assert.equal(readCleanDerivedPublisherConjunctionBody({doc:{...doc,nativeSourceItemAt:null},section,body:oldLiteral}),oldLiteral);
 const raw=structuredClone(body);assert.equal(raw.unresolved[4],true);assert.notEqual(raw.result[4],g.target);
 const image={label:'PDF 第 1 頁 · 圖片辨識待校（0 段）',lines:[],result:[],imageReview:{images:0,labels:0,uncertain:0,untranslated:0}};
 let state={docs:new Map(),meta:new Map()},now=0;const history=makeDocumentHistory(async(mode,run)=>{const draft=structuredClone(state),out=await run({get:(s,k)=>structuredClone(draft[s].get(k)),all:s=>structuredClone([...draft[s].values()]),put(s,k,v){draft[s].set(k,structuredClone(v));},clear(s){draft[s].clear();}});if(mode==='readwrite')state=draft;return out;},{now:()=>++now});
 const identity={key:H('fo11-archive-fixture'),fileDigest:edition,recipe:H('fo11-archive-recipe')},generation=(await history.snapshot()).generation,saved={...identity,name:'Controlled archive fixture.pdf',type:'pdf',completed:true,status:'draft',body:[body],images:[image],repairs:[],exportMeta:{pageCount:1}};
 assert.equal((await history.save(saved,{generation})).saved,true);
 // Controlled two different PNGs exercise serialization/validation only.
 // This source test never claims a real full-page painting or Save proof.
 const [x,y,w,h]=section.view.viewBox,ink=s=>{const c=createCanvas(w,h),g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,w,h);g.fillStyle='black';g.fillText(s,5,22);return new Uint8Array(c.toBuffer('image/png'));};
 const originalPNG=ink('BEFORE'),png=ink('AFTER'),rows=body.lines.flatMap((s,i)=>ordinals.includes(i)?i===ordinals[0]?[{rowId:i,source:g.source,translation:g.target,memberOrdinals:ordinals,boxes:[[5,10,100,24]]}]:[]:[{rowId:i,source:s,translation:effective.result[i],memberOrdinals:[i],boxes:[[5,10,100,24]]}]);
 const frame={page:1,width:w,height:h,rotation:0,canvasWidth:w,canvasHeight:h,sourceSHA:edition,originalPNG,originalPNGSHA:H(originalPNG),png,pngSHA:H(png),rows,layout:[],overflow:[],current},job={doc,file:{size:source.length},sections:[body],imageSections:[image],repairs:[]},config={job,store:history,identity,generation,current,pageCurrent:()=>current,readBodyForPage:(page,body)=>captureOrdinaryArchiveBody({...args,page,body})};
 assert.equal(await createVisualPageHistory(config).write({...frame,rows:rows.filter(r=>r.rowId!==3)}),false,'missing whole group row cannot archive projected continuations');
 assert.equal((await createVisualPageHistory(config).write(frame))?.saved,true);
 const stored=(await history.get(identity)).record;assert.deepEqual(stored.body[0].result,raw.result);assert.deepEqual(stored.body[0].unresolved,raw.unresolved);
 const reused=await createVisualPageHistory(config).read(1);assert.ok(reused?.current());assert.equal(reused.rows.find(r=>r.rowId===3).translation,g.target);assert.equal(reused.saveVerified,false);
 assert.equal(await createVisualPageHistory({...config,readBodyForPage:()=>null}).read(1),null);
 const tamper=structuredClone(stored.visualPages);tamper[0].record.rows.find(r=>r.rowId===3).source+='X';assert.throws(()=>historyVisualArchiveDTO(tamper,stored));
 const shifted=structuredClone(stored.visualPages);shifted[0].projection[0].members[1].sourceLength++;assert.throws(()=>historyVisualArchiveDTO(shifted,stored));
 assert.equal((await history.save(saved,{generation})).saved,true);assert.equal((await history.get(identity)).record.visualPages.length,1);
 blockedUnit=section.units[4];assert.equal(reused.current(),false);assert.equal(archive.current(),false);blockedUnit=null;assert.equal(reused.current(),false);
 assert.equal(await createVisualPageHistory({...config,readBodyForPage:()=>archiveToken}).read(1),null);
 // The clean public receiver's actual current main BODY showed these
 // four owned rows in English, despite the independent native whole source
 // and approved target being available. Keep that raw physical state intact.
 const logical={...body,lines:body.lines.slice(),result:body.result.slice(),unresolved:body.unresolved.slice()};
 for(const i of ordinals){section.units[i].put(null);logical.result[i]=logical.lines[i];logical.unresolved[i]=true;}
 const lexical=parseGlossary(defaultTerms('fab'));let denied=null;const logicalArgs={doc,body:logical,records:[],current:()=>true,approvedWhole:{terms:lexical,profile:'fab',current:()=>true,blocked:u=>u===denied}};
 const view=prepareNativeMainBodyProjection(logicalArgs);assert.ok(view?.current(),'actual Fo11 exact current approved whole native source projects into logical BODY without painting');
 assert.equal(H(view.result[3]),H(g.target));assert.deepEqual(ordinals.map(i=>view.result[i]),[g.target,'','','']);assert.deepEqual(ordinals.map(i=>logical.result[i]),ordinals.map(i=>logical.lines[i]));assert.ok(ordinals.every(i=>logical.unresolved[i]&&section.units[i].tr===null));
 assert.equal(prepareNativeMainBodyProjection({...logicalArgs,doc:{...doc,nativeSourceItemAt:null}}),null,'foreign clone without original native source must not borrow native source');
 denied=section.units[4];assert.equal(view.current(),false);assert.equal(prepareNativeMainBodyProjection(logicalArgs),null);denied=null;assert.equal(view.current(),false,'observed active override revokes exact logical projection');
 const next=prepareNativeMainBodyProjection(logicalArgs);assert.ok(next?.current());logical.result[4]='獨立譯文';assert.equal(next.current(),false);assert.equal(prepareNativeMainBodyProjection(logicalArgs),null);logical.result[4]=logical.lines[4];
 assert.equal(next.current(),false);
 const last=prepareNativeMainBodyProjection(logicalArgs);assert.ok(last?.current());lexical.set('wafer','錯誤新詞');assert.equal(last.current(),false);
 console.log(JSON.stringify({edition,ordinals,sourceOnly:true,originalUnresolved:ordinals.map(i=>raw.unresolved[i]),archiveRestored:true,groupTargetSHA:H(g.target)}));
});}finally{await direct.close();}

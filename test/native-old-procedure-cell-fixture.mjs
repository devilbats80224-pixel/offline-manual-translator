// Fresh exact native two-line table cell. The original source is retrieved
// from the scoped fixture, not copied into the test.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {createCanvas,GlobalFonts} from '@napi-rs/canvas';
import {renderText,renderClosedNativeLabelGroup,verifySavedProcedure,verifyAutomaticRelation,parseGlossary,splitLong} from '../src/core.mjs';
import {readNativeOldProcedureCell} from '../src/native-old-procedure-cell.mjs';
import {nativeItemOwnershipForDocument} from '../src/native-item-ownership.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {maintenanceContext,translationIssues} from '../src/translation-quality.mjs';
const H=b=>createHash('sha256').update(b).digest('hex'),edition='1d868d583cf795292b20658601aab07d0e36960c072ca77d3ed3755e3b4338f4',sourceSHA='c89d4123845c4f9977902c94ca6ba05d61165ff48850fba4124bc0c03d853bc2',targetSHA='825aa6a0ce01293bb4a06186930f15b72a7d6d28d9dca4d9b91b7ed98d931ce2';
export async function verifyNativeOldProcedureCellFixture(root,{appSource=null}={}){
 assert.equal(H(await readFile(root+'/manifest.json')),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const hooks=registerHooks({load(url,context,next){if(url.endsWith('.wasm')&&url.includes('/pdfjs-dist/wasm/'))return {shortCircuit:true,format:'module',source:'export default Uint8Array.from(Buffer.from('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+',"base64"));'};return next(url,context);}});
 const {openLayout}=await import('../src/layout.mjs');hooks.deregister();
 const keys=['document','window','FontFace'],saved=keys.map(k=>[k,globalThis[k]]);
 globalThis.document={fonts:{add(){},delete(){}},createElement:()=>createCanvas(1,1)};globalThis.window={document,requestAnimationFrame:f=>setTimeout(f,0),cancelAnimationFrame:clearTimeout};
 globalThis.FontFace=class{constructor(family,bytes){this.family=family;this.loaded=Promise.resolve(this);if(typeof bytes!=='string')assert.ok(GlobalFonts.register(Buffer.from(bytes),family));}load(){return this.loaded;}};
 let doc;
 try{
  const bytes=await readFile(root+'/fixtures/foamtec-12.pdf');assert.equal(H(bytes),edition);doc=await openLayout({name:'foamtec-12.pdf',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)},undefined,{identify:true,allowOcr:true});
  const section=doc.sections[0],u=section.units[19],source=u.orig,owner=nativeItemOwnershipForDocument(doc,1)?.rows[19];assert.equal(H(source),sourceSHA);assert.equal(owner?.sourceSHA,sourceSHA);assert.deepEqual(owner.indices,[63,64,65,66,67]);assert.equal(H(u.boxes[1].text),'92b10182526b9f2cf3fe879d47242a339daf5112a20c5e819a7e03cb2478c04f');
  const profile=detectDocumentProfile(doc.sections),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(doc.sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}),terms=resolved.terms;
  const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('function maintenanceRenderingContext('),end=app.indexOf('\n}',start)+2;
  assert.ok(start>0&&end>start);const contextFn=new Function('maintenanceContext','automaticRenderingScope','documentMaintenanceFor',app.slice(start,end)+'\nreturn maintenanceRenderingContext;')(maintenanceContext,s=>s,()=>false),context=contextFn(doc,0,null,false,null,null);
  assert.equal(context.nativeDocumentRef,doc);assert.equal(context.nativeSectionRef,section);assert.equal(context.sourceOrdinal,undefined);
  const blocked=s=>Boolean(catalogConflict(s,catalogue)??scopedLexicalConflict(s,resolved));assert.equal(blocked(source),false);
  assert.equal(await renderClosedNativeLabelGroup({doc,page:1,unit:u,terms,profile,context,current:()=>true,blocked}),null);
  const parts=splitLong(source);assert.deepEqual(parts,[source]);let provider=0;
  const rawDraft=await renderText(parts[0],terms,()=>{provider++;throw Error('No provider allowed for original source');},context);
  assert.equal(rawDraft.nativeOldProcedureCell,true);assert.equal(rawDraft.pageBoundRecovery,true);assert.equal(rawDraft.sourceOnlyCandidate,true);
  const mergeStart=app.indexOf('            if(parts.length===1){'),mergeEnd=app.indexOf('            }else {',mergeStart);assert.ok(mergeStart>0&&mergeEnd>mergeStart);
  const draft=new Function('parts','pieces','let a;'+app.slice(mergeStart,mergeEnd)+'}return a;')(parts,[rawDraft]);assert.equal(draft.nativeOldProcedureCell,true);assert.equal(draft.pageBoundRecovery,true);assert.equal(draft.sourceOnlyCandidate,true);
  const cacheStart=app.indexOf('cacheableFresh=pieces.length===1'),cacheEnd=app.indexOf(';',cacheStart);assert.equal(new Function('pieces','let cacheableFresh;'+app.slice(cacheStart,cacheEnd+1)+'return cacheableFresh;')([rawDraft]),false);
  const fallbackStart=app.indexOf('          if(a.nativeOldProcedureCell===true){const target=a.text;'),fallbackEnd=app.indexOf('\n',fallbackStart);assert.ok(fallbackStart>0&&fallbackEnd>fallbackStart);
  const scopedCurrent=new Function('a','same','readNativeOldProcedureCell','source','terms','renderContext','let fallbackCurrent;'+app.slice(fallbackStart,fallbackEnd)+'return fallbackCurrent;')(draft,()=>true,readNativeOldProcedureCell,source,terms,context);assert.ok(scopedCurrent());
  const autoStart=app.indexOf('           if(a.verifiedProcedure===true&&!a.pageBoundRecovery'),autoEnd=app.indexOf('\n          }',autoStart);assert.ok(autoStart>0&&autoEnd>autoStart);let automaticOffers=0;
  new Function('a','remembered','builtinText','autoHit','j','memoryOption','offerAutomaticProposal','newAutomaticBatchProposals','i','lines','u',app.slice(autoStart,autoEnd))(draft,null,null,null,{automaticScope:'fab:test'},{checkbox:{checked:true}},()=>automaticOffers++,()=>[],0,[],u);assert.equal(automaticOffers,0);
  const dispositionStart=app.indexOf('const disposition=a.untranslated?'),dispositionEnd=app.indexOf(';',dispositionStart);assert.equal(new Function('a','conflictPairCommit','reviewedPairReceipt','remembered','builtinText','autoHit',app.slice(dispositionStart,dispositionEnd+1)+'return disposition;')(draft,false,null,null,null,null),'source-only');
  assert.ok(app.includes('!a.nativeClosedStepBody&&!a.nativeOldProcedureCell)))'));assert.ok(app.includes('!a.nativeClosedStepBody&&!a.nativeOldProcedureCell&&\$(\'learning-collect\').checked)'));
  assert.equal(H(draft.text),targetSHA);assert.equal(draft.review,false);assert.equal(draft.caution,false);assert.equal(draft.verifiedProcedure,true);assert.equal(Boolean(draft.untranslated),false);assert.equal(provider,0);
  assert.deepEqual(translationIssues(source,draft.text,context.maintenanceContext),[]);assert.ok(await verifySavedProcedure(source,draft.text,terms,{...context,sourceOrdinal:19}));
  assert.equal(await verifyAutomaticRelation(source,draft.text,terms,{...context,documentScope:'amat-pvd-txz',automaticMemoryScope:'amat-pvd-txz'}),false);
  const putStart=app.indexOf('           u.put(a.text);pairPlaced=true;'),putEnd=app.indexOf('           // A memo represents',putStart);assert.ok(putStart>0&&putEnd>putStart);
  const placed=new Function('u','a','let pairPlaced=false;'+app.slice(putStart,putEnd)+'return pairPlaced;')(u,draft);assert.ok(placed);assert.equal(u.tr,draft.text);assert.equal(section.units[10].tr,null);
  let negatives=0;
  for(const c of [{...context,nativeDocumentRef:null},{...context,nativeSectionRef:doc.sections[1]},{...context,nativePageUnits:section.units.slice()},{...context,nativePageLines:context.nativePageLines.slice(1)},{...context,sourceOrdinal:18},{...context,documentDigest:'0'.repeat(64)}]){assert.equal(readNativeOldProcedureCell(source,terms,c),null);negatives++;}
  for(const s of [source.replace('Some','All'),source.replace('™',''),source+' additional claim',u.boxes[1].text]){assert.equal(readNativeOldProcedureCell(s,terms,context),null);negatives++;}
  terms.set(source.toLowerCase(),'使用者指定');assert.equal(readNativeOldProcedureCell(source,terms,context),null);terms.delete(source.toLowerCase());negatives++;
  assert.ok(terms.userKeys instanceof Set&&!terms.userKeys.has('procedure'));terms.userKeys.add('procedure');assert.equal(readNativeOldProcedureCell(source,terms,context),null);terms.userKeys.delete('procedure');negatives++;
  const left=section.units[10],box=left.boxes[0],y=box.y;box.y=y+1;assert.equal(readNativeOldProcedureCell(source,terms,context),null);assert.equal(scopedCurrent(),false);box.y=y;assert.equal(scopedCurrent(),false);negatives+=3;
  return {actualBodyRows:1,provider,negatives,verifiedProcedure:true,automaticStore:false,automaticOffers,disposition:'source-only',paintAuthority:false};
 }finally{await doc?.closeComparison();for(const [k,v] of saved)if(v===undefined)delete globalThis[k];else globalThis[k]=v;}
}

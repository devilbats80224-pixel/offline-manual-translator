import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
// Exact fixed public originals. Only typed digests and closed-role counts
// are emitted. No raw source/target strings or PDF output are retained.
import assert from 'node:assert/strict';
import {compileSourceExtraction} from './source-extraction-closure.mjs';
import {readFile,lstat,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {readProtectedOperationalRelation} from '../src/protected-operational-relations.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {renderText,verifySavedProcedure,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext,translationIssues} from '../src/translation-quality.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x));
const specs=[["mit-lam-rainbow","27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b",1,27,"b085f039c8ab3db284e2963f8f53d1fcdde7a34d886216fbacaf45dfdf2c6ba3","75768c4f203d143c7c6fcfd9632cb01de1156b9a5a3ce7e3bd5bfcc87b9ec2e1","0a8dd8246b830731360b846d336611af9775799ddb5ff8a7572214c8285c5f2a","186394c3b120cd22ef95807820f9e863eccabec536d1a25e9a2a161f8c1d1aa5","e05993064adc5028dd852cb959d0de806e526f5d9831ba8fb84b902b21fe20d2","c37c5ca6854757fc1f05d22880d01275e4130b2757f13f976615b5ff9d40d03a"],["asml-cornell-stepper-training","00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042",13,7,"5bef22599c8081a5e7102d99b6498da87b1ff92aec5e139a56bde8b4b7ce32e1","72e14fe0983d5f4205b6ba549cbce02097d8cc4a0246e6d12f130abbfac63087","4c75ecfe31d3940fe5d361bd03e4070abd4dad1390ea8f5124c530b11d2a97ba","75016044be5605cd6ce6d75c5bed16e22f401ddd66ccdc37ed8614d4a4651a95","f07b1fc1d5568637ab8911cb39c530374eb64d13878d0d7eafeb80fcb4425818","860f30615a45c9bd30cf095b105aeddf938261279729c6963c4c923327a45322"],["foamtec-03","7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451",3,18,"51fd29018fe1edaed267ad336185bfd3d786ffa2c33572039775d7e7625254cf","ac5f2a681645ceaaafae6a72bd733a1071620e342c6549fe94df30c985d6b7b1","6c0ede77acbdb709e57fd3d8de6fd3885d4f0cb10501ee99993ba010c0ca5322","e64c44cb93f124ed371dbf198cae2bc9ed0776516a07980840d79040e14d1e5a","c9314781ac6bde61d493edfaf05ec15a2dbbdcf624126c53f6deb449d8eb35dc","f8b7eea9419d4bc49d3a77489aea2b65ed362202ce4e7a861a88021c17a03583"],["foamtec-08","bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67",5,7,"d6b28ef6959905823abf58a097f21557588d5acbf575a081351343fd6ec4c8f9","0d33ee6480ec3327b6c7592c613167c1acb7668636df8c8621c59e39db4f90d1","acee926457d1f06456ef43863e38514bff7bb43a11bdb683d2de69cc9394ea2f","7d796c893d35afa51c84549369f674aa4392a34d6a983faaa25e92ca32c44b92","32fd326a50893dd2da102146ed0f4ae9b023446ca80a8d0cec121a562f3c976e","6d861ee0204b8897d2b74a074541932c898c33b6674cdc97fb4e790aaa686397"],["amat-p5000-arizona-pecvd","817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc",4,5,"23c3b7a4d94fe200a92debba7c493c317d1c741d8ce89cd194770b8f1c3cdc2a","a478f7ceca8dcd847684c25e25f51fcb6d5a5312558a964a5961737bcbca56d2","f0d17e213b22ddf896141e9a02b37cd25493edd38b7f93e01fae10dd08a6d593","832b2d8fe5237fed8697b13a1cd203274f33e1a54a09289b66bff8459eac8a9c","9916812d94ac8b78d2a5cd40923280756c5ae884e8fbbcc7e20450a162a77f45","15fc5c2c83ce0118fb06a849a59fca63f260b52252c66b5a4466a2fac321b681"],["foamtec-13","fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899",3,6,"a7f2ff0f1a1c28c33872ffa641744e7203b7af51a2e6f5491f97ae0ed140ae00","b00e553798afac0cadcea9a37518ea69d20b190828bf6140fc5b3986be29aea4","118c36bbcfd8337e92b4d29c19a88df48361270b6e12da5d1ba42d5a94558b41","dad7749ee48c44df87376cc89ff5037e896ba538923a03df2ca5a4b19a395587","e21f0c2d445ca8dbe770b14cac70617d3f0697f36f9bb7bcee8ef3a048e278df","e1005ce6127453db997d913f3c972acce0e8e747db681704b56e2419f236dc1f"],["amat-p5000-arizona-pecvd","817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc",3,14,"9747760ee618c6dd336627ff7322b9dc1eca8c0e428f3f4b6c5df02a9ae7f95b","b0b6f9dbdfb5ce46c6098b22a682e60a0b8db9d8f97947fb0fa336b42994062a","0acf86ca217aaa8f92e7ada400395c06f7e2cecc19b9e3b7a0ce0b5255ad91f0","229391b349e1143921da3df2975be1069b0d600d83e668bb62f33fae8531bd38","3a72b9a8c9ff80b42902c57f8858fb44bb701387aad3bcc05366aa18b8121dc5","d9f74ddbb7076bc2aedfe84f577e2d974095781d4b586d0ad751f6dcb983bd3c"]];
// Exact current segmentation variants: same public edition, source, target,
 // individual native boxes and neighboring roles. Only the surrounding
 // page's parser grouping changed. Historical page shape remains explicit.
 const shapeVariants=Object.freeze({
  'mit-lam-rainbow:1':Object.freeze({ordinal:22,pageSHA:'0c5a50fc8143c05d3f007793579c3f58af4350efa4b0b31edf871ef22d564705'}),
  'asml-cornell-stepper-training:13':Object.freeze({ordinal:6,pageSHA:'5272b3796da0fd0eebe46d3b1614e7887baf8afe7b3ae8741514a3574cf2847b'}),
  'amat-p5000-arizona-pecvd:3':Object.freeze({ordinal:13,pageSHA:'0a53a125ca8e8223017356b0e242bdaf3c22c95c6fccb7b0b6a388cd1d242c0b'})
 });
 export function exactProtectedOperationalFixtureShape(spec,lines){
  const [id,,page,historicalOrdinal,,,historicalPageSHA]=spec,current=J(lines),candidate=shapeVariants[id+':'+page];
  if(current===historicalPageSHA)return historicalOrdinal;
  return candidate?.pageSHA===current?candidate.ordinal:null;
 }
 export const protectedOperationalFixtureSpecs=Object.freeze(specs.map(r=>Object.freeze(r.slice())));
// Independently reviewed original source scope has priority over the old
// deterministic role. The sole current successor removes quotation marks
// from a literal control state, without changing the protected operation.
const quoteOnlySuccessor=Object.freeze({edition:'817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc',page:4,sourceSHA:'23c3b7a4d94fe200a92debba7c493c317d1c741d8ce89cd194770b8f1c3cdc2a',priorTargetSHA:'a478f7ceca8dcd847684c25e25f51fcb6d5a5312558a964a5961737bcbca56d2',targetSHA:'e887913b2b2db4e5970393dc20dd4142fe6c7e91d592818121f9609e996c486f',evidenceSHA:'70b3f2fdabb72b746320d40d47ab204ca8971f0faf5665d38d64128b46e2093e'});
export async function verifyProtectedOperationalCurrentTarget(spec,source,lines,context,terms,noModel){
 const [,edition,page,,sourceSHA,targetSHA]=spec,scope={edition,page,kind:'body',source},old=readProtectedOperationalRelation(source,lines,context);
 assert.equal(H(source),sourceSHA);assert.ok(old);assert.equal(H(old),targetSHA);
 const current=readAcceptedPageAssociation(scope),positive=readPositiveApprovedSense(source,scope);assert.ok(current);assert.equal(positive?.scope,'exact-source-origin');assert.equal(positive.targetSHA,current.targetSHA);assert.equal(current.sourceSHA,sourceSHA);assert.equal(current.paintAuthority,false);assert.equal(current.saveAuthority,false);assert.equal(current.automaticStore,false);
 if(current.targetSHA!==targetSHA){const q=quoteOnlySuccessor;assert.deepEqual([edition,page,sourceSHA,targetSHA,current.targetSHA,current.evidenceSHA],[q.edition,q.page,q.sourceSHA,q.priorTargetSHA,q.targetSHA,q.evidenceSHA]);assert.equal(old.replace('「BYPASS」',' BYPASS'),current.translation);}
 assert.equal(readApprovedDomainRelation(source,lines,context),current.translation);assert.ok(admitsDomainSentence(source,current.translation));assert.ok(printedNumericInvariant(source,current.translation).exact);assert.deepEqual(translationIssues(source,current.translation,context.maintenanceContext),[]);
 const r=await renderText(source,terms,noModel,context);assert.equal(r.text,current.translation);assert.equal(r.sourceOnlyCandidate,true);assert.equal(r.positiveApprovedSense,'exact-source-origin');assert.equal(r.verifiedProcedure,false);assert.equal(await verifySavedProcedure(source,r.text,terms,context),false);
 assert.equal(readAcceptedPageAssociation({...scope,edition:'0'.repeat(64)}),null);return current.targetSHA;
}
export async function verifyProtectedOperationalFixture(fixtureRoot){
 const appURL=new URL('../src/app.mjs',import.meta.url),app=await readFile(appURL,'utf8'),start=app.indexOf('function maintenanceRenderingContext('),end=app.indexOf('\nglobalThis.pdfjsWorker=',start);
 assert.ok(start>=0&&end>start);
 const compileContext=await compileSourceExtraction({sourceURL:appURL,source:app,body:app.slice(start,end),suffix:'return maintenanceRenderingContext;'});
 const makeContext=compileContext({});
 const root=await realpath(fixtureRoot),manifest=await readFile(path.join(root,'manifest.json'));
 assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const originals=JSON.parse(manifest).rows,documents=new Map();for(const r of specs){const a=documents.get(r[0])??[];a.push(r);documents.set(r[0],a);}
 let positive=0,negative=0,modelBlocked=0;
 const noModel=()=>{modelBlocked++;throw Error('no inference');};
 const terms=[parseGlossary(defaultTerms('fab')),parseGlossary(defaultTerms('litho')),new Map()];
 for(const [id,entries] of documents){
  const original=originals.find(r=>r.id===id);assert.ok(original);const file=path.join(root,'fixtures',id+'.pdf'),st=await lstat(file);assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(await realpath(file),file);
  const bytes=new Uint8Array(await readFile(file));assert.equal(bytes.length,original.bytes);assert.equal(H(bytes),original.sha256);
  const loading=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS}),cache=new Map();
  try{
   const d=await loading.promise;assert.equal(d.numPages,original.pages);
   async function page(n){if(n<1||n>d.numPages)return null;if(cache.has(n))return cache.get(n);const pg=await d.getPage(n);try{
    const raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:n,OPS});cache.set(n,section.units);return section.units;
   }finally{pg.cleanup();}}
   for(const spec of entries){
    const [,edition,n,,sourceSHA,targetSHA,,boxSHA,prevSHA,nextSHA]=spec;
    assert.equal(edition,original.sha256);const units=await page(n),prev=await page(n-1),next=await page(n+1),lines=units.map(u=>u.orig),ordinal=exactProtectedOperationalFixtureShape(spec,lines);
    assert.ok(ordinal,'exact current or historical source page fingerprint');const unit=units[ordinal-1];
    assert.equal(H(unit.orig),sourceSHA);assert.equal(unit.text,unit.orig);
    assert.equal(J(unit.boxes.map(b=>[b.x,b.y,b.w,b.h])),boxSHA);
    const prior=ordinal>1?units[ordinal-2].orig:prev?.at(-1)?.orig,end=ordinal<units.length?units[ordinal].orig:next?.[0]?.orig;
    assert.equal(prior===undefined?'document-start':H(prior),prevSHA);assert.equal(end===undefined?'document-end':H(end),nextSHA);
    const sections=[];sections[n-1]={p:n,units};if(prev)sections[n-2]={p:n-1,units:prev};if(next)sections[n]={p:n+1,units:next};
    const context=makeContext({sections,renderComparison:true,fileDigest:edition},n-1,null,maintenanceContext(lines));
    assert.equal(context.sourcePage,n);assert.deepEqual(context.nativePageLines,lines);
    if(next)assert.deepEqual(context.nativeAdjacentPageLines.next,{page:n+1,lines:next.map(u=>u.text)});
    const target=readProtectedOperationalRelation(unit.orig,lines,context);assert.ok(target);assert.equal(H(target),targetSHA);
    assert.ok(admitsDomainSentence(unit.orig,target));assert.ok(printedNumericInvariant(unit.orig,target).exact);assert.deepEqual(translationIssues(unit.orig,target,context.maintenanceContext),[]);
    for(const map of terms)await verifyProtectedOperationalCurrentTarget(spec,unit.orig,lines,context,map,noModel);
    // Exact source uniqueness, complete clauses and adjacent role are
    // necessary for every original occurrence, even when the wording repeats.
    const badLines=[...lines];badLines.push(unit.orig);assert.equal(readProtectedOperationalRelation(unit.orig,badLines,context),null);negative++;
    assert.equal(readProtectedOperationalRelation(unit.orig,[],context),null);negative++;
    const appended=unit.orig+' Extra instruction.';assert.equal(readProtectedOperationalRelation(appended,lines.map(l=>l===unit.orig?appended:l),context),null);negative++;
    positive++;
   }
  }finally{await loading.destroy();}
 }
 assert.equal(positive,7);assert.equal(modelBlocked,0);return {positive,negative,modelBlocked,sourceOnly:true,paintAuthority:false,automaticMemoryAuthority:false};
}

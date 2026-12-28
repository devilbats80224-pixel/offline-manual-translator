import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {compileReconstructedFixture,compileSourceExtraction} from './source-extraction-closure.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('direct reviewed whole is current original raw owner + exact existing context, not a physical grant',async()=>{
 const sourceBytes=new Uint8Array([3,8,2,9]),edition=H(sourceBytes),source='Inspect the chamber and clean the seal.',target='檢查腔室並清潔密封件。',texts=['AMAT Endura',source,'Inspect the chamber.'];
 const raw={items:texts.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,90-i*20],width:str.length*4,height:10,hasEOL:true,fontName:'f'}))};
 const boxes=raw.items.map(r=>({...nativeLineSourceProjection([r]),noOverlay:false})),units=boxes.map(b=>({...b,boxes:[b],tr:null,put(v){this.tr=v;}})),view={width:320,height:120,rotation:0,transform:[1,0,0,-1,0,120],viewBox:[0,0,320,120],convertToPdfPoint:(x,y)=>[x,120-y]};
 const section={p:1,label:'PDF 第 1 頁',view,units},sections=[section];
 recordNativeItemOwnership(raw,section,new Map(boxes.map((b,i)=>[b,[i]])));
 const pin={member:0,role:'reviewed-current-direct-single-v1',previousSHA:H(texts[0]),nextSHA:H(texts[2])},catalogue={edition,pageCount:1,page:1,rotation:0,rawCount:raw.items.length,rawSHA:H(JSON.stringify(raw.items.map(r=>[r.str,r.dir,r.transform,r.width,r.height,r.hasEOL]))),nativeSHA:H(JSON.stringify([1,0,units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])])])),affected:[{index:1,sourceSHA:H(source)}],nativeGroups:true,members:[{index:1,sourceSHA:H(source),targetSHA:H(target),target}],reviewedDirectNativeAliases:[pin]};
 const compile=await compileReconstructedFixture(),args={source:sourceBytes,edition,pageCount:1,raw,section,sections},api=compile([catalogue]);
 const token=await api.preparePublicReconstructedBodyReading(args);assert.ok(token);
 const doc={fileDigest:edition,sections,renderComparison(){throw Error('no paint');},scannedPages:[],nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition),publicReconstructedBodyReadingAt:()=>api.readPublicReconstructedBodyReading(token)};
 const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile);assert.ok(scope);
 const proof=doc.publicReconstructedBodyReadingAt(1),context={doc,page:1,profile,scope},owned=api.readReviewedDirectNativeAssociations(proof,context);
 assert.equal(owned.length,1);assert.equal(owned[0].reading,proof.readings[0]);assert.equal(owned[0].text,target);
 assert.equal(owned[0].paintAuthority,false);assert.equal(owned[0].automaticStore,false);assert.equal(api.readPublicReconstructedPrimaryGroups(proof,{edition,section,sections}),null);
 assert.equal(api.readReviewedDirectNativeAssociations({...proof},context).length,0);assert.equal(api.readReviewedDirectNativeAssociations(proof,{...context,doc:{...doc,sections:[...sections]}}).length,0);
 const older=compile([{...catalogue,reviewedDirectNativeAliases:[]}]),old=await older.preparePublicReconstructedBodyReading(args);assert.ok(old);assert.equal(older.readReviewedDirectNativeAssociations(older.readPublicReconstructedBodyReading(old),context).length,0);
 for(const invalid of [{...pin,nextSHA:'0'.repeat(64)},{...pin,member:1}]){
  const a=compile([{...catalogue,reviewedDirectNativeAliases:[invalid]}]),t=await a.preparePublicReconstructedBodyReading(args);assert.ok(t);assert.equal(a.readReviewedDirectNativeAssociations(a.readPublicReconstructedBodyReading(t),context).length,0);
 }
 const url=new URL('../src/source-semantic-group.mjs',import.meta.url),text=await readFile(url,'utf8'),mockImports=['readReviewedDirectNativeAssociations','readReviewedCompleteNativeAssociations','reviewedCompleteNativeAssociationCandidates','reviewedCompleteNativeAssociationSupersessions'];
 const run=await compileSourceExtraction({sourceURL:url,source:text,body:text.replace(/^import .*;$/gmu,'').replace(/export /gu,''),mockImports,suffix:'return {prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,translateNativeContinuedParagraph,commitContinuedParagraphReading,currentApprovedCommittedParagraphReading,reviewedNativeCompleteGroupTarget,committedContinuedParagraphReadingCurrent};'});
 const sem=run(Object.fromEntries(mockImports.map(k=>[k,api[k]]))),terms=parseGlossary(defaultTerms(profile));
 let blocked=false,live=true,mutate=false;const opts={profile,scope,terms,current:()=>live,blocked:()=>{if(mutate)live=false;return blocked;}};
 const assoc=sem.prepareReviewedCompleteNativeAssociations(doc,0,opts),groups=sem.reviewedNativeCompleteGroupsForPage(doc,0,assoc);assert.equal(groups.length,1);
 const body={lines:texts,result:texts.slice(),unresolved:[false,true,false]},group=groups[0];let providers=0;
 const draft=await sem.translateNativeContinuedParagraph(group,doc,{current:()=>true,maintenance:true,reviewedTerms:terms,reviewedProfile:profile,reviewedScope:scope,translate:()=>{providers++;throw Error('no inference');},accept:()=>true});
 assert.ok(draft);assert.equal(draft.text,target);assert.equal(providers,0);assert.equal(sem.commitContinuedParagraphReading(draft,doc,()=>true),true);assert.ok(sem.currentApprovedCommittedParagraphReading(draft,doc,1));
 const physURL=new URL('../src/native-paragraph-physical-runtime.mjs',import.meta.url),phys=await readFile(physURL,'utf8'),slice=phys.slice(phys.indexOf('export function bindNativeParagraphPhysicalReading'),phys.indexOf('// Reuse the committed whole-reading lease')).replace(/export /gu,'');
 const bind=new Function('owned','committedContinuedParagraphReadingCurrent','reviewedNativeCompleteGroupTarget',slice+';return bindNativeParagraphPhysicalReading;')(new WeakMap(),sem.committedContinuedParagraphReadingCurrent,sem.reviewedNativeCompleteGroupTarget);
 assert.equal(bind({doc,reading:draft,body,current:()=>true}),null);assert.deepEqual(body.result,texts);assert.equal(units[1].tr,null);
 mutate=true;assert.equal(sem.currentApprovedCommittedParagraphReading(draft,doc,1),null,'external blocked callback revoked current page');mutate=false;live=true;
 assert.equal(sem.currentApprovedCommittedParagraphReading(draft,doc,1),null,'observed callback drift cannot revive');
 blocked=true;assert.equal(sem.prepareReviewedCompleteNativeAssociations(doc,0,opts)?.active.length,0);blocked=false;
 const changed=new Map(terms);Object.defineProperty(changed,'userKeys',{value:new Set(['chamber'])});assert.equal(sem.prepareReviewedCompleteNativeAssociations(doc,0,{...opts,terms:changed})?.active.length,0);
 const oldBox=units[1].boxes[0];oldBox.x+=1;assert.equal(owned[0].current(),false);oldBox.x-=1;assert.equal(owned[0].current(),false);
});
test('only genuine partial English local result on independently selected direct route is a miss; other roles still conservative',async()=>{
 const src=await readFile(new URL('../src/core.mjs',import.meta.url),'utf8'),a=src.indexOf('export async function nativeParagraphMemberEstablished'),b=src.indexOf('// Closed printed safety-list roles.',a),body=src.slice(a,b).replace('export ','');
 const source='Inspect the chamber and clean the seal.',partial='檢查腔室 and clean the seal.',complete='檢查腔室並清潔密封件。';
 assert.ok(translationIssues(source,partial,true).includes('english-clause-left'));
 let draft={text:partial};const run=new Function('renderText','translationIssues','compactRetryBudgetKey',body+';return nativeParagraphMemberEstablished;')(async()=>draft,translationIssues,Symbol());
 assert.equal(await run(source,new Map()),true);assert.equal(await run(source,new Map(),{},{reviewedDirectWhole:true}),false);
 for(const d of [{text:complete},{text:partial,privateReviewedSlot:true},{text:partial,verifiedProcedure:true},{text:partial,sourceConflict:true},{text:source}]){
  draft=d;assert.equal(await run(source,new Map(),{},{reviewedDirectWhole:true}),true);
 }
});

test('reviewed compound role requires both complete restrictive command and explicit prohibition, not generic grammar relaxation',async()=>{
 const {screenReviewedSingleMemberMainRole}=await import('../src/source-semantic-group.mjs');
 // Two already tested public structural phrases, combined here solely as
 // controlled synthetic role input (not an assertion of the actual manual).
 const source='Concentrate on scrubbing only the top portion of chamber walls (the areas above heater) DO NOT ALLOW DI WATER TO RUN BELOW HEATER';
 const target='僅集中刷洗腔室壁上部（加熱器上方的區域），不得讓去離子水（DI WATER）流至加熱器下方。';
 assert.equal(screenReviewedSingleMemberMainRole(source,target,'closed-paragraph-v1'),false);
 assert.equal(screenReviewedSingleMemberMainRole(source,target,'closed-standalone-v1'),false);
 const role='closed-restricted-cleaning-prohibition-v1';
 assert.equal(screenReviewedSingleMemberMainRole(source,target,role),true);
 for(const bad of [source.replace('DO NOT','DO'),source.replace('BELOW','ABOVE'),source.replace('only',''),source+' WHILE BYPASSING THE REGULATOR',source.replace('the areas above heater','the areas below heater'),source+' and',source.split(' DO NOT')[0]])assert.equal(screenReviewedSingleMemberMainRole(bad,target,role),false);
 for(const bad of [target.replace('不得','可以'),target.replace('加熱器下方','加熱器上方'),target.replace('去離子水','異丙醇'),target.replace('僅集中','集中')])assert.equal(screenReviewedSingleMemberMainRole(source,bad,role),false);
});

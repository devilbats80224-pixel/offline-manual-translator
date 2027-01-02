import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {compileSourceExtraction} from './source-extraction-closure.mjs';
import {nativeLineSourceProjection,recordNativeItemOwnership,nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('explicit complete typed caption binds adjacent current owners as one exact reading, not independent target fragments',async()=>{
 const url=new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),code=await readFile(url,'utf8');
 const compile=await compileSourceExtraction({sourceURL:url,source:code,body:code.replace(/^import .*;$/gmu,'').replace(/^export /gmu,''),mockImports:['catalog','reviewedComplete'],suffix:'return {snapshot,reviewedFontNames,fontPartitionSHA,reviewedOwnerSHA,preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readReviewedCompleteNativeAssociations};'});
 const source=Uint8Array.of(91,81,6,38),edition=H(source),texts=['Chamber cleaning reference','Fig 7: AX144 MiniGRIP','handle','Next row'];
 const raw={items:texts.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,100-i*16],width:70,height:10,hasEOL:true,fontName:'f'}))};
 const view={width:220,height:140,rotation:0,transform:[1,0,0,-1,0,140],viewBox:[0,0,220,140],convertToPdfPoint:(x,y)=>[x,140-y]};
 const boxes=raw.items.map(r=>({...nativeLineSourceProjection([r]),noOverlay:false}));const section={p:1,label:'PDF 第 1 頁',view,units:boxes.map(b=>({text:b.text,orig:b.text,boxes:[b],tr:null}))};recordNativeItemOwnership(raw,section,new Map(boxes.map((b,i)=>[b,[i]])));
 const sections=[section],doc={fileDigest:edition,sections,renderComparison(){}};const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile);assert.equal(profile,'fab');
 const basis=compile({catalog:[],reviewedComplete:{ownerProofVersion:2,pages:[]}}),s=basis.snapshot(raw,section),names=basis.reviewedFontNames(s),owner=nativeItemOwnershipForPage(section);
 const rows=[1,2].map(index=>({index,sourceSHA:H(texts[index]),ownerSHA:basis.reviewedOwnerSHA(owner.rows[index],s,names)})),whole=texts.slice(1,3).join(' '),target='圖 7：AX144 MiniGRIP 握柄';
 const pin={edition,page:1,pageCount:1,rotation:0,rawCount:raw.items.length,rawSHA:H(s.rawShape),nativeSHA:H(s.nativeShape),fontPartitionSHA:basis.fontPartitionSHA(names),groups:[{rows,sourceSHA:H(whole),targetSHA:H(target),target,previousSHA:H(texts[0]),nextSHA:H(texts[3]),typedCaptionRole:{kind:'reviewed-complete-typed-caption-v1',scope:profile+':document-'+edition}}]};
 const run=pages=>compile({catalog:[],reviewedComplete:{ownerProofVersion:2,pages:structuredClone(pages)}});const args={source,edition,pageCount:1,raw,section,sections};
 const api=run([pin]),token=await api.preparePublicReconstructedBodyReading(args);assert.ok(token);const proof=api.readPublicReconstructedBodyReading(token);assert.equal(proof.readings.length,1);assert.equal(proof.readings[0].target,target);assert.equal(proof.readings[0].source,whole);assert.equal(proof.paintAuthority,false);assert.equal(proof.ownerApproved,false);assert.equal(proof.automaticStore,false);
 const associations=api.readReviewedCompleteNativeAssociations(proof,{doc,page:1,profile,scope});assert.equal(associations.length,1);assert.equal(associations[0].typedCaptionRole,true);assert.equal(associations[0].atomicSemanticComplete,true);assert.deepEqual(associations[0].ordinals,[1,2]);assert.equal(associations[0].text,target);assert.equal(associations[0].automaticStore,false);assert.equal(associations[0].paintAuthority,false);
 for(const mutate of [g=>{g.target=g.target.replace('7','8');g.targetSHA=H(g.target)},g=>{g.target=g.target.replace('MiniGRIP','MiniGrip');g.targetSHA=H(g.target)},g=>{g.target=g.target.replace('AX144','AX145');g.targetSHA=H(g.target)},g=>{g.target=g.target.replace('圖','步驟');g.targetSHA=H(g.target)},g=>g.rows.pop(),g=>g.rows[1].ownerSHA='0'.repeat(64),g=>g.nextSHA='0'.repeat(64),g=>g.typedCaptionRole.scope='fab:document-'+'a'.repeat(64),g=>g.singleMemberMainRole='reviewed-typed-label-v1']){const other=structuredClone(pin);mutate(other.groups[0]);const a=run([other]);assert.ok(!a.readPublicReconstructedBodyReading(await a.preparePublicReconstructedBodyReading(args))?.readings.length);}
 const untyped=structuredClone(pin);delete untyped.groups[0].typedCaptionRole;const u=run([untyped]),ut=await u.preparePublicReconstructedBodyReading(args),up=u.readPublicReconstructedBodyReading(ut);assert.ok(!u.readReviewedCompleteNativeAssociations(up,{doc,page:1,profile,scope})[0]?.typedCaptionRole);
 section.units[1].boxes[0].x++;assert.equal(associations[0].current(),false);
});

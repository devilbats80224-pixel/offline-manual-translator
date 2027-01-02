import {memoSynchronousNativeSourceRead} from '../src/native-synchronous-source-read-fence.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import pin from '../src/fo10-tiled-cover-logical-source.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense,prepareAcceptedNativeBodyPage} from '../src/reviewed-accepted-page-associations.mjs';
import {requiresIndependentApprovedSourceRole} from '../src/approved-domain-relations.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {currentRequiredReadingEquivalent} from '../src/current-required-reading-equivalence.mjs';
import {readPublisherShortLabelRelation} from '../src/publisher-short-labels-relations.mjs';
import {captureFo10TiledCoverSourceOwners} from '../src/fo10-tiled-cover-source.mjs';

test('exact Fo10 source-only proof keeps completed target separate and admits seven current accepted rows, not arbitrary metadata',async()=>{
 const [tiledSource,acceptedSource]=await Promise.all(['fo10-tiled-cover-source','reviewed-accepted-page-associations'].map(n=>readFile(new URL('../src/'+n+'.mjs',import.meta.url),'utf8')));
 const H=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const units=()=>pin.groups.map(g=>({text:g.source,orig:g.source,boxes:[structuredClone(g.box)],tr:null}));
 const ordinals=[2,3,4,12,13,15,16],proofs=new WeakMap(),raw={},list={fnArray:[1],argsArray:[[]]},OPS={};
 // Isolated private-registry seam tests the real source/current and accepted
 // lookup implementation against the independently bundled exact pin.
 // Actual raw/operator admission is separately tested in the existing
 // ordinary-source-scene-real.mjs real one-open fixture.
 const start=tiledSource.indexOf('const own='),end=tiledSource.indexOf('const norm='),helpers=start<0?'':tiledSource.slice(start,end);
 const verify=tiledSource.slice(tiledSource.indexOf('export function verifyFo10TiledCover('),tiledSource.indexOf('export function readFo10TiledCoverVariant(')).replaceAll('export function ','function ');
 const api=new Function('proofs','pin','H','sha','same','sourceFragments','fo10TiledRasterPartition','namedOrthogonalRasterPlacements',helpers+verify+'return {verifyFo10TiledCover,capture:typeof captureFo10TiledCoverSourceOwners==="function"?captureFo10TiledCoverSourceOwners:null,shape:typeof sourceShape==="function"?sourceShape:null,viewShape:typeof viewShape==="function"?viewShape:null};')(proofs,pin,H,sha,same,()=>true,()=>true,()=>[]);
 const make=()=>{
  const section={p:1,view:{rotation:0,viewBox:[0,0,612,792]},units:units()},doc={fileDigest:pin.edition,sections:[section]},terms=parseGlossary(defaultTerms('fab'));
  const refs=section.units.slice(),view=section.view;proofs.set(section,{raw,list,OPS,live:()=>true,units:section.units,refs,boxes:refs.map(u=>u.boxes),boxRefs:refs.map(u=>u.boxes.slice()),view,viewShape:api.viewShape?.(view),fn:list.fnArray,args:list.argsArray,fnCodes:list.fnArray.slice(),argRefs:list.argsArray.slice(),shape:verify.includes("sourceShape(section.units)")?api.shape(units()):H(units()),valid:true});
  const context={nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:view,nativePageRotation:0,documentDigest:pin.edition,sourcePage:1,nativePageLines:section.units.map(u=>u.text)};
  return {doc,section,terms,context};
 };
 const f=make();assert.ok(api.verifyFo10TiledCover(raw,f.section));f.section.units[2].tr=pin.groups[2].target;
 assert.ok(api.verifyFo10TiledCover(raw,f.section),'actual pinned source shape must not expire at independently committed target');
 const bindings={memoSynchronousNativeSourceRead,issuedAcceptedNativeOccurrences:new WeakMap(),captureNativeItemOwnershipRowsForDocument:()=>new Map(),captureFo10TiledCoverSourceOwners:api.capture,requiresIndependentApprovedSourceRole,readAcceptedPageAssociation,readPositiveApprovedSense,printedNumericInvariant,translationIssues,admitsDomainSentence,conditionScreen,exactBrandOrder,acceptsApprovedEtchText,acceptsApprovedBrandText,projectRequiredTerminology,currentRequiredReadingEquivalent};
 const actual=acceptedSource.slice(acceptedSource.indexOf('export function prepareAcceptedNativeBodyPage('),acceptedSource.indexOf('// Native model references reuse')).replace('export function ','function ');
 const conjunction=acceptedSource.slice(acceptedSource.indexOf('function closedPublisherPartConjunction('),acceptedSource.indexOf('const issuedAcceptedNativeOccurrences='));
 const prepare=new Function(...Object.keys(bindings),'readPublisherShortLabelRelation','boundedSourceSHA256',conjunction+actual+'return prepareAcceptedNativeBodyPage;')(...Object.values(bindings),readPublisherShortLabelRelation,sha);
 const run=(f,blocked=()=>false)=>prepare({...f,current:()=>true,blocked,ordinals});
 const readings=run(f);assert.equal(readings.size,7);assert.equal(readings.get(f.section.units[2]).text,'清潔前');assert.equal(readings.get(f.section.units[3]).text,'清潔後');
 for(const i of ordinals){const u=f.section.units[i],v=readings.get(u);assert.equal(v.text,pin.groups[i].target);assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);assert.ok(u.boxes[0].noOverlay);u.tr=v.text;assert.ok(v.current());}
 assert.equal(captureFo10TiledCoverSourceOwners(f.doc,1,ordinals),null,'caller-shaped exact pin cannot mint real private owner');assert.equal(prepareAcceptedNativeBodyPage({...f,current:()=>true,blocked:()=>false,ordinals}).size,0);
 f.section.units[2].tr='其他譯文';assert.equal(readings.get(f.section.units[2]).current(),false);f.section.units[2].tr=pin.groups[2].target;assert.equal(readings.get(f.section.units[2]).current(),false);assert.ok(api.verifyFo10TiledCover(raw,f.section));
 const originalAfter=f.terms.get('after');f.terms.set('after','其他');assert.equal(readings.get(f.section.units[3]).current(),false);if(originalAfter===undefined)f.terms.delete('after');else f.terms.set('after',originalAfter);assert.equal(readings.get(f.section.units[3]).current(),false);
 const other=make();assert.equal(run(other,u=>u===other.section.units[2]).has(other.section.units[2]),false);other.doc.fileDigest='0'.repeat(64);assert.equal(run(other).size,0);
 const shape=make();const shapeRead=run(shape);shape.section.units[2].sourceRole='foreign';assert.equal(shapeRead.get(shape.section.units[2]).current(),false);delete shape.section.units[2].sourceRole;assert.equal(api.verifyFo10TiledCover(raw,shape.section),false);
 const accessor=make();const acc=run(accessor);let calls=0;Object.defineProperty(accessor.section.units[2],'tr',{get(){calls++;return pin.groups[2].target;},configurable:true});assert.equal(acc.get(accessor.section.units[2]).current(),false);assert.equal(calls,0);
 const geo=make(),g=run(geo);const x=geo.section.units[2].boxes[0].x;geo.section.units[2].boxes[0].x=x+1;assert.equal(g.get(geo.section.units[2]).current(),false);geo.section.units[2].boxes[0].x=x;assert.equal(api.verifyFo10TiledCover(raw,geo.section),false);
});

test('Fo10 current graphic reading uses the existing private exact native tiled lease instead of OCRing every fragment',async()=>{
 const {readCompactTiledOrPhotoSource}=await import('../src/compact-reviewed-tiled-and-photo-source.mjs'),{adjacentWordmarkRows}=await import('../src/reviewed-adjacent-wordmark.mjs'),{verifiedCanonicalPublicSourceOrigin}=await import('../src/verified-public-query.mjs');
 const source=await readFile(new URL('../src/compact-reviewed-tiled-and-photo-source.mjs',import.meta.url),'utf8'),tiled=await readFile(new URL('../src/fo10-tiled-cover-source.mjs',import.meta.url),'utf8'),H=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),proofs=new WeakMap(),raw={},list={fnArray:[1],argsArray:[[]]},OPS={};
 const helpers=tiled.slice(tiled.indexOf('const own='),tiled.indexOf('const norm=')),verify=tiled.slice(tiled.indexOf('export function verifyFo10TiledCover('),tiled.indexOf('export function readFo10TiledCoverVariant(')).replaceAll('export function ','function ');
 const api=new Function('proofs','pin','H','sha','same','sourceFragments','fo10TiledRasterPartition','namedOrthogonalRasterPlacements',helpers+verify+'return {capture:captureFo10TiledCoverSourceOwners,shape:sourceShape,viewShape};')(proofs,pin,H,sha,same,()=>true,()=>true,()=>[]);
 const units=()=>pin.groups.map(g=>({text:g.source,orig:g.source,boxes:[structuredClone(g.box)],tr:null})),section={p:1,view:{rotation:0,viewBox:[0,0,612,792]},units:units()},inventory={rasterCount:2332,annotationUnknown:false,unboundRaster:false},doc={fileDigest:pin.edition,sections:[section,...Array.from({length:6},(_,i)=>({p:i+2}))],graphicInventoryAt:()=>inventory};
 const refs=section.units.slice(),view=section.view;
 proofs.set(section,{raw,list,OPS,live:()=>true,units:section.units,refs,boxes:refs.map(u=>u.boxes),boxRefs:refs.map(u=>u.boxes.slice()),view,viewShape:api.viewShape(view),fn:list.fnArray,args:list.argsArray,fnCodes:list.fnArray.slice(),argRefs:list.argsArray.slice(),shape:api.shape(units()),valid:true});
 const req={doc,page:1,bytes:2793081,current:()=>true,overridden:()=>false};
 assert.equal(readCompactTiledOrPhotoSource(req),null,'actual private source lease cannot be minted by caller-shaped metadata');
 const body=source.slice(source.indexOf('const photoEdition=' )).replaceAll('export const ','const ').replaceAll('export function ','function ');
 const read=new Function('notes','captureFo10TiledCoverSourceOwners','fo10TiledCoverEdition','adjacentWordmarkRows','verifiedCanonicalPublicSourceOrigin','sha','readAcceptedPageAssociation','readPositiveApprovedSense',body+'return readCompactTiledOrPhotoSource;')({},api.capture,pin.edition,adjacentWordmarkRows,verifiedCanonicalPublicSourceOrigin,sha,readAcceptedPageAssociation,readPositiveApprovedSense);
 const proof=read(req);assert.ok(proof?.current());assert.equal(proof.reviewedCount,2332);assert.equal(proof.images,4);assert.equal(proof.rows.length,3);assert.equal(proof.paintAuthority,false);
 assert.deepEqual(proof.rows.map(r=>r.source),adjacentWordmarkRows.map(r=>r.source));assert.equal(read({...req,overridden:()=>true}),null);inventory.rasterCount--;assert.equal(proof.current(),false);assert.equal(read(req),null);
});

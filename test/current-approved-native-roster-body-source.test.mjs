import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import pins from '../src/current-approved-native-roster-body-source.json' with {type:'json'};
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import {prepareAcceptedNativeBodyPage,readAcceptedNativeBodyOccurrence} from '../src/reviewed-accepted-page-associations.mjs';
import {prepareApprovedNativeRosterBodyReadings,readApprovedNativeRosterBodyReading} from '../src/current-approved-native-roster-body-reading.mjs';
const fixture=p=>{
 const original=pack.find(x=>x.rawSHA===p.edition);
 const sections=structuredClone(original.nativeSkeleton),section=sections[p.page-1],doc={fileDigest:p.edition,sections},terms=new Map(),lines=section.units.map(u=>u.text);
 const context={nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:section.view,nativePageRotation:section.view.rotation,documentDigest:doc.fileDigest,sourcePage:p.page,nativePageLines:lines};
 return {doc,section,bytes:p.sourceBytes,terms,context,current:()=>true,blocked:()=>false};
};
test('52 independently reviewed actual native source owners across 14 exact original pages complete known reading without pretending physical item custody',()=>{
 let count=0;
 for(const pin of pins.entries){
  const f=fixture(pin);assert.equal(prepareAcceptedNativeBodyPage(f).size,0,'old glyph-item-only path cannot read when exact current physical item registry is held');
  const rows=prepareApprovedNativeRosterBodyReadings(f);assert.equal(rows.size,pin.rows.length);
  for(const g of pin.rows){const u=f.section.units[g.ordinal],r=rows.get(u);assert.ok(r);assert.equal(r.sourceSHA,g.sourceSHA);assert.equal(r.targetSHA,g.targetSHA);assert.equal(r.evidenceSHA,g.evidenceSHA);assert.equal(r.physicalAuthority,false);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.equal(r.automaticStore,false);
   assert.equal(readApprovedNativeRosterBodyReading(r,f),r);assert.equal(readAcceptedNativeBodyOccurrence(r,f),null);assert.equal(readApprovedNativeRosterBodyReading({...r},f),null);count++;}
 }
 assert.equal(count,52);
});
test('foreign edition/page, altered source member/geometry, fresh generation, user override and unrelated nonapproved rows are not granted source or physical authority',()=>{
 const pin=pins.entries[0],f=fixture(pin),i=pin.rows[0].ordinal;
 const foreign=fixture(pin);foreign.doc.fileDigest='a'.repeat(64);foreign.context.documentDigest=foreign.doc.fileDigest;assert.equal(prepareApprovedNativeRosterBodyReadings(foreign).size,0);
 assert.equal(prepareApprovedNativeRosterBodyReadings({...f,bytes:f.bytes+1}).size,0);
 const changed=fixture(pin);changed.section.units[i].orig+=' changed';changed.section.units[i].text=changed.section.units[i].orig;changed.context.nativePageLines[i]=changed.section.units[i].orig;assert.equal(prepareApprovedNativeRosterBodyReadings(changed).size,0);
 const rows=prepareApprovedNativeRosterBodyReadings(f),entry=rows.get(f.section.units[i]);assert.ok(entry);
 assert.equal(readApprovedNativeRosterBodyReading(entry,fixture(pin)),null);
 assert.equal(rows.has(f.section.units.find((u,j)=>!pin.rows.some(r=>r.ordinal===j))),false);
 f.section.units[i].boxes[0].x+=1;assert.equal(entry.current(),false);f.section.units[i].boxes[0].x-=1;assert.equal(entry.current(),false);
 const override=fixture(pin);override.blocked=u=>u===override.section.units[i];const unaffected=prepareApprovedNativeRosterBodyReadings(override);assert.equal(unaffected.size,pin.rows.length-1);
 const t=fixture(pin);let live=true;t.current=()=>live;const r=prepareApprovedNativeRosterBodyReadings(t).get(t.section.units[i]);assert.ok(r);live=false;assert.equal(r.current(),false);
});
test('actual ordinary owner dispatcher prioritizes authenticated roster reading and emits the existing current source-bound immediate event without claiming paint',()=>{
 const app=fs.readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/prepareApprovedNativeRosterBodyReadings\(\{doc:coverageDoc,section:s,bytes:j\.file\.size,terms,context:renderContext,current:batchCurrent,/u);
 assert.match(app,/if\(rosterReading\?\.current\(\)&&!groupOwner&&!conflict\)return \{u,a:\{text:rosterReading\.text,[^\n]*sourceOnlyCandidate:true[^\n]*acceptedCurrentBodyReceipt:rosterReading/u);
 assert.match(app,/readAcceptedNativeBodyOccurrence\(d\.acceptedCurrentBodyReceipt,\{doc:coverageDoc,section:s\}\)\?\?readApprovedNativeRosterBodyReading/u);
});

test('current exact source-bound damaged owner is excluded from unrelated generic neighboring regrouping, but no unrelated raw owner is reserved',()=>{
 const app=fs.readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),affected=new Map([['6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7:6',[7]],['6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7:7',[8]],['6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7:8',[18]],['74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03:4',[4]],['74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03:5',[3,4]]]);let count=0;
 for(const pin of pins.entries.filter(x=>affected.has(x.edition+':'+x.page)))for(const index of affected.get(pin.edition+':'+pin.page)){
  const f=fixture(pin),u=f.section.units[index],exactRosterReadings=prepareApprovedNativeRosterBodyReadings(f);assert.ok(u.orig.includes('\ufffd'));assert.ok(exactRosterReadings.get(u)?.current());
  const unowned=f.section.units.find((_,i)=>!pin.rows.some(r=>r.ordinal===i));assert.ok(unowned);assert.equal(exactRosterReadings.has(unowned),false);
  // First actual predicate in the currently extracted generic grouping
  // admission. The previous path could not see the current independent
  // roster (all other generic predicates may be false).
  const blocked=kind=>{const code=app.match(new RegExp('const '+kind+'=u=>([^|]+)\\|\\|','u'))?.[1];assert.ok(code);return new Function('exactRosterReadings','u','return '+code)(exactRosterReadings,u);};
  assert.equal(blocked('logicalGroupBlocked'),true);assert.equal(blocked('intactLogicalSourceBlocked'),true);
  assert.equal(readAcceptedNativeBodyOccurrence(exactRosterReadings.get(u),f),null);
  count++;
 }assert.equal(count,6);
});

test('five actual retained exact public technical source rows formerly blocked even identical approved semantics now admit the same current semantic owner; reconstructed primary sixth shares exact source/target',async()=>{
 const {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,sameCurrentPublicTechnicalApprovedOwner}=await import('../src/public-technical-phrases.mjs');
 const {readAcceptedPageAssociation}=await import('../src/reviewed-accepted-page-associations.mjs');
 const {parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const cases=[['6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',6,7],['6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',7,8],['74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',4,4],['74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',5,3],['74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',5,4]];
 for(const [edition,page,i] of cases){
  const pin=pins.entries.find(x=>x.edition===edition&&x.page===page),f=fixture(pin),u=f.section.units[i];f.doc.renderComparison=()=>{};f.doc.scannedPages=[];f.terms=parseGlossary(defaultTerms('fab'));
  const token=await preparePublicTechnicalPhrasePage(f.doc,f.section,{terms:f.terms,overridden:()=>false}),reading=publicTechnicalPhraseReading(token,u),approved=readAcceptedPageAssociation({source:u.text,edition,page,kind:'body'});assert.ok(reading&&approved);assert.equal(reading.targetSHA,approved.targetSHA);assert.equal(reading.sourceSHA,approved.sourceSHA);
  assert.equal(prepareApprovedNativeRosterBodyReadings({...f,blocked:u=>Boolean(publicTechnicalPhraseReading(token,u))}).has(u),false,'former unconditional technical blocker');
  const rows=prepareApprovedNativeRosterBodyReadings({...f,blocked:(v,a)=>Boolean(publicTechnicalPhraseReading(token,v))&&!sameCurrentPublicTechnicalApprovedOwner(token,v,a)});assert.equal(rows.get(u)?.targetSHA,approved.targetSHA);
  assert.equal(sameCurrentPublicTechnicalApprovedOwner(token,u,{...approved,targetSHA:'a'.repeat(64)}),false);assert.equal(sameCurrentPublicTechnicalApprovedOwner(token,u,{...approved,edition:'b'.repeat(64)}),false);assert.equal(sameCurrentPublicTechnicalApprovedOwner(token,{...u},approved),false);
  assert.equal(readAcceptedNativeBodyOccurrence(rows.get(u),f),null);assert.equal(rows.get(u).paintAuthority,false);assert.equal(rows.get(u).saveAuthority,false);
 }
 // The sixth R21 actual original owner has a currently present native
 // reconstruction proof (live receipt in private QA), not an ordinary
 // public-technical source row. Its retained exact primary source/target
 // reference is the same independently current approved owner, so the
 // shared token predicate does not exclude genuine primaryOnly readings.
 const {default:reconstructed}=await import('../src/public-reconstructed-body-catalog.json',{with:{type:'json'}}),edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',pin=pins.entries.find(x=>x.edition===edition&&x.page===8),f=fixture(pin),u=f.section.units[18],a=readAcceptedPageAssociation({source:u.text,edition,page:8,kind:'body'}),r=reconstructed.find(x=>x.edition===edition&&x.page===8).primaryGroups.flatMap(g=>g.rows).find(r=>r.index===18);
 assert.ok(a&&r);assert.equal(r.sourceSHA,a.sourceSHA);assert.equal(r.targetSHA,a.targetSHA);assert.equal(r.target,a.translation);
 const code=fs.readFileSync(new URL('../src/public-technical-phrases.mjs',import.meta.url),'utf8'),app=fs.readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(code,/sourceSHA:r\.sourceSHA,targetSHA:r\.targetSHA,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,primaryOnly:true/u);
 assert.match(app,/Boolean\(publicTechnicalPhraseReading\(publicTechnical,u\)\)&&!sameCurrentPublicTechnicalApprovedOwner\(publicTechnical,u,approved\)/u);
});

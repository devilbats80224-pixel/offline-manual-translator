import test from 'node:test';import assert from 'node:assert/strict';
import {preparedNativeTargetSlots,fitPreparedNativeTarget,readProtectedNativePreparedArtifact} from '../src/protected-native-prepared-artifact.mjs';
test('exact approved indented source slots do not expand into neighboring target',()=>{const heading=[89.76,422.4,123.42,435.6],first=[151.8,424.38,502.92,435.6],second=[89.76,411.84,544.5,422.4];assert.deepEqual(preparedNativeTargetSlots([first,second]),[first,second]);assert.deepEqual(preparedNativeTargetSlots([heading,first,second]),[heading,first,second]);assert.equal(preparedNativeTargetSlots([[0,0,0,1]]),null);});
test('target geometry fitted by measured text without breaking identifiers or allowing forged artifact',()=>{const ctx={font:'',measureText(t){return{width:[...t].length*Number(this.font.match(/([\d.]+)px/)[1])*.7};}};const f=fitPreparedNativeTarget({ctx,text:'HT1700 及 HT1701',box:[0,0,60,30],nominal:16});assert.ok(f);assert.equal(f.lines.join(''),'HT1700 及 HT1701');assert.ok(f.lines.every(t=>!t.includes('HT170')||t.includes('HT1700')||t.includes('HT1701')));assert.equal(readProtectedNativePreparedArtifact(Object.freeze({}),{}),null);});
import {completePreparedNativePlacements} from '../src/protected-native-prepared-artifact.mjs';
test('early prepared frame owns strict cells directly, without later legacy paint records',()=>{let strictCurrent=true;const units=['first approved','strict original','literal identifier','last group'].map(orig=>({orig})),section={units},q=[1,2,3,4],displayRows=[{unit:units[1],line:0,used:true,current:()=>strictCurrent,scope:q,translation:'核准中文'}],prepared={current:()=>true,placements:[{rowId:0,memberOrdinals:[0,3],source:'first approved last group',translation:'完整中文',boxes:[q]}]},rows=units.map(u=>({source:u.orig,boxes:[q]})),args={section,displayRows,prepared,literalUnits:new Set([units[2]]),rows,project:x=>x};
 const result=completePreparedNativePlacements(args);assert.deepEqual(result.flatMap(r=>r.memberOrdinals??[r.rowId]).sort(),[0,1,2,3]);assert.equal(result[0].translation,'核准中文');assert.equal(completePreparedNativePlacements({...args,displayRows:[]}),null);strictCurrent=false;assert.equal(completePreparedNativePlacements(args),null);});
import {createPreparedNativeAuthorityGate} from '../src/protected-native-prepared-artifact.mjs';
test('nested callbacks do not replay whole source scene; real transaction boundaries still independently check it',()=>{let physical=0,logical=0,active=true,scene=true;const p={logicalCurrent:()=>{logical++;return active;},current:()=>{physical++;return scene;}};const g=createPreparedNativeAuthorityGate(p,()=>true);assert.ok(g.exactBoundary());for(let i=0;i<256;i++)assert.ok(g.live());assert.equal(physical,1,'old nested full scene validation would repeat once per SHOW');assert.ok(g.exactBoundary());assert.equal(physical,2);assert.equal(logical,258);scene=false;assert.equal(g.exactBoundary(),false);active=false;assert.equal(g.live(),false);assert.equal(g.exactBoundary(),false);});
import {capturePreparedNativeGraphicLayer} from '../src/protected-native-prepared-artifact.mjs';
test('only issued current actual wordmark can append a source-bound graphic crop',async()=>{const fabricated={current:()=>true,box:[1,1,10,10],rows:[{source:'wrong',translation:'任意'}]};assert.equal(await capturePreparedNativeGraphicLayer({wordmark:fabricated,current:()=>true}),null);});
test('actual public-BOM descriptor has no singleton used mask; exact existing strict proof and physical ranges authorize it',()=>{let current=true;const u={orig:'ScrubPAD'},section={units:[u]},displayRows=[{unit:u,scope:[10,20,30,40],translation:'清潔研磨墊',kind:'public-bom',current:()=>current,retained:[]}],prepared={current:()=>true,placements:[]},q=[15,25,45,55],args={section,displayRows,prepared,literalUnits:new Set(),rows:[],project:()=>{throw Error('strict range is already actual physical coordinates');}};
 assert.equal(completePreparedNativePlacements(args),null,'actual old used-mask gate would refuse the valid descriptor');assert.deepEqual(completePreparedNativePlacements({...args,strictPixelRanges:[q],strictCurrent:()=>current})?.[0].boxes,[q]);assert.equal(completePreparedNativePlacements({...args,strictPixelRanges:[q],strictCurrent:()=>false}),null);current=false;assert.equal(completePreparedNativePlacements({...args,strictPixelRanges:[q],strictCurrent:()=>true}),null);});
test('actual exact strict native prepared-artifact branch is independent of ordinary raster overlay policy',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const prefix='// Complete independently approved source + current strict carrier:',start=source.indexOf(prefix),end=source.indexOf('const body=earlyLabelCover.body',start);assert.ok(start>0&&end>start);
 const guard=source.slice(start,end).match(/if\(([^\n]+)\)\{/u)?.[1];assert.ok(guard);
 const evaluate=new Function('state','with(state){return !!('+guard+');}');
 const state={protectedSupplementDisplay:true,direct:true,scopedPreview:true,explicitSave:false,basePreviewOnly:false,exactOwnerLedger:null,genericPageToken:null,scoped:[],directOriginalLease:{},nativeRegion:{},canvasViewport:{rotation:0},earlyLabelCover:{current:()=>true},sourcePlaneInputCurrent:()=>true,sections:[{}],preparedStrictPayload:new Uint8Array([1])};
 // Application actual direct selection passes false for SOP, true for usual
 // ordinary source. Both still require the exact strict native carrier path.
 assert.match(app,/nativeScopedPreview:!__LITE__,nativeOrdinaryVisualDraftOverlay:!fullSopOffline&&!__LITE__/u);
 for(const nativeOrdinaryVisualDraftOverlay of [false,true]){
  const now={...state,artworkControl:{nativeOrdinaryVisualDraftOverlay}};
  assert.equal(evaluate(now),true,'native prepared route must not depend on raster ordinary mode');
  for(const denied of [{scopedPreview:false},{protectedSupplementDisplay:false},{earlyLabelCover:{current:()=>false}},{sourcePlaneInputCurrent:()=>false},{directOriginalLease:null},{preparedStrictPayload:null},{sections:[{},{}]},{nativeRegion:null},{exactOwnerLedger:{}},{scoped:[{}]},{canvasViewport:{rotation:90}},{explicitSave:true},{basePreviewOnly:true}]){
   assert.equal(evaluate({...now,...denied}),false,JSON.stringify(Object.keys(denied)));
  }
 }
 assert.match(source.slice(start,start+7000),/completePreparedNativePlacements\(/u);
 assert.match(source.slice(start,start+7000),/nativePreparedApprovedArtifact:prepared\.token/u);
});
test('same complete Fo11 32-owner route keeps all independently verified coverage roles; held or foreign owner cannot complete either surface',()=>{
 // Actual source fixture protected-fo11-current-occurrences-source.mjs
 // independently confirms the strict [16,19], literal 8 and remaining
 // approved 22 roles. This test exercises coverage routing, not PDF paint.
 const units=Array.from({length:32},(_,i)=>({orig:'current native row '+i})),section={units};
 const scope=i=>[i*10,0,i*10+5,5],strict=[16,19],literal=[15,18,20,21,23,24,25,28],group=[3,4,5,6],ordinary=units.flatMap((u,i)=>strict.includes(i)||literal.includes(i)||group.includes(i)?[]:[i]);
 let strictLive=true,preparedLive=true;
 const displayRows=strict.map(i=>({unit:units[i],kind:'public-bom',scope:scope(i),translation:'已核對',current:()=>strictLive,retained:[]}));
 const approved=[...ordinary.map(i=>[i]),group].map(ordinals=>({rowId:ordinals[0],memberOrdinals:ordinals,source:ordinals.map(i=>units[i].orig).join(' '),translation:'核准中文',boxes:ordinals.map(scope)}));
 const rows=units.map((u,i)=>({source:u.orig,boxes:[scope(i)]}));
 const args={section,displayRows,strictPixelRanges:strict.map(scope),strictCurrent:()=>strictLive,prepared:{current:()=>preparedLive,placements:approved},literalUnits:new Set(literal.map(i=>units[i])),rows,project:x=>x};
 for(const _surface of ['ordinary','sop']){
  const result=completePreparedNativePlacements(args);assert.deepEqual(result.flatMap(r=>r.memberOrdinals??[r.rowId]).sort((a,b)=>a-b),units.map((u,i)=>i));
  assert.equal(completePreparedNativePlacements({...args,prepared:{...args.prepared,placements:approved.slice(1)}}),null);
  assert.equal(completePreparedNativePlacements({...args,displayRows:[{...displayRows[0],unit:{...units[16]}},displayRows[1]]}),null);
  strictLive=false;assert.equal(completePreparedNativePlacements(args),null);strictLive=true;
  preparedLive=false;assert.equal(completePreparedNativePlacements(args),null);preparedLive=true;
 }
});

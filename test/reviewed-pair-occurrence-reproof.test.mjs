import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {exactSourceAnchor,exactSourceAnchorCandidates} from '../scripts/reviewed-pair-source-reproof.mjs';
import {exactJoinedOccurrenceAnchor,exactRepeatedOccurrenceAnchor} from '../scripts/reviewed-pair-occurrence-reproof.mjs';
import {classifyReviewedPairAudit} from '../scripts/reviewed-pair-audit-intake.mjs';
import {bundledOccurrenceSourcePins,bundledOccurrenceReproofSHA,bundledPrecisionOccurrenceReproofSHA} from '../src/reviewed-pair-occurrence-source-pins.mjs';
import {bundledReviewedPairSourcePins,bundledReviewedPairIndex} from '../src/reviewed-pair-bundled.mjs';
const H=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const item=(text,x,w,y=12,h=9)=>({text,x,y,w,h,pixelBox:[x,y,x+w,y+h],upright:true});
const line=(source,items)=>({orig:source,text:source,boxes:[{x:items[0].x,y:items[0].y,w:Math.max(...items.map(x=>x.x+x.w))-items[0].x,h:Math.max(...items.map(x=>x.h)),noOverlay:false,styleRuns:items.map(({text,x,y,w})=>({text,x,y,w}))}]});
test('exact native gap-concatenated source red on old global text span, green on own complete physical line; foreign/geometry negatives',()=>{
 const raw=[item('ST',0,10),item('EP 1:',10.2,20)],unit=line('STEP 1:',raw);
 assert.equal(exactSourceAnchor(raw,unit.orig),null);
 assert.equal(exactJoinedOccurrenceAnchor(raw,unit,[unit]),H({start:0,end:1,itemsSha:H(raw),boxes:raw.map(({x,y,w,h})=>[x,y,w,h])}));
 const other=line('Other',[item('Other',4,6)]);
 assert.equal(exactJoinedOccurrenceAnchor(raw,unit,[unit,other]),null);
 assert.equal(exactJoinedOccurrenceAnchor([...raw,item('Other',4,6)],unit,[unit]),null);
 for(const changed of [{...unit,boxes:[{...unit.boxes[0],x:0.1}]},{...unit,boxes:[{...unit.boxes[0],noOverlay:true}]},{...unit,boxes:[{...unit.boxes[0],styleRuns:[{...unit.boxes[0].styleRuns[0],w:11},unit.boxes[0].styleRuns[1]]}]},{...unit,orig:'ST EP 1:',text:'ST EP 1:'}]){
  assert.equal(exactJoinedOccurrenceAnchor(raw,changed,[changed]),null);
 }
 assert.equal(exactJoinedOccurrenceAnchor([{...raw[0],upright:false},raw[1]],unit,[unit]),null);
});
test('existing ambiguous repeated source only binds distinct physical occurrence, cannot share or invent owner',()=>{
 const a=item('CONTROL PANEL',0,100),b=item('CONTROL PANEL',0,100,36),raw=[a,b],u=line(a.text,[a]),v=line(b.text,[b]);
 assert.equal(exactSourceAnchorCandidates(raw,u.orig).length,2);assert.equal(exactSourceAnchor(raw,u.orig),null);
 assert.equal(exactRepeatedOccurrenceAnchor(raw,u,[u,v]),H({start:0,end:0,itemsSha:H([a]),boxes:[[0,12,100,9]]}));
 const duplicate=line(a.text,[a]);assert.equal(exactRepeatedOccurrenceAnchor(raw,u,[u,duplicate]),null);
 assert.equal(exactRepeatedOccurrenceAnchor([a],u,[u]),null);
});
test('independently anchored bundled exact record is counted separately from original audit anchor, drift cannot self-certify',async()=>{
 const pins=bundledReviewedPairSourcePins(),ix=await bundledReviewedPairIndex(),r=bundledOccurrenceSourcePins[0];
 assert.equal(pins.length,1967);assert.equal(H(pins.slice(0,1706)),'9c544c1207f9818a3d1b56699da2e0de4c57316cb54b2e31be0d0acc0f65aebf');
 assert.equal(H(bundledOccurrenceSourcePins.slice(0,55)),'857e25766c98e0288fcd1c414762e79a68cd20f075995318bc4236782302197a');
 assert.equal(H(bundledOccurrenceSourcePins),'8f62a5e57c46964f0ea9c21c53e9c4470da4e36d73a5c00d3d619c6dcac540d4');
 assert.equal(bundledPrecisionOccurrenceReproofSHA,'be77ffc2cddabbf893d24315e61c8dc7cc1a75708ca2d91f3870c0568ad72da5');
 assert.equal(bundledOccurrenceReproofSHA,'000a4127b8cecce0256560f5ba2f6c44fd9b99107fab27328d05deab7d496215');
 assert.ok(bundledOccurrenceSourcePins.every(x=>x.target===null&&Object.isFrozen(x)));assert.equal(pins.filter(x=>x.state==='source-only').length,7);
 assert.deepEqual(ix,{records:1967,held:0,sourceKeys:705,contextKeys:1329,conflicts:0,automaticStore:false,paintAuthority:false});
 const page={edition:r.edition,page:r.page,sourceNativeSHA:r.sourceNativeSHA,sourceGeometrySHA:r.sourceGeometrySHA,rows:[{kind:'body',ordinal:r.ordinal,category:'chineseScreenClear',sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,sourceAnchorSHA:null,procedureRelation:false,qaFlags:[]}]};
 const counts=classifyReviewedPairAudit([page],[r]).counts;assert.equal(counts.existingExact,0);assert.equal(counts.existingIndependentAnchor,1);assert.equal(counts.existingDeterministic,1);
 for(const row of [{...page.rows[0],targetSHA:H('wrong')},{...page.rows[0],sourceAnchorSHA:H('new')}])assert.equal(classifyReviewedPairAudit([{...page,rows:[row]}],[r]).counts.existingDrift,1);
 assert.equal(classifyReviewedPairAudit([page],[{...r,nativeAnchorSHA:H('forged')}]).counts.existingDrift,1);
});
test('native decimal baseline rounding retains exact full geometry and rejects foreign drift',()=>{
 const raw=[item('ST',0,10),item('EP 1:',10.2,20,12.0001)],u=line('STEP 1:',raw);
 u.boxes[0].h=9.0001;
 assert.equal(exactSourceAnchor(raw,u.orig),null);
 assert.equal(exactJoinedOccurrenceAnchor(raw,u,[u]),H({start:0,end:1,itemsSha:H(raw),boxes:raw.map(({x,y,w,h})=>[x,y,w,h])}));
 const bad=[raw[0],item('EP 1:',10.2,20,12.0002)],v=line('STEP 1:',bad);v.boxes[0].h=9.0002;
 assert.equal(exactJoinedOccurrenceAnchor(bad,v,[v]),null);
 const wrongHeight={...u,boxes:[{...u.boxes[0],h:9}]};
 assert.equal(exactJoinedOccurrenceAnchor(raw,wrongHeight,[wrongHeight]),null);
 assert.equal(exactJoinedOccurrenceAnchor([...raw,item('Foreign',4,2)],u,[u]),null);
});

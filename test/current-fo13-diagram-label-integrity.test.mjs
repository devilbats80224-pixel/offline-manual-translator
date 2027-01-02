import test from 'node:test';import assert from 'node:assert/strict';
import {currentFo13RightDiagramLabel,hasFo13RightDiagramBacking,unchangedFo13LabelSourceBand} from '../src/current-fo13-diagram-label-integrity.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const p=packs.find(q=>q.id==='foamtec-13'),s=p.nativeSkeleton[4],b=p.body[4];
const input=i=>({edition:p.rawSHA,page:5,ordinal:i,source:b.lines[i],target:b.result[i],box:s.units[i].boxes[0]});
test('only two source-owned native right diagram labels, not copied left label or foreign role',()=>{
 for(const i of [16,21])assert.ok(currentFo13RightDiagramLabel(input(i)));
 for(const i of [13,19,20])assert.equal(currentFo13RightDiagramLabel(input(i)),null);
 for(const change of [{page:4},{edition:'a'.repeat(64)},{target:'其他'},{box:{...input(21).box,x:144.72}}])assert.equal(currentFo13RightDiagramLabel({...input(21),...change}),null);
 const owner={doc:{fileDigest:p.rawSHA},page:5,ordinal:21,source:b.lines[21],target:b.result[21],unit:s.units[21]},right=[427.2499681,401.6949158,503.5999756,461.9949217];
 assert.equal(hasFo13RightDiagramBacking(owner,[right]),true);assert.equal(hasFo13RightDiagramBacking(owner,[[143.4999847,398.6948726,219.8499852,458.994873]]),false);
});
test('actual retained Fo13 right Inlet pattern: preceding fringe changes, entire separate source glyph band still visible; substantive target changes not rejected',()=>{
 // Actual verified default viewport crop is 31×19: preceding translated
 // paragraph rows0–2 change; row3 blank; original glyph rows4–15 unchanged.
 // Source-free synthetic pixels preserve that exact observed relationship.
 const w=31,h=19,original=new Uint8ClampedArray(w*h*4).fill(255),ink=(y,x,v)=>{const k=(y*w+x)*4;original[k]=original[k+1]=original[k+2]=v;};
 for(let y=0;y<3;y++)ink(y,1,0);for(let y=4;y<16;y++)for(let x=5;x<10;x++)ink(y,x,0);
 const host=original.slice();host.fill(255,0,3*w*4);assert.deepEqual(unchangedFo13LabelSourceBand({before:original,after:host,width:w,height:h}),{start:4,end:16});
 const translated=host.slice();translated.fill(255,4*w*4,16*w*4);translated[5*w*4+12]=0;assert.equal(unchangedFo13LabelSourceBand({before:original,after:translated,width:w,height:h}),null);
 assert.deepEqual(unchangedFo13LabelSourceBand({before:original,after:original.slice(),width:w,height:h}),{start:4,end:16});
 const foreign=original.slice();foreign[0]=12;assert.equal(unchangedFo13LabelSourceBand({before:foreign,after:foreign.slice(),width:w,height:h}),null);
});
test('actual false singleton metadata withdrawn without removing correct left counterpart or other source owners',async()=>{
 const {withdrawFo13LabelPlacementRecords}=await import('../src/current-fo13-diagram-label-integrity.mjs');
 const source=(i)=>({rowId:i,source:b.lines[i],translation:b.result[i],boxes:[[1,1,2,2]]}),right=source(16),left=source(19),inlet=source(21),leftInlet=source(13),placements=[right,left,inlet,leftInlet];
 const layout=[{...right,page:5},{...left,page:5},{...inlet,page:5},{...inlet,page:4}],overflow=[{...right,page:5,state:'search-pending'},{...left,page:5,state:'search-pending'}];
 const scope=currentFo13RightDiagramLabel(input(16));assert.equal(withdrawFo13LabelPlacementRecords({ordinal:16,scope,page:5,placements,falseRows:[left],body:b,layout,overflow}),false);
 assert.ok(withdrawFo13LabelPlacementRecords({ordinal:16,scope,page:5,placements,falseRows:[right],body:b,layout,overflow}));assert.deepEqual(placements,[left,inlet,leftInlet]);assert.deepEqual(layout.map(r=>r.rowId),[19,21,21]);assert.equal(overflow[0].rowId,19);
 assert.ok(withdrawFo13LabelPlacementRecords({ordinal:21,scope:currentFo13RightDiagramLabel(input(21)),page:5,placements,falseRows:[inlet],body:b,layout,overflow}));assert.deepEqual(placements,[left,leftInlet]);assert.equal(layout.at(-1).page,4);
});
test('actual Fo13 right native Inlet/Inside cannot gain searchable target from unrelated fringe; left peers remain distinct',async()=>{
 const {collectVisualDraftSearchRows}=await import('../src/pdf-preview-scope.mjs');
 const W=928,H=1200,original=new Uint8ClampedArray(W*H*4).fill(255),after=original.slice(),rects=new Map([[16,[683,527,726,545]],[21,[648,480,679,499]],[19,[254,546,298,563]],[13,[219,483,250,503]]]);
 const ink=(pixels,x,y)=>{const k=(y*W+x)*4;pixels[k]=pixels[k+1]=pixels[k+2]=0;};
 const rows=[],placements=[];for(const [i,q] of rects){
  const [l,t,r,b]=q;for(let y=t+4;y<b-3;y++)for(let x=l+3;x<r-4;x++)ink(original,x,y);
  rows.push({rowId:i,source:s.units[i].orig,boxes:[q]});placements.push({rowId:i,source:s.units[i].orig,translation:p.body[4].result[i],boxes:[q]});
 }
 after.set(original);
 // Same actual right source glyph bands remain wholly unmodified. Inlet
 // candidate gets a changed unrelated preceding fringe; right Internal
 // claimed target points to a changed left counterpart in false metadata.
 ink(original,650,480);after[(480*W+650)*4]=255;after[(480*W+650)*4+1]=255;after[(480*W+650)*4+2]=255;
 for(const i of [19,13]){const [l,t,r,b]=rects.get(i);for(let y=t+4;y<b-3;y++)for(let x=l+3;x<r-4;x++){const k=(y*W+x)*4;after.set([255,255,255,255],k);}ink(after,l+4,t+6);}
 placements.find(x=>x.rowId===16).boxes=[rects.get(19)];
 const region={page:5,width:W,height:H,rows,placements},read=()=>collectVisualDraftSearchRows({region,section:{...s,p:5},edition:p.rawSHA,beforePixels:original,afterPixels:after,width:W,height:H});
 assert.deepEqual(read().filter(q=>q.translation!==q.source).map(q=>q.rowId),[13,19]);
 // Real replacement target in the true original right region is not held.
 for(const i of [16,21]){const [l,t,r,b]=rects.get(i);for(let y=t+4;y<b-3;y++)for(let x=l+3;x<r-4;x++){const k=(y*W+x)*4;after.set([255,255,255,255],k);}ink(after,l+9,t+10);placements.find(x=>x.rowId===i).boxes=[rects.get(i)];}
 assert.deepEqual(read().filter(q=>q.translation!==q.source).map(q=>q.rowId),[13,16,19,21]);
});

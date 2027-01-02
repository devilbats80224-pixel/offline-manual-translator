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
test('exact right Inlet current variant and grouped Internal/RPS claims cannot substitute left native occurrence',()=>{
 const {source,target,box}=input(21);assert.ok(currentFo13RightDiagramLabel({...input(21),target:'進口'}));
 assert.equal(currentFo13RightDiagramLabel({...input(21),target:'出口'}),null);
 assert.equal(currentFo13RightDiagramLabel({...input(21),source:'Outlet'}),null);
 assert.equal(currentFo13RightDiagramLabel({...input(21),box:{...box,x:144.72},target:'進口'}),null);
});
test('actual Fo13 final source interval uses current source view, not stale placement region or historical target spelling',async()=>{
 const {collectVisualDraftSearchRows}=await import('../src/pdf-preview-scope.mjs');
 const W=928,H=1200,original=new Uint8ClampedArray(W*H*4).fill(255),after=original.slice(),native=new Map([[16,[683,527,726,545]],[21,[648,480,679,499]]]);
 const ink=(pixels,x,y)=>pixels.set([0,0,0,255],(y*W+x)*4);
 for(const [l,t,r,b] of native.values())for(let y=t+4;y<b-3;y++)for(let x=l+3;x<r-4;x++)ink(original,x,y);
 after.set(original);ink(after,260,550);ink(after,223,490);
 // Actual group source and current target, but stale placed geometry is
 // the left diagram. A different group member is an exact original literal.
 const rows=[{rowId:16,source:'Internal',boxes:[[254,546,298,563]]},{rowId:17,source:'RPS',boxes:[[693,549,718,562]]},{rowId:21,source:'Inlet',boxes:[[219,483,250,503]]}];
 const placements=[{rowId:16,memberOrdinals:[16,17],source:'Internal RPS',translation:'內部 RPS',boxes:[[254,546,298,563]]},{rowId:21,source:'Inlet',translation:'進口',boxes:[[219,483,250,503]]}];
 const read=()=>collectVisualDraftSearchRows({region:{page:5,width:W,height:H,rows,placements},section:{...s,p:5},edition:p.rawSHA,beforePixels:original,afterPixels:after,width:W,height:H});
 assert.equal(read().filter(q=>q.source!==q.translation).length,0);
 // An actual replacement of both independent right source bands is not
 // withheld just because the approved target may contain a literal.
 for(const [l,t,r,b] of native.values())for(let y=t+4;y<b-3;y++)for(let x=l+3;x<r-4;x++)after.set([255,255,255,255],(y*W+x)*4);
 assert.equal(read().filter(q=>q.source!==q.translation).length,2);
});
test('actual right diagram source removal receipt is revoked when a later operation restores original English',async()=>{
 const {captureFo13RightDiagramSourceBand,currentFo13RightDiagramOrdinals}=await import('../src/current-fo13-diagram-label-integrity.mjs');
 const W=928,H=1200,a=new Uint8ClampedArray(W*H*4).fill(255),b=a.slice(),[l,t,r,d]=[648,480,679,499];
 for(let y=t+4;y<d-3;y++)for(let x=l+3;x<r-4;x++)a.set([0,0,0,255],(y*W+x)*4);b.set(a);
 const canvas=p=>({width:W,height:H,getContext:()=>({getImageData:(x,y,w,h)=>{const q=new Uint8ClampedArray(w*h*4);for(let i=0;i<h;i++)q.set(p.subarray(((y+i)*W+x)*4,((y+i)*W+x+w)*4),i*w*4);return {data:q};}})}),before=canvas(a),after=canvas(b);
 assert.deepEqual(currentFo13RightDiagramOrdinals(s,p.rawSHA),[16,21]);
 const receipt=captureFo13RightDiagramSourceBand({edition:p.rawSHA,section:s,ordinal:21,before,after});assert.ok(receipt?.stillVisible());assert.equal(receipt.changed(),false);
 // Unrelated top fringe changes cannot prove source removal.
 b.set([0,0,0,255],(t*W+l)*4);assert.equal(receipt.changed(),false);
 for(let y=t+4;y<d-3;y++)for(let x=l+3;x<r-4;x++)b.set([255,255,255,255],(y*W+x)*4);assert.equal(receipt.changed(),true);
 b.set(a);assert.equal(receipt.changed(),false,'old source repaint revokes final guard');
 const wrong=structuredClone(s);wrong.units[21].boxes[0].x=144.72;assert.equal(captureFo13RightDiagramSourceBand({edition:p.rawSHA,section:wrong,ordinal:21,before,after}),null);
});
test('actual selected strict Fo13 diagram admits the exact native adjacent Inlet to its detached clone without raster intersection',async()=>{
 const {currentFo13DetachedNativeLabelAdmitted:read}=await import('../src/current-fo13-diagram-label-integrity.mjs');
 const original=s.units[21],box=original.boxes[0],diagramTop=461.9949217;
 assert.ok(box.y-box.h*.22>diagramTop,'actual native Inlet is outside the adjacent image');
 const row={ordinal:21,unit:original,source:original.orig,target:b.result[21]};
 const args={section:s,edition:p.rawSHA,row};
 assert.equal(read?.(args),true);assert.equal(read({...args,row:{...row,target:'進口'}}),true);
 assert.equal(read({...args,row:{...row,target:'出口'}}),false);
 assert.equal(read({...args,edition:'a'.repeat(64)}),false);
 assert.equal(read({...args,row:{ordinal:13,unit:s.units[13],source:s.units[13].orig,target:b.result[13]}}),false);
 assert.equal(read({...args,row:{...row,unit:structuredClone(original)}}),false);
});

test('exact current right Internal source may locally record original SHOW only when mounted recording is absent',async()=>{
 const {currentFo13LocalOriginalRecordRequired:record}=await import('../src/current-fo13-diagram-label-integrity.mjs');
 const owner={doc:{fileDigest:p.rawSHA},page:5,ordinal:16,unit:s.units[16],source:b.lines[16],target:b.result[16]},row={ordinal:16,unit:owner.unit,source:owner.source,target:owner.target};
 const diagram=[427.2499681,401.6949158,503.5999756,461.9949217],args={section:s,edition:p.rawSHA,row,owner,rasters:[diagram],recorded:null,current:()=>true};
 assert.equal(record?.(args),true);
 const inlet={doc:{fileDigest:p.rawSHA},page:5,ordinal:21,unit:s.units[21],source:b.lines[21],target:b.result[21]};assert.equal(record({...args,owner:inlet,row:{ordinal:21,unit:inlet.unit,source:inlet.source,target:inlet.target}}),false,'actual prior Inlet rendered correctly on normal route; do not replace original recording');
 assert.equal(record({...args,recorded:{}}),false);
 assert.equal(record({...args,current:()=>false}),false);
 assert.equal(record({...args,rasters:[[143.4999847,398.6948726,219.8499852,458.994873]]}),false);
 assert.equal(record({...args,row:{...row,unit:structuredClone(row.unit)}}),false);
 assert.equal(record({...args,edition:'a'.repeat(64)}),false);
 const code=await(await import('node:fs/promises')).readFile(new URL('../src/ordinary-rendered-page-preview.mjs',import.meta.url),'utf8');
 assert.match(code,/if\(\(literal\|\|recordLocalFo13\)&&!recorded\)/u);
 assert.match(code,/readAdaptiveRecordedPageOperationProof\(\{page:pg,viewport:vp\}\)/u);
 assert.match(code,/\(!recorded\|\|literal\|\|operationRecordOnly\)&&!pixelEqual\(localOriginal,original\)/u);
 assert.match(code,/allowMismatch:!literal&&!operationRecordOnly&&!!recorded\?\.proof.current\(\)&&!!recordedBinding\?\.current\(\)/u);
});

test('Fo13 p5 repeated actual Inlet and RPS roles bind exact source occurrence before model and preserve the equipment literal',async()=>{
 const {readCurrentFo13DiagramSourceRole}=await import('../src/current-fo13-diagram-label-integrity.mjs'),{readApprovedDomainRelation}=await import('../src/approved-domain-relations.mjs'),{renderText,parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{printedLiteralPolicy}=await import('../src/printed-literal-policy.mjs');
 const doc={fileDigest:p.rawSHA,sections:p.nativeSkeleton},section=doc.sections[4],lines=b.lines,context={documentDigest:p.rawSHA,sourcePage:5,nativePageLines:lines,nativeSectionRef:section,nativeDocumentRef:doc,nativePageUnits:section.units,nativePageView:section.view,nativePageRotation:section.view.rotation,maintenanceContext:true};
 let provider=0,call=()=>{provider++;throw Error('Exact confirmed diagram role cannot invoke model');};
 const targets=new Map([[13,'進口'],[17,'RPS'],[20,'RPS'],[21,'入口']]);
 for(const [ordinal,target] of targets){
  const source=lines[ordinal],ctx={...context,sourceOrdinal:ordinal};
  assert.equal(readCurrentFo13DiagramSourceRole(source,lines,ctx),target);
  assert.equal(readApprovedDomainRelation(source,lines,ctx),target);
  const got=await renderText(source,parseGlossary(defaultTerms('fab')),call,ctx);assert.equal(got.text,target);assert.equal(got.untranslated===true,false);
  assert.equal(readCurrentFo13DiagramSourceRole(source,lines,{...ctx,sourcePage:4}),null);
  assert.equal(readCurrentFo13DiagramSourceRole(source,lines,{...ctx,sourceOrdinal:null}),null);
  assert.equal(readCurrentFo13DiagramSourceRole(source,lines,{...ctx,activeSourceUserOverride:true}),null);
  assert.equal(readCurrentFo13DiagramSourceRole(source,lines.slice().reverse(),ctx),null);
  const old=section.units[ordinal].boxes[0].x;section.units[ordinal].boxes[0].x=old+1;assert.equal(readCurrentFo13DiagramSourceRole(source,lines,ctx),null);section.units[ordinal].boxes[0].x=old;
  if(source==='RPS')assert.equal(printedLiteralPolicy(source,ctx).approved,true);
 }
 assert.equal(provider,0);
 const app=await(await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/readApprovedDomainRelation\(u\.text,renderContext\.nativePageLines,\{\.\.\.renderContext,sourceOrdinal:s\.units\.indexOf\(u\),activeSourceUserOverride:batchOverridden\(u\)\}\)/u);
 assert.match(app,/sourceOrdinal:partCount===1&&part===source\?ordinal:null/u);
});

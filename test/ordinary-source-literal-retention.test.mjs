import test from 'node:test';
import assert from 'node:assert/strict';
import {preserveUntranslatedSourceTiles} from '../src/ordinary-source-literal-retention.mjs';
const units=[
 {orig:'RIT',tr:'RIT',boxes:[{x:10,y:90,h:10,w:15}]},
 {orig:'Chamber A pump down',tr:'腔室 A 抽真空',boxes:[{x:30,y:60,h:10,w:70}]},
 {orig:'RIT SMFL',tr:'RIT SMFL',boxes:[{x:10,y:20,h:8,w:28}]},
 {orig:'English pending',tr:'',boxes:[{x:30,y:40,h:9,w:45}]}
];
const toBox=([x,y,r,t])=>[x,100-t,r,100-y];
const rows=units.map((u,rowId)=>({rowId,source:u.orig,boxes:u.boxes.map(b=>toBox([b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h]))}));
const rawItems=[
 {str:'RIT',transform:[10,0,0,10,10,90],width:15,height:10},
 {str:'6.8',transform:[10,0,0,10,10,60],width:14,height:10},
 {str:'Chamber A pump down',transform:[10,0,0,10,30,60],width:70,height:10},
 {str:'RIT SMFL',transform:[8,0,0,8,10,20],width:28,height:8},
 {str:'6.7',transform:[10,0,0,10,10,30],width:14,height:10},
];
const owners={rows:[{indices:[0]},{indices:[2]},{indices:[3]},{indices:[]}]};
test('retain independently unchanged source literals and a separated unowned heading number without repainting the translated body',()=>{
 const calls=[],before={width:130,height:100},target={canvas:{width:130,height:100},drawImage:(...a)=>calls.push(a)};
 const result=preserveUntranslatedSourceTiles({units,rows,rawItems,owners,physical:toBox,before,target,protectedBoxes:[[30,30,99,42]],current:()=>true});
 assert.equal(result.restored,3);
 assert.equal(calls.length,3);
 assert.ok(calls.every(c=>c[0]===before&&c[2]===c[6]));
 const held=preserveUntranslatedSourceTiles({units,rows,rawItems,owners,physical:toBox,before,target,protectedBoxes:[[0,0,130,100]],current:()=>true});
 assert.equal(held.restored,0);
 assert.equal(preserveUntranslatedSourceTiles({units,rows,rawItems,owners,physical:toBox,before,target,protectedBoxes:[],current:()=>false}).restored,0);
});

test('exact Fo12 native standalone BOM literal is already visible and can be placed/search-covered without repaint or generic English acceptance',async()=>{
 const {captureCurrentPreservedLiteralPlacement}=await import('../src/ordinary-source-literal-retention.mjs'),{boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs');
 const code='HT4500-HARP1',unit={orig:code,text:code,tr:code},row={rowId:26,source:code,boxes:[[3,3,14,6]]},sourceOwner={sourceSHA:sha(code),role:'native-extraction-source-items-only',indices:[26]},source=new Uint8ClampedArray(11*3*4).fill(255);source.set([0,0,0,255],4);let host=source.slice(),live=true;
 const before={width:20,height:10,getContext:()=>({getImageData:()=>({data:source.slice()})})},target={canvas:{width:20,height:10},getImageData:()=>({data:host.slice()})};
 const args={unit,row,sourceOwner,before,target,body:{lines:{26:code},result:{26:code},unresolved:{26:false}},current:()=>live};
 const proof=captureCurrentPreservedLiteralPlacement(args);assert.ok(proof?.current());assert.equal(proof.source,code);assert.deepEqual(proof.boxes,row.boxes);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 assert.equal(captureCurrentPreservedLiteralPlacement({...args,sourceOwner:{...sourceOwner,sourceSHA:sha('wrong')}}),null);
 assert.equal(captureCurrentPreservedLiteralPlacement({...args,unit:{orig:'open chamber',text:'open chamber',tr:'open chamber'},row:{...row,source:'open chamber'},sourceOwner:{...sourceOwner,sourceSHA:sha('open chamber')},body:{lines:{26:'open chamber'},result:{26:'open chamber'}}}),null);
 assert.equal(captureCurrentPreservedLiteralPlacement({...args,body:{...args.body,unresolved:{26:true}}}),null);
 host[4]=255;assert.equal(proof.current(),false);assert.equal(captureCurrentPreservedLiteralPlacement(args),null);
 host=source.slice();live=false;assert.equal(captureCurrentPreservedLiteralPlacement(args),null);
});

test('same visible native source tile does not call paint again',()=>{
 const unit={orig:'HT4500-HARP1',tr:'HT4500-HARP1'},row={rowId:0,source:unit.orig,boxes:[[3,3,14,6]]},a=new Uint8ClampedArray(132).fill(255),before={width:20,height:10,getContext:()=>({getImageData:()=>({data:a})})};let draw=0;
 const target={canvas:{width:20,height:10},getImageData:()=>({data:a.slice()}),drawImage:()=>draw++};assert.equal(preserveUntranslatedSourceTiles({units:[unit],rows:[row],before,target,protectedBoxes:[],current:()=>true}).restored,0);assert.equal(draw,0);
});

test('actual literal owner can fail with precise closed reading, source or host role, never generic English promotion',async()=>{
 const {captureCurrentPreservedLiteralPlacement}=await import('../src/ordinary-source-literal-retention.mjs'),{boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs'),{ordinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const code='HT4500-HARP1',args={unit:{orig:code,text:code,tr:null},row:{rowId:26,source:code,boxes:[[0,0,1,1]]},sourceOwner:{role:'native-extraction-source-items-only',sourceSHA:sha(code),indices:[90]},body:{lines:{26:code},result:{26:code}},current:()=>true};const a=[];
 assert.equal(captureCurrentPreservedLiteralPlacement({...args,onRefusal:r=>a.push(r)}),null);assert.deepEqual(a,['reading-current']);
 assert.equal(captureCurrentPreservedLiteralPlacement({...args,sourceOwner:{...args.sourceOwner,sourceSHA:sha('wrong')},onRefusal:r=>a.push(r)}),null);assert.deepEqual(a,['reading-current','owner-current']);
 assert.deepEqual(ordinaryVisualStageEvidence({stage:'ordinary-literal-owner-26-reading-current-held',source:'private'},5),{stage:'ordinary-literal-owner-26-reading-current-held',elapsedMs:5});
 assert.equal(ordinaryVisualStageEvidence({stage:'ordinary-literal-owner-26-private-held'},5),null);
});

test('exact retained Fo12 literal with no replacement operation remains actual visible original native ink, not an unresolved null translation',async()=>{
 const {captureCurrentPreservedLiteralPlacement}=await import('../src/ordinary-source-literal-retention.mjs'),{boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs'),{readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const pack=packs.find(p=>p.id==='foamtec-12'),prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe}),body=prior.body[0],i=26,code='HT4500-HARP1';
 assert.equal(body.lines[i],code);assert.equal(body.result[i],code);assert.equal(body.unresolved[i],false);
 const unit={orig:code,text:code,tr:null},row={rowId:i,source:code,boxes:[[3,3,14,6]]},sourceOwner={sourceSHA:sha(code),role:'native-extraction-source-items-only',indices:[26]},ink=new Uint8ClampedArray(11*3*4).fill(255);ink.set([0,0,0,255],4);let current=true,held=false;
 const args={unit,row,sourceOwner,before:{width:20,height:10,getContext:()=>({getImageData:()=>({data:ink.slice()})})},target:{canvas:{width:20,height:10},getImageData:()=>({data:ink.slice()})},body,current:()=>current,retainedReadingCurrent:()=>!held};
 const proof=captureCurrentPreservedLiteralPlacement(args);assert.ok(proof?.current());assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 assert.equal(captureCurrentPreservedLiteralPlacement({...args,retainedReadingCurrent:undefined}),null);
 assert.equal(captureCurrentPreservedLiteralPlacement({...args,body:{...body,unresolved:undefined}}),null);
 const changed=structuredClone(body);changed.result[i]='wrong';assert.equal(captureCurrentPreservedLiteralPlacement({...args,body:changed}),null);
 held=true;assert.equal(proof.current(),false);assert.equal(captureCurrentPreservedLiteralPlacement(args),null);
});

test('current retained printed identifier no-op is restored only from its exact original source disjoint from translated footprints',async()=>{
 const {boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs');
 const {captureCurrentPreservedLiteralPlacement}=await import('../src/ordinary-source-literal-retention.mjs');
 const code='HT4500-HARP1',unit={orig:code,text:code,tr:null},row={rowId:0,source:code,boxes:[[3,3,14,6]]},owner={role:'native-extraction-source-items-only',sourceSHA:sha(code),indices:[26]},body={lines:[code],result:[code],unresolved:[false]};
 const original=new Uint8ClampedArray(132).fill(255);original.set([0,0,0,255],4);let pixels=new Uint8ClampedArray(132).fill(255),draw=0,active=true;
 const before={width:20,height:10,getContext:()=>({getImageData:()=>({data:original.slice()})})},target={canvas:{width:20,height:10},getImageData:()=>({data:pixels.slice()}),drawImage:()=>{draw++;pixels=original.slice();}};
 const args={units:[unit],rows:[row],owners:{rows:[owner]},before,target,protectedBoxes:[],body,current:()=>true,retainedReadingCurrent:()=>active};
 assert.equal(preserveUntranslatedSourceTiles(args).restored,1);assert.equal(draw,1);
 assert.ok(captureCurrentPreservedLiteralPlacement({unit,row,sourceOwner:owner,before,target,body,current:()=>true,retainedReadingCurrent:()=>active})?.current());
 assert.equal(preserveUntranslatedSourceTiles(args).restored,0);assert.equal(draw,1);
 pixels.fill(255);assert.equal(preserveUntranslatedSourceTiles({...args,protectedBoxes:[[4,3,5,6]]}).held,1);assert.equal(draw,1);
 active=false;assert.equal(preserveUntranslatedSourceTiles(args).restored,0);active=true;
 assert.equal(preserveUntranslatedSourceTiles({...args,body:{...body,unresolved:[true]}}).restored,0);
 assert.equal(preserveUntranslatedSourceTiles({...args,owners:{rows:[{...owner,sourceSHA:sha('other')}]}}).restored,0);assert.equal(draw,1);
});

test('a retained exact no-op literal is reserved before a translated sibling can consume its native vacancy',async()=>{
 const {boundedSourceSHA256:sha}=await import('../src/bounded-source-sha.mjs'),retention=await import('../src/ordinary-source-literal-retention.mjs');
 const code='HT4500-HARP1',unit={orig:code,text:code,tr:null},row={rowId:0,source:code,boxes:[[3,3,14,6]]},owner={role:'native-extraction-source-items-only',sourceSHA:sha(code),indices:[26]},body={lines:[code],result:[code],unresolved:[false]};
 const original=new Uint8ClampedArray(132).fill(255);original.set([0,0,0,255],4);let host=original.slice(),active=true,painted=0;
 const before={width:20,height:10,getContext:()=>({getImageData:()=>({data:original.slice()})})},target={canvas:{width:20,height:10},getImageData:()=>({data:host.slice()})};
 const args={units:[unit],rows:[row],owners:{rows:[owner]},before,target,body,current:()=>active,ownerCurrent:()=>active,retainedReadingCurrent:()=>active};
 const reservations=retention.reserveCurrentPreservedLiteralPlacements?.(args)??[];assert.equal(reservations.length,1);
 const proof=reservations[0],foreign=[4,3,5,6],block=proof.boxes.some(q=>q[0]<foreign[2]&&q[2]>foreign[0]&&q[1]<foreign[3]&&q[3]>foreign[1]);
 if(!block){host.fill(255);painted++;}
 assert.equal(painted,0);assert.ok(proof.current());assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
 const refusals=[];const onRefusal=(i,reason)=>refusals.push([i,reason]);
 assert.deepEqual(retention.reserveCurrentPreservedLiteralPlacements({...args,retainedReadingCurrent:()=>false,onRefusal}),[]);assert.deepEqual(refusals,[[0,'reading-current']]);
 host.fill(255);assert.equal(proof.current(),false);assert.deepEqual(retention.reserveCurrentPreservedLiteralPlacements({...args,onRefusal}),[]);assert.deepEqual(refusals,[[0,'reading-current'],[0,'host-current']]);
});

test('one failed early native identifier reservation withdraws only its own placement, never sibling current results or same-shaped foreign protection',async()=>{
 const m=await import('../src/ordinary-source-literal-retention.mjs');let live=true,held=[];
 const literal={rowId:26,source:'HT4500-HARP1',translation:'HT4500-HARP1'},sibling={rowId:25,source:'PM Kit P/N:',translation:'PM 套件料號：'},sameShape=[3,3,14,6],ownScope=[3,3,14,6],foreignScope=[2,5,3,6],placements=[literal,sibling],protectedPaint=[sameShape,ownScope,foreignScope],proof={rowId:26,current:()=>live},reservations=[{proof,placement:literal,protectedScopes:[ownScope]}];
 assert.deepEqual(m.reconcileCurrentLiteralPlacementReservations?.({reservations,placements,protectedPaint,onHeld:n=>held.push(n)})??null,[]);assert.deepEqual(placements,[literal,sibling]);
 live=false;assert.deepEqual(m.reconcileCurrentLiteralPlacementReservations({reservations,placements,protectedPaint,onHeld:n=>held.push(n)}),[26]);assert.deepEqual(placements,[sibling]);assert.deepEqual(protectedPaint,[sameShape,foreignScope]);assert.deepEqual(held,[26]);assert.equal(reservations.length,0);
 assert.deepEqual(m.reconcileCurrentLiteralPlacementReservations({reservations,placements,protectedPaint,onHeld:n=>held.push(n)}),[]);assert.deepEqual(held,[26]);
});

import test from 'node:test';import assert from 'node:assert/strict';
import {nativeRasterLabelShowIndices,nativeRasterLabelProtectedPaintRecords,prepareNativeRasterLabelOmission,readNativeRasterLabelOmission,nativeRasterLabelOmissionCurrent} from '../src/native-reviewed-raster-label-omission.mjs';
test('native raster label whole source may use exact adjacent native shows, never foreign or ambiguous',async()=>{
 const scope=[0,0,100,20],source='Example XY',a={i:1,text:'Example ',eligible:true,bounds:[2,2,35,12]},b={i:2,text:'XY',eligible:true,bounds:[36,2,48,12]};
 assert.deepEqual(nativeRasterLabelShowIndices({source,scope,shows:[a,b]}),[1,2]);
 for(const shows of [[a],[a,{...b,text:'X'}],[a,{...b,bounds:[200,2,218,12]}],[a,{...b,eligible:false}],[a,b,{...a,i:3},{...b,i:4}],[a,{...b,i:1}]]){
  assert.equal(nativeRasterLabelShowIndices({source,scope,shows}),null);
 }
 assert.equal(await prepareNativeRasterLabelOmission({token:Object.freeze({}),source:new Uint8Array(42),open(){throw Error('must not open');},OPS:{},current:()=>true}),null);
 assert.equal(readNativeRasterLabelOmission(Object.freeze({}),{}),null);assert.equal(nativeRasterLabelOmissionCurrent(Object.freeze({})),false);
});

test('typed native label uses distinct current preview route and cannot enter Save',async()=>{
 const {readFile}=await import('node:fs/promises');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),carrier=await readFile(new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),'utf8');
 assert.match(app,/reviewedRasterLabel:true,readRasterLabel/u);
 assert.match(layout,/row\.reviewedRasterLabel\?sourceOwnerDocument\.prepareNativeRasterLabelPreview/u);
 assert.match(carrier,/readNativeRasterLabelAdaptiveSource\(args\.sourceToken/u);
 assert.match(carrier,/p\.sourceProof\?\.ownerRole\|\|p\.previewClipped/u);
 assert.match(carrier,/p\.sourceProof\?\.ownerRole!=='reviewed-native-raster-label-v1'/u);
 assert.match(carrier,/deriveAdaptiveParagraphBackdrop/u);assert.match(carrier,/proveAdaptiveParagraphFramesStreaming/u);
});

test('exact clip plus endPath is nonpainting but a genuine stroke or uncertain path remains protected',()=>{
 const OPS={constructPath:1,clip:2,eoClip:3,endPath:4,stroke:5,fill:6,showText:7},path=[[0,0,0,1,1,1]],scope=[1,1,3,3],a=[OPS.endPath,path,scope];
 const fnArray=[],argsArray=[],records=[];
 for(let i=0;i<71;i++){fnArray.push(OPS.clip,OPS.constructPath);argsArray.push(null,a);records.push({kind:'vector',index:fnArray.length-1,scope});}
 fnArray.push(OPS.constructPath);argsArray.push([OPS.stroke,path,scope]);const stroke={kind:'vector',index:fnArray.length-1,scope};records.push(stroke);
 const oldList=JSON.stringify([fnArray,argsArray]),result=nativeRasterLabelProtectedPaintRecords(records,{fnArray,argsArray},OPS);
 assert.deepEqual(result,[stroke]);assert.equal(JSON.stringify([fnArray,argsArray]),oldList,'original clipping and stroke graph stays unchanged');
 assert.equal(result.some(r=>r.scope===scope),true,'actual stroke remains protected');
 const clip={kind:'vector',index:1,scope};
 assert.deepEqual(nativeRasterLabelProtectedPaintRecords([clip],{fnArray:[OPS.fill,OPS.constructPath],argsArray:[null,a]},OPS),[clip]);
 assert.deepEqual(nativeRasterLabelProtectedPaintRecords([clip],{fnArray:[OPS.clip,OPS.constructPath],argsArray:[null,[OPS.fill,path,scope]]},OPS),[clip]);
 assert.deepEqual(nativeRasterLabelProtectedPaintRecords([clip],{fnArray:[OPS.clip,OPS.constructPath],argsArray:[null,[OPS.endPath,[],scope]]},OPS),[clip]);
 assert.deepEqual(nativeRasterLabelProtectedPaintRecords([{kind:'native',index:1,scope}],{fnArray:[OPS.clip,OPS.constructPath],argsArray:[null,a]},OPS),[{kind:'native',index:1,scope}]);
});
test('true whitespace show may bridge exact contiguous source without granting blank atom omission',()=>{
 const OPS={showText:7},source='Sample XY',scope=[0,0,100,20],a={i:0,text:'Sample',eligible:true,bounds:[2,2,25,12]},blank={i:1,text:' ',eligible:true,bounds:[25,2,29,12]},b={i:2,text:'XY',eligible:true,bounds:[29,2,42,12]},list={fnArray:[7,7,7],argsArray:[[],[[{unicode:' ',isSpace:true},-20]],[]]};
 assert.deepEqual(nativeRasterLabelShowIndices({source,scope,shows:[a,blank,b],list,OPS}),[0,2]);
 assert.equal(nativeRasterLabelShowIndices({source,scope,shows:[a,blank,b]}),null);
 for(const q of [{...blank,text:''},{...blank,eligible:false},{...blank,bounds:[200,2,205,12]}])assert.equal(nativeRasterLabelShowIndices({source,scope,shows:[a,q,b],list,OPS}),null);
 for(const glyphs of [[{unicode:' ',isSpace:false}],[{unicode:'',isSpace:true}],[{unicode:'a',isSpace:true}],[{unicode:' ',isSpace:true},Infinity]])assert.equal(nativeRasterLabelShowIndices({source,scope,shows:[a,blank,b],list:{...list,argsArray:[[],[glyphs],[]]},OPS}),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeArtworkFrame,nativeArtworkOmissionProof,nativeDisplayCandidate} from '../src/native-artwork-source.mjs';
const ops={beginText:1,setTextMatrix:2,showText:3,endText:4,moveText:5,setCharSpacing:6,setWordSpacing:7,setFont:8,dependency:9,setFillRGBColor:10,setTextRenderingMode:11,save:12,restore:13,paintFormXObjectBegin:14,paintFormXObjectEnd:15,transform:16};
const source='Sample label',target='範例標示',glyphs=[...source].map(unicode=>({unicode}));
const transform=[12,0,0,12,20,60],box={x:20,y:60,w:90,h:12};
const items=[{str:source,dir:'ltr',transform,width:90,height:12}];
const viewport={width:200,height:120,scale:1,transform:[1,0,0,-1,0,120],convertToPdfPoint:(x,y)=>[x,120-y],convertToViewportPoint:(x,y)=>[x,120-y]};
const list={fnArray:[10,1,8,2,3,4],argsArray:[['#000000'],[],['g_font',1],[new Float32Array(transform)],[glyphs],[]]};
test('upright artwork source frame requires unique exact native item/glyph, explicit ink and font',()=>{
 const result=nativeArtworkFrame({source,target,box,items,list,ops,viewport});
 assert.ok(result);assert.equal(result.frame.only,4);assert.equal(result.ink,'#000000');assert.equal(result.font,'g_font');
 assert.equal(nativeArtworkFrame({source,target,box:{...box,x:21},items,list,ops,viewport}),null);
 assert.equal(nativeArtworkFrame({source,target,box,items,list,ops,viewport:null}),null);
 assert.equal(nativeArtworkFrame({source,target,box,items:[...items,...items],list,ops,viewport}),null);
 assert.equal(nativeArtworkFrame({source,target,box,items,list:{fnArray:[11,...list.fnArray],argsArray:[[3],...list.argsArray]},ops,viewport}),null);
});
test('artwork omission keeps arbitrary clean art including near-white and colored pixels; outside or margin changes reject',()=>{
 const width=20,height=20,rect=[3,3,17,17],clean=new Uint8ClampedArray(width*height*4);
 for(let i=0;i<clean.length;i+=4){clean[i]=253;clean[i+1]=175;clean[i+2]=90;clean[i+3]=255;}
 const before=clean.slice();
 for(let y=7;y<11;y++)for(let x=6;x<10;x++){let i=(y*width+x)*4;before[i]=before[i+1]=before[i+2]=0;}
 assert.ok(nativeArtworkOmissionProof(before,clean,width,height,rect));
 const outside=before.slice();outside[0]=0;
 assert.equal(nativeArtworkOmissionProof(outside,clean,width,height,rect),false);
 const edge=before.slice();edge[(3*width+3)*4]=0;
 assert.equal(nativeArtworkOmissionProof(edge,clean,width,height,rect),false);
 assert.equal(nativeArtworkOmissionProof(clean,clean,width,height,rect),false);
});
test('upright source permits non-positioning stroke/fill after reset, rejects advanced glyph cursor',()=>{
 const o={...ops,setStrokeRGBColor:17};
 const colored={fnArray:[10,1,8,2,17,3,4],argsArray:[['#000000'],[],['g_font',1],[new Float32Array(transform)],['#000000'],[glyphs],[]]};
 assert.ok(nativeArtworkFrame({source,target,box,items,list:colored,ops:o,viewport}));
 const advanced={fnArray:[10,1,8,2,3,17,3,4],argsArray:[['#000000'],[],['g_font',1],[new Float32Array(transform)],[[{unicode:'x'}]],['#000000'],[glyphs],[]]};
 assert.equal(nativeArtworkFrame({source,target,box,items,list:advanced,ops:o,viewport}),null);
});
test('upright source proves next-line text matrix from explicit PDF leading',()=>{
 const o={...ops,setLeading:18,nextLine:19,setLeadingMoveText:20};
 const list={fnArray:[10,1,8,18,2,3,19,3,4],argsArray:[['#000000'],[],['g_font',12],[12],[new Float32Array([1,0,0,1,20,72])],[[{unicode:'x'}]],[],[glyphs],[]]};
 assert.ok(nativeArtworkFrame({source,target,box,items,list,ops:o,viewport}));
 assert.equal(nativeArtworkFrame({source,target,box,items,list:{...list,argsArray:[...list.argsArray.slice(0,3),[10],...list.argsArray.slice(4)]},ops:o,viewport}),null);
});
test('artwork proof does not rewrite printed numbers, part/model identifiers or unit tokens',async()=>{
 const {artworkLiteralsMatch}=await import('../src/native-artwork-source.mjs');
 assert.equal(artworkLiteralsMatch('HT1234, 20 nm','HT1234，20 nm'),true);
 assert.equal(artworkLiteralsMatch('HT1234, 20 nm','HT1235，20 nm'),false);
 assert.equal(artworkLiteralsMatch('HT1234, 20 nm','HT1234，21 nm'),false);
 assert.equal(artworkLiteralsMatch('HT1234, 20 nm','HT1234，20 mm'),false);
 assert.equal(artworkLiteralsMatch('5500TXZ, 2.5 nm','5500TXZ，2.5 nm'),true);
 assert.equal(artworkLiteralsMatch('5500TXZ, 2.5 nm','5500XYZ，2.5 nm'),false);
 assert.equal(artworkLiteralsMatch('HT-1234.','料號 HT-1234。'),true);
 assert.equal(artworkLiteralsMatch('Fig.4','圖4'),true);
 assert.equal(artworkLiteralsMatch('NO123','NO124'),false);
 assert.equal(artworkLiteralsMatch('NO123','編號123'),false);
 assert.equal(artworkLiteralsMatch('2 years','2 年'),true);
});
test('malformed scope or translucent retained artwork cannot pass an omission proof',()=>{
 const width=20,height=20,rect=[3,3,17,17],clean=new Uint8ClampedArray(width*height*4).fill(255),before=clean.slice();
 for(let y=7;y<11;y++)for(let x=6;x<10;x++){let i=(y*width+x)*4;before[i]=before[i+1]=before[i+2]=0;}
 clean[(8*width+12)*4+3]=254;before[(8*width+12)*4+3]=254;
 assert.equal(nativeArtworkOmissionProof(before,clean,width,height,rect),false);
 assert.equal(nativeArtworkOmissionProof(before,clean,width,height,{}),false);
});

test('legacy rotated source marked noOverlay still routes to independently proved native removal, contextual route remains bounded upright',()=>{
 const unit={orig:'ScrubPAD®',tr:'研磨墊（ScrubPAD®）',boxes:[{x:20,y:60,w:90,h:12,noOverlay:true}]};
 const input={unit,rowIndex:0,rotation:90};assert.equal(nativeDisplayCandidate(input)?.kind,'display');
 assert.equal(nativeDisplayCandidate({...input,rotation:0}),null);
 assert.equal(nativeDisplayCandidate({...input,rotation:0,hasArtwork:true})?.kind,'display');
 assert.equal(nativeDisplayCandidate({...input,typed:true}),null);
 const contextualEntry={source:unit.orig,translation:unit.tr};
 assert.equal(nativeDisplayCandidate({...input,contextualEntry}),null);
 assert.equal(nativeDisplayCandidate({...input,rotation:0,contextualEntry}),null);
 const safe={...unit,boxes:[{...unit.boxes[0],noOverlay:false}]};
 assert.equal(nativeDisplayCandidate({...input,rotation:0,unit:safe,contextualEntry})?.kind,'contextual');
 assert.equal(nativeDisplayCandidate({...input,rotation:0,unit:safe}),null);
});
test('source and Chinese length do not reject an otherwise eligible native display owner before actual geometry proof',()=>{
 const unit={orig:'Complete source content '.repeat(12),tr:'完整來源內容及技術說明'.repeat(12),boxes:[{x:20,y:60,w:90,h:12,noOverlay:true}]};
 assert.equal(nativeDisplayCandidate({unit,rowIndex:0,rotation:90})?.kind,'display');
 assert.equal(nativeDisplayCandidate({unit:{...unit,tr:''},rowIndex:0,rotation:90}),null);
 assert.equal(nativeDisplayCandidate({unit,rowIndex:0,rotation:0}),null);
});

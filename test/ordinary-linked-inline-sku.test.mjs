import test from 'node:test';
import assert from 'node:assert/strict';
import {bindOrdinaryLinkedInlineSku,proveOrdinaryLinkedSkuCrop} from '../src/ordinary-linked-inline-sku.mjs';
const OPS={showText:44,constructPath:91,fill:22,setFillRGBColor:59,restore:11,transform:12};
const code='HT5790S',ink='#0070c0',url='http://www.foamtecintlwcc.com/VacuumChamberWipers';
function fixture(){
 const rawItems=[{str:code,width:47.964,height:12,transform:[12,0,0,12,135,642.24]},{str:code,width:54.6336,height:12,transform:[12,0,0,12,289.26,584.3399999999999]}],boxes=[[135,640.4400024414062,182.94000244140625,641.219970703125],[289.260009765625,582.2999877929688,343.9200134277344,583.5]],annotations=[{subtype:'Link',rect:[135,639.756,182.958,654.648],id:'45R',url,unsafeUrl:url},{subtype:'Link',rect:[289.26,581.856,343.885,597.12],id:'46R',url,unsafeUrl:url}],operators={fnArray:[],argsArray:[]};
 for(const q of boxes){operators.fnArray.push(OPS.setFillRGBColor,OPS.showText,OPS.constructPath);operators.argsArray.push([ink],[[...code].map(unicode=>({unicode}))],[OPS.fill,[new Float32Array([0,q[0],q[1],1,q[2],q[1],1,q[2],q[3],1,q[0],q[3],4])],new Float32Array(q)]);}
 return {rawItems,operators,OPS,annotations,boxes};
}
test('source-linked identifier binds actual authored stroke and preserves individual destination, not any other mark',()=>{
 const f=fixture(),args=i=>({...f,candidate:{code,baseY:f.rawItems[i].transform[5],mark:{box:f.boxes[i],ink}},source:'Use the '+code+' MiraWIPES®',target:'使用 '+code+' 高纖無塵布'});const a=bindOrdinaryLinkedInlineSku(args(0)),b=bindOrdinaryLinkedInlineSku(args(1));
 assert.equal(a.linkId,'45R');assert.equal(b.linkId,'46R');assert.equal(a.index,2);assert.equal(b.index,5);assert.equal(a.linkUrl,url);assert.equal(a.saveAuthority,false);assert.equal(a.previewOnly,true);
 assert.equal(bindOrdinaryLinkedInlineSku({...args(0),target:'使用 HT5791S'}),null);assert.equal(bindOrdinaryLinkedInlineSku({...args(0),annotations:[...f.annotations,f.annotations[0]]}),null);
 assert.equal(bindOrdinaryLinkedInlineSku({...args(0),annotations:[{...f.annotations[0],unsafeUrl:'http://other.example/'}]}),null);
 const duplicate={fnArray:[...f.operators.fnArray,OPS.setFillRGBColor,OPS.showText,OPS.constructPath],argsArray:[...f.operators.argsArray,...f.operators.argsArray.slice(0,3)]};assert.equal(bindOrdinaryLinkedInlineSku({...args(0),operators:duplicate}),null);
});
test('selective source crop needs actual omitted vector and unchanged original/host, no foreign whiteout',()=>{
 const f=fixture(),binding=bindOrdinaryLinkedInlineSku({...f,candidate:{code,baseY:f.rawItems[0].transform[5],mark:{box:f.boxes[0],ink}},source:'Use '+code,target:'使用 '+code}),w=6,h=5,original=new Uint8ClampedArray(w*h*4).fill(255),omitted=original.slice();original.set([0,112,192,255],44);
 const args={binding,sourceRect:binding.sourceBox,original,omitted,host:original.slice(),width:w,height:h};
 const q=proveOrdinaryLinkedSkuCrop(args);assert.equal(q.changed,1);assert.equal(q.saveAuthority,false);
 assert.equal(proveOrdinaryLinkedSkuCrop({...args,host:omitted.slice()}),null);
 assert.equal(proveOrdinaryLinkedSkuCrop({...args,omitted:original.slice()}),null);
 const foreign=omitted.slice();foreign.set([0,0,0,255],20);assert.equal(proveOrdinaryLinkedSkuCrop({...args,omitted:foreign}),null);
});

test('actual native PDF link relocation keeps original URI/ref and only moves Rect to visible product span',async()=>{
 const {PDFDocument,PDFName,PDFString,PDFArray,PDFNumber,PDFDict,StandardFonts,rgb}=await import('pdf-lib');
 const {prepareOrdinaryLinkedSkuAnnotationRelocation}=await import('../src/ordinary-linked-inline-sku.mjs');
 const doc=await PDFDocument.create(),page=doc.addPage([612,792]),n=PDFName.of,source=[135,639.756,182.958,654.648];
 const action=doc.context.obj({S:'URI',URI:PDFString.of(url)}),link=doc.context.obj({Type:'Annot',Subtype:'Link',Rect:source,Border:[0,0,0],A:action}),ref=doc.context.register(link),other=doc.context.register(doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[400,700,450,720],Border:[0,0,0],A:doc.context.obj({S:'URI',URI:PDFString.of(url)})}));
 page.node.addAnnot(ref);page.node.addAnnot(other);
 const binding={linkId:ref.objectNumber+'R',linkUrl:url,sourceLinkBox:source,previewOnly:true,saveAuthority:false},current=()=>true;
 assert.equal(prepareOrdinaryLinkedSkuAnnotationRelocation({page,binding:{...binding,linkUrl:'https://wrong.example/'},current}),null);
 assert.equal(prepareOrdinaryLinkedSkuAnnotationRelocation({page,binding:{...binding,sourceLinkBox:[135,639,182.958,654.648]},current}),null);
 const relocated=prepareOrdinaryLinkedSkuAnnotationRelocation({page,binding,current});assert.ok(relocated?.current());
 assert.equal(relocated.apply([410,700,440,710]),false,'unrelated clickable target cannot be overwritten');
 const font=await doc.embedFont(StandardFonts.Helvetica),x=220,y=640,size=12,width=font.widthOfTextAtSize(code,size),target=[x,y-2,x+width,y+font.heightAtSize(size)];
 page.drawText(code,{x,y,size,font,color:rgb(0,112/255,192/255)});page.drawLine({start:{x,y:y-1},end:{x:x+width,y:y-1},thickness:1,color:rgb(0,112/255,192/255)});
 assert.equal(relocated.apply(target),true);assert.equal(relocated.readback(),true);assert.equal(relocated.apply(source),false);
 const saved=await doc.save(),opened=await PDFDocument.load(saved),p=opened.getPage(0),a=p.node.Annots(),d=opened.context.lookup(a.get(0),PDFDict),second=opened.context.lookup(a.get(1),PDFDict),readRect=q=>Array.from({length:4},(_,i)=>q.lookup(n('Rect'),PDFArray).lookup(i,PDFNumber).asNumber());
 assert.equal(a.get(0).objectNumber,ref.objectNumber);assert.deepEqual(readRect(d),target);assert.deepEqual(readRect(second),[400,700,450,720]);assert.equal(d.lookup(n('A'),PDFDict).lookup(n('URI'),PDFString).decodeText(),url);assert.equal(d.lookup(n('Border'),PDFArray).size(),3);
});

test('actual tagged Fo19p6 source-linked SKU is routed separately from unlinked ordinary emphasis and held on ambiguous source',async()=>{
 const {classifyOrdinaryLinkedInlineSkuRoute}=await import('../src/ordinary-linked-inline-sku.mjs');
 const {pdfInlineSkuMarks}=await import('../src/pdf-style.mjs');
 const box={x:134.99999999999994,y:557.7601,w:285.33342000000005,h:13.499900000000007},run={text:code,x:303.29999999999995,y:box.y,w:47.96400000000017},mark={box:[303.29998779296875,555.9600219726562,351.239990234375,556.739990234375],ink,pathIndex:192,ordinarySkuShow:{code,show:189}};
 const source='Ensure to wipe down all shields and spare parts placed back on the buffer lid using additional IPA dampened HT5790S MiraWIPES®',target='務必使用額外的 IPA 沾濕的 HT5790S MiraWIPES® 高纖無塵布，擦拭所有放回 Buffer 上蓋 的遮罩及備用零件。';
 const rawItems=[{str:code,width:47.964,height:12,transform:[12,0,0,12,run.x,box.y]}],annotation={subtype:'Link',rect:[303.3,555.276,351.258,570.168],id:'39R',url,unsafeUrl:url,flags:4},annotations=[annotation];
 const operators={fnArray:new Array(193).fill(0),argsArray:new Array(193).fill(null)},q=mark.box;
 operators.fnArray[185]=OPS.setFillRGBColor;operators.argsArray[185]=[ink];operators.fnArray[189]=OPS.showText;operators.argsArray[189]=[[...code].map(unicode=>({unicode}))];operators.fnArray[192]=OPS.constructPath;operators.argsArray[192]=[OPS.fill,[[0,q[0],q[1],1,q[2],q[1],1,q[2],q[3],1,q[0],q[3],4]],q];
 const candidates=pdfInlineSkuMarks([mark],[run],box,target);assert.equal(candidates.length,1);
 const args={candidates,height:box.h,source,target,rawItems,operators,OPS,annotations,current:()=>true};
 const route=classifyOrdinaryLinkedInlineSkuRoute(args);assert.equal(route.kind,'linked');assert.equal(route.bindings[0].linkId,'39R');assert.equal(route.bindings[0].index,192);assert.equal(route.bindings[0].linkUrl,url);assert.equal(route.paintAuthority,false);
 assert.equal(classifyOrdinaryLinkedInlineSkuRoute({...args,annotations:[]}).kind,'none');assert.equal(classifyOrdinaryLinkedInlineSkuRoute({...args,annotations:[annotation,annotation]}).kind,'held');assert.equal(classifyOrdinaryLinkedInlineSkuRoute({...args,annotations:[{...annotation,unsafeUrl:'https://foreign.example'}]}).kind,'held');assert.equal(classifyOrdinaryLinkedInlineSkuRoute({...args,target:'錯誤料號'}).kind,'held');assert.equal(classifyOrdinaryLinkedInlineSkuRoute({...args,current:()=>false}).kind,'held');
});

test('production native linked SKU route precedes both generic stamp and unlinked local authored painter',async()=>{
 const {readFile}=await import('node:fs/promises'),src=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const reserve=src.slice(src.indexOf('const linkedInlineRoutes=new Map()'),src.indexOf('if(atomicSupplement)uiLayoutPhase'));
 assert.ok(reserve.includes('classifyOrdinaryLinkedInlineSkuRoute')&&reserve.includes('||linkedInlineRouteOwns(ordinal)'));
 const legacy=src.slice(src.indexOf('const ordinaryPendingReading='),src.indexOf('const ownerTarget=target,ownerArrays='));
 assert.ok(legacy.includes('!linkedInlineRouteOwns(rowId)')&&legacy.includes('!linkedInlineRouteCurrent(rowId)'));
 assert.ok(src.includes('filter(m=>m.provenCombined&&!overlaps(m))')&&src.includes('if(!proof){m.linkedPreviewHeld=true;continue;}')&&src.includes('reserved.length!==linked.length'));
 const local=src.slice(src.indexOf('const paintLocalReading='),src.indexOf('const host=directCanvases[1].getContext',src.indexOf('const paintLocalReading=')));
 assert.ok(local.includes('if(linkedInlineRouteOwns(rowId))'));
 assert.ok(src.includes('linkAnnotation.apply(targetLinkBox)')&&src.includes('sourceLinkId:linkedPreview.linkId'));
});

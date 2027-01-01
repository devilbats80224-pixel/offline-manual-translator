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

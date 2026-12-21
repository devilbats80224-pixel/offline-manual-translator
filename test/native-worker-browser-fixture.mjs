import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {readFile} from 'node:fs/promises';

// PDF.js ships FoxitFixed for its standard Courier fallback. Attach the same
// existing dependency font to the entirely synthetic fixture PDF so the
// packaged offline worker never makes a font-resource request.
async function stageFixtureFont(doc,font){
 const cff=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/FoxitFixed.pfb',import.meta.url));
 if(cff[0]!==1||cff.length>128*1024)throw Error('fixture CFF structure');
 await doc.flush();
 const ff=doc.context.register(doc.context.flateStream(cff,{Subtype:'Type1C'}));
 const descriptor=doc.context.register(doc.context.obj({Type:'FontDescriptor',FontName:'Courier',Flags:33,FontBBox:[-23,-250,715,805],
   ItalicAngle:0,Ascent:629,Descent:-157,CapHeight:562,StemV:51,FontFile3:ff}));
 const resource=doc.context.lookup(font.ref);
 resource.set(PDFName.of('FontDescriptor'),descriptor);
 resource.set(PDFName.of('FirstChar'),doc.context.obj(32));
 resource.set(PDFName.of('LastChar'),doc.context.obj(126));
 resource.set(PDFName.of('Widths'),doc.context.obj(Array(95).fill(600)));
}
export const markerB='Independent document B';
export const localizedA='用水沾濕的無塵清潔海綿（UltraSOLV HT2345）擦拭 Chamber 受影響的區域。';
export async function makeNativeWorkerBrowserFixture(which='A',{foreignInk=false,pageNumber=1,scopeOnly=false}={}){
 const doc=await PDFDocument.create();
 if(!Number.isInteger(pageNumber)||pageNumber<1||pageNumber>3)throw Error('fixture page number');
 for(let p=1;p<pageNumber;p++)doc.addPage([612,792]);
 const page=doc.addPage([612,792]);
 const font=await doc.embedFont(StandardFonts.Courier);
 page.node.setFontDictionary(PDFName.of('Courier'),font.ref);
 const x=60,y=650,size=12,first='Wipe down the affected chamber area using a water-dampened ',sku='HT2345';
 const left=x+font.widthOfTextAtSize(first,size),w=font.widthOfTextAtSize(sku,size),r=left+w;
 const run=(text,v,a)=>`BT /Courier 1 Tf 12 0 0 12 ${v} ${a} Tm (${text}) Tj ET`;
 const body=which==='B'?run(markerB,60,716):[
  '0 0 0 rg',run(first,x,y),
  '0 .439 .753 rg',run(sku,left,y),
  `${left} ${y-1.8} ${w} .75 re f`,
  `BT 0 0 0 rg 0 Tc 12 0 0 12 ${r} ${y} Tm ( ) Tj ET`,
  run('UltraSOLV sponge',x,y-13),
  run(scopeOnly?'607 nm':'Nearby text remains untouched',x,y-55),
  ...(foreignInk?['0.01 0 .3 rg 92 642 8 2 re f']:[]),
 ].join('\n');
 const stream=doc.context.register(doc.context.flateStream(body));page.node.addContentStream(stream);
 await stageFixtureFont(doc,font);
 return Buffer.from(await doc.save({useObjectStreams:false}));
}

// Exact synthetic PDF geometry and planned layout independently computed
// from the fixed Courier advances above; no authentic input is referenced.
export const nativeWorkerFixturePlan=()=>{
 const first='Wipe down the affected chamber area using a water-dampened HT2345',second='UltraSOLV sponge';
 const source=first+' '+second,[before,after]=localizedA.split('HT2345'),unit={text:source,boxes:[
  {text:first,x:60,y:650,w:468,h:12},{text:second,x:60,y:637,w:115.2,h:12}]};
 const allPageUnits=[unit,{text:'Nearby text remains untouched',boxes:[{text:'Nearby text remains untouched',x:60,y:595,w:208.8,h:12}]}];
 const plan={pageNumber:1,pageCount:1,unit,source,localized:localizedA,code:'HT2345',scope:[57,631.88,531,664],
  placement:{x:60,y:650,size:11.28},segments:[{role:'body',text:before},{role:'markedSku',text:'HT2345'},{role:'body',text:after}],markedPath:13};
 return {plan,allPageUnits};
};

// Invented alternate count/SKUs; borrow only the already authorized public
// source's font resources, never copy a file or publish the source.
import {PDFDocument,PDFName,StandardFonts,rgb} from 'pdf-lib';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
export async function makeRetainedLiteralSyntheticSource(source){
 const d=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),synthetic=await PDFDocument.create(),[page]=await synthetic.copyPages(d,[0]);synthetic.addPage(page);
 const N=PDFName.of,row=(x,text,blue=false)=>'/DeviceRGB cs '+(blue?'0 .439 .753':'0 0 0')+' scn BT /TT4 12 Tf 1 0 0 1 '+x+' 232.86 Tm ('+text+') Tj ET';
 // SymbolMT's actual native bullet code in this shared source font. All
 // other strings are newly invented WinAnsi source text.
 const raw='BT /C2_4 12 Tf 1 0 0 1 90 232.86 Tm <0078>Tj ET\n'+[row(108,'(5-7) '),row(151.5,'ZX4401',true),row(198,' or '),row(219,'ZX4402',true),row(266,' UltraSOLV\\256 Wipers')].join('\n')+'\n';
 page.node.set(N('Contents'),synthetic.context.register(synthetic.context.flateStream(raw)));
 return await synthetic.save({useObjectStreams:false});
}

// Entirely invented public fixture, no borrowed document or original PDF
// resources. The locked pdfjs-dist distribution ships its redistributable
// PDFium Type1C standard font and LICENSE_FOXIT. Embed only that exact
// public face; base-14 substitution alone lacks the required matrix.
export async function makeIndependentRetainedLiteralSyntheticSource({foreignEditedInk=false}={}){
 const root=dirname(dirname(dirname(fileURLToPath(import.meta.resolve('pdfjs-dist/legacy/build/pdf.mjs'))))),H=b=>createHash('sha256').update(b).digest('hex');
 const [data,license]=await Promise.all([readFile(join(root,'standard_fonts','FoxitSerif.pfb')),readFile(join(root,'standard_fonts','LICENSE_FOXIT'))]);
 assert.equal(H(data),'4f57d2b9d884af8f907bf22df6019b52d86cbf6214fdbd02b1ae05472a543f35');assert.equal(H(license),'b578cdd2345840ada550bd12519533812320d5f1d21cf4c1c7e1b1b0a31c98b7');
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([600,240]),font=await d.embedFont(StandardFonts.TimesRoman),N=PDFName.of;
 const runs=['• ','(5-7) ','ZX4401',' or ','ZX4402',' UltraSOLV® Wipers'],black=rgb(0,0,0),blue=rgb(0,.439,.753),widths=Array(224).fill(0);
 // Complete known glyph metrics before flush, since encodeText can mark
 // a standard font dirty and subsequently replace our embedded descriptor.
 for(const ch of new Set(runs.join(''))){const code=parseInt(font.encodeText(ch).asString(),16);assert.ok(code>=32&&code<=255);widths[code-32]=Math.round(font.widthOfTextAtSize(ch,1000));}
 let x=40;for(const [i,text] of runs.entries()){p.drawText(text,{font,size:12,x,y:130,color:[2,4].includes(i)||foreignEditedInk&&i===3?blue:black});x+=font.widthOfTextAtSize(text,12)+(i===2||i===3?2:0);}
 await d.flush();
 const dict=d.context.lookup(font.ref),fontName='ChromSerifOTF',ref=d.context.register(d.context.flateStream(data,{Subtype:N('Type1C')})),desc=d.context.register(d.context.obj({Type:N('FontDescriptor'),FontName:N(fontName),Flags:34,FontBBox:[-168,-218,1000,898],ItalicAngle:0,Ascent:683,Descent:-217,CapHeight:662,StemV:80,FontFile3:ref}));
 dict.set(N('BaseFont'),N(fontName));dict.set(N('FontDescriptor'),desc);dict.set(N('FirstChar'),d.context.obj(32));dict.set(N('LastChar'),d.context.obj(255));dict.set(N('Widths'),d.context.obj(widths));
 return d.save({useObjectStreams:false});
}

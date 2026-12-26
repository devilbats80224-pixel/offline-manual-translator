// Invented alternate count/SKUs; borrow only the already authorized public
// source's font resources, never copy a file or publish the source.
import {PDFDocument,PDFName} from 'pdf-lib';
export async function makeRetainedLiteralSyntheticSource(source){
 const d=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),synthetic=await PDFDocument.create(),[page]=await synthetic.copyPages(d,[0]);synthetic.addPage(page);
 const N=PDFName.of,row=(x,text,blue=false)=>'/DeviceRGB cs '+(blue?'0 .439 .753':'0 0 0')+' scn BT /TT4 12 Tf 1 0 0 1 '+x+' 232.86 Tm ('+text+') Tj ET';
 // SymbolMT's actual native bullet code in this shared source font. All
 // other strings are newly invented WinAnsi source text.
 const raw='BT /C2_4 12 Tf 1 0 0 1 90 232.86 Tm <0078>Tj ET\n'+[row(108,'(5-7) '),row(151.5,'ZX4401',true),row(198,' or '),row(219,'ZX4402',true),row(266,' UltraSOLV\\256 Wipers')].join('\n')+'\n';
 page.node.set(N('Contents'),synthetic.context.register(synthetic.context.flateStream(raw)));
 return await synthetic.save({useObjectStreams:false});
}

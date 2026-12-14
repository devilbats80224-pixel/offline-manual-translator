import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,PDFName,PDFString} from 'pdf-lib';
import {reviewedPdfPageProof} from '../src/reviewed-pdf-page-proof.mjs';
async function pdf(uri,{x=25,kind='URI',extra=false,type='Link'}={}){
 const d=await PDFDocument.create(),p=d.addPage();
 p.drawText('Source label',{x:25,y:160,size:14});
 p.node.set(PDFName.of('Annots'),d.context.obj([d.context.register(d.context.obj({
  Type:'Annot',Subtype:type,Rect:[x,155,115,181],Border:[0,0,0],H:'I',
  A:{S:kind,URI:PDFString.of(uri)},...(extra?{AA:{}}:{})
 }))]));
 return new Blob([await d.save()]);
}
test('passive links are bound to the visual proof: resave retains, changed URI or rectangle fails to match',async()=>{
 const a=await pdf('https://example.org/help');
 const before=await reviewedPdfPageProof(a);assert.equal(before?.length,1);
 const changed=await PDFDocument.load(await a.arrayBuffer());changed.setTitle('Renamed PDF');
 assert.deepEqual(await reviewedPdfPageProof(new Blob([await changed.save({useObjectStreams:false})])),before);
 const other=await reviewedPdfPageProof(await pdf('https://example.org/other'));
 assert.equal(other?.length,1);assert.notDeepEqual(other,before);
 const moved=await reviewedPdfPageProof(await pdf('https://example.org/help',{x:26}));
 assert.equal(moved?.length,1);assert.notDeepEqual(moved,before);
 assert.equal((await reviewedPdfPageProof(await pdf('mailto:support@example.org')))?.length,1);
});
test('annotation shortcuts reject active fields, other actions and non-passive URI schemes',async()=>{
 for(const [uri,flags] of [['javascript:example',{}],['https://a@b.example/',{}],['https://example.org/x',{kind:'Launch'}],['https://example.org/x',{extra:true}],['https://example.org/x',{type:'Widget'}]])
  assert.equal(await reviewedPdfPageProof(await pdf(uri,flags)),null);
});

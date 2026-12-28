import test from 'node:test';
import assert from 'node:assert/strict';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {verifiedPublicFilenameFooterLiteral,verifiedRepeatedNativeFilenameLiteral} from '../src/native-filename-footer.mjs';
import {printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
import {renderText} from '../src/core.mjs';
const source='Synthetic Machine Service 123456.docx',edition='a'.repeat(64);
const view=()=>({rotation:0,userUnit:1,scale:1,offsetX:0,offsetY:0,width:600,height:800,viewBox:[0,0,600,800],transform:[1,0,0,-1,0,800]});
const item=(str,y,w=230)=>({str,dir:'ltr',fontName:'body',transform:[10,0,0,10,50,y],width:w,height:10,hasEOL:true});
async function make({second=20,duplicate=false,single=false}={}){
 const sections=[],raws=[];for(let p=1;p<=(single?1:2);p++){
  const items=[item('A different native body source.',620),item(source,p===1?20:second),...(duplicate&&p===2?[item(source,36)]:[])],raw={items};
  const r=await extractNativePdfPageText({pg:{rotate:0},raw,view:view(),p,OPS:{}});sections.push(r.section);raws.push(raw);
 }
 const doc={fileDigest:edition,sections};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);return {doc,sections,raws};
}
function context(f,page){const s=f.sections[page-1],i=s.units.findIndex(u=>u.text===source);return {documentDigest:edition,sourcePage:page,sourceOrdinal:i,nativePageLines:s.units.map(u=>u.text),nativePageUnits:s.units,nativePageRotation:s.view.rotation,nativePageView:s.view,nativeDocumentRef:f.doc,nativeSectionRef:s};}
test('actual native repeated standalone marginal filename is preserved, never inferred or translated',async()=>{
 const f=await make();for(const page of [1,2]){const q=context(f,page);assert.equal(verifiedPublicFilenameFooterLiteral(source,q),false);assert.equal(verifiedRepeatedNativeFilenameLiteral(source,q),true);assert.equal(printedLiteralPolicy(source,q).role,'verified-repeated-native-filename');let calls=0;const r=await renderText(source,new Map(),()=>{calls++;throw Error('model');},q);assert.equal(r.text,source);assert.equal(calls,0);}
});
test('foreign or single source, body occurrence, duplicate same-page, observed drift and restore hold',async()=>{
 for(const options of [{single:true},{second:400},{duplicate:true}]){const f=await make(options);assert.equal(verifiedRepeatedNativeFilenameLiteral(source,context(f,1)),false);}
 const f=await make(),q=context(f,1);assert.equal(verifiedRepeatedNativeFilenameLiteral(source,q),true);assert.equal(verifiedRepeatedNativeFilenameLiteral(source,{...q,nativeDocumentRef:{...f.doc}}),false);f.raws[1].items[1].transform[4]+=2;assert.equal(verifiedRepeatedNativeFilenameLiteral(source,q),false);f.raws[1].items[1].transform[4]-=2;assert.equal(verifiedRepeatedNativeFilenameLiteral(source,q),false);
});

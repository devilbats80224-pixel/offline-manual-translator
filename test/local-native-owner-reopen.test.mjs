import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {exactSourceBytesSHA256 as shaBytes} from '../src/bounded-source-sha.mjs';
import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {captureLocalNativeActionOwner} from '../src/local-native-action-source.mjs';
import {localNativeActionKey,createLocalNativeActionSnapshot} from '../src/local-native-action-format.mjs';
import {rememberCorrection,serializeCorrections,readCorrections} from '../src/translation-memory.mjs';
import {readAutomaticMemory,serializeAutomaticMemory} from '../src/automatic-translation-memory.mjs';
const source='Once the etch is complete, transfer the wafers back into the cassette.';
const old='蝕刻完成後，將這些晶圓移回晶圓盒。',corrected='蝕刻完成後，將晶圓移回晶圓盒。';
async function fixture(title){
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),page=doc.addPage([800,255]);
 page.drawText(title,{x:42,y:220,size:17,font});page.drawText('Preventive maintenance procedure',{x:42,y:185,size:14,font});page.drawText(source,{x:42,y:155,size:15,font});
 return doc.save();
}
async function open(bytes){
 const task=getDocument({data:bytes.slice(),useSystemFonts:true}),pdf=await task.promise;
 try{const page=await pdf.getPage(1),raw=await page.getTextContent(),viewport=page.getViewport({scale:1}),view={width:viewport.width,height:viewport.height,rotation:viewport.rotation,viewBox:viewport.viewBox,transform:viewport.transform};
 const bound=raw.items.flatMap((r,i)=>r.str.trim()?[{r,i}]:[]),units=bound.map(({r})=>({text:r.str,orig:r.str,boxes:[{...nativeLineSourceProjection([r]),noOverlay:false}]})),section={p:1,units,view};
 recordNativeItemOwnership(raw,section,new Map(units.map((u,i)=>[u.boxes[0],[bound[i].i]])));
 const doc={sections:[section],fileDigest:shaBytes(bytes),scannedPages:[],renderComparison(){}};
 doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest);
 const index=units.findIndex(u=>u.orig===source),terms=new Map();
 const capture=()=>captureLocalNativeActionOwner({doc,page:1,ordinals:[index],source,profile:'fab',terms});
 return {capture,font:bound[index].r.fontName,raw:bound[index].r,index,doc,terms};
 }finally{await task.destroy();}
}
test('same immutable actual native PDF owner survives PDF.js independent per-document font namespace, correction readback and unrelated context',async()=>{
 const a=await fixture('AMAT P5000 PE-CVD SOP'),b=await fixture('Lam 2300 Exelan Flex Oxide Etch Hot Plate PM');
 const x=await open(a),y=await open(a),z=await open(b),w=await open(a);
 assert.notEqual(x.font,y.font,'actual independent parser generated fresh font alias');
 const owners=[x,y,z,w].map(q=>q.capture());assert.ok(owners.every(Boolean));
 const keys=owners.map(localNativeActionKey);assert.equal(keys[0],keys[1]);assert.equal(keys[0],keys[3]);assert.notEqual(keys[0],keys[2]);
 const automatic=readAutomaticMemory(serializeAutomaticMemory([{key:'a'.repeat(64),translation:old,nativeActions:[owners[0],owners[2]]}]));
 const manual=readCorrections(serializeCorrections(rememberCorrection([],{scope:'fab:document-'+owners[1].edition,source,translation:corrected,nativeActions:[owners[1]]})),{contextual:'trusted-local'});
 const rows=createLocalNativeActionSnapshot(automatic,manual).rows;
 assert.equal(rows.length,2);assert.equal(rows.find(r=>localNativeActionKey(r.owner)===keys[3]).target,corrected);assert.equal(rows.find(r=>localNativeActionKey(r.owner)===keys[2]).target,old);
 w.raw.fontName+='invalid';assert.equal(w.capture(),null,'stable persistent identity never weakens current full raw proof');
 x.terms.set('pump','幫浦');assert.equal(localNativeActionKey(x.capture()),keys[0]);x.terms.set('wafer','其他詞');assert.notEqual(localNativeActionKey(x.capture()),keys[0]);
 const different=await open(await fixture('A distinct original document'));assert.notEqual(localNativeActionKey(different.capture()),keys[0]);
});

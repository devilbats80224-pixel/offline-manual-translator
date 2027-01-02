import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {fo13NativeEdition,exactFo13NativeRequest} from '../src/public-fo13-native-binding.mjs';import {verifyFo13Page5CurrentOwnerCrops} from './fo13-live-owner-source-crop.mjs';
const fixture=process.env.ORDINARY_CURRENT_FOOTER_FIXTURES;
test('exact current source-owner crops preserve all foreign source and the actual original retained stroke', {skip:!fixture},async()=>{
 const module=process.env.FO13_PRIOR_OWNER_MODULE?await import(process.env.FO13_PRIOR_OWNER_MODULE):undefined;if(module)assert.equal(typeof module.prepareFo13Page5CurrentOwnerClean,'function','previous source lacked exact live two-owner crop');
 const source=new Uint8Array(await readFile(fixture+'/foamtec-13.pdf'));assert.equal(createHash('sha256').update(source).digest('hex'),fo13NativeEdition);
 const b=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))).find(r=>r.id==='foamtec-13').body[4],request={pageNumber:5,view:[0,0,612,792],displayRotation:0,rows:[{kind:'fo13-two-line',rowIndex:8,original:b.lines[8],localized:b.result[8],current:b.result[8],boxes:[{x:117.02351999999982,y:488.8704,w:436.48516799999936,h:11.04},{x:117.03455999999971,y:475.90944,w:336.31703999999996,h:11.04}]}]};assert.ok(exactFo13NativeRequest(fo13NativeEdition,request));
 const task=getDocument({data:source,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{const doc=await task.promise,page=await doc.getPage(5),list=await page.getOperatorList(),proof=await verifyFo13Page5CurrentOwnerCrops({page,list,request,OPS,current:()=>true,module});assert.equal(proof.foreignChanged,0);console.info(JSON.stringify(proof));}finally{await task.destroy();}
});

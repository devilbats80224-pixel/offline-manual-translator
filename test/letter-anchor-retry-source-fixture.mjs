// Current exact public original inputs; prior hosted comparator hash-only
// targets are observations, NOT approved content or a synthetic model result.
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';import {renderText,parseGlossary} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';
import pins from './letter-anchor-retry-source-pins.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex');
export async function proveLetterAnchorRetrySources(root){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),pins.manifestSHA);const registry=JSON.parse(manifest).rows;
 let eligible=0,held=0;
 for(const pin of pins.rows){
  const m=registry.find(x=>x.id===pin.document);assert.equal(m?.sha256,pin.edition);
  const bytes=await readFile(path.join(root,'fixtures',pin.document+'.pdf'));assert.equal(H(bytes),pin.edition);assert.equal(bytes.length,m.bytes);
  const task=getDocument({data:Uint8Array.from(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const doc=await task.promise;assert.equal(doc.numPages,m.pages);const page=await doc.getPage(pin.page);
   const {section}=await extractNativePdfPageText({pg:page,raw:await page.getTextContent(),view:page.getViewport({scale:1}),p:pin.page,OPS});
   const source=section.units[pin.ordinal-1]?.orig;assert.equal(H(source),pin.sourceSHA);
   const calls=[];
   const output=await renderText(source,parseGlossary(defaultTerms(pin.profile)),async(q,reason)=>{
    calls.push({sha:H(q),reason});
    if(q.includes('QZXMNAB'))return [...q.matchAll(/QZXMNAB(\d{4})CDXZQ/gu)].map(m=>'QZXMNAB'+Number(m[1])+'CDXZQ').join(' ')+' 中文';
    return q;
   },{maintenanceContext:true,documentMaintenanceContext:true});
   assert.ok(calls.some(c=>c.sha===pin.legacyQuerySHA));
   assert.equal(calls.some(c=>c.sha===pin.letterQuerySHA),pin.controlledRuntimeEligible);
   assert.ok(calls.filter(c=>c.reason==='compact-retry').length<=1);assert.equal(output.untranslated,true);
   if(pin.controlledRuntimeEligible)eligible++;held++;
  }finally{await task.destroy();}
 }
 assert.equal(eligible,3);assert.equal(held,5);
 return {sourceRows:5,controlledRuntimeEligible:eligible,controlledEchoHeld:held,priorHostedComparatorQA:3,actualRuntimeAcceptance:false};
}

import {preparePublicTrailingUrlHostIntent,publicTrailingUrlRows,verifyPublicTrailingUrlWireText,currentTrailingUrlReading} from '../src/public-trailing-url-host-intent.mjs';
// Fixed public source-only proof. No browser, raster render, provider,
// external output file or paint claim. Existing admitted manifest only.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,lstat,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {prepareTrailingUrlNativeOmission} from '../src/native-trailing-url-omission.mjs';
import {pdfTrailingLinkPlan} from '../src/pdf-style.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const manifestSHA='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5';
const sourceSHA='a822d7bdbe4196a2021b219eb1f39c6f2d585607a81f0598116187cdd345e712',targetSHA='759ec4e5285c7717a3a3f115e2b7905c7846a64085ddd7be90512f39fe6b7cd1';
const ids=Object.freeze(['tel-unity-drm','foamtec-35','foamtec-27','foamtec-34','foamtec-22','foamtec-33','foamtec-23','foamtec-32','tel-rie-pc','foamtec-26','foamtec-29','foamtec-20','foamtec-31']);
export const trailingUrlFixtureContract=Object.freeze({manifestSHA,sourceSHA,targetSHA,ids});
const open=data=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
export async function verifyTrailingUrlSourceFixture(root){
 root=await realpath(root);const raw=await readFile(path.join(root,'manifest.json'));assert.equal(H(raw),manifestSHA);
 const manifest=JSON.parse(raw).rows,fixtures=await realpath(path.join(root,'fixtures'));
 let sourceMatched=0,oldPlanHeld=0,omissionProved=0,negatives=0,model=0,hostIntent=0,hostNegatives=0;
 for(const id of ids){
  const meta=manifest.find(x=>x.id===id),file=path.join(fixtures,id+'.pdf');assert.equal(await realpath(file),file);
  const st=await lstat(file),source=new Uint8Array(await readFile(file));assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(source.length,meta.bytes);assert.equal(H(source),meta.sha256);
  const task=open(source.slice());let original,target;
  try{
   const doc=await task.promise;assert.equal(doc.numPages,meta.pages);const page=await doc.getPage(2),raw=await page.getTextContent();
   const current=raw.items.filter(i=>typeof i.str==='string'&&H(i.str)===sourceSHA);assert.equal(current.length,1);original=current[0].str;
   const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:2,OPS});const unit=section.units.filter(u=>u.text===original);assert.equal(unit.length,1);assert.equal(unit[0].boxes.length,1);
   const reading=await renderText(original,parseGlossary(defaultTerms('fab')),async()=>{model++;throw Error('unexpected provider');},
    {maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false,nativePageLines:raw.items.filter(i=>typeof i.str==='string').map(i=>i.str)});
   assert.equal(reading.review,false);assert.ok(!reading.issue&&!reading.untranslated);target='瀏覽操作教學影片：'+original.match(/https?:\/\/[^\s]+$/u)[0];assert.ok(currentTrailingUrlReading('trailing-url-prefix',original,target));sourceMatched++;
   assert.equal(pdfTrailingLinkPlan(unit[0].boxes[0].styleRuns,target),null);oldPlanHeld++;
   const expected=publicTrailingUrlRows(meta.sha256);assert.ok(expected);
   for(const k of expected){
    const matches=section.units.filter(u=>H(u.text)===k.sourceSHA);assert.equal(matches.length,1);const u=matches[0];
    const t=await renderText(u.text,parseGlossary(defaultTerms('fab')),async()=>{model++;throw Error('unexpected provider');},
     {maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false,nativePageLines:raw.items.filter(i=>typeof i.str==='string').map(i=>i.str)});
    assert.ok(!t.issue&&!t.review&&!t.untranslated);u.tr=k.kind==='trailing-url-prefix'?target:'第 3 步：';assert.ok(currentTrailingUrlReading(k.kind,u.text,u.tr));
   }
   const sections=Array.from({length:doc.numPages},(_,i)=>i===1?section:{p:i+1,units:[]}),plan=await preparePublicTrailingUrlHostIntent({edition:meta.sha256,section,sections});
   assert.ok(plan);assert.equal(plan.rows.length,expected.length);assert.equal(await verifyPublicTrailingUrlWireText(meta.sha256,plan.rows),true);assert.equal(plan.current(),true);hostIntent++;
   if(id===ids[0]){
    const u=section.units[plan.rows[0].rowIndex],tr=u.tr;u.tr='外來';assert.equal(plan.current(),false);assert.equal(await preparePublicTrailingUrlHostIntent({edition:meta.sha256,section,sections}),null);u.tr=tr;hostNegatives+=2;
    const x=u.boxes[0].x;u.boxes[0].x=x+.001;assert.equal(plan.current(),false);u.boxes[0].x=x;hostNegatives++;
    assert.equal(await preparePublicTrailingUrlHostIntent({edition:'0'.repeat(64),section,sections}),null);hostNegatives++;
    const original=sections[1];sections[1]={...section};assert.equal(plan.current(),false);sections[1]=original;hostNegatives++;
   }

  }finally{await task.destroy();}
  const args={source,sourceSha:meta.sha256,pageNumber:2,original,target,open,OPS};
  const result=await prepareTrailingUrlNativeOmission(args);assert.ok(result,'exact one-show numeric omission and protected URL readback: '+id);
  assert.equal(result.binding.operators,1);assert.equal(result.binding.sourceOnly,true);assert.equal(result.binding.paintAuthority,false);assert.equal(H(result.bytes),result.binding.sha);omissionProved++;
  if(id===ids[0]){
   for(const changed of [{pageNumber:1},{sourceSha:'0'.repeat(64)},{original:original+' '},{target:target+' altered'},{target:target.replace(/https?:/u,x=>x==='https:'?'http:':'https:')}]){
    assert.equal(Boolean(await prepareTrailingUrlNativeOmission({...args,...changed})),false,'negative fixture field '+Object.keys(changed)[0]);negatives++;
   }
   const abort=new AbortController();abort.abort();assert.equal(Boolean(await prepareTrailingUrlNativeOmission({...args,signal:abort.signal})),false);negatives++;
   const overridden=source.slice();let callerSlice=0;
   overridden.slice=()=>{callerSlice++;return overridden;};
   assert.ok(await prepareTrailingUrlNativeOmission({...args,source:overridden}));assert.equal(callerSlice,0);
   const changed=source.slice();changed.slice=()=>{callerSlice++;return changed;};
   const mutatedOpen=data=>{assert.notEqual(data.buffer,changed.buffer);changed[0]^=1;return open(data);};
   assert.equal(Boolean(await prepareTrailingUrlNativeOmission({...args,source:changed,open:mutatedOpen})),false);assert.equal(callerSlice,0);negatives++;
   const late=source.slice();let reads=0,lateChanged=false;
   const lateOpen=data=>{const task=open(data),n=++reads;return {promise:task.promise,destroy:async()=>{await task.destroy();if(n===5){late[0]^=1;lateChanged=true;}}};};
   assert.equal(Boolean(await prepareTrailingUrlNativeOmission({...args,source:late,open:lateOpen})),false);assert.equal(lateChanged,true);negatives++;
  }
 }
 assert.equal(model,0);assert.equal(omissionProved,ids.length);
 assert.equal(hostIntent,13);assert.equal(hostNegatives,5);
 return {sourceMatched,oldPlanHeld,omissionProved,negatives,hostIntent,hostNegatives,model,paintAuthority:false};
}

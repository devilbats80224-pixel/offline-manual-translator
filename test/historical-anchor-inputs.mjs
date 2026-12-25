// In-memory exact old source recipe; no raw prompt, manual text or output
// is written or printed. The caller owns the single authorized fixture PDF.
import {registerHooks} from 'node:module';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
export const historicalAnchorRevision='619598f3e568a61990ba56e060bbe2d0dce7d0a1';
export const historicalAnchorEdition='bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67';
const H=s=>createHash('sha256').update(s).digest('hex'),need=(v,c)=>{if(!v)throw Error(c);};
function list(source){const m=source.match(/const failed=new Set\(\[([^\]]+)\]/u);need(m,'anchor-list');const out=[...m[1].matchAll(/"([a-f0-9]{64})"/gu)].map(x=>x[1]);need(out.length===25&&new Set(out).size===25,'anchor-list-count');return out;}
export async function recoverHistoricalAnchorInputs(bytes,{repo=process.cwd()}={}){
 need(bytes instanceof Uint8Array&&bytes.length===3945880&&H(bytes)===historicalAnchorEdition,'exact-source-identity');
 const show=p=>{need(/^src\/[a-z0-9-]+\.mjs$/u.test(p),'historic-module-path');return execFileSync('git',['-C',repo,'show',historicalAnchorRevision+':'+p],{encoding:'utf8',maxBuffer:2*1024*1024});};
 const prefix=pathToFileURL(repo+'/.anchor-historical-in-memory/').href;
 const hook=registerHooks({
  resolve(s,c,n){if(s.startsWith(prefix))return {url:s,shortCircuit:true};if(c.parentURL?.startsWith(prefix)&&s.startsWith('.')){const url=new URL(s,c.parentURL).href;need(url.startsWith(prefix),'historic-module-escape');return {url,shortCircuit:true};}return n(s,c);},
  load(url,c,n){if(url.startsWith(prefix))return {format:'module',source:show(url.slice(prefix.length)),shortCircuit:true};return n(url,c);}
 });
 try{
  const [old,g,gl,d,r,cat,quality,ch,prof]=await Promise.all(['core','pdf-grouping','glossary','document-consumables','verified-corpus-terms','public-catalog','translation-quality','chamber-context','document-profile'].map(x=>import(prefix+'src/'+x+'.mjs')));
  const layout=show('src/layout.mjs'),a=layout.indexOf('      const units=[];'),b=layout.indexOf('      if(!raw.items.some',a),c=layout.indexOf('      const paragraph=[];',b),e=layout.indexOf('      sections.push(',c),names=Object.keys(g);
  need(a>=0&&b>a&&c>b&&e>c,'historic-native-extraction');
  const extract=Function('raw','pg',...names,'const latin=t=>/[A-Za-z]/u.test(t);const rotatedPage=(pg.rotate??0)!==0;const unsupportedRun=k=>rotatedPage||Math.abs(k.transform[1])>0.2||k.transform[0]<0;'+layout.slice(a,b)+layout.slice(c,e)+'return paragraph;');
  const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS}),sections=[];
  try{const pdf=await task.promise;need(pdf.numPages===18,'historic-page-count');for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p);try{sections.push({p,units:extract(await pg.getTextContent(),pg,...names.map(n=>g[n]))});}finally{pg.cleanup();}}}finally{await task.destroy();}
  const profile=prof.detectDocumentProfile(sections),terms=old.parseGlossary(gl.defaultTerms(profile)),cons=cat.applyCatalogFacts(d.deriveConsumableTerms(sections),sections,[]);
  for(const [k,v] of cons)if(!terms.has(k))terms.set(k,v);for(const [k,v] of r.reviewedCorpusTerms(sections))if(!terms.has(k)&&!cons.conflicts?.has(k))terms.set(k,v);
  const known=list(show('src/anchor-retry-proof.mjs')),live=list(await readFile(new URL('../src/anchor-retry-proof.mjs',import.meta.url),'utf8'));
  need(JSON.stringify(known)===JSON.stringify(live),'historic-proof-list-drift');
  const set=new Set(known),found=new Map();let calls=0,rows=0;
  const observe=q=>{const digest=H(q);if(!set.has(digest))return;const old=found.get(digest);need(old===undefined||old===q,'historic-input-collision');found.set(digest,q);};
  for(const p of sections)for(const u of p.units){rows++;for(const part of old.splitLong(u.text))await old.renderText(part,terms,
   async q=>{calls++;observe(q);return '無法確認';},{maintenanceContext:quality.maintenanceContext(p.units.map(x=>x.text)),chamberScope:ch.detectDocumentChamber(sections,profile)?.scope,verifiedFailedAnchorRetry:q=>{observe(q);return false;}});}
  need(rows===275&&calls===105&&found.size===25&&known.every(h=>found.has(h)),'historic-input-cardinality');
  const inputs=known.map(sha=>{const query=found.get(sha),markers=[...query.matchAll(/QZXMNAB\d{4}CDXZQ/gu)].map(m=>m[0]);need(markers.length>0&&new Set(markers).size===markers.length,'historic-marker-identity');return {sha,query,markers};});
  return {inputs,sourceSHA:historicalAnchorEdition,revision:historicalAnchorRevision,pages:18,rows,calls};
 }finally{hook.deregister();}
}

// Validate the actual hosted typed readback before emitting any receipt.
// This function never activates the optimization; even its exact positive
// is evidence for a later independent source/engine review.
export function classifyAnchorReplayObservation(result,inputs,controlSHA,{outward,pageErrors}={}){
 try{
  const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
  const dense=(a,n)=>Array.isArray(a)&&a.length===n&&Array.from({length:n},(_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(a,String(i))??{},'value')).every(Boolean);
  const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
  const count=v=>Number.isSafeInteger(v)&&v>=0&&v<=2200;
  if(!dense(inputs,25)||!hash(controlSHA)||new Set(inputs.map(x=>x.sha)).size!==25||inputs.some(x=>x.sha===controlSHA)||
   outward!==0||pageErrors!==0||own(result,'state')!=='completed'||own(result,'workerRequests')!==26||own(result,'localFallbackRequests')!==0)return null;
  const rows=own(result,'rows');if(!dense(rows,26))return null;
  const output=[];
  for(let i=0;i<26;i++){
   const r=rows[i],control=i===25,expected=control?{sha:controlSHA,markers:['control']}:inputs[i];
   const keys=['inputSHA','outputSHA','markerCount','seen','recoverable','positiveReading','control'];
   if(!r||Object.keys(r).length!==keys.length||keys.some(k=>own(r,k)===undefined)||
    own(r,'inputSHA')!==expected.sha||!hash(expected.sha)||!hash(own(r,'outputSHA'))||own(r,'control')!==control||
    own(r,'markerCount')!==expected.markers.length||!count(own(r,'seen'))||typeof own(r,'recoverable')!=='boolean'||
    (control?typeof own(r,'positiveReading')!=='boolean':own(r,'positiveReading')!==null)||
    (own(r,'recoverable')&&own(r,'seen')!==expected.markers.length))return null;
   output.push(Object.fromEntries(keys.map(k=>[k,own(r,k)])));
  }
  const knownStillUnrecoverable=output.slice(0,25).filter(x=>!x.recoverable).length,positiveControl=output[25].recoverable&&output[25].positiveReading;
  return {rows:output,knownStillUnrecoverable,positiveControl,complete:knownStillUnrecoverable===25&&positiveControl,activation:'independent-review-required'};
 }catch{return null;}
}

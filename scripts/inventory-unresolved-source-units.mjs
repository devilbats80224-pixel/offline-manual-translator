// Read-only historical-risk classification on the CURRENT translator.
// No model actually invoked, no PDF render, no writes or source/candidate text
// export. Triage labels are not acceptance. A downstream local-only worker
// may use doc ID, native unit ID and source/page hashes to recover exact inputs.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {renderText,parseGlossary,glossarySeed} from '../src/core.mjs';
const risk=new Set(['model-no-chinese','terminology-conflict','held-before-model','chinese-rejected-anchor','chinese-rejected-meaning-or-literal','draft-not-placed-precaution']);
const hash=x=>createHash('sha256').update(x).digest('hex');
const canon=s=>s.trim().replace(/\s+/gu,' ');
const root=path.resolve(process.argv[2]??'');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'queue.json'),'utf8'));
const terms=parseGlossary(glossarySeed);
const refs=[],stats={documents:0,sourceRows:0,historicalRisk:0,deterministicChinese:0,remaining:0,classes:{}};
const groups=new Map(),pagesPending=new Map(),ids=new Set();
const inc=(obj,k)=>{obj[k]=(obj[k]??0)+1;};
for(const item of manifest.rows){
 if(!/^[a-z0-9-]+$/u.test(item.id)||ids.has(item.id)||!/^[a-f0-9]{64}$/u.test(item.sha256))throw Error('invalid source registry');
 ids.add(item.id);stats.documents++;
 const rows=fs.readFileSync(path.join(root,item.id,'units.jsonl'),'utf8').trim().split('\n').map(JSON.parse),pages=new Map();
 for(const u of rows){
  if(!/^\d+:\d+$/u.test(u.uid)||typeof u.source!=='string')throw Error('invalid source unit');
  const key=u.uid.split(':')[0],page=pages.get(key)??[];
  page.push(u);pages.set(key,page);
 }
 for(const [pageNo,units]of pages){
  const lines=units.map(x=>x.source),pageHash=hash(JSON.stringify(units.map(x=>[x.uid,x.source,x.boxes])));
  for(let i=0;i<units.length;i++){
   const u=units[i],s=canon(u.source);stats.sourceRows++;
   if(!risk.has(u.category))continue;stats.historicalRisk++;
   let calls=0;
   const z=await renderText(u.source,terms,()=>{calls++;return '';},{nativePageLines:lines,maintenanceContext:true,documentMaintenanceContext:true});
   if(!calls&&!z.untranslated&&!z.issue&&/\p{Script=Han}/u.test(z.text)){stats.deterministicChinese++;continue;}
   stats.remaining++;
   // These are routes to visual/source checking, never exempted outputs.
   // Corrupt glyphs cannot be guessed; standalone unit/symbols need geometry.
   let cls;
   if(/\.docx?$/iu.test(s))cls='filename-metadata-candidate';
   else if(/�|^o$|^g$|CenturCentura/u.test(s))cls='ocr-or-split-glyph-candidate';
   else if(/^(?:AMAT (?:PRODUCER|ENDURA)|www\.)/iu.test(s))cls='model-or-url-label-candidate';
   else if(/^Reduce ETCH chamber heater settings to \d+(?:\.\d+)?$|^C to \d+(?:\.\d+)?$/iu.test(s))cls='split-numeric-setting-candidate';
   else if(/^(?:\d+(?:\.\d+)?\s*(?:ea\.|μm|mm|cm|nm|%|Grit)|[±+−-]\s*\d+(?:\.\d+)?\s*(?:μm|mm|cm|nm))$/iu.test(s))cls='literal-numeric-candidate';
   else cls='contextual-source-translation';
   inc(stats.classes,cls);
   const sourceHash=hash(u.source),groupHash=hash(s),group=groups.get(groupHash)??{class:cls,rows:0,contexts:new Set()};
   group.rows++;group.contexts.add(pageHash);groups.set(groupHash,group);
   const pk=item.id+':'+pageNo,pending=pagesPending.get(pk)??{doc:item.id,page:pageNo,pageHash,sourceDocumentSHA:item.sha256,units:0,classes:{}};
   pending.units++;inc(pending.classes,cls);pagesPending.set(pk,pending);
   if(process.argv.includes('--references'))refs.push({document:item.id,sourceDocumentSHA:item.sha256,page:pageNo,uid:u.uid,sourceHash,pageHash,groupHash,classification:cls});
  }
 }
}
const repeated={groups:0,rows:0},unique={groups:0,rows:0};
for(const g of groups.values()){const a=g.rows>1?repeated:unique;a.groups++;a.rows+=g.rows;}
console.log(JSON.stringify({manifestSHA:manifest.manifestSHA,...stats,remainingPages:pagesPending.size,remainingDocuments:new Set([...pagesPending.values()].map(x=>x.doc)).size,unique,repeated,
 scope:'Historical risk only; remaining is a local source/model/visual triage queue, not a count of definite untranslated rows. No labels are exempted or accepted.',
 ...(process.argv.includes('--references')?{references:refs,pageBatches:[...pagesPending.values()]}:{})},null,2));

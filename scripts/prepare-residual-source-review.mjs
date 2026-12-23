// Local-only worklist. No raw manual text or candidate translation is emitted.
// Reconstruct source rows from the frozen archive by exact document/page/unit
// references and compare hashes before passing bounded page packets to the
// locally installed translator. This does not call models or approve rendering.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=path.resolve(process.argv[2]??'');
const inventory=fileURLToPath(new URL('./inventory-unresolved-source-units.mjs',import.meta.url));
const data=JSON.parse(execFileSync(process.execPath,[inventory,root,'--references'],{maxBuffer:12*1024*1024}));
const refsByDoc=new Map();
for(const r of data.references){const a=refsByDoc.get(r.document)??[];a.push(r);refsByDoc.set(r.document,a);}
const status={},resolved=[],batches=[];
const bump=k=>status[k]=(status[k]??0)+1;
const box=u=>Array.isArray(u?.boxes)&&u.boxes.length===1&&u.boxes[0]?.length===4?u.boxes[0]:null;
function temperatureGlyph(left,glyph,right){
 const a=box(left),b=box(glyph),c=box(right);
 return a&&b&&c&&/\d+(?:\.\d+)?$/u.test(left.source)&&glyph.source==='o'&&/^C(?:\b|[,.;])/u.test(right.source)&&
  Math.abs(a[1]-c[1])<0.5&& b[1]-a[1]>2&&b[1]-a[1]<8&&b[3]<a[3]&&Math.abs(a[0]+a[2]-b[0])<1.5&&Math.abs(b[0]+b[2]-c[0])<1.5;
}
for(const [doc,refs]of refsByDoc){
 const rows=fs.readFileSync(path.join(root,doc,'units.jsonl'),'utf8').trim().split('\n').map(JSON.parse);
 const pageRows=new Map();
 for(const u of rows){const p=u.uid.split(':')[0],a=pageRows.get(p)??[];a.push(u);pageRows.set(p,a);}
 const packets=new Map();
 for(const r of refs){
  const page=pageRows.get(r.page),i=page.findIndex(u=>u.uid===r.uid),u=page[i];let route='local-context-model-review',literal=null,related=[];
  const left=page[i-1],right=page[i+1],b=box(u);
  switch(r.classification){
   case 'filename-metadata-candidate':
    if(b&&b[1]>=20&&b[1]<=55&&page.some(z=>/Document.*Reference Only/i.test(z.source))&&/\.docx?$/iu.test(u.source)){
     route='exact-printed-filename-metadata';literal='retain complete printed filename, do not alter extension';}
    else route='filename-role-needs-visual';break;
   case 'model-or-url-label-candidate':
    if(/^AMAT (?:ENDURA|PRODUCER)[®™]?$/u.test(u.source)){route='exact-equipment-model-label';literal='retain acronym, model and printed trademark';}
    else route='mixed-title-translate-description-retain-id';
    break;
   case 'literal-numeric-candidate':
    if(/^[±]\s*\d+(?:\.\d+)?\s*μm$/u.test(u.source)){route='exact-numeric-cell';literal='retain signed decimal and μm exactly';}
    else if(/^\d+ ea\.$/u.test(u.source)){route='exact-count-cell';literal='retain numeric value and ea. unit exactly';}
    else route='numeric-cell-review';
    break;
   case 'ocr-or-split-glyph-candidate':
    if(temperatureGlyph(left,u,right)){route='geometry-bound-temperature-glyph';literal='superscript o between same-baseline number and C: retain original numeric/unit group';related=[left.uid,u.uid,right.uid];}
    else route='native-visual-glyph-recovery';
    break;
   case 'split-numeric-setting-candidate':
    if((temperatureGlyph(u,right,page[i+2])||temperatureGlyph(left?.source==='o'?page[i-2]:null,left,u))&&
      /^Reduce ETCH chamber heater settings to \d+$|^C to \d+$/iu.test(u.source)){route='geometry-bound-temperature-setting-translate-clause';related=page.slice(Math.max(0,i-2),i+4).map(x=>x.uid);}
    else route='native-split-setting-review';
    break;
  }
  bump(route);
  const rec={...r,route,relatedUnitIDs:related,...(literal?{sourceAssociation:literal}:{})};resolved.push(rec);
  if(route==='local-context-model-review'||route==='mixed-title-translate-description-retain-id'||route==='geometry-bound-temperature-setting-translate-clause'){
   const packet=packets.get(r.page)??{document:doc,sourceDocumentSHA:r.sourceDocumentSHA,page:r.page,pageHash:r.pageHash,contextUnitIDs:page.map(x=>x.uid),targets:[]};
   packet.targets.push(r.uid);packets.set(r.page,packet);
  }
 }
 for(const p of packets.values())for(let i=0;i<p.targets.length;i+=12)batches.push({...p,targets:p.targets.slice(i,i+12)});
}
console.log(JSON.stringify({manifestSHA:data.manifestSHA,sourceRows:data.sourceRows,remaining:data.remaining,classification:status,contextBatches:batches.length,scope:'Source-role evidence only. Literal retention requires output placement/readback, geometry requires original visual confirmation, translations require full-page semantic and layout checks. No model invoked.',...(process.argv.includes('--worklist')?{references:resolved,contextBatchesLocal:batches}:{})},null,2));

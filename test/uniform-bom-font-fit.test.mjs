import test from 'node:test';import assert from 'node:assert/strict';
import {contiguousUniformBomGroups,uniformBomGroupFit,fitPdfRows,pdfWrapAtoms} from '../src/layout-report.mjs';
const mk=(i,width=100)=>({orig:'• (1) HT'+(100+i)+' Product',tr:'• (1) HT'+(100+i)+' 耗材',boxes:[{x:10,y:100-i*12,w:width,h:10,noOverlay:false}]});
test('same aligned counted parts group uses one absolute point size, never unrelated title or adjacent list',()=>{
 const rows=[mk(0),mk(1),mk(2),{orig:'Heading',tr:'標題',boxes:[{x:10,y:50,w:100,h:20}]},mk(3),mk(4)];
 assert.deepEqual(contiguousUniformBomGroups(rows).map(g=>g.length),[3,2]);
 const group=contiguousUniformBomGroups(rows)[0];assert.equal(group.length,3);
 const plan=uniformBomGroupFit(group.map(({unit,box})=>({unit,boxes:[box],full:unit.tr,compact:null})),(text,size)=>text.length*size*.5);
 assert.ok(plan);assert.equal(plan.rows.length,3);assert.ok(plan.size>0);
 for(const r of plan.rows){const f=fitPdfRows({boxes:r.boxes,glyphs:pdfWrapAtoms(r.text),scale:1,absoluteSize:plan.size,measureFor:(_b,size)=>text=>text.length*size*.5});assert.ok(f);assert.equal(f.draw[0].size,plan.size);}
 const wrong=mk(2);wrong.tr=wrong.tr.replace('HT102','HT999');assert.deepEqual(contiguousUniformBomGroups([mk(0),mk(1),wrong]).map(g=>g.length),[2]);assert.deepEqual(contiguousUniformBomGroups([wrong]),[]);
 const narrow=uniformBomGroupFit(group.map(({unit,box})=>({unit,boxes:[{...box,w:30}],full:unit.tr,compact:null})),(text,size)=>text.length*size);assert.ok(narrow&&narrow.size<8.4&&narrow.rows.every(r=>r.text.length*narrow.size<=30));
 assert.equal(uniformBomGroupFit(group.map(({unit,box})=>({unit,boxes:[{...box,w:0}],full:unit.tr,compact:null})),(text,size)=>text.length*size),null);
});
test('compact visual counted consumable removes redundant wording only, preserving exact quantities and same trademark identity',async()=>{
 const {compactVerifiedCountedBomDisplay}=await import('../src/supply-labels.mjs');
 const s='• (2) HT1511FC-5 MiraSWABS® (10 MiraSWABS®)',t='• (2) HT1511FC-5 MiraSWABS® 超細纖維無塵清潔棉棒（10 支 MiraSWABS®）';
 assert.equal(compactVerifiedCountedBomDisplay(s,t),'• (2) HT1511FC-5 MiraSWABS® 無塵棉棒（10 支）');
 const w='• (1) HT5790S-25 MiraWIPES® (25 MiraWIPES®)',wt='• (1) HT5790S-25 MiraWIPES® 高纖無塵布（25 片 MiraWIPES®）';assert.equal(compactVerifiedCountedBomDisplay(w,wt),'• (1) HT5790S-25 MiraWIPES® 高纖無塵布（25 片）');assert.equal(compactVerifiedCountedBomDisplay(w.replace('25 MiraWIPES®','25 MiraWIPES™'),wt),null);
 assert.equal(compactVerifiedCountedBomDisplay(s,t.replace('10 支','11 支')),null);assert.equal(compactVerifiedCountedBomDisplay(s,t.replace('MiraSWABS®','MiraSWABS™')),null);
});

test('actual current Fo35 last two independent counted source rows are offered despite the preceding continuation prose',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=packs.find(p=>p.id==='foamtec-35'),s=structuredClone(p.nativeSkeleton[0]),body=p.body[0];
 // aba7 actual current source/target for these two owners equals this exact
 // reviewed installed source and target. No physical paint is inferred.
 for(const [i,u] of s.units.entries()){assert.equal(u.orig,body.lines[i]);u.tr=body.result[i];}
 assert.match(s.units[25].orig,/^and tracks\)/);
 assert.equal(s.units[26].orig,'• (5) HT1000 CleanWIPE® Swab');
 assert.equal(s.units[27].orig,'• (1) HT5790S-25 MiraWIPE® Wipers');
 assert.deepEqual(contiguousUniformBomGroups(s.units).map(g=>g.map(r=>s.units.indexOf(r.unit))),[[21,22,23,24],[26,27]]);
 assert.deepEqual(contiguousUniformBomGroups([s.units[26]]).map(g=>g.map(r=>r.unit)),[[s.units[26]]]);
 const valid=()=>structuredClone(s.units[26]);
 for(const mutation of [u=>u.tr=u.tr.replace('HT1000','HT1001'),u=>u.tr=u.tr.replace('(5)','(6)'),u=>u.boxes[0].noOverlay=true,u=>{u.orig='ordinary sentence HT1000';u.tr='普通句 HT1000';}]){const u=valid();mutation(u);assert.deepEqual(contiguousUniformBomGroups([u]),[]);}
});

test('actual Fo17 cleaning-swab quantity ranges form one measured native typography cohort, preserving exact ordered endpoints and codes',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=packs.find(v=>v.id==='foamtec-17'),units=structuredClone(p.nativeSkeleton[0].units),body=p.body[0];
 for(const [i,u] of units.entries()){assert.equal(u.orig,body.lines[i]);u.tr=body.result[i];}
 const selected=units.slice(25,29);
 assert.deepEqual(contiguousUniformBomGroups(selected).map(g=>g.map(r=>units.indexOf(r.unit))),[[25,26,27,28]]);
 const {countedBomReadingPair}=await import('../src/pdf-legacy-counted-bom.mjs');
 assert.equal(countedBomReadingPair(selected[0].orig,selected[0].tr,selected[0].boxes[0])?.code,'HT1700');
 for(const bad of [selected[0].tr.replace('20-25','20-26'),selected[0].tr.replace('20-25','25-20'),selected[0].tr.replace('HT1700','HT1701')])assert.equal(countedBomReadingPair(selected[0].orig,bad,selected[0].boxes[0]),null);
 const group=contiguousUniformBomGroups(selected)[0];const plan=uniformBomGroupFit(group.map(({unit,box})=>({unit,boxes:[box],full:unit.tr})),(text,size)=>text.length*size*.6);
 assert.ok(plan&&plan.rows.length===4&&plan.size>0);
});

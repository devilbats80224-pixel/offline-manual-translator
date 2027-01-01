import test from 'node:test';import assert from 'node:assert/strict';
import {contiguousUniformBomGroups,uniformBomGroupFit,fitPdfRows,pdfWrapAtoms} from '../src/layout-report.mjs';
const mk=(i,width=100)=>({orig:'• (1) HT'+(100+i)+' Product',tr:'• (1) HT'+(100+i)+' 耗材',boxes:[{x:10,y:100-i*12,w:width,h:10,noOverlay:false}]});
test('same aligned counted parts group uses one absolute point size, never unrelated title or adjacent list',()=>{
 const rows=[mk(0),mk(1),mk(2),{orig:'Heading',tr:'標題',boxes:[{x:10,y:50,w:100,h:20}]},mk(3),mk(4)];
 assert.equal(contiguousUniformBomGroups(rows).length,1);
 const group=contiguousUniformBomGroups(rows)[0];assert.equal(group.length,3);
 const plan=uniformBomGroupFit(group.map(({unit,box})=>({unit,boxes:[box],full:unit.tr,compact:null})),(text,size)=>text.length*size*.5);
 assert.ok(plan);assert.equal(plan.rows.length,3);assert.ok(plan.size>0);
 for(const r of plan.rows){const f=fitPdfRows({boxes:r.boxes,glyphs:pdfWrapAtoms(r.text),scale:1,absoluteSize:plan.size,measureFor:(_b,size)=>text=>text.length*size*.5});assert.ok(f);assert.equal(f.draw[0].size,plan.size);}
 const wrong=mk(2);wrong.tr=wrong.tr.replace('HT102','HT999');assert.equal(contiguousUniformBomGroups([mk(0),mk(1),wrong]).length,0);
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

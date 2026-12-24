import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as census from '../scripts/manual-corpus-census.mjs';
const h=x=>createHash('sha256').update(x).digest('hex');
const file=x=>Buffer.from(JSON.stringify(x));
const lines=(...x)=>Buffer.from(x.map(r=>JSON.stringify(r)).join('\n')+'\n');
const source=h('pdf');
const base=[{page:1,rotation:0,lines:[{b:[12,88,90,10],c:.9,t:'Secret synthetic alpha'}]},{page:2,rotation:90,lines:[]},{page:3,rotation:0,lines:[]}];
const actual=[{view:[0,0,200,150],media:[0,0,200,150],rotation:0,userUnit:1},{view:[0,0,200,150],media:[0,0,200,150],rotation:90,userUnit:1},{view:[0,1000,200,1150],media:[0,1000,200,1150],rotation:0,userUnit:1}];
function input(){
 const ocr=lines(...base), result=file({id:'doc-a',sourceSHA:source,originalPages:3});
 return {id:'doc-a',sourceSha:source,actualSourceSha:source,actual,ocr,result,expectedPages:3,
  pin:{legacySha:h(ocr),resultSha:h(result),legacyRecipe:h('legacy runtime')}};
}
test('ordinary page may seed OCR triage, rotated/empty pages never silently become verified empty',()=>{
 const v=input();const c=census.importCorpusSource(v);
 assert.equal(c.pages[0].state,'legacy-source-observations');
 assert.equal(c.pages[0].rows.length,1);
 assert.equal(c.pages[1].state,'reextract');
 assert.equal(c.pages[2].content,'unknown');
 assert.equal(c.pages[2].state,'reextract');
 assert.ok(!JSON.stringify(c).includes('Secret synthetic alpha'));
 assert.ok(c.pages.every(p=>!p.inventory));
});
test('only independent exact source-role OCR replaces designated broken page with explicit geometry',()=>{
 const v=input(), p={schema:2,doc:v.id,role:'original',sha256:source,page:3,pageCount:3,rotation:0,lines:[{b:[12,1088,90,10],c:.9,t:'Secret recovered text'}]};
 const a={doc:v.id,role:'original',sha256:source,page:3,pageCount:3, media:[0,1000,200,150]};
 const ocr=lines(p),geometry=lines(a),recipe=Buffer.from('corrected source extractor');
 v.recovery={ocr,geometry,recipe,pin:{recipeSha:h(recipe),ocrSha:h(ocr),geometrySha:h(geometry),sourceSha:source,pages:[3]}};
 let c=census.importCorpusSource(v);
 assert.equal(c.pages[2].state,'recovered-source-observations');
 assert.equal(c.pages[0].state,'legacy-source-observations');
 c=census.importCorpusSource({...v,recovery:{...v.recovery,ocr:lines({...p,role:'export'})}});
 assert.equal(c.pages[2].state,'reextract');assert.equal(c.pages[2].content,'unknown');
 const wrong=lines({...a,media:[0,0,200,150]});
 c=census.importCorpusSource({...v,recovery:{...v.recovery,geometry:wrong,pin:{...v.recovery.pin,geometrySha:h(wrong)}}});
 assert.equal(c.pages[2].state,'reextract');
});
test('stale source, unpinned legacy bytes and all-zero high-origin OCR cannot seed a pass',()=>{
 const x=input();
 assert.ok(census.importCorpusSource({...x,actualSourceSha:h('changed PDF')}).pages.every(p=>p.rows.length===0&&p.state==='reextract'));
 assert.ok(census.importCorpusSource({...x,pin:{...x.pin,legacySha:h('old stale file')}}).pages.every(p=>p.rows.length===0));
 const ocr=lines(...base.slice(0,2),{page:3,rotation:0,lines:[{b:[12,20,90,10],c:.9,t:'Out-of-box'}]});
 const c=census.importCorpusSource({...x,ocr,pin:{...x.pin,legacySha:h(ocr)}});
 assert.equal(c.pages[2].state,'reextract');assert.equal(c.pages[2].rows.length,0);
});

test('actual generated PDF holds rotated or empty text observations instead of treating pages as blank',async()=>{
 const {PDFDocument,degrees,StandardFonts}=await import('pdf-lib');
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
 const first=pdf.addPage([200,150]),rotated=pdf.addPage([200,150]);
 first.drawText('Visible example', {x:12,y:88,font,size:12});
 rotated.setRotation(degrees(90));rotated.drawText('Also visible', {x:12,y:88,font,size:12});
 pdf.addPage([200,150]);
 const bytes=Buffer.from(await pdf.save()),actual=await census.inspectSourcePageGeometry(bytes), sourceSha=h(bytes);
 assert.equal(actual[1].rotation,90);
 const result=file({id:'doc-a',sourceSHA:sourceSha,originalPages:3});
 const odd={...base[0],page:2,rotation:90};
 const ocr=lines(base[0],odd,base[2]);
 const info=census.importCorpusSource({id:'doc-a',sourceSha,actualSourceSha:h(bytes),actual,expectedPages:3,ocr,result,
  pin:{legacySha:h(ocr),resultSha:h(result),legacyRecipe:h('legacy')}});
 assert.equal(info.pages[0].state,'legacy-source-observations');
 assert.equal(info.pages[1].state,'reextract');assert.equal(info.pages[1].unplacedObservations,1);
 assert.equal(info.pages[2].content,'unknown');assert.equal(info.pages[2].rows.length,0);
});

test('rotated sidecar requires exact page geometry and independently matching inverse transform',()=>{
 const v=input(),recipe=Buffer.from('rotate explicitly'),rp=h(recipe);
 const r={schema:3,doc:v.id,role:'original',sha256:v.sourceSha,recipeSha:rp,pageCount:3,page:2,rotation:90,
   coordinateSystem:'crop-pdf-v1',media:v.actual[1].media,view:v.actual[1].view,raster:[150,200],
   observations:[{t:'Known marker',c:1,boxNormBL:[.2,.3,.2,.2],boxPdf:[100,30,140,60]}]};
 const ocr=lines(r),pin={sourceSha:v.sourceSha,pages:[2],ocrSha:h(ocr),recipeSha:rp};
 const compile=(ocr,pin)=>census.importCorpusSource({...v,rotationRecovery:{ocr,recipe,pin}}).pages[1];
 assert.equal(compile(ocr,pin).state,'rotated-source-observations');
 const shifted=lines({...r,observations:[{...r.observations[0],boxPdf:[120,30,160,60]}]});
 assert.equal(compile(shifted,{...pin,ocrSha:h(shifted)}).state,'reextract');
 assert.equal(compile(ocr,{...pin,recipeSha:h('stale')}).state,'reextract');
});

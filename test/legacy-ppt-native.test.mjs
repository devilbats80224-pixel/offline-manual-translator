import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import CFB from '../src/vendor/cfb-legacy-office/index.mjs';
import {createNativePptSource} from '../src/legacy-ppt-native.mjs';
import {openLegacyLayout} from '../src/legacy-office-layout.mjs';
import {createNativePptFixtures} from './fixtures/legacy-office/native-ppt-fixtures.mjs';
const source=await readFile(new URL('./fixtures/legacy-office/basic.ppt',import.meta.url)),H=x=>createHash('sha256').update(x).digest('hex'),edition=H(source);
const wanted=[
 {id:256,ref:4,notes:['These are the notes for page 1'],texts:[{index:0,role:6,source:'This is a test title',editable:true,geometry:{shapeId:2050,left:432,top:1342,right:5328,bottom:2268}},{index:1,role:5,source:'This is a test subtitle\rThis is on page 1',editable:true,geometry:{shapeId:2051,left:864,top:2448,right:4896,bottom:3552}}]},
 {id:257,ref:6,notes:['These are the notes on page two, again lacking formatting'],texts:[{index:0,role:0,source:'This is the title on page 2',editable:true,geometry:{shapeId:5122,left:288,top:173,right:5472,bottom:893}},{index:1,role:1,source:'This is page two\rIt has several blocks of text\rNone of them have formatting',editable:false,geometry:{shapeId:5123,left:288,top:1008,right:5472,bottom:3859}}]}
];
const edits=[{slideId:256,index:0,source:wanted[0].texts[0].source,target:'測試標題'},{slideId:257,index:0,source:wanted[1].texts[0].source,target:'第二頁標題'}];
test('actual original PPT current persist graph has two slides, exact true shape owners, notes and dependent style hold',()=>{
 assert.equal(edition,'e8fd4c38ad72ce3735acbca0b60dd5870fb60f819c169e3947d166f4f1bcc79d');const p=createNativePptSource(source);assert.equal(p.width,5760);assert.equal(p.height,4320);assert.deepEqual(p.slides,wanted);
});
test('actual native PPT append preserves historical stream, unrelated exact OLE streams and current logical target owners',()=>{
 const native=createNativePptSource(source),output=native.serialize(edits);assert.deepEqual([...output.slice(0,8)],[208,207,17,224,161,177,26,225]);
 const result=createNativePptSource(output);const expected=structuredClone(wanted);for(let i=0;i<2;i++)expected[i].texts[0].source=edits[i].target;assert.deepEqual(result.slides,expected);
 const a=CFB.read(source,{type:'array'}),b=CFB.read(output,{type:'array'}),paths=q=>q.FullPaths.filter((x,i)=>q.FileIndex[i].type===2).sort();assert.deepEqual(paths(a),paths(b));
 for(const p of paths(a)){const old=as(CFB.find(a,p).content),now=as(CFB.find(b,p).content);if(p.endsWith('/PowerPoint Document'))assert.deepEqual(now.slice(0,old.length),old);else if(p.endsWith('/Current User')){assert.deepEqual(now.slice(0,16),old.slice(0,16));assert.deepEqual(now.slice(20),old.slice(20));}else assert.deepEqual(now,old);}
 assert.equal(H(source),edition);assert.equal(H(output),H(native.serialize(edits)));
 for(const bad of [{slideId:258,index:0,source:edits[0].source,target:'假'},{slideId:256,index:1,source:edits[0].source,target:'假'},{slideId:257,index:1,source:wanted[1].texts[1].source,target:'樣式未知'}])assert.throws(()=>native.serialize([bad]));
 const active=structuredClone(a),d=CFB.find(active,'PowerPoint Document');d.content=as(d.content);new DataView(d.content.buffer).setUint32(9485+8+4,1,true);assert.throws(()=>createNativePptSource(CFB.write(active,{type:'array'})),'actual active macro metadata cannot be exported');
});
function as(x){return new Uint8Array(x);}
test('direct native legacy PPT source preview uses actual logical rectangles, current target above and independent unsupported hold',async()=>{
 const d=await openLegacyLayout(source,'ppt',{sourceDigest:Promise.resolve(edition),readEngine(){assert.fail('PPT must not invoke the known defective 7-slide normalizer');},openModern(){assert.fail('PPT must not use modern conversion');}});
 d.fileDigest=edition;assert.equal(d.outputExtension,'ppt');assert.equal(d.sections.length,2);assert.deepEqual(d.sections.map(s=>s.units.length),[3,3]);
 class N{constructor(tag){this.tag=tag;this.children=[];this.style={};this.ownerDocument=dom;this.value='';}append(...x){this.children.push(...x);}prepend(...x){this.children.unshift(...x);}replaceChildren(){this.children=[];}set textContent(v){this.value=v;this.children=[];}get textContent(){return this.value+this.children.map(x=>x.textContent).join('');}}
 const dom={createElement:t=>new N(t)};const before=new N('before'),after=new N('after'),find=(n,cls)=>[...(n.className===cls?[n]:[]),...n.children.flatMap(x=>find(x,cls))];
 assert.equal(d.sections[0].units[0].put(edits[0].target),true);assert.equal(d.sections[1].units[0].put(edits[1].target),true);
 const q=d.renderOfficeComparison({before,after,current:()=>true});assert.equal(q.translatedVisible,2);assert.equal(find(before,'office-preview-slide').length,2);assert.equal(find(after,'office-preview-slide').length,2);assert.equal(find(before,'office-preview-slide-shape').length,4);
 assert.ok(before.textContent.includes(wanted[0].texts[0].source));assert.ok(after.textContent.includes(edits[0].target));assert.ok(after.textContent.includes(wanted[1].notes[0]));
 assert.equal(find(after,'office-preview-slide-shape')[0].style.left,'7.5%');assert.equal(d.sameFormatExportAvailable,true);const out=await d.export();assert.equal(out.blob.type,'application/vnd.ms-powerpoint');assert.equal(createNativePptSource(as(await out.blob.arrayBuffer())).slides[1].texts[0].source,edits[1].target);
 assert.equal(d.sections[1].units[1].put('完整譯文待原位'),false);assert.equal(d.sameFormatExportAvailable,false);await assert.rejects(d.export());d.sections[1].units[1].put(null);assert.equal(d.sameFormatExportAvailable,true);
 assert.equal(d.sections[0].units[2].put('備忘稿待核對'),false);assert.equal(d.sameFormatExportAvailable,false);d.sections[0].units[2].put(null);d.fileDigest='0'.repeat(64);assert.equal(d.sameFormatExportAvailable,false);await assert.rejects(d.export());
});

test('genuine newly authored native PPT browser fixtures have known supported owners and separate styled/notes hold',async()=>{
 const fixtures=createNativePptFixtures(source);
 for(const [kind,f] of Object.entries(fixtures)){const digest=H(f.bytes),doc=await openLegacyLayout(f.bytes,'ppt',{sourceDigest:Promise.resolve(digest),openModern(){assert.fail('native PPT must not normalize');}});doc.fileDigest=digest;
  const original=createNativePptSource(f.bytes);assert.deepEqual(original.slides.map(s=>s.id),[256,257]);assert.deepEqual(original.slides.map(s=>s.notes[0]),f.notes);
  for(const section of doc.sections)for(const unit of section.units){assert.ok(['Wafer','Chamber'].includes(unit.text));unit.put(unit.text==='Wafer'?'晶圓':'腔室');}
  if(kind==='plain'){assert.equal(doc.sameFormatExportAvailable,true);const saved=await doc.export(),out=createNativePptSource(as(await saved.blob.arrayBuffer()));assert.deepEqual(out.slides.map(s=>s.texts[0].source),['晶圓','腔室']);assert.deepEqual(out.slides.map(s=>s.notes[0]),f.notes);}
  else{assert.equal(doc.sameFormatExportAvailable,false);assert.equal(doc.sections.flatMap(s=>s.units).filter(u=>u.officePlacement==='held-style-or-protected').length,2);await assert.rejects(doc.export());}
 }
});

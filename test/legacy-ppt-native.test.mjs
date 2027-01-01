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
 {id:257,ref:6,notes:['These are the notes on page two, again lacking formatting'],texts:[{index:0,role:0,source:'This is the title on page 2',editable:true,geometry:{shapeId:5122,left:288,top:173,right:5472,bottom:893}},{index:1,role:1,source:'This is page two\rIt has several blocks of text\rNone of them have formatting',editable:true,geometry:{shapeId:5123,left:288,top:1008,right:5472,bottom:3859}}]}
];
const edits=[{slideId:256,index:0,source:wanted[0].texts[0].source,target:'測試標題'},{slideId:257,index:0,source:wanted[1].texts[0].source,target:'第二頁標題'}];
test('actual original PPT current persist graph has two slides, exact true shape owners, notes and spelling-only source',()=>{
 assert.equal(edition,'e8fd4c38ad72ce3735acbca0b60dd5870fb60f819c169e3947d166f4f1bcc79d');const p=createNativePptSource(source);assert.equal(p.width,5760);assert.equal(p.height,4320);assert.deepEqual(p.slides,wanted);
});
test('actual native PPT append preserves historical stream, unrelated exact OLE streams and current logical target owners',()=>{
 const native=createNativePptSource(source),output=native.serialize(edits);assert.deepEqual([...output.slice(0,8)],[208,207,17,224,161,177,26,225]);
 const result=createNativePptSource(output);const expected=structuredClone(wanted);for(let i=0;i<2;i++)expected[i].texts[0].source=edits[i].target;assert.deepEqual(result.slides,expected);
 const a=CFB.read(source,{type:'array'}),b=CFB.read(output,{type:'array'}),paths=q=>q.FullPaths.filter((x,i)=>q.FileIndex[i].type===2).sort();assert.deepEqual(paths(a),paths(b));
 for(const p of paths(a)){const old=as(CFB.find(a,p).content),now=as(CFB.find(b,p).content);if(p.endsWith('/PowerPoint Document'))assert.deepEqual(now.slice(0,old.length),old);else if(p.endsWith('/Current User')){assert.deepEqual(now.slice(0,16),old.slice(0,16));assert.deepEqual(now.slice(20),old.slice(20));}else assert.deepEqual(now,old);}
 assert.equal(H(source),edition);assert.equal(H(output),H(native.serialize(edits)));
 for(const bad of [{slideId:258,index:0,source:edits[0].source,target:'假'},{slideId:256,index:1,source:edits[0].source,target:'假'},{slideId:257,index:1,source:'foreign',target:'樣式未知'}])assert.throws(()=>native.serialize([bad]));
 const active=structuredClone(a),d=CFB.find(active,'PowerPoint Document');d.content=as(d.content);new DataView(d.content.buffer).setUint32(9485+8+4,1,true);assert.throws(()=>createNativePptSource(CFB.write(active,{type:'array'})),'actual active macro metadata cannot be exported');
});
function as(x){return new Uint8Array(x);}
test('direct native legacy PPT source preview uses actual logical rectangles, current target and original verified spelling-only owners',async()=>{
 const d=await openLegacyLayout(source,'ppt',{sourceDigest:Promise.resolve(edition),readEngine(){assert.fail('PPT must not invoke the known defective 7-slide normalizer');},openModern(){assert.fail('PPT must not use modern conversion');}});
 d.fileDigest=edition;assert.equal(d.outputExtension,'ppt');assert.equal(d.sections.length,2);assert.deepEqual(d.sections.map(s=>s.units.length),[3,3]);
 class N{constructor(tag){this.tag=tag;this.children=[];this.style={};this.ownerDocument=dom;this.value='';}append(...x){this.children.push(...x);}prepend(...x){this.children.unshift(...x);}replaceChildren(){this.children=[];}set textContent(v){this.value=v;this.children=[];}get textContent(){return this.value+this.children.map(x=>x.textContent).join('');}}
 const dom={createElement:t=>new N(t)};const before=new N('before'),after=new N('after'),find=(n,cls)=>[...(n.className===cls?[n]:[]),...n.children.flatMap(x=>find(x,cls))];
 assert.equal(d.sections[0].units[0].put(edits[0].target),true);assert.equal(d.sections[1].units[0].put(edits[1].target),true);
 const q=d.renderOfficeComparison({before,after,current:()=>true});assert.equal(q.translatedVisible,2);assert.equal(find(before,'office-preview-slide').length,2);assert.equal(find(after,'office-preview-slide').length,2);assert.equal(find(before,'office-preview-slide-shape').length,4);
 assert.ok(before.textContent.includes(wanted[0].texts[0].source));assert.ok(after.textContent.includes(edits[0].target));assert.ok(after.textContent.includes(wanted[1].notes[0]));
 assert.equal(find(after,'office-preview-slide-shape')[0].style.left,'7.5%');assert.equal(d.sameFormatExportAvailable,true);const out=await d.export();assert.equal(out.blob.type,'application/vnd.ms-powerpoint');assert.equal(createNativePptSource(as(await out.blob.arrayBuffer())).slides[1].texts[0].source,edits[1].target);
 assert.equal(d.sections[1].units[1].put('第二頁內容\r保留段落'),true);assert.equal(d.sameFormatExportAvailable,true);
 assert.equal(d.sections[0].units[2].put('講者備忘稿'),true);assert.equal(d.sameFormatExportAvailable,true);const edited=createNativePptSource(as(await (await d.export()).blob.arrayBuffer()));assert.equal(edited.slides[1].texts[1].source,'第二頁內容\r保留段落');assert.equal(edited.slides[0].notes[0],'講者備忘稿');d.fileDigest='0'.repeat(64);assert.equal(d.sameFormatExportAvailable,false);await assert.rejects(d.export());
});

test('genuine newly authored native PPT browser fixtures have known supported owners and separate styled/notes hold',async()=>{
 const fixtures=createNativePptFixtures(source);
 for(const [kind,f] of Object.entries(fixtures)){const digest=H(f.bytes),doc=await openLegacyLayout(f.bytes,'ppt',{sourceDigest:Promise.resolve(digest),openModern(){assert.fail('native PPT must not normalize');}});doc.fileDigest=digest;
  const original=createNativePptSource(f.bytes);assert.deepEqual(original.slides.map(s=>s.id),[256,257]);assert.deepEqual(original.slides.map(s=>s.notes[0]),f.notes);
  for(const section of doc.sections)for(const unit of section.units){assert.ok(['Wafer','Chamber'].includes(unit.text));unit.put(unit.text==='Wafer'?'晶圓':'腔室');}
  if(kind!=='held'){assert.equal(doc.sameFormatExportAvailable,true);const saved=await doc.export(),out=createNativePptSource(as(await saved.blob.arrayBuffer()));assert.deepEqual(out.slides.map(s=>s.texts[0].source),['晶圓','腔室']);const expected=f.notes.slice();if(kind==='uniform')expected[0]='腔室';assert.deepEqual(out.slides.map(s=>s.notes[0]),expected);if(kind==='uniform')assert.deepEqual(out.shapeStyle(256,0),{fontWeight:'bold'});}
  else{assert.equal(doc.sameFormatExportAvailable,false);assert.equal(doc.sections.flatMap(s=>s.units).filter(u=>u.officePlacement==='held-style-or-protected').length,2);await assert.rejects(doc.export());}
 }
});

// Independent binary record reader for acceptance, not the production
// serializer/parser. Follow only current UserEdit/PersistDirectory chain.
function inspectCurrent(bytes){
 const c=CFB.read(bytes,{type:'array'}),doc=Buffer.from(CFB.find(c,'PowerPoint Document').content),user=Buffer.from(CFB.find(c,'Current User').content),map=new Map();
 const rec=o=>({o,kind:doc.readUInt16LE(o+2),flags:doc.readUInt16LE(o),body:o+8,end:o+8+doc.readUInt32LE(o+4)}),kids=r=>{const x=[];for(let p=r.body;p<r.end;){const v=rec(p);assert.ok(v.end<=r.end);x.push(v);p=v.end;}return x;};let rootId;
 for(let p=user.readUInt32LE(16);p;){const e=rec(p),dir=rec(doc.readUInt32LE(e.body+12));rootId??=doc.readUInt32LE(e.body+16);for(let j=dir.body;j<dir.end;){const f=doc.readUInt32LE(j);j+=4;for(let i=0;i<f>>>20;i++,j+=4)if(!map.has((f&0xfffff)+i))map.set((f&0xfffff)+i,doc.readUInt32LE(j));}p=doc.readUInt32LE(e.body+8);}
 const root=rec(map.get(rootId)),current=kids(root),list=current.find(r=>r.kind===0xff0&&r.flags===15),notes=current.find(r=>r.kind===0xff0&&r.flags===47);
 let slide;const shapes=[];for(const r of kids(list)){if(r.kind===1011){slide=doc.readUInt32LE(r.body+12);continue;}if(r.kind===3999){shapes.push({id:slide,records:[]});continue;}shapes.at(-1).records.push(r);}
 const notesRows=kids(notes).map(r=>{const id=doc.readUInt32LE(r.body+12),ref=doc.readUInt32LE(r.body),n=rec(map.get(ref)),leaves=[];const visit=x=>{if((x.flags&15)===15)kids(x).forEach(visit);else leaves.push(x);};visit(n);return {id,ref,records:leaves};});
 return {doc,user,shapes,notesRows,bytes:r=>doc.subarray(r.body,r.end),recordMap:map};
}
test('exact native spelling-only source and actual uniform/mixed style record grammar, independent current readback',()=>{
 const old=inspectCurrent(source),n=createNativePptSource(source);
 for(const [r,expected] of [[old.shapes[3],76],[old.notesRows[0],31],[old.notesRows[1],58]]){const p=old.bytes(r.records.find(x=>x.kind===0xfaa));let sum=0;for(let i=0;i<p.length;){sum+=p.readUInt32LE(i);const mask=p.readUInt32LE(i+4);assert.ok(mask===0||mask===1);if(mask===1)assert.equal(p.readUInt16LE(i+8),0);i+=mask?10:8;}assert.equal(sum,expected);}
 const changes=[{slideId:257,index:1,source:n.slides[1].texts[1].source,target:'這是第二頁\r包含多段文字'},{slideId:256,note:true,index:0,source:n.slides[0].notes[0],target:'這是第一頁的講者備忘稿'},{slideId:257,note:true,index:0,source:n.slides[1].notes[0],target:'這是第二頁的講者備忘稿'}];
 const out=n.serialize(changes),q=inspectCurrent(out);assert.deepEqual(q.doc.subarray(0,old.doc.length),old.doc);assert.deepEqual(q.shapes.map(r=>r.id),[256,256,257,257]);assert.deepEqual(q.notesRows.map(r=>[r.id,r.ref]),old.notesRows.map(r=>[r.id,r.ref]));
 for(const [r,target] of [[q.shapes[3],changes[0].target],[q.notesRows[0],changes[1].target],[q.notesRows[1],changes[2].target]]){const text=r.records.find(x=>x.kind===4000),special=q.bytes(r.records.find(x=>x.kind===0xfaa));assert.equal(q.bytes(text).toString('utf16le'),target);assert.equal(special.length,10);assert.equal(special.readUInt32LE(0),target.length+1);assert.equal(special.readUInt32LE(4),1);assert.equal(special.readUInt16LE(8),0);}
 for(let i=0;i<2;i++){const foreign=(p,rows)=>rows.records.filter(r=>![4000,4008,0xfaa].includes(r.kind)).map(r=>[r.kind,Buffer.from(p.bytes(r))]);assert.deepEqual(foreign(q,q.notesRows[i]),foreign(old,old.notesRows[i]));}
 // Language metadata is not a spelling cache. Same genuine run length,
 // actual source LANGID 0x0409, explicitly held rather than discarded.
 const c=CFB.read(source,{type:'array'}),w=CFB.find(c,'PowerPoint Document'),b=Buffer.from(w.content),record=old.shapes[3].records.find(x=>x.kind===0xfaa);b.writeUInt32LE(2,record.body+12);b.writeUInt16LE(0x409,record.body+16);w.content=b;w.size=b.length;
 const foreign=createNativePptSource(CFB.write(c,{type:'array'}));assert.equal(foreign.slides[1].texts[1].editable,false);assert.throws(()=>foreign.serialize([changes[0]]));
 const f=createNativePptFixtures(source),u=createNativePptSource(f.uniform.bytes),raw=inspectCurrent(f.uniform.bytes),style=raw.bytes(raw.shapes[0].records.find(r=>r.kind===0xfa1));assert.equal(style.length,20);assert.equal(style.readUInt32LE(0),6);assert.equal(style.readUInt32LE(10),6);assert.equal(style.readUInt32LE(14),1);assert.equal(style.readUInt16LE(18),1);
 const result=inspectCurrent(u.serialize([{slideId:256,index:0,source:'Wafer',target:'晶圓'},{slideId:256,note:true,index:0,source:'Chamber',target:'腔室'}])),updated=result.bytes(result.shapes[0].records.find(r=>r.kind===0xfa1));assert.equal(updated.readUInt32LE(0),3);assert.equal(updated.readUInt32LE(10),3);assert.deepEqual(updated.subarray(4,10),style.subarray(4,10));assert.deepEqual(updated.subarray(14),style.subarray(14));assert.equal(result.bytes(result.notesRows[0].records.find(r=>r.kind===4000)).toString('utf16le'),'腔室');
 const mixed=inspectCurrent(f.held.bytes);for(const row of [mixed.shapes[3],mixed.notesRows[0]]){const x=mixed.bytes(row.records.find(r=>r.kind===0xfa1));assert.equal(x.length,28);assert.equal(x.readUInt32LE(10),2);assert.equal(x.readUInt32LE(14),1);assert.equal(x.readUInt16LE(18),1);assert.equal(x.readUInt32LE(24),0);assert.equal(x.readUInt32LE(10)+x.readUInt32LE(20),x.readUInt32LE(0));}
});

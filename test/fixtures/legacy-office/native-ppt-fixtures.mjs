// Test-only native document authorship: genuine BIFF-era PPT containers,
// with content authored intentionally for approved known-term browser tests.
// The public source structure/shape/notes positions are retained, but this
// creates new synthetic documents, not translations of the original sample.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import CFB from '../../../src/vendor/cfb-legacy-office/index.mjs';
import {createNativePptSource} from '../../../src/legacy-ppt-native.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex');
const enc=(f,t,data)=>{const h=Buffer.alloc(8);h.writeUInt16LE(f);h.writeUInt16LE(t,2);h.writeUInt32LE(data.length,4);return Buffer.concat([h,data]);};
function nativeSource(original,kind){
 const held=kind==='held',uniform=kind==='uniform';
 const spelling=source=>{const d=Buffer.alloc(18),count=source.length+1;assert.ok(count>2);d.writeUInt32LE(2,0);d.writeUInt32LE(count-2,8);d.writeUInt32LE(1,12);return enc(0,0xfaa,d);};
 const style=(source,mixed)=>{const n=source.length+1,b=Buffer.alloc(mixed?28:20);b.writeUInt32LE(n,0);b.writeUInt32LE(mixed?2:n,10);b.writeUInt32LE(1,14);b.writeUInt16LE(1,18);if(mixed)b.writeUInt32LE(n-2,20);return enc(0,0xfa1,b);};
 const c=CFB.read(original,{type:'array'}),de=CFB.find(c,'PowerPoint Document'),ue=CFB.find(c,'Current User'),doc=Buffer.from(de.content),user=Buffer.from(ue.content);
 const record=o=>{const f=doc.readUInt16LE(o),t=doc.readUInt16LE(o+2),n=doc.readUInt32LE(o+4);return {o,f,t,n,b:o+8,e:o+8+n};},children=r=>{const a=[];for(let p=r.b;p<r.e;){let x=record(p);assert.ok(x.e<=r.e);a.push(x);p=x.e;}return a;},raw=r=>doc.subarray(r.o,r.e);
 const active=user.readUInt32LE(16),map=new Map();let latest=null,rootId=null;
 for(let o=active;o;){const e=record(o),dp=record(doc.readUInt32LE(e.b+12));assert.equal(e.t,0xff5);assert.equal(dp.t,0x1772);if(!latest){latest=e;rootId=doc.readUInt32LE(e.b+16);}for(let p=dp.b;p<dp.e;){const x=doc.readUInt32LE(p);p+=4;for(let k=0;k<x>>>20;k++,p+=4){const id=(x&0xfffff)+k;if(!map.has(id))map.set(id,doc.readUInt32LE(p));}}o=doc.readUInt32LE(e.b+8);}
 const root=record(map.get(rootId)),rc=children(root),list=rc.find(r=>r.t===0xff0&&r.f>>>4===0),noteList=rc.find(r=>r.t===0xff0&&r.f>>>4===2);assert.ok(list&&noteList);
 const authored=[['Wafer','這是測試副標題\r這是第 1 頁內容'],['Chamber',held?'Wafer':'這是第二頁\r包含多段文字\r這些文字沒有格式']];
 const notes=held||uniform?['Chamber','這是第二頁的講者備忘稿，同樣沒有格式']:['這是第 1 頁的講者備忘稿','這是第二頁的講者備忘稿，同樣沒有格式'];
 let page=-1,i=-1,out=[];for(const r of children(list)){if(r.t===1011){page++;i=-1;out.push(raw(r));}else if(r.t===3999){i++;out.push(raw(r));}else if([4000,4008].includes(r.t)){out.push(enc(0,4000,Buffer.from(authored[page][i],'utf16le')));if(uniform&&page===0&&i===0)out.push(style(authored[page][i],false));if(uniform&&page===1&&i===0)out.push(spelling(authored[page][i]));}else if(r.t===4010&&page===1&&i===1){if(held){ // Actual mixed 0xFA1 runs: first two characters bold, remainder inherited.
  out.push(style(authored[page][i],true));}
 }else assert.fail('unexpected source fixture record '+r.t);}
 const newRoot=enc(root.f,root.t,Buffer.concat(rc.map(r=>r.o===list.o?enc(r.f,r.t,Buffer.concat(out)):raw(r))));
 const objects=[{id:rootId,data:newRoot}];
 for(const [idx,r] of children(noteList).entries()){
  const id=doc.readUInt32LE(r.b),n=record(map.get(id));let replaced=0;
  function build(x){if([4000,4008].includes(x.t)){replaced++;return enc(0,4000,Buffer.from(notes[idx],'utf16le'));}if(x.t===0xfaa)return held&&idx===0?style(notes[idx],true):uniform&&idx===0?spelling(notes[idx]):Buffer.alloc(0);if((x.f&15)===15)return enc(x.f,x.t,Buffer.concat(children(x).map(build)));return raw(x);}
  const data=build(n);assert.equal(replaced,1);objects.push({id,data});
 }
 let cursor=doc.length;const offsets=objects.map(x=>{const o=cursor;cursor+=x.data.length;return {id:x.id,o};}),dirBody=Buffer.alloc(offsets.length*8);for(const [i,x] of offsets.entries()){dirBody.writeUInt32LE((1<<20)|x.id,i*8);dirBody.writeUInt32LE(x.o,i*8+4);}
 const dir=enc(0,0x1772,dirBody),editOffset=cursor+dir.length,edit=Buffer.from(doc.subarray(latest.b,latest.e));edit.writeUInt32LE(active,8);edit.writeUInt32LE(cursor,12);
 de.content=Buffer.concat([doc,...objects.map(x=>x.data),dir,enc(latest.f,latest.t,edit)]);de.size=de.content.length;user.writeUInt32LE(editOffset,16);ue.content=user;ue.size=user.length;
 const bytes=Buffer.from(CFB.write(c,{type:'array'})),proof=createNativePptSource(bytes);assert.deepEqual(proof.slides.map(s=>s.id),[256,257]);assert.deepEqual(proof.slides.map(s=>s.texts.map(t=>t.source)),authored);assert.deepEqual(proof.slides.map(s=>s.notes[0]),notes);assert.equal(proof.slides[1].texts[1].editable,!held);assert.equal(proof.noteOwner(256,0).editable,!held);return {bytes,authored,notes};
}
export function createNativePptFixtures(original){
 assert.equal(hash(original),'e8fd4c38ad72ce3735acbca0b60dd5870fb60f819c169e3947d166f4f1bcc79d');
 return {plain:nativeSource(original,'plain'),held:nativeSource(original,'held'),uniform:nativeSource(original,'uniform')};
}

// Independent binary record reader for acceptance, not the production
// serializer/parser. Follow only current UserEdit/PersistDirectory chain.
export function inspectNativePptCurrent(bytes){
 const c=CFB.read(bytes,{type:'array'}),doc=Buffer.from(CFB.find(c,'PowerPoint Document').content),user=Buffer.from(CFB.find(c,'Current User').content),map=new Map();
 const rec=o=>({o,kind:doc.readUInt16LE(o+2),flags:doc.readUInt16LE(o),body:o+8,end:o+8+doc.readUInt32LE(o+4)}),kids=r=>{const x=[];for(let p=r.body;p<r.end;){const v=rec(p);assert.ok(v.end<=r.end);x.push(v);p=v.end;}return x;};let rootId;
 for(let p=user.readUInt32LE(16);p;){const e=rec(p),dir=rec(doc.readUInt32LE(e.body+12));rootId??=doc.readUInt32LE(e.body+16);for(let j=dir.body;j<dir.end;){const f=doc.readUInt32LE(j);j+=4;for(let i=0;i<f>>>20;i++,j+=4)if(!map.has((f&0xfffff)+i))map.set((f&0xfffff)+i,doc.readUInt32LE(j));}p=doc.readUInt32LE(e.body+8);}
 const root=rec(map.get(rootId)),current=kids(root),list=current.find(r=>r.kind===0xff0&&r.flags===15),notes=current.find(r=>r.kind===0xff0&&r.flags===47);
 let slide;const shapes=[];for(const r of kids(list)){if(r.kind===1011){slide=doc.readUInt32LE(r.body+12);continue;}if(r.kind===3999){shapes.push({id:slide,records:[]});continue;}shapes.at(-1).records.push(r);}
 const notesRows=kids(notes).map(r=>{const id=doc.readUInt32LE(r.body+12),ref=doc.readUInt32LE(r.body),n=rec(map.get(ref)),leaves=[];const visit=x=>{if((x.flags&15)===15)kids(x).forEach(visit);else leaves.push(x);};visit(n);return {id,ref,records:leaves};});
 return {doc,user,shapes,notesRows,bytes:r=>doc.subarray(r.body,r.end),recordMap:map};
}

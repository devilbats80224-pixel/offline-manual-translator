import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {unzipSync,strFromU8} from 'fflate';
import CFB from '../src/vendor/cfb-legacy-office/index.mjs';
import {createNativeDocSource,createLegacyDocPreviewBinding} from '../src/legacy-doc-native.mjs';
import {createNativeDocFixtures} from './fixtures/legacy-office/native-doc-fixtures.mjs';
import {bindLocalStructuredOfficeSource} from '../src/office-source-registry.mjs';
import {createOfficeSourceAdapter} from '../src/office-source.mjs';
import {nativeOriginalReadable} from '../src/native-original-readable.mjs';
import {openLegacyLayout} from '../src/legacy-office-layout.mjs';
import init,{convertLegacyToOoxml} from '../src/vendor/zrimo-legacy-office/index.mjs';
const source=await readFile(new URL('./fixtures/legacy-office/word97-simple-table.doc',import.meta.url)),H=b=>createHash('sha256').update(b).digest('hex'),edition=H(source);
const engine=async()=>new Uint8Array(await readFile(new URL('../assets/vendor/zrimo-legacy-office/index_bg.wasm',import.meta.url)));
await init({module_or_path:await engine()});
const decode=b=>CFB.read(b,{type:'array'}),xml=b=>strFromU8(unzipSync(convertLegacyToOoxml(b,'doc'))['word/document.xml']);
test('genuine Word97 current native text, exact table properties and independent decoder reopen',()=>{
 assert.equal(edition,'67d7fe8e0555c16516354498a5935f24eeef90beb5efbf526f93a1d6c734da43');
 const n=createNativeDocSource(source);assert.equal(n.owners.length,8);assert.equal(n.owners.filter(o=>o.role==='cell').length,6);
 const o=n.owners[7],target='這段文字位於表格下方。',out=n.serialize([{index:o.index,source:o.text,target}]);
 assert.equal(createNativeDocSource(out).owners[7].text,target);assert.deepEqual(createNativeDocSource(out).owners.slice(0,7),n.owners.slice(0,7));
 const a=decode(source),b=decode(out),w=Buffer.from(CFB.find(a,'WordDocument').content),r=Buffer.from(CFB.find(b,'WordDocument').content),t=Buffer.from(CFB.find(a,'1Table').content);
 assert.deepEqual(r.subarray(1024,1264),w.subarray(1024,1264),'historical source characters unchanged');
 for(const idx of [12,13]){const f=w.readUInt32LE(154+idx*8),p=t.readUInt32LE(f+8)*512,runs=w[p+511],after=(runs+1)*4;assert.deepEqual(r.subarray(p+after,p+512),w.subarray(p+after,p+512),'native formatting properties and table styles unchanged');}
 const paths=q=>q.FullPaths.filter((p,i)=>q.FileIndex[i].type===2).sort();assert.deepEqual(paths(b),paths(a));for(const p of paths(a).filter(x=>!x.endsWith('/WordDocument')&&!x.endsWith('/1Table')))assert.deepEqual([...CFB.find(b,p).content],[...CFB.find(a,p).content]);
 const x=xml(out);assert.ok(x.includes(target));assert.ok(!x.includes(o.text));assert.equal((x.match(/<w:tr>/gu)??[]).length,2);assert.equal((x.match(/<w:tc>/gu)??[]).length,6);for(const c of n.owners.filter(o=>o.role==='cell'))assert.ok(x.includes(c.text));
 assert.deepEqual(n.serialize([]),new Uint8Array(source));for(const e of [{index:99,source:o.text,target},{index:7,source:'foreign',target},{index:7,source:o.text,target:'惡\x07意'}])assert.throws(()=>n.serialize([e]));
 assert.throws(()=>n.serialize([{index:7,source:o.text,target},{index:7,source:o.text,target}]));assert.equal(H(source),edition);
});
const fixtures=createNativeDocFixtures(source);
test('true authored native mixed bold source is readable but exact unsupported edit held',()=>{
 const n=createNativeDocSource(fixtures.held),x=xml(fixtures.held);assert.match(x,/<w:t>Wa<\/w:t>[\s\S]*?<w:b\/>[\s\S]*?<w:t>fer<\/w:t>/u);assert.equal(n.owners[0].editable,false);assert.throws(()=>n.serialize([{index:0,source:'Wafer',target:'晶圓'}]));assert.equal(n.owners[7].text,'Chamber');
 const a=decode(fixtures.plain),entry=CFB.find(a,'WordDocument'),w=Buffer.from(entry.content);w.writeUInt32LE(1,64+5*4);entry.content=w;entry.size=w.length;assert.throws(()=>createNativeDocSource(CFB.write(a,{type:'array'})),'unproven additional subdocument');
});
test('current private native source owners and target save without normalized model serialization',async()=>{
 const n=createNativeDocSource(fixtures.plain),digest=H(fixtures.plain),make=()=>{const rows=n.owners.filter(o=>/[A-Za-z]/u.test(o.text)).map(o=>({unit:{},o})),doc={sections:[{label:'document',units:rows.map(r=>r.unit)}],fileDigest:digest,export(){assert.fail('normalized export must not run');}};bindLocalStructuredOfficeSource(doc,rows.map(({o,unit})=>({unit,source:o.text,identity:o.index,native:true,current:()=>true,write:()=>true})),'docx');return {doc,rows};};
 const bind=(doc,rows,wrong=false)=>{const b=createLegacyDocPreviewBinding(fixtures.plain,digest);for(const o of n.owners)b.paragraph('word/document.xml',wrong&&o.index===0?'cell':o.role,o.text,rows.find(r=>r.o===o)?.unit??rows.find(r=>r.o.index===o.index)?.unit);b.finalize(doc);return b;};
 const {doc,rows}=make(),binding=bind(doc,rows);assert.ok(binding.isFinalized(doc));rows[0].unit.put('晶圓');rows[1].unit.put('腔室');assert.equal(doc.sameFormatExportAvailable,true);const result=await doc.export();assert.equal(result.blob.type,'application/msword');const out=createNativeDocSource(new Uint8Array(await result.blob.arrayBuffer()));assert.equal(out.owners[0].text,'晶圓');assert.equal(out.owners[7].text,'腔室');doc.fileDigest='f'.repeat(64);await assert.rejects(doc.export());doc.fileDigest=digest;doc.sections[0].units=[];await assert.rejects(doc.export());
 const foreign=make();assert.equal(bind(foreign.doc,foreign.rows,true).isFinalized(foreign.doc),false);
});
test('Chinese native DOC reopen installs exact final exporter before original-readable proof',async()=>{
 const p=createNativeDocSource(fixtures.plain),output=p.serialize([{index:0,source:'Wafer',target:'晶圓'},{index:7,source:'Chamber',target:'腔室'}]),digest=H(output),n=createNativeDocSource(output);
 const old=globalThis.XMLSerializer;globalThis.XMLSerializer=class{serializeToString(n){return JSON.stringify([n.localName,n.value,n.children.map(c=>this.serializeToString(c))]);}};
 class E{constructor(localName,value='',children=[]){this.localName=localName;this.value=value;this.children=children;for(const c of children)c.parentElement=this;}get textContent(){return this.value+this.children.map(c=>c.textContent).join('');}contains(n){return n===this||this.children.some(c=>c.contains(n));}cloneNode(){return new E(this.localName,this.value,this.children.map(c=>c.cloneNode()));}getAttributeNS(){return null;}getElementsByTagNameNS(){return [];}}
 try{
 const fixed=await openLegacyLayout(output,'doc',{sourceDigest:Promise.resolve(digest),readEngine:engine,openModern(modern,type,_xls,writer){assert.equal(type,'docx');assert.ok(strFromU8(unzipSync(modern)['word/document.xml']).includes('晶圓'));const adapter=createOfficeSourceAdapter('docx'),ps=n.owners.map(o=>new E('p','',[new E('t',o.text)])),root=new E('document','',ps),document={documentElement:root};root.ownerDocument=document;ps.forEach(p=>{p.ownerDocument=document;p.children[0].ownerDocument=document;});for(const [i,p] of ps.entries()){assert.equal(adapter.register('word/document.xml',p,p.children,{replaceable:true}),null);writer.paragraph('word/document.xml',n.owners[i].role,n.owners[i].text,null);}return adapter.bind({sections:[{label:'Word 原文',units:[]}],fileDigest:digest,renderOfficeComparison(){},async export(){assert.fail('normalized export');}},d=>writer.finalize(d));}});
 assert.equal(nativeOriginalReadable(fixed),true);assert.equal(fixed.sameFormatExportAvailable,true);assert.deepEqual(new Uint8Array(await (await fixed.export()).blob.arrayBuffer()),output);
 const exporter=fixed.export;fixed.export=()=>{};assert.equal(nativeOriginalReadable(fixed),false);fixed.export=exporter; // getter rejects before proof evaluation; exporter rebind is not an allowed public action
 }finally{globalThis.XMLSerializer=old;}
});

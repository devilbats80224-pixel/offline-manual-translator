import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {unzipSync,strFromU8} from 'fflate';
import CFB from '../src/vendor/cfb-legacy-office/index.mjs';
import pin from '../src/legacy-xls-cfb-pins.json' with {type:'json'};
import {createNativeXlsSource,createLegacyXlsPreviewBinding} from '../src/legacy-xls-native.mjs';
import {bindLocalStructuredOfficeSource} from '../src/office-source-registry.mjs';
import {createOfficeSourceAdapter} from '../src/office-source.mjs';
import {nativeOriginalReadable} from '../src/native-original-readable.mjs';
import {openLegacyLayout} from '../src/legacy-office-layout.mjs';
import init,{convertLegacyToOoxml} from '../src/vendor/zrimo-legacy-office/index.mjs';
const root=new URL('../',import.meta.url),H=b=>createHash('sha256').update(b).digest('hex'),source=await readFile(new URL('test/fixtures/legacy-office/simple.xls',root)),edition=H(source),target='測試儲存格原位翻譯';
await init({module_or_path:await readFile(new URL('assets/vendor/zrimo-legacy-office/index_bg.wasm',root))});
const stream=b=>CFB.read(b,{type:'array'}),rec=b=>{b=new Uint8Array(b);const v=new DataView(b.buffer,b.byteOffset,b.byteLength),out=[];for(let p=0;p+4<=b.length;){const id=v.getUint16(p,true),n=v.getUint16(p+2,true);if(!id&&!n)break;out.push({id,bytes:b.slice(p+4,p+4+n)});p+=4+n;}return out;};
test('actual pinned CFB legacy writer and license exact source custody',async()=>{
 for(const [path,p] of Object.entries(pin.files)){const b=await readFile(new URL(path,root));assert.equal(b.length,p.bytes);assert.equal(H(b),p.sha256);}
});
test('actual XLS BIFF8 reopens natively with current Chinese, exact original other streams and foreign records',()=>{
 const orig=createNativeXlsSource(source);assert.deepEqual(orig.sheets,['Sheet1','Sheet2','Sheet3']);assert.deepEqual(orig.cells,[{sheet:'Sheet1',ref:'A1',xf:15,text:'replaceMe'}]);const out=orig.serialize([{sheet:'Sheet1',ref:'A1',source:'replaceMe',target}]);
 assert.deepEqual([...out.slice(0,8)],[208,207,17,224,161,177,26,225]);assert.notDeepEqual(out,source);
 const after=createNativeXlsSource(out);assert.deepEqual(after.cells,[{sheet:'Sheet1',ref:'A1',xf:15,text:target}]);assert.deepEqual(after.sheets,orig.sheets);
 const a=stream(source),b=stream(out),paths=q=>q.FullPaths.filter((p,i)=>q.FileIndex[i].type===2).sort();assert.deepEqual(paths(b),paths(a));for(const p of paths(a).filter(x=>!x.endsWith('/Workbook')))assert.deepEqual([...CFB.find(a,p).content],[...CFB.find(b,p).content]);
 const foreign=q=>rec(CFB.find(q,'Workbook').content).filter(r=>![0x85,0xfc,0xff,0x20b,0xfd,0x3c].includes(r.id)).map(r=>[r.id,[...r.bytes]]);assert.deepEqual(foreign(b),foreign(a));
 const z=unzipSync(convertLegacyToOoxml(out,'xls')),xml=strFromU8(z['xl/worksheets/sheet1.xml']);assert.ok(xml.includes(target));assert.ok(!xml.includes('replaceMe'));assert.match(xml,/<c r="A1" t="inlineStr" s="15">/u);assert.ok(z['xl/worksheets/sheet2.xml']&&z['xl/worksheets/sheet3.xml']);
 assert.equal(H(source),edition);assert.deepEqual(orig.serialize([{sheet:'Sheet1',ref:'A1',source:'replaceMe',target}]),out);
 for(const e of [{sheet:'Foreign',ref:'A1',source:'replaceMe',target},{sheet:'Sheet1',ref:'A2',source:'replaceMe',target},{sheet:'Sheet1',ref:'A1',source:'wrong',target}])assert.throws(()=>orig.serialize([e]),/尚未驗證/u);
});
test('genuine BIFF8 continuation, no artificial one-record target cap',()=>{
 const target='繁'.repeat(8001),original=createNativeXlsSource(source),out=original.serialize([{sheet:'Sheet1',ref:'A1',source:'replaceMe',target}]);assert.equal(createNativeXlsSource(out).cells[0].text,target);
 assert.ok(rec(CFB.find(stream(out),'Workbook').content).some(r=>r.id===0x3c));assert.throws(()=>original.serialize([{sheet:'Sheet1',ref:'A1',source:'replaceMe',target:'繁'.repeat(32768)}]),/尚未驗證/u);
});
test('actual source-bound current preview registry exports native without OOXML serialization; stale/foreign/unsupported denied',async()=>{
 // Synthetic DOM shape adapter for the source-only test. The actual packaged
 // browser regression exercises the live office() worksheet XML parser.
 const node=(attrs,attributes=[])=>({getAttribute:k=>attrs[k]??null,attributes}),sheet=(name,id)=>node({name},[{localName:'id',namespaceURI:'urn:example/relationships',value:id}]);
 const sheets=['Sheet1','Sheet2','Sheet3'].map((n,i)=>sheet(n,'rId'+(i+1))),rels=sheets.map((_,i)=>node({Id:'rId'+(i+1),Target:'worksheets/sheet'+(i+1)+'.xml',Type:'urn:relationships/worksheet'}));
 const ar=Object.fromEntries(['xl/workbook.xml','xl/_rels/workbook.xml.rels',...sheets.map((_,i)=>'xl/worksheets/sheet'+(i+1)+'.xml')].map(p=>[p,p]));
 const parse=p=>({getElementsByTagNameNS:(_ns,n)=>p==='xl/workbook.xml'&&n==='sheet'?sheets:p==='xl/_rels/workbook.xml.rels'&&n==='Relationship'?rels:[]});
 const make=()=>{let current='replaceMe';const unit={},doc={sections:[{label:'A1',units:[unit]}],fileDigest:edition,export(){assert.fail('OOXML serialization must not run');}};bindLocalStructuredOfficeSource(doc,[{unit,source:'replaceMe',identity:'A1',native:true,current:()=>true,write:v=>{current=v??'replaceMe';return true;}}],'xlsx');return {unit,doc,get:()=>current};};
 const p=createLegacyXlsPreviewBinding(source,edition),a=make();p.workbook(ar,parse);p.cell('xl/worksheets/sheet1.xml','A1',15,'replaceMe',a.unit);const bound=p.bind(a.doc);assert.ok(bound);a.unit.put(target);assert.equal(a.get(),target);
 const result=bound.export();assert.equal(result.blob.type,'application/vnd.ms-excel');assert.equal(createNativeXlsSource(new Uint8Array(await result.blob.arrayBuffer())).cells[0].text,target);
 a.doc.fileDigest='f'.repeat(64);assert.throws(()=>bound.export());a.doc.fileDigest=edition;a.doc.sections[0].units=[{...a.unit}];assert.throws(()=>bound.export());
 for(const [ref,style,src] of [['A2',15,'replaceMe'],['A1',14,'replaceMe'],['A1',15,'foreign']]){const q=createLegacyXlsPreviewBinding(source,edition),d=make();q.workbook(ar,parse);q.cell('xl/worksheets/sheet1.xml',ref,style,src,d.unit);assert.equal(q.bind(d.doc),null);}
 const q=createLegacyXlsPreviewBinding(source,edition),d=make();q.workbook(ar,parse);q.cell('xl/worksheets/sheet1.xml','A1',15,'replaceMe',d.unit);q.unsupported();assert.equal(q.bind(d.doc),null);
});

test('actual native Chinese-only XLS reopen retains final writer identity before original-only source proof',async()=>{
 const output=createNativeXlsSource(source).serialize([{sheet:'Sheet1',ref:'A1',source:'replaceMe',target}]),digest=H(output);
 const oldSerializer=globalThis.XMLSerializer;globalThis.XMLSerializer=class{serializeToString(n){return JSON.stringify([n.localName,n.value,n.children.map(c=>this.serializeToString(c))]);}};
 const ownerFixture=()=>{class E{constructor(localName,value='',children=[]){this.localName=localName;this.value=value;this.children=children;for(const c of children)c.parentElement=this;}get textContent(){return this.value+this.children.map(c=>c.textContent).join('');}contains(n){return n===this||this.children.some(c=>c.contains(n));}cloneNode(){return new E(this.localName,this.value,this.children.map(c=>c.cloneNode()));}getAttributeNS(){return null;}getElementsByTagNameNS(){return [];}}
 const t=new E('t',target),cell=new E('c','',[t]),root=new E('worksheet','',[cell]),document={documentElement:root};for(const n of [root,cell,t])n.ownerDocument=document;
 const adapter=createOfficeSourceAdapter('xlsx');assert.equal(adapter.register('xl/worksheets/sheet1.xml',cell,[t],{replaceable:true}),null);
 const d={sections:[{label:'Excel 原文',units:[]}],fileDigest:digest,renderOfficeComparison(){},async export(){throw Error('modern serialization prohibited');}};
 return {adapter,t,d};};
 const node=(attrs,attributes=[])=>({getAttribute:k=>attrs[k]??null,attributes}),sheets=['Sheet1','Sheet2','Sheet3'].map((name,i)=>node({name},[{localName:'id',namespaceURI:'urn:example/relationships',value:'rId'+(i+1)}])),rels=sheets.map((_,i)=>node({Id:'rId'+(i+1),Target:'worksheets/sheet'+(i+1)+'.xml',Type:'urn:relationships/worksheet'}));
 const ar=Object.fromEntries(['xl/workbook.xml','xl/_rels/workbook.xml.rels',...sheets.map((_,i)=>'xl/worksheets/sheet'+(i+1)+'.xml')].map(p=>[p,p])),parse=p=>({getElementsByTagNameNS:(_ns,n)=>p==='xl/workbook.xml'&&n==='sheet'?sheets:p==='xl/_rels/workbook.xml.rels'&&n==='Relationship'?rels:[]});
 const bindRows=writer=>{writer.workbook(ar,parse);writer.cell('xl/worksheets/sheet1.xml','A1',15,target,null);};
 try{
  // Actual old ordering, same genuine native bytes and original source receipt.
  const old=ownerFixture(),w=createLegacyXlsPreviewBinding(output,digest);bindRows(w);old.adapter.bind(old.d);assert.equal(nativeOriginalReadable(old.d),true);
  const late=w.bind(old.d);old.d.export=async()=>late.export();old.d.sameFormatExportAvailable=true;assert.equal(nativeOriginalReadable(old.d),false,'old actual late exporter invalidates immutable proof');
  let current;
  const fixed=await openLegacyLayout(output,'xls',{sourceDigest:Promise.resolve(digest),readEngine:async()=>new Uint8Array(await readFile(new URL('assets/vendor/zrimo-legacy-office/index_bg.wasm',root))),openModern(modern,type,writer){assert.equal(type,'xlsx');assert.ok(strFromU8(unzipSync(modern)['xl/worksheets/sheet1.xml']).includes(target));current=ownerFixture();bindRows(writer);return current.adapter.bind(current.d,d=>writer.finalize(d));}});
  assert.equal(fixed,current.d);assert.equal(fixed.sameFormatExportAvailable,true);assert.equal(nativeOriginalReadable(fixed),true);assert.equal(createNativeXlsSource(new Uint8Array(await (await fixed.export()).blob.arrayBuffer())).cells[0].text,target);
  const original=fixed.export;fixed.export=async()=>({blob:new Blob()});assert.equal(nativeOriginalReadable(fixed),false);fixed.export=original;assert.equal(nativeOriginalReadable(fixed),false,'exporter ABA cannot restore invalid proof');
  const again=ownerFixture(),writer=createLegacyXlsPreviewBinding(output,digest);bindRows(writer);again.adapter.bind(again.d,d=>writer.finalize(d));assert.equal(nativeOriginalReadable(again.d),true);again.t.value='其他';assert.equal(nativeOriginalReadable(again.d),false,'changed actual original cell invalidates proof');
 }finally{globalThis.XMLSerializer=oldSerializer;}
});

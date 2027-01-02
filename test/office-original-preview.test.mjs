import test from 'node:test';
import assert from 'node:assert/strict';
import {createOfficeOriginalLayoutPreview} from '../src/office-original-preview.mjs';
// Controlled native XML/HTML DOM boundary. The complete production renderer,
// structural node path, exact unit tracking, live put notification and
// receipt code execute together without opening a browser or exporting OOXML.
class Node{
 constructor(name='',attrs={},text='',doc=null){this.localName=name;this.attributes=Object.entries(attrs).map(([localName,value])=>({localName,value:String(value)}));this.children=[];this.parentNode=null;this.ownerDocument=doc;this._text=text;this.style={};this.dataset={};this.className='';this.rowSpan=1;this.colSpan=1;this.namespaceURI='drawingml/2006/main';}
 append(...xs){for(const x of xs){this.children.push(x);x.parentNode=this;}}
 replaceChildren(...xs){for(const x of this.children)x.parentNode=null;this.children=[];for(const x of xs){if(x.localName==='#fragment')this.append(...x.children);else this.append(x);}}
 get isConnected(){return this._connected===true||this.parentNode?.isConnected===true;}
 contains(n){for(let p=n;p;p=p.parentNode)if(p===this)return true;return false;}
 get textContent(){return this._text+this.children.map(x=>x.textContent??x.data??'').join('');}
 set textContent(v){this._text=String(v??'');this.children=[];}
 getElementsByTagNameNS(_ns,name){return this.children.flatMap(x=>[...(x.localName===name?[x]:[]),...(x.getElementsByTagNameNS?.(_ns,name)??[])]);}
}
const xml=(n,attrs={},text='',...kids)=>{const el=new Node(n,attrs,text);el.append(...kids);return el;};
const documentXml=root=>{const d=new Node('#document');d.append(root);d.documentElement=root;return d;};
const clone=n=>{const c=new Node(n.localName,Object.fromEntries(n.attributes.map(a=>[a.localName,a.value])),n._text);for(const x of n.children)c.append(clone(x));if(n.documentElement)c.documentElement=c.children[0];return c;};
const outputDoc={createElement:n=>new Node(n,{},'',outputDoc),createDocumentFragment:()=>new Node('#fragment',{},'',outputDoc),createTextNode:data=>({localName:'#text',data,get textContent(){return this.data;},get isConnected(){return this.parentNode?.isConnected===true;},parentNode:null})};
const one=(n,k)=>n.getElementsByTagNameNS('*',k)[0],all=(n,k)=>n.getElementsByTagNameNS('*',k),container=()=>{const n=outputDoc.createElement('div');n._connected=true;return n;},part=(name)=>new TextEncoder().encode(name);
function fixture(type,documents,orderedSlides=[]){
 const archive=Object.fromEntries(Object.keys(documents).map(k=>[k,part(k)]));archive['word/media/a.png']=new Uint8Array([137,80,78,71]);archive['ppt/media/a.png']=archive['word/media/a.png'];
 const working=new Map(Object.entries(documents).map(([k,v])=>[k,clone(v)])),parseXml=(_bytes,k)=>clone(documents[k]);
 const preview=createOfficeOriginalLayoutPreview({archive,type,parseXml,working,orderedSlides});assert.ok(preview);return {preview,working};
}
const t=text=>xml('t',{},text),p=(...runs)=>xml('p',{},'',...runs),r=(...x)=>xml('r',{},'',...x);
test('Word current whole paragraph visibly updates at exact original run and table/image retained without Save',()=>{
 const path='word/document.xml',root=documentXml(xml('document',{},'',xml('body',{},'',p(r(xml('rPr',{},'',xml('b')),t('Hello')),r(xml('drawing',{},'',xml('inline',{},'',xml('extent',{cx:952500,cy:476250}),xml('blip',{embed:'rId1'}))))),xml('tbl',{},'',xml('tblGrid',{},'',xml('gridCol',{w:3000})),xml('tr',{},'',xml('tc',{},'',p(r(t('Part')))))),xml('sectPr',{},'',xml('pgSz',{w:12240}),xml('pgMar',{left:1440,right:1440}))))),
 rel=documentXml(xml('Relationships',{},'',xml('Relationship',{Id:'rId1',Target:'media/a.png',Type:'image'}))),{preview,working}=fixture('docx',{[path]:root,'word/_rels/document.xml.rels':rel});
 const a=all(working.get(path),'t'),u={text:'Hello'},v={text:'Part'};assert.ok(preview.track(u,{part:path,nodes:[a[0]]}));assert.ok(preview.track(v,{part:path,nodes:[a[1]]}));
 const before=container(),after=container(),receipt=preview.renderOfficeComparison({before,after});assert.equal(receipt.sourceMapped,2);assert.equal(receipt.targetMapped,2);assert.equal(receipt.originalFormatVerified,false);assert.ok(receipt.coverageHeld.includes('word-pagination-unverified'));
 a[0].textContent='您好';assert.ok(preview.notify(u,'您好'));assert.match(before.textContent,/Hello/);assert.match(after.textContent,/您好/);assert.equal(preview.receipt().translatedVisible,1);
 assert.equal(all(after,'table').length,1);assert.equal(all(after,'img').length,1);assert.equal(all(after,'img')[0].src.startsWith('blob:'),true);assert.ok(all(after,'span').some(n=>n.style.fontWeight==='bold'&&n.textContent==='您好'));
 // A protected mixed-style whole meaning may be known while physically held;
 // notification is not permission to alter the underlying native node.
 preview.notify(v,'零件');assert.match(after.textContent,/Part/);assert.equal(preview.receipt().translatedUnits,2);assert.equal(preview.receipt().translatedVisible,1);
 const mismatched={text:'Part protected boundary'};assert.ok(preview.track(mismatched,{part:path,nodes:[a[1]]}));preview.notify(mismatched,'完整但位置未確認');assert.equal(preview.receipt().sourceUnits,3);assert.equal(preview.receipt().sourceMapped,2);assert.equal(preview.receipt().targetMapped,2);assert.equal(preview.receipt().translatedUnits,3);assert.equal(preview.receipt().translatedVisible,1);
 const visible=all(after,'span').find(x=>x.textContent==='您好').children[0];visible.data='錯誤文字';assert.equal(preview.receipt(),null);visible.data='您好';assert.equal(preview.receipt(),null,'observed mutation is sticky');
 assert.equal(preview.renderOfficeComparison({before,after}).translatedVisible,1);after.replaceChildren();assert.equal(preview.receipt(),null);
 assert.equal(preview.renderOfficeComparison({before,after}).translatedVisible,1);after._connected=false;assert.equal(preview.receipt(),null);after._connected=true;assert.equal(preview.receipt(),null,'observed detach remains held');
 assert.equal(preview.renderOfficeComparison({before,after}).translatedVisible,1);preview.close();assert.equal(preview.receipt(),null);
});
test('PowerPoint exact authored shape position, run styling and local bitmap preserved; current translated shape not flattened',()=>{
 const path='ppt/slides/slide1.xml',xfrm=xml('xfrm',{},'',xml('off',{x:1000,y:2000}),xml('ext',{cx:4000,cy:3000})),shape=xml('sp',{},'',xml('spPr',{},'',xfrm,xml('prstGeom',{prst:'rect'})),xml('txBody',{},'',p(r(xml('rPr',{b:'1',sz:'1200'}),t('Title'))))),pic=xml('pic',{},'',xml('spPr',{},'',xml('xfrm',{},'',xml('off',{x:5000,y:2000}),xml('ext',{cx:4000,cy:3000}))),xml('blip',{embed:'rId1'}));
 const root=documentXml(xml('sld',{},'',xml('cSld',{},'',xml('spTree',{},'',shape,pic)))),pres=documentXml(xml('presentation',{},'',xml('sldSz',{cx:10000,cy:10000}))),rel=documentXml(xml('Relationships',{},'',xml('Relationship',{Id:'rId1',Target:'../media/a.png',Type:'image'})));
 const {preview,working}=fixture('pptx',{[path]:root,'ppt/presentation.xml':pres,'ppt/slides/_rels/slide1.xml.rels':rel},[path]),u={text:'Title'},n=one(working.get(path),'t');assert.ok(preview.track(u,{part:path,nodes:[n]}));
 const before=container(),after=container();assert.equal(preview.renderOfficeComparison({before,after}).sourceMapped,1);n.textContent='標題';preview.notify(u,'標題');
 const shapes=all(after,'div').filter(x=>x.className==='office-preview-slide-shape');assert.equal(shapes.length,2);assert.equal(shapes[0].style.left,'10%');assert.equal(shapes[0].style.top,'20%');assert.equal(shapes[0].style.width,'40%');assert.match(shapes[0].textContent,/標題/);assert.equal(all(after,'img').length,1);assert.equal(preview.receipt().translatedVisible,1);preview.close();
});
test('Excel shared string updates every live cell, original formula/cache/column/merged geometry retained',()=>{
 const book=documentXml(xml('workbook',{},'',xml('sheets',{},'',xml('sheet',{name:'Sheet',id:'rId1'})))),rel=documentXml(xml('Relationships',{},'',xml('Relationship',{Id:'rId1',Target:'worksheets/sheet1.xml',Type:'worksheet'}))),path='xl/sharedStrings.xml',ss=documentXml(xml('sst',{},'',xml('si',{},'',t('Item'))));
 const sheet=documentXml(xml('worksheet',{},'',xml('cols',{},'',xml('col',{min:1,max:1,width:15})),xml('sheetData',{},'',xml('row',{r:1,ht:24},'',xml('c',{r:'A1',t:'s'},'',xml('v',{},'0')),xml('c',{r:'C1',t:'s'},'',xml('v',{},'0'))),xml('row',{r:2},'',xml('c',{r:'A2'},'',xml('f',{},'1+2'),xml('v',{},'3')))),xml('mergeCells',{},'',xml('mergeCell',{ref:'A1:B1'}))));
 const {preview,working}=fixture('xlsx',{'xl/workbook.xml':book,'xl/_rels/workbook.xml.rels':rel,[path]:ss,'xl/worksheets/sheet1.xml':sheet}),u={text:'Item'},n=one(working.get(path),'t');assert.ok(preview.track(u,{part:path,nodes:[n]}));const before=container(),after=container();assert.equal(preview.renderOfficeComparison({before,after}).sourceMapped,1);
 n.textContent='項目';preview.notify(u,'項目');assert.equal((after.textContent.match(/項目/gu)??[]).length,2);assert.equal((before.textContent.match(/Item/gu)??[]).length,2);assert.equal(preview.receipt().translatedVisible,1);
 const formula=all(after,'td').find(n=>n.dataset.officeFormula==='cached-only');assert.equal(formula.textContent,'3');assert.equal(one(working.get('xl/worksheets/sheet1.xml'),'f').textContent,'1+2');assert.equal(all(after,'td')[0].colSpan,2);assert.equal(all(after,'tr')[0].style.height,'32px');assert.equal(all(after,'col')[0].style.width,'110px');preview.close();
});

test('Preview binds actual target XML owner and original source; foreign or detached row never earns mapping',()=>{
 const path='word/document.xml',root=documentXml(xml('document',{},'',xml('body',{},'',p(r(t('Same text')))))),{preview,working}=fixture('docx',{[path]:root});
 const n=one(working.get(path),'t'),foreign=one(clone(working.get(path)),'t');
 const before=container(),after=container();assert.equal(preview.track({text:'Same text'},{part:path,nodes:[foreign]}),false,'same URL/path and text cannot substitute a foreign XML owner');
 assert.equal(preview.track({text:'Same text'},{part:'word/foreign.xml',nodes:[n]}),false);
 const unit={text:'Same text'};assert.equal(preview.track(unit,{part:path,nodes:[n]}),true);
 assert.equal(preview.renderOfficeComparison({before,after}).sourceUnits,1);n.textContent='相同文字';assert.equal(preview.notify(unit,'相同文字'),true);assert.equal(preview.receipt().translatedVisible,1);
 // Replace the actual working part while old owner and mounted Text still exist.
 working.set(path,clone(working.get(path)));assert.equal(preview.receipt(),null);assert.equal(preview.notify(unit,'相同文字'),false);assert.equal(preview.receipt(),null);
 preview.close();
});

test('A replaced XML node in the same document invalidates the cached mounted receipt',()=>{
 const path='word/document.xml',root=documentXml(xml('document',{},'',xml('body',{},'',p(r(t('Owner')))))),{preview,working}=fixture('docx',{[path]:root});
 const unit={text:'Owner'},n=one(working.get(path),'t'),before=container(),after=container();assert.equal(preview.track(unit,{part:path,nodes:[n]}),true);preview.renderOfficeComparison({before,after});n.textContent='擁有者';preview.notify(unit,'擁有者');assert.equal(preview.receipt().translatedVisible,1);
 // The actual mounted HTML was not changed; the authoritative XML was.
 const parent=n.parentNode;parent.replaceChildren(clone(n));assert.equal(preview.receipt(),null);
 assert.equal(preview.notify(unit,'擁有者'),false);preview.close();
});
test('Same local name and text with altered XML namespace never earns source or target mapping',()=>{
 const path='word/document.xml',root=documentXml(xml('document',{},'',xml('body',{},'',p(r(t('Owner')))))),{preview,working}=fixture('docx',{[path]:root});
 const n=one(working.get(path),'t');n.namespaceURI='foreign/namespace';const unit={text:'Owner'},before=container(),after=container();assert.equal(preview.track(unit,{part:path,nodes:[n]}),true);
 const proof=preview.renderOfficeComparison({before,after});assert.equal(proof.sourceUnits,1);assert.equal(proof.sourceMapped,0);assert.equal(proof.targetMapped,0);preview.close();
});

test('Browser observer cannot conceal native XML value drift outside the mounted HTML',()=>{
 // A browser MutationObserver sees only mounted HTML, not an independent
 // OOXML document. No mounted HTML changes in this case.
 const previous=outputDoc.defaultView;outputDoc.defaultView={MutationObserver:class{observe(){}disconnect(){}takeRecords(){return []}}};
 try{
  const path='word/document.xml',root=documentXml(xml('document',{},'',xml('body',{},'',p(r(t('Owner')))))),{preview,working}=fixture('docx',{[path]:root});
  const unit={text:'Owner'},n=one(working.get(path),'t'),before=container(),after=container();assert.equal(preview.track(unit,{part:path,nodes:[n]}),true);preview.renderOfficeComparison({before,after});n.textContent='擁有者';assert.equal(preview.notify(unit,'擁有者'),true);assert.equal(preview.receipt().translatedVisible,1);
  n.textContent='錯誤原生值';assert.equal(preview.receipt(),null);n.textContent='擁有者';assert.equal(preview.receipt(),null);preview.close();
 }finally{outputDoc.defaultView=previous;}
});
test('actual far Excel source cell beyond former row/column caps navigates on both sides without claiming unmounted data is visible',()=>{
 const book=documentXml(xml('workbook',{},'',xml('sheets',{},'',xml('sheet',{name:'Far',id:'rId1'})))),rel=documentXml(xml('Relationships',{},'',xml('Relationship',{Id:'rId1',Target:'worksheets/sheet1.xml',Type:'worksheet'}))),path='xl/worksheets/sheet1.xml';
 const inlineCell=(r,value)=>xml('c',{r,t:'inlineStr'},'',xml('is',{},'',t(value)));
 const sheet=documentXml(xml('worksheet',{},'',xml('sheetData',{},'',xml('row',{r:1},'',inlineCell('A1','First')),xml('row',{r:1048576},'',inlineCell('XFD1048576','Far actual owner')))));
 const {preview,working}=fixture('xlsx',{'xl/workbook.xml':book,'xl/_rels/workbook.xml.rels':rel,[path]:sheet}),node=all(working.get(path),'t')[1],u={text:'Far actual owner'};assert.ok(preview.track(u,{part:path,nodes:[node]}));
 const before=container(),after=container();before.clientWidth=after.clientWidth=350;before.clientHeight=after.clientHeight=160;
 let latest;const first=preview.renderOfficeComparison({before,after,onWindowChange:r=>latest=r});assert.ok(first);assert.equal(first.windowed,true);assert.equal(first.sourceMapped,0);assert.ok(all(before,'td').length<1000);
 node.textContent='最遠實際來源';preview.notify(u,'最遠實際來源');const inputs=all(after,'input');inputs[0].value='1048576';inputs[1].value='16384';all(after,'button').find(x=>x.textContent==='跳至指定列／欄').onclick();
 assert.ok(latest);assert.equal(latest.sourceMapped,1);assert.equal(latest.targetMapped,1);assert.equal(latest.translatedVisible,1);assert.equal(latest.originalFormatVerified,false);
 assert.match(before.textContent,/Far actual owner/);assert.match(after.textContent,/最遠實際來源/);assert.equal(all(after,'td').filter(x=>x.dataset.officeCell==='1048575:16383').length,1);
});

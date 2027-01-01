// Local EPUB 2/3 reader: package manifest/spine and XHTML entries only.
// Source XML assets never execute as a webpage. The EPUB export writes the
// same current per-source text nodes and preserves every unmodified member.
import {bindNativeOriginalReadable} from './native-original-readable.mjs';
import {zipSync,strToU8} from 'fflate';
const XHTML='http://www.w3.org/1999/xhtml',media='application/epub+zip';
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const fail=m=>{throw Error(m);};
export function localEpubMember(base,href){
 if(typeof base!=='string'||typeof href!=='string'||!href||/^[a-z][a-z0-9+.-]*:|^\/|\\|\u0000/iu.test(href))return null;
 try{
  const part=href.split(/[?#]/u,1)[0],decoded=decodeURIComponent(part);
  if(!decoded||/^[a-z][a-z0-9+.-]*:|^\/|\\|\u0000/iu.test(decoded))return null;
  const stack=base.split('/').slice(0,-1);for(const s of decoded.split('/')){if(s==='.'||s==='')continue;if(s==='..'){if(!stack.length)return null;stack.pop();}else stack.push(s);}
  return stack.length?stack.join('/'):null;
 }catch{return null;}
}
export function exactEpubArchiveMembers(archive){
 if(!archive||!(archive.mimetype instanceof Uint8Array)||!same(archive.mimetype,strToU8(media))||!(archive['META-INF/container.xml'] instanceof Uint8Array))return false;
 return Object.keys(archive).every(n=>typeof n==='string'&&n&&!n.startsWith('/')&&!n.includes('\\')&&!n.includes('\0')&&!n.split('/').includes('..')&&archive[n] instanceof Uint8Array);
}
export function encodeCurrentEpubArchive(archive,updates=new Map()){
 if(!exactEpubArchiveMembers(archive)||!(updates instanceof Map)||[...updates].some(([name,content])=>!Object.hasOwn(archive,name)||name==='mimetype'||!(content instanceof Uint8Array)))fail('EPUB 原稿封裝或譯文章節不符。');
 // EPUB OCF requires an uncompressed first mimetype entry.
 const out=Object.create(null);out.mimetype=[archive.mimetype,{level:0}];
 for(const name of Object.keys(archive))if(name!=='mimetype'){
  const content=updates.get(name)??archive[name],compressedMedia=/\.(?:png|jpe?g|gif|webp|avif|mp[34]|ogg|woff2?|zip)$/iu.test(name);
  out[name]=compressedMedia?[content,{level:0}]:content;
 }
 return zipSync(out,{level:6});
}
const nodes=(doc,name)=>Array.from(doc.getElementsByTagNameNS('*',name));
function decodeXml(bytes){
 try{if(bytes[0]===255&&bytes[1]===254)return new TextDecoder('utf-16le',{fatal:true}).decode(bytes);if(bytes[0]===254&&bytes[1]===255)return new TextDecoder('utf-16be',{fatal:true}).decode(bytes);return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{return fail('EPUB 章節文字不是可讀取的 XML 編碼。');}
}
function xml(bytes,name){
 let source=decodeXml(bytes),doctype=null;
 // A standard EPUB 2 XHTML doctype may be preserved in the output but
 // never read or resolved. Internal subsets/entities are not admitted.
 const m=source.match(/<!DOCTYPE[^>]*>/iu);if(m){if(m[0].includes('[')||/<!ENTITY/iu.test(source))fail('EPUB 含不支援的外部 XML 實體。');doctype=m[0];source=source.replace(m[0],'');}
 const doc=new DOMParser().parseFromString(source,'application/xml');
 if(nodes(doc,'parsererror').length)fail('EPUB XML 無法解析：'+name);
 return {doc,doctype};
}
const exclusion=new Set(['script','style','iframe','object','embed','audio','video','canvas','svg','math','code','kbd','samp','textarea','template','noscript','button','input','select']);
const supportedTags=new Set(['section','article','div','main','aside','header','footer','nav','h1','h2','h3','h4','h5','h6','p','span','strong','b','em','i','u','sup','sub','blockquote','ol','ul','li','dl','dt','dd','table','thead','tbody','tfoot','tr','td','th','caption','figure','figcaption','pre','br','hr','small','label','ruby','rt','rp']);
function textOwners(root,units){
 for(const child of Array.from(root.childNodes)){
  if(child.nodeType===3){const raw=child.data,text=raw.trim();if(!text)continue;const leading=raw.match(/^\s*/u)[0],trailing=raw.match(/\s*$/u)[0],unit={orig:text,text,tr:null,put(value){if(typeof value!=='string'||value===text){child.data=raw;unit.tr=null;return;}const target=value.trim();child.data=target?leading+target+trailing:raw;unit.tr=target||null;}};units.push({unit,node:child,raw,expected:()=>unit.tr?leading+unit.tr+trailing:raw});}
  else if(child.nodeType===1&&!exclusion.has(child.localName.toLowerCase()))textOwners(child,units);
 }
}
const safeImage=new Map([['image/png','image/png'],['image/jpeg','image/jpeg'],['image/gif','image/gif'],['image/webp','image/webp'],['image/bmp','image/bmp']]);
function makeVisible(root,record,archive,byPath,urls,held){
 if(root.nodeType===3)return document.createTextNode(root.data);if(root.nodeType!==1)return null;
 const tag=root.localName.toLowerCase();
 if(tag==='script'||tag==='style'||tag==='head'||tag==='template'||tag==='noscript')return null;
 if(tag==='img'){
  const path=localEpubMember(record.path,root.getAttribute('src')),item=byPath.get(path);
  if(!path||!item||!safeImage.has(item.type)||!archive[path]){held.add('未確認圖片或外部資源');const node=document.createElement('span');node.textContent=root.getAttribute('alt')||'［圖片保留於原 EPUB］';return node;}
  const img=document.createElement('img'),url=URL.createObjectURL(new Blob([archive[path]],{type:item.type}));urls.push(url);img.src=url;img.alt=root.getAttribute('alt')??'';img.style.maxWidth='100%';img.style.height='auto';return img;
 }
 if(exclusion.has(tag)&&!['code','kbd','samp'].includes(tag)){held.add('互動／圖形內容保留於 EPUB，未在本機預覽執行');const p=document.createElement('span');p.textContent='［原始 '+tag+' 內容］';return p;}
 if(root.namespaceURI!==XHTML&&root.namespaceURI!==null){held.add('特殊命名空間原始內容保留');return null;}
 const out=document.createElement(supportedTags.has(tag)||['code','kbd','samp'].includes(tag)?tag:'span');
 for(const k of ['colspan','rowspan','start']){const v=root.getAttribute(k);if(v!==null&&/^\d+$/u.test(v))out.setAttribute(k,v);}
 for(const child of Array.from(root.childNodes)){const rendered=makeVisible(child,record,archive,byPath,urls,held);if(rendered)out.append(rendered);}
 return out;
}
export function epubDocumentLayout(input,{readZip}={}){
 if(typeof readZip!=='function')fail('EPUB 封裝讀取器未啟用。');
 const original=input instanceof Uint8Array?input.slice():new Uint8Array(input).slice(),archive=readZip(original);
 if(!exactEpubArchiveMembers(archive))fail('不是有效的 EPUB 封裝。');
 if(archive['META-INF/encryption.xml'])fail('此 EPUB 含加密資源，不能安全改寫。原檔未修改。');
 const container=xml(archive['META-INF/container.xml'],'container.xml').doc,rootfiles=nodes(container,'rootfile').filter(x=>x.getAttribute('media-type')==='application/oebps-package+xml');
 if(rootfiles.length!==1)fail('EPUB 未提供唯一可讀取的書籍版本。');
 const packagePath=localEpubMember('',rootfiles[0].getAttribute('full-path'));if(!packagePath||!archive[packagePath])fail('EPUB 書籍清單缺失。');
 const opf=xml(archive[packagePath],packagePath).doc,byId=new Map(),byPath=new Map();
 for(const n of nodes(opf,'item')){const id=n.getAttribute('id'),href=n.getAttribute('href'),type=n.getAttribute('media-type'),path=localEpubMember(packagePath,href);
  if(!id||byId.has(id))fail('EPUB 書籍清單識別重複。');if(path&&archive[path]){const item={id,path,type};byId.set(id,item);if(!byPath.has(path))byPath.set(path,item);}else byId.set(id,{id,path:null,type});
 }
 const spine=nodes(opf,'itemref').map(n=>byId.get(n.getAttribute('idref')));
 if(!spine.length||spine.some(x=>!x?.path||x.type!=='application/xhtml+xml'))fail('EPUB 書頁含不支援或遺失的原始資源。');
 const items=[...new Map([...spine,...[...byId.values()].filter(x=>x.path&&x.type==='application/xhtml+xml')].map(x=>[x.path,x])).values()],records=[];
 for(const [index,item]of items.entries()){
  const a=xml(archive[item.path],item.path),body=nodes(a.doc,'body');if(body.length!==1)fail('EPUB 章節沒有唯一本文：'+item.path);
  const sourceBody=body[0].cloneNode(true),units=[];textOwners(body[0],units);records.push({path:item.path,doc:a.doc,doctype:a.doctype,sourceBody,targetBody:body[0],units,label:(index<spine.length?'書頁 ':'附錄／目錄 ')+(index+1)});
 }
 const sections=records.map(r=>({label:r.label,units:r.units.map(v=>v.unit)}));
 let closed=false,urls=[];const dispose=()=>{for(const x of urls)URL.revokeObjectURL(x);urls=[];};
 const sourceCurrent=()=>!closed&&records.every(r=>r.targetBody.ownerDocument===r.doc&&r.units.every(v=>v.node.ownerDocument===r.doc&&r.targetBody.contains(v.node)&&v.unit.orig===v.raw.trim()&&v.unit.text===v.unit.orig&&v.node.data===v.expected()));
 const unknownImage=records.some(r=>Array.from(r.targetBody.getElementsByTagNameNS('*','img')).some(n=>{const path=localEpubMember(r.path,n.getAttribute('src')),item=byPath.get(path);return !path||!item||!safeImage.has(item.type)||!archive[path];}));
 const hasEnglish=sections.some(s=>s.units.some(u=>/[A-Za-z]/u.test(u.text)));
 const doc={sections,outputExtension:'epub',previewKind:'epub-document',hasEnglish,graphicOcrSource:unknownImage,notes:'本機 EPUB 可重排閱讀預覽；書頁依原始目錄順序，保留原始資源與結構。互動、外部連結、樣式或無法安全呈現的圖形不執行，仍留於原型 EPUB。',
  renderOfficeComparison({before,after,current=()=>true}={}){
   if(!sourceCurrent()||!current()||!before||!after)return null;dispose();before.replaceChildren();after.replaceChildren();
   const held=new Set(['可重排版面近似預覽，完整原 CSS 保留在 EPUB']),translatedUnits=sections.flatMap(s=>s.units).filter(u=>u.tr).length,sourceUnits=sections.reduce((n,s)=>n+s.units.length,0);
   for(const r of records){if(!current())return null;for(const [dst,body]of [[before,r.sourceBody],[after,r.targetBody]]){const section=document.createElement('section'),title=document.createElement('h4');title.textContent=r.label;section.append(title);for(const child of Array.from(body.childNodes)){const n=makeVisible(child,r,archive,byPath,urls,held);if(n)section.append(n);}dst.append(section);}}
   return {previewKind:'epub-document',sourceUnits,targetMapped:sourceUnits,translatedUnits,translatedVisible:translatedUnits,coverageHeld:[...held]};
  },
  closeOfficePreview:dispose,closeComparison(){closed=true;dispose();},
  async export(){
   if(!sourceCurrent())fail('EPUB 來源已變動。');const updates=new Map();
   for(const r of records){if(!r.units.some(v=>v.unit.tr))continue;let content=new XMLSerializer().serializeToString(r.doc);
    if(r.doctype)content=content.replace(/^(?:<\?xml[^?]*\?>)?/u,m=>m+r.doctype);updates.set(r.path,strToU8(content));}
   return {blob:new Blob([updates.size?encodeCurrentEpubArchive(archive,updates):original],{type:media}),layout:[],overflow:[]};
  }
 };
 return !hasEnglish&&!unknownImage?bindNativeOriginalReadable(doc,{hasReadable:sections.some(s=>s.units.some(u=>u.text.trim())),sourceCurrent}):doc;
}

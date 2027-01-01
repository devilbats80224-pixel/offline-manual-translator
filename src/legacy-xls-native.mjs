// Native BIFF8 plain shared string route. Unknown/active/rich structures
// remain explicitly held; no inferred source positions or retranslation.
import CFB from './vendor/cfb-legacy-office/index.mjs';
import {documents,readOfficeSourceUnit} from './office-source-registry.mjs';
const check=x=>{if(!x)throw Error('舊版 Excel 含尚未驗證的原生結構，無法安全匯出原格式。');};
const dv=b=>new DataView(b.buffer,b.byteOffset,b.byteLength),u16=(b,p)=>dv(b).getUint16(p,true),u32=(b,p)=>dv(b).getUint32(p,true),w16=(b,p,x)=>dv(b).setUint16(p,x,true),w32=(b,p,x)=>dv(b).setUint32(p,x,true);
const as=x=>new Uint8Array(x),equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const concat=ps=>{const out=new Uint8Array(ps.reduce((n,x)=>n+x.length,0));let p=0;for(const x of ps){out.set(x,p);p+=x.length;}return out;};
const text=(b,wide)=>{check(!wide||b.length%2===0);let s='';for(let i=0;i<b.length;i+=wide?2:1)s+=String.fromCharCode(wide?b[i]|b[i+1]<<8:b[i]);return s;};
const text16=s=>{const b=new Uint8Array(s.length*2);for(let i=0;i<s.length;i++)w16(b,i*2,s.charCodeAt(i));return b;};
const record=(id,b)=>{check(b.length<=8224);let h=new Uint8Array(4);w16(h,0,id);w16(h,2,b.length);return concat([h,b]);};
const address=(row,col)=>{let c=col+1,s='';while(c){c--;s=String.fromCharCode(65+c%26)+s;c=Math.floor(c/26);}return s+String(row+1);};
const key=(sheet,ref)=>JSON.stringify([sheet,ref]);
// Actual verified plain workbook records: unproven formulas/graphics,
// pivot and active records can contain extra ownership and pointers.
const plain=new Set('10 11 12 13 14 15 19 22 31 40 42 55 80 81 82 83 84 85 160 161 200 208 225 293 809 e1 c1 e2 5c 1c0 13d 9c 1af 1bc 3d 8d e 1b7 da 41e e0 8c 1c1 fc ff a 20b d c f 5f 2a 2b a1 fd d7 23e 1d ef 3c'.split(' ').map(x=>parseInt(x,16)));
function sstRead(group){
 const h=group[0].data;check(h.length>=8);const total=u32(h,0),unique=u32(h,4),strings=[],starts=[];check(total<=0x7fffffff&&unique<=total);
 let g=0,p=8;const next=()=>{g++;p=0;check(g<group.length);return group[g].data;};
 for(let i=0;i<unique;i++){
  let b=group[g].data;if(p===b.length)b=next();check(p+3<=b.length);starts.push({absolute:group[g].p+4+p,relative:4+p});
  let n=u16(b,p),wide=b[p+2];p+=3;check(wide===0||wide===1);let chunks=[];
  while(n){let width=wide?2:1,take=Math.min(n,Math.floor((b.length-p)/width));check(take>0||p===b.length);if(take){chunks.push(text(b.subarray(p,p+take*width),wide));p+=take*width;n-=take;}if(n){check(p===b.length);b=next();check(b.length>1);wide=b[p++];check(wide===0||wide===1);}}
  strings.push(chunks.join(''));
 }
 check(g===group.length-1&&p===group[g].data.length&&new Set(strings).size===strings.length);return {total,strings,starts};
}
function parseNative(data){
 const raw=as(data);check(equal([...raw.slice(0,8)],[208,207,17,224,161,177,26,225]));
 const c=CFB.read(raw,{type:'array'}),entries=c.FileIndex,root=c.FullPaths[0];check(entries[0]?.type===5&&typeof root==='string');
 const streams=entries.map((e,i)=>({e,i,path:c.FullPaths[i]})).filter(r=>r.e.type===2);
 check(new Set(streams.map(r=>r.path)).size===streams.length&&streams.every(r=>[root+'Workbook',root+'\u0005SummaryInformation',root+'\u0005DocumentSummaryInformation'].includes(r.path))&&entries.every(e=>[0,2,5].includes(e.type)));
 const wb=streams.filter(r=>r.path===root+'Workbook');check(wb.length===1);const w=wb[0],b=as(w.e.content),rs=[];let p=0;
 while(p+4<=b.length){const id=u16(b,p),n=u16(b,p+2);if(!id&&!n)break;check(n<=8224&&p+4+n<=b.length&&plain.has(id));rs.push({id,p,data:b.slice(p+4,p+4+n)});p+=4+n;}check(b.subarray(p).every(x=>!x));
 const map=new Map(rs.map(r=>[r.p,r]));check(rs[0]?.id===0x809&&u16(rs[0].data,0)===0x600&&u16(rs[0].data,2)===5);
 const globals=rs.slice(0,rs.findIndex(r=>r.id===0xa)+1),si=globals.findIndex(r=>r.id===0xfc);check(si>=0&&globals.filter(r=>r.id===0xfc).length===1);
 let end=si+1;while(globals[end]?.id===0x3c)end++;const group=globals.slice(si,end),ext=globals[end];check(ext?.id===0xff&&globals.filter(r=>r.id===0xff).length===1&&rs.filter(r=>r.id===0x3c).length===group.length-1);
 const sst=sstRead(group),d=ext.data,dsst=u16(d,0);check(dsst>0&&d.length===2+Math.ceil(sst.strings.length/dsst)*8);
 for(let i=0,j=2;i<sst.starts.length;i+=dsst,j+=8)check(u32(d,j)===sst.starts[i].absolute&&u16(d,j+4)===sst.starts[i].relative&&u16(d,j+6)===0);
 const sheets=globals.filter(r=>r.id===0x85).map(r=>{const addr=u32(r.data,0),bof=map.get(addr),n=r.data[6],f=r.data[7];check(bof?.id===0x809&&u16(bof.data,2)===0x10&&r.data[5]===0&&(f===0||f===1)&&r.data.length===8+n*(f?2:1));return {r,addr,name:text(r.data.subarray(8),f)};});
 check(sheets.length&&new Set(sheets.map(s=>s.name)).size===sheets.length&&new Set(sheets.map(s=>s.addr)).size===sheets.length&&rs.filter(r=>r.id===0x809).length===sheets.length+1);
 const cells=[];for(const sheet of sheets){const start=rs.findIndex(r=>r.p===sheet.addr),stop=rs.findIndex((r,i)=>i>start&&r.id===0xa);check(stop>start);for(const r of rs.slice(start,stop+1)){
  if(r.id===0x14||r.id===0x15)check(r.data.length===0||r.data.every(x=>!x));
  if(r.id===0x20b){check(r.data.length>=16&&(r.data.length-16)%4===0);for(let j=12;j<r.data.length;j+=4)check(map.get(u32(r.data,j))?.id===(j===12?0x55:0xd7));}
  if(r.id===0xfd){check(r.data.length===10);const row=u16(r.data,0),col=u16(r.data,2),xf=u16(r.data,4),idx=u32(r.data,6);check(col<256&&idx<sst.strings.length);cells.push({r,sheet:sheet.name,ref:address(row,col),xf,idx,text:sst.strings[idx]});}
 }}
 check(cells.length===sst.total&&new Set(cells.map(x=>x.idx)).size===sst.strings.length&&new Set(cells.map(x=>key(x.sheet,x.ref))).size===cells.length);return {c,w,b,rs,map,group,ext,sheets,cells};
}
function encodeSST(strings,total,base){
 const records=[],starts=[];let fields=[],size=0,offset=0;
 const push=x=>{fields.push(x);size+=x.length;};const flush=()=>{const b=concat(fields);records.push(record(records.length?0x3c:0xfc,b));offset+=4+b.length;fields=[];size=0;};
 const head=new Uint8Array(8);w32(head,0,total);w32(head,4,strings.length);push(head);
 for(const s of strings){check(s.length<=32767);const chars=text16(s);if(8224-size<3)flush();starts.push({absolute:base+offset+4+size,relative:4+size});const h=new Uint8Array(3);w16(h,0,s.length);h[2]=1;push(h);let p=0;while(p<chars.length){const take=Math.min(chars.length-p,Math.floor((8224-size)/2)*2);if(take){push(chars.subarray(p,p+take));p+=take;}if(p<chars.length){flush();push(Uint8Array.of(1));}}}
 flush();const dsst=Math.max(Math.floor(strings.length/128)+1,8);check(dsst<=65535);const ext=new Uint8Array(2+Math.ceil(strings.length/dsst)*8);w16(ext,0,dsst);for(let i=0,j=2;i<starts.length;i+=dsst,j+=8){w32(ext,j,starts[i].absolute);w16(ext,j+4,starts[i].relative);}return concat([...records,record(0xff,ext)]);
}
function serialize(a,targets){
 const strings=[],labels=new Map(),index=new Map();for(const c of a.cells){const t=targets.get(key(c.sheet,c.ref))??c.text;check(typeof t==='string');let i=index.get(t);if(i===undefined){i=strings.length;strings.push(t);index.set(t,i);}labels.set(c.r.p,i);}
 const sst=a.group[0],sstBytes=encodeSST(strings,a.cells.length,sst.p),end=a.ext.p+4+a.ext.data.length,shift=sstBytes.length-(end-sst.p),moved=p=>{check(a.map.has(p));return p>=end?p+shift:p;};
 const out=[];for(const r of a.rs){if(r===sst){out.push(sstBytes);continue;}if(a.group.includes(r)||r===a.ext)continue;const b=r.data.slice();if(r.id===0x85)w32(b,0,moved(u32(b,0)));else if(r.id===0x20b)for(let j=12;j<b.length;j+=4)w32(b,j,moved(u32(b,j)));else if(r.id===0xfd)w32(b,6,labels.get(r.p));out.push(record(r.id,b));}
 let wb=concat(out);if(wb.length<a.b.length)wb=concat([wb,new Uint8Array(a.b.length-wb.length)]);const c={...a.c,FullPaths:a.c.FullPaths.slice(),FileIndex:a.c.FileIndex.map(e=>({...e}))};c.FileIndex[a.w.i].content=wb;c.FileIndex[a.w.i].size=wb.length;return as(CFB.write(c,{type:'array'}));
}
export function createNativeXlsSource(data){
 const a=parseNative(data),cells=Object.freeze(a.cells.map(({sheet,ref,xf,text})=>Object.freeze({sheet,ref,xf,text}))),sheets=Object.freeze(a.sheets.map(s=>s.name));
 return Object.freeze({cells,sheets,serialize(edits){const targets=new Map(),sources=new Map(cells.map(c=>[key(c.sheet,c.ref),c]));for(const e of edits){const k=key(e.sheet,e.ref),cell=sources.get(k);check(cell&&cell.text===e.source&&typeof e.target==='string'&&!targets.has(k));targets.set(k,e.target);}return serialize(a,targets);}});
}
const desc=(n,name)=>Array.from(n?.getElementsByTagNameNS('*',name)??[]),attr=(n,name)=>n?.getAttribute(name);
export function createLegacyXlsPreviewBinding(bytes,edition){
 if(typeof edition!=='string'||!/^[a-f0-9]{64}$/u.test(edition))return null;
 let native;try{native=createNativeXlsSource(bytes);}catch{return null;}
 let parts=null,invalid=false,finalized=null;const rows=new Map(),expected=new Map(native.cells.map(c=>[key(c.sheet,c.ref),c]));
 return Object.freeze({
 workbook(ar,parse){try{const w=parse(ar['xl/workbook.xml'],'xl/workbook.xml'),r=parse(ar['xl/_rels/workbook.xml.rels'],'xl/_rels/workbook.xml.rels'),rels=new Map();
 for(const n of desc(r,'Relationship')){const id=attr(n,'Id'),target=attr(n,'Target'),type=attr(n,'Type');if(type?.endsWith('/worksheet')&&attr(n,'TargetMode')!=='External'){check(id&&!rels.has(id)&&typeof target==='string');const path=target.startsWith('/xl/')?target.slice(1):'xl/'+target;check(/^xl\/worksheets\/[^/]+\.xml$/u.test(path)&&ar[path]);rels.set(id,path);}}
 const sheets=desc(w,'sheet'),names=sheets.map(n=>attr(n,'name'));check(equal(names,native.sheets));parts=new Map();for(const n of sheets){const id=Array.from(n.attributes).find(a=>a.localName==='id'&&/\/relationships$/u.test(a.namespaceURI??''))?.value,path=rels.get(id);check(path&&!parts.has(path));parts.set(path,attr(n,'name'));}check(parts.size===rels.size);}catch{invalid=true;}},
 cell(part,ref,style,text,unit){try{check(parts?.has(part));const k=key(parts.get(part),ref),want=expected.get(k);check(want&&!rows.has(k)&&want.xf===Number(style??0)&&want.text===text&&(!/[A-Za-z]/u.test(text)||unit&&readOfficeSourceUnit(unit)?.source===text));rows.set(k,{want,unit});}catch{invalid=true;}},
 unsupported(){invalid=true;},
 finalize(doc){if(finalized)return;const writer=this.bind(doc);if(!writer)return;const exporter=async()=>writer.export();doc.export=exporter;doc.outputExtension='xls';doc.legacyOriginalType='xls';doc.sameFormatExportAvailable=true;finalized={doc,exporter};},
 isFinalized(doc){return finalized?.doc===doc&&doc.export===finalized.exporter&&doc.sameFormatExportAvailable===true&&documents.get(doc)?.current()===true;},
 bind(doc){if(invalid||!parts||rows.size!==expected.size||!documents.get(doc)?.current())return null;const units=doc.sections.flatMap(s=>s.units),mapped=[...rows.values()].map(r=>r.unit).filter(Boolean);if(units.length!==mapped.length||new Set(mapped).size!==units.length||units.some(u=>!mapped.includes(u)))return null;
 return Object.freeze({export(){check(doc.fileDigest===edition&&documents.get(doc)?.current());const edits=[];for(const {want,unit} of rows.values()){if(!unit)continue;const c=readOfficeSourceUnit(unit);check(c?.source===want.text);if(c.placement==='native-draft-set'){check(typeof c.target==='string'&&unit.tr===c.target);edits.push({sheet:want.sheet,ref:want.ref,source:want.text,target:c.target});}else check(c.placement==='original'&&(!c.target||c.target===want.text));}return {blob:new Blob([native.serialize(edits)],{type:'application/vnd.ms-excel'}),layout:[]};}});
 }});
}
